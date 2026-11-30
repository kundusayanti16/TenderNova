# TenderNova – Government Tender Matchmaking Platform for MSMEs

**TenderNova** is a full-stack web application built with **Next.js (App Router)**, **React.js**, **JavaScript/JSX**, and **MongoDB (Mongoose)** to help Micro, Small, and Medium Enterprises (MSMEs) discover relevant government tenders and obtain a transparent, rule-based **preliminary eligibility assessment**.

> **Disclaimer:** TenderNova is an academic major project demonstration platform. Seeded tender records are clearly labeled as sample demonstration records, and eligibility results represent preliminary platform assessments—not official government approval. Final eligibility verification and bidding occur strictly on official government procurement portals.

---

## 1. Problem Statement & Objectives

### Problem Statement
Indian MSMEs frequently miss relevant public procurement opportunities or spend significant time analyzing complex tender documents only to discover late in the process that they fail a mandatory turnover, experience, regional, or certification clause.

### Objectives
1. Maintain structured MSME business profiles (basic info, financial turnover, plant & machinery investment, products/services, and certifications).
2. Store and manage government tender records with clear source provenance and deadlines.
3. Evaluate MSME–tender compatibility via a transparent, explainable matching engine (`lib/matching.js`).
4. Strictly separate **Relevance Score (0–100%)** from **Preliminary Eligibility Status** (`ELIGIBLE`, `ELIGIBLE WITH GAPS`, `NOT ELIGIBLE`, `NEEDS VERIFICATION`).
5. Provide personalized MSME dashboards, an interactive Eligibility Checker, saved tender bookmarks, in-app notifications, and a role-protected Admin portal with CSV bulk import.

---

## 2. Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES6+), React.js, Next.js 15 (App Router), JSX
- **Backend:** Next.js Route Handlers (`app/api/.../route.js`, Node.js runtime) and server-side JS modules (`lib/`, `services/`)
- **Database:** MongoDB + Mongoose ODM
- **Authentication & Security:** `bcrypt` password hashing, HMAC-SHA256 signed HTTP-only cookies, role-based access control (`msme` and `admin`), and in-memory login/registration rate limiting

*(Strictly JavaScript/JSX only — no TypeScript, no separate Express/Python/Java backend.)*

---

## 3. System Architecture (Viva Explanation)

TenderNova uses a **unified full-stack Next.js architecture**:

1. **Presentation Layer (`app/` & `components/`):** Responsive React client & server pages styled with modular CSS3 variables in `app/globals.css`.
2. **API & Authorization Layer (`app/api/`):** Next.js Route Handlers running on the Node.js runtime validate inputs (`lib/validation.js`), verify signed HTTP-only session cookies (`lib/auth.js`), enforce ownership/admin roles, and communicate with MongoDB.
3. **Business Logic Layer (`lib/matching.js` & `services/`):** Pure, modular JavaScript functions evaluate 6 weighted procurement dimensions and sync smart notifications.
4. **Persistence Layer (`lib/mongodb.js` & `models/`):** Cached Mongoose connection pool storing `User`, `CompanyProfile`, `Tender`, `Bookmark`, `Notification`, and `MatchHistory` collections.

---

## 4. Folder Structure

```text
├── app/
│   ├── about/                  # About Us page
│   ├── admin/                  # Admin Dashboard, Tender Management (+CSV), MSME Directory
│   ├── api/                    # Next.js Route Handlers (auth, profile, tenders, matches, bookmarks, notifications, admin)
│   ├── dashboard/              # Personalized MSME Dashboard
│   ├── eligibility-checker/    # Dedicated rule-by-rule Eligibility Checker
│   ├── features/               # Platform features overview
│   ├── how-it-works/           # Matching logic & scoring explanation
│   ├── login/ & register/      # Authentication pages
│   ├── notifications/          # In-app Notification Center
│   ├── profile/                # MSME Business Profile editor
│   ├── recommended/            # Ranked Recommended / Eligible / Partial Tenders
│   ├── saved/                  # Saved/Bookmarked Tenders
│   ├── settings/               # Account & Password Settings
│   ├── tenders/                # Tender Discovery & Tender Details ([id])
│   ├── globals.css             # Design system & responsive styles
│   ├── layout.js               # Root layout with AuthProvider
│   └── page.js                 # Landing page
├── components/                 # Navbar, Sidebar, Footer, TenderCard, StatusBadge, UiStates, AuthContext
├── data/                       # Sample demonstration tender seed dataset
├── lib/                        # mongodb.js, auth.js, matching.js, validation.js, rateLimit.js, constants.js
├── models/                     # User, CompanyProfile, Tender, Bookmark, Notification, MatchHistory
├── scripts/                    # seed.js (Admin, Demo MSMEs, Sample Tenders)
├── services/                   # notificationService.js
└── tests/                      # matching.test.js (Node test runner unit tests)
```

---

## 5. Database Design (Mongoose Models)

- **User:** `fullName`, `companyName`, `email` (unique), `passwordHash` (`select: false`), `role` (`msme` | `admin`), `isActive`, `lastLoginAt`
- **CompanyProfile:** `userId` (ObjectId ref `User`, unique), basic info (`industry`, `businessType`, `yearOfEstablishment`, `state`, `district`, `city`, `pinCode`), financials (`annualTurnover`, `plantMachineryInvestment`), capabilities (`productsOffered`, `servicesOffered`, `expertiseAreas`, `capabilityKeywords`), `certifications` (`udyamRegistration`, `gstRegistration`, `isoCertification`, `nsicRegistration`, `startupIndiaRecognition`, `otherCertifications`), `profileCompleteness`
- **Tender:** `title`, `referenceNumber` (unique), `description`, `issuingDepartment`, `category`, `industry`, `requiredProductsServices`, `tenderLocation`, `eligibleStates`, `estimatedValue`, `minAnnualTurnover`, `requiredCertificates`, `preferredCertificates`, `requiredExperienceYears`, `mandatoryRequirements`, `preferredRequirements`, `publicationDate`, `submissionDeadline`, `officialUrl`, `status`, `isDemoData`, `sourceLabel`, `lastUpdated`
- **Bookmark:** `userId`, `tenderId` (compound unique index `{ userId, tenderId }` preventing duplicates)
- **Notification:** `userId`, `type`, `title`, `message`, `tenderId`, `link`, `isRead`
- **MatchHistory:** `userId`, `tenderId`, `relevanceScore`, `eligibilityCategory`, `checkedAt`

---

## 6. Intelligent Matching Algorithm (`lib/matching.js`)

### Weighted Relevance Score (0–100)
| Factor | Weight | Evaluation Logic |
| --- | --- | --- |
| Industry Compatibility | 25% | Exact match or shared industry/category keywords |
| Business Capability Match | 25% | Products, services, expertise & keywords vs. required scope |
| Annual Turnover | 20% | MSME turnover compared against `minAnnualTurnover` |
| Certification Match | 15% | Mandatory (75% share) + preferred (25% share) certificates |
| Location Compatibility | 10% | MSME state vs. `eligibleStates` or `All India` |
| Experience Match | 5% | Operational years (`currentYear - yearOfEstablishment`) vs. required years |

### Separate Preliminary Eligibility Classification
A high relevance score **does not** override a mandatory failure:
- **`ELIGIBLE`**: All mandatory requirements are satisfied and no preferred gaps remain.
- **`ELIGIBLE WITH GAPS`**: All mandatory requirements pass, but one or more preferred criteria or secondary scope items are missing.
- **`NOT ELIGIBLE`**: At least one mandatory requirement definitively failed (e.g., turnover below minimum, missing mandatory certificate, restricted state mismatch, or insufficient years of operation).
- **`NEEDS VERIFICATION`**: No mandatory failure detected, but critical profile fields (turnover, state, establishment year, certifications) are missing or unverified.

---

## 7. API Documentation

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/settings`
- **Profile:** `GET /api/profile`, `POST /api/profile`, `PUT /api/profile`
- **Tenders:** `GET /api/tenders`, `GET /api/tenders/[id]`, `POST /api/tenders` (Admin), `PUT /api/tenders/[id]` (Admin), `DELETE /api/tenders/[id]` (Admin)
- **Matching:** `GET /api/matches/recommended`, `GET /api/matches/eligible`, `GET /api/matches/partial`, `POST /api/matches/check`
- **Bookmarks:** `GET /api/bookmarks`, `POST /api/bookmarks`, `DELETE /api/bookmarks/[id]`
- **Notifications:** `GET /api/notifications`, `PUT /api/notifications`, `PUT /api/notifications/[id]`, `DELETE /api/notifications/[id]`
- **Admin:** `GET /api/admin/stats`, `GET /api/admin/businesses`, `POST /api/admin/tenders/import`

---

## 8. Installation, Environment Setup & Running Locally

### Prerequisites
- Node.js 20+ (tested on Node v24)
- MongoDB Server (local `mongod` on port `27017` or MongoDB Atlas URI)

### Setup Steps
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env.local` (copy from `.env.example`):
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/tendernova
   SESSION_SECRET=replace_with_a_long_random_secret_string
   ADMIN_EMAIL=admin@tendernova.in
   ADMIN_PASSWORD=Admin@TenderNova2026
   ADMIN_NAME=TenderNova Administrator
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```
3. Seed sample demonstration data and demo accounts:
   ```bash
   npm run seed
   ```
4. Run unit tests for the matching algorithm:
   ```bash
   npm test
   ```
5. Start the development server (or build & start production):
   ```bash
   npm run dev
   # or
   npm run build
   npm start
   ```

---

## 9. Demo Credentials (Seeded via `npm run seed`)

| Role | Email | Password | Profile Summary |
| --- | --- | --- | --- |
| **Admin** | `admin@tendernova.in` | `Admin@TenderNova2026` | Platform Administrator |
| **MSME (Small)** | `msme@tendernova.in` | `DemoMsme@2026` | Apex Precision Engineering Pvt Ltd (Maharashtra, ₹2.4 Cr) |
| **MSME (Micro Startup)** | `startup@tendernova.in` | `DemoStartup@2026` | NovaGrid Tech Solutions LLP (Karnataka, ₹65 Lakhs) |

---

## 10. Limitations & Future Scope

- **Limitations:** Uses clearly labeled demonstration tender records unless imported by an admin via CSV or connected to authorized APIs; uses rule-based keyword matching rather than semantic embeddings; rate limiter is in-memory per server instance.
- **Future Scope:** Integration with authorized Government e-Marketplace (GeM) / CPP Portal APIs, automated document verification (Udyam/GST API verification), consortium bid matching for Micro/Small MSMEs, and Redis-backed rate limiting.
