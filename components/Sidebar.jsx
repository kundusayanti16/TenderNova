'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Search,
  Sparkles,
  CheckSquare,
  Bookmark,
  Bell,
  Settings,
  Shield,
  FileSpreadsheet,
  Users,
} from 'lucide-react';
import { useAuth } from './AuthContext';

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const msmeLinks = [
    { href: '/dashboard', label: 'MSME Dashboard', icon: LayoutDashboard },
    { href: '/recommended', label: 'Recommended Tenders', icon: Sparkles },
    { href: '/tenders', label: 'Tender Discovery', icon: Search },
    { href: '/eligibility-checker', label: 'Eligibility Checker', icon: CheckSquare },
    { href: '/profile', label: 'Company Profile', icon: Building2 },
    { href: '/saved', label: 'Saved Tenders', icon: Bookmark },
    { href: '/notifications', label: 'Notifications', icon: Bell },
    { href: '/settings', label: 'Account Settings', icon: Settings },
  ];

  const adminLinks = [
    { href: '/admin', label: 'Admin Dashboard', icon: Shield },
    { href: '/admin/tenders', label: 'Manage Tenders', icon: FileSpreadsheet },
    { href: '/admin/msmes', label: 'Registered MSMEs', icon: Users },
    { href: '/tenders', label: 'Public Tender Feed', icon: Search },
    { href: '/settings', label: 'Account Settings', icon: Settings },
  ];

  const links = user?.role === 'admin' ? adminLinks : msmeLinks;

  return (
    <aside className="sidebar" aria-label="Workspace navigation">
      <div className="sidebar-section-label">
        {user?.role === 'admin' ? 'Administration' : 'MSME Workspace'}
      </div>
      {links.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href ||
          (item.href !== '/dashboard' && item.href !== '/admin' && pathname.startsWith(item.href + '/'));
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Icon size={17} />
              <span>{item.label}</span>
            </span>
          </Link>
        );
      })}
    </aside>
  );
}
