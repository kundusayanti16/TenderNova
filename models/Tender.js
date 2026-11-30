/**
 * Tender Model (models/Tender.js)
 *
 * Represents a government tender record (seeded sample/demo data or admin-imported).
 * Includes source labeling and last-updated timestamp so users always see
 * provenance and disclaimer metadata.
 */

import mongoose from 'mongoose';

const TenderSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tender title is required'],
      trim: true,
      maxlength: 300,
    },
    referenceNumber: {
      type: String,
      required: [true, 'Tender reference number is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    description: {
      type: String,
      required: [true, 'Tender description is required'],
      trim: true,
      maxlength: 5000,
    },
    issuingDepartment: {
      type: String,
      required: [true, 'Issuing government department is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Tender category is required'],
      trim: true,
    },
    industry: {
      type: String,
      required: [true, 'Industry is required'],
      trim: true,
    },
    requiredProductsServices: {
      type: [String],
      default: [],
    },
    tenderLocation: {
      type: String,
      required: [true, 'Tender location is required'],
      trim: true,
    },
    eligibleStates: {
      type: [String],
      default: ['All India'],
    },
    estimatedValue: {
      type: Number,
      required: [true, 'Estimated tender value is required'],
      min: [0, 'Estimated value cannot be negative'],
    },
    minAnnualTurnover: {
      type: Number,
      default: 0,
      min: [0, 'Minimum annual turnover cannot be negative'],
    },
    requiredCertificates: {
      type: [String],
      default: [],
    },
    preferredCertificates: {
      type: [String],
      default: [],
    },
    requiredExperienceYears: {
      type: Number,
      default: 0,
      min: [0, 'Required experience cannot be negative'],
    },
    mandatoryRequirements: {
      type: [String],
      default: [],
    },
    preferredRequirements: {
      type: [String],
      default: [],
    },
    publicationDate: {
      type: Date,
      required: [true, 'Publication date is required'],
      default: Date.now,
    },
    submissionDeadline: {
      type: Date,
      required: [true, 'Submission deadline is required'],
    },
    officialUrl: {
      type: String,
      required: [true, 'Official tender URL is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Open', 'Closing Soon', 'Closed', 'Archived'],
      default: 'Open',
    },
    isDemoData: {
      type: Boolean,
      default: true,
    },
    sourceLabel: {
      type: String,
      default: 'Sample Demonstration Tender Record',
      trim: true,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

TenderSchema.index({ industry: 1, status: 1 });
TenderSchema.index({ submissionDeadline: 1 });
TenderSchema.index({ eligibleStates: 1 });
TenderSchema.index({ title: 'text', description: 'text', issuingDepartment: 'text' });

export default mongoose.models.Tender || mongoose.model('Tender', TenderSchema);
