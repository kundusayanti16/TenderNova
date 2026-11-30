'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import { EligibilityBadge, TenderStatusBadge } from '@/components/StatusBadge';
import { LoadingSpinner, ErrorBanner } from '@/components/UiStates';
import { useAuth } from '@/components/AuthContext';
import { formatINR, formatDate } from '@/lib/constants';
import {
  ArrowLeft,
  ExternalLink,
  Bookmark,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Building,
  MapPin,
  Calendar,
  IndianRupee,
} from 'lucide-react';

export default function TenderDetailsPage({ params }) {
  const { id } = use(params);
  const { user } = useAuth();
  const [tender, setTender] = useState(null);
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadDetail() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/tenders/${id}`, { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Tender not found.');
        setTender(data.tender);
        setMatch(data.match || null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [id]);

  const handleToggleSave = async () => {
    if (!tender || !user) return;
    setSaving(true);
    try {
      if (tender.isBookmarked) {
        const res = await fetch(`/api/bookmarks/${tender._id}`, { method: 'DELETE' });
        if (res.ok) setTender((prev) => ({ ...prev, isBookmarked: false }));
      } else {
        const res = await fetch('/api/bookmarks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tenderId: tender._id }),
        });
        if (res.ok) setTender((prev) => ({ ...prev, isBookmarked: true }));
      }
    } finally {
      setSaving(false);
    }
  };

  const bodyContent = (
    <div style={{ maxWidth: 1020 }}>
      <Link
        href={user?.role === 'msme' ? '/dashboard' : '/tenders'}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16 }}
      >
        <ArrowLeft size={16} /> Back to Tenders
      </Link>

      {error && <ErrorBanner message={error} />}
      {loading && <LoadingSpinner label="Loading tender details and eligibility analysis..." />}

      {!loading && tender && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* Header Card */}
          <section className="card">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12, justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <span className="badge badge-neutral">{tender.referenceNumber}</span>
                <TenderStatusBadge status={tender.status} />
                <span className="badge badge-teal">{tender.industry}</span>
                {tender.isDemoData && (
                  <span className="badge badge-neutral">{tender.sourceLabel || 'Sample Demo Record'}</span>
                )}
              </div>
              {match && <EligibilityBadge category={match.eligibilityCategory} />}
            </div>

            <h1 style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: 10 }}>
              {tender.title}
            </h1>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: 18 }}>
              {tender.description}
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 14,
                padding: 16,
                background: 'var(--bg-subtle)',
                borderRadius: 'var(--radius-sm)',
                marginBottom: 18,
              }}
            >
              <div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block' }}>Issuing Department</span>
                <strong style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Building size={15} /> {tender.issuingDepartment}
                </strong>
              </div>
              <div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block' }}>Estimated Value</span>
                <strong style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <IndianRupee size={15} /> {formatINR(tender.estimatedValue)}
                </strong>
              </div>
              <div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block' }}>Min Annual Turnover</span>
                <strong style={{ fontSize: '0.9rem' }}>{formatINR(tender.minAnnualTurnover)}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block' }}>Submission Deadline</span>
                <strong style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Calendar size={15} /> {formatDate(tender.submissionDeadline)}
                </strong>
              </div>
              <div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block' }}>Location</span>
                <strong style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <MapPin size={15} /> {tender.tenderLocation}
                </strong>
              </div>
              <div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block' }}>Eligible States</span>
                <strong style={{ fontSize: '0.9rem' }}>{(tender.eligibleStates || ['All India']).join(', ')}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Source: <strong>{tender.sourceLabel}</strong> · Last Updated: {formatDate(tender.lastUpdated || tender.updatedAt)}
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {user?.role === 'msme' && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleToggleSave}
                    className={`btn btn-sm ${tender.isBookmarked ? 'btn-accent' : 'btn-outline'}`}
                  >
                    <Bookmark size={15} fill={tender.isBookmarked ? 'currentColor' : 'none'} />
                    {tender.isBookmarked ? 'Saved' : 'Save Tender'}
                  </button>
                )}
                <a
                  href={tender.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm"
                >
                  Open Official Tender Website <ExternalLink size={15} />
                </a>
              </div>
            </div>
          </section>

          {/* Personalized Eligibility Analysis (for MSMEs) */}
          {match ? (
            <section className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                <div>
                  <h2 style={{ fontSize: '1.22rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                    Personalized Preliminary Eligibility Analysis
                  </h2>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    {match.explanation}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>RELEVANCE SCORE</div>
                  <strong style={{ fontSize: '1.75rem', color: 'var(--teal-600)' }}>
                    {match.relevanceScore}%
                  </strong>
                </div>
              </div>

              {/* 6-Factor Breakdown */}
              <div className="form-grid-3" style={{ marginBottom: 20 }}>
                {Object.values(match.scoreBreakdown || {}).map((factor) => {
                  const pct = factor.max > 0 ? Math.round((factor.score / factor.max) * 100) : 0;
                  return (
                    <div
                      key={factor.label}
                      style={{
                        padding: 12,
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 6 }}>
                        <span>{factor.label}</span>
                        <strong>
                          {factor.score}/{factor.max}
                        </strong>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%`, background: '#0d9488' }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="form-grid-2">
                {match.failedMandatoryRequirements?.length > 0 && (
                  <div className="alert alert-danger" style={{ flexDirection: 'column', gap: 6 }}>
                    <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <XCircle size={16} /> Failed Mandatory Requirements
                    </strong>
                    <ul style={{ paddingLeft: 18, fontSize: '0.86rem' }}>
                      {match.failedMandatoryRequirements.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {match.unverifiedRequirements?.length > 0 && (
                  <div className="alert alert-info" style={{ flexDirection: 'column', gap: 6 }}>
                    <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <HelpCircle size={16} /> Unverified Requirements (Update Profile)
                    </strong>
                    <ul style={{ paddingLeft: 18, fontSize: '0.86rem' }}>
                      {match.unverifiedRequirements.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {match.matchedRequirements?.length > 0 && (
                  <div className="alert alert-success" style={{ flexDirection: 'column', gap: 6 }}>
                    <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <CheckCircle2 size={16} /> Satisfied Requirements
                    </strong>
                    <ul style={{ paddingLeft: 18, fontSize: '0.86rem' }}>
                      {match.matchedRequirements.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {match.missingRequirements?.length > 0 && (
                  <div className="alert alert-warning" style={{ flexDirection: 'column', gap: 6 }}>
                    <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <AlertTriangle size={16} /> Missing Preferred / Scope Gaps
                    </strong>
                    <ul style={{ paddingLeft: 18, fontSize: '0.86rem' }}>
                      {match.missingRequirements.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {match.suggestedNextSteps?.length > 0 && (
                <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-color)' }}>
                  <h3 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: 8 }}>
                    Recommended Next Steps
                  </h3>
                  <ul style={{ paddingLeft: 20, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {match.suggestedNextSteps.map((step, i) => (
                      <li key={i} style={{ marginBottom: 4 }}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 14 }}>
                {match.disclaimer}
              </p>
            </section>
          ) : (
            !user && (
              <div className="alert alert-info" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                <span>
                  Sign in as an MSME to view your personalized relevance score and preliminary
                  eligibility breakdown for this tender.
                </span>
                <Link href="/login" className="btn btn-primary btn-sm">
                  Sign In to Check Eligibility
                </Link>
              </div>
            )
          )}

          {/* Tender Requirements Reference */}
          <section className="card">
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 14 }}>
              Tender Specifications &amp; Eligibility Criteria
            </h2>
            <div className="form-grid-2">
              <div>
                <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: 8 }}>
                  Mandatory Requirements
                </h3>
                <ul style={{ paddingLeft: 18, fontSize: '0.89rem', color: 'var(--text-secondary)' }}>
                  {(tender.mandatoryRequirements || []).map((req, idx) => (
                    <li key={idx} style={{ marginBottom: 5 }}>{req}</li>
                  ))}
                  <li>Minimum Experience: {tender.requiredExperienceYears || 0} year(s)</li>
                  <li>Required Certificates: {(tender.requiredCertificates || []).join(', ') || 'None specified'}</li>
                </ul>
              </div>
              <div>
                <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: 8 }}>
                  Preferred Requirements &amp; Scope
                </h3>
                <ul style={{ paddingLeft: 18, fontSize: '0.89rem', color: 'var(--text-secondary)' }}>
                  {(tender.preferredRequirements || []).map((req, idx) => (
                    <li key={idx} style={{ marginBottom: 5 }}>{req}</li>
                  ))}
                  <li>Preferred Certificates: {(tender.preferredCertificates || []).join(', ') || 'None'}</li>
                  <li>Required Products/Services: {(tender.requiredProductsServices || []).join(', ')}</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );

  if (user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <div className="dashboard-shell">
          <Sidebar />
          <main className="dashboard-main">{bodyContent}</main>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="container" style={{ flex: 1, padding: '32px 24px 56px' }}>
        {bodyContent}
      </main>
      <Footer />
    </div>
  );
}
