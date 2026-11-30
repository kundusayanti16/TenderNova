/**
 * Bookmark Model (models/Bookmark.js)
 *
 * Links an MSME user to saved/bookmarked tenders.
 * Compound unique index prevents duplicate bookmarks for the same user and tender.
 */

import mongoose from 'mongoose';

const BookmarkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tenderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tender',
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

BookmarkSchema.index({ userId: 1, tenderId: 1 }, { unique: true });

export default mongoose.models.Bookmark || mongoose.model('Bookmark', BookmarkSchema);
