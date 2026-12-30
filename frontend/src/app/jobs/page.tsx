'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, MapPin, Building2, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { JobCard } from '@/components/JobCard';
import { EmptyState, ErrorState, LoadingSpinner, PaginationBar } from '@/components/States';
import { apiFetch, buildQuery } from '@/lib/api';
import type { Job, Pagination } from '@/types';
import { JOB_CATEGORIES } from '@/lib/utils';

function BrowseJobsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [company, setCompany] = useState(searchParams.get('company') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [experienceLevel, setExperienceLevel] = useState(searchParams.get('experienceLevel') || '');
  const [employmentType, setEmploymentType] = useState(searchParams.get('employmentType') || '');
  const [workMode, setWorkMode] = useState(searchParams.get('workMode') || '');
  const [salaryMin, setSalaryMin] = useState(searchParams.get('salaryMin') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [mobileFilters, setMobileFilters] = useState(false);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError(null);
    const query = buildQuery({
      q,
      company,
      location,
      category,
      experienceLevel,
      employmentType,
      workMode,
      salaryMin,
      sort,
      page: targetPage,
      limit: 9,
    });
    try {
      const res = await apiFetch<Job[]>(`/jobs${query}`);
      setJobs(res.data);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load job listings.');
    } finally {
      setLoading(false);
    }
  }, [q, company, location, category, experienceLevel, employmentType, workMode, salaryMin, sort, page]);

  useEffect(() => {
    fetchJobs(page);
  }, [fetchJobs, page]);

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    const qs = buildQuery({
      q,
      company,
      location,
      category,
      experienceLevel,
      employmentType,
      workMode,
      salaryMin,
      sort,
    });
    router.replace(`/jobs${qs}`, { scroll: false });
  };

  const handleReset = () => {
    setQ('');
    setCompany('');
    setLocation('');
    setCategory('');
    setExperienceLevel('');
    setEmploymentType('');
    setWorkMode('');
    setSalaryMin('');
    setSort('newest');
    setPage(1);
    router.replace('/jobs', { scroll: false });
  };

  const activeFilterCount = [
    company,
    location,
    category,
    experienceLevel,
    employmentType,
    workMode,
    salaryMin,
  ].filter(Boolean).length;

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <Navbar />

      <main className="flex-1">
        {/* Page Header */}
        <section className="border-b border-[#E5EAF1] bg-[#172B4D] py-12 text-white">
          <div className="container-page">
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Explore Opportunities That Match Your Ambition
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-base">
              Search verified job openings across technology, product, design, finance, and more
              using real-time database filtering.
            </p>

            <form
              onSubmit={handleApplyFilters}
              className="mt-7 grid grid-cols-1 gap-2.5 rounded-2xl bg-white p-2.5 shadow-elevated sm:grid-cols-12"
            >
              <div className="relative sm:col-span-5">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Job title, keyword, or skill..."
                  className="w-full rounded-xl bg-[#F7F9FC] py-3 pl-10 pr-3 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3478F6]/20"
                />
              </div>
              <div className="relative sm:col-span-4">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location or Remote"
                  className="w-full rounded-xl bg-[#F7F9FC] py-3 pl-10 pr-3 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3478F6]/20"
                />
              </div>
              <div className="sm:col-span-3">
                <button type="submit" className="btn-primary h-full min-h-[44px] w-full">
                  Search Jobs
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="container-page py-10">
          <div className="flex flex-col gap-8 lg:flex-row">
            {/* Mobile Filter Toggle */}
            <div className="flex items-center justify-between lg:hidden">
              <button
                onClick={() => setMobileFilters((v) => !v)}
                className="btn-outline"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </button>
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3478F6]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            {/* Sidebar Filters */}
            <aside
              className={`${
                mobileFilters ? 'block' : 'hidden'
              } w-full shrink-0 lg:block lg:w-72`}
            >
              <div className="card sticky top-20 space-y-5 p-5">
                <div className="flex items-center justify-between border-b border-[#E5EAF1] pb-3">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-[#3478F6]" />
                    <h2 className="font-display text-sm font-bold text-[#172033]">
                      Filter Results
                    </h2>
                  </div>
                  <button
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#3478F6] hover:text-[#2463DC]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                </div>

                <div>
                  <label className="label-text">Company Name</label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => {
                        setCompany(e.target.value);
                        setPage(1);
                      }}
                      placeholder="e.g. NovaTech"
                      className="input-field pl-9"
                    />
                  </div>
                </div>

                <div>
                  <label className="label-text">Category</label>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      setPage(1);
                    }}
                    className="input-field"
                  >
                    <option value="">All Categories</option>
                    {JOB_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-text">Experience Level</label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => {
                      setExperienceLevel(e.target.value);
                      setPage(1);
                    }}
                    className="input-field"
                  >
                    <option value="">Any Level</option>
                    <option value="ENTRY">Entry Level</option>
                    <option value="MID">Mid Level</option>
                    <option value="SENIOR">Senior</option>
                    <option value="LEAD">Lead / Staff</option>
                    <option value="EXECUTIVE">Executive</option>
                  </select>
                </div>

                <div>
                  <label className="label-text">Employment Type</label>
                  <select
                    value={employmentType}
                    onChange={(e) => {
                      setEmploymentType(e.target.value);
                      setPage(1);
                    }}
                    className="input-field"
                  >
                    <option value="">All Types</option>
                    <option value="FULL_TIME">Full-time</option>
                    <option value="PART_TIME">Part-time</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="INTERNSHIP">Internship</option>
                    <option value="FREELANCE">Freelance</option>
                  </select>
                </div>

                <div>
                  <label className="label-text">Work Mode</label>
                  <select
                    value={workMode}
                    onChange={(e) => {
                      setWorkMode(e.target.value);
                      setPage(1);
                    }}
                    className="input-field"
                  >
                    <option value="">Any Work Mode</option>
                    <option value="REMOTE">Remote</option>
                    <option value="HYBRID">Hybrid</option>
                    <option value="ONSITE">On-site</option>
                  </select>
                </div>

                <div>
                  <label className="label-text">Minimum Salary (USD / yr)</label>
                  <select
                    value={salaryMin}
                    onChange={(e) => {
                      setSalaryMin(e.target.value);
                      setPage(1);
                    }}
                    className="input-field"
                  >
                    <option value="">Any Salary</option>
                    <option value="60000">$60,000+</option>
                    <option value="90000">$90,000+</option>
                    <option value="120000">$120,000+</option>
                    <option value="150000">$150,000+</option>
                    <option value="180000">$180,000+</option>
                  </select>
                </div>
              </div>
            </aside>

            {/* Results Area */}
            <div className="min-w-0 flex-1">
              <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <p className="text-sm font-medium text-[#68758A]">
                  Showing{' '}
                  <span className="font-bold text-[#172033]">{jobs.length}</span> of{' '}
                  <span className="font-bold text-[#172033]">{pagination.total}</span> opportunities
                </p>

                <div className="flex items-center gap-2">
                  <label htmlFor="sort" className="text-xs font-semibold text-[#68758A]">
                    Sort by:
                  </label>
                  <select
                    id="sort"
                    value={sort}
                    onChange={(e) => {
                      setSort(e.target.value);
                      setPage(1);
                    }}
                    className="rounded-xl border border-[#E5EAF1] bg-white px-3 py-2 text-xs font-semibold text-[#172033] focus:border-[#3478F6] focus:outline-none"
                  >
                    <option value="newest">Most Recent</option>
                    <option value="featured">Featured First</option>
                    <option value="salary_desc">Highest Salary</option>
                    <option value="salary_asc">Lowest Salary</option>
                    <option value="popular">Most Viewed</option>
                  </select>
                </div>
              </div>

              {loading ? (
                <LoadingSpinner label="Searching opportunities..." />
              ) : error ? (
                <ErrorState message={error} onRetry={() => fetchJobs(page)} />
              ) : jobs.length === 0 ? (
                <EmptyState
                  title="No matching jobs found"
                  description="Try adjusting your keywords, expanding the location, or clearing some filters."
                  action={
                    <button onClick={handleReset} className="btn-primary">
                      Reset All Filters
                    </button>
                  }
                />
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {jobs.map((job) => (
                      <JobCard key={job.id} job={job} />
                    ))}
                  </div>
                  <PaginationBar
                    page={pagination.page}
                    totalPages={pagination.totalPages}
                    total={pagination.total}
                    onPageChange={(next) => {
                      setPage(next);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function BrowseJobsPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading jobs..." />}>
      <BrowseJobsContent />
    </Suspense>
  );
}
