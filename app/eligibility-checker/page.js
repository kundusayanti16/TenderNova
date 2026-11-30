'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/DashboardLayout';
import { EligibilityBadge } from '@/components/StatusBadge';
import { LoadingSpinner, ErrorBanner } from '@/components/UiStates';
import { CheckCircle2, AlertTriangle, XCircle, HelpCircle, Play } from 'lucide-react';

export default function EligibilityCheckerPage() {
  const [tenders, setTenders] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [checking, setChecking] = useState(false);
  const [checkData, setCheckData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadTenders() {
      try {
        const res = await fetch('/api/tenders', { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Unable to load tenders');
        const list = data.tenders || [];
        setTenders(list);
        if (list.length > 0) setSelectedId(list[0]._id);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingList(false);
      }
    }
    loadTenders();
  }, []);

  const handleRunCheck = async (e) => {
    e.preventDefault();
    if (!selectedId) return;
    setChecking(true);
    setError('');

    try {
      const res = await fetch('/api/matches/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenderId: selectedId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Eligibility check failed.');
      setCheckData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setChecking(false);
    }
  };

  const result = checkData?.result;

  return (
    <DashboardLayout requiredRole="msme">
      <div style={{ maxWidth: 960 }}>
        <div style={{ marginBottom: 22 }}>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--navy-900)' }}>
            Dedicated Tender Eligibility Checker
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Select any government tender to run a rule-by-rule preliminary assessment against your
            stored MSME profile.
          </p>
        </div>

        {error && <div style={{ marginBottom: 16 }}><ErrorBanner message={error} /></div>}

        {loadingList ? (
          <LoadingSpinner label="Loading available tenders..." />
        ) : (
          <form onSubmit={handleRunCheck} className="card" style={{ marginBottom: 24 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="tenderSelect">
                Select Government Tender to Evaluate
              </label>
              <select
                id="tenderSelect"
                className="form-select"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                {tenders.map((t) => (
                  <option key={t._id} value={t._id}>
                    [{t.referenceNumber}] {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Evaluates Industry, Capabilities, Turnover, Certifications, Location, and Experience.
              </span>
              <button type="submit" disabled={checking || !selectedId} className="btn btn-accent">
                <Play size={16} />
                {checking ? 'Evaluating...' : 'Check Preliminary Eligibility'}
              </button>
            </div>
          </form>
        )}

        {result && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  ASSESSMENT RESULT FOR {checkData.tender.referenceNumber}
                </span>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', margin: '4px 0 8px' }}>
                  {checkData.tender.title}
                </h2>
                <EligibilityBadge category={result.eligibilityCategory} />
              </div>

              <div style={{ minWidth: 210, padding: 14, background: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 6 }}>
                  <span>Relevance Score</span>
                  <strong style={{ color: 'var(--teal-600)' }}>{result.relevanceScore}%</strong>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${result.relevanceScore}%`,
                      background:
                        result.relevanceScore >= 75
                          ? '#0d9488'
                          : result.relevanceScore >= 50
                          ? '#d97706'
                          : '#dc2626',
                    }}
                  />
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.94rem', color: 'var(--text-secondary)' }}>{result.explanation}</p>

            {/* Score Breakdown Bars */}
            <div>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: 12 }}>
                Weighted Factor Breakdown
              </h3>
              <div className="form-grid-3">
                {Object.values(result.scoreBreakdown || {}).map((f) => {
                  const pct = f.max > 0 ? Math.round((f.score / f.max) * 100) : 0;
                  return (
                    <div key={f.label} style={{ padding: 12, border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 6 }}>
                        <span>{f.label}</span>
                        <strong>{f.score} / {f.max}</strong>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%`, background: '#0f2942' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Detailed Requirement Lists */}
            <div className="form-grid-2">
              {result.failedMandatoryRequirements?.length > 0 && (
                <div className="alert alert-danger" style={{ flexDirection: 'column', gap: 6 }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <XCircle size={16} /> Failed Mandatory Requirements
                  </strong>
                  <ul style={{ paddingLeft: 18, fontSize: '0.86rem' }}>
                    {result.failedMandatoryRequirements.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.unverifiedRequirements?.length > 0 && (
                <div className="alert alert-info" style={{ flexDirection: 'column', gap: 6 }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <HelpCircle size={16} /> Unverified Requirements
                  </strong>
                  <ul style={{ paddingLeft: 18, fontSize: '0.86rem' }}>
                    {result.unverifiedRequirements.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.matchedRequirements?.length > 0 && (
                <div className="alert alert-success" style={{ flexDirection: 'column', gap: 6 }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CheckCircle2 size={16} /> Matched Requirements
                  </strong>
                  <ul style={{ paddingLeft: 18, fontSize: '0.86rem' }}>
                    {result.matchedRequirements.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.missingRequirements?.length > 0 && (
                <div className="alert alert-warning" style={{ flexDirection: 'column', gap: 6 }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <AlertTriangle size={16} /> Missing Preferred Requirements
                  </strong>
                  <ul style={{ paddingLeft: 18, fontSize: '0.86rem' }}>
                    {result.missingRequirements.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: 8 }}>Recommendations</h3>
              <ul style={{ paddingLeft: 20, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {(result.suggestedNextSteps || []).map((s, i) => (
                  <li key={i} style={{ marginBottom: 4 }}>{s}</li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 12, borderTop: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {result.disclaimer}
              </span>
              <Link href={`/tenders/${checkData.tender._id}`} className="btn btn-primary btn-sm">
                View Full Tender Page
              </Link>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
