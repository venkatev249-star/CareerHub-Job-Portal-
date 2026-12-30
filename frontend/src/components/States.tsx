'use client';

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-[#68758A]">
      <Loader2 className="h-7 w-7 animate-spin text-[#3478F6]" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Inbox,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF4FF] text-[#3478F6]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-[#172033]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#68758A]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/60 px-6 py-12 text-center">
      <AlertCircle className="h-8 w-8 text-rose-600" />
      <h3 className="mt-3 font-display text-base font-bold text-rose-900">
        Something went wrong
      </h3>
      <p className="mt-1 max-w-md text-sm text-rose-700">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-outline mt-4 border-rose-200 bg-white text-rose-700 hover:bg-rose-50">
          Try Again
        </button>
      )}
    </div>
  );
}

export function PaginationBar({
  page,
  totalPages,
  total,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total?: number;
  onPageChange: (nextPage: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).slice(
    Math.max(0, page - 3),
    Math.min(totalPages, page + 2)
  );

  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-xs font-medium text-[#68758A]">
        Page <span className="font-semibold text-[#172033]">{page}</span> of{' '}
        <span className="font-semibold text-[#172033]">{totalPages}</span>
        {typeof total === 'number' && ` · ${total} total results`}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E5EAF1] bg-white px-3 text-xs font-semibold text-[#172033] transition-colors hover:bg-[#F7F9FC] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </button>
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={cn(
              'h-9 w-9 rounded-xl text-xs font-semibold transition-colors',
              p === page
                ? 'bg-[#172B4D] text-white shadow-sm'
                : 'border border-[#E5EAF1] bg-white text-[#68758A] hover:bg-[#F7F9FC] hover:text-[#172033]'
            )}
          >
            {p}
          </button>
        ))}
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E5EAF1] bg-white px-3 text-xs font-semibold text-[#172033] transition-colors hover:bg-[#F7F9FC] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#10213A]/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        className={cn(
          'relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-[#E5EAF1] bg-white p-6 shadow-elevated animate-slide-up',
          maxWidth
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5EAF1] pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#172033]">{title}</h2>
            {description && <p className="mt-1 text-sm text-[#68758A]">{description}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#68758A] hover:bg-[#F7F9FC] hover:text-[#172033]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
