'use client';

import {
  Bookmark,
  Briefcase,
  FileText,
  LayoutDashboard,
  Search,
  Settings,
  UserCircle,
} from 'lucide-react';
import type { SidebarItem } from './DashboardLayout';

export const CANDIDATE_SIDEBAR: SidebarItem[] = [
  { label: 'Overview', href: '/dashboard/candidate', icon: LayoutDashboard },
  { label: 'My Profile', href: '/dashboard/candidate/profile', icon: UserCircle },
  { label: 'Browse Jobs', href: '/jobs', icon: Search },
  { label: 'Saved Jobs', href: '/dashboard/candidate/saved', icon: Bookmark },
  { label: 'My Applications', href: '/dashboard/candidate/applications', icon: Briefcase },
  { label: 'Resume', href: '/dashboard/candidate/resume', icon: FileText },
  { label: 'Settings', href: '/dashboard/candidate/settings', icon: Settings },
];
