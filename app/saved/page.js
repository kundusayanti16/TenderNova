'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/DashboardLayout';
import TenderCard from '@/components/TenderCard';
import { LoadingSpinner, EmptyState, ErrorBanner } from '@/components/UiStates';

export default function SavedTendersPage() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  const loadSaved = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/bookmarks', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load saved tenders.');
      setBookmarks(data.bookmarks || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const handleRemove = async (tender) => {
    setSavingId(tender._id);
    try {
      const res = await fetch(`/api/bookmarks/${tender._id}`, { method: 'DELETE' });
      if (res.ok) {
        setBookmarks((prev) => prev.filter((b) => b.tender._id !== tender._id));
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <DashboardLayout requiredRole="msme">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 22 }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--navy-900)' }}>
            Saved Tenders
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Bookmarked government tenders tracked for your organization.
          </p>
        </div>
        <Link href="/tenders" className="btn btn-outline btn-sm">
          Discover More Tenders
        </Link>
      </div>

      {error && <div style={{ marginBottom: 16 }}><ErrorBanner message={error} onRetry={loadSaved} /></div>}

      {loading ? (
        <LoadingSpinner label="Loading saved tenders..." />
      ) : bookmarks.length === 0 ? (
        <EmptyState
          title="No saved tenders yet"
          description="Bookmark tenders from your Dashboard or Tender Discovery page to track their deadlines here."
          action={
            <Link href="/tenders" className="btn btn-primary btn-sm">
              Browse Tenders
            </Link>
          }
        />
      ) : (
        <div className="tenders-grid">
          {bookmarks.map((item) => (
            <TenderCard
              key={item.bookmarkId}
              tender={item.tender}
              onToggleSave={handleRemove}
              savingId={savingId}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
