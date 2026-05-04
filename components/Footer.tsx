import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_0.8fr_1fr] lg:px-8">
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-700">DGIT EDCMS</p>
          <h3 className="max-w-md text-2xl font-semibold tracking-tight text-slate-950">
            A trusted digital workspace for secure correspondence, approvals, and institutional traceability.
          </h3>
          <p className="max-w-xl text-sm leading-7 text-slate-600">
            Built to help DGIT manage official letters, files, and administrative workflows with clarity, accountability,
            and measurable efficiency.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Explore</h4>
          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-600">
            <a href="#overview" className="transition-colors hover:text-slate-950">Overview</a>
            <a href="#features" className="transition-colors hover:text-slate-950">Capabilities</a>
            <a href="#modules" className="transition-colors hover:text-slate-950">Modules</a>
            <Link href="/auth" className="inline-flex items-center gap-1 transition-colors hover:text-slate-950">
              Access platform
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Contact</h4>
          <div className="mt-4 space-y-4 text-sm text-slate-600">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-sky-700" />
              <span>info@dgit.gov.rw</span>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-sky-700" />
              <span>+250 788 000 000</span>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-sky-700" />
              <span>Kigali, Rwanda</span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-sm text-slate-500 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p>(c) 2026 DGIT Electronic Document and Correspondence Management System.</p>
          <p>Designed for secure circulation, traceability, and faster administrative decisions.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
