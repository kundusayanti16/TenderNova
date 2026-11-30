import Link from 'next/link';
import {
  ShieldCheck,
  Target,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  FileSearch,
  BellRing,
  ArrowRight,
  Building2,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Hero Section */}
      <section className="hero-banner">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
              gap: 40,
              alignItems: 'center',
            }}
          >
            <div>
              <span
                className="badge"
                style={{
                  background: 'rgba(20, 184, 166, 0.18)',
                  color: '#5eead4',
                  borderColor: 'rgba(94, 234, 212, 0.35)',
                  marginBottom: 16,
                }}
              >
                GovTech MSME Tender Intelligence
              </span>
              <h1
                style={{
                  fontSize: 'clamp(2rem, 3.6vw, 2.95rem)',
                  fontWeight: 800,
                  lineHeight: 1.15,
                  letterSpacing: '-0.02em',
                  marginBottom: 18,
                }}
              >
                Discover Government Tenders Built for Your MSME — Know Your Eligibility First.
              </h1>
              <p
                style={{
                  fontSize: '1.05rem',
                  color: '#cbd5e1',
                  lineHeight: 1.65,
                  marginBottom: 28,
                  maxWidth: 580,
                }}
              >
                TenderNova matches your business capabilities, turnover, certifications, and location
                against government tender requirements using a transparent, explainable scoring and
                preliminary eligibility engine.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <Link href="/register" className="btn btn-accent">
                  Create Free MSME Account <ArrowRight size={17} />
                </Link>
                <Link
                  href="/tenders"
                  className="btn btn-outline"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    color: '#ffffff',
                    borderColor: 'rgba(255,255,255,0.3)',
                  }}
                >
                  Explore Sample Tenders
                </Link>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: 18 }}>
                * Preliminary platform assessment only. Official tender submission and final eligibility
                verification take place solely on government portals.
              </p>
            </div>

            {/* Live Conceptual Preview Card */}
            <div
              className="card"
              style={{
                background: '#ffffff',
                color: 'var(--text-primary)',
                borderRadius: 16,
                boxShadow: '0 20px 44px rgba(0, 0, 0, 0.25)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14,
                }}
              >
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  MATCH ANALYSIS PREVIEW
                </span>
                <span className="badge badge-not-eligible">
                  <XCircle size={13} /> NOT ELIGIBLE
                </span>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 10 }}>
                Why Relevance Score ≠ Eligibility
              </h3>
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 6 }}>
                  <span>Relevance Score (Industry + Products + Location)</span>
                  <strong style={{ color: 'var(--teal-600)' }}>84%</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: '84%', background: '#0d9488' }} />
                </div>
              </div>
              <div className="alert alert-danger" style={{ fontSize: '0.84rem', marginBottom: 12 }}>
                <XCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Mandatory Turnover Failed:</strong> Required ₹1.50 Cr vs. Profile ₹90 Lakhs.
                </div>
              </div>
              <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                TenderNova prevents wasted bid preparation by separating relevance alignment from hard
                mandatory eligibility criteria.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Eligibility States Section */}
      <section className="page-section" style={{ background: '#ffffff', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 38px' }}>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: 10 }}>
              Clear, Honest Preliminary Eligibility Categories
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Every tender evaluation provides a 0–100% relevance score alongside one of four
              transparent preliminary eligibility statuses.
            </p>
          </div>

          <div className="stats-grid">
            <div className="card">
              <span className="badge badge-eligible" style={{ marginBottom: 12 }}>
                <CheckCircle2 size={13} /> ELIGIBLE
              </span>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 6 }}>Ready to Review</h3>
              <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)' }}>
                All mandatory turnover, certification, location, and experience rules are satisfied.
              </p>
            </div>

            <div className="card">
              <span className="badge badge-gaps" style={{ marginBottom: 12 }}>
                <AlertTriangle size={13} /> ELIGIBLE WITH GAPS
              </span>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 6 }}>Preferred Gaps</h3>
              <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)' }}>
                Mandatory checks pass, but preferred certifications or secondary scope items are missing.
              </p>
            </div>

            <div className="card">
              <span className="badge badge-not-eligible" style={{ marginBottom: 12 }}>
                <XCircle size={13} /> NOT ELIGIBLE
              </span>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 6 }}>Mandatory Blocker</h3>
              <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)' }}>
                At least one mandatory criterion fails, regardless of how high the relevance score is.
              </p>
            </div>

            <div className="card">
              <span className="badge badge-verify" style={{ marginBottom: 12 }}>
                <HelpCircle size={13} /> NEEDS VERIFICATION
              </span>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 6 }}>Profile Incomplete</h3>
              <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)' }}>
                Key business metrics (e.g. turnover or certificates) are missing and must be updated.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="page-section">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto 40px' }}>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: 10 }}>
              Built for MSME Clarity & Academic Precision
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              A complete full-stack platform linking verified business profiles with structured
              government tender metadata.
            </p>
          </div>

          <div className="features-grid">
            <div className="card card-hover">
              <Target size={28} color="var(--teal-600)" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 8 }}>
                6-Factor Weighted Scoring
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Transparent evaluation across Industry (25%), Capabilities (25%), Turnover (20%),
                Certifications (15%), Location (10%), and Experience (5%).
              </p>
            </div>

            <div className="card card-hover">
              <Building2 size={28} color="var(--navy-900)" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 8 }}>
                Comprehensive MSME Profiles
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Capture Udyam, GST, ISO, NSIC, Startup India status, turnover, machinery investment,
                and keyword capabilities in MongoDB.
              </p>
            </div>

            <div className="card card-hover">
              <FileSearch size={28} color="var(--cyan-600)" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 8 }}>
                Dedicated Eligibility Checker
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Inspect matched, missing, failed mandatory, and unverified criteria with actionable
                next steps before visiting official portals.
              </p>
            </div>

            <div className="card card-hover">
              <BellRing size={28} color="var(--teal-600)" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 8 }}>
                Deadline & Match Alerts
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                In-app notifications highlight high-matching opportunities, closing-soon tenders,
                and profile completeness reminders.
              </p>
            </div>

            <div className="card card-hover">
              <ShieldCheck size={28} color="var(--navy-900)" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 8 }}>
                Role-Based Security
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Bcrypt password hashing, HMAC-signed HTTP-only session cookies, ownership checks,
                and protected Admin tender & CSV management routes.
              </p>
            </div>

            <div className="card card-hover">
              <CheckCircle2 size={28} color="var(--cyan-600)" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 8 }}>
                Honest Source Provenance
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Every tender clearly displays its sample/demo label, official source URL, and
                last-updated timestamp without fake bidding flows.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
