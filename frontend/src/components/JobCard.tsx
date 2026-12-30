'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bookmark,
  MapPin,
  Briefcase,
  Clock,
  DollarSign,
  BadgeCheck,
  ArrowUpRight,
} from 'lucide-react';
import type { Job } from '@/types';
import { CompanyLogo } from './CompanyLogo';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import {
  cn,
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  formatRelativeDate,
  formatSalary,
  WORK_MODE_LABELS,
} from '@/lib/utils';

interface JobCardProps {
  job: Job;
  onSavedChange?: (jobId: string, isSaved: boolean) => void;
  compact?: boolean;
}

export function JobCard({ job, onSavedChange, compact = false }: JobCardProps) {
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [saved, setSaved] = useState(Boolean(job.isSaved));
  const [saving, setSaving] = useState(false);

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.info('Please sign in to save jobs.');
      router.push('/login');
      return;
    }

    setSaving(true);
    try {
      if (saved) {
        await apiFetch(`/saved-jobs/${job.id}`, { method: 'DELETE' });
        setSaved(false);
        onSavedChange?.(job.id, false);
        toast.info('Removed from saved jobs.');
      } else {
        await apiFetch('/saved-jobs', {
          method: 'POST',
          body: JSON.stringify({ jobId: job.id }),
        });
        setSaved(true);
        onSavedChange?.(job.id, true);
        toast.success('Job saved to your bookmarks.');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update saved job.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="card-hover flex h-full flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <CompanyLogo
            name={job.company.name}
            initials={job.company.logoInitials}
            logoUrl={job.company.logoUrl}
            brandColor={job.company.brandColor}
            size="md"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Link
                href={`/companies/${job.company.slug || job.company.id}`}
                className="truncate text-xs font-semibold text-[#68758A] hover:text-[#3478F6]"
              >
                {job.company.name}
              </Link>
              {job.company.verified && (
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#3478F6]" />
              )}
            </div>
            <Link
              href={`/jobs/${job.id}`}
              className="mt-0.5 block font-display text-base font-bold leading-snug text-[#172033] transition-colors hover:text-[#3478F6] sm:text-lg"
            >
              {job.title}
            </Link>
          </div>
        </div>

        <button
          onClick={handleToggleSave}
          disabled={saving}
          aria-label={saved ? 'Unsave job' : 'Save job'}
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors',
            saved
              ? 'border-[#3478F6]/30 bg-[#EEF4FF] text-[#3478F6]'
              : 'border-[#E5EAF1] bg-white text-[#68758A] hover:border-[#3478F6]/40 hover:text-[#3478F6]'
          )}
        >
          <Bookmark className={cn('h-4 w-4', saved && 'fill-current')} />
        </button>
      </div>

      {/* Tags */}
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="badge bg-[#EEF4FF] text-[#3478F6]">
          {EMPLOYMENT_TYPE_LABELS[job.employmentType]}
        </span>
        <span className="badge bg-[#F7F9FC] text-[#172B4D] border border-[#E5EAF1]">
          {WORK_MODE_LABELS[job.workMode]}
        </span>
        <span className="badge bg-[#F7F9FC] text-[#68758A] border border-[#E5EAF1]">
          {EXPERIENCE_LEVEL_LABELS[job.experienceLevel]}
        </span>
        {job.isFeatured && (
          <span className="badge bg-amber-50 text-amber-700 border border-amber-200">
            Featured
          </span>
        )}
      </div>

      {!compact && (
        <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-[#68758A]">
          {job.description}
        </p>
      )}

      {/* Meta Grid */}
      <div className="mt-4 grid grid-cols-1 gap-2 text-xs text-[#68758A] sm:grid-cols-2">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
          <span className="truncate">{job.location}</span>
        </div>
        <div className="flex items-center gap-1.5 font-semibold text-[#172B4D]">
          <DollarSign className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span>{formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
          <span className="truncate">{job.category}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
          <span>Posted {formatRelativeDate(job.createdAt)}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#E5EAF1] pt-4 mt-5">
        {job.hasApplied ? (
          <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">
            Applied
          </span>
        ) : (
          <span className="text-xs font-medium text-[#68758A]">
            {job.applicantCount ?? job._count?.applications ?? 0} applicants
          </span>
        )}
        <Link
          href={`/jobs/${job.id}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#3478F6] transition-colors hover:text-[#2463DC]"
        >
          View Details
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
