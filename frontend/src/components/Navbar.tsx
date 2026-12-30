'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, LayoutDashboard, LogOut, ChevronDown } from 'lucide-react';
import { CareerHubLogo } from './CareerHubLogo';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { cn, getDashboardPath } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/jobs', label: 'Browse Jobs' },
  { href: '/companies', label: 'Companies' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loading } = useAuth();
  const toast = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    toast.success('Signed out successfully.');
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5EAF1]/80 bg-white/95 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <CareerHubLogo />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-[#EEF4FF] text-[#3478F6]'
                    : 'text-[#68758A] hover:bg-[#F7F9FC] hover:text-[#172033]'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {!loading && user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2.5 rounded-xl border border-[#E5EAF1] bg-white px-3 py-1.5 text-sm font-medium text-[#172033] transition-colors hover:border-[#CBD5E1] hover:bg-[#F7F9FC]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#172B4D] text-xs font-bold text-white">
                  {user.fullName
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </span>
                <span className="max-w-[130px] truncate">{user.fullName}</span>
                <ChevronDown className="h-4 w-4 text-[#68758A]" />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-[#E5EAF1] bg-white p-2 shadow-elevated animate-fade-in">
                    <div className="border-b border-[#E5EAF1] px-3 py-2">
                      <p className="truncate text-sm font-semibold text-[#172033]">
                        {user.fullName}
                      </p>
                      <p className="truncate text-xs text-[#68758A]">{user.email}</p>
                      <span className="mt-1.5 inline-block rounded-full bg-[#EEF4FF] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#3478F6]">
                        {user.role}
                      </span>
                    </div>
                    <Link
                      href={getDashboardPath(user.role)}
                      onClick={() => setMenuOpen(false)}
                      className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#172033] hover:bg-[#F7F9FC]"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#3478F6]" />
                      Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-[#172B4D] transition-colors hover:bg-[#F7F9FC]"
              >
                Login
              </Link>
              <Link href="/register" className="btn-primary px-4 py-2">
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5EAF1] text-[#172033] md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E5EAF1] bg-white px-4 pb-5 pt-3 md:hidden animate-fade-in">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'rounded-xl px-4 py-2.5 text-sm font-medium',
                    active
                      ? 'bg-[#EEF4FF] text-[#3478F6]'
                      : 'text-[#68758A] hover:bg-[#F7F9FC] hover:text-[#172033]'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-[#E5EAF1] pt-4">
            {user ? (
              <>
                <Link
                  href={getDashboardPath(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="btn-navy w-full"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Go to Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="btn-outline w-full text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-outline w-full"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
