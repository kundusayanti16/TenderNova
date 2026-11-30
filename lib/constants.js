/**
 * Shared Constants and Formatting Utilities (lib/constants.js)
 */

export const INDUSTRIES = [
  'Information Technology & Software',
  'Manufacturing & Engineering',
  'Construction & Infrastructure',
  'Electrical & Power Equipment',
  'Renewable Energy & Solar',
  'Healthcare & Medical Supplies',
  'Textiles & Apparel',
  'Logistics & Transportation',
  'Agriculture & Food Processing',
  'Printing, Packaging & Stationery',
  'Security & Facility Management',
  'Consulting & Professional Services',
];

export const INDIAN_STATES = [
  'All India',
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi NCR',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const BUSINESS_TYPES = ['Micro', 'Small', 'Medium'];

export const STANDARD_CERTIFICATIONS = [
  'Udyam Registration',
  'GST Registration',
  'ISO Certification',
  'NSIC Registration',
  'Startup India Recognition',
];

export const TENDER_CATEGORIES = [
  'Goods & Equipment',
  'IT & Digital Services',
  'Civil & Infrastructure Works',
  'Maintenance & Operations',
  'Consultancy Services',
  'Medical & Lab Supplies',
  'Renewable Energy Projects',
];

/**
 * Formats an INR integer into readable Indian currency (Lakhs / Crores / ₹).
 * @param {number|null|undefined} amount
 * @returns {string}
 */
export function formatINR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'Not specified';
  }
  const num = Number(amount);
  if (num === 0) return '₹0';
  if (num >= 10000000) {
    const cr = num / 10000000;
    return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
  }
  if (num >= 100000) {
    const lakhs = num / 100000;
    return `₹${lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(2)} Lakhs`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Formats a date string or Date into DD MMM YYYY.
 */
export function formatDate(dateInput) {
  if (!dateInput) return 'N/A';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return 'N/A';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Computes days remaining until a deadline date.
 */
export function getDaysRemaining(deadlineInput) {
  if (!deadlineInput) return null;
  const deadline = new Date(deadlineInput);
  if (Number.isNaN(deadline.getTime())) return null;
  const now = new Date();
  const diffMs = deadline.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Computes profile completeness percentage (0 - 100) from a CompanyProfile object.
 */
export function calculateProfileCompleteness(profile) {
  if (!profile) return 0;
  const checks = [
    Boolean(profile.companyName?.trim()),
    Boolean(profile.companyDescription?.trim()),
    Boolean(profile.industry?.trim()),
    Boolean(profile.businessType?.trim()),
    Boolean(profile.yearOfEstablishment),
    Boolean(profile.state?.trim()),
    Boolean(profile.city?.trim()),
    Boolean(profile.pinCode?.trim()),
    profile.annualTurnover !== null && profile.annualTurnover !== undefined && Number(profile.annualTurnover) >= 0,
    (profile.productsOffered?.length || 0) > 0 || (profile.servicesOffered?.length || 0) > 0,
    (profile.capabilityKeywords?.length || 0) > 0 || (profile.expertiseAreas?.length || 0) > 0,
    Boolean(
      profile.certifications?.udyamRegistration ||
        profile.certifications?.gstRegistration ||
        profile.certifications?.isoCertification ||
        profile.certifications?.nsicRegistration ||
        profile.certifications?.startupIndiaRecognition
    ),
  ];
  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}
