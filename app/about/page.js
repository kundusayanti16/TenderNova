import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ShieldCheck, Scale, Compass } from 'lucide-react';

export default function AboutPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="page-section" style={{ flex: 1 }}>
        <div className="container" style={{ maxWidth: 940 }}>
          <span className="badge badge-teal" style={{ marginBottom: 12 }}>
            About TenderNova
          </span>
          <h1 style={{ fontSize: '2.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: 14 }}>
            Empowering MSMEs with Transparent Public Procurement Discovery
          </h1>
          <p style={{ fontSize: '1.04rem', color: 'var(--text-secondary)', marginBottom: 32 }}>
            Micro, Small, and Medium Enterprises form the backbone of India&apos;s manufacturing and
            services economy, yet many small businesses miss relevant government tenders or waste
            valuable time reviewing tenders whose mandatory turnover or certification clauses they do
            not meet.
          </p>

          <div className="features-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', marginBottom: 36 }}>
            <div className="card">
              <Compass size={26} color="var(--teal-600)" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 8 }}>Our Purpose</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Centralize tender specifications and compare them systematically against an MSME&apos;s
                registered profile, financial scale, and certifications.
              </p>
            </div>
            <div className="card">
              <Scale size={26} color="var(--navy-900)" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 8 }}>
                Explainable Logic
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Instead of opaque black-box scores, TenderNova shows the exact point breakdown and
                separates relevance alignment from mandatory eligibility gates.
              </p>
            </div>
            <div className="card">
              <ShieldCheck size={26} color="var(--cyan-600)" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 8 }}>
                Ethical Disclaimer
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                TenderNova provides preliminary eligibility assessments only and links directly to
                official portals for authoritative tender terms and bid submission.
              </p>
            </div>
          </div>

          <div className="card" style={{ background: 'var(--bg-subtle)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 10 }}>
              Academic Demonstration & Architecture
            </h2>
            <p style={{ fontSize: '0.93rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
              Built as a full-stack Next.js App Router + MongoDB + Mongoose web application using
              pure JavaScript/JSX, bcrypt authentication, HTTP-only session cookies, and a modular
              rule-based matchmaking engine suitable for technical viva review.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link href="/how-it-works" className="btn btn-primary btn-sm">
                See How Matching Works
              </Link>
              <Link href="/register" className="btn btn-accent btn-sm">
                Try the Platform
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
