'use client';

import { AlertCircle, Inbox, X } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
      <div
        style={{
          width: 34,
          height: 34,
          margin: '0 auto 12px',
          border: '3px solid var(--border-color)',
          borderTopColor: 'var(--palette-lavender)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <p style={{ fontSize: '0.92rem', fontWeight: 500 }}>{label}</p>
    </div>
  );
}

export function EmptyState({ title = 'No items found', description, action }) {
  return (
    <div
      className="card"
      style={{
        textAlign: 'center',
        padding: '44px 24px',
        background: 'var(--bg-subtle)',
      }}
    >
      <Inbox size={36} color="var(--palette-lavender)" style={{ margin: '0 auto 12px' }} />
      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 6 }}>{title}</h3>
      {description && (
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: 460, margin: '0 auto 16px' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="alert alert-danger" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <AlertCircle size={18} />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}

export function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 18,
            paddingBottom: 12,
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              padding: 4,
            }}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
