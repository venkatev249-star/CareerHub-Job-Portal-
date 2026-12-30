import { cn } from '@/lib/utils';

interface CompanyLogoProps {
  name: string;
  initials?: string | null;
  logoUrl?: string | null;
  brandColor?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZES = {
  sm: 'h-9 w-9 text-xs rounded-lg',
  md: 'h-12 w-12 text-sm rounded-xl',
  lg: 'h-14 w-14 text-base rounded-2xl',
  xl: 'h-16 w-16 text-lg rounded-2xl',
};

export function CompanyLogo({
  name,
  initials,
  logoUrl,
  brandColor,
  size = 'md',
  className,
}: CompanyLogoProps) {
  const computedInitials =
    initials ||
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') ||
    'CH';

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        className={cn(
          'shrink-0 border border-[#E5EAF1] bg-white object-cover',
          SIZES[size],
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center font-display font-bold tracking-tight text-white shadow-sm',
        SIZES[size],
        className
      )}
      style={{ backgroundColor: brandColor || '#172B4D' }}
      aria-label={`${name} logo`}
    >
      {computedInitials}
    </div>
  );
}
