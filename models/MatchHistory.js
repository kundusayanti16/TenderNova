/**
 * MatchHistory Model (models/MatchHistory.js)
 *
 * Records eligibility checks and match evaluations performed by MSMEs
 * so the platform can provide historical auditability and admin analytics.
 */

import mongoose from 'mongoose';

const MatchHistorySchema = new mongoose.Schema(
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
    relevanceScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    eligibilityCategory: {
      type: String,
      enum: ['ELIGIBLE', 'ELIGIBLE WITH GAPS', 'NOT ELIGIBLE', 'NEEDS VERIFICATION'],
      required: true,
    },
    checkedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

MatchHistorySchema.index({ userId: 1, tenderId: 1 });
MatchHistorySchema.index({ eligibilityCategory: 1 });

export default mongoose.models.MatchHistory ||
  mongoose.model('MatchHistory', MatchHistorySchema);
