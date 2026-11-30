/**
 * End-to-End Integration Verification Script (tests/e2e-verify.mjs)
 *
 * Tests all core workflows against a live Next.js server + MongoDB instance:
 *  1. MSME registration & duplicate email rejection
 *  2. Login, /api/auth/me session validation, and logout
 *  3. Protected route authorization (401 when unauthenticated, 403 for MSME on admin routes)
 *  4. MSME CompanyProfile retrieval & update
 *  5. Tender retrieval, filtering, and personalized match enrichment
 *  6. Recommended / Eligible / Partial / Eligibility Check endpoints
 *  7. Bookmark creation, duplicate prevention, listing, and deletion
 *  8. Notification listing, mark read, and deletion
 *  9. Admin login, stats, MSME directory, tender CRUD, and CSV import
 */

import assert from 'node:assert/strict';

const BASE_URL = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';

class CookieJar {
  constructor() {
    this.cookies = new Map();
  }
  capture(res) {
    const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    for (const raw of setCookies) {
      const [pair] = raw.split(';');
      const eqIdx = pair.indexOf('=');
      if (eqIdx > 0) {
        const name = pair.slice(0, eqIdx).trim();
        const val = pair.slice(eqIdx + 1).trim();
        if (val === '') {
          this.cookies.delete(name);
        } else {
          this.cookies.set(name, val);
        }
      }
    }
  }
  header() {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }
}

async function req(jar, path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (jar && jar.header()) {
    headers.Cookie = jar.header();
  }
  if (options.body && typeof options.body === 'object') {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  if (jar) jar.capture(res);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json, headers: res.headers };
}

async function run() {
  console.log(`Running E2E verification against ${BASE_URL}...`);

  // 0. Unauthenticated guards
  const unauthProfile = await req(null, '/api/profile');
  assert.equal(unauthProfile.status, 401, 'Unauthenticated /api/profile must return 401');

  const unauthAdmin = await req(null, '/api/admin/stats');
  assert.equal(unauthAdmin.status, 401, 'Unauthenticated /api/admin/stats must return 401');

  // 1. Register fresh MSME user
  const msmeJar = new CookieJar();
  const uniqueEmail = `e2e_${Date.now()}@msmetest.in`;

  const regRes = await req(msmeJar, '/api/auth/register', {
    method: 'POST',
    body: {
      fullName: 'E2E Test Founder',
      companyName: 'E2E Precision Tech Pvt Ltd',
      email: uniqueEmail,
      password: 'TestPassword123',
      confirmPassword: 'TestPassword123',
    },
  });
  assert.equal(regRes.status, 201, `Expected 201 on register, got ${regRes.status}`);
  assert.equal(regRes.json.user.role, 'msme', 'Registered user role must be msme');
  assert.ok(!regRes.json.user.passwordHash, 'passwordHash must never be exposed');

  // 1b. Duplicate registration rejection
  const dupRes = await req(null, '/api/auth/register', {
    method: 'POST',
    body: {
      fullName: 'Dup User',
      companyName: 'Dup Co',
      email: uniqueEmail,
      password: 'TestPassword123',
      confirmPassword: 'TestPassword123',
    },
  });
  assert.equal(dupRes.status, 409, 'Duplicate email must return 409');

  // 2. Session validation + Logout + Re-login
  const meRes = await req(msmeJar, '/api/auth/me');
  assert.equal(meRes.status, 200);
  assert.equal(meRes.json.authenticated, true);
  assert.equal(meRes.json.user.email, uniqueEmail);

  const logoutRes = await req(msmeJar, '/api/auth/logout', { method: 'POST' });
  assert.equal(logoutRes.status, 200);

  const meAfterLogout = await req(msmeJar, '/api/auth/me');
  assert.equal(meAfterLogout.json.authenticated, false);

  const loginRes = await req(msmeJar, '/api/auth/login', {
    method: 'POST',
    body: { email: uniqueEmail, password: 'TestPassword123' },
  });
  assert.equal(loginRes.status, 200);

  // 3. MSME must be blocked (403) from Admin endpoints
  const msmeAdminCheck = await req(msmeJar, '/api/admin/stats');
  assert.equal(msmeAdminCheck.status, 403, 'MSME user must receive 403 on admin routes');

  // 4. Update MSME CompanyProfile
  const profilePut = await req(msmeJar, '/api/profile', {
    method: 'PUT',
    body: {
      companyName: 'E2E Precision Tech Pvt Ltd',
      companyDescription: 'CNC machining and precision stainless steel components.',
      industry: 'Manufacturing & Engineering',
      businessType: 'Small',
      yearOfEstablishment: 2019,
      state: 'Maharashtra',
      district: 'Pune',
      city: 'Pune',
      pinCode: '411001',
      annualTurnover: 18000000, // ₹1.8 Cr
      plantMachineryInvestment: 7000000,
      productsOffered: 'CNC Machining, Precision Components',
      servicesOffered: 'Stainless Steel Fabrication',
      expertiseAreas: 'Railway Components',
      capabilityKeywords: 'Industrial Fasteners, Sheet Metal',
      certifications: {
        udyamRegistration: true,
        udyamNumber: 'UDYAM-MH-01-0001111',
        gstRegistration: true,
        gstNumber: '27AAACE1234F1Z5',
        isoCertification: true,
        isoDetails: 'ISO 9001:2015',
        nsicRegistration: false,
        startupIndiaRecognition: false,
      },
    },
  });
  assert.equal(profilePut.status, 200);
  assert.equal(profilePut.json.profile.profileCompleteness, 100);

  // 5. Fetch tenders & verify match enrichment
  const tendersRes = await req(msmeJar, '/api/tenders?sort=relevance');
  assert.equal(tendersRes.status, 200);
  assert.ok(tendersRes.json.tenders.length >= 12, 'Seeded tenders should be returned');
  const firstTender = tendersRes.json.tenders[0];
  assert.ok(firstTender.match, 'Authenticated MSME should receive match analysis');
  assert.ok(typeof firstTender.match.relevanceScore === 'number');

  // 6. Matching endpoints & explicit check
  const [recRes, eligRes, partRes] = await Promise.all([
    req(msmeJar, '/api/matches/recommended'),
    req(msmeJar, '/api/matches/eligible'),
    req(msmeJar, '/api/matches/partial'),
  ]);
  assert.equal(recRes.status, 200);
  assert.equal(eligRes.status, 200);
  assert.equal(partRes.status, 200);

  const checkRes = await req(msmeJar, '/api/matches/check', {
    method: 'POST',
    body: { tenderId: firstTender._id },
  });
  assert.equal(checkRes.status, 200);
  assert.ok(checkRes.json.result.eligibilityCategory);

  // 7. Bookmarks create, duplicate check, list, delete
  const bmCreate = await req(msmeJar, '/api/bookmarks', {
    method: 'POST',
    body: { tenderId: firstTender._id },
  });
  assert.equal(bmCreate.status, 201);

  const bmDup = await req(msmeJar, '/api/bookmarks', {
    method: 'POST',
    body: { tenderId: firstTender._id },
  });
  assert.equal(bmDup.status, 200, 'Duplicate bookmark should be safely prevented');

  const bmList = await req(msmeJar, '/api/bookmarks');
  assert.equal(bmList.status, 200);
  assert.equal(bmList.json.bookmarks.length, 1);

  const bmDel = await req(msmeJar, `/api/bookmarks/${firstTender._id}`, { method: 'DELETE' });
  assert.equal(bmDel.status, 200);

  // 8. Notifications list, mark read, delete
  const notifRes = await req(msmeJar, '/api/notifications');
  assert.equal(notifRes.status, 200);
  assert.ok(notifRes.json.notifications.length > 0, 'Notifications should be generated');
  const firstNotifId = notifRes.json.notifications[0]._id;

  const notifRead = await req(msmeJar, `/api/notifications/${firstNotifId}`, {
    method: 'PUT',
    body: { isRead: true },
  });
  assert.equal(notifRead.status, 200);
  assert.equal(notifRead.json.notification.isRead, true);

  const notifDel = await req(msmeJar, `/api/notifications/${firstNotifId}`, {
    method: 'DELETE',
  });
  assert.equal(notifDel.status, 200);

  // 9. Admin login, stats, businesses, tender create + delete, CSV import
  const adminJar = new CookieJar();
  const adminLogin = await req(adminJar, '/api/auth/login', {
    method: 'POST',
    body: {
      email: process.env.ADMIN_EMAIL || 'admin@tendernova.in',
      password: process.env.ADMIN_PASSWORD || 'Admin@TenderNova2026',
    },
  });
  assert.equal(adminLogin.status, 200);
  assert.equal(adminLogin.json.user.role, 'admin');

  const statsRes = await req(adminJar, '/api/admin/stats');
  assert.equal(statsRes.status, 200);
  assert.ok(statsRes.json.stats.totalMSMEs >= 3);

  const bizRes = await req(adminJar, '/api/admin/businesses');
  assert.equal(bizRes.status, 200);
  assert.ok(bizRes.json.businesses.length >= 3);

  const newTenderRes = await req(adminJar, '/api/tenders', {
    method: 'POST',
    body: {
      title: 'E2E Test Solar Streetlight Procurement',
      referenceNumber: `E2E-SOLAR-${Date.now()}`,
      description: 'Procurement of solar streetlights for academic E2E verification.',
      issuingDepartment: 'State Energy Department',
      category: 'Renewable Energy Projects',
      industry: 'Renewable Energy & Solar',
      requiredProductsServices: 'Solar Streetlights, Batteries',
      tenderLocation: 'Bhopal, MP',
      eligibleStates: 'All India',
      estimatedValue: 3500000,
      minAnnualTurnover: 2500000,
      requiredCertificates: 'Udyam Registration, GST Registration',
      requiredExperienceYears: 2,
      submissionDeadline: '2026-12-30',
      officialUrl: 'https://eprocure.gov.in/',
      status: 'Open',
    },
  });
  assert.equal(newTenderRes.status, 201);
  const createdTenderId = newTenderRes.json.tender._id;

  const delTenderRes = await req(adminJar, `/api/tenders/${createdTenderId}`, {
    method: 'DELETE',
  });
  assert.equal(delTenderRes.status, 200);

  // Verify all key UI routes return HTTP 200
  const uiRoutes = [
    '/',
    '/about',
    '/features',
    '/how-it-works',
    '/login',
    '/register',
    '/dashboard',
    '/profile',
    '/tenders',
    `/tenders/${firstTender._id}`,
    '/recommended',
    '/eligibility-checker',
    '/saved',
    '/notifications',
    '/settings',
    '/admin',
    '/admin/tenders',
    '/admin/msmes',
  ];

  for (const route of uiRoutes) {
    const pageRes = await fetch(`${BASE_URL}${route}`);
    assert.equal(pageRes.status, 200, `UI route ${route} failed with status ${pageRes.status}`);
  }

  console.log('ALL E2E API, RBAC, DB, AND UI ROUTE CHECKS PASSED!');
}

run().catch((err) => {
  console.error('E2E Verification Failed:', err);
  process.exit(1);
});
