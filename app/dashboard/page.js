'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/DashboardLayout';
import TenderCard from '@/components/TenderCard';
import { LoadingSpinner, EmptyState, ErrorBanner } from '@/components/UiStates';
import { INDUSTRIES, INDIAN_STATES, formatDate, getDaysRemaining } from '@/lib/constants';
import {
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Bookmark,
  Clock,
  Bell,
  ArrowRight,
} from 'lucide-react';

export default function MsmeDashboardPage() {
  const [tenders, setTenders] = useState([]);
  const [bookmarksCount, setBookmarksCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  // Filters & sorting
  const [industry, setIndustry] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');
  const [eligibilityFilter, setEligibilityFilter] = useState('All');
  const [maxValue, setMaxValue] = useState('');
  const [deadlineDays, setDeadlineDays] = useState('');
  const [sortBy, setSortBy] = useState('relevance');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [tendersRes, profileRes, bookmarksRes, notifRes] = await Promise.all([
        fetch('/api/tenders?sort=relevance', { cache: 'no-store' }),
        fetch('/api/profile', { cache: 'no-store' }),
        fetch('/api/bookmarks', { cache: 'no-store' }),
        fetch('/api/notifications', { cache: 'no-store' }),
      ]);

      const [tendersData, profileData, bookmarksData, notifData] = await Promise.all([
        tendersRes.json(),
        profileRes.json(),
        bookmarksRes.json(),
        notifRes.json(),
      ]);

      if (!tendersRes.ok) throw new Error(tendersData.error || 'Failed to load tenders');

      setTenders(tendersData.tenders || []);
      setProfile(profileData.profile || null);
      setBookmarksCount((bookmarksData.bookmarks || []).length);
      setNotifications((notifData.notifications || []).slice(0, 5));
    } catch (err) {
      setError(err.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleSave = async (tender) => {
    setSavingId(tender._id);
    try {
      if (tender.isBookmarked) {
        const res = await fetch(`/api/bookmarks/${tender._id}`, { method: 'DELETE' });
        if (res.ok) {
          setTenders((prev) =>
            prev.map((t) => (t._id === tender._id ? { ...t, isBookmarked: false } : t))
          );
          setBookmarksCount((c) => Math.max(0, c - 1));
        }
      } else {
        const res = await fetch('/api/bookmarks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tenderId: tender._id }),
        });
        if (res.ok) {
          setTenders((prev) =>
            prev.map((t) => (t._id === tender._id ? { ...t, isBookmarked: true } : t))
          );
          setBookmarksCount((c) => c + 1);
        }
      }
    } finally {
      setSavingId(null);
    }
  };

  // Compute summary metrics across all available tenders
  const totalAvailable = tenders.length;
  const matchingTenders = tenders.filter((t) => (t.match?.relevanceScore || 0) >= 50).length;
  const eligibleCount = tenders.filter((t) => t.match?.eligibilityCategory === 'ELIGIBLE').length;
  const gapsCount = tenders.filter(
    (t) => t.match?.eligibilityCategory === 'ELIGIBLE WITH GAPS'
  ).length;
  const verifyCount = tenders.filter(
    (t) => t.match?.eligibilityCategory === 'NEEDS VERIFICATION'
  ).length;
  const closingSoonList = tenders
    .filter((t) => {
      const days = getDaysRemaining(t.submissionDeadline);
      return days !== null && days >= 0 && days <= 7;
    })
    .sort((a, b) => new Date(a.submissionDeadline) - new Date(b.submissionDeadline));

  // Apply interactive dashboard filters
  const filteredRecommended = tenders
    .filter((t) => {
      if (industry !== 'All' && t.industry !== industry) return false;
      if (
        stateFilter !== 'All' &&
        !t.eligibleStates?.includes(stateFilter) &&
        !t.eligibleStates?.includes('All India')
      ) {
        return false;
      }
      if (eligibilityFilter !== 'All' && t.match?.eligibilityCategory !== eligibilityFilter) {
        return false;
      }
      if (maxValue && Number(t.estimatedValue) > Number(maxValue)) return false;
      if (deadlineDays) {
        const d = getDaysRemaining(t.submissionDeadline);
        if (d === null || d < 0 || d > Number(deadlineDays)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'relevance') {
        return (b.match?.relevanceScore || 0) - (a.match?.relevanceScore || 0);
      }
      if (sortBy === 'closing_soon') {
        return new Date(a.submissionDeadline) - new Date(b.submissionDeadline);
      }
      return new Date(b.publicationDate) - new Date(a.publicationDate);
    });

  return (
    <DashboardLayout requiredRole="msme">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--navy-900)' }}>
            MSME Personalized Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            {profile?.companyName || 'Your business'} — Preliminary tender matches ranked by
            relevance and eligibility.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link href="/profile" className="btn btn-outline btn-sm">
            Profile Completeness: {profile?.profileCompleteness ?? 0}%
          </Link>
          <Link href="/eligibility-checker" className="btn btn-accent btn-sm">
            Open Eligibility Checker
          </Link>
        </div>
      </div>

      {profile && profile.profileCompleteness < 75 && (
        <div className="alert alert-warning" style={{ marginBottom: 20, justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <strong>Your MSME profile is {profile.profileCompleteness}% complete.</strong> Complete
            your financial turnover, capabilities, and certifications so TenderNova does not mark
            tenders as NEEDS VERIFICATION.
          </div>
          <Link href="/profile" className="btn btn-primary btn-sm">
            Complete Profile
          </Link>
        </div>
      )}

      {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

      {loading ? (
        <LoadingSpinner label="Evaluating tenders against your MSME profile..." />
      ) : (
        <>
          {/* 7 Required Dashboard KPI Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
              gap: 14,
              marginBottom: 28,
            }}
          >
            <div className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <span>Available Tenders</span>
                <FileText size={16} />
              </div>
              <strong style={{ fontSize: '1.55rem', color: 'var(--navy-900)' }}>{totalAvailable}</strong>
            </div>

            <div className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <span>Matching (≥50%)</span>
                <Sparkles size={16} color="var(--teal-600)" />
              </div>
              <strong style={{ fontSize: '1.55rem', color: 'var(--teal-600)' }}>{matchingTenders}</strong>
            </div>

            <div className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <span>Eligible</span>
                <CheckCircle2 size={16} color="#059669" />
              </div>
              <strong style={{ fontSize: '1.55rem', color: '#059669' }}>{eligibleCount}</strong>
            </div>

            <div className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <span>Eligible w/ Gaps</span>
                <AlertTriangle size={16} color="#d97706" />
              </div>
              <strong style={{ fontSize: '1.55rem', color: '#d97706' }}>{gapsCount}</strong>
            </div>

            <div className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <span>Needs Verification</span>
                <HelpCircle size={16} color="#2563eb" />
              </div>
              <strong style={{ fontSize: '1.55rem', color: '#2563eb' }}>{verifyCount}</strong>
            </div>

            <div className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <span>Saved Tenders</span>
                <Bookmark size={16} color="var(--navy-900)" />
              </div>
              <strong style={{ fontSize: '1.55rem', color: 'var(--navy-900)' }}>{bookmarksCount}</strong>
            </div>

            <div className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <span>Closing Soon (≤7d)</span>
                <Clock size={16} color="#b45309" />
              </div>
              <strong style={{ fontSize: '1.55rem', color: '#b45309' }}>{closingSoonList.length}</strong>
            </div>
          </div>

          {/* Closing Soon & Recent Notifications Row */}
          <div className="form-grid-2" style={{ marginBottom: 28 }}>
            <section className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h2 style={{ fontSize: '1.08rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={18} color="#b45309" /> Closing Soon
                </h2>
                <Link href="/tenders?sort=closing_soon" style={{ fontSize: '0.84rem', color: 'var(--teal-600)', fontWeight: 600 }}>
                  View all
                </Link>
              </div>
              {closingSoonList.length === 0 ? (
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  No tenders are closing within the next 7 days.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {closingSoonList.slice(0, 4).map((t) => {
                    const days = getDaysRemaining(t.submissionDeadline);
                    return (
                      <Link
                        key={t._id}
                        href={`/tenders/${t._id}`}
                        style={{
                          padding: 12,
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-color)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                            {t.title}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {t.referenceNumber} · Deadline {formatDate(t.submissionDeadline)}
                          </div>
                        </div>
                        <span className="badge badge-gaps">{days}d left</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h2 style={{ fontSize: '1.08rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Bell size={18} color="var(--teal-600)" /> Recent Notifications
                </h2>
                <Link href="/notifications" style={{ fontSize: '0.84rem', color: 'var(--teal-600)', fontWeight: 600 }}>
                  Manage all
                </Link>
              </div>
              {notifications.length === 0 ? (
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  You are all caught up! No recent notifications.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {notifications.map((n) => (
                    <Link
                      key={n._id}
                      href={n.link || '/notifications'}
                      style={{
                        padding: 11,
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        background: n.isRead ? '#ffffff' : '#f0fdfa',
                      }}
                    >
                      <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                        {n.title}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{n.message}</div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Filter Bar for Recommended Tenders */}
          <section className="card" style={{ marginBottom: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <h2 style={{ fontSize: '1.12rem', fontWeight: 700 }}>Recommended Tenders</h2>
              <Link href="/recommended" style={{ fontSize: '0.86rem', color: 'var(--teal-600)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                Dedicated Recommendations View <ArrowRight size={14} />
              </Link>
            </div>

            <div className="form-grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
              <div>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>Industry</label>
                <select className="form-select" value={industry} onChange={(e) => setIndustry(e.target.value)}>
                  <option value="All">All Industries</option>
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>{ind}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>Eligible State</label>
                <select className="form-select" value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
                  <option value="All">All States</option>
                  {INDIAN_STATES.filter((s) => s !== 'All India').map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>Eligibility Status</label>
                <select className="form-select" value={eligibilityFilter} onChange={(e) => setEligibilityFilter(e.target.value)}>
                  <option value="All">All Statuses</option>
                  <option value="ELIGIBLE">ELIGIBLE</option>
                  <option value="ELIGIBLE WITH GAPS">ELIGIBLE WITH GAPS</option>
                  <option value="NOT ELIGIBLE">NOT ELIGIBLE</option>
                  <option value="NEEDS VERIFICATION">NEEDS VERIFICATION</option>
                </select>
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>Max Tender Value (₹)</label>
                <select className="form-select" value={maxValue} onChange={(e) => setMaxValue(e.target.value)}>
                  <option value="">Any Value</option>
                  <option value="5000000">Up to ₹50 Lakhs</option>
                  <option value="10000000">Up to ₹1 Cr</option>
                  <option value="25000000">Up to ₹2.5 Cr</option>
                </select>
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>Deadline Window</label>
                <select className="form-select" value={deadlineDays} onChange={(e) => setDeadlineDays(e.target.value)}>
                  <option value="">Any Deadline</option>
                  <option value="7">Closing in 7 days</option>
                  <option value="15">Closing in 15 days</option>
                  <option value="30">Closing in 30 days</option>
                </select>
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>Sort By</label>
                <select className="form-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="relevance">Highest Relevance Score</option>
                  <option value="latest">Latest Tenders</option>
                  <option value="closing_soon">Closing Soon</option>
                </select>
              </div>
            </div>
          </section>

          {filteredRecommended.length === 0 ? (
            <EmptyState
              title="No tenders match the selected filters"
              description="Try clearing one or more filters to view all government tender opportunities."
              action={
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setIndustry('All');
                    setStateFilter('All');
                    setEligibilityFilter('All');
                    setMaxValue('');
                    setDeadlineDays('');
                  }}
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="tenders-grid">
              {filteredRecommended.slice(0, 6).map((tender) => (
                <TenderCard
                  key={tender._id}
                  tender={tender}
                  onToggleSave={handleToggleSave}
                  savingId={savingId}
                />
              ))}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
