'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  FileText,
  Globe,
  MapPin,
  Send,
  Users,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CompanyLogo } from '@/components/CompanyLogo';
import { JobCard } from '@/components/JobCard';
import { ApplicationStatusBadge } from '@/components/StatusBadge';
import { ErrorState, LoadingSpinner, Modal } from '@/components/States';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import type { Job, Resume } from '@/types';
import {
  cn,
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  formatDate,
  formatRelativeDate,
  formatSalary,
  WORK_MODE_LABELS,
} from '@/lib/utils';

export default function JobDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const [applyOpen, setApplyOpen] = useState(false);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [expectedSalary, setExpectedSalary] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadJob = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<Job>(`/jobs/${id}`);
      setJob(res.data);
      setSaved(Boolean(res.data.isSaved));
      if (!expectedSalary && res.data.salaryMin) {
        setExpectedSalary(String(Math.round((res.data.salaryMin + res.data.salaryMax) / 2)));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load job details.');
    } finally {
      setLoading(false);
    }
  }, [id, expectedSalary]);

  useEffect(() => {
    loadJob();
  }, [id]);

  const openApplyModal = async () => {
    if (!user) {
      toast.info('Please sign in as a candidate to apply.');
      router.push(`/login?next=${encodeURIComponent(`/jobs/${id}`)}`);
      return;
    }
    if (user.role !== 'CANDIDATE') {
      toast.error('Only candidate accounts can submit job applications.');
      return;
    }
    setApplyOpen(true);
    try {
      const res = await apiFetch<Resume[]>('/candidates/resumes');
      setResumes(res.data);
      const primary = res.data.find((r) => r.isPrimary) || res.data[0];
      if (primary) setSelectedResumeId(primary.id);
    } catch {
      setResumes([]);
    }
  };

  const handleToggleSave = async () => {
    if (!job) return;
    if (!user) {
      toast.info('Please sign in to save jobs.');
      router.push(`/login?next=${encodeURIComponent(`/jobs/${id}`)}`);
      return;
    }
    setSaving(true);
    try {
      if (saved) {
        await apiFetch(`/saved-jobs/${job.id}`, { method: 'DELETE' });
        setSaved(false);
        toast.info('Removed from saved jobs.');
      } else {
        await apiFetch('/saved-jobs', {
          method: 'POST',
          body: JSON.stringify({ jobId: job.id }),
        });
        setSaved(true);
        toast.success('Job saved!');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update bookmark.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;
    setSubmitting(true);
    try {
      await apiFetch('/applications', {
        method: 'POST',
        body: JSON.stringify({
          jobId: job.id,
          resumeId: selectedResumeId || null,
          coverLetter: coverLetter.trim() || null,
          expectedSalary: expectedSalary ? Number(expectedSalary) : null,
        }),
      });
      toast.success('Application submitted! Track its progress in your dashboard.');
      setApplyOpen(false);
      setJob((prev) =>
        prev ? { ...prev, hasApplied: true, applicationStatus: 'PENDING' } : prev
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <Navbar />

      <main className="container-page flex-1 py-8 sm:py-10">
        <Link
          href="/jobs"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#68758A] hover:text-[#172B4D]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Browse Jobs
        </Link>

        {loading ? (
          <LoadingSpinner label="Loading job details..." />
        ) : error || !job ? (
          <ErrorState message={error || 'Job not found.'} onRetry={loadJob} />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Main Details */}
            <div className="space-y-6 lg:col-span-8">
              <div className="card p-6 sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <CompanyLogo
                      name={job.company.name}
                      initials={job.company.logoInitials}
                      logoUrl={job.company.logoUrl}
                      brandColor={job.company.brandColor}
                      size="xl"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/companies/${job.company.slug || job.company.id}`}
                          className="text-sm font-semibold text-[#3478F6] hover:underline"
                        >
                          {job.company.name}
                        </Link>
                        {job.company.verified && (
                          <span className="badge bg-[#EEF4FF] text-[#3478F6] text-[11px]">
                            <BadgeCheck className="h-3.5 w-3.5" />
                            Verified
                          </span>
                        )}
                      </div>
                      <h1 className="mt-1 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
                        {job.title}
                      </h1>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#68758A]">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-[#94A3B8]" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                          <DollarSign className="h-4 w-4" />
                          {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-[#94A3B8]" />
                          Posted {formatRelativeDate(job.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="badge bg-[#EEF4FF] text-[#3478F6]">
                    {EMPLOYMENT_TYPE_LABELS[job.employmentType]}
                  </span>
                  <span className="badge border border-[#E5EAF1] bg-[#F7F9FC] text-[#172B4D]">
                    {WORK_MODE_LABELS[job.workMode]}
                  </span>
                  <span className="badge border border-[#E5EAF1] bg-[#F7F9FC] text-[#68758A]">
                    {EXPERIENCE_LEVEL_LABELS[job.experienceLevel]}
                  </span>
                  <span className="badge border border-[#E5EAF1] bg-[#F7F9FC] text-[#68758A]">
                    <Briefcase className="h-3 w-3" />
                    {job.category}
                  </span>
                </div>

                {/* Action buttons (mobile visible too) */}
                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E5EAF1] pt-6">
                  {job.hasApplied ? (
                    <div className="inline-flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      <span className="text-sm font-semibold text-emerald-800">
                        Already Applied
                      </span>
                      {job.applicationStatus && (
                        <ApplicationStatusBadge status={job.applicationStatus} />
                      )}
                    </div>
                  ) : (
                    <button onClick={openApplyModal} className="btn-primary px-7 py-3">
                      <Send className="h-4 w-4" />
                      Apply Now
                    </button>
                  )}

                  <button
                    onClick={handleToggleSave}
                    disabled={saving}
                    className={cn(
                      'btn-outline py-3',
                      saved && 'border-[#3478F6]/40 bg-[#EEF4FF] text-[#3478F6]'
                    )}
                  >
                    <Bookmark className={cn('h-4 w-4', saved && 'fill-current')} />
                    {saved ? 'Saved' : 'Save Job'}
                  </button>
                </div>
              </div>

              {/* Description Sections */}
              <div className="card space-y-8 p-6 sm:p-8">
                <section>
                  <h2 className="font-display text-lg font-bold text-[#172B4D]">
                    Job Description
                  </h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#68758A]">
                    {job.description}
                  </p>
                </section>

                {job.responsibilities?.length > 0 && (
                  <section>
                    <h2 className="font-display text-lg font-bold text-[#172B4D]">
                      Key Responsibilities
                    </h2>
                    <ul className="mt-3 space-y-2.5">
                      {job.responsibilities.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-[#68758A]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3478F6]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {job.requiredSkills?.length > 0 && (
                  <section>
                    <h2 className="font-display text-lg font-bold text-[#172B4D]">
                      Required Skills
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {job.requiredSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] px-3.5 py-1.5 text-xs font-semibold text-[#172B4D]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {job.qualifications?.length > 0 && (
                  <section>
                    <h2 className="font-display text-lg font-bold text-[#172B4D]">
                      Qualifications
                    </h2>
                    <ul className="mt-3 space-y-2.5">
                      {job.qualifications.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-[#68758A]">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#172B4D]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {job.benefits?.length > 0 && (
                  <section>
                    <h2 className="font-display text-lg font-bold text-[#172B4D]">
                      Benefits & Perks
                    </h2>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {job.benefits.map((b, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 text-sm text-[#172033]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>

            {/* Right Sidebar */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="card p-6">
                <h3 className="font-display text-base font-bold text-[#172B4D]">
                  Job Overview
                </h3>
                <dl className="mt-4 space-y-3.5 text-sm">
                  <div className="flex items-center justify-between gap-2 border-b border-[#E5EAF1] pb-2.5">
                    <dt className="text-[#68758A]">Salary Range</dt>
                    <dd className="font-semibold text-[#172033]">
                      {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#E5EAF1] pb-2.5">
                    <dt className="text-[#68758A]">Employment Type</dt>
                    <dd className="font-semibold text-[#172033]">
                      {EMPLOYMENT_TYPE_LABELS[job.employmentType]}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#E5EAF1] pb-2.5">
                    <dt className="text-[#68758A]">Work Mode</dt>
                    <dd className="font-semibold text-[#172033]">
                      {WORK_MODE_LABELS[job.workMode]}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#E5EAF1] pb-2.5">
                    <dt className="text-[#68758A]">Experience</dt>
                    <dd className="font-semibold text-[#172033]">
                      {EXPERIENCE_LEVEL_LABELS[job.experienceLevel]}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#E5EAF1] pb-2.5">
                    <dt className="flex items-center gap-1.5 text-[#68758A]">
                      <Users className="h-3.5 w-3.5" />
                      Applicants
                    </dt>
                    <dd className="font-semibold text-[#172033]">
                      {job.applicantCount ?? 0}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#E5EAF1] pb-2.5">
                    <dt className="flex items-center gap-1.5 text-[#68758A]">
                      <Eye className="h-3.5 w-3.5" />
                      Views
                    </dt>
                    <dd className="font-semibold text-[#172033]">{job.viewsCount}</dd>
                  </div>
                  {job.applicationDeadline && (
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#68758A]">Deadline</dt>
                      <dd className="font-semibold text-[#172033]">
                        {formatDate(job.applicationDeadline)}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Company Card */}
              <div className="card p-6">
                <div className="flex items-center gap-3">
                  <CompanyLogo
                    name={job.company.name}
                    initials={job.company.logoInitials}
                    logoUrl={job.company.logoUrl}
                    brandColor={job.company.brandColor}
                    size="md"
                  />
                  <div>
                    <h3 className="font-display text-base font-bold text-[#172B4D]">
                      {job.company.name}
                    </h3>
                    <p className="text-xs font-medium text-[#3478F6]">{job.company.industry}</p>
                  </div>
                </div>
                {job.company.description && (
                  <p className="mt-3 line-clamp-4 text-xs leading-relaxed text-[#68758A]">
                    {job.company.description}
                  </p>
                )}
                <div className="mt-4 space-y-2 text-xs text-[#68758A]">
                  <p className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-[#94A3B8]" />
                    {job.company.employeeCount || 'Growing'} employees
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" />
                    {job.company.location}
                  </p>
                  {job.company.website && (
                    <a
                      href={job.company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-[#3478F6] hover:underline"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      Visit company website
                    </a>
                  )}
                </div>
                <Link
                  href={`/companies/${job.company.slug || job.company.id}`}
                  className="btn-outline mt-5 w-full"
                >
                  View Company Profile
                </Link>
              </div>
            </aside>
          </div>
        )}

        {/* Related Jobs */}
        {job?.relatedJobs && job.relatedJobs.length > 0 && (
          <section className="mt-14">
            <h2 className="font-display text-xl font-bold text-[#172B4D]">
              Similar Opportunities
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
              {job.relatedJobs.map((rj) => (
                <JobCard key={rj.id} job={rj} compact />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Apply Modal */}
      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title={`Apply for ${job?.title || 'this role'}`}
        description={`Submitting directly to ${job?.company.name || 'the employer'}`}
      >
        <form onSubmit={handleSubmitApplication} className="space-y-4">
          <div>
            <label className="label-text">Select Resume</label>
            {resumes.length > 0 ? (
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="input-field"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.fileName} {r.isPrimary ? '(Primary)' : ''}
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <span className="flex items-center gap-2">
                  <FileText className="h-4 w-4 shrink-0" />
                  No resume uploaded yet. You can still apply or upload one first.
                </span>
                <Link
                  href="/dashboard/candidate/resume"
                  className="shrink-0 font-semibold underline"
                >
                  Upload
                </Link>
              </div>
            )}
          </div>

          <div>
            <label className="label-text">Expected Annual Salary (USD)</label>
            <input
              type="number"
              min={0}
              value={expectedSalary}
              onChange={(e) => setExpectedSalary(e.target.value)}
              placeholder="e.g. 145000"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Cover Letter</label>
            <textarea
              rows={5}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Share why you're a strong match for this role..."
              className="input-field resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setApplyOpen(false)}
              className="btn-outline"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>

      <Footer />
    </div>
  );
}
