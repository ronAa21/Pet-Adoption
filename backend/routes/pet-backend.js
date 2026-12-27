import express from "express";
import { pool } from "../db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import axios from "axios";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import nodemailer from "nodemailer";

const route = express.Router();
dotenv.config();

// Uploaded pet photos (served by server.js at /uploads)
const uploadsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

const IMAGE_EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
      cb(null, `pet-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${IMAGE_EXTENSIONS[file.mimetype] || ".jpg"}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (IMAGE_EXTENSIONS[file.mimetype]) return cb(null, true);
    cb(new Error("Only JPG, PNG, WEBP or GIF images are allowed"));
  },
});

// Validation rules shared by signup and reset-password
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateEmail(email) {
  if (typeof email !== "string" || !email.trim()) return "Email is required";
  const value = email.trim();
  if (value.length > 254 || !EMAIL_REGEX.test(value)) return "Enter a valid email address";
  return null;
}

const USERNAME_REGEX = /^[A-Za-z0-9_]{3,20}$/;

function validateUsername(username) {
  if (typeof username !== "string" || !username.trim()) return "Username is required";
  const value = username.trim();
  if (!USERNAME_REGEX.test(value)) {
    return "Username must be 3–20 characters and use only letters, numbers, and underscores";
  }
  return null;
}

function validatePassword(password) {
  if (typeof password !== "string" || !password) return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 72) return "Password must be at most 72 characters";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number";
  }
  return null;
}

// Sends the password reset email through SMTP.
// If SMTP_HOST is not configured (local dev), the reset link is logged to the console.
async function sendResetEmail(to, resetUrl) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;

  if (!SMTP_HOST) {
    console.log(`[forgot-password] Reset link for ${to}: ${resetUrl}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT) === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  });

  await transporter.sendMail({
    from: MAIL_FROM || SMTP_USER,
    to,
    subject: "Reset your Pet Society password",
    html: `
      <p>We received a request to reset your Pet Society password.</p>
      <p><a href="${resetUrl}">Reset your password</a></p>
      <p>This link expires in 1 hour. If you didn't request this, you can ignore this email.</p>
    `,
  });
}

function check(req, res, next) {
  const headers = req.headers.authorization;

  if(!headers) {
    return res.status(401).send("No token");
  }

  const token = headers.split(" ")[1];

  try {
    const owner = jwt.verify(token, process.env.JWT_SECRET);
    req.user = owner;
    console.log(owner);
    next();
  } catch (error) {
    res.status(401).send("Invalid request");
  }
};

// for sign up
route.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const usernameError = validateUsername(username);
    if (usernameError) {
      return res.status(400).send({ message: usernameError, field: "username" });
    }

    const emailError = validateEmail(email);
    if (emailError) {
      return res.status(400).send({ message: emailError });
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).send({ message: passwordError });
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const hashed = await bcrypt.hash(password, 10);

    await pool.query(
      'insert into owners (username, email, password_hash) values ($1, $2, $3)',
      [normalizedUsername, normalizedEmail, hashed]
    );

    console.log("Sign up success");

    res.json({
      message: "Signed up",
      user: normalizedEmail
    });

  } catch (error) {
    console.error(error);
    if (error.code === "23505") {
      if (error.constraint === "owners_username_unique") {
        return res.status(409).send({ message: "That username is already taken", field: "username" });
      }
      return res.status(409).send({ message: "An account with this email already exists", field: "email" });
    }
    res.status(500).send({ message: "Server failed" });
  }
});

// for login
route.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    const { rows } = await pool.query(
      'select id, password_hash from owners where email = $1',[normalizedEmail]
    );

    if(rows.length === 0) {
      return res.status(404).send({ message: "Not found" });
    };

    const owner = rows[0];

    const match = await bcrypt.compare(password, owner.password_hash);

    if(!match) {
      return res.status(401).send({ message: "Wrong credentials" });
    };

    const token = jwt.sign(
      { ownerId: owner.id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    const { rows: pref } = await pool.query(
      "SELECT user_id FROM user_preferences WHERE user_id = $1", 
      [owner.id]
    )

    const isNewUser = pref.length === 0;
    console.log(`User ${owner.id} login - isNewUser: ${isNewUser}, preferences found: ${pref.length}`);

    res.json({ 
      token: token,
      isNewUser: isNewUser
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server failed", error: error });
  }
});

// ---------------------------------------------------------------------------
// FORGOT PASSWORD
// POST /pet/forgot-password
// Body: { email }
// Creates a one-time reset token (valid for 1 hour), stores only its SHA-256
// hash in password_resets, and emails a reset link to the user. Always returns
// the same generic response so this endpoint can't reveal registered emails.
// ---------------------------------------------------------------------------
route.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    const emailError = validateEmail(email);
    if (emailError) {
      return res.status(400).send({ message: emailError });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const { rows } = await pool.query(
      'SELECT id FROM owners WHERE email = $1', [normalizedEmail]
    );

    if (rows.length > 0) {
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

      // Only one active reset token per user
      await pool.query('DELETE FROM password_resets WHERE user_id = $1', [rows[0].id]);
      await pool.query(
        "INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES ($1, $2, NOW() + INTERVAL '1 hour')",
        [rows[0].id, tokenHash]
      );

      const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
      const resetUrl = `${frontendUrl}/reset-password?token=${token}`;

      try {
        await sendResetEmail(email, resetUrl);
      } catch (mailError) {
        // Don't fail the request if email delivery fails; log the link instead
        console.error("Reset email failed:", mailError.message);
        console.log(`[forgot-password] Reset link for ${email}: ${resetUrl}`);
      }
    }

    res.json({
      message: "If an account exists for that email, a reset link has been sent."
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server failed" });
  }
});

// ---------------------------------------------------------------------------
// RESET PASSWORD
// POST /pet/reset-password
// Body: { token, password }
// Validates the token (exists and not expired), updates the owner's password
// hash and deletes all reset tokens for that user.
// ---------------------------------------------------------------------------
route.post("/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).send({ message: "Token and password are required" });
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).send({ message: passwordError });
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const { rows } = await pool.query(
      'SELECT id, user_id FROM password_resets WHERE token_hash = $1 AND expires_at > NOW()',
      [tokenHash]
    );

    if (rows.length === 0) {
      return res.status(400).send({ message: "Invalid or expired reset link" });
    }

    const hashed = await bcrypt.hash(password, 10);

    await pool.query(
      'UPDATE owners SET password_hash = $1 WHERE id = $2',
      [hashed, rows[0].user_id]
    );
    await pool.query('DELETE FROM password_resets WHERE user_id = $1', [rows[0].user_id]);

    res.json({ message: "Password reset successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server failed" });
  }
});

// dashboard
route.get("/swipe", check, async (req, res) => {
  try {
    const ownerId = req.user.ownerId;

    // specific user dashboard
    const { rows } = await pool.query(
      'select * from swipes where user_id = $1',[ownerId]
    )

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server failed", error: error })
  }
});

// fetch pets
route.get("/adopt", check, async (req, res) => {
  try {

    const ownerId = req.user.ownerId;

    const { rows } = await pool.query(
      'SELECT pets.* FROM pets LEFT JOIN swipes ON pets.id = swipes.pet_id AND swipes.user_id = $1 WHERE swipes.pet_id IS NULL AND pets.is_adopted = 0 AND (pets.owner_id IS NULL OR pets.owner_id <> $1)', [ownerId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server failed", error: error })
  }
});

// for reject/Want
route.post("/adopted/:id", check, async (req, res) => {
  try {
    const petId = req.params.id;
    const ownerId = req.user.ownerId;
    const { decision } = req.body;

    if (decision !== "like" && decision !== "pass") {
      return res.status(400).json({ message: "Invalid decision" });
    }

    // A "like" creates an adoption request that waits for the pet owner's approval.
    // The pet is only marked adopted once the owner accepts the request.
    await pool.query(
      'insert into swipes (user_id, pet_id, decision, status) values ($1, $2, $3, $4)',
      [ownerId, petId, decision, "pending"]
    );

    console.log("decision recorded");

    res.json({
      message: "success"
    });
  } catch (error) {
    console.error(error);

    // 1. Handle Duplicates (If user swipes twice)
    if (error.code === '23505') {
        return res.status(409).json({ message: "You already swiped on this pet!" });
    }

    res.status(500).send({ message: "Server Failed", error: error })
  }
});

// fetch owner info
route.get("/owner/info", check, async (req, res) => {
  try {
    const ownerId = req.user.ownerId;

    const { rows } = await pool.query(
      'select id, username, email, created_at from owners where id = $1',[ownerId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server failed", error: error });
  }
});

// fetch the user's heart pets
route.get("/owner/heart", check, async (req, res) => {
  try {
    const ownerId = req.user.ownerId;

    const { rows } = await pool.query(
      `SELECT pets.* FROM swipes 
       JOIN pets ON swipes.pet_id = pets.id 
       WHERE swipes.user_id = $1 AND swipes.decision = 'like'`,
      [ownerId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server failed", error: error });
  }
});

route.get("/history", check, async (req, res) => {
  try {
    const ownerId = req.user.ownerId;

    const { rows } = await pool.query(
      `SELECT pets.*, swipes.decision FROM swipes JOIN pets ON swipes.pet_id = pets.id WHERE swipes.user_id = $1 AND swipes.decision IN ('like', 'pass')`,[ownerId]
    )

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server Failed", error: error });
  }
})

// ---------------------------------------------------------------
// YOUR PETS
// GET /pet/your-pets
// Pets the user liked, together with the status of their adoption request
// (pending | approved | rejected)
// ---------------------------------------------------------------
route.get("/your-pets", check, async (req, res) => {
  try {
    const ownerId = req.user.ownerId;

    const { rows } = await pool.query(
      `SELECT pets.*, swipes.status, swipes.created_at AS requested_at, swipes.responded_at
       FROM swipes
       JOIN pets ON pets.id = swipes.pet_id
       WHERE swipes.user_id = $1 AND swipes.decision = 'like'
       ORDER BY swipes.created_at DESC, swipes.id DESC`,
      [ownerId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server Failed", error: error });
  }
});

// ---------------------------------------------------------------
// NOTIFICATIONS
// GET /pet/notifications
//  - requests: pending likes on pets owned by the user (accept / reject)
//  - updates:  approved / rejected results for the user's own requests
// ---------------------------------------------------------------
route.get("/notifications", check, async (req, res) => {
  try {
    const ownerId = req.user.ownerId;

    const { rows: requests } = await pool.query(
      `SELECT swipes.id AS request_id, swipes.pet_id, swipes.created_at, swipes.owner_seen,
              pets.name AS pet_name, pets.image_url AS pet_image_url, pets.species AS pet_species,
              owners.id AS requester_id, owners.username AS requester_username, owners.email AS requester_email
       FROM swipes
       JOIN pets ON pets.id = swipes.pet_id
       JOIN owners ON owners.id = swipes.user_id
       WHERE pets.owner_id = $1 AND swipes.decision = 'like' AND swipes.status = 'pending'
       ORDER BY swipes.created_at DESC, swipes.id DESC`,
      [ownerId]
    );

    const { rows: updates } = await pool.query(
      `SELECT swipes.id AS request_id, swipes.status, swipes.responded_at,
              pets.id AS pet_id, pets.name AS pet_name, pets.image_url AS pet_image_url, pets.species AS pet_species
       FROM swipes
       JOIN pets ON pets.id = swipes.pet_id
       WHERE swipes.user_id = $1 AND swipes.decision = 'like' AND swipes.status IN ('approved', 'rejected')
       ORDER BY swipes.responded_at DESC NULLS LAST, swipes.id DESC`,
      [ownerId]
    );

    res.json({ requests, updates });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server Failed", error: error });
  }
});

// GET /pet/notifications/count
// Unread notification count for the red dot in the nav
route.get("/notifications/count", check, async (req, res) => {
  try {
    const ownerId = req.user.ownerId;

    const { rows } = await pool.query(
      `SELECT
         (SELECT COUNT(*)::int FROM swipes JOIN pets ON pets.id = swipes.pet_id
           WHERE pets.owner_id = $1 AND swipes.decision = 'like'
             AND swipes.status = 'pending' AND swipes.owner_seen = FALSE) AS requests,
         (SELECT COUNT(*)::int FROM swipes
           WHERE swipes.user_id = $1 AND swipes.decision = 'like'
             AND swipes.status IN ('approved', 'rejected') AND swipes.requester_seen = FALSE) AS updates`,
      [ownerId]
    );

    res.json({ count: rows[0].requests + rows[0].updates });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server Failed", error: error });
  }
});

// POST /pet/notifications/seen
// Marks all of the user's notifications as read (called when the page is opened)
route.post("/notifications/seen", check, async (req, res) => {
  try {
    const ownerId = req.user.ownerId;

    await pool.query(
      `UPDATE swipes SET owner_seen = TRUE
       FROM pets
       WHERE pets.id = swipes.pet_id AND pets.owner_id = $1
         AND swipes.decision = 'like' AND swipes.status = 'pending' AND swipes.owner_seen = FALSE`,
      [ownerId]
    );

    await pool.query(
      `UPDATE swipes SET requester_seen = TRUE
       WHERE user_id = $1 AND decision = 'like'
         AND status IN ('approved', 'rejected') AND requester_seen = FALSE`,
      [ownerId]
    );

    res.json({ message: "Notifications marked as seen" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server Failed", error: error });
  }
});

// ---------------------------------------------------------------
// ACCEPT / REJECT AN ADOPTION REQUEST
// POST /pet/requests/:id/respond
// Body: { action: "accept" | "reject" }
// Only the owner of the requested pet can answer. Accepting marks the
// pet as adopted and declines the other pending requests for that pet.
// The requester sees the result as a notification and on "Your pets".
// ---------------------------------------------------------------
route.post("/requests/:id/respond", check, async (req, res) => {
  try {
    const ownerId = req.user.ownerId;
    const requestId = req.params.id;
    const { action } = req.body;

    if (action !== "accept" && action !== "reject") {
      return res.status(400).json({ message: "Invalid action" });
    }

    const { rows } = await pool.query(
      `SELECT swipes.id, swipes.pet_id, swipes.user_id, swipes.status, pets.owner_id
       FROM swipes
       JOIN pets ON pets.id = swipes.pet_id
       WHERE swipes.id = $1 AND swipes.decision = 'like'`,
      [requestId]
    );

    const request = rows[0];
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }
    if (request.owner_id !== ownerId) {
      return res.status(403).json({ message: "This request is not for your pet" });
    }
    if (request.status !== "pending") {
      return res.status(409).json({ message: "This request was already answered" });
    }

    const newStatus = action === "accept" ? "approved" : "rejected";

    await pool.query(
      `UPDATE swipes SET status = $1, responded_at = NOW(), owner_seen = TRUE WHERE id = $2`,
      [newStatus, requestId]
    );

    if (action === "accept") {
      await pool.query('UPDATE pets SET is_adopted = 1 WHERE id = $1', [request.pet_id]);

      // Decline the other pending requests for this pet so those users are notified too
      await pool.query(
        `UPDATE swipes SET status = 'rejected', responded_at = NOW(), requester_seen = FALSE
         WHERE pet_id = $1 AND decision = 'like' AND status = 'pending' AND id <> $2`,
        [request.pet_id, requestId]
      );
    }

    res.json({ message: "Request " + newStatus, status: newStatus });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server Failed", error: error });
  }
});

// GET /pet/users/:id
// Public profile of a user (used by "View profile" in notifications)
route.get("/users/:id", check, async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, username, email, created_at FROM owners WHERE id = $1',
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const { rows: counts } = await pool.query(
      `SELECT
         (SELECT COUNT(*)::int FROM swipes WHERE user_id = $1 AND decision = 'like') AS liked_count,
         (SELECT COUNT(*)::int FROM pets WHERE owner_id = $1) AS pets_count`,
      [req.params.id]
    );

    res.json({ ...rows[0], ...counts[0] });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server Failed", error: error });
  }
});

// GET /pet/my-pets
// Pets the user has posted for adoption (Profile page)
route.get("/my-pets", check, async (req, res) => {
  try {
    const ownerId = req.user.ownerId;

    const { rows } = await pool.query(
      'SELECT * FROM pets WHERE owner_id = $1 ORDER BY id DESC',
      [ownerId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server Failed", error: error });
  }
});

// POST /pet/upload
// Upload a pet photo from the user's files (multipart form, field name "image").
// Returns { url } pointing at the stored file, which is then sent as image_url.
route.post("/upload", check, (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      const message = err.code === "LIMIT_FILE_SIZE"
        ? "Image must be 5 MB or smaller"
        : err.message || "Upload failed";
      return res.status(400).json({ message });
    }
    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded" });
    }
    res.status(201).json({ url: `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}` });
  });
});

// POST /pet/pets
// Post a new pet for adoption. The logged-in user becomes the pet's owner.
route.post("/pets", check, async (req, res) => {
  try {
    const ownerId = req.user.ownerId;
    const { name, species, age, description, image_url } = req.body;

    const cleanName = typeof name === "string" ? name.trim() : "";
    if (!cleanName) return res.status(400).json({ message: "Name is required" });
    if (cleanName.length > 60) return res.status(400).json({ message: "Name must be 60 characters or less" });

    const cleanSpecies = typeof species === "string" ? species.trim().toLowerCase() : "";
    if (!cleanSpecies) return res.status(400).json({ message: "Species is required" });
    if (cleanSpecies.length > 30) return res.status(400).json({ message: "Species must be 30 characters or less" });

    let cleanAge = null;
    if (age !== undefined && age !== null && age !== "") {
      cleanAge = Number(age);
      if (!Number.isInteger(cleanAge) || cleanAge < 0 || cleanAge > 40) {
        return res.status(400).json({ message: "Age must be a whole number between 0 and 40" });
      }
    }

    const cleanDescription = typeof description === "string" ? description.trim() : "";
    if (cleanDescription.length > 500) {
      return res.status(400).json({ message: "Description must be 500 characters or less" });
    }

    let cleanImage = typeof image_url === "string" ? image_url.trim() : "";
    if (cleanImage && !/^https?:\/\//i.test(cleanImage)) {
      return res.status(400).json({ message: "Image URL must start with http:// or https://" });
    }
    if (!cleanImage) {
      cleanImage = cleanSpecies === "cat"
        ? "https://cataas.com/cat?width=600&height=400"
        : `https://placedog.net/600/400?id=${1 + Math.floor(Math.random() * 80)}`;
    }

    const { rows } = await pool.query(
      `INSERT INTO pets
         (owner_id, name, species, age, description, image_url,
          energy_score, independence_score, kid_friendly_score, space_needed_score, shedding_score, is_adopted)
       VALUES ($1, $2, $3, $4, $5, $6, 3, 3, 3, 3, 3, 0)
       RETURNING *`,
      [ownerId, cleanName, cleanSpecies, cleanAge, cleanDescription || null, cleanImage]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server Failed", error: error });
  }
});

// for getting the user's answers on quiz - NEW
route.post("/test", check, async(req, res) => {

  const ownerId = req.user.ownerId;
  const { energy, independence, kids, space, shedding } = req.body;

    try {
        console.log("Saving quiz preferences for user:", ownerId);
        console.log("Preferences:", { energy, independence, kids, space, shedding });

      // 1. Save/Update preferences in PostgreSQL
        const sql = `
            INSERT INTO user_preferences 
            (user_id, energy_pref, independence_pref, kids_pref, space_pref, shedding_pref) 
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (user_id) DO UPDATE SET 
            energy_pref = EXCLUDED.energy_pref, 
            independence_pref = EXCLUDED.independence_pref,
            kids_pref = EXCLUDED.kids_pref,
            space_pref = EXCLUDED.space_pref,
            shedding_pref = EXCLUDED.shedding_pref
        `;

        await pool.query(sql, [
          ownerId, energy, independence, kids, space, shedding
        ]);

        console.log("Preferences saved successfully");

        // 2. Return success immediately (ML is optional)
        res.status(200).json({
            message: "Preferences saved successfully!"
        });

    } catch (error) {
        console.error("Error in Quiz Route:", error);
        console.error("Error details:", {
            message: error.message,
            code: error.code,
            detail: error.detail
        });
        res.status(500).json({ message: "Server error", error: error.message }); 
    }
})

// displays the best match pet for you
route.get('/recommendations', check, async (req, res) => {
    const userId = req.user.ownerId;

    try {
        console.log("Getting recommendations for user:", userId);
        
        // 1. Get the user's specific preferences from PostgreSQL
        const { rows: prefs } = await pool.query(
            "SELECT energy_pref, independence_pref, kids_pref, space_pref, shedding_pref FROM user_preferences WHERE user_id = $1",
            [userId]
        );

        console.log("User preferences found:", prefs.length);

        // If no preferences, return all available pets (user hasn't taken quiz)
        if (prefs.length === 0) {
            console.log("No preferences found, returning all available pets");
            const { rows: pets } = await pool.query(
                'SELECT pets.* FROM pets LEFT JOIN swipes ON pets.id = swipes.pet_id AND swipes.user_id = $1 WHERE swipes.pet_id IS NULL AND pets.is_adopted = 0 AND (pets.owner_id IS NULL OR pets.owner_id <> $1) ORDER BY pets.id LIMIT 20',
                [userId]
            );
            return res.json({ matches: pets, message: "Take the quiz for personalized matches!" });
        }

        const user = prefs[0];
        console.log("User preferences:", user);

        // 2. Get all available pets (not swiped by this user)
        const { rows: pets } = await pool.query(
            'SELECT pets.* FROM pets LEFT JOIN swipes ON pets.id = swipes.pet_id AND swipes.user_id = $1 WHERE swipes.pet_id IS NULL AND pets.is_adopted = 0 AND (pets.owner_id IS NULL OR pets.owner_id <> $1) ORDER BY pets.id',
            [userId]
        );

        console.log("Found", pets.length, "available pets");

        // 3. Try ML recommendations if server is available
        try {
            const mlServerUrl = process.env.ML_SERVER_URL || 'https://pet-adoption-ml.onrender.com/recommend';
            console.log("Trying ML server at:", mlServerUrl);
            
            const pythonRes = await axios.post(mlServerUrl, {
                energy: user.energy_pref,
                independence: user.independence_pref,
                kids: user.kids_pref,
                space: user.space_pref,
                shedding: user.shedding_pref
            }, { timeout: 5000 });
            
            console.log("ML recommendations received");

            // The ML model doesn't know about swipes/adoptions, so keep only
            // pets that are still available, then append the rest of the deck.
            const byId = new Map(pets.map((p) => [p.id, p]));
            const seen = new Set();
            const ordered = [];

            for (const match of pythonRes.data?.matches || []) {
                const pet = byId.get(Number(match.id));
                if (pet && !seen.has(pet.id)) {
                    ordered.push(pet);
                    seen.add(pet.id);
                }
            }

            for (const pet of pets) {
                if (!seen.has(pet.id)) ordered.push(pet);
            }

            return res.json({ ...pythonRes.data, matches: ordered });
        } catch (mlError) {
            console.error("ML Server Error:", mlError.message);
            console.log("Using fallback: returning all available pets");
        }
        
        // Fallback: Return all available pets
        return res.json({ matches: pets });

    } catch (error) {
        console.error("Recommendations Error:", error);
        console.error("Error details:", {
            message: error.message,
            code: error.code,
            detail: error.detail,
            stack: error.stack
        });
        res.status(500).json({ 
            message: "Failed to get recommendations", 
            error: error.message
        });
    }
});

export default route;