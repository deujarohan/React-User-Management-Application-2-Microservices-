/**
 * models/User.js
 * ==============
 * Mongoose schema and model for a "User" document stored in MongoDB.
 *
 * Each document maps to one row in the users collection and mirrors
 * the fields collected by the React form on the frontend.
 *
 * Mongoose provides:
 *   • Schema validation   – required fields, min/max lengths, regex
 *   • Timestamps          – createdAt / updatedAt added automatically
 *   • Virtual fields      – fullName derived from firstName + lastName
 */

const mongoose = require('mongoose');

// =============================================================
//  SCHEMA DEFINITION
// =============================================================
const userSchema = new mongoose.Schema(
  {
    // ── Personal Information ──────────────────────────────────
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,               // strip leading/trailing whitespace
      minlength: [2, 'First name must be at least 2 characters'],
      maxlength: [50, 'First name cannot exceed 50 characters'],
    },

    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      minlength: [2, 'Last name must be at least 2 characters'],
      maxlength: [50, 'Last name cannot exceed 50 characters'],
    },

    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
    },

    // ── Contact Information ───────────────────────────────────
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,             // no two users may share the same email
      lowercase: true,          // normalize to lowercase
      trim: true,
      match: [
        /^\S+@\S+\.\S+$/,
        'Please provide a valid email address',
      ],
    },

    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
    },

    // ── Address Information ───────────────────────────────────
    address1: {
      type: String,
      required: [true, 'Address line 1 is required'],
      trim: true,
      maxlength: [100, 'Address 1 cannot exceed 100 characters'],
    },

    address2: {
      type: String,
      trim: true,
      maxlength: [100, 'Address 2 cannot exceed 100 characters'],
      default: '',
    },

    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [60, 'City cannot exceed 60 characters'],
    },

    postalCode: {
      type: String,
      required: [true, 'Postal code is required'],
      trim: true,
      maxlength: [20, 'Postal code cannot exceed 20 characters'],
    },

    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
      maxlength: [60, 'Country cannot exceed 60 characters'],
    },

    // ── Miscellaneous ─────────────────────────────────────────
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    /**
     * timestamps: true
     * Automatically adds two fields to every document:
     *   • createdAt – ISO date when the document was first inserted
     *   • updatedAt – ISO date of the most recent update
     */
    timestamps: true,

    /**
     * toJSON / toObject with virtuals: true
     * Ensures virtual fields (e.g. fullName) are included when the
     * document is serialized to JSON for the API response.
     */
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// =============================================================
//  VIRTUAL FIELDS
// =============================================================

/**
 * fullName virtual
 * Derived at read-time; never stored in MongoDB.
 * Usage: user.fullName  →  "Jane Doe"
 */
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// =============================================================
//  INDEXES
// =============================================================

// Email is already unique (index created by the unique: true option).
// Add a compound text index on name + city for future search features.
userSchema.index({ firstName: 'text', lastName: 'text', city: 'text' });

// =============================================================
//  MODEL EXPORT
// =============================================================

/**
 * mongoose.model(name, schema)
 * Compiles the schema into a Model class.
 * The first argument ('User') becomes the collection name in MongoDB
 * after pluralisation → 'users'.
 */
module.exports = mongoose.model('User', userSchema);
