'use client';

import {
  BarChart3,
  Briefcase,
  Building2,
  LayoutDashboard,
  PlusCircle,
  Settings,
  Users,
} from 'lucide-react';
import type { SidebarItem } from './DashboardLayout';

export const RECRUITER_SIDEBAR: SidebarItem[] = [
  { label: 'Overview', href: '/dashboard/recruiter', icon: LayoutDashboard },
  { label: 'Company Profile', href: '/dashboard/recruiter/company', icon: Building2 },
  { label: 'Post New Job', href: '/dashboard/recruiter/post-job', icon: PlusCircle },
  { label: 'Manage Jobs', href: '/dashboard/recruiter/jobs', icon: Briefcase },
  { label: 'Applicants', href: '/dashboard/recruiter/applicants', icon: Users },
  { label: 'Analytics', href: '/dashboard/recruiter/analytics', icon: BarChart3 },
  { label: 'Settings', href: '/dashboard/recruiter/settings', icon: Settings },
];
