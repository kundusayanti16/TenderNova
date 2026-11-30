/**
 * Notification Model (models/Notification.js)
 *
 * Stores in-app notifications for MSMEs (new matches, deadline alerts,
 * saved tender updates, profile completeness reminders, and eligibility updates).
 */

import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'new_match',
        'deadline_approaching',
        'saved_tender_update',
        'profile_incomplete',
        'eligibility_update',
        'system',
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 600,
    },
    tenderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tender',
      default: null,
    },
    link: {
      type: String,
      trim: true,
      default: '/dashboard',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export default mongoose.models.Notification ||
  mongoose.model('Notification', NotificationSchema);
