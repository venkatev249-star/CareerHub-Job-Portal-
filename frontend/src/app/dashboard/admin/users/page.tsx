'use client';

import { useCallback, useEffect, useState } from 'react';
import { Search, ShieldAlert, UserCheck } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ADMIN_SIDEBAR } from '@/components/adminNav';
import { ErrorState, LoadingSpinner, PaginationBar } from '@/components/States';
import { apiFetch, buildQuery } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import type { Pagination } from '@/types';
import { formatDate } from '@/lib/utils';

interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  role: 'CANDIDATE' | 'RECRUITER' | 'ADMIN';
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string | null;
  recruiterProfile?: { company?: { name: string } | null } | null;
  _count: { applications: number; postedJobs: number };
}

export default function AdminUsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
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
      const qs = buildQuery({ q, role, page, limit: 15 });
      const res = await apiFetch<AdminUserRow[]>(`/admin/users${qs}`);
      setUsers(res.data);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }, [q, role, page]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async (u: AdminUserRow) => {
    try {
      await apiFetch(`/admin/users/${u.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !u.isActive }),
      });
      toast.success(`${u.fullName} ${!u.isActive ? 'activated' : 'deactivated'}.`);
      setUsers((prev) =>
        prev.map((row) => (row.id === u.id ? { ...row, isActive: !u.isActive } : row))
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update user status.');
    }
  };

  return (
    <DashboardLayout
      allowedRoles={['ADMIN']}
      title="User Management"
      subtitle="Search, filter, activate, or deactivate candidate and recruiter accounts."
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
            placeholder="Search by name or email..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="input-field sm:w-44"
        >
          <option value="">All Roles</option>
          <option value="CANDIDATE">Candidates</option>
          <option value="RECRUITER">Recruiters</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading users..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-[#E5EAF1] bg-[#F7F9FC] text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-4 py-3.5">Role</th>
                    <th className="px-4 py-3.5">Activity</th>
                    <th className="px-4 py-3.5">Joined</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF1]">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-[#F7F9FC]/60">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#172033]">{u.fullName}</p>
                        <p className="text-xs text-[#68758A]">{u.email}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="badge bg-[#EEF4FF] text-[#3478F6] text-[10px]">
                          {u.role}
                        </span>
                        {u.recruiterProfile?.company?.name && (
                          <p className="mt-1 text-[11px] text-[#68758A]">
                            {u.recruiterProfile.company.name}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#68758A]">
                        {u.role === 'CANDIDATE'
                          ? `${u._count.applications} applications`
                          : u.role === 'RECRUITER'
                          ? `${u._count.postedJobs} jobs posted`
                          : 'Administrator'}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#68758A]">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`badge ${
                            u.isActive
                              ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border border-rose-200 bg-rose-50 text-rose-700'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => toggleStatus(u)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                            u.isActive
                              ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {u.isActive ? (
                            <>
                              <ShieldAlert className="h-3.5 w-3.5" /> Deactivate
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5" /> Activate
                            </>
                          )}
                        </button>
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
