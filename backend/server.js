import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import pet from "./routes/pet-backend.js";

dotenv.config();
const app = express();

const PORT = process.env.PORT || 10000;

// Uploaded pet photos are stored in backend/uploads and served at /uploads
const uploadsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "uploads");
app.use("/uploads", express.static(uploadsDir));

// Allowed browser origins: local dev, deployed frontends, plus FRONTEND_URL (comma-separated)
const allowedOrigins = [
  'http://localhost:5173',
  'https://pet-adoption-web-t3i8.onrender.com',
  'https://pet-adoption-1-y4pl.onrender.com',
  ...(process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map((origin) => origin.trim()).filter(Boolean)
    : [])
];

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

app.use(express.json());
app.use("/pet", pet);

app.use((req, res) => {
  res.status(404).send({ message: "Not found" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running at ${process.env.PORT}\nOkairi ${process.env.USER}`)
});