'use client';

import {
  BellDot,
  ChartColumnIncreasing,
  FolderLock,
  GitBranchPlus,
  ScanSearch,
  UsersRound,
} from 'lucide-react';

const features = [
  {
    icon: ScanSearch,
    title: 'Intelligent registration',
    description: 'Capture incoming and outgoing correspondence with references, priorities, attachments, OCR, and searchable metadata.',
  },
  {
    icon: GitBranchPlus,
    title: 'Workflow orchestration',
    description: 'Move documents through review, approval, dispatch, and archive stages with controlled routing rules and acknowledgements.',
  },
  {
    icon: UsersRound,
    title: 'Role-aware collaboration',
    description: 'Give clerks, department heads, directors, and administrators interfaces tailored to their responsibilities and permissions.',
  },
  {
    icon: BellDot,
    title: 'Timely reminders',
    description: 'Reduce processing delays through automated notifications, pending task alerts, and escalation triggers for overdue actions.',
  },
  {
    icon: FolderLock,
    title: 'Security and compliance',
    description: 'Protect sensitive records with controlled access, digital approvals, audit trails, and retention-conscious archival workflows.',
  },
  {
    icon: ChartColumnIncreasing,
    title: 'Decision-ready reporting',
    description: 'Surface KPIs, bottlenecks, turnaround times, and departmental performance through dashboards and exportable reports.',
  },
];

export default function FeaturePage() {
  return (
    <section id="features" className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-700">Core capabilities</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Designed for administrative control without visual noise.
          </h2>
          <p className="mt-4 text-base leading-8 text-slate-600 sm:text-lg">
            The experience is built to feel dependable and efficient: clear status visibility, controlled approvals,
            fast retrieval, and a professional presentation that supports institutional trust.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature, index) => (
            <article
              key={feature.title}
              className="group landing-panel relative overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white/85 p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70"
              style={{ animationDelay: `${index * 90}ms` }}
            >
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 transition-transform duration-300 group-hover:scale-105">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-xl font-semibold text-slate-950">{feature.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{feature.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
