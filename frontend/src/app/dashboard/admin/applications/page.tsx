'use client';

import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ADMIN_SIDEBAR } from '@/components/adminNav';
import { ApplicationStatusBadge } from '@/components/StatusBadge';
import { ErrorState, LoadingSpinner, PaginationBar } from '@/components/States';
import { apiFetch, buildQuery } from '@/lib/api';
import type { ApplicationStatus, Pagination } from '@/types';
import { formatDate } from '@/lib/utils';

interface AdminAppRow {
  id: string;
  status: ApplicationStatus;
  appliedAt: string;
  candidate: { id: string; fullName: string; email: string };
  job: { id: string; title: string; company: { name: string } };
}

export default function AdminApplicationsPage() {
  const [rows, setRows] = useState<AdminAppRow[]>([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<AdminAppRow[]>(
        `/admin/applications${buildQuery({ q, status, page, limit: 20 })}`
      );
      setRows(res.data);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load applications.');
    } finally {
      setLoading(false);
    }
  }, [q, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardLayout
      allowedRoles={['ADMIN']}
      title="Application Monitoring"
      subtitle="Audit hiring activity across every employer on the platform."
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
            placeholder="Search candidate, job, or company..."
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
          <option value="PENDING">Pending</option>
          <option value="REVIEWED">Reviewed</option>
          <option value="SHORTLISTED">Shortlisted</option>
          <option value="INTERVIEW">Interview</option>
          <option value="HIRED">Hired</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading applications..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-[#E5EAF1] bg-[#F7F9FC] text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                  <tr>
                    <th className="px-5 py-3.5">Candidate</th>
                    <th className="px-4 py-3.5">Job Title</th>
                    <th className="px-4 py-3.5">Company</th>
                    <th className="px-4 py-3.5">Applied</th>
                    <th className="px-5 py-3.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF1]">
                  {rows.map((row) => (
                    <tr key={row.id} className="hover:bg-[#F7F9FC]/60">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#172033]">{row.candidate.fullName}</p>
                        <p className="text-xs text-[#68758A]">{row.candidate.email}</p>
                      </td>
                      <td className="px-4 py-4 font-medium text-[#172B4D]">{row.job.title}</td>
                      <td className="px-4 py-4 text-xs text-[#68758A]">{row.job.company.name}</td>
                      <td className="px-4 py-4 text-xs text-[#68758A]">
                        {formatDate(row.appliedAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <ApplicationStatusBadge status={row.status} />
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
