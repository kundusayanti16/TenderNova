/**
 * Unit Tests for TenderNova Matching Algorithm (tests/matching.test.js)
 *
 * Run with: node --test tests/matching.test.js
 * Covers:
 *  1. High relevance + ELIGIBLE case
 *  2. ELIGIBLE WITH GAPS (mandatory met, preferred missing)
 *  3. High relevance score (>= 75) yet NOT ELIGIBLE due to mandatory turnover failure
 *  4. NOT ELIGIBLE due to missing mandatory certificate
 *  5. NOT ELIGIBLE due to restricted state mismatch
 *  6. NEEDS VERIFICATION when profile has missing turnover/experience/certifications
 *  7. NEEDS VERIFICATION when company profile is null
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateTenderMatch, ELIGIBILITY_CATEGORIES } from '../lib/matching.js';

const baseTender = {
  title: 'Supply of CNC Machined Precision Brackets',
  industry: 'Manufacturing & Engineering',
  category: 'Goods & Equipment',
  requiredProductsServices: ['CNC Machining', 'Precision Components', 'Stainless Steel'],
  eligibleStates: ['Maharashtra', 'Gujarat'],
  minAnnualTurnover: 10000000, // ₹1 Cr
  requiredCertificates: ['Udyam Registration', 'GST Registration', 'ISO Certification'],
  preferredCertificates: ['NSIC Registration'],
  requiredExperienceYears: 3,
  preferredRequirements: ['Prior PSU supply experience'],
};

const fullEligibleProfile = {
  companyName: 'Apex Precision',
  industry: 'Manufacturing & Engineering',
  businessType: 'Small',
  yearOfEstablishment: 2018,
  state: 'Maharashtra',
  annualTurnover: 25000000, // ₹2.5 Cr
  productsOffered: ['CNC Machining', 'Precision Components'],
  servicesOffered: ['Stainless Steel Fabrication'],
  expertiseAreas: ['PSU supply experience'],
  capabilityKeywords: ['Precision engineering'],
  certifications: {
    udyamRegistration: true,
    gstRegistration: true,
    isoCertification: true,
    nsicRegistration: true,
    startupIndiaRecognition: false,
    otherCertifications: [],
  },
};

test('1. Full profile satisfying all mandatory & preferred criteria returns ELIGIBLE and 100 score', () => {
  const result = evaluateTenderMatch(fullEligibleProfile, baseTender);
  assert.equal(result.relevanceScore, 100);
  assert.equal(result.eligibilityCategory, ELIGIBILITY_CATEGORIES.ELIGIBLE);
  assert.equal(result.failedMandatoryRequirements.length, 0);
  assert.equal(result.unverifiedRequirements.length, 0);
});

test('2. Mandatory criteria met but preferred certificate/requirement missing returns ELIGIBLE WITH GAPS', () => {
  const profileWithoutPreferred = {
    ...fullEligibleProfile,
    expertiseAreas: [],
    certifications: {
      ...fullEligibleProfile.certifications,
      nsicRegistration: false,
    },
  };
  const result = evaluateTenderMatch(profileWithoutPreferred, baseTender);
  assert.equal(result.eligibilityCategory, ELIGIBILITY_CATEGORIES.ELIGIBLE_WITH_GAPS);
  assert.equal(result.failedMandatoryRequirements.length, 0);
  assert.ok(result.missingRequirements.length > 0);
  assert.ok(result.relevanceScore >= 85);
});

test('3. High relevance score can still be NOT ELIGIBLE when mandatory turnover fails', () => {
  const lowTurnoverProfile = {
    ...fullEligibleProfile,
    annualTurnover: 6000000, // ₹60L < ₹1Cr required
  };
  const result = evaluateTenderMatch(lowTurnoverProfile, baseTender);
  assert.ok(result.relevanceScore >= 75, `Expected high relevance score, got ${result.relevanceScore}`);
  assert.equal(result.eligibilityCategory, ELIGIBILITY_CATEGORIES.NOT_ELIGIBLE);
  assert.ok(result.failedMandatoryRequirements.some((msg) => msg.toLowerCase().includes('turnover')));
});

test('4. Missing mandatory certificate causes NOT ELIGIBLE', () => {
  const noIsoProfile = {
    ...fullEligibleProfile,
    certifications: {
      ...fullEligibleProfile.certifications,
      isoCertification: false,
    },
  };
  const result = evaluateTenderMatch(noIsoProfile, baseTender);
  assert.equal(result.eligibilityCategory, ELIGIBILITY_CATEGORIES.NOT_ELIGIBLE);
  assert.ok(result.failedMandatoryRequirements.some((msg) => msg.includes('ISO Certification')));
});

test('5. Out-of-state business on state-restricted tender causes NOT ELIGIBLE', () => {
  const outOfStateProfile = {
    ...fullEligibleProfile,
    state: 'Tamil Nadu',
  };
  const result = evaluateTenderMatch(outOfStateProfile, baseTender);
  assert.equal(result.eligibilityCategory, ELIGIBILITY_CATEGORIES.NOT_ELIGIBLE);
  assert.ok(result.failedMandatoryRequirements.some((msg) => msg.includes('Tamil Nadu')));
});

test('6. Missing turnover and yearOfEstablishment returns NEEDS VERIFICATION', () => {
  const incompleteProfile = {
    ...fullEligibleProfile,
    annualTurnover: null,
    yearOfEstablishment: null,
  };
  const result = evaluateTenderMatch(incompleteProfile, baseTender);
  assert.equal(result.eligibilityCategory, ELIGIBILITY_CATEGORIES.NEEDS_VERIFICATION);
  assert.ok(result.unverifiedRequirements.length >= 2);
});

test('7. Null profile returns NEEDS VERIFICATION and 0 relevance score', () => {
  const result = evaluateTenderMatch(null, baseTender);
  assert.equal(result.relevanceScore, 0);
  assert.equal(result.eligibilityCategory, ELIGIBILITY_CATEGORIES.NEEDS_VERIFICATION);
  assert.ok(result.unverifiedRequirements.length > 0);
});
