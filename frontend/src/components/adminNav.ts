'use client';

import {
  Briefcase,
  Building2,
  ClipboardList,
  LayoutDashboard,
  Mail,
  Settings,
  Users,
} from 'lucide-react';
import type { SidebarItem } from './DashboardLayout';

export const ADMIN_SIDEBAR: SidebarItem[] = [
  { label: 'Overview', href: '/dashboard/admin', icon: LayoutDashboard },
  { label: 'Users', href: '/dashboard/admin/users', icon: Users },
  { label: 'Companies', href: '/dashboard/admin/companies', icon: Building2 },
  { label: 'Jobs Moderation', href: '/dashboard/admin/jobs', icon: Briefcase },
  { label: 'Applications', href: '/dashboard/admin/applications', icon: ClipboardList },
  { label: 'Messages', href: '/dashboard/admin/messages', icon: Mail },
  { label: 'Settings', href: '/dashboard/admin/settings', icon: Settings },
];
