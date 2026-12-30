'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Star, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ADMIN_SIDEBAR } from '@/components/adminNav';
import { JobStatusBadge } from '@/components/StatusBadge';
import { ErrorState, LoadingSpinner, PaginationBar } from '@/components/States';
import { apiFetch, buildQuery } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import type { Job, JobStatus, Pagination } from '@/types';
import { formatDate } from '@/lib/utils';

export default function AdminJobsPage() {
  const toast = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<Job[]>(`/admin/jobs${buildQuery({ q, status, page, limit: 15 })}`);
      setJobs(res.data);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load jobs.');
    } finally {
      setLoading(false);
    }
  }, [q, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const updateModeration = async (
    id: string,
    payload: { status?: JobStatus; isFeatured?: boolean }
  ) => {
    try {
      await apiFetch(`/admin/jobs/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      toast.success('Job moderation updated.');
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...payload } : j)));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to moderate job.');
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Permanently delete "${title}"?`)) return;
    try {
      await apiFetch(`/jobs/${id}`, { method: 'DELETE' });
      toast.success('Job deleted.');
      setJobs((prev) => prev.filter((j) => j.id !== id));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to delete job.');
    }
  };

  return (
    <DashboardLayout
      allowedRoles={['ADMIN']}
      title="Job Moderation"
      subtitle="Feature standout roles, moderate flagged listings, and maintain quality."
      items={ADMIN_SIDEBAR}
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search job or company..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="input-field sm:w-44"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="PAUSED">Paused</option>
          <option value="FLAGGED">Flagged</option>
          <option value="CLOSED">Closed</option>
          <option value="DRAFT">Draft</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading jobs..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-[#E5EAF1] bg-[#F7F9FC] text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                  <tr>
                    <th className="px-5 py-3.5">Job</th>
                    <th className="px-4 py-3.5">Company</th>
                    <th className="px-4 py-3.5">Applicants</th>
                    <th className="px-4 py-3.5">Posted</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF1]">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-[#F7F9FC]/60">
                      <td className="px-5 py-4">
                        <Link
                          href={`/jobs/${job.id}`}
                          className="font-semibold text-[#172033] hover:text-[#3478F6]"
                        >
                          {job.title}
                        </Link>
                        <p className="text-xs text-[#68758A]">{job.category}</p>
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-[#172B4D]">
                        {job.company.name}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#68758A]">
                        {job._count?.applications ?? 0}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#68758A]">
                        {formatDate(job.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        <JobStatusBadge status={job.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() =>
                              updateModeration(job.id, { isFeatured: !job.isFeatured })
                            }
                            className={`rounded-lg border p-1.5 transition-colors ${
                              job.isFeatured
                                ? 'border-amber-200 bg-amber-50 text-amber-600'
                                : 'border-[#E5EAF1] bg-white text-[#94A3B8] hover:text-amber-500'
                            }`}
                            title={job.isFeatured ? 'Unfeature Job' : 'Feature on Homepage'}
                          >
                            <Star className={`h-3.5 w-3.5 ${job.isFeatured ? 'fill-current' : ''}`} />
                          </button>
                          <select
                            value={job.status}
                            onChange={(e) =>
                              updateModeration(job.id, { status: e.target.value as JobStatus })
                            }
                            className="rounded-lg border border-[#E5EAF1] bg-white px-2 py-1 text-xs font-semibold text-[#172033]"
                          >
                            <option value="ACTIVE">Active</option>
                            <option value="PAUSED">Paused</option>
                            <option value="FLAGGED">Flagged</option>
                            <option value="CLOSED">Closed</option>
                          </select>
                          <button
                            onClick={() => handleDelete(job.id, job.title)}
                            className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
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
          <PaginationBar
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={setPage}
          />
        </>
      )}
    </DashboardLayout>
  );
}
