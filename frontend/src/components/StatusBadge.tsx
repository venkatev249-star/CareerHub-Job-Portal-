import type { ApplicationStatus, JobStatus } from '@/types';
import {
  APPLICATION_STATUS_STYLES,
  cn,
  JOB_STATUS_STYLES,
} from '@/lib/utils';

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const style = APPLICATION_STATUS_STYLES[status] ?? APPLICATION_STATUS_STYLES.PENDING;
  return (
    <span className={cn('badge', style.className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', style.dot)} />
      {style.label}
    </span>
  );
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const style = JOB_STATUS_STYLES[status] ?? JOB_STATUS_STYLES.ACTIVE;
  return <span className={cn('badge', style.className)}>{style.label}</span>;
}

const TRACKING_STEPS: { key: ApplicationStatus; label: string }[] = [
  { key: 'PENDING', label: 'Pending' },
  { key: 'REVIEWED', label: 'Reviewed' },
  { key: 'SHORTLISTED', label: 'Shortlisted' },
  { key: 'INTERVIEW', label: 'Interview' },
  { key: 'HIRED', label: 'Hired' },
];

export function ApplicationProgressTracker({ status }: { status: ApplicationStatus }) {
  if (status === 'REJECTED') {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
        Application was not selected to move forward for this role.
      </div>
    );
  }

  const currentStep = APPLICATION_STATUS_STYLES[status]?.step ?? 1;

  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-1">
      {TRACKING_STEPS.map((step, idx) => {
        const stepNum = idx + 1;
        const done = stepNum < currentStep;
        const active = stepNum === currentStep;
        return (
          <div key={step.key} className="flex flex-1 min-w-[78px] items-center">
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-colors',
                  done
                    ? 'bg-[#3478F6] text-white'
                    : active
                    ? 'bg-[#172B4D] text-white ring-4 ring-[#3478F6]/20'
                    : 'bg-[#E5EAF1] text-[#68758A]'
                )}
              >
                {stepNum}
              </div>
              <span
                className={cn(
                  'whitespace-nowrap text-[10px] font-semibold',
                  active || done ? 'text-[#172B4D]' : 'text-[#94A3B8]'
                )}
              >
                {step.label}
              </span>
            </div>
            {idx < TRACKING_STEPS.length - 1 && (
              <div
                className={cn(
                  'mx-1 -mt-4 h-0.5 flex-1 rounded-full',
                  done ? 'bg-[#3478F6]' : 'bg-[#E5EAF1]'
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
