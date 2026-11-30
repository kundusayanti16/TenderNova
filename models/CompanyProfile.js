/**
 * CompanyProfile Model (models/CompanyProfile.js)
 *
 * Stores detailed MSME business, financial, capability, and certification
 * data used by the TenderNova matching engine.
 */

import mongoose from 'mongoose';

const CertificationsSchema = new mongoose.Schema(
  {
    udyamRegistration: { type: Boolean, default: false },
    udyamNumber: { type: String, trim: true, default: '' },
    gstRegistration: { type: Boolean, default: false },
    gstNumber: { type: String, trim: true, default: '' },
    isoCertification: { type: Boolean, default: false },
    isoDetails: { type: String, trim: true, default: '' },
    nsicRegistration: { type: Boolean, default: false },
    startupIndiaRecognition: { type: Boolean, default: false },
    otherCertifications: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const CompanyProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    // Basic Information
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 160,
    },
    companyDescription: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },
    industry: {
      type: String,
      trim: true,
      default: '',
    },
    businessType: {
      type: String,
      enum: ['Micro', 'Small', 'Medium', ''],
      default: '',
    },
    yearOfEstablishment: {
      type: Number,
      min: [1900, 'Year of establishment must be 1900 or later'],
      max: [2030, 'Year of establishment cannot be in the distant future'],
      default: null,
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    district: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    pinCode: {
      type: String,
      trim: true,
      default: '',
    },

    // Financial Information (stored in INR)
    annualTurnover: {
      type: Number,
      min: [0, 'Annual turnover cannot be negative'],
      default: null,
    },
    plantMachineryInvestment: {
      type: Number,
      min: [0, 'Investment cannot be negative'],
      default: null,
    },

    // Business Capabilities
    productsOffered: {
      type: [String],
      default: [],
    },
    servicesOffered: {
      type: [String],
      default: [],
    },
    expertiseAreas: {
      type: [String],
      default: [],
    },
    capabilityKeywords: {
      type: [String],
      default: [],
    },

    // Certifications
    certifications: {
      type: CertificationsSchema,
      default: () => ({}),
    },

    // Profile completeness percentage (0 - 100)
    profileCompleteness: {
      type: Number,
      min: 0,
      max: 100,
      default: 15,
    },
  },
  {
    timestamps: true,
  }
);

CompanyProfileSchema.index({ industry: 1, state: 1 });
CompanyProfileSchema.index({ businessType: 1 });

export default mongoose.models.CompanyProfile ||
  mongoose.model('CompanyProfile', CompanyProfileSchema);
