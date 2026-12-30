'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, BadgeCheck, Calendar, Globe, MapPin, Users } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CompanyLogo } from '@/components/CompanyLogo';
import { JobCard } from '@/components/JobCard';
import { EmptyState, ErrorState, LoadingSpinner } from '@/components/States';
import { apiFetch } from '@/lib/api';
import type { CompanySummary, Job } from '@/types';

interface CompanyDetail extends CompanySummary {
  jobs: Job[];
}

export default function CompanyProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const [company, setCompany] = useState<CompanyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<CompanyDetail>(`/companies/${slug}`);
      setCompany(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load company profile.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <Navbar />

      <main className="container-page flex-1 py-8 sm:py-10">
        <Link
          href="/companies"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#68758A] hover:text-[#172B4D]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Companies
        </Link>

        {loading ? (
          <LoadingSpinner label="Loading company profile..." />
        ) : error || !company ? (
          <ErrorState message={error || 'Company not found.'} onRetry={load} />
        ) : (
          <div className="space-y-8">
            <div className="card overflow-hidden">
              <div className="h-28 bg-gradient-to-r from-[#10213A] via-[#172B4D] to-[#3478F6]" />
              <div className="p-6 sm:p-8">
                <div className="-mt-16 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex items-end gap-4">
                    <div className="rounded-2xl bg-white p-1.5 shadow-card">
                      <CompanyLogo
                        name={company.name}
                        initials={company.logoInitials}
                        logoUrl={company.logoUrl}
                        brandColor={company.brandColor}
                        size="xl"
                      />
                    </div>
                    <div className="pb-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
                          {company.name}
                        </h1>
                        {company.verified && (
                          <span className="badge bg-[#EEF4FF] text-[#3478F6]">
                            <BadgeCheck className="h-3.5 w-3.5" />
                            Verified Employer
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-[#3478F6]">{company.industry}</p>
                    </div>
                  </div>
                  {company.website && (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline shrink-0"
                    >
                      <Globe className="h-4 w-4 text-[#3478F6]" />
                      Visit Website
                    </a>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap gap-5 text-sm text-[#68758A]">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#94A3B8]" />
                    {company.location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-[#94A3B8]" />
                    {company.employeeCount || '50-200'} employees
                  </span>
                  {company.foundedYear && (
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-[#94A3B8]" />
                      Founded {company.foundedYear}
                    </span>
                  )}
                </div>

                <div className="mt-6 border-t border-[#E5EAF1] pt-6">
                  <h2 className="font-display text-lg font-bold text-[#172B4D]">
                    About {company.name}
                  </h2>
                  <p className="mt-2.5 max-w-4xl whitespace-pre-line text-sm leading-relaxed text-[#68758A]">
                    {company.description}
                  </p>
                </div>
              </div>
            </div>

            <section>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#172B4D]">
                  Open Positions ({company.jobs.length})
                </h2>
              </div>

              {company.jobs.length === 0 ? (
                <EmptyState
                  title="No open roles right now"
                  description="Check back soon or browse similar opportunities from other hiring companies."
                  action={
                    <Link href="/jobs" className="btn-primary">
                      Browse All Jobs
                    </Link>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {company.jobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={{
                        ...job,
                        company: {
                          ...job.company,
                          industry: company.industry,
                          location: job.location,
                        },
                      }}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
