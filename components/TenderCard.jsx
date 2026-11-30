'use client';

import Link from 'next/link';
import { Bookmark, Building, Calendar, IndianRupee, MapPin, ArrowRight } from 'lucide-react';
import { EligibilityBadge, TenderStatusBadge } from './StatusBadge';
import { formatINR, formatDate, getDaysRemaining } from '@/lib/constants';

export default function TenderCard({ tender, onToggleSave, savingId }) {
  const match = tender.match;
  const daysLeft = getDaysRemaining(tender.submissionDeadline);
  const score = match?.relevanceScore ?? null;

  const scoreColor =
    score >= 75 ? 'var(--palette-sage)' : 'var(--palette-lavender)';

  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span className="badge badge-neutral">{tender.referenceNumber}</span>
          <TenderStatusBadge status={tender.status} />
          {tender.isDemoData && (
            <span className="badge badge-neutral" title="Clearly labeled academic demonstration record">
              Sample Demo
            </span>
          )}
        </div>
        {match && <EligibilityBadge category={match.eligibilityCategory} />}
      </div>

      <div>
        <Link href={`/tenders/${tender._id}`}>
          <h3
            style={{
              fontSize: '1.05rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              lineHeight: 1.38,
              marginBottom: 6,
            }}
          >
            {tender.title}
          </h3>
        </Link>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Building size={14} />
          {tender.issuingDepartment}
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 10,
          padding: '10px 12px',
          background: 'var(--bg-subtle)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.82rem',
        }}
      >
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Tender Value</span>
          <strong style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <IndianRupee size={13} />
            {formatINR(tender.estimatedValue).replace('₹', '')}
          </strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Deadline</span>
          <strong style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Calendar size={13} />
            {formatDate(tender.submissionDeadline)}
          </strong>
          {daysLeft !== null && daysLeft >= 0 && daysLeft <= 7 && (
            <span style={{ color: 'var(--palette-lavender)', fontSize: '0.72rem', fontWeight: 700 }}>
              {daysLeft} day(s) left
            </span>
          )}
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Location</span>
          <strong style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <MapPin size={13} />
            {tender.tenderLocation}
          </strong>
        </div>
      </div>

      {match && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 5 }}>
            <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Relevance Score</span>
            <strong style={{ color: scoreColor }}>{score}%</strong>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${score}%`, background: scoreColor }}
            />
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 6 }}>
            {match.explanation}
          </p>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          marginTop: 'auto',
          paddingTop: 6,
        }}
      >
        <Link href={`/tenders/${tender._id}`} className="btn btn-primary btn-sm">
          View Details <ArrowRight size={14} />
        </Link>

        {onToggleSave && (
          <button
            type="button"
            disabled={savingId === tender._id}
            onClick={() => onToggleSave(tender)}
            className={`btn btn-sm ${tender.isBookmarked ? 'btn-accent' : 'btn-outline'}`}
          >
            <Bookmark size={14} fill={tender.isBookmarked ? 'currentColor' : 'none'} />
            {tender.isBookmarked ? 'Saved' : 'Save Tender'}
          </button>
        )}
      </div>
    </article>
  );
}
