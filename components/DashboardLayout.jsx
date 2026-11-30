'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useAuth } from './AuthContext';
import { LoadingSpinner } from './UiStates';

export default function DashboardLayout({ children, requiredRole = null }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (requiredRole && user.role !== requiredRole) {
        router.replace(user.role === 'admin' ? '/admin' : '/dashboard');
      }
    }
  }, [loading, user, requiredRole, router]);

  if (loading) {
    return (
      <>
        <Navbar />
        <LoadingSpinner label="Verifying secure session..." />
      </>
    );
  }

  if (!user || (requiredRole && user.role !== requiredRole)) {
    return (
      <>
        <Navbar />
        <LoadingSpinner label="Redirecting..." />
      </>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div className="dashboard-shell">
        <Sidebar />
        <main className="dashboard-main">{children}</main>
      </div>
    </div>
  );
}
