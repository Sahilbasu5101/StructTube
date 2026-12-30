import crypto from "crypto";

const DEFAULT_EXPIRES_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "JWT_SECRET environment variable (min 16 chars) must be set in production."
    );
  }
  return "structtube-dev-only-jwt-secret-change-in-env";
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, "utf8");
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(str) {
  const normalized = str.replace(/-/g, "+").replace(/_/g, "/");
  const padLength = (4 - (normalized.length % 4)) % 4;
  return Buffer.from(normalized + "=".repeat(padLength), "base64").toString(
    "utf8"
  );
}

/**
 * Signs a compact HS256 JWT using Node's built-in crypto module.
 */
export function signAuthToken(payload, expiresInSeconds = DEFAULT_EXPIRES_SECONDS) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(
    JSON.stringify({
      sub: String(payload.id),
      email: payload.email,
      name: payload.name,
      iat: now,
      exp: now + expiresInSeconds,
    })
  );

  const signingInput = `${header}.${body}`;
  const signature = crypto
    .createHmac("sha256", getJwtSecret())
    .update(signingInput)
    .digest();

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

/**
 * Verifies HS256 signature (constant-time) and expiration claim.
 * Returns decoded payload or null if invalid/expired.
 */
export function verifyAuthToken(token) {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [header, body, sig] = parts;
  const signingInput = `${header}.${body}`;

  const expectedSig = base64UrlEncode(
    crypto.createHmac("sha256", getJwtSecret()).update(signingInput).digest()
  );

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(body));
    const now = Math.floor(Date.now() / 1000);
    if (!parsed?.sub || typeof parsed.exp !== "number" || parsed.exp <= now) {
      return null;
    }
    return {
      id: parsed.sub,
      email: parsed.email,
      name: parsed.name,
      iat: parsed.iat,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}
