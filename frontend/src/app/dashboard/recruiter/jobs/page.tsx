'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, Pencil, PlusCircle, Search, Trash2, Users } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { RECRUITER_SIDEBAR } from '@/components/recruiterNav';
import { JobStatusBadge } from '@/components/StatusBadge';
import { EmptyState, ErrorState, LoadingSpinner, Modal } from '@/components/States';
import { apiFetch, buildQuery } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import type { Job, JobStatus } from '@/types';
import { formatDate, formatSalary, JOB_CATEGORIES } from '@/lib/utils';

export default function ManageJobsPage() {
  const toast = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<Job | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildQuery({ q, status: statusFilter, limit: 50 });
      const res = await apiFetch<Job[]>(`/jobs/mine${qs}`);
      setJobs(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load jobs.');
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (job: Job) => {
    if (!confirm(`Delete "${job.title}" and all associated applications?`)) return;
    try {
      await apiFetch(`/jobs/${job.id}`, { method: 'DELETE' });
      toast.success('Job posting deleted.');
      setJobs((prev) => prev.filter((j) => j.id !== job.id));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to delete job.');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      await apiFetch(`/jobs/${editing.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editing.title,
          category: editing.category,
          location: editing.location,
          workMode: editing.workMode,
          employmentType: editing.employmentType,
          experienceLevel: editing.experienceLevel,
          salaryMin: editing.salaryMin,
          salaryMax: editing.salaryMax,
          salaryCurrency: editing.salaryCurrency,
          status: editing.status,
          description: editing.description,
          responsibilities: editing.responsibilities,
          requiredSkills: editing.requiredSkills,
          qualifications: editing.qualifications,
          benefits: editing.benefits,
          applicationDeadline: editing.applicationDeadline
            ? editing.applicationDeadline.slice(0, 10)
            : null,
        }),
      });
      toast.success('Job posting updated!');
      setEditing(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update job.');
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <DashboardLayout
      allowedRoles={['RECRUITER', 'ADMIN']}
      title="Manage Jobs"
      subtitle="Edit, pause, close, or delete your company's published job postings."
      items={RECRUITER_SIDEBAR}
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search job title or location..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field sm:w-44"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PAUSED">Paused</option>
            <option value="DRAFT">Draft</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        <Link href="/dashboard/recruiter/post-job" className="btn-primary shrink-0">
          <PlusCircle className="h-4 w-4" />
          Post New Job
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your job postings..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No job postings yet"
          description="Publish your first vacancy to start collecting applications."
          action={
            <Link href="/dashboard/recruiter/post-job" className="btn-primary">
              Post Your First Job
            </Link>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#E5EAF1] bg-[#F7F9FC] text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                <tr>
                  <th className="px-5 py-3.5">Job Title</th>
                  <th className="px-4 py-3.5">Salary</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Applicants</th>
                  <th className="px-4 py-3.5">Views</th>
                  <th className="px-4 py-3.5">Posted</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF1]">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-[#F7F9FC]/60">
                    <td className="px-5 py-4">
                      <Link
                        href={`/jobs/${job.id}`}
                        className="font-display font-bold text-[#172033] hover:text-[#3478F6]"
                      >
                        {job.title}
                      </Link>
                      <p className="text-xs text-[#68758A]">
                        {job.category} · {job.location}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-[#172B4D]">
                      {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                    </td>
                    <td className="px-4 py-4">
                      <JobStatusBadge status={job.status} />
                    </td>
                    <td className="px-4 py-4">
                      <Link
                        href={`/dashboard/recruiter/applicants?jobId=${job.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3478F6] hover:underline"
                      >
                        <Users className="h-3.5 w-3.5" />
                        {job._count?.applications ?? job.applicantCount ?? 0}
                      </Link>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#68758A]">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" />
                        {job.viewsCount}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#68758A]">
                      {formatDate(job.createdAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setEditing({ ...job })}
                          className="rounded-lg border border-[#E5EAF1] bg-white p-2 text-[#172B4D] hover:bg-[#EEF4FF] hover:text-[#3478F6]"
                          title="Edit Job"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(job)}
                          className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                          title="Delete Job"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Job Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Job Posting"
        maxWidth="max-w-2xl"
      >
        {editing && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Title</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Category</label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="input-field"
                >
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">Location</label>
                <input
                  type="text"
                  required
                  value={editing.location}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Salary Min</label>
                <input
                  type="number"
                  required
                  value={editing.salaryMin}
                  onChange={(e) =>
                    setEditing({ ...editing, salaryMin: Number(e.target.value) })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Salary Max</label>
                <input
                  type="number"
                  required
                  value={editing.salaryMax}
                  onChange={(e) =>
                    setEditing({ ...editing, salaryMax: Number(e.target.value) })
                  }
                  className="input-field"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Status</label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as JobStatus })
                  }
                  className="input-field"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="PAUSED">Paused</option>
                  <option value="DRAFT">Draft</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
              <div>
                <label className="label-text">Work Mode</label>
                <select
                  value={editing.workMode}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      workMode: e.target.value as Job['workMode'],
                    })
                  }
                  className="input-field"
                >
                  <option value="HYBRID">Hybrid</option>
                  <option value="REMOTE">Remote</option>
                  <option value="ONSITE">On-site</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label-text">Description</label>
              <textarea
                rows={5}
                required
                minLength={30}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="input-field resize-none"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button type="submit" disabled={savingEdit} className="btn-primary">
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </DashboardLayout>
  );
}
