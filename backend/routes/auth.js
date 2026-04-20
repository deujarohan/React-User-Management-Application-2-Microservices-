/**
 * routes/auth.js
 * ==============
 * Express router handling authentication endpoints.
 *
 * Routes:
 *   POST /api/auth/login   – validate credentials → return JWT
 *   POST /api/auth/logout  – client-side only (JWT is stateless)
 */

const express = require('express');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const router = express.Router();

// Secret used to sign JWTs – pulled from .env
const JWT_SECRET = process.env.JWT_SECRET || 'userverse_secret_change_me';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '8h'; // token lifetime

// =============================================================
//  POST /api/auth/login
// =============================================================
/**
 * @route   POST /api/auth/login
 * @desc    Authenticate admin and return a signed JWT
 * @access  Public
 *
 * Body: { username, password }
 * Returns: { token, admin: { id, username } }
 */
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // ── 1. Basic input validation ─────────────────────────────
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    // ── 2. Look up the admin by username ──────────────────────
    const admin = await Admin.findOne({ username: username.toLowerCase().trim() });
    if (!admin) {
      // Use a generic message to avoid username enumeration attacks
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // ── 3. Compare the provided password against the stored hash ─
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // ── 4. Sign and return a JWT ──────────────────────────────
    const payload = { id: admin._id, username: admin.username };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });

    res.json({
      token,
      admin: { id: admin._id, username: admin.username },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// =============================================================
//  POST /api/auth/logout
// =============================================================
/**
 * @route   POST /api/auth/logout
 * @desc    Logout endpoint (JWT is stateless; client discards token)
 * @access  Public
 */
router.post('/logout', (_req, res) => {
  // With JWTs we don't maintain server-side sessions.
  // The client simply deletes the token from localStorage / state.
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;
