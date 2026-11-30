import Link from 'next/link';

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--palette-charcoal)',
        color: 'var(--palette-soft-lavender)',
        padding: '44px 0 28px',
        marginTop: 'auto',
        borderTop: '1px solid var(--border-color)',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 28,
            paddingBottom: 28,
            borderBottom: '1px solid rgba(233, 227, 247, 0.16)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span className="brand-mark">TN</span>
              <strong style={{ color: 'var(--palette-cream)', fontSize: '1.15rem' }}>
                TenderNova
              </strong>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--palette-soft-sage)', lineHeight: 1.6 }}>
              Smart Government Tender Discovery and Preliminary Eligibility Assessment Platform built
              for Micro, Small, and Medium Enterprises.
            </p>
          </div>

          <div>
            <h4 style={{ color: 'var(--palette-cream)', fontSize: '0.92rem', marginBottom: 10 }}>
              Platform
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.86rem' }}>
              <Link href="/features">Platform Features</Link>
              <Link href="/how-it-works">How Matching Works</Link>
              <Link href="/tenders">Explore Tenders</Link>
              <Link href="/about">About TenderNova</Link>
            </div>
          </div>

          <div>
            <h4 style={{ color: 'var(--palette-cream)', fontSize: '0.92rem', marginBottom: 10 }}>
              MSME Portal
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.86rem' }}>
              <Link href="/register">Register Your MSME</Link>
              <Link href="/login">Member Sign In</Link>
              <Link href="/eligibility-checker">Eligibility Checker</Link>
              <Link href="/dashboard">Personalized Dashboard</Link>
            </div>
          </div>
        </div>

        <div
          style={{
            paddingTop: 18,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: '0.8rem',
            color: 'rgba(250, 248, 245, 0.72)',
          }}
        >
          <p>
            Disclaimer: Eligibility assessments on TenderNova are preliminary platform evaluations based on
            user-provided profile data and do not constitute official government approval.
          </p>
          <p>© {new Date().getFullYear()} TenderNova Academic Major Project.</p>
        </div>
      </div>
    </footer>
  );
}
