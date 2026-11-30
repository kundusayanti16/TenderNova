/**
 * Server-Side Input Validation & Sanitization Utilities (lib/validation.js)
 */

/**
 * Parses a comma-separated string or array into a clean array of trimmed non-empty strings.
 */
export function parseStringList(input) {
  if (Array.isArray(input)) {
    return input
      .map((item) => String(item).trim())
      .filter(Boolean);
  }
  if (typeof input === 'string') {
    return input
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Validates MSME registration input.
 */
export function validateRegistrationInput(body) {
  const errors = [];
  const fullName = String(body?.fullName || '').trim();
  const companyName = String(body?.companyName || '').trim();
  const email = String(body?.email || '').trim().toLowerCase();
  const password = String(body?.password || '');
  const confirmPassword = String(body?.confirmPassword || '');

  if (fullName.length < 2 || fullName.length > 100) {
    errors.push('Full name must be between 2 and 100 characters.');
  }
  if (companyName.length < 2 || companyName.length > 160) {
    errors.push('Business/company name must be between 2 and 160 characters.');
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.push('Please provide a valid email address.');
  }
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    errors.push('Password must contain at least one letter and one number.');
  }
  if (password !== confirmPassword) {
    errors.push('Password and confirm password do not match.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { fullName, companyName, email, password },
  };
}

/**
 * Validates login input.
 */
export function validateLoginInput(body) {
  const email = String(body?.email || '').trim().toLowerCase();
  const password = String(body?.password || '');
  const errors = [];

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.push('Please enter a valid email address.');
  }
  if (!password) {
    errors.push('Password is required.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { email, password },
  };
}

/**
 * Validates and normalizes MSME CompanyProfile payload.
 */
export function validateProfileInput(body) {
  const errors = [];
  const currentYear = new Date().getFullYear();

  const companyName = String(body?.companyName || '').trim();
  if (companyName.length < 2) {
    errors.push('Company name is required (at least 2 characters).');
  }

  let yearOfEstablishment = null;
  if (body?.yearOfEstablishment !== '' && body?.yearOfEstablishment !== null && body?.yearOfEstablishment !== undefined) {
    const yr = Number(body.yearOfEstablishment);
    if (!Number.isInteger(yr) || yr < 1900 || yr > currentYear) {
      errors.push(`Year of establishment must be between 1900 and ${currentYear}.`);
    } else {
      yearOfEstablishment = yr;
    }
  }

  const pinCode = String(body?.pinCode || '').trim();
  if (pinCode && !/^\d{6}$/.test(pinCode)) {
    errors.push('PIN code must be a 6-digit Indian postal code.');
  }

  let annualTurnover = null;
  if (body?.annualTurnover !== '' && body?.annualTurnover !== null && body?.annualTurnover !== undefined) {
    const val = Number(body.annualTurnover);
    if (Number.isNaN(val) || val < 0) {
      errors.push('Annual turnover must be a non-negative number.');
    } else {
      annualTurnover = val;
    }
  }

  let plantMachineryInvestment = null;
  if (
    body?.plantMachineryInvestment !== '' &&
    body?.plantMachineryInvestment !== null &&
    body?.plantMachineryInvestment !== undefined
  ) {
    const inv = Number(body.plantMachineryInvestment);
    if (Number.isNaN(inv) || inv < 0) {
      errors.push('Plant and machinery investment must be a non-negative number.');
    } else {
      plantMachineryInvestment = inv;
    }
  }

  const businessType = String(body?.businessType || '').trim();
  if (businessType && !['Micro', 'Small', 'Medium'].includes(businessType)) {
    errors.push('Business type must be Micro, Small, or Medium.');
  }

  const certs = body?.certifications || {};

  const sanitized = {
    companyName,
    companyDescription: String(body?.companyDescription || '').trim().slice(0, 2000),
    industry: String(body?.industry || '').trim(),
    businessType,
    yearOfEstablishment,
    state: String(body?.state || '').trim(),
    district: String(body?.district || '').trim(),
    city: String(body?.city || '').trim(),
    pinCode,
    annualTurnover,
    plantMachineryInvestment,
    productsOffered: parseStringList(body?.productsOffered),
    servicesOffered: parseStringList(body?.servicesOffered),
    expertiseAreas: parseStringList(body?.expertiseAreas),
    capabilityKeywords: parseStringList(body?.capabilityKeywords),
    certifications: {
      udyamRegistration: Boolean(certs.udyamRegistration),
      udyamNumber: String(certs.udyamNumber || '').trim(),
      gstRegistration: Boolean(certs.gstRegistration),
      gstNumber: String(certs.gstNumber || '').trim(),
      isoCertification: Boolean(certs.isoCertification),
      isoDetails: String(certs.isoDetails || '').trim(),
      nsicRegistration: Boolean(certs.nsicRegistration),
      startupIndiaRecognition: Boolean(certs.startupIndiaRecognition),
      otherCertifications: parseStringList(certs.otherCertifications),
    },
  };

  return {
    isValid: errors.length === 0,
    errors,
    data: sanitized,
  };
}

/**
 * Validates and normalizes Tender creation/update payload.
 */
export function validateTenderInput(body) {
  const errors = [];

  const title = String(body?.title || '').trim();
  const referenceNumber = String(body?.referenceNumber || '').trim().toUpperCase();
  const description = String(body?.description || '').trim();
  const issuingDepartment = String(body?.issuingDepartment || '').trim();
  const category = String(body?.category || '').trim();
  const industry = String(body?.industry || '').trim();
  const tenderLocation = String(body?.tenderLocation || '').trim();
  const officialUrl = String(body?.officialUrl || '').trim();

  if (title.length < 5) errors.push('Tender title must be at least 5 characters.');
  if (referenceNumber.length < 3) errors.push('Tender reference number is required.');
  if (description.length < 10) errors.push('Tender description must be at least 10 characters.');
  if (!issuingDepartment) errors.push('Issuing government department is required.');
  if (!category) errors.push('Tender category is required.');
  if (!industry) errors.push('Industry is required.');
  if (!tenderLocation) errors.push('Tender location is required.');

  const estimatedValue = Number(body?.estimatedValue);
  if (Number.isNaN(estimatedValue) || estimatedValue < 0) {
    errors.push('Estimated tender value must be a valid non-negative number.');
  }

  const minAnnualTurnover = Number(body?.minAnnualTurnover || 0);
  if (Number.isNaN(minAnnualTurnover) || minAnnualTurnover < 0) {
    errors.push('Minimum annual turnover must be a valid non-negative number.');
  }

  const requiredExperienceYears = Number(body?.requiredExperienceYears || 0);
  if (Number.isNaN(requiredExperienceYears) || requiredExperienceYears < 0) {
    errors.push('Required experience years must be a valid non-negative number.');
  }

  const publicationDate = body?.publicationDate ? new Date(body.publicationDate) : new Date();
  const submissionDeadline = new Date(body?.submissionDeadline);
  if (Number.isNaN(submissionDeadline.getTime())) {
    errors.push('Valid submission deadline date is required.');
  }
  if (Number.isNaN(publicationDate.getTime())) {
    errors.push('Valid publication date is required.');
  }

  if (!officialUrl || !/^https?:\/\/.+/i.test(officialUrl)) {
    errors.push('Official tender URL must start with http:// or https://.');
  }

  const status = String(body?.status || 'Open').trim();
  if (!['Open', 'Closing Soon', 'Closed', 'Archived'].includes(status)) {
    errors.push('Invalid tender status.');
  }

  const eligibleStates = parseStringList(body?.eligibleStates);

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      title,
      referenceNumber,
      description,
      issuingDepartment,
      category,
      industry,
      requiredProductsServices: parseStringList(body?.requiredProductsServices),
      tenderLocation,
      eligibleStates: eligibleStates.length > 0 ? eligibleStates : ['All India'],
      estimatedValue,
      minAnnualTurnover,
      requiredCertificates: parseStringList(body?.requiredCertificates),
      preferredCertificates: parseStringList(body?.preferredCertificates),
      requiredExperienceYears,
      mandatoryRequirements: parseStringList(body?.mandatoryRequirements),
      preferredRequirements: parseStringList(body?.preferredRequirements),
      publicationDate,
      submissionDeadline,
      officialUrl,
      status,
      isDemoData: body?.isDemoData !== undefined ? Boolean(body.isDemoData) : true,
      sourceLabel: String(body?.sourceLabel || 'Sample Demonstration Tender Record').trim(),
      lastUpdated: new Date(),
    },
  };
}

/**
 * Simple RFC-4180 compliant CSV parser for admin tender imports.
 * Supports quoted fields with commas or semicolons inside pipe-separated lists.
 */
export function parseCsvText(csvText) {
  const rows = [];
  let current = '';
  let inQuotes = false;
  let row = [];

  const text = String(csvText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!text) return [];

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(current.trim());
      current = '';
    } else if (char === '\n' && !inQuotes) {
      row.push(current.trim());
      if (row.some((cell) => cell !== '')) {
        rows.push(row);
      }
      row = [];
      current = '';
    } else {
      current += char;
    }
  }

  row.push(current.trim());
  if (row.some((cell) => cell !== '')) {
    rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());

  return rows.slice(1).map((values) => {
    const obj = {};
    headers.forEach((header, idx) => {
      obj[header] = values[idx] !== undefined ? values[idx] : '';
    });
    return obj;
  });
}
