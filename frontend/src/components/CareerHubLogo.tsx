'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';

interface LogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export function CareerHubLogo({ variant = 'dark', className }: LogoProps) {
  const isLight = variant === 'light';
  return (
    <Link href="/" className={cn('inline-flex items-center gap-2.5 group', className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#3478F6] to-[#172B4D] shadow-sm transition-transform duration-200 group-hover:scale-105">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M8 7V5.5C8 4.67157 8.67157 4 9.5 4H14.5C15.3284 4 16 4.67157 16 5.5V7"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x="3" y="7" width="18" height="13" rx="3" stroke="white" strokeWidth="2" />
          <path
            d="M3 12.5C6.5 14.2 17.5 14.2 21 12.5"
            stroke="#BFDBFE"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="13.5" r="1.5" fill="white" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-lg font-extrabold tracking-tight',
            isLight ? 'text-white' : 'text-[#172B4D]'
          )}
        >
          Career<span className="text-[#3478F6]">Hub</span>
        </span>
      </span>
    </Link>
  );
}
