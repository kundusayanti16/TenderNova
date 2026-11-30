'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/DashboardLayout';
import { LoadingSpinner, ErrorBanner } from '@/components/UiStates';
import { Users, FileSpreadsheet, Sparkles, Bookmark, ArrowRight } from 'lucide-react';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/stats', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load admin analytics.');
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const stats = data?.stats;

  return (
    <DashboardLayout requiredRole="admin">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--navy-900)' }}>
            Administrator Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Platform-wide analytics, tender inventory, and MSME registration insights.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/admin/tenders" className="btn btn-accent btn-sm">
            Manage Tenders &amp; CSV Import
          </Link>
          <Link href="/admin/msmes" className="btn btn-outline btn-sm">
            View Registered MSMEs
          </Link>
        </div>
      </div>

      {error && <div style={{ marginBottom: 16 }}><ErrorBanner message={error} onRetry={loadStats} /></div>}

      {loading || !stats ? (
        <LoadingSpinner label="Loading platform analytics..." />
      ) : (
        <>
          <div className="stats-grid" style={{ marginBottom: 26 }}>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                <span>Registered MSMEs</span>
                <Users size={18} color="var(--navy-900)" />
              </div>
              <strong style={{ fontSize: '1.85rem', color: 'var(--navy-900)' }}>{stats.totalMSMEs}</strong>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Avg Profile Completeness: {stats.avgProfileCompleteness}%
              </p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                <span>Total Tenders</span>
                <FileSpreadsheet size={18} color="var(--teal-600)" />
              </div>
              <strong style={{ fontSize: '1.85rem', color: 'var(--teal-600)' }}>{stats.totalTenders}</strong>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                {stats.openTenders} currently open / closing soon
              </p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                <span>Total Matching Results</span>
                <Sparkles size={18} color="var(--cyan-600)" />
              </div>
              <strong style={{ fontSize: '1.85rem', color: 'var(--cyan-600)' }}>{stats.totalMatchingResults}</strong>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                {stats.eligiblePairs} Eligible · {stats.partialPairs} Eligible w/ Gaps
              </p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                <span>Saved Bookmarks</span>
                <Bookmark size={18} color="var(--navy-900)" />
              </div>
              <strong style={{ fontSize: '1.85rem', color: 'var(--navy-900)' }}>{stats.totalBookmarks}</strong>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                {stats.matchHistoryCount} explicit checker audits logged
              </p>
            </div>
          </div>

          <div className="form-grid-2">
            <section className="card">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 14 }}>
                Most Popular Tender Categories
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {(data.popularCategories || []).map((item) => {
                  const pct = stats.totalTenders > 0 ? Math.round((item.count / stats.totalTenders) * 100) : 0;
                  return (
                    <div key={item.category}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: 5 }}>
                        <span>{item.category}</span>
                        <strong>{item.count} ({pct}%)</strong>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%`, background: '#0d9488' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="card">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 14 }}>
                Tenders by Industry Sector
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {(data.tendersByIndustry || []).map((item) => {
                  const pct = stats.totalTenders > 0 ? Math.round((item.count / stats.totalTenders) * 100) : 0;
                  return (
                    <div key={item.industry}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: 5 }}>
                        <span>{item.industry}</span>
                        <strong>{item.count}</strong>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%`, background: '#0f2942' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: 18 }}>
                <Link href="/admin/tenders" style={{ fontSize: '0.86rem', color: 'var(--teal-600)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  Add or Import Tenders <ArrowRight size={14} />
                </Link>
              </div>
            </section>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
