'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

const Flag = '/flag.gif';

const flowSteps = [
  { label: 'Register', tone: 'bg-sky-100 text-sky-700' },
  { label: 'Route', tone: 'bg-slate-100 text-slate-700' },
  { label: 'Approve', tone: 'bg-emerald-100 text-emerald-700' },
  { label: 'Archive', tone: 'bg-amber-100 text-amber-700' },
];

export default function HeroSection() {
  return (
    <section id="overview" className="relative overflow-hidden px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-20 lg:pt-16">
      <div className="landing-orb landing-orb-one" />
      <div className="landing-orb landing-orb-two" />

      <div className="mx-auto max-w-7xl">
        <div
          className="relative overflow-hidden rounded-[2.5rem] border border-white/30 shadow-[0_45px_120px_-60px_rgba(15,23,42,0.9)]"
          style={{
            backgroundImage: `url(${Flag})`,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
          }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(2,6,23,0.92)_8%,rgba(15,23,42,0.84)_42%,rgba(15,23,42,0.52)_68%,rgba(15,23,42,0.76)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(125,211,252,0.24),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(251,191,36,0.16),transparent_24%)]" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />

          <div className="relative grid gap-14 px-6 py-10 sm:px-8 sm:py-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:px-12 lg:py-14">
            <div className="z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-sky-100 backdrop-blur-md">
                <Sparkles className="h-4 w-4" />
                Trusted document operations
              </div>

              <h1 className="mt-6 text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Official documents,
                <br />
                managed with confidence.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-slate-200 sm:text-lg">
                A professional digital workspace for registering, routing, approving, and tracking correspondence
                across DGIT with visibility at every step.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <a
                  href="#modules"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-xl shadow-slate-950/20 transition-transform duration-300 hover:-translate-y-0.5"
                >
                  Explore modules
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/auth"
                  className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-colors duration-300 hover:bg-white/15"
                >
                  Open platform
                </Link>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                <div className="rounded-[1.4rem] border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Visibility</p>
                  <p className="mt-2 text-2xl font-semibold text-white">End-to-end</p>
                </div>
                <div className="rounded-[1.4rem] border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Control</p>
                  <p className="mt-2 text-2xl font-semibold text-white">Role-based</p>
                </div>
                <div className="rounded-[1.4rem] border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Records</p>
                  <p className="mt-2 text-2xl font-semibold text-white">Audit-ready</p>
                </div>
              </div>
            </div>

            <div className="relative z-10">
              <div className="landing-panel float-slow relative rounded-[2.2rem] border border-white/20 bg-white/12 p-4 shadow-[0_35px_90px_-45px_rgba(15,23,42,0.75)] backdrop-blur-xl">
                <div className="absolute inset-0 rounded-[2.2rem] bg-[radial-gradient(circle_at_top_right,_rgba(125,211,252,0.18),_transparent_34%)]" />

                <div className="relative overflow-hidden rounded-[1.7rem] border border-white/20 bg-[linear-gradient(160deg,rgba(255,255,255,0.95)_0%,rgba(248,250,252,0.92)_48%,rgba(241,245,249,0.9)_100%)] p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Daily flow</p>
                      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
                        One document.
                        <br />
                        One visible journey.
                      </h2>
                    </div>
                    <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                      Live
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap gap-3">
                    {flowSteps.map((step, index) => (
                      <div key={step.label} className="flex items-center gap-3">
                        <div className={`rounded-full px-4 py-2 text-sm font-medium ${step.tone}`}>
                          {step.label}
                        </div>
                        {index < flowSteps.length - 1 && <div className="hidden h-px w-8 bg-slate-300 sm:block" />}
                      </div>
                    ))}
                  </div>

                  <div className="mt-10 grid gap-4 sm:grid-cols-[1.1fr_0.9fr]">
                    <div className="rounded-[1.5rem] bg-slate-900 p-5 text-white">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Current status</p>
                      <p className="mt-3 text-3xl font-semibold">In review</p>
                      <p className="mt-2 max-w-xs text-sm leading-7 text-slate-300">
                        Shared with the responsible department and waiting for action with full traceability.
                      </p>
                    </div>

                    <div className="rounded-[1.5rem] border border-slate-200 bg-white/80 p-5">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Why it matters</p>
                      <div className="mt-4 space-y-3">
                        <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">Fewer delays</div>
                        <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">Clear accountability</div>
                        <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">Safer records</div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}