'use client';

import { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import TenderCard from '@/components/TenderCard';
import { LoadingSpinner, EmptyState, ErrorBanner } from '@/components/UiStates';
import { useAuth } from '@/components/AuthContext';
import { INDUSTRIES, INDIAN_STATES } from '@/lib/constants';
import { Search } from 'lucide-react';

export default function TenderDiscoveryPage() {
  const { user } = useAuth();
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');
  const [eligibility, setEligibility] = useState('All');
  const [maxValue, setMaxValue] = useState('');
  const [deadlineDays, setDeadlineDays] = useState('');
  const [sortBy, setSortBy] = useState('latest');

  const fetchTenders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (industry !== 'All') params.set('industry', industry);
      if (stateFilter !== 'All') params.set('state', stateFilter);
      if (eligibility !== 'All') params.set('eligibility', eligibility);
      if (maxValue) params.set('maxValue', maxValue);
      if (deadlineDays) params.set('deadlineDays', deadlineDays);
      params.set('sort', sortBy);

      const res = await fetch(`/api/tenders?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load tenders');
      setTenders(data.tenders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, industry, stateFilter, eligibility, maxValue, deadlineDays, sortBy]);

  useEffect(() => {
    fetchTenders();
  }, [fetchTenders]);

  const handleToggleSave = async (tender) => {
    if (!user) return;
    setSavingId(tender._id);
    try {
      if (tender.isBookmarked) {
        const res = await fetch(`/api/bookmarks/${tender._id}`, { method: 'DELETE' });
        if (res.ok) {
          setTenders((prev) =>
            prev.map((t) => (t._id === tender._id ? { ...t, isBookmarked: false } : t))
          );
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
        }
      }
    } finally {
      setSavingId(null);
    }
  };

  const content = (
    <div>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--navy-900)' }}>
          Government Tender Discovery
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Browse clearly labeled sample/demo government tender records and filter by sector, state,
          turnover, and deadline.
        </p>
      </div>

      {/* Search & Filter Panel */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 240, position: 'relative' }}>
            <Search
              size={17}
              color="#64748b"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: 38 }}
              placeholder="Search by tender title, department, reference number, or product keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="form-grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))' }}>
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
            <label className="form-label" style={{ fontSize: '0.78rem' }}>State</label>
            <select className="form-select" value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
              <option value="All">All States</option>
              {INDIAN_STATES.filter((s) => s !== 'All India').map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label" style={{ fontSize: '0.78rem' }}>Max Tender Value</label>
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
              <option value="7">Within 7 days</option>
              <option value="15">Within 15 days</option>
              <option value="30">Within 30 days</option>
            </select>
          </div>

          {user?.role === 'msme' && (
            <div>
              <label className="form-label" style={{ fontSize: '0.78rem' }}>Eligibility</label>
              <select className="form-select" value={eligibility} onChange={(e) => setEligibility(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="ELIGIBLE">ELIGIBLE</option>
                <option value="ELIGIBLE WITH GAPS">ELIGIBLE WITH GAPS</option>
                <option value="NOT ELIGIBLE">NOT ELIGIBLE</option>
                <option value="NEEDS VERIFICATION">NEEDS VERIFICATION</option>
              </select>
            </div>
          )}

          <div>
            <label className="form-label" style={{ fontSize: '0.78rem' }}>Sort Order</label>
            <select className="form-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="latest">Latest Tenders</option>
              <option value="closing_soon">Closing Soon</option>
              <option value="value_desc">Highest Value</option>
              {user?.role === 'msme' && <option value="relevance">Highest Relevance Score</option>}
            </select>
          </div>
        </div>
      </div>

      {error && <div style={{ marginBottom: 16 }}><ErrorBanner message={error} onRetry={fetchTenders} /></div>}

      {loading ? (
        <LoadingSpinner label="Searching tender database..." />
      ) : tenders.length === 0 ? (
        <EmptyState
          title="No matching tenders found"
          description="Try broadening your search terms or clearing active filters."
        />
      ) : (
        <>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: 14 }}>
            Showing {tenders.length} tender record(s)
          </p>
          <div className="tenders-grid">
            {tenders.map((t) => (
              <TenderCard
                key={t._id}
                tender={t}
                onToggleSave={user?.role === 'msme' ? handleToggleSave : null}
                savingId={savingId}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );

  if (user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <div className="dashboard-shell">
          <Sidebar />
          <main className="dashboard-main">{content}</main>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="container" style={{ flex: 1, padding: '32px 24px 56px' }}>
        {content}
      </main>
      <Footer />
    </div>
  );
}
