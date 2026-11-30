import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  Sparkles,
  CheckSquare,
  Building2,
  Bookmark,
  Bell,
  FileSpreadsheet,
  Lock,
  Filter,
  BarChart3,
} from 'lucide-react';

export default function FeaturesPage() {
  const features = [
    {
      icon: Sparkles,
      title: 'Personalized Tender Matching',
      desc: 'Ranks open government tenders by 0–100% relevance against your business industry, products, services, turnover, location, and certifications.',
    },
    {
      icon: CheckSquare,
      title: 'Independent Eligibility Checker',
      desc: 'Evaluates mandatory requirements separately from relevance scores and classifies results as Eligible, Eligible With Gaps, Not Eligible, or Needs Verification.',
    },
    {
      icon: Building2,
      title: 'Structured MSME Business Profile',
      desc: 'Store basic details, financial turnover, plant & machinery investment, capabilities, and registrations (Udyam, GST, ISO, NSIC, Startup India).',
    },
    {
      icon: Filter,
      title: 'Multi-Criteria Discovery & Sorting',
      desc: 'Filter tenders by industry, eligible state, estimated value, deadline window, or eligibility category, and sort by relevance, latest, or closing soon.',
    },
    {
      icon: Bookmark,
      title: 'Saved Tenders & Notes',
      desc: 'Bookmark promising tenders in MongoDB with duplicate protection so your procurement team can track high-priority deadlines.',
    },
    {
      icon: Bell,
      title: 'In-App Notification Center',
      desc: 'Receive automated alerts for strong tender matches, approaching submission deadlines, saved tender edits, and incomplete profile fields.',
    },
    {
      icon: FileSpreadsheet,
      title: 'Admin CSV Tender Import',
      desc: 'Administrators can add or edit individual tenders and bulk-import structured tender datasets via CSV upload or paste.',
    },
    {
      icon: BarChart3,
      title: 'Admin Analytics & MSME Directory',
      desc: 'View platform-wide statistics, popular tender categories, registered MSME profiles, and aggregated match distributions.',
    },
    {
      icon: Lock,
      title: 'Secure Session Authentication',
      desc: 'Protected with bcrypt password hashing, HMAC-SHA256 signed HTTP-only cookies, role-based guards, and login rate limiting.',
    },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="page-section" style={{ flex: 1 }}>
        <div className="container">
          <div style={{ maxWidth: 700, marginBottom: 38 }}>
            <span className="badge badge-teal" style={{ marginBottom: 12 }}>
              Platform Capabilities
            </span>
            <h1 style={{ fontSize: '2.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: 12 }}>
              Everything MSMEs Need to Evaluate Tender Readiness
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.02rem' }}>
              Explore the end-to-end modules built into TenderNova for MSMEs and platform
              administrators.
            </p>
          </div>

          <div className="features-grid" style={{ marginBottom: 40 }}>
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card card-hover">
                  <Icon size={26} color="var(--teal-600)" style={{ marginBottom: 12 }} />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div style={{ textAlign: 'center' }}>
            <Link href="/register" className="btn btn-primary">
              Register Your MSME Now
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
