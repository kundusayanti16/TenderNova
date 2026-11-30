'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/components/AuthContext';
import { LogIn, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login failed.');
        setSubmitting(false);
        return;
      }

      await refreshUser();
      router.push(data.user.role === 'admin' ? '/admin' : '/dashboard');
      router.refresh();
    } catch {
      setError('Network error while signing in. Please try again.');
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '44px 16px' }}>
        <div className="container" style={{ maxWidth: 480 }}>
          <div className="card" style={{ padding: 32 }}>
            <div style={{ marginBottom: 22 }}>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: 6 }}>
                Sign In to TenderNova
              </h1>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Access your MSME tender dashboard or administrator portal.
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
                <label className="form-label" htmlFor="email">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="company@example.in"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 6 }}
              >
                <LogIn size={17} />
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Quick Demo Credentials for Viva Demonstration */}
            <div
              style={{
                marginTop: 22,
                padding: 14,
                background: 'var(--bg-subtle)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
              }}
            >
              <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>
                DEMO CREDENTIALS (SEEDED ACCOUNTS)
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => fillDemo('msme@tendernova.in', 'DemoMsme@2026')}
                >
                  Fill MSME Demo
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => fillDemo('startup@tendernova.in', 'DemoStartup@2026')}
                >
                  Fill Startup Demo
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => fillDemo('admin@tendernova.in', 'Admin@TenderNova2026')}
                >
                  Fill Admin Demo
                </button>
              </div>
            </div>

            <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 20 }}>
              New MSME business?{' '}
              <Link href="/register" style={{ color: 'var(--teal-600)', fontWeight: 700 }}>
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
