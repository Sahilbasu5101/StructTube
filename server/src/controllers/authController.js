import crypto from "crypto";
import { User } from "../models/User.js";
import { getDbStatus } from "../config/db.js";
import { signAuthToken } from "../utils/token.js";

const memoryUsers = new Map();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derivedKey = crypto.scryptSync(password, salt, 64);
  const storedKey = Buffer.from(keyHex, "hex");
  if (derivedKey.length !== storedKey.length) return false;
  return crypto.timingSafeEqual(derivedKey, storedKey);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function registerUser(req, res, next) {
  try {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!name || name.length < 2) {
      return res.status(400).json({ message: "Please enter your name." });
    }
    if (!isValidEmail(email)) {
      return res
        .status(400)
        .json({ message: "Please enter a valid email address." });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters." });
    }

    const passwordHash = hashPassword(password);

    if (getDbStatus()) {
      const existing = await User.findOne({ email });
      if (existing) {
        return res
          .status(409)
          .json({ message: "An account with this email already exists." });
      }
      const user = await User.create({ name, email, passwordHash });
      const safeUser = { id: String(user._id), name: user.name, email: user.email };
      return res.status(201).json({
        message: "Account created successfully.",
        user: safeUser,
        token: signAuthToken(safeUser),
        storage: "mongodb",
      });
    }

    if (memoryUsers.has(email)) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }
    const user = {
      id: crypto.randomUUID(),
      name,
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    memoryUsers.set(email, user);
    const safeUser = { id: user.id, name: user.name, email: user.email };

    return res.status(201).json({
      message: "Account created successfully.",
      user: safeUser,
      token: signAuthToken(safeUser),
      storage: "memory",
    });
  } catch (error) {
    next(error);
  }
}

export async function loginUser(req, res, next) {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!isValidEmail(email) || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    if (getDbStatus()) {
      const user = await User.findOne({ email });
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ message: "Invalid email or password." });
      }
      const safeUser = { id: String(user._id), name: user.name, email: user.email };
      return res.status(200).json({
        message: "Signed in successfully.",
        user: safeUser,
        token: signAuthToken(safeUser),
        storage: "mongodb",
      });
    }

    const user = memoryUsers.get(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const safeUser = { id: user.id, name: user.name, email: user.email };
    return res.status(200).json({
      message: "Signed in successfully.",
      user: safeUser,
      token: signAuthToken(safeUser),
      storage: "memory",
    });
  } catch (error) {
    next(error);
  }
}

export async function getCurrentUser(req, res) {
  return res.status(200).json({
    user: req.user,
  });
}
