import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * Validate email format
 */
export function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
  return regex.test(email);
}

/**
 * Validate password: min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
 */
export function isValidPassword(password) {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return regex.test(password);
}

/**
 * Hash password
 */
export async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

/**
 * Compare password
 */
export async function comparePassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword);
}

/**
 * Generate JWT token
 */
export function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

/**
 * Signup helper
 * Handles validation, email check, password match, hashing
 * Returns { username, email, hashedPassword, company }
 */
export async function signupHelper({ username, email, password, confirmPassword, company }, pool) {
  if (!username || !email || !password || !confirmPassword) {
    throw new Error("Username, email and password are required");
  }

  if (!isValidEmail(email)) throw new Error("Invalid email format");
  if (!isValidPassword(password))
    throw new Error(
      "Password must be min 8 chars, include 1 uppercase, 1 lowercase, 1 number & 1 special char"
    );

  if (password !== confirmPassword) throw new Error("Passwords do not match");

  // Check if email exists
  const existingUser = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
  if (existingUser.rows.length > 0) throw new Error("Email already registered");

  const hashedPassword = await hashPassword(password);

  return { username, email, hashedPassword, company: company || null };
}

/**
 * Login helper
 * Handles validation, user check, password comparison, and JWT generation
 * Returns { user, token }
 */
export async function loginHelper({ email, password }, pool) {
  if (!email || !password) throw new Error("Email and password required");
  if (!isValidEmail(email)) throw new Error("Invalid email format");

  // Find user
  const result = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
  const user = result.rows[0];
  if (!user) throw new Error("Email not registered");

  // Compare password
  const match = await comparePassword(password, user.password);
  if (!match) throw new Error("Incorrect password");

  // Generate token
  const token = generateToken(user);

  return { user, token };
}
