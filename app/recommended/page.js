'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/DashboardLayout';
import TenderCard from '@/components/TenderCard';
import { LoadingSpinner, EmptyState, ErrorBanner } from '@/components/UiStates';

export default function RecommendedTendersPage() {
  const [activeTab, setActiveTab] = useState('recommended');
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  const loadMatches = useCallback(async (tab) => {
    setLoading(true);
    setError('');
    try {
      const endpoint =
        tab === 'eligible'
          ? '/api/matches/eligible'
          : tab === 'partial'
          ? '/api/matches/partial'
          : '/api/matches/recommended';
      const res = await fetch(endpoint, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load matches');
      setMatches(data.matches || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches(activeTab);
  }, [activeTab, loadMatches]);

  const handleToggleSave = async (tender) => {
    setSavingId(tender._id);
    try {
      if (tender.isBookmarked) {
        const res = await fetch(`/api/bookmarks/${tender._id}`, { method: 'DELETE' });
        if (res.ok) {
          setMatches((prev) =>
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
          setMatches((prev) =>
            prev.map((t) => (t._id === tender._id ? { ...t, isBookmarked: true } : t))
          );
        }
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <DashboardLayout requiredRole="msme">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--navy-900)' }}>
            Recommended Tenders
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Ranked open tenders evaluated against your MSME profile using the 6-factor algorithm.
          </p>
        </div>
        <Link href="/profile" className="btn btn-outline btn-sm">
          Update Profile Criteria
        </Link>
      </div>

      {/* Category Tabs */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 22 }}>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'recommended' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('recommended')}
        >
          All Ranked Tenders
        </button>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'eligible' ? 'btn-accent' : 'btn-outline'}`}
          onClick={() => setActiveTab('eligible')}
        >
          Eligible Only
        </button>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'partial' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('partial')}
        >
          Eligible With Gaps / Needs Verification
        </button>
      </div>

      {error && <div style={{ marginBottom: 16 }}><ErrorBanner message={error} onRetry={() => loadMatches(activeTab)} /></div>}

      {loading ? (
        <LoadingSpinner label="Calculating personalized recommendations..." />
      ) : matches.length === 0 ? (
        <EmptyState
          title="No tenders in this category yet"
          description="Complete your MSME Company Profile or switch tabs to review other tender matches."
          action={
            <Link href="/profile" className="btn btn-primary btn-sm">
              Review Company Profile
            </Link>
          }
        />
      ) : (
        <div className="tenders-grid">
          {matches.map((tender) => (
            <TenderCard
              key={tender._id}
              tender={tender}
              onToggleSave={handleToggleSave}
              savingId={savingId}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
