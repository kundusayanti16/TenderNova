/**
 * User Model (models/User.js)
 *
 * Stores authentication credentials and role-based access metadata.
 * Passwords are stored exclusively as bcrypt hashes in `passwordHash`.
 */

import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    companyName: {
      type: String,
      required: [true, 'Business or company name is required'],
      trim: true,
      minlength: [2, 'Company name must be at least 2 characters'],
      maxlength: [160, 'Company name cannot exceed 160 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false, // Never returned in standard queries unless explicitly selected
    },
    role: {
      type: String,
      enum: ['msme', 'admin'],
      default: 'msme',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ role: 1 });

export default mongoose.models.User || mongoose.model('User', UserSchema);
