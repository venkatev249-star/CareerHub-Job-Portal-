import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  Eye,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-[#E5EAF1] bg-[#172B4D] py-16 text-white lg:py-20">
          <div className="container-page max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-blue-200">
              About CareerHub
            </span>
            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Connecting Talent With Meaningful Opportunities
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-blue-100">
              CareerHub is a modern recruitment platform engineered to remove friction from hiring.
              We bring clarity, security, and speed to candidates, recruiters, and growing
              organizations worldwide.
            </p>
            <div className="mt-8">
              <Link href="/jobs" className="btn-primary px-7 py-3">
                Explore Jobs
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Visual Story */}
        <section className="container-page py-16">
          <div className="overflow-hidden rounded-3xl border border-[#E5EAF1] bg-white shadow-elevated">
            <img
              src="/images/about-meeting.jpg"
              alt="Leadership team collaborating in a sunlit modern glass conference room"
              className="aspect-[16/9] max-h-[460px] w-full object-cover"
            />
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="card p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF4FF] text-[#3478F6]">
                <Target className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-[#172B4D]">Our Mission</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#68758A]">
                To empower every professional to discover roles that match their skills and
                ambitions, while equipping hiring teams with modern, data-driven tools to identify
                and engage top talent quickly and fairly.
              </p>
            </div>

            <div className="card p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF4FF] text-[#3478F6]">
                <Eye className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-[#172B4D]">Our Vision</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#68758A]">
                To become the world’s most trusted career ecosystem where transparent compensation,
                verified employers, and streamlined digital workflows turn hiring into a lasting
                competitive advantage.
              </p>
            </div>
          </div>
        </section>

        {/* Objectives & Values */}
        <section className="border-y border-[#E5EAF1] bg-white py-16">
          <div className="container-page">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-[#3478F6]">
                What Drives Us
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
                Platform Objectives & Core Values
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Trust & Security',
                  desc: 'Strict role-based access, encrypted credentials, and moderated job listings protect every user.',
                },
                {
                  icon: Compass,
                  title: 'Radical Clarity',
                  desc: 'Transparent salary bands, work modes, and clear application tracking remove guesswork.',
                },
                {
                  icon: TrendingUp,
                  title: 'Measurable Growth',
                  desc: 'Real-time analytics help recruiters optimize pipelines and help teams scale confidently.',
                },
                {
                  icon: HeartHandshake,
                  title: 'Human-Centered Design',
                  desc: 'Fast, accessible, responsive workflows crafted for both candidates and hiring managers.',
                },
              ].map((val) => {
                const Icon = val.icon;
                return (
                  <div key={val.title} className="rounded-2xl border border-[#E5EAF1] bg-[#F7F9FC] p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#172B4D] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-[#172033]">
                      {val.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#68758A]">{val.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="container-page py-16">
          <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-[#E5EAF1] bg-white p-8 shadow-card lg:grid-cols-2 lg:p-12">
            <div>
              <span className="badge bg-[#EEF4FF] text-[#3478F6]">
                <Sparkles className="h-3.5 w-3.5" />
                Join Our Ecosystem
              </span>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
                Built for the Next Generation of Hiring
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#68758A]">
                Whether you are exploring your next engineering role or scaling a global product
                team, CareerHub gives you everything you need in one polished platform.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/jobs" className="btn-primary">
                  Explore Jobs
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/contact" className="btn-outline">
                  Contact Our Team
                </Link>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#E5EAF1]">
              <img
                src="/images/culture-team.jpg"
                alt="CareerHub collaborative workplace"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
