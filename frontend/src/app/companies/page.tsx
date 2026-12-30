'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, Building2, MapPin, Search, Users, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CompanyLogo } from '@/components/CompanyLogo';
import { EmptyState, ErrorState, LoadingSpinner, PaginationBar } from '@/components/States';
import { apiFetch, buildQuery } from '@/lib/api';
import type { CompanySummary, Pagination } from '@/types';

export default function CompaniesPage() {
  const [q, setQ] = useState('');
  const [industry, setIndustry] = useState('All');
  const [industries, setIndustries] = useState<string[]>([]);
  const [companies, setCompanies] = useState<CompanySummary[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildQuery({
        q,
        industry: industry === 'All' ? '' : industry,
        page,
        limit: 12,
      });
      const res = await apiFetch<CompanySummary[]>(`/companies${qs}`);
      setCompanies(res.data);
      if (res.industries) setIndustries(res.industries);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load companies.');
    } finally {
      setLoading(false);
    }
  }, [q, industry, page]);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-[#E5EAF1] bg-[#172B4D] py-12 text-white">
          <div className="container-page">
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Discover Companies That Are Hiring
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-base">
              Explore verified employers, company cultures, and open positions across industries.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1 max-w-xl">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search companies by name or industry..."
                  className="w-full rounded-xl border border-white/10 bg-white py-3 pl-10 pr-4 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#3478F6]"
                />
              </div>

              <select
                value={industry}
                onChange={(e) => {
                  setIndustry(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl bg-white px-4 py-3 text-sm font-medium text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#3478F6] sm:w-60"
              >
                <option value="All">All Industries</option>
                {industries.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="container-page py-10">
          {loading ? (
            <LoadingSpinner label="Loading companies..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadCompanies} />
          ) : companies.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No companies matched your search"
              description="Try a different keyword or select All Industries."
              action={
                <button
                  onClick={() => {
                    setQ('');
                    setIndustry('All');
                    setPage(1);
                  }}
                  className="btn-primary"
                >
                  Clear Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {companies.map((company) => (
                  <div key={company.id} className="card-hover flex h-full flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <CompanyLogo
                        name={company.name}
                        initials={company.logoInitials}
                        logoUrl={company.logoUrl}
                        brandColor={company.brandColor}
                        size="lg"
                      />
                      {company.verified && (
                        <span className="badge bg-[#EEF4FF] text-[#3478F6]">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Verified
                        </span>
                      )}
                    </div>

                    <h2 className="mt-4 font-display text-lg font-bold text-[#172033]">
                      {company.name}
                    </h2>
                    <p className="text-xs font-semibold text-[#3478F6]">{company.industry}</p>
                    <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-[#68758A]">
                      {company.description}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#68758A]">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" />
                        {company.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#94A3B8]" />
                        {company.employeeCount || '50-200'}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E5EAF1] pt-4">
                      <span className="text-xs font-bold text-[#172B4D]">
                        {company.activeJobCount ?? 0} open{' '}
                        {company.activeJobCount === 1 ? 'position' : 'positions'}
                      </span>
                      <Link
                        href={`/companies/${company.slug || company.id}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#3478F6] hover:text-[#2463DC]"
                      >
                        View Jobs
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
              <PaginationBar
                page={pagination.page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                onPageChange={setPage}
              />
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
