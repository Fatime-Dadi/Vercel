'use client';

import {
  Archive,
  Bell,
  Boxes,
  Cable,
  FileInput,
  LockKeyhole,
  MailCheck,
  Route,
  ScanLine,
  Users,
} from 'lucide-react';

const modules = [
  {
    title: 'User Authentication & Role Management',
    description: 'Secure sign-in, departmental profiles, activity visibility, and granular permissions for clerks, heads, directors, and admins.',
    icon: Users,
  },
  {
    title: 'Document Registration',
    description: 'Structured intake for incoming and outgoing mail with tracking numbers, metadata capture, attachments, and print-ready confirmations.',
    icon: FileInput,
  },
  {
    title: 'Workflow Automation Engine',
    description: 'Configurable review, approval, forwarding, and escalation flows with status-aware assignments and notifications.',
    icon: Route,
  },
  {
    title: 'Traceability & Tracking',
    description: 'Follow every document through holders, departments, statuses, and action history from registration to completion.',
    icon: ScanLine,
  },
  {
    title: 'Reports & Analytics',
    description: 'Dashboards for backlog, performance, average handling time, departmental comparisons, and custom exports.',
    icon: Boxes,
  },
  {
    title: 'Correspondence & Dispatch',
    description: 'Prepare outgoing letters, choose delivery channels, track acknowledgements, and manage dispatch logs.',
    icon: MailCheck,
  },
  {
    title: 'Archive & Retrieval',
    description: 'Long-term digital storage, retention-aware management, advanced search, and version-based document retrieval.',
    icon: Archive,
  },
  {
    title: 'Notifications & Reminders',
    description: 'Unified alerts for pending tasks, overdue actions, manager escalations, and organization-wide notices.',
    icon: Bell,
  },
  {
    title: 'Security & Compliance',
    description: 'Document access control, digital approval logs, encryption indicators, backup tooling, and accountability records.',
    icon: LockKeyhole,
  },
  {
    title: 'Integration & Interoperability',
    description: 'API readiness, email gateway support, data migration utilities, and external system synchronization.',
    icon: Cable,
  },
];

export default function ModulesPage() {
  return (
    <section id="modules" className="bg-slate-900 px-4 py-20 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-300">Platform modules</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Ten integrated workspaces supporting the full document lifecycle.
            </h2>
          </div>
          <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            From registration and dispatch to archive, analytics, and system interoperability, each module is positioned
            as part of one connected operating environment rather than a collection of disconnected screens.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((module, index) => (
            <article
              key={module.title}
              className="group rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-sky-400/30 hover:bg-white/[0.07]"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-400/10 text-sky-300">
                <module.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-white">{module.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">{module.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
