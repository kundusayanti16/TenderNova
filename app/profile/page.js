'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { LoadingSpinner, ErrorBanner } from '@/components/UiStates';
import { INDUSTRIES, INDIAN_STATES, BUSINESS_TYPES, formatINR } from '@/lib/constants';
import { Save, CheckCircle2 } from 'lucide-react';

export default function CompanyProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [completeness, setCompleteness] = useState(0);

  const [form, setForm] = useState({
    companyName: '',
    companyDescription: '',
    industry: '',
    businessType: '',
    yearOfEstablishment: '',
    state: '',
    district: '',
    city: '',
    pinCode: '',
    annualTurnover: '',
    plantMachineryInvestment: '',
    productsOffered: '',
    servicesOffered: '',
    expertiseAreas: '',
    capabilityKeywords: '',
    udyamRegistration: false,
    udyamNumber: '',
    gstRegistration: false,
    gstNumber: '',
    isoCertification: false,
    isoDetails: '',
    nsicRegistration: false,
    startupIndiaRecognition: false,
    otherCertifications: '',
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch('/api/profile', { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load profile');
        const p = data.profile;
        if (p) {
          setCompleteness(p.profileCompleteness || 0);
          setForm({
            companyName: p.companyName || '',
            companyDescription: p.companyDescription || '',
            industry: p.industry || '',
            businessType: p.businessType || '',
            yearOfEstablishment: p.yearOfEstablishment ?? '',
            state: p.state || '',
            district: p.district || '',
            city: p.city || '',
            pinCode: p.pinCode || '',
            annualTurnover: p.annualTurnover ?? '',
            plantMachineryInvestment: p.plantMachineryInvestment ?? '',
            productsOffered: (p.productsOffered || []).join(', '),
            servicesOffered: (p.servicesOffered || []).join(', '),
            expertiseAreas: (p.expertiseAreas || []).join(', '),
            capabilityKeywords: (p.capabilityKeywords || []).join(', '),
            udyamRegistration: Boolean(p.certifications?.udyamRegistration),
            udyamNumber: p.certifications?.udyamNumber || '',
            gstRegistration: Boolean(p.certifications?.gstRegistration),
            gstNumber: p.certifications?.gstNumber || '',
            isoCertification: Boolean(p.certifications?.isoCertification),
            isoDetails: p.certifications?.isoDetails || '',
            nsicRegistration: Boolean(p.certifications?.nsicRegistration),
            startupIndiaRecognition: Boolean(p.certifications?.startupIndiaRecognition),
            otherCertifications: (p.certifications?.otherCertifications || []).join(', '),
          });
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSaving(true);

    try {
      const payload = {
        companyName: form.companyName,
        companyDescription: form.companyDescription,
        industry: form.industry,
        businessType: form.businessType,
        yearOfEstablishment: form.yearOfEstablishment === '' ? null : Number(form.yearOfEstablishment),
        state: form.state,
        district: form.district,
        city: form.city,
        pinCode: form.pinCode,
        annualTurnover: form.annualTurnover === '' ? null : Number(form.annualTurnover),
        plantMachineryInvestment:
          form.plantMachineryInvestment === '' ? null : Number(form.plantMachineryInvestment),
        productsOffered: form.productsOffered,
        servicesOffered: form.servicesOffered,
        expertiseAreas: form.expertiseAreas,
        capabilityKeywords: form.capabilityKeywords,
        certifications: {
          udyamRegistration: form.udyamRegistration,
          udyamNumber: form.udyamNumber,
          gstRegistration: form.gstRegistration,
          gstNumber: form.gstNumber,
          isoCertification: form.isoCertification,
          isoDetails: form.isoDetails,
          nsicRegistration: form.nsicRegistration,
          startupIndiaRecognition: form.startupIndiaRecognition,
          otherCertifications: form.otherCertifications,
        },
      };

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to save company profile.');
        setSaving(false);
        return;
      }

      setCompleteness(data.profile?.profileCompleteness || 0);
      setSuccessMsg('Company profile saved to MongoDB. Tender matching scores updated!');
    } catch {
      setError('Network error while saving profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout requiredRole="msme">
      <div style={{ maxWidth: 940 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--navy-900)' }}>
              MSME Company Profile
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Keep your business details accurate to receive reliable preliminary eligibility results.
            </p>
          </div>
          <div style={{ minWidth: 210 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 5 }}>
              <span>Profile Completeness</span>
              <strong style={{ color: 'var(--teal-600)' }}>{completeness}%</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${completeness}%`, background: '#0d9488' }} />
            </div>
          </div>
        </div>

        {error && <div style={{ marginBottom: 16 }}><ErrorBanner message={error} /></div>}
        {successMsg && (
          <div className="alert alert-success" style={{ marginBottom: 16 }}>
            <CheckCircle2 size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading company profile..." />
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {/* Basic Information */}
            <section className="card">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>
                1. Basic Information
              </h2>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Company Name *</label>
                  <input
                    name="companyName"
                    required
                    className="form-input"
                    value={form.companyName}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Primary Industry *</label>
                  <select
                    name="industry"
                    className="form-select"
                    value={form.industry}
                    onChange={handleChange}
                  >
                    <option value="">Select industry...</option>
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">MSME Business Type</label>
                  <select
                    name="businessType"
                    className="form-select"
                    value={form.businessType}
                    onChange={handleChange}
                  >
                    <option value="">Select classification...</option>
                    {BUSINESS_TYPES.map((bt) => (
                      <option key={bt} value={bt}>{bt} Enterprise</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Year of Establishment</label>
                  <input
                    name="yearOfEstablishment"
                    type="number"
                    min="1900"
                    max={new Date().getFullYear()}
                    className="form-input"
                    value={form.yearOfEstablishment}
                    onChange={handleChange}
                    placeholder="e.g., 2019"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Company Description</label>
                <textarea
                  name="companyDescription"
                  rows={3}
                  className="form-textarea"
                  value={form.companyDescription}
                  onChange={handleChange}
                  placeholder="Describe your manufacturing/service capacity, major clients, and core strengths..."
                />
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">State</label>
                  <select
                    name="state"
                    className="form-select"
                    value={form.state}
                    onChange={handleChange}
                  >
                    <option value="">Select state...</option>
                    {INDIAN_STATES.filter((s) => s !== 'All India').map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">District</label>
                  <input
                    name="district"
                    className="form-input"
                    value={form.district}
                    onChange={handleChange}
                    placeholder="e.g., Pune"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    name="city"
                    className="form-input"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="e.g., Pimpri-Chinchwad"
                  />
                </div>
              </div>

              <div className="form-group" style={{ maxWidth: 240 }}>
                <label className="form-label">PIN Code</label>
                <input
                  name="pinCode"
                  maxLength={6}
                  className="form-input"
                  value={form.pinCode}
                  onChange={handleChange}
                  placeholder="6-digit PIN"
                />
              </div>
            </section>

            {/* Financial Information */}
            <section className="card">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>
                2. Financial Information (INR ₹)
              </h2>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Annual Turnover (in ₹ INR)</label>
                  <input
                    name="annualTurnover"
                    type="number"
                    min="0"
                    className="form-input"
                    value={form.annualTurnover}
                    onChange={handleChange}
                    placeholder="e.g., 15000000 for ₹1.5 Cr"
                  />
                  <span className="form-hint">
                    Formatted preview: {form.annualTurnover !== '' ? formatINR(form.annualTurnover) : 'Not set'}
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label">Investment in Plant &amp; Machinery / Equipment (in ₹ INR)</label>
                  <input
                    name="plantMachineryInvestment"
                    type="number"
                    min="0"
                    className="form-input"
                    value={form.plantMachineryInvestment}
                    onChange={handleChange}
                    placeholder="e.g., 5000000 for ₹50 Lakhs"
                  />
                  <span className="form-hint">
                    Formatted preview:{' '}
                    {form.plantMachineryInvestment !== '' ? formatINR(form.plantMachineryInvestment) : 'Not set'}
                  </span>
                </div>
              </div>
            </section>

            {/* Business Capabilities */}
            <section className="card">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>
                3. Business Capabilities (Comma-Separated)
              </h2>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Products Offered</label>
                  <input
                    name="productsOffered"
                    className="form-input"
                    value={form.productsOffered}
                    onChange={handleChange}
                    placeholder="e.g., CNC Machining, Precision Components, Electrical Panels"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Services Offered</label>
                  <input
                    name="servicesOffered"
                    className="form-input"
                    value={form.servicesOffered}
                    onChange={handleChange}
                    placeholder="e.g., Powder Coating, AMC Services, Web Application Development"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Areas of Expertise</label>
                  <input
                    name="expertiseAreas"
                    className="form-input"
                    value={form.expertiseAreas}
                    onChange={handleChange}
                    placeholder="e.g., Railway Coach Components, e-Governance Portals"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Capability Keywords</label>
                  <input
                    name="capabilityKeywords"
                    className="form-input"
                    value={form.capabilityKeywords}
                    onChange={handleChange}
                    placeholder="e.g., Stainless Steel, ISO 9001, React, Next.js"
                  />
                </div>
              </div>
            </section>

            {/* Certifications */}
            <section className="card">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>
                4. Registrations &amp; Certifications
              </h2>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, marginBottom: 8 }}>
                    <input
                      type="checkbox"
                      name="udyamRegistration"
                      checked={form.udyamRegistration}
                      onChange={handleChange}
                    />
                    Udyam Registration
                  </label>
                  {form.udyamRegistration && (
                    <input
                      name="udyamNumber"
                      className="form-input"
                      value={form.udyamNumber}
                      onChange={handleChange}
                      placeholder="UDYAM-XX-00-0000000"
                    />
                  )}
                </div>

                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, marginBottom: 8 }}>
                    <input
                      type="checkbox"
                      name="gstRegistration"
                      checked={form.gstRegistration}
                      onChange={handleChange}
                    />
                    GST Registration
                  </label>
                  {form.gstRegistration && (
                    <input
                      name="gstNumber"
                      className="form-input"
                      value={form.gstNumber}
                      onChange={handleChange}
                      placeholder="15-digit GSTIN"
                    />
                  )}
                </div>

                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, marginBottom: 8 }}>
                    <input
                      type="checkbox"
                      name="isoCertification"
                      checked={form.isoCertification}
                      onChange={handleChange}
                    />
                    ISO Certification
                  </label>
                  {form.isoCertification && (
                    <input
                      name="isoDetails"
                      className="form-input"
                      value={form.isoDetails}
                      onChange={handleChange}
                      placeholder="e.g., ISO 9001:2015, ISO 27001"
                    />
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      name="nsicRegistration"
                      checked={form.nsicRegistration}
                      onChange={handleChange}
                    />
                    NSIC Registration
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      name="startupIndiaRecognition"
                      checked={form.startupIndiaRecognition}
                      onChange={handleChange}
                    />
                    Startup India Recognition (DPIIT)
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Other Certifications (Comma-Separated)</label>
                <input
                  name="otherCertifications"
                  className="form-input"
                  value={form.otherCertifications}
                  onChange={handleChange}
                  placeholder="e.g., BIS Quality Mark, WHO-GMP, GeM Seller Verified"
                />
              </div>
            </section>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button type="submit" disabled={saving} className="btn btn-accent">
                <Save size={17} />
                {saving ? 'Saving Profile...' : 'Save Company Profile'}
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
