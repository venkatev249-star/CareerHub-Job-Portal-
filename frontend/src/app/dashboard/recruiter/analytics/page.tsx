'use client';

import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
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
import { JobStatusBadge } from '@/components/StatusBadge';
import { ErrorState, LoadingSpinner } from '@/components/States';
import { apiFetch } from '@/lib/api';
import type { JobStatus } from '@/types';

interface AnalyticsData {
  byCategory: { category: string; jobs: number; applicants: number }[];
  monthlyApplications: { month: string; applications: number }[];
  topJobs: {
    id: string;
    title: string;
    category: string;
    status: JobStatus;
    views: number;
    applicants: number;
    conversionRate: number;
  }[];
}

export default function RecruiterAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<AnalyticsData>('/recruiters/analytics');
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load analytics.');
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
      title="Recruitment Analytics"
      subtitle="Insights into job posting performance and applicant conversion."
      items={RECRUITER_SIDEBAR}
    >
      {loading ? (
        <LoadingSpinner label="Calculating analytics..." />
      ) : error || !data ? (
        <ErrorState message={error || 'Analytics unavailable.'} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="card p-6">
              <h2 className="font-display text-base font-bold text-[#172B4D]">
                Applications Over Last 6 Months
              </h2>
              <div className="mt-5 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlyApplications}>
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
                    <Area
                      type="monotone"
                      dataKey="applications"
                      stroke="#3478F6"
                      strokeWidth={2.5}
                      fill="#EEF4FF"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="font-display text-base font-bold text-[#172B4D]">
                Applicants by Category
              </h2>
              <div className="mt-5 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.byCategory}>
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
                    <Bar dataKey="applicants" name="Applicants" fill="#172B4D" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="border-b border-[#E5EAF1] px-6 py-4">
              <h2 className="font-display text-base font-bold text-[#172B4D]">
                Job Conversion Breakdown
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-[#F7F9FC] text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                  <tr>
                    <th className="px-6 py-3">Job Title</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Views</th>
                    <th className="px-4 py-3">Applicants</th>
                    <th className="px-6 py-3 text-right">Conversion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF1]">
                  {data.topJobs.map((j) => (
                    <tr key={j.id}>
                      <td className="px-6 py-3.5 font-semibold text-[#172033]">{j.title}</td>
                      <td className="px-4 py-3.5 text-xs text-[#68758A]">{j.category}</td>
                      <td className="px-4 py-3.5">
                        <JobStatusBadge status={j.status} />
                      </td>
                      <td className="px-4 py-3.5 font-medium">{j.views}</td>
                      <td className="px-4 py-3.5 font-medium">{j.applicants}</td>
                      <td className="px-6 py-3.5 text-right font-bold text-[#3478F6]">
                        {j.conversionRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
