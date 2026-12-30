'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, CalendarClock, MapPin } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { CANDIDATE_SIDEBAR } from '@/components/candidateNav';
import { CompanyLogo } from '@/components/CompanyLogo';
import {
  ApplicationProgressTracker,
  ApplicationStatusBadge,
} from '@/components/StatusBadge';
import { EmptyState, ErrorState, LoadingSpinner } from '@/components/States';
import { apiFetch, buildQuery } from '@/lib/api';
import type { ApplicationStatus, JobApplication } from '@/types';
import { formatDate, formatSalary } from '@/lib/utils';

const STATUS_FILTERS: ('ALL' | ApplicationStatus)[] = [
  'ALL',
  'PENDING',
  'REVIEWED',
  'SHORTLISTED',
  'INTERVIEW',
  'HIRED',
  'REJECTED',
];

export default function CandidateApplicationsPage() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | ApplicationStatus>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildQuery({ status: statusFilter === 'ALL' ? '' : statusFilter, limit: 50 });
      const res = await apiFetch<JobApplication[]>(`/applications${qs}`);
      setApplications(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load applications.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardLayout
      allowedRoles={['CANDIDATE']}
      title="My Applications"
      subtitle="Visual status tracking across every opportunity you have applied to."
      items={CANDIDATE_SIDEBAR}
    >
      {/* Status Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              statusFilter === st
                ? 'bg-[#172B4D] text-white shadow-sm'
                : 'border border-[#E5EAF1] bg-white text-[#68758A] hover:bg-[#F7F9FC] hover:text-[#172033]'
            }`}
          >
            {st === 'ALL' ? 'All Applications' : st.charAt(0) + st.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading applications..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications found"
          description={
            statusFilter === 'ALL'
              ? 'Apply to open positions to see them tracked here.'
              : `No applications currently in ${statusFilter.toLowerCase()} status.`
          }
          action={
            <Link href="/jobs" className="btn-primary">
              Explore Jobs
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app.id} className="card p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <CompanyLogo
                    name={app.job.company.name}
                    initials={app.job.company.logoInitials}
                    brandColor={app.job.company.brandColor}
                    size="md"
                  />
                  <div>
                    <Link
                      href={`/jobs/${app.job.id}`}
                      className="font-display text-base font-bold text-[#172033] hover:text-[#3478F6] sm:text-lg"
                    >
                      {app.job.title}
                    </Link>
                    <p className="text-xs font-semibold text-[#68758A]">
                      {app.job.company.name}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#68758A]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {app.job.location}
                      </span>
                      <span className="font-semibold text-emerald-700">
                        {formatSalary(app.job.salaryMin, app.job.salaryMax, app.job.salaryCurrency)}
                      </span>
                      <span>Applied {formatDate(app.appliedAt)}</span>
                    </div>
                  </div>
                </div>
                <ApplicationStatusBadge status={app.status} />
              </div>

              <div className="mt-5 border-t border-[#E5EAF1] pt-4">
                <ApplicationProgressTracker status={app.status} />
              </div>

              {(app.interviewDate || app.recruiterNotes) && (
                <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-[#F7F9FC] p-3.5 text-xs sm:grid-cols-2">
                  {app.interviewDate && (
                    <div className="flex items-center gap-2 font-semibold text-[#172B4D]">
                      <CalendarClock className="h-4 w-4 text-amber-500" />
                      Interview scheduled: {formatDate(app.interviewDate)}
                    </div>
                  )}
                  {app.recruiterNotes && (
                    <p className="text-[#68758A]">
                      <span className="font-semibold text-[#172033]">Recruiter update: </span>
                      {app.recruiterNotes}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
