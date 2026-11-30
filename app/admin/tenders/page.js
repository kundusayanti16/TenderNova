'use client';

import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { TenderStatusBadge } from '@/components/StatusBadge';
import { LoadingSpinner, ErrorBanner, Modal } from '@/components/UiStates';
import { INDUSTRIES, TENDER_CATEGORIES, formatINR, formatDate } from '@/lib/constants';
import { Plus, Upload, Edit3, Trash2, CheckCircle2 } from 'lucide-react';

const emptyTenderForm = {
  title: '',
  referenceNumber: '',
  description: '',
  issuingDepartment: '',
  category: TENDER_CATEGORIES[0],
  industry: INDUSTRIES[0],
  requiredProductsServices: '',
  tenderLocation: '',
  eligibleStates: 'All India',
  estimatedValue: '',
  minAnnualTurnover: '0',
  requiredCertificates: 'Udyam Registration, GST Registration',
  preferredCertificates: '',
  requiredExperienceYears: '1',
  mandatoryRequirements: '',
  preferredRequirements: '',
  submissionDeadline: '',
  officialUrl: 'https://eprocure.gov.in/',
  status: 'Open',
  sourceLabel: 'Admin Added Sample Tender',
};

const SAMPLE_CSV = `title,referenceNumber,description,issuingDepartment,category,industry,requiredProductsServices,tenderLocation,eligibleStates,estimatedValue,minAnnualTurnover,requiredCertificates,preferredCertificates,requiredExperienceYears,mandatoryRequirements,preferredRequirements,submissionDeadline,officialUrl,status,sourceLabel
Supply of Industrial UPS & Battery Backup Units,DEMO-CSV-2026-01,Supply and commissioning of 20kVA online UPS systems for state medical college labs.,Department of Higher Education,Goods & Equipment,Electrical & Power Equipment,Industrial UPS|Battery Backup|Power Controllers,Bhopal,Madhya Pradesh|All India,4800000,5000000,Udyam Registration|GST Registration|ISO Certification,NSIC Registration,2,Valid Udyam & GST|ISO 9001 certified OEM/dealer,Prior supply to universities,2026-12-28,https://gem.gov.in/,Open,Admin CSV Imported Sample`;

export default function AdminTendersPage() {
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyTenderForm);
  const [saving, setSaving] = useState(false);

  // CSV Import modal state
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [importing, setImporting] = useState(false);

  const loadTenders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/tenders', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load tenders.');
      setTenders(data.tenders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTenders();
  }, [loadTenders]);

  const openCreateModal = () => {
    setEditingId(null);
    const defaultDeadline = new Date();
    defaultDeadline.setDate(defaultDeadline.getDate() + 21);
    setForm({
      ...emptyTenderForm,
      submissionDeadline: defaultDeadline.toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const openEditModal = (t) => {
    setEditingId(t._id);
    setForm({
      title: t.title || '',
      referenceNumber: t.referenceNumber || '',
      description: t.description || '',
      issuingDepartment: t.issuingDepartment || '',
      category: t.category || TENDER_CATEGORIES[0],
      industry: t.industry || INDUSTRIES[0],
      requiredProductsServices: (t.requiredProductsServices || []).join(', '),
      tenderLocation: t.tenderLocation || '',
      eligibleStates: (t.eligibleStates || ['All India']).join(', '),
      estimatedValue: String(t.estimatedValue ?? ''),
      minAnnualTurnover: String(t.minAnnualTurnover ?? '0'),
      requiredCertificates: (t.requiredCertificates || []).join(', '),
      preferredCertificates: (t.preferredCertificates || []).join(', '),
      requiredExperienceYears: String(t.requiredExperienceYears ?? '0'),
      mandatoryRequirements: (t.mandatoryRequirements || []).join(', '),
      preferredRequirements: (t.preferredRequirements || []).join(', '),
      submissionDeadline: t.submissionDeadline
        ? new Date(t.submissionDeadline).toISOString().slice(0, 10)
        : '',
      officialUrl: t.officialUrl || 'https://eprocure.gov.in/',
      status: t.status || 'Open',
      sourceLabel: t.sourceLabel || 'Sample Demonstration Tender Record',
    });
    setModalOpen(true);
  };

  const handleSaveTender = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFeedback('');

    try {
      const url = editingId ? `/api/tenders/${editingId}` : '/api/tenders';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save tender.');

      setModalOpen(false);
      setFeedback(data.message || 'Tender saved.');
      await loadTenders();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this tender record permanently?')) return;
    setError('');
    setFeedback('');
    try {
      const res = await fetch(`/api/tenders/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed.');
      setFeedback('Tender deleted successfully.');
      setTenders((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCsvFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      setCsvText(String(evt.target?.result || ''));
    };
    reader.readAsText(file);
  };

  const handleImportCsv = async (e) => {
    e.preventDefault();
    setImporting(true);
    setError('');
    setFeedback('');
    try {
      const res = await fetch('/api/admin/tenders/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'CSV import failed.');

      setCsvOpen(false);
      setFeedback(
        `${data.message}${data.errorCount ? ` (${data.errorCount} row error(s))` : ''}`
      );
      await loadTenders();
    } catch (err) {
      setError(err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
    <DashboardLayout requiredRole="admin">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 22 }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--navy-900)' }}>
            Admin Tender Management
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Create, edit, delete, or CSV-import demonstration and authorized tender records.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setCsvOpen(true)}>
            <Upload size={15} /> Import CSV
          </button>
          <button type="button" className="btn btn-accent btn-sm" onClick={openCreateModal}>
            <Plus size={15} /> Add New Tender
          </button>
        </div>
      </div>

      {error && <div style={{ marginBottom: 16 }}><ErrorBanner message={error} /></div>}
      {feedback && (
        <div className="alert alert-success" style={{ marginBottom: 16 }}>
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading tender records..." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Tender Title &amp; Department</th>
                <th>Industry</th>
                <th>Value / Min Turnover</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tenders.map((t) => (
                <tr key={t._id}>
                  <td><strong>{t.referenceNumber}</strong></td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--navy-900)', maxWidth: 320 }}>{t.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t.issuingDepartment}</div>
                  </td>
                  <td>{t.industry}</td>
                  <td>
                    <div>{formatINR(t.estimatedValue)}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      Min: {formatINR(t.minAnnualTurnover)}
                    </div>
                  </td>
                  <td>{formatDate(t.submissionDeadline)}</td>
                  <td><TenderStatusBadge status={t.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => openEditModal(t)}
                        title="Edit tender"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleDelete(t._id)}
                        title="Delete tender"
                      >
                        <Trash2 size={14} color="#dc2626" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Tender Modal */}
      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Tender Record' : 'Add New Tender Record'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSaveTender}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Tender Title *</label>
              <input
                required
                className="form-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Reference Number *</label>
              <input
                required
                className="form-input"
                value={form.referenceNumber}
                onChange={(e) => setForm({ ...form, referenceNumber: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              required
              rows={3}
              className="form-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Issuing Department *</label>
              <input
                required
                className="form-input"
                value={form.issuingDepartment}
                onChange={(e) => setForm({ ...form, issuingDepartment: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tender Location *</label>
              <input
                required
                className="form-input"
                value={form.tenderLocation}
                onChange={(e) => setForm({ ...form, tenderLocation: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {TENDER_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Industry *</label>
              <select
                className="form-select"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
              >
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>{ind}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Estimated Value (INR ₹) *</label>
              <input
                type="number"
                required
                min="0"
                className="form-input"
                value={form.estimatedValue}
                onChange={(e) => setForm({ ...form, estimatedValue: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Min Annual Turnover (INR ₹)</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={form.minAnnualTurnover}
                onChange={(e) => setForm({ ...form, minAnnualTurnover: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Submission Deadline *</label>
              <input
                type="date"
                required
                className="form-input"
                value={form.submissionDeadline}
                onChange={(e) => setForm({ ...form, submissionDeadline: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Required Experience (Years)</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={form.requiredExperienceYears}
                onChange={(e) => setForm({ ...form, requiredExperienceYears: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Open">Open</option>
                <option value="Closing Soon">Closing Soon</option>
                <option value="Closed">Closed</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Official Tender URL *</label>
              <input
                type="url"
                required
                className="form-input"
                value={form.officialUrl}
                onChange={(e) => setForm({ ...form, officialUrl: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Required Products/Services (comma-separated)</label>
              <input
                className="form-input"
                value={form.requiredProductsServices}
                onChange={(e) => setForm({ ...form, requiredProductsServices: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Eligible States (comma-separated)</label>
              <input
                className="form-input"
                value={form.eligibleStates}
                onChange={(e) => setForm({ ...form, eligibleStates: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Required Certificates (comma-separated)</label>
              <input
                className="form-input"
                value={form.requiredCertificates}
                onChange={(e) => setForm({ ...form, requiredCertificates: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Preferred Certificates (comma-separated)</label>
              <input
                className="form-input"
                value={form.preferredCertificates}
                onChange={(e) => setForm({ ...form, preferredCertificates: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? 'Saving...' : 'Save Tender'}
            </button>
          </div>
        </form>
      </Modal>

      {/* CSV Import Modal */}
      <Modal
        open={csvOpen}
        title="Import Tenders from CSV"
        onClose={() => setCsvOpen(false)}
      >
        <form onSubmit={handleImportCsv}>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
            Upload a `.csv` file or paste CSV rows below. Use pipe <code>|</code> to separate
            multi-value list fields like certificates or eligible states.
          </p>

          <div className="form-group">
            <label className="form-label">Upload CSV File (Optional)</label>
            <input type="file" accept=".csv,text/csv" onChange={handleCsvFileUpload} />
          </div>

          <div className="form-group">
            <label className="form-label">CSV Content</label>
            <textarea
              rows={8}
              className="form-textarea"
              style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setCsvOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={importing} className="btn btn-accent">
              <Upload size={15} />
              {importing ? 'Importing...' : 'Run CSV Import'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
