/**
 * routes/users.js
 * ===============
 * Express router exposing the full CRUD REST API for User documents.
 *
 * All routes are prefixed with /api/users (mounted in index.js).
 *
 * Route summary:
 *   GET    /           – retrieve all users (supports ?page & ?limit)
 *   POST   /           – create a new user
 *   GET    /:id        – get a single user by MongoDB ObjectId
 *   PUT    /:id        – replace / update fields of an existing user
 *   DELETE /:id        – permanently delete a user
 *
 * Protected routes use the `protect` middleware (JWT verification).
 */

const express = require('express');
const User = require('../models/User');
const protect = require('../middleware/auth');

const router = express.Router();

// =============================================================
//  GET /api/users  –  List all users (paginated)
// =============================================================
/**
 * @route   GET /api/users
 * @desc    Return all users sorted by lastName; supports pagination
 * @access  Protected (requires valid JWT)
 * @query   page  – page number (default 1)
 *          limit – documents per page (default 50)
 *          search – optional text search string
 */
router.get('/', protect, async (req, res) => {
  try {
    // Destructure and coerce query params with sensible defaults
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 50);
    const skip  = (page - 1) * limit;

    // Optional text search (firstName, lastName, city via text index)
    const filter = {};
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    // Execute count + find in parallel for performance
    const [total, users] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .sort({ lastName: 1, firstName: 1 })
        .skip(skip)
        .limit(limit)
        .lean(), // .lean() returns plain JS objects – faster than Mongoose docs
    ]);

    res.json({
      users,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (err) {
    console.error('GET /users error:', err);
    res.status(500).json({ message: 'Failed to retrieve users' });
  }
});

// =============================================================
//  POST /api/users  –  Create a new user
// =============================================================
/**
 * @route   POST /api/users
 * @desc    Create and persist a new user document
 * @access  Protected
 * @body    All User schema fields
 */
router.post('/', protect, async (req, res) => {
  try {
    // Build a new User document from the request body
    const user = new User(req.body);

    // Mongoose validates against the schema before saving
    const saved = await user.save();

    // 201 Created is the semantically correct status for a new resource
    res.status(201).json(saved);
  } catch (err) {
    // Mongoose validation errors have a specific structure
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    // Duplicate key (unique constraint violated – e.g. duplicate email)
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return res.status(409).json({
        message: `A user with that ${field} already exists`,
      });
    }

    console.error('POST /users error:', err);
    res.status(500).json({ message: 'Failed to create user' });
  }
});

// =============================================================
//  GET /api/users/:id  –  Get a single user
// =============================================================
/**
 * @route   GET /api/users/:id
 * @desc    Return one user document by its MongoDB _id
 * @access  Protected
 */
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    // CastError is thrown when the id string is not a valid ObjectId
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }
    console.error('GET /users/:id error:', err);
    res.status(500).json({ message: 'Failed to retrieve user' });
  }
});

// =============================================================
//  PUT /api/users/:id  –  Update a user
// =============================================================
/**
 * @route   PUT /api/users/:id
 * @desc    Update specified fields of an existing user
 * @access  Protected
 * @body    Partial or full User schema fields
 */
router.put('/:id', protect, async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,            // return the updated document (not the old one)
        runValidators: true,  // run schema validators on the updated data
        context: 'query',     // required for some validators to work on update
      }
    );

    if (!updated) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(updated);
  } catch (err) {
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: 'Validation failed', errors });
    }
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Email already in use by another user' });
    }
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }
    console.error('PUT /users/:id error:', err);
    res.status(500).json({ message: 'Failed to update user' });
  }
});

// =============================================================
//  DELETE /api/users/:id  –  Delete a user
// =============================================================
/**
 * @route   DELETE /api/users/:id
 * @desc    Permanently remove a user document from the database
 * @access  Protected
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 200 with a body (or 204 No Content – both are acceptable for DELETE)
    res.json({ message: 'User deleted successfully', id: deleted._id });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }
    console.error('DELETE /users/:id error:', err);
    res.status(500).json({ message: 'Failed to delete user' });
  }
});

module.exports = router;
