/**
 * models/Admin.js
 * ===============
 * A minimal Admin schema used exclusively for the login page.
 * In a production app you would extend this with roles, 2FA, etc.
 *
 * Passwords are stored as bcrypt hashes – NEVER plain text.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    // Stored as a bcrypt hash (cost factor 12)
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
  },
  { timestamps: true }
);

// =============================================================
//  PRE-SAVE HOOK  –  Hash the password before storing
// =============================================================
adminSchema.pre('save', async function (next) {
  // Only re-hash if the password field was modified (or is new)
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(12); // 12 rounds is a good default
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// =============================================================
//  INSTANCE METHOD  –  Compare a candidate password to the hash
// =============================================================
adminSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Admin', adminSchema);
