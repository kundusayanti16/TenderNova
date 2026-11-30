'use client';

import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { LoadingSpinner, ErrorBanner, Modal } from '@/components/UiStates';
import { formatINR, formatDate } from '@/lib/constants';
import { Eye } from 'lucide-react';

export default function AdminMsmesPage() {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBusiness, setSelectedBusiness] = useState(null);

  const loadBusinesses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/businesses', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load MSME businesses.');
      setBusinesses(data.businesses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBusinesses();
  }, [loadBusinesses]);

  return (
    <DashboardLayout requiredRole="admin">
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--navy-900)' }}>
          Registered MSME Directory
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Inspect registered MSME user accounts, profile completeness, turnover, and certifications.
        </p>
      </div>

      {error && <div style={{ marginBottom: 16 }}><ErrorBanner message={error} onRetry={loadBusinesses} /></div>}

      {loading ? (
        <LoadingSpinner label="Loading MSME records..." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Company &amp; Contact</th>
                <th>Industry &amp; Type</th>
                <th>Location</th>
                <th>Annual Turnover</th>
                <th>Profile</th>
                <th>Bookmarks</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {businesses.map((b) => (
                <tr key={b._id}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{b.companyName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {b.fullName} · {b.email}
                    </div>
                  </td>
                  <td>
                    <div>{b.profile?.industry || 'Not specified'}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {b.profile?.businessType ? `${b.profile.businessType} Enterprise` : 'Type unset'}
                    </div>
                  </td>
                  <td>
                    {b.profile?.state ? `${b.profile.city || ''} ${b.profile.state}` : 'Unset'}
                  </td>
                  <td>
                    {b.profile?.annualTurnover !== null && b.profile?.annualTurnover !== undefined
                      ? formatINR(b.profile.annualTurnover)
                      : 'Not provided'}
                  </td>
                  <td>
                    <span className="badge badge-teal">
                      {b.profile?.profileCompleteness ?? 0}%
                    </span>
                  </td>
                  <td>{b.bookmarkCount}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setSelectedBusiness(b)}
                    >
                      <Eye size={14} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(selectedBusiness)}
        title={selectedBusiness ? selectedBusiness.companyName : ''}
        onClose={() => setSelectedBusiness(null)}
      >
        {selectedBusiness && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: '0.9rem' }}>
            <div>
              <strong>Owner / Contact:</strong> {selectedBusiness.fullName} ({selectedBusiness.email})
            </div>
            <div>
              <strong>Registered On:</strong> {formatDate(selectedBusiness.createdAt)}
            </div>
            {selectedBusiness.profile ? (
              <>
                <div>
                  <strong>Description:</strong>{' '}
                  {selectedBusiness.profile.companyDescription || 'No description provided'}
                </div>
                <div className="form-grid-2">
                  <div>
                    <strong>Industry:</strong> {selectedBusiness.profile.industry || 'Unset'}
                  </div>
                  <div>
                    <strong>Business Type:</strong> {selectedBusiness.profile.businessType || 'Unset'}
                  </div>
                  <div>
                    <strong>Established:</strong> {selectedBusiness.profile.yearOfEstablishment || 'Unset'}
                  </div>
                  <div>
                    <strong>Turnover:</strong> {formatINR(selectedBusiness.profile.annualTurnover)}
                  </div>
                </div>
                <div>
                  <strong>Products Offered:</strong>{' '}
                  {(selectedBusiness.profile.productsOffered || []).join(', ') || 'None'}
                </div>
                <div>
                  <strong>Services Offered:</strong>{' '}
                  {(selectedBusiness.profile.servicesOffered || []).join(', ') || 'None'}
                </div>
                <div>
                  <strong>Certifications:</strong>{' '}
                  {[
                    selectedBusiness.profile.certifications?.udyamRegistration && 'Udyam',
                    selectedBusiness.profile.certifications?.gstRegistration && 'GST',
                    selectedBusiness.profile.certifications?.isoCertification &&
                      `ISO (${selectedBusiness.profile.certifications.isoDetails || 'Yes'})`,
                    selectedBusiness.profile.certifications?.nsicRegistration && 'NSIC',
                    selectedBusiness.profile.certifications?.startupIndiaRecognition && 'Startup India',
                    ...(selectedBusiness.profile.certifications?.otherCertifications || []),
                  ]
                    .filter(Boolean)
                    .join(', ') || 'None declared'}
                </div>
              </>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No detailed profile created yet.</p>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
