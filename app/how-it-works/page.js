import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function HowItWorksPage() {
  const weights = [
    { factor: '1. Industry Compatibility', weight: '25%', logic: 'Compares MSME primary industry with tender sector and category keywords.' },
    { factor: '2. Business Capability Match', weight: '25%', logic: 'Matches MSME products, services, expertise, and capability keywords against required deliverables.' },
    { factor: '3. Annual Turnover', weight: '20%', logic: 'Evaluates MSME annual turnover against the tender minimum annual turnover threshold.' },
    { factor: '4. Certification Match', weight: '15%', logic: 'Checks mandatory and preferred registrations (Udyam, GST, ISO, NSIC, Startup India, others).' },
    { factor: '5. Location Compatibility', weight: '10%', logic: 'Checks if MSME state falls within tender eligible states or All India scope.' },
    { factor: '6. Experience Match', weight: '5%', logic: 'Calculates operational years from Year of Establishment vs. required years of experience.' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="page-section" style={{ flex: 1 }}>
        <div className="container" style={{ maxWidth: 980 }}>
          <span className="badge badge-teal" style={{ marginBottom: 12 }}>
            Transparent Rule-Based Engine
          </span>
          <h1 style={{ fontSize: '2.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: 12 }}>
            How TenderNova Scores & Evaluates Tenders
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.02rem', marginBottom: 32 }}>
            Our matching module (<code>lib/matching.js</code>) evaluates every tender in four clear
            steps, separating relevance alignment from mandatory gatekeeping criteria.
          </p>

          <div className="stats-grid" style={{ marginBottom: 36 }}>
            <div className="card">
              <strong style={{ color: 'var(--teal-600)', fontSize: '0.82rem' }}>STEP 1</strong>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '6px 0' }}>Register & Profile</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Enter business type, turnover, state, capabilities, and active certifications.
              </p>
            </div>
            <div className="card">
              <strong style={{ color: 'var(--teal-600)', fontSize: '0.82rem' }}>STEP 2</strong>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '6px 0' }}>Weighted Scoring</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Compute a 0–100% Relevance Score across 6 weighted procurement dimensions.
              </p>
            </div>
            <div className="card">
              <strong style={{ color: 'var(--teal-600)', fontSize: '0.82rem' }}>STEP 3</strong>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '6px 0' }}>Mandatory Gate Check</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Check hard rules (min turnover, mandatory certificates, state limits, experience).
              </p>
            </div>
            <div className="card">
              <strong style={{ color: 'var(--teal-600)', fontSize: '0.82rem' }}>STEP 4</strong>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '6px 0' }}>Actionable Guidance</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Review matched, missing, failed, and unverified items before visiting official portals.
              </p>
            </div>
          </div>

          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: 14 }}>
            Relevance Score Weighting (100% Total)
          </h2>
          <div className="table-wrap" style={{ marginBottom: 32 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Evaluation Factor</th>
                  <th>Weight</th>
                  <th>Rule Logic</th>
                </tr>
              </thead>
              <tbody>
                {weights.map((w) => (
                  <tr key={w.factor}>
                    <td><strong>{w.factor}</strong></td>
                    <td><span className="badge badge-teal">{w.weight}</span></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{w.logic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="alert alert-info" style={{ marginBottom: 28 }}>
            <div>
              <strong>Important Distinction:</strong> High relevance does not guarantee eligibility. A
              company matching 100% of industry and product keywords can still receive{' '}
              <strong>NOT ELIGIBLE</strong> if its turnover or mandatory certificate does not satisfy
              the tender&apos;s threshold.
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <Link href="/register" className="btn btn-accent">
              Get Started as MSME
            </Link>
            <Link href="/login" className="btn btn-outline">
              Sign In to Demo Account
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
