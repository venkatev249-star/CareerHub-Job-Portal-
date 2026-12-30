'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { CareerHubLogo } from '@/components/CareerHubLogo';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { getDashboardPath } from '@/lib/utils';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.fullName}!`);
      const next = searchParams.get('next');
      if (next && next.startsWith('/')) {
        router.push(next);
      } else {
        router.push(getDashboardPath(user.role));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F7F9FC] lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#10213A] p-12 text-white lg:col-span-5 lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#3478F6]/20 blur-3xl" />
        <div className="relative z-10">
          <CareerHubLogo variant="light" />
        </div>
        <div className="relative z-10 space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secure Role-Based Access
          </span>
          <h2 className="font-display text-3xl font-extrabold leading-tight">
            Where Talent Meets Opportunity.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Sign in to access your personalized CareerHub workspace—whether you are applying to
            your next dream role, managing hiring pipelines, or overseeing platform operations.
          </p>
        </div>
        <div className="relative z-10 overflow-hidden rounded-2xl border border-white/10">
          <img
            src="/images/hero-office.jpg"
            alt="Modern workplace team"
            className="aspect-[16/10] w-full object-cover opacity-85"
          />
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-10 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <CareerHubLogo />
          </div>

          <div className="card p-7 sm:p-9">
            <h1 className="font-display text-2xl font-extrabold text-[#172B4D]">
              Sign in to CareerHub
            </h1>
            <p className="mt-1.5 text-sm text-[#68758A]">
              Enter your credentials to access your dashboard.
            </p>

            {error && (
              <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className="label-text">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="password" className="label-text">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPwd ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#172033]"
                    aria-label="Toggle password visibility"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary mt-2 w-full py-3">
                {loading ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#68758A]">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="font-semibold text-[#3478F6] hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
