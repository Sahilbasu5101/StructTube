import { verifyAuthToken } from "../utils/token.js";

/**
 * Protects private routes by validating the Authorization Bearer JWT.
 * Attaches verified user claims to `req.user`.
 */
export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required. Please log in again.",
    });
  }

  const token = authHeader.slice(7).trim();
  const payload = verifyAuthToken(token);

  if (!payload) {
    return res.status(401).json({
      message: "Invalid or expired session. Please log in again.",
    });
  }

  req.user = {
    id: payload.id,
    email: payload.email,
    name: payload.name,
  };
  next();
}
