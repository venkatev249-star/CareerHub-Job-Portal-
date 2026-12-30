import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { CareerHubLogo } from './CareerHubLogo';

export function Footer() {
  return (
    <footer className="bg-[#10213A] text-white">
      <div className="container-page py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <CareerHubLogo variant="light" />
            <p className="text-sm leading-relaxed text-slate-300">
              Where Talent Meets Opportunity. A modern recruitment ecosystem connecting ambitious
              professionals with forward-thinking employers.
            </p>
            <div className="space-y-2 pt-1 text-xs text-slate-300">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#3478F6]" />
                548 Market Street, Suite 400, San Francisco, CA
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#3478F6]" />
                support@careerhub.dev
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#3478F6]" />
                +1 (415) 555-0199
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-200">
              For Candidates
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/jobs" className="transition-colors hover:text-white">
                  Browse Jobs
                </Link>
              </li>
              <li>
                <Link href="/companies" className="transition-colors hover:text-white">
                  Top Companies
                </Link>
              </li>
              <li>
                <Link href="/register?role=CANDIDATE" className="transition-colors hover:text-white">
                  Create Profile
                </Link>
              </li>
              <li>
                <Link href="/dashboard/candidate" className="transition-colors hover:text-white">
                  Candidate Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-200">
              For Employers
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/register?role=RECRUITER" className="transition-colors hover:text-white">
                  Register as Recruiter
                </Link>
              </li>
              <li>
                <Link href="/dashboard/recruiter/post-job" className="transition-colors hover:text-white">
                  Post a Job
                </Link>
              </li>
              <li>
                <Link href="/dashboard/recruiter" className="transition-colors hover:text-white">
                  Recruiter Dashboard
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-white">
                  Enterprise Partnerships
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-200">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/about" className="transition-colors hover:text-white">
                  About CareerHub
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-white">
                  Contact & Support
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-white">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/jobs?workMode=REMOTE" className="transition-colors hover:text-white">
                  Remote Opportunities
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} CareerHub Inc. All rights reserved.</p>
          <p>Built for modern talent acquisition and career growth.</p>
        </div>
      </div>
    </footer>
  );
}
