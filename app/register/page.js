'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/components/AuthContext';
import { UserPlus, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    companyName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Registration failed.');
        setSubmitting(false);
        return;
      }

      await refreshUser();
      router.push('/profile');
      router.refresh();
    } catch {
      setError('Network error during registration. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '44px 16px' }}>
        <div className="container" style={{ maxWidth: 520 }}>
          <div className="card" style={{ padding: 32 }}>
            <div style={{ marginBottom: 22 }}>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: 6 }}>
                Register Your MSME
              </h1>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Create an MSME account to unlock personalized tender recommendations and eligibility checks.
              </p>
            </div>

            {error && (
              <div className="alert alert-danger" style={{ marginBottom: 16 }}>
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="fullName">
                  Full Name *
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  className="form-input"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="e.g., Priya Nair"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="companyName">
                  Business / Company Name *
                </label>
                <input
                  id="companyName"
                  name="companyName"
                  type="text"
                  required
                  className="form-input"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="e.g., Precision Forge Industries Pvt Ltd"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="email">
                  Business Email Address *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="form-input"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="contact@company.in"
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="password">
                    Password *
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    className="form-input"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min 8 chars + number"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="confirmPassword">
                    Confirm Password *
                  </label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    required
                    minLength={8}
                    className="form-input"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                  />
                </div>
              </div>

              <p className="form-hint" style={{ marginBottom: 16 }}>
                Password must be at least 8 characters and include both letters and numbers. Public
                registrations always create standard MSME accounts.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-accent"
                style={{ width: '100%' }}
              >
                <UserPlus size={17} />
                {submitting ? 'Creating Account...' : 'Create MSME Account'}
              </button>
            </form>

            <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 20 }}>
              Already registered?{' '}
              <Link href="/login" style={{ color: 'var(--navy-900)', fontWeight: 700 }}>
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
