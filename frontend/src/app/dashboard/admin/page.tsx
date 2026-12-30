'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Building2,
  ClipboardList,
  Mail,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ADMIN_SIDEBAR } from '@/components/adminNav';
import { JobStatusBadge } from '@/components/StatusBadge';
import { ErrorState, LoadingSpinner } from '@/components/States';
import { apiFetch } from '@/lib/api';
import type { JobStatus } from '@/types';
import { formatRelativeDate } from '@/lib/utils';

interface AdminAnalytics {
  stats: {
    totalCandidates: number;
    totalRecruiters: number;
    totalAdmins: number;
    totalUsers: number;
    totalCompanies: number;
    totalJobs: number;
    totalActiveJobs: number;
    totalApplications: number;
    unreadMessages: number;
  };
  monthlyTrend: { month: string; jobs: number; applications: number }[];
  jobsByCategory: { category: string; count: number }[];
  applicationsByStatus: { status: string; count: number }[];
  recentUsers: {
    id: string;
    fullName: string;
    email: string;
    role: string;
    isActive: boolean;
    createdAt: string;
  }[];
  recentJobs: {
    id: string;
    title: string;
    category: string;
    status: JobStatus;
    createdAt: string;
    company: { name: string };
    _count: { applications: number };
  }[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<AdminAnalytics>('/admin/analytics');
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardLayout
      allowedRoles={['ADMIN']}
      title="Admin Control Center"
      subtitle="Platform-wide oversight across users, employers, job listings, and hiring activity."
      items={ADMIN_SIDEBAR}
    >
      {loading ? (
        <LoadingSpinner label="Loading platform analytics..." />
      ) : error || !data ? (
        <ErrorState message={error || 'Unable to load admin dashboard.'} onRetry={load} />
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[
              { label: 'Candidates', value: data.stats.totalCandidates, icon: Users, color: 'text-[#3478F6]' },
              { label: 'Recruiters', value: data.stats.totalRecruiters, icon: UserCheck, color: 'text-indigo-600' },
              { label: 'Companies', value: data.stats.totalCompanies, icon: Building2, color: 'text-cyan-600' },
              { label: 'Active Jobs', value: data.stats.totalActiveJobs, icon: Briefcase, color: 'text-emerald-600' },
              { label: 'Applications', value: data.stats.totalApplications, icon: ClipboardList, color: 'text-amber-600' },
              { label: 'New Messages', value: data.stats.unreadMessages, icon: Mail, color: 'text-rose-600' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="card p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[#68758A]">
                      {item.label}
                    </span>
                    <Icon className={`h-4 w-4 ${item.color}`} />
                  </div>
                  <p className="mt-2 font-display text-2xl font-extrabold text-[#172B4D]">
                    {item.value.toLocaleString()}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="card p-6">
              <h2 className="font-display text-base font-bold text-[#172B4D]">
                Platform Growth (Last 6 Months)
              </h2>
              <p className="text-xs text-[#68758A]">Jobs posted vs applications submitted</p>
              <div className="mt-5 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF1" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#68758A' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#68758A' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E5EAF1',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="jobs"
                      name="Jobs Posted"
                      stroke="#172B4D"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="applications"
                      name="Applications"
                      stroke="#3478F6"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="font-display text-base font-bold text-[#172B4D]">
                Jobs by Category
              </h2>
              <p className="text-xs text-[#68758A]">Distribution of listings across industries</p>
              <div className="mt-5 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.jobsByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF1" vertical={false} />
                    <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#68758A' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#68758A' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E5EAF1',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Jobs" fill="#3478F6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Lists */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#172B4D]">Recent Users</h2>
                <Link
                  href="/dashboard/admin/users"
                  className="text-xs font-semibold text-[#3478F6] hover:underline"
                >
                  Manage all
                </Link>
              </div>
              <div className="divide-y divide-[#E5EAF1]">
                {data.recentUsers.map((u) => (
                  <div key={u.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#172033]">
                        {u.fullName}
                      </p>
                      <p className="truncate text-xs text-[#68758A]">{u.email}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="badge bg-[#EEF4FF] text-[#3478F6] text-[10px]">
                        {u.role}
                      </span>
                      <span className="text-[11px] text-[#94A3B8]">
                        {formatRelativeDate(u.createdAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#172B4D]">Recent Jobs</h2>
                <Link
                  href="/dashboard/admin/jobs"
                  className="text-xs font-semibold text-[#3478F6] hover:underline"
                >
                  Moderate all
                </Link>
              </div>
              <div className="divide-y divide-[#E5EAF1]">
                {data.recentJobs.map((j) => (
                  <div key={j.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#172033]">{j.title}</p>
                      <p className="truncate text-xs text-[#68758A]">
                        {j.company.name} · {j._count.applications} applicants
                      </p>
                    </div>
                    <JobStatusBadge status={j.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
