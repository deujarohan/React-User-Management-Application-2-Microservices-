/**
 * middleware/auth.js
 * ==================
 * Express middleware that protects routes by verifying JWT tokens.
 *
 * Usage:
 *   router.get('/protected', protect, handler)
 *
 * Flow:
 *   1. Read the Authorization header (format: "Bearer <token>")
 *   2. Verify the token's signature and expiry using JWT_SECRET
 *   3. Attach the decoded payload to req.admin for downstream handlers
 *   4. Call next() to pass control to the route handler
 *   5. On failure, return 401 Unauthorized
 */

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'userverse_secret_change_me';

/**
 * protect middleware
 * Verifies that the incoming request carries a valid JWT.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const protect = (req, res, next) => {
  // ── 1. Extract the token from the Authorization header ───────
  const authHeader = req.headers['authorization'];

  // Expect the format:  Authorization: Bearer <token>
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1]; // grab the part after "Bearer "

  // ── 2. Verify the token ───────────────────────────────────────
  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Attach the admin payload to the request so route handlers can use it
    req.admin = decoded; // { id, username, iat, exp }

    next(); // pass control to the next middleware / route handler
  } catch (err) {
    // jwt.verify throws if the token is expired or the signature is invalid
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired. Please log in again.' });
    }
    return res.status(401).json({ message: 'Invalid token.' });
  }
};

module.exports = protect;
