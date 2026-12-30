'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  ArrowRight,
  BadgeCheck,
  ShieldCheck,
  Zap,
  BarChart3,
  Users,
  Briefcase,
  Building2,
  Star,
  Code2,
  Cpu,
  Palette,
  Cloud,
  Megaphone,
  TrendingUp,
  Landmark,
  Settings2,
  CheckCircle2,
  UserPlus,
  FileText,
  Send,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { JobCard } from '@/components/JobCard';
import { CompanyLogo } from '@/components/CompanyLogo';
import { apiFetch } from '@/lib/api';
import type { CompanySummary, Job } from '@/types';
import { formatSalary, JOB_CATEGORIES } from '@/lib/utils';

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'Software Engineering': Code2,
  'Data & AI': Cpu,
  'Product & Design': Palette,
  'Cloud & DevOps': Cloud,
  Marketing: Megaphone,
  Sales: TrendingUp,
  Finance: Landmark,
  Operations: Settings2,
};

const TESTIMONIALS = [
  {
    name: 'Elena Rodriguez',
    role: 'Senior Product Engineer',
    company: 'NovaTech Systems',
    quote:
      'CareerHub cut my job search in half. The filters were accurate, salary ranges were transparent, and tracking every interview stage in one clean dashboard kept me confident.',
  },
  {
    name: 'David Park',
    role: 'VP of Engineering',
    company: 'FinPulse Capital',
    quote:
      'Publishing roles and reviewing qualified applicants is effortless. Our hiring team moved from scattered spreadsheets to a single, structured recruitment pipeline in one afternoon.',
  },
  {
    name: 'Amara Okafor',
    role: 'Product Design Lead',
    company: 'Meridian Design Co',
    quote:
      'It feels like a true modern enterprise platform. Clean company profiles, fast resume uploads, and direct communication with hiring managers made all the difference.',
  },
];

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [companies, setCompanies] = useState<CompanySummary[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [loadingJobs, setLoadingJobs] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      try {
        const [jobsRes, companiesRes, catRes] = await Promise.allSettled([
          apiFetch<Job[]>('/jobs?featured=true&limit=6'),
          apiFetch<CompanySummary[]>('/companies?limit=6'),
          apiFetch<{ name: string; count: number }[]>('/jobs/categories'),
        ]);

        if (!active) return;

        if (jobsRes.status === 'fulfilled') {
          let list = jobsRes.value.data;
          if (list.length === 0) {
            const fallback = await apiFetch<Job[]>('/jobs?limit=6').catch(() => null);
            list = fallback?.data ?? [];
          }
          setFeaturedJobs(list);
        }
        if (companiesRes.status === 'fulfilled') {
          setCompanies(companiesRes.value.data);
        }
        if (catRes.status === 'fulfilled') {
          const map: Record<string, number> = {};
          catRes.value.data.forEach((c) => {
            map[c.name] = c.count;
          });
          setCategoryCounts(map);
        }
      } finally {
        if (active) setLoadingJobs(false);
      }
    }

    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (searchLocation.trim()) params.set('location', searchLocation.trim());
    router.push(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const heroSpotlight = featuredJobs[0];

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-[#E5EAF1] bg-gradient-to-b from-white via-[#F7F9FC] to-[#EEF4FF]/60">
          <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-[#3478F6]/10 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-[#172B4D]/5 blur-3xl" />

          <div className="container-page relative grid grid-cols-1 items-center gap-12 py-14 lg:grid-cols-12 lg:py-20">
            <div className="lg:col-span-7 animate-slide-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#3478F6]/20 bg-[#EEF4FF] px-3.5 py-1.5 text-xs font-semibold text-[#3478F6]">
                <Sparkles className="h-3.5 w-3.5" />
                Where Talent Meets Opportunity
              </div>

              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-[#172B4D] sm:text-5xl lg:text-[3.4rem]">
                Find Your Next Opportunity.{' '}
                <span className="text-[#3478F6]">Build Your Future.</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#68758A] sm:text-lg">
                Discover exciting career opportunities, connect with leading companies, and take
                the next step in your professional journey.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleSearch}
                className="mt-8 rounded-2xl border border-[#E5EAF1] bg-white p-2.5 shadow-elevated"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 h-[18px] w-[18px] -translate-y-1/2 text-[#94A3B8]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Job title, skill, or company"
                      className="w-full rounded-xl bg-transparent py-3 pl-10 pr-3 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:bg-[#F7F9FC] focus:outline-none"
                    />
                  </div>
                  <div className="hidden h-7 w-px bg-[#E5EAF1] sm:block" />
                  <div className="relative flex-1">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#94A3B8]" />
                    <input
                      type="text"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      placeholder="City, state, or Remote"
                      className="w-full rounded-xl bg-transparent py-3 pl-10 pr-3 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:bg-[#F7F9FC] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-primary h-12 shrink-0 px-6 text-sm"
                  >
                    Search Jobs
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>

              {/* Trust Indicators */}
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-[#68758A]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Verified Hiring Companies
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#3478F6]" />
                  Secure Resume Handling
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-amber-500" />
                  Real-Time Application Tracking
                </span>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="relative lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-[#E5EAF1] bg-white shadow-elevated">
                <img
                  src="/images/hero-office.jpg"
                  alt="Professionals collaborating inside a modern technology workplace"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10213A]/40 via-transparent to-transparent" />
              </div>

              {/* Floating Featured Opportunity Card */}
              <div className="mt-4 rounded-2xl border border-[#E5EAF1] bg-white p-4 shadow-elevated sm:absolute sm:-bottom-6 sm:-left-8 sm:mt-0 sm:w-80">
                <div className="flex items-center justify-between">
                  <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] uppercase tracking-wider">
                    Featured Opportunity
                  </span>
                  <span className="text-[11px] font-semibold text-[#3478F6]">Actively Hiring</span>
                </div>
                {heroSpotlight ? (
                  <Link href={`/jobs/${heroSpotlight.id}`} className="mt-3 flex items-start gap-3 group">
                    <CompanyLogo
                      name={heroSpotlight.company.name}
                      initials={heroSpotlight.company.logoInitials}
                      brandColor={heroSpotlight.company.brandColor}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-[#172033] group-hover:text-[#3478F6]">
                        {heroSpotlight.title}
                      </p>
                      <p className="truncate text-xs text-[#68758A]">
                        {heroSpotlight.company.name} · {heroSpotlight.location}
                      </p>
                      <p className="mt-1 text-xs font-bold text-emerald-700">
                        {formatSalary(
                          heroSpotlight.salaryMin,
                          heroSpotlight.salaryMax,
                          heroSpotlight.salaryCurrency
                        )}
                      </p>
                    </div>
                  </Link>
                ) : (
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#172B4D] text-xs font-bold text-white">
                      CH
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold text-[#172033]">
                        Explore Curated Roles
                      </p>
                      <p className="text-xs text-[#68758A]">
                        Connect directly with top employers
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED JOBS */}
        <section className="py-16 lg:py-20">
          <div className="container-page">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#3478F6]">
                  Curated Openings
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
                  Featured Jobs
                </h2>
                <p className="mt-2 max-w-xl text-sm text-[#68758A]">
                  Handpicked roles from verified employers actively interviewing across engineering,
                  product, data, and operations.
                </p>
              </div>
              <Link href="/jobs" className="btn-outline shrink-0">
                View All Jobs
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {loadingJobs ? (
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-64 animate-pulse rounded-2xl border border-[#E5EAF1] bg-white p-6"
                  />
                ))}
              </div>
            ) : featuredJobs.length > 0 ? (
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <div className="mt-10 rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
                <Briefcase className="mx-auto h-8 w-8 text-[#94A3B8]" />
                <p className="mt-3 font-display text-base font-bold text-[#172033]">
                  Live job listings will appear here once the database is connected and seeded.
                </p>
                <Link href="/jobs" className="btn-primary mt-4">
                  Explore Jobs Directory
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* POPULAR JOB CATEGORIES */}
        <section className="border-y border-[#E5EAF1] bg-white py-16 lg:py-20">
          <div className="container-page">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-[#3478F6]">
                Browse by Discipline
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
                Popular Job Categories
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-[#68758A]">
                Jump straight into specialized career tracks aligned with your expertise.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {JOB_CATEGORIES.map((category) => {
                const Icon = CATEGORY_ICONS[category] || Briefcase;
                const count = categoryCounts[category];
                return (
                  <Link
                    key={category}
                    href={`/jobs?category=${encodeURIComponent(category)}`}
                    className="group flex items-center gap-4 rounded-2xl border border-[#E5EAF1] bg-[#F7F9FC]/60 p-5 transition-all hover:-translate-y-0.5 hover:border-[#3478F6]/40 hover:bg-white hover:shadow-card-hover"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#3478F6] shadow-sm ring-1 ring-[#E5EAF1] transition-colors group-hover:bg-[#3478F6] group-hover:text-white group-hover:ring-[#3478F6]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[#172033]">
                        {category}
                      </p>
                      <p className="mt-0.5 text-xs text-[#68758A]">
                        {typeof count === 'number' ? `${count} open role${count === 1 ? '' : 's'}` : 'Explore openings'}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* TOP HIRING COMPANIES */}
        <section className="py-16 lg:py-20">
          <div className="container-page">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#3478F6]">
                  Leading Employers
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
                  Top Hiring Companies
                </h2>
              </div>
              <Link href="/companies" className="btn-outline shrink-0">
                Browse Companies
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {companies.length > 0 ? (
              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {companies.map((company) => (
                  <Link
                    key={company.id}
                    href={`/companies/${company.slug || company.id}`}
                    className="card-hover flex flex-col p-6"
                  >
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
                    <h3 className="mt-4 font-display text-lg font-bold text-[#172033]">
                      {company.name}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-[#3478F6]">
                      {company.industry}
                    </p>
                    <p className="mt-2.5 line-clamp-2 text-sm text-[#68758A]">
                      {company.description}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-[#E5EAF1] pt-4 text-xs font-medium text-[#68758A]">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {company.location}
                      </span>
                      <span className="font-semibold text-[#172B4D]">
                        {company.activeJobCount ?? 0} open jobs
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-10 rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
                <Building2 className="mx-auto h-8 w-8 text-[#94A3B8]" />
                <p className="mt-3 text-sm text-[#68758A]">
                  Verified employer profiles appear here automatically once PostgreSQL is seeded.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* WHY CHOOSE CAREERHUB */}
        <section className="border-y border-[#E5EAF1] bg-white py-16 lg:py-20">
          <div className="container-page grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="overflow-hidden rounded-3xl border border-[#E5EAF1] shadow-card">
              <img
                src="/images/culture-team.jpg"
                alt="Technology professionals reviewing software together in a bright office"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#3478F6]">
                Enterprise Recruitment Platform
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
                Why Choose CareerHub?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#68758A]">
                Engineered for clarity, speed, and trust across every stage of hiring—from profile
                discovery to final offer acceptance.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {[
                  {
                    icon: ShieldCheck,
                    title: 'Verified Employers',
                    desc: 'Admin-moderated listings keep your search focused on genuine opportunities.',
                  },
                  {
                    icon: Zap,
                    title: 'One-Click Applications',
                    desc: 'Reuse uploaded resumes and apply directly with duplicate protection.',
                  },
                  {
                    icon: BarChart3,
                    title: 'Hiring Analytics',
                    desc: 'Recruiters track job views, pipelines, and conversion rates in real time.',
                  },
                  {
                    icon: Users,
                    title: 'Role-Based Security',
                    desc: 'Dedicated protected workspaces for candidates, recruiters, and admins.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#E5EAF1] bg-[#F7F9FC] p-4"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#3478F6]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-3 font-display text-sm font-bold text-[#172033]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#68758A]">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* CAREER STATISTICS */}
        <section className="bg-[#172B4D] py-14 text-white">
          <div className="container-page grid grid-cols-2 gap-8 lg:grid-cols-4">
            {[
              { value: '12,500+', label: 'Active Job Seekers' },
              { value: '480+', label: 'Hiring Companies' },
              { value: '94%', label: 'Interview Response Rate' },
              { value: '18 Days', label: 'Average Time to Hire' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-xs font-medium uppercase tracking-wider text-blue-200 sm:text-sm sm:normal-case sm:tracking-normal">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="py-16 lg:py-20">
          <div className="container-page">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-[#3478F6]">
                Simple Workflow
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
                How It Works
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  icon: UserPlus,
                  title: 'Create Your Profile',
                  desc: 'Sign up as a candidate or recruiter in seconds and complete your professional profile.',
                },
                {
                  step: '02',
                  icon: FileText,
                  title: 'Upload Resume & Match',
                  desc: 'Attach your latest PDF or DOCX resume and discover roles tailored to your skills.',
                },
                {
                  step: '03',
                  icon: Send,
                  title: 'Apply & Track Progress',
                  desc: 'Submit applications instantly and monitor every status update through to offer.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.step} className="card relative p-7">
                    <span className="font-display text-4xl font-extrabold text-[#EEF4FF]">
                      {item.step}
                    </span>
                    <div className="mt-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172B4D] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#172033]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#68758A]">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="border-t border-[#E5EAF1] bg-white py-16 lg:py-20">
          <div className="container-page">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-[#3478F6]">
                Success Stories
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
                Trusted by Professionals & Hiring Teams
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((t) => (
                <div key={t.name} className="card flex flex-col p-6">
                  <div className="flex gap-1 text-amber-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-[#172033]">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-5 border-t border-[#E5EAF1] pt-4">
                    <p className="font-display text-sm font-bold text-[#172033]">{t.name}</p>
                    <p className="text-xs text-[#68758A]">
                      {t.role} · {t.company}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CALL TO ACTION */}
        <section className="py-16">
          <div className="container-page">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#172B4D] via-[#10213A] to-[#1D4ED8] px-6 py-14 text-center text-white shadow-elevated sm:px-12">
              <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Ready to Accelerate Your Career or Build Your Dream Team?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm text-blue-100 sm:text-base">
                Create your free CareerHub account today and unlock verified roles, structured
                recruiting pipelines, and real-time analytics.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/register?role=CANDIDATE" className="btn-primary bg-[#3478F6] px-7 py-3">
                  Join as Candidate
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/register?role=RECRUITER"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
                >
                  Hire Talent as Recruiter
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
