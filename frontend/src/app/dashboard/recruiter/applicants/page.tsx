'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Download, FileText, Mail, MapPin, Search, Users } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { RECRUITER_SIDEBAR } from '@/components/recruiterNav';
import { ApplicationStatusBadge } from '@/components/StatusBadge';
import { EmptyState, ErrorState, LoadingSpinner, Modal } from '@/components/States';
import { API_URL, apiFetch, buildQuery } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import type { ApplicationStatus, JobApplication } from '@/types';
import { formatDate } from '@/lib/utils';

const STATUSES: ApplicationStatus[] = [
  'PENDING',
  'REVIEWED',
  'SHORTLISTED',
  'INTERVIEW',
  'REJECTED',
  'HIRED',
];

function ApplicantsContent() {
  const searchParams = useSearchParams();
  const toast = useToast();

  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [jobId] = useState(searchParams.get('jobId') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<JobApplication | null>(null);
  const [nextStatus, setNextStatus] = useState<ApplicationStatus>('PENDING');
  const [notes, setNotes] = useState('');
  const [interviewDate, setInterviewDate] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildQuery({ q, status: statusFilter, jobId, limit: 50 });
      const res = await apiFetch<JobApplication[]>(`/applications${qs}`);
      setApplications(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load applicants.');
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter, jobId]);

  useEffect(() => {
    load();
  }, [load]);

  const openReview = (app: JobApplication) => {
    setSelected(app);
    setNextStatus(app.status);
    setNotes(app.recruiterNotes || '');
    setInterviewDate(app.interviewDate ? app.interviewDate.slice(0, 10) : '');
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setUpdating(true);
    try {
      await apiFetch(`/applications/${selected.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus,
          recruiterNotes: notes.trim() || null,
          interviewDate: interviewDate || null,
        }),
      });
      toast.success(`Updated applicant status to ${nextStatus}.`);
      setSelected(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <DashboardLayout
      allowedRoles={['RECRUITER', 'ADMIN']}
      title="Applicants"
      subtitle="Review candidate profiles, download resumes, and advance top talent."
      items={RECRUITER_SIDEBAR}
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search candidate or job..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:w-48"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0) + s.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading applicants..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No applicants found"
          description="Applicants for your published job postings will appear here."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#E5EAF1] bg-[#F7F9FC] text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                <tr>
                  <th className="px-5 py-3.5">Candidate</th>
                  <th className="px-4 py-3.5">Applied Role</th>
                  <th className="px-4 py-3.5">Resume</th>
                  <th className="px-4 py-3.5">Applied Date</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF1]">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-[#F7F9FC]/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#172033]">
                        {app.candidate?.fullName || 'Candidate'}
                      </p>
                      <p className="text-xs text-[#68758A]">
                        {app.candidate?.candidateProfile?.headline || app.candidate?.email}
                      </p>
                    </td>
                    <td className="px-4 py-4 font-medium text-[#172B4D]">{app.job.title}</td>
                    <td className="px-4 py-4">
                      {app.resume ? (
                        <a
                          href={`${API_URL}/candidates/resumes/${app.resume.id}/download`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#3478F6] hover:underline"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </a>
                      ) : (
                        <span className="text-xs text-[#94A3B8]">None</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs text-[#68758A]">
                      {formatDate(app.appliedAt)}
                    </td>
                    <td className="px-4 py-4">
                      <ApplicationStatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => openReview(app)}
                        className="btn-outline px-3 py-1.5 text-xs"
                      >
                        Review & Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Candidate Review Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.candidate?.fullName || 'Candidate Review'}
        description={`Application for ${selected?.job.title || ''}`}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="rounded-xl bg-[#F7F9FC] p-4 space-y-2 text-sm">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#68758A]">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  {selected.candidate?.email}
                </span>
                {selected.candidate?.candidateProfile?.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {selected.candidate.candidateProfile.location}
                  </span>
                )}
                {selected.resume && (
                  <a
                    href={`${API_URL}/candidates/resumes/${selected.resume.id}/download`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#3478F6] hover:underline"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {selected.resume.fileName}
                  </a>
                )}
              </div>
              {selected.candidate?.candidateProfile?.bio && (
                <p className="pt-1 text-xs leading-relaxed text-[#172033]">
                  {selected.candidate.candidateProfile.bio}
                </p>
              )}
              {selected.candidate?.candidateProfile?.skills &&
                selected.candidate.candidateProfile.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {selected.candidate.candidateProfile.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3478F6]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
            </div>

            {selected.coverLetter && (
              <div>
                <h3 className="label-text">Cover Letter</h3>
                <p className="rounded-xl border border-[#E5EAF1] p-3.5 text-sm leading-relaxed text-[#68758A]">
                  {selected.coverLetter}
                </p>
              </div>
            )}

            <form onSubmit={handleUpdateStatus} className="space-y-4 border-t border-[#E5EAF1] pt-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Application Status</label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as ApplicationStatus)}
                    className="input-field"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0) + s.slice(1).toLowerCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">Interview Date (Optional)</label>
                  <input
                    type="date"
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Notes / Update for Candidate</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-field resize-none"
                  placeholder="Share feedback or next interview step..."
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="btn-outline"
                >
                  Close
                </button>
                <button type="submit" disabled={updating} className="btn-primary">
                  {updating ? 'Saving...' : 'Save Status Update'}
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}

export default function RecruiterApplicantsPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ApplicantsContent />
    </Suspense>
  );
}
