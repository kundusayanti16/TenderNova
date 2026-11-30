/**
 * Intelligent Tender Matching Algorithm (lib/matching.js)
 *
 * CORE ARCHITECTURE NOTE FOR DEMONSTRATION / VIVA:
 * ------------------------------------------------
 * TenderNova strictly separates:
 *   1. RELEVANCE SCORE (0 - 100): How closely the MSME's domain, capabilities,
 *      financial scale, certifications, location, and experience align with the tender.
 *   2. ELIGIBILITY CATEGORY: Whether the MSME satisfies the tender's hard
 *      mandatory gatekeeping criteria.
 *
 * A business can achieve a 90% relevance score (perfect industry + products + location)
 * yet still be classified as NOT ELIGIBLE if it fails a single mandatory requirement
 * (such as minimum annual turnover or a mandatory ISO/NSIC certificate).
 *
 * Weighted Relevance Scoring Model (Total = 100%):
 *   1. Industry compatibility      – 25%
 *   2. Business capability match   – 25%
 *   3. Annual turnover             – 20%
 *   4. Certification match         – 15%
 *   5. Location compatibility      – 10%
 *   6. Experience match            –  5%
 *
 * Eligibility Categories:
 *   - ELIGIBLE            : All mandatory criteria satisfied; no mandatory/preferred gaps.
 *   - ELIGIBLE WITH GAPS  : All mandatory criteria satisfied; one or more preferred criteria missing.
 *   - NOT ELIGIBLE        : At least one mandatory requirement definitively failed.
 *   - NEEDS VERIFICATION  : No mandatory failure detected, but key profile information is missing/unverified.
 */

import { formatINR } from './constants.js';

export const WEIGHTS = {
  INDUSTRY: 25,
  CAPABILITY: 25,
  TURNOVER: 20,
  CERTIFICATION: 15,
  LOCATION: 10,
  EXPERIENCE: 5,
};

export const ELIGIBILITY_CATEGORIES = {
  ELIGIBLE: 'ELIGIBLE',
  ELIGIBLE_WITH_GAPS: 'ELIGIBLE WITH GAPS',
  NOT_ELIGIBLE: 'NOT ELIGIBLE',
  NEEDS_VERIFICATION: 'NEEDS VERIFICATION',
};

/**
 * Normalizes a string into lowercase alphanumeric tokens for keyword matching.
 */
function tokenize(text) {
  if (!text) return [];
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

/**
 * Normalizes an array of strings into lowercase trimmed phrases and tokens.
 */
function buildCapabilityCorpus(profile) {
  const phrases = [
    ...(profile?.productsOffered || []),
    ...(profile?.servicesOffered || []),
    ...(profile?.expertiseAreas || []),
    ...(profile?.capabilityKeywords || []),
    profile?.companyDescription || '',
  ]
    .map((s) => String(s).toLowerCase().trim())
    .filter(Boolean);

  const tokens = new Set();
  phrases.forEach((phrase) => {
    tokenize(phrase).forEach((t) => tokens.add(t));
  });

  return { phrases, tokens };
}

/**
 * Extracts all certificates held by an MSME in normalized lowercase form.
 */
function getProfileCertificates(profile) {
  const certs = profile?.certifications || {};
  const held = [];

  if (certs.udyamRegistration) held.push('udyam registration', 'udyam', 'msme registration');
  if (certs.gstRegistration) held.push('gst registration', 'gst');
  if (certs.isoCertification) {
    held.push('iso certification', 'iso');
    if (certs.isoDetails) held.push(certs.isoDetails.toLowerCase());
  }
  if (certs.nsicRegistration) held.push('nsic registration', 'nsic');
  if (certs.startupIndiaRecognition) held.push('startup india recognition', 'startup india', 'dpiit');

  (certs.otherCertifications || []).forEach((other) => {
    if (other && String(other).trim()) {
      held.push(String(other).toLowerCase().trim());
    }
  });

  return held;
}

/**
 * Checks whether a required certificate string is satisfied by the MSME's certificate list.
 */
function hasCertificate(heldCerts, requiredCert) {
  const req = String(requiredCert || '').toLowerCase().trim();
  if (!req) return true;

  // Match exact, substring, or canonical aliases (e.g. "ISO 9001" matches "iso certification" or "iso 9001")
  const reqBase = req.replace(/certification|registration|recognition/g, '').trim();
  return heldCerts.some((c) => {
    if (c === req || c.includes(req) || req.includes(c)) return true;
    if (reqBase.length >= 3 && (c.includes(reqBase) || reqBase.includes(c))) return true;
    return false;
  });
}

/**
 * Checks if any certification data has been filled out on the profile.
 */
function hasAnyCertificationDeclared(profile) {
  const certs = profile?.certifications;
  if (!certs) return false;
  return Boolean(
    certs.udyamRegistration ||
      certs.gstRegistration ||
      certs.isoCertification ||
      certs.nsicRegistration ||
      certs.startupIndiaRecognition ||
      (certs.otherCertifications && certs.otherCertifications.length > 0)
  );
}

/**
 * Factor 1: Industry Compatibility (25 points)
 */
function evaluateIndustry(profile, tender) {
  const profileIndustry = String(profile?.industry || '').trim().toLowerCase();
  const tenderIndustry = String(tender?.industry || '').trim().toLowerCase();
  const tenderCategory = String(tender?.category || '').trim().toLowerCase();

  if (!profileIndustry) {
    return {
      score: 0,
      status: 'unverified',
      message: 'Company industry is not specified in your profile.',
    };
  }

  if (profileIndustry === tenderIndustry) {
    return {
      score: WEIGHTS.INDUSTRY,
      status: 'matched',
      message: `Industry matches tender sector (${tender.industry}).`,
    };
  }

  // Partial credit for overlapping industry keywords or matching category keywords
  const profileTokens = new Set(tokenize(profileIndustry));
  const tenderTokens = [...tokenize(tenderIndustry), ...tokenize(tenderCategory)];
  const overlap = tenderTokens.filter((t) => profileTokens.has(t));

  if (overlap.length > 0) {
    return {
      score: Math.round(WEIGHTS.INDUSTRY * 0.6),
      status: 'partial',
      message: `Related industry alignment detected (${overlap.join(', ')}).`,
    };
  }

  return {
    score: 0,
    status: 'mismatch',
    message: `Primary industry (${profile.industry}) differs from tender industry (${tender.industry}).`,
  };
}

/**
 * Factor 2: Business Capability Match (25 points)
 */
function evaluateCapabilities(profile, tender) {
  const requiredItems = (tender?.requiredProductsServices || [])
    .map((s) => String(s).trim())
    .filter(Boolean);

  const { phrases, tokens } = buildCapabilityCorpus(profile);

  if (phrases.length === 0) {
    return {
      score: 0,
      status: 'unverified',
      matchedItems: [],
      missingItems: requiredItems,
      message: 'Products, services, and capability keywords are missing from your company profile.',
    };
  }

  if (requiredItems.length === 0) {
    return {
      score: WEIGHTS.CAPABILITY,
      status: 'matched',
      matchedItems: [],
      missingItems: [],
      message: 'No specific product/service keywords restricted by this tender.',
    };
  }

  const matchedItems = [];
  const missingItems = [];

  for (const reqItem of requiredItems) {
    const reqLower = reqItem.toLowerCase();
    const reqTokens = tokenize(reqLower);

    const directMatch = phrases.some((p) => p.includes(reqLower) || reqLower.includes(p));
    const tokenMatchCount = reqTokens.filter((t) => tokens.has(t)).length;
    const tokenMatchRatio = reqTokens.length > 0 ? tokenMatchCount / reqTokens.length : 0;

    if (directMatch || tokenMatchRatio >= 0.5) {
      matchedItems.push(reqItem);
    } else {
      missingItems.push(reqItem);
    }
  }

  const matchRatio = matchedItems.length / requiredItems.length;
  const score = Math.round(WEIGHTS.CAPABILITY * matchRatio);

  return {
    score,
    status: matchRatio === 1 ? 'matched' : matchRatio > 0 ? 'partial' : 'mismatch',
    matchedItems,
    missingItems,
    message:
      matchedItems.length > 0
        ? `Matched ${matchedItems.length} of ${requiredItems.length} required capabilities (${matchedItems.join(', ')}).`
        : `None of the required capabilities (${requiredItems.join(', ')}) were found in your profile.`,
  };
}

/**
 * Factor 3: Annual Turnover (20 points + Mandatory Eligibility Check)
 */
function evaluateTurnover(profile, tender) {
  const minTurnover = Number(tender?.minAnnualTurnover || 0);
  const companyTurnover = profile?.annualTurnover;

  if (minTurnover === 0) {
    return {
      score: WEIGHTS.TURNOVER,
      mandatoryOutcome: 'satisfied',
      message: 'No minimum annual turnover requirement specified for this tender.',
    };
  }

  if (companyTurnover === null || companyTurnover === undefined || companyTurnover === '') {
    return {
      score: 0,
      mandatoryOutcome: 'unverified',
      message: `Annual turnover is not provided. Tender requires minimum ${formatINR(minTurnover)}.`,
    };
  }

  const turnoverNum = Number(companyTurnover);

  if (turnoverNum >= minTurnover) {
    return {
      score: WEIGHTS.TURNOVER,
      mandatoryOutcome: 'satisfied',
      message: `Annual turnover (${formatINR(turnoverNum)}) meets minimum requirement (${formatINR(minTurnover)}).`,
    };
  }

  // Partial relevance points if close (e.g. >= 50%), but mandatory eligibility STILL FAILS
  const ratio = turnoverNum / minTurnover;
  const partialScore = ratio >= 0.5 ? Math.round(WEIGHTS.TURNOVER * ratio * 0.5) : 0;

  return {
    score: partialScore,
    mandatoryOutcome: 'failed',
    message: `Annual turnover (${formatINR(turnoverNum)}) is below the mandatory minimum of ${formatINR(minTurnover)}.`,
  };
}

/**
 * Factor 4: Certification Match (15 points + Mandatory/Preferred Eligibility Check)
 */
function evaluateCertifications(profile, tender) {
  const requiredCerts = (tender?.requiredCertificates || []).filter(Boolean);
  const preferredCerts = (tender?.preferredCertificates || []).filter(Boolean);
  const heldCerts = getProfileCertificates(profile);
  const anyDeclared = hasAnyCertificationDeclared(profile);

  const matchedMandatory = [];
  const failedMandatory = [];
  const unverifiedMandatory = [];
  const missingPreferred = [];
  const matchedPreferred = [];

  for (const cert of requiredCerts) {
    if (hasCertificate(heldCerts, cert)) {
      matchedMandatory.push(cert);
    } else if (!anyDeclared) {
      unverifiedMandatory.push(cert);
    } else {
      failedMandatory.push(cert);
    }
  }

  for (const cert of preferredCerts) {
    if (hasCertificate(heldCerts, cert)) {
      matchedPreferred.push(cert);
    } else {
      missingPreferred.push(cert);
    }
  }

  const totalChecked = requiredCerts.length + preferredCerts.length;
  let score = WEIGHTS.CERTIFICATION;

  if (totalChecked > 0) {
    // Mandatory certificates carry 75% of certification weight; preferred carry 25% (or 100% if only one type exists)
    if (requiredCerts.length > 0 && preferredCerts.length > 0) {
      const mandRatio = matchedMandatory.length / requiredCerts.length;
      const prefRatio = matchedPreferred.length / preferredCerts.length;
      score = Math.round(WEIGHTS.CERTIFICATION * (0.75 * mandRatio + 0.25 * prefRatio));
    } else if (requiredCerts.length > 0) {
      score = Math.round(WEIGHTS.CERTIFICATION * (matchedMandatory.length / requiredCerts.length));
    } else {
      score = Math.round(WEIGHTS.CERTIFICATION * (matchedPreferred.length / preferredCerts.length));
    }
  }

  return {
    score,
    matchedMandatory,
    failedMandatory,
    unverifiedMandatory,
    matchedPreferred,
    missingPreferred,
  };
}

/**
 * Factor 5: Location Compatibility (10 points + State Eligibility Check)
 */
function evaluateLocation(profile, tender) {
  const eligibleStates = (tender?.eligibleStates || ['All India']).map((s) => s.trim()).filter(Boolean);
  const isAllIndia = eligibleStates.some((s) => s.toLowerCase() === 'all india' || s.toLowerCase() === 'pan india');
  const companyState = String(profile?.state || '').trim();

  if (isAllIndia) {
    return {
      score: WEIGHTS.LOCATION,
      mandatoryOutcome: 'satisfied',
      message: 'Tender is open across All India.',
    };
  }

  if (!companyState) {
    return {
      score: 0,
      mandatoryOutcome: 'unverified',
      message: `Business state is not specified. Tender restricts eligibility to: ${eligibleStates.join(', ')}.`,
    };
  }

  const stateMatched = eligibleStates.some((s) => s.toLowerCase() === companyState.toLowerCase());
  if (stateMatched) {
    return {
      score: WEIGHTS.LOCATION,
      mandatoryOutcome: 'satisfied',
      message: `Business state (${companyState}) is within eligible states (${eligibleStates.join(', ')}).`,
    };
  }

  return {
    score: 0,
    mandatoryOutcome: 'failed',
    message: `Business state (${companyState}) is outside eligible tender states (${eligibleStates.join(', ')}).`,
  };
}

/**
 * Factor 6: Experience Match (5 points + Mandatory Experience Check)
 */
function evaluateExperience(profile, tender) {
  const requiredYears = Number(tender?.requiredExperienceYears || 0);
  const estYear = profile?.yearOfEstablishment;
  const currentYear = new Date().getFullYear();

  if (requiredYears === 0) {
    return {
      score: WEIGHTS.EXPERIENCE,
      mandatoryOutcome: 'satisfied',
      yearsInOperation: estYear ? Math.max(0, currentYear - Number(estYear)) : null,
      message: 'No minimum years of business experience specified.',
    };
  }

  if (!estYear) {
    return {
      score: 0,
      mandatoryOutcome: 'unverified',
      yearsInOperation: null,
      message: `Year of establishment is missing. Tender requires at least ${requiredYears} year(s) of experience.`,
    };
  }

  const yearsInOperation = Math.max(0, currentYear - Number(estYear));

  if (yearsInOperation >= requiredYears) {
    return {
      score: WEIGHTS.EXPERIENCE,
      mandatoryOutcome: 'satisfied',
      yearsInOperation,
      message: `Operational experience (${yearsInOperation} yrs since ${estYear}) satisfies minimum ${requiredYears} yr(s).`,
    };
  }

  return {
    score: Math.round(WEIGHTS.EXPERIENCE * (yearsInOperation / requiredYears) * 0.5),
    mandatoryOutcome: 'failed',
    yearsInOperation,
    message: `Operational experience (${yearsInOperation} yrs) is less than required ${requiredYears} yr(s).`,
  };
}

/**
 * Main Matching Function: Compares an MSME CompanyProfile against a Tender.
 *
 * @param {Object|null} profile - MSME CompanyProfile document
 * @param {Object} tender - Tender document
 * @returns {Object} Full match and preliminary eligibility assessment
 */
export function evaluateTenderMatch(profile, tender) {
  const matchedRequirements = [];
  const missingRequirements = [];
  const failedMandatoryRequirements = [];
  const unverifiedRequirements = [];
  const suggestedNextSteps = [];

  // Handle case where user has not created or filled a profile at all
  if (!profile) {
    return {
      relevanceScore: 0,
      scoreBreakdown: {
        industry: { score: 0, max: WEIGHTS.INDUSTRY },
        capability: { score: 0, max: WEIGHTS.CAPABILITY },
        turnover: { score: 0, max: WEIGHTS.TURNOVER },
        certification: { score: 0, max: WEIGHTS.CERTIFICATION },
        location: { score: 0, max: WEIGHTS.LOCATION },
        experience: { score: 0, max: WEIGHTS.EXPERIENCE },
      },
      eligibilityCategory: ELIGIBILITY_CATEGORIES.NEEDS_VERIFICATION,
      matchedRequirements: [],
      missingRequirements: [],
      failedMandatoryRequirements: [],
      unverifiedRequirements: [
        'Complete your MSME Company Profile (industry, turnover, state, year of establishment, and certifications) to assess eligibility.',
      ],
      explanation:
        'Your company profile has not been completed yet. Preliminary eligibility cannot be assessed until key business details are provided.',
      suggestedNextSteps: [
        'Complete your Company Profile with industry, turnover, state, products/services, and certifications.',
        'Re-run the Eligibility Checker once your profile is saved.',
      ],
      disclaimer:
        'Preliminary platform assessment only. Official eligibility is determined solely by the procuring government authority.',
    };
  }

  // Evaluate all 6 weighted factors
  const industryEval = evaluateIndustry(profile, tender);
  const capabilityEval = evaluateCapabilities(profile, tender);
  const turnoverEval = evaluateTurnover(profile, tender);
  const certEval = evaluateCertifications(profile, tender);
  const locationEval = evaluateLocation(profile, tender);
  const experienceEval = evaluateExperience(profile, tender);

  const relevanceScore = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        industryEval.score +
          capabilityEval.score +
          turnoverEval.score +
          certEval.score +
          locationEval.score +
          experienceEval.score
      )
    )
  );

  // 1. Collect Matched Requirements
  if (industryEval.status === 'matched' || industryEval.status === 'partial') {
    matchedRequirements.push(industryEval.message);
  }
  if (capabilityEval.matchedItems.length > 0) {
    matchedRequirements.push(`Capability match: ${capabilityEval.matchedItems.join(', ')}`);
  }
  if (turnoverEval.mandatoryOutcome === 'satisfied') {
    matchedRequirements.push(turnoverEval.message);
  }
  certEval.matchedMandatory.forEach((cert) => {
    matchedRequirements.push(`Mandatory certificate verified: ${cert}`);
  });
  certEval.matchedPreferred.forEach((cert) => {
    matchedRequirements.push(`Preferred certificate present: ${cert}`);
  });
  if (locationEval.mandatoryOutcome === 'satisfied') {
    matchedRequirements.push(locationEval.message);
  }
  if (experienceEval.mandatoryOutcome === 'satisfied') {
    matchedRequirements.push(experienceEval.message);
  }

  // 2. Collect Mandatory Failures vs Unverified Mandatory Requirements
  if (turnoverEval.mandatoryOutcome === 'failed') {
    failedMandatoryRequirements.push(turnoverEval.message);
  } else if (turnoverEval.mandatoryOutcome === 'unverified') {
    unverifiedRequirements.push(turnoverEval.message);
    suggestedNextSteps.push('Update your Annual Turnover in the Financial Information section of your profile.');
  }

  if (locationEval.mandatoryOutcome === 'failed') {
    failedMandatoryRequirements.push(locationEval.message);
  } else if (locationEval.mandatoryOutcome === 'unverified') {
    unverifiedRequirements.push(locationEval.message);
    suggestedNextSteps.push('Add your Business State and Location in your Company Profile.');
  }

  if (experienceEval.mandatoryOutcome === 'failed') {
    failedMandatoryRequirements.push(experienceEval.message);
  } else if (experienceEval.mandatoryOutcome === 'unverified') {
    unverifiedRequirements.push(experienceEval.message);
    suggestedNextSteps.push('Specify your Year of Establishment to verify operational experience.');
  }

  certEval.failedMandatory.forEach((cert) => {
    failedMandatoryRequirements.push(`Missing mandatory certificate: ${cert}`);
  });
  certEval.unverifiedMandatory.forEach((cert) => {
    unverifiedRequirements.push(
      `Certification status unverified for mandatory requirement: ${cert} (no certifications declared in profile).`
    );
  });
  if (certEval.unverifiedMandatory.length > 0) {
    suggestedNextSteps.push('Declare your active registrations and certificates (Udyam, GST, ISO, NSIC) in your profile.');
  }

  // Check if tender has mandatory textual requirements that depend on declared capabilities/industry
  if (industryEval.status === 'unverified') {
    unverifiedRequirements.push(industryEval.message);
    suggestedNextSteps.push('Select your primary Industry in your Company Profile.');
  }
  if (capabilityEval.status === 'unverified') {
    unverifiedRequirements.push(capabilityEval.message);
    suggestedNextSteps.push('List your Products Offered, Services Offered, and Capability Keywords.');
  }

  // 3. Collect Preferred / Non-Blocking Gaps (Missing Requirements)
  if (capabilityEval.missingItems.length > 0) {
    missingRequirements.push(`Unmatched tender scope items: ${capabilityEval.missingItems.join(', ')}`);
  }
  certEval.missingPreferred.forEach((cert) => {
    missingRequirements.push(`Preferred certification not listed: ${cert}`);
  });
  (tender?.preferredRequirements || []).forEach((prefReq) => {
    const prefLower = String(prefReq).toLowerCase();
    const corpus = buildCapabilityCorpus(profile);
    const heldCerts = getProfileCertificates(profile);
    const matchesCorpus = corpus.phrases.some((p) => prefLower.includes(p) || p.includes(prefLower));
    const matchesCert = heldCerts.some((c) => prefLower.includes(c));
    if (!matchesCorpus && !matchesCert) {
      missingRequirements.push(`Preferred requirement to review: ${prefReq}`);
    }
  });

  // 4. Determine Preliminary Eligibility Category (Strictly independent of relevanceScore!)
  let eligibilityCategory;

  if (failedMandatoryRequirements.length > 0) {
    eligibilityCategory = ELIGIBILITY_CATEGORIES.NOT_ELIGIBLE;
  } else if (unverifiedRequirements.length > 0) {
    eligibilityCategory = ELIGIBILITY_CATEGORIES.NEEDS_VERIFICATION;
  } else if (missingRequirements.length > 0) {
    eligibilityCategory = ELIGIBILITY_CATEGORIES.ELIGIBLE_WITH_GAPS;
  } else {
    eligibilityCategory = ELIGIBILITY_CATEGORIES.ELIGIBLE;
  }

  // 5. Build clear Explanation and Suggested Next Steps
  let explanation = '';
  if (eligibilityCategory === ELIGIBILITY_CATEGORIES.ELIGIBLE) {
    explanation = `Your MSME profile meets all mandatory eligibility criteria checked by TenderNova and shows a ${relevanceScore}% relevance alignment with this tender.`;
    suggestedNextSteps.push(
      'Review the complete official tender document on the government portal before preparing bid documents.',
      'Verify EMD, tender fee, and technical specification sheets directly on the official portal.'
    );
  } else if (eligibilityCategory === ELIGIBILITY_CATEGORIES.ELIGIBLE_WITH_GAPS) {
    explanation = `Your business satisfies all mandatory quantitative checks (turnover, location, experience, mandatory certificates) with a ${relevanceScore}% relevance score, but has ${missingRequirements.length} preferred or scope gap(s) to address.`;
    suggestedNextSteps.push(
      'Review the missing preferred requirements and confirm if your team can fulfill all technical scope items.',
      'Update your profile if you already hold the missing preferred capabilities or certifications.'
    );
  } else if (eligibilityCategory === ELIGIBILITY_CATEGORIES.NOT_ELIGIBLE) {
    explanation = `Although your profile has a ${relevanceScore}% relevance score, it fails ${failedMandatoryRequirements.length} mandatory eligibility requirement(s), making it preliminary NOT ELIGIBLE.`;
    suggestedNextSteps.push(
      'Address the failed mandatory requirements listed above before investing effort in bidding.',
      'Explore consortium/sub-contracting partnerships or filter for tenders matching your current turnover and certifications.'
    );
  } else {
    explanation = `Your profile achieves a ${relevanceScore}% relevance score, but ${unverifiedRequirements.length} mandatory check(s) cannot be confirmed because required business details are missing or unverified.`;
    suggestedNextSteps.push('Complete all missing profile fields and re-run the eligibility check.');
  }

  // Deduplicate suggested steps
  const uniqueNextSteps = [...new Set(suggestedNextSteps)];

  return {
    relevanceScore,
    scoreBreakdown: {
      industry: { score: industryEval.score, max: WEIGHTS.INDUSTRY, label: 'Industry Compatibility' },
      capability: { score: capabilityEval.score, max: WEIGHTS.CAPABILITY, label: 'Business Capability Match' },
      turnover: { score: turnoverEval.score, max: WEIGHTS.TURNOVER, label: 'Annual Turnover' },
      certification: { score: certEval.score, max: WEIGHTS.CERTIFICATION, label: 'Certification Match' },
      location: { score: locationEval.score, max: WEIGHTS.LOCATION, label: 'Location Compatibility' },
      experience: { score: experienceEval.score, max: WEIGHTS.EXPERIENCE, label: 'Experience Match' },
    },
    eligibilityCategory,
    matchedRequirements,
    missingRequirements,
    failedMandatoryRequirements,
    unverifiedRequirements,
    explanation,
    suggestedNextSteps: uniqueNextSteps,
    disclaimer:
      'Preliminary platform assessment based on available MSME profile and tender data. This is not an official government eligibility approval.',
  };
}

/**
 * Evaluates and ranks a list of tenders for a given MSME profile.
 */
export function evaluateTenderList(profile, tenders) {
  return (tenders || [])
    .map((tender) => {
      const match = evaluateTenderMatch(profile, tender);
      return {
        tender,
        match,
      };
    })
    .sort((a, b) => b.match.relevanceScore - a.match.relevanceScore);
}
