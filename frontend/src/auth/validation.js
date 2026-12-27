export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const USERNAME_REGEX = /^[A-Za-z0-9_]{3,20}$/;

export function validateUsername(username) {
  const value = (username || "").trim();
  if (!value) return "Username is required";
  if (!USERNAME_REGEX.test(value)) {
    return "Username must be 3–20 characters and use only letters, numbers, and underscores";
  }
  return null;
}

export function validateEmail(email) {
  const value = (email || "").trim();
  if (!value) return "Email is required";
  if (value.length > 254 || !EMAIL_REGEX.test(value)) return "Enter a valid email, like you@example.com.";
  return null;
}

export function validatePassword(password) {
  if (!password) return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 72) return "Password must be at most 72 characters";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number";
  }
  return null;
}

export function getPasswordStrength(password) {
  if (!password) return null;

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { level: 1, label: "Weak", barClass: "bg-[#C0392B]", textClass: "text-[#C0392B]" };
  if (score <= 3) return { level: 2, label: "Fair", barClass: "bg-[#D97706]", textClass: "text-[#D97706]" };
  return { level: 3, label: "Strong", barClass: "bg-[#0B7A58]", textClass: "text-[#0B7A58]" };
}
