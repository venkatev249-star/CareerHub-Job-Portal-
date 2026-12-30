'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  CalendarClock,
  FileText,
  UserCheck,
} from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { CANDIDATE_SIDEBAR } from '@/components/candidateNav';
import { CompanyLogo } from '@/components/CompanyLogo';
import { ApplicationStatusBadge } from '@/components/StatusBadge';
import { EmptyState, ErrorState, LoadingSpinner } from '@/components/States';
import { apiFetch } from '@/lib/api';
import type { ApplicationStatus } from '@/types';
import { formatRelativeDate } from '@/lib/utils';

interface CandidateDashboardData {
  stats: {
    profileCompletion: number;
    totalApplications: number;
    savedJobs: number;
    interviews: number;
    resumes: number;
  };
  statusCounts: Record<string, number>;
  recentApplications: {
    id: string;
    status: ApplicationStatus;
    updatedAt: string;
    job: {
      id: string;
      title: string;
      location: string;
      workMode: string;
      company: { name: string; logoInitials?: string | null; brandColor?: string | null };
    };
  }[];
  recentSaved: {
    id: string;
    job: { id: string; title: string; location: string; company: { name: string } };
  }[];
}

export default function CandidateOverviewPage() {
  const [data, setData] = useState<CandidateDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<CandidateDashboardData>('/candidates/dashboard');
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardLayout
      allowedRoles={['CANDIDATE']}
      title="Candidate Overview"
      subtitle="Track your applications, saved opportunities, and career readiness."
      items={CANDIDATE_SIDEBAR}
    >
      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : error || !data ? (
        <ErrorState message={error || 'Dashboard unavailable.'} onRetry={load} />
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                  Profile Completion
                </span>
                <UserCheck className="h-5 w-5 text-[#3478F6]" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-[#172B4D]">
                {data.stats.profileCompletion}%
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EEF4FF]">
                <div
                  className="h-full rounded-full bg-[#3478F6] transition-all duration-500"
                  style={{ width: `${data.stats.profileCompletion}%` }}
                />
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                  Total Applications
                </span>
                <Briefcase className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-[#172B4D]">
                {data.stats.totalApplications}
              </p>
              <Link
                href="/dashboard/candidate/applications"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#3478F6] hover:underline"
              >
                Track statuses <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                  Saved Jobs
                </span>
                <Bookmark className="h-5 w-5 text-amber-500" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-[#172B4D]">
                {data.stats.savedJobs}
              </p>
              <Link
                href="/dashboard/candidate/saved"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#3478F6] hover:underline"
              >
                View bookmarks <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                  Interviews Scheduled
                </span>
                <CalendarClock className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-[#172B4D]">
                {data.stats.interviews}
              </p>
              <p className="mt-2 text-xs text-[#68758A]">
                {data.stats.resumes} resume{data.stats.resumes === 1 ? '' : 's'} uploaded
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Recent Applications */}
            <div className="card p-6 xl:col-span-8">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#172B4D]">
                  Recent Applications
                </h2>
                <Link
                  href="/dashboard/candidate/applications"
                  className="text-xs font-semibold text-[#3478F6] hover:underline"
                >
                  View all
                </Link>
              </div>

              {data.recentApplications.length === 0 ? (
                <EmptyState
                  title="No applications yet"
                  description="Start exploring opportunities and apply directly with your CareerHub profile."
                  action={
                    <Link href="/jobs" className="btn-primary">
                      Browse Jobs
                    </Link>
                  }
                />
              ) : (
                <div className="divide-y divide-[#E5EAF1]">
                  {data.recentApplications.map((app) => (
                    <div
                      key={app.id}
                      className="flex flex-col items-start justify-between gap-3 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3.5">
                        <CompanyLogo
                          name={app.job.company.name}
                          initials={app.job.company.logoInitials}
                          brandColor={app.job.company.brandColor}
                          size="sm"
                        />
                        <div>
                          <Link
                            href={`/jobs/${app.job.id}`}
                            className="font-display text-sm font-bold text-[#172033] hover:text-[#3478F6]"
                          >
                            {app.job.title}
                          </Link>
                          <p className="text-xs text-[#68758A]">
                            {app.job.company.name} · {app.job.location}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <ApplicationStatusBadge status={app.status} />
                        <span className="text-xs text-[#94A3B8]">
                          {formatRelativeDate(app.updatedAt)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Quick Actions & Saved */}
            <div className="space-y-6 xl:col-span-4">
              <div className="card p-6">
                <h2 className="font-display text-lg font-bold text-[#172B4D]">Quick Actions</h2>
                <div className="mt-4 space-y-2.5">
                  <Link href="/dashboard/candidate/profile" className="btn-outline w-full justify-between">
                    <span>Complete My Profile</span>
                    <ArrowRight className="h-4 w-4 text-[#3478F6]" />
                  </Link>
                  <Link href="/dashboard/candidate/resume" className="btn-outline w-full justify-between">
                    <span className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#3478F6]" />
                      Upload / Manage Resume
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#3478F6]" />
                  </Link>
                  <Link href="/jobs" className="btn-primary w-full justify-between">
                    <span>Discover Open Roles</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#172B4D]">Saved Jobs</h2>
                  <Link
                    href="/dashboard/candidate/saved"
                    className="text-xs font-semibold text-[#3478F6] hover:underline"
                  >
                    See all
                  </Link>
                </div>
                {data.recentSaved.length === 0 ? (
                  <p className="text-xs text-[#68758A]">No bookmarked jobs yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {data.recentSaved.map((s) => (
                      <li key={s.id} className="rounded-xl bg-[#F7F9FC] p-3">
                        <Link
                          href={`/jobs/${s.job.id}`}
                          className="block text-sm font-semibold text-[#172033] hover:text-[#3478F6]"
                        >
                          {s.job.title}
                        </Link>
                        <p className="text-xs text-[#68758A]">
                          {s.job.company.name} · {s.job.location}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
