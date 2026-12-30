'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, Search } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ADMIN_SIDEBAR } from '@/components/adminNav';
import { CompanyLogo } from '@/components/CompanyLogo';
import { ErrorState, LoadingSpinner } from '@/components/States';
import { apiFetch, buildQuery } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import type { CompanySummary } from '@/types';

export default function AdminCompaniesPage() {
  const toast = useToast();
  const [companies, setCompanies] = useState<CompanySummary[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<CompanySummary[]>(`/admin/companies${buildQuery({ q })}`);
      setCompanies(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load companies.');
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleVerify = async (c: CompanySummary) => {
    try {
      await apiFetch(`/admin/companies/${c.id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ verified: !c.verified }),
      });
      toast.success(`${c.name} ${!c.verified ? 'verified' : 'unverified'}.`);
      setCompanies((prev) =>
        prev.map((row) => (row.id === c.id ? { ...row, verified: !c.verified } : row))
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update verification.');
    }
  };

  return (
    <DashboardLayout
      allowedRoles={['ADMIN']}
      title="Company Management"
      subtitle="Verify legitimate employers and monitor hiring organizations."
      items={ADMIN_SIDEBAR}
    >
      <div className="mb-6 max-w-sm relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search companies..."
          className="input-field pl-9"
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading companies..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-[#E5EAF1] bg-[#F7F9FC] text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                <tr>
                  <th className="px-5 py-3.5">Company</th>
                  <th className="px-4 py-3.5">Industry</th>
                  <th className="px-4 py-3.5">Location</th>
                  <th className="px-4 py-3.5">Jobs / Recruiters</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF1]">
                {companies.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F7F9FC]/60">
                    <td className="px-5 py-4">
                      <Link
                        href={`/companies/${c.slug || c.id}`}
                        className="flex items-center gap-3 group"
                      >
                        <CompanyLogo
                          name={c.name}
                          initials={c.logoInitials}
                          brandColor={c.brandColor}
                          size="sm"
                        />
                        <span className="font-semibold text-[#172033] group-hover:text-[#3478F6]">
                          {c.name}
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#68758A]">{c.industry}</td>
                    <td className="px-4 py-4 text-xs text-[#68758A]">{c.location}</td>
                    <td className="px-4 py-4 text-xs text-[#172B4D]">
                      {c._count?.jobs ?? 0} jobs · {c._count?.recruiters ?? 0} recruiters
                    </td>
                    <td className="px-4 py-4">
                      {c.verified ? (
                        <span className="badge bg-[#EEF4FF] text-[#3478F6]">
                          <BadgeCheck className="h-3.5 w-3.5" /> Verified
                        </span>
                      ) : (
                        <span className="badge border border-slate-200 bg-slate-100 text-slate-600">
                          Unverified
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => toggleVerify(c)}
                        className="btn-outline px-3 py-1.5 text-xs"
                      >
                        {c.verified ? 'Remove Badge' : 'Verify Employer'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
