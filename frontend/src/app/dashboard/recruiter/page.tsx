'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CalendarClock,
  Eye,
  PlusCircle,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '@/components/DashboardLayout';
import { RECRUITER_SIDEBAR } from '@/components/recruiterNav';
import { ApplicationStatusBadge } from '@/components/StatusBadge';
import { ErrorState, LoadingSpinner } from '@/components/States';
import { apiFetch } from '@/lib/api';
import type { ApplicationStatus } from '@/types';
import { formatRelativeDate } from '@/lib/utils';

interface RecruiterDashboardData {
  company: {
    id: string;
    name: string;
    industry: string;
    location: string;
    verified: boolean;
  } | null;
  stats: {
    totalJobs: number;
    activeJobs: number;
    totalApplicants: number;
    shortlisted: number;
    interviews: number;
    hired: number;
    totalViews: number;
  };
  pipeline: { status: string; count: number }[];
  jobPerformance: {
    id: string;
    title: string;
    fullTitle: string;
    views: number;
    applicants: number;
    conversionRate: number;
  }[];
  recentApplicants: {
    id: string;
    status: ApplicationStatus;
    appliedAt: string;
    job: { id: string; title: string };
    candidate: { id: string; fullName: string; email: string };
  }[];
}

export default function RecruiterOverviewPage() {
  const [data, setData] = useState<RecruiterDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<RecruiterDashboardData>('/recruiters/dashboard');
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load recruiter dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardLayout
      allowedRoles={['RECRUITER', 'ADMIN']}
      title="Recruiter Overview"
      subtitle="Manage vacancies, review candidates, and measure hiring performance."
      items={RECRUITER_SIDEBAR}
    >
      {loading ? (
        <LoadingSpinner label="Loading recruitment metrics..." />
      ) : error || !data ? (
        <ErrorState message={error || 'Unable to load data.'} onRetry={load} />
      ) : (
        <div className="space-y-6">
          {!data.company && (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <Building2 className="h-6 w-6 text-amber-600" />
                <div>
                  <p className="font-display text-sm font-bold text-amber-900">
                    Complete your company profile
                  </p>
                  <p className="text-xs text-amber-800">
                    Create your company profile before publishing job openings.
                  </p>
                </div>
              </div>
              <Link href="/dashboard/recruiter/company" className="btn-navy shrink-0">
                Setup Company Profile
              </Link>
            </div>
          )}

          {/* KPI Grid */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                  Active Jobs
                </span>
                <Briefcase className="h-5 w-5 text-[#3478F6]" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-[#172B4D]">
                {data.stats.activeJobs}
              </p>
              <p className="mt-1 text-xs text-[#68758A]">{data.stats.totalJobs} total postings</p>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                  Total Applicants
                </span>
                <Users className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-[#172B4D]">
                {data.stats.totalApplicants}
              </p>
              <p className="mt-1 text-xs text-[#68758A]">
                {data.stats.shortlisted} shortlisted
              </p>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                  Interviews / Hired
                </span>
                <CalendarClock className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-[#172B4D]">
                {data.stats.interviews}{' '}
                <span className="text-lg font-bold text-emerald-600">/ {data.stats.hired}</span>
              </p>
              <p className="mt-1 text-xs text-[#68758A]">Active pipeline stages</p>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                  Total Job Views
                </span>
                <Eye className="h-5 w-5 text-amber-500" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-[#172B4D]">
                {data.stats.totalViews.toLocaleString()}
              </p>
              <Link
                href="/dashboard/recruiter/analytics"
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#3478F6] hover:underline"
              >
                View analytics <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="card p-6">
              <h2 className="font-display text-base font-bold text-[#172B4D]">
                Applicant Pipeline by Stage
              </h2>
              <p className="mt-0.5 text-xs text-[#68758A]">
                Distribution of candidates across recruitment statuses
              </p>
              <div className="mt-5 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.pipeline}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF1" vertical={false} />
                    <XAxis
                      dataKey="status"
                      tick={{ fontSize: 11, fill: '#68758A' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#68758A' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E5EAF1',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Applicants" fill="#3478F6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="font-display text-base font-bold text-[#172B4D]">
                Job Views vs Applicants
              </h2>
              <p className="mt-0.5 text-xs text-[#68758A]">
                Performance across your top-viewed job postings
              </p>
              <div className="mt-5 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.jobPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF1" vertical={false} />
                    <XAxis
                      dataKey="title"
                      tick={{ fontSize: 10, fill: '#68758A' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#68758A' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E5EAF1',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="views" name="Views" fill="#172B4D" radius={[6, 6, 0, 0]} />
                    <Bar
                      dataKey="applicants"
                      name="Applicants"
                      fill="#3478F6"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Applicants */}
          <div className="card p-6">
            <div className="mb-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="font-display text-lg font-bold text-[#172B4D]">Recent Applicants</h2>
              <div className="flex gap-2">
                <Link href="/dashboard/recruiter/post-job" className="btn-primary px-4 py-2 text-xs">
                  <PlusCircle className="h-3.5 w-3.5" />
                  Post New Job
                </Link>
                <Link href="/dashboard/recruiter/applicants" className="btn-outline px-4 py-2 text-xs">
                  <UserCheck className="h-3.5 w-3.5" />
                  Manage All
                </Link>
              </div>
            </div>

            {data.recentApplicants.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#68758A]">
                No applicants yet. Publish a job to start receiving candidates.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E5EAF1] text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                      <th className="py-3 pr-4">Candidate</th>
                      <th className="py-3 pr-4">Job Posting</th>
                      <th className="py-3 pr-4">Applied</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAF1]">
                    {data.recentApplicants.map((app) => (
                      <tr key={app.id} className="hover:bg-[#F7F9FC]/70">
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-[#172033]">{app.candidate.fullName}</p>
                          <p className="text-xs text-[#68758A]">{app.candidate.email}</p>
                        </td>
                        <td className="py-3.5 pr-4 font-medium text-[#172B4D]">{app.job.title}</td>
                        <td className="py-3.5 pr-4 text-xs text-[#68758A]">
                          {formatRelativeDate(app.appliedAt)}
                        </td>
                        <td className="py-3.5 pr-4">
                          <ApplicationStatusBadge status={app.status} />
                        </td>
                        <td className="py-3.5 text-right">
                          <Link
                            href="/dashboard/recruiter/applicants"
                            className="text-xs font-semibold text-[#3478F6] hover:underline"
                          >
                            Review
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
