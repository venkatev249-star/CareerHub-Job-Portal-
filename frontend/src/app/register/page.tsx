'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Briefcase, Eye, EyeOff, User } from 'lucide-react';
import { CareerHubLogo } from '@/components/CareerHubLogo';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { cn, getDashboardPath } from '@/lib/utils';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register } = useAuth();
  const toast = useToast();

  const initialRole =
    searchParams.get('role') === 'RECRUITER' ? 'RECRUITER' : 'CANDIDATE';

  const [role, setRole] = useState<'CANDIDATE' | 'RECRUITER'>(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyIndustry, setCompanyIndustry] = useState('Technology');
  const [companyLocation, setCompanyLocation] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const user = await register({
        fullName,
        email,
        password,
        role,
        phone: phone || undefined,
        companyName: role === 'RECRUITER' ? companyName : undefined,
        companyIndustry: role === 'RECRUITER' ? companyIndustry : undefined,
        companyLocation: role === 'RECRUITER' ? companyLocation : undefined,
      });
      toast.success('Account created! Welcome to CareerHub.');
      router.push(getDashboardPath(user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F7F9FC] lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#10213A] p-12 text-white lg:col-span-5 lg:flex">
        <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-[#3478F6]/20 blur-3xl" />
        <div className="relative z-10">
          <CareerHubLogo variant="light" />
        </div>
        <div className="relative z-10 space-y-5">
          <h2 className="font-display text-3xl font-extrabold leading-tight">
            Launch Your Career or Hire Exceptional Talent.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Create your free account in under a minute. Candidates get instant job alerts, resume
            management, and tracking; recruiters get complete vacancy and applicant management.
          </p>
        </div>
        <div className="relative z-10 overflow-hidden rounded-2xl border border-white/10">
          <img
            src="/images/culture-team.jpg"
            alt="Collaborative tech professionals"
            className="aspect-[16/10] w-full object-cover opacity-85"
          />
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-10 lg:col-span-7">
        <div className="w-full max-w-lg">
          <div className="mb-8 lg:hidden">
            <CareerHubLogo />
          </div>

          <div className="card p-7 sm:p-9">
            <h1 className="font-display text-2xl font-extrabold text-[#172B4D]">
              Create your CareerHub account
            </h1>
            <p className="mt-1.5 text-sm text-[#68758A]">
              Choose your account type to get started.
            </p>

            {/* Role Toggle */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('CANDIDATE')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition-all',
                  role === 'CANDIDATE'
                    ? 'border-[#3478F6] bg-[#EEF4FF] text-[#3478F6] ring-2 ring-[#3478F6]/20'
                    : 'border-[#E5EAF1] bg-white text-[#68758A] hover:bg-[#F7F9FC]'
                )}
              >
                <User className="h-4 w-4" />
                Candidate
              </button>
              <button
                type="button"
                onClick={() => setRole('RECRUITER')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition-all',
                  role === 'RECRUITER'
                    ? 'border-[#3478F6] bg-[#EEF4FF] text-[#3478F6] ring-2 ring-[#3478F6]/20'
                    : 'border-[#E5EAF1] bg-white text-[#68758A] hover:bg-[#F7F9FC]'
                )}
              >
                <Briefcase className="h-4 w-4" />
                Recruiter
              </button>
            </div>

            {error && (
              <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Full Name</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Phone (Optional)</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 123-4567"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>

              {role === 'RECRUITER' && (
                <div className="space-y-4 rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#172B4D]">
                    Company Details
                  </p>
                  <div>
                    <label className="label-text">Company Name</label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Acme Technologies"
                      className="input-field"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label-text">Industry</label>
                      <input
                        type="text"
                        value={companyIndustry}
                        onChange={(e) => setCompanyIndustry(e.target.value)}
                        placeholder="Technology"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-text">Location</label>
                      <input
                        type="text"
                        value={companyLocation}
                        onChange={(e) => setCompanyLocation(e.target.value)}
                        placeholder="San Francisco, CA"
                        className="input-field"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Password</label>
                  <div className="relative">
                    <input
                      type={showPwd ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 8 chars, A-Z & 0-9"
                      className="input-field pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                    >
                      {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="label-text">Confirm Password</label>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="input-field"
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary mt-2 w-full py-3">
                {loading
                  ? 'Creating Account...'
                  : `Create ${role === 'RECRUITER' ? 'Recruiter' : 'Candidate'} Account`}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#68758A]">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-[#3478F6] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
