import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type {
  ApplicationStatus,
  EmploymentType,
  ExperienceLevel,
  JobStatus,
  WorkMode,
} from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatSalary(min: number, max: number, currency = 'USD'): string {
  const symbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : currency === 'INR' ? '₹' : '$';
  const fmt = (n: number) => {
    if (n >= 1000) {
      const k = n / 1000;
      return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
    }
    return n.toLocaleString();
  };
  if (min === max) return `${symbol}${fmt(min)}`;
  return `${symbol}${fmt(min)} – ${symbol}${fmt(max)}`;
}

export function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return diffMins <= 1 ? 'Just now' : `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  ONSITE: 'On-site',
  HYBRID: 'Hybrid',
  REMOTE: 'Remote',
};

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
  FREELANCE: 'Freelance',
};

export const EXPERIENCE_LEVEL_LABELS: Record<ExperienceLevel, string> = {
  ENTRY: 'Entry Level',
  MID: 'Mid Level',
  SENIOR: 'Senior',
  LEAD: 'Lead / Staff',
  EXECUTIVE: 'Executive',
};

export const JOB_STATUS_STYLES: Record<JobStatus, { label: string; className: string }> = {
  ACTIVE: { label: 'Active', className: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  PAUSED: { label: 'Paused', className: 'bg-amber-50 text-amber-700 border border-amber-200' },
  CLOSED: { label: 'Closed', className: 'bg-slate-100 text-slate-600 border border-slate-200' },
  DRAFT: { label: 'Draft', className: 'bg-blue-50 text-blue-700 border border-blue-200' },
  FLAGGED: { label: 'Flagged', className: 'bg-rose-50 text-rose-700 border border-rose-200' },
};

export const APPLICATION_STATUS_STYLES: Record<
  ApplicationStatus,
  { label: string; className: string; dot: string; step: number }
> = {
  PENDING: {
    label: 'Pending',
    className: 'bg-slate-100 text-slate-700 border border-slate-200',
    dot: 'bg-slate-400',
    step: 1,
  },
  REVIEWED: {
    label: 'Reviewed',
    className: 'bg-blue-50 text-blue-700 border border-blue-200',
    dot: 'bg-blue-500',
    step: 2,
  },
  SHORTLISTED: {
    label: 'Shortlisted',
    className: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    dot: 'bg-indigo-500',
    step: 3,
  },
  INTERVIEW: {
    label: 'Interview',
    className: 'bg-amber-50 text-amber-700 border border-amber-200',
    dot: 'bg-amber-500',
    step: 4,
  },
  HIRED: {
    label: 'Hired',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    dot: 'bg-emerald-500',
    step: 5,
  },
  REJECTED: {
    label: 'Rejected',
    className: 'bg-rose-50 text-rose-700 border border-rose-200',
    dot: 'bg-rose-500',
    step: 0,
  },
};

export function getDashboardPath(role?: string): string {
  if (role === 'ADMIN') return '/dashboard/admin';
  if (role === 'RECRUITER') return '/dashboard/recruiter';
  return '/dashboard/candidate';
}

export const JOB_CATEGORIES = [
  'Software Engineering',
  'Data & AI',
  'Product & Design',
  'Cloud & DevOps',
  'Marketing',
  'Sales',
  'Finance',
  'Operations',
];
