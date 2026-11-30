'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, LogOut, ShieldCheck, LayoutDashboard, Sun, Moon } from 'lucide-react';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';

export default function Navbar() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/features', label: 'Features' },
    { href: '/how-it-works', label: 'How It Works' },
    { href: '/tenders', label: 'Explore Tenders' },
    { href: '/about', label: 'About Us' },
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="brand-logo">
          <span className="brand-mark">TN</span>
          <span>
            Tender<span style={{ color: 'var(--palette-lavender)' }}>Nova</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${pathname === item.href ? 'nav-link-active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            onClick={toggleTheme}
            className="btn btn-outline btn-sm"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>

          {!loading && user ? (
            <>
              {user.role === 'msme' && (
                <Link
                  href="/notifications"
                  className="btn btn-outline btn-sm"
                  title="Notifications"
                >
                  <Bell size={16} />
                </Link>
              )}
              <Link
                href={user.role === 'admin' ? '/admin' : '/dashboard'}
                className="btn btn-primary btn-sm"
              >
                {user.role === 'admin' ? <ShieldCheck size={15} /> : <LayoutDashboard size={15} />}
                {user.role === 'admin' ? 'Admin Portal' : 'Dashboard'}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="btn btn-outline btn-sm"
                title="Sign out"
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-outline btn-sm">
                Sign In
              </Link>
              <Link href="/register" className="btn btn-accent btn-sm">
                Register MSME
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
