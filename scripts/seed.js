/**
 * Database Seed Script (scripts/seed.js)
 *
 * Seeds:
 *  1. Secure Admin user (using ADMIN_EMAIL / ADMIN_PASSWORD env vars or safe demo defaults)
 *  2. Two realistic demonstration MSME users with completed CompanyProfiles
 *  3. 12 Sample Demonstration Tender Records (data/demoTenders.js)
 *  4. Initial bookmarks and notifications for demonstration
 *
 * Usage: node scripts/seed.js
 */

import fs from 'fs';
import path from 'path';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

// Lightweight .env.local loader for standalone Node CLI execution
function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const idx = trimmed.indexOf('=');
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

import User from '../models/User.js';
import CompanyProfile from '../models/CompanyProfile.js';
import Tender from '../models/Tender.js';
import Bookmark from '../models/Bookmark.js';
import Notification from '../models/Notification.js';
import { getDemoTenders } from '../data/demoTenders.js';
import { calculateProfileCompleteness } from '../lib/constants.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tendernova';

async function seed() {
  console.log('Connecting to MongoDB at:', MONGODB_URI);
  await mongoose.connect(MONGODB_URI);

  // 1. Seed Admin User
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@tendernova.in').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@TenderNova2026';
  const adminName = process.env.ADMIN_NAME || 'TenderNova Administrator';

  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    adminUser = await User.create({
      fullName: adminName,
      companyName: 'TenderNova Governance Cell',
      email: adminEmail,
      passwordHash,
      role: 'admin',
    });
    console.log(`Created Admin account: ${adminEmail}`);
  } else {
    console.log(`Admin account already exists: ${adminEmail}`);
  }

  // 2. Seed Demo MSME #1 (Manufacturing - Small)
  const msme1Email = 'msme@tendernova.in';
  let msme1 = await User.findOne({ email: msme1Email });
  if (!msme1) {
    const passwordHash = await bcrypt.hash('DemoMsme@2026', 10);
    msme1 = await User.create({
      fullName: 'Rajesh Kulkarni',
      companyName: 'Apex Precision Engineering Pvt Ltd',
      email: msme1Email,
      passwordHash,
      role: 'msme',
    });
    console.log(`Created Demo MSME #1: ${msme1Email}`);
  }

  const profile1Data = {
    userId: msme1._id,
    companyName: 'Apex Precision Engineering Pvt Ltd',
    companyDescription:
      'ISO 9001 certified MSME manufacturer specializing in CNC machined stainless steel precision components, industrial brackets, sheet metal electrical enclosures, and custom powder-coated sub-assemblies for railways and heavy engineering.',
    industry: 'Manufacturing & Engineering',
    businessType: 'Small',
    yearOfEstablishment: 2018,
    state: 'Maharashtra',
    district: 'Pune',
    city: 'Pimpri-Chinchwad',
    pinCode: '411018',
    annualTurnover: 24000000, // ₹2.4 Cr
    plantMachineryInvestment: 12500000, // ₹1.25 Cr
    productsOffered: [
      'CNC Machining',
      'Precision Components',
      'Sheet Metal Fabrication',
      'Electrical Enclosures',
      'Industrial Fasteners',
    ],
    servicesOffered: ['Powder Coating', 'Custom Tooling', 'Sub-Assembly Manufacturing'],
    expertiseAreas: ['Railway Coach Components', 'Industrial Metal Fabrication'],
    capabilityKeywords: ['Stainless Steel Fabrication', 'Jigs and Fixtures', 'CNC', 'IP54 Panels'],
    certifications: {
      udyamRegistration: true,
      udyamNumber: 'UDYAM-MH-26-0048192',
      gstRegistration: true,
      gstNumber: '27AABCA9281K1Z5',
      isoCertification: true,
      isoDetails: 'ISO 9001:2015',
      nsicRegistration: true,
      startupIndiaRecognition: false,
      otherCertifications: ['BIS Quality Mark'],
    },
  };
  profile1Data.profileCompleteness = calculateProfileCompleteness(profile1Data);

  await CompanyProfile.findOneAndUpdate(
    { userId: msme1._id },
    profile1Data,
    { upsert: true, new: true }
  );

  // 3. Seed Demo MSME #2 (IT Startup - Micro)
  const msme2Email = 'startup@tendernova.in';
  let msme2 = await User.findOne({ email: msme2Email });
  if (!msme2) {
    const passwordHash = await bcrypt.hash('DemoStartup@2026', 10);
    msme2 = await User.create({
      fullName: 'Ananya Sharma',
      companyName: 'NovaGrid Tech Solutions LLP',
      email: msme2Email,
      passwordHash,
      role: 'msme',
    });
    console.log(`Created Demo MSME #2: ${msme2Email}`);
  }

  const profile2Data = {
    userId: msme2._id,
    companyName: 'NovaGrid Tech Solutions LLP',
    companyDescription:
      'DPIIT-recognized Micro IT enterprise building full-stack civic web portals, React/Next.js dashboards, and cloud API integrations for district administrations and smart city teams.',
    industry: 'Information Technology & Software',
    businessType: 'Micro',
    yearOfEstablishment: 2022,
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    city: 'Bengaluru',
    pinCode: '560034',
    annualTurnover: 6500000, // ₹65 Lakhs
    plantMachineryInvestment: 1200000,
    productsOffered: ['Web Application Development', 'Citizen Grievance Portals'],
    servicesOffered: ['React & Next.js', 'API Integration', 'Cloud Hosting & Maintenance'],
    expertiseAreas: ['e-Governance Portals', 'Responsive Civic Dashboards'],
    capabilityKeywords: ['JavaScript', 'MongoDB', 'REST APIs', 'Cloud Deployment'],
    certifications: {
      udyamRegistration: true,
      udyamNumber: 'UDYAM-KR-03-0019284',
      gstRegistration: true,
      gstNumber: '29AAACN7412D1Z2',
      isoCertification: false,
      isoDetails: '',
      nsicRegistration: false,
      startupIndiaRecognition: true,
      otherCertifications: [],
    },
  };
  profile2Data.profileCompleteness = calculateProfileCompleteness(profile2Data);

  await CompanyProfile.findOneAndUpdate(
    { userId: msme2._id },
    profile2Data,
    { upsert: true, new: true }
  );

  // 4. Seed Sample Demonstration Tenders
  const demoTenders = getDemoTenders();
  const seededTenders = [];
  for (const t of demoTenders) {
    const doc = await Tender.findOneAndUpdate(
      { referenceNumber: t.referenceNumber },
      { ...t, createdBy: adminUser._id, lastUpdated: new Date() },
      { upsert: true, new: true }
    );
    seededTenders.push(doc);
  }
  console.log(`Seeded ${seededTenders.length} sample demonstration tenders.`);

  // 5. Seed initial bookmarks for Demo MSME #1
  if (seededTenders.length >= 2) {
    await Bookmark.updateOne(
      { userId: msme1._id, tenderId: seededTenders[0]._id },
      { $setOnInsert: { notes: 'High match for CNC railway components' } },
      { upsert: true }
    );
    await Bookmark.updateOne(
      { userId: msme1._id, tenderId: seededTenders[3]._id },
      { $setOnInsert: { notes: 'Sheet metal control panels in Maharashtra' } },
      { upsert: true }
    );
  }

  // 6. Seed welcome notification if none exists
  const existingNotifs = await Notification.countDocuments({ userId: msme1._id });
  if (existingNotifs === 0 && seededTenders.length > 0) {
    await Notification.create([
      {
        userId: msme1._id,
        type: 'new_match',
        title: 'Strong Match (100%): CNC Machined Precision Components',
        message:
          'Your company profile is preliminary ELIGIBLE for DEMO-IR-2026-101 (Central Railway).',
        tenderId: seededTenders[0]._id,
        link: `/tenders/${seededTenders[0]._id}`,
      },
      {
        userId: msme1._id,
        type: 'deadline_approaching',
        title: 'Deadline in 5 days: DEMO-IR-2026-101',
        message:
          'Saved tender "Supply and Installation of CNC Machined Precision Components" is closing soon.',
        tenderId: seededTenders[0]._id,
        link: `/tenders/${seededTenders[0]._id}`,
      },
    ]);
  }

  console.log('TenderNova database seeding completed successfully!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
