"use client";

import { AlertTriangle, CheckCircle2, FileText, Workflow } from "lucide-react";
import { useGetDocumentsQuery } from "@/lib/redux/slices/DocumentSlice";
import { useGetDocumentWorkflowsQuery } from "@/lib/redux/slices/WorkflowSlice";
import { useGetTrackingEventsQuery } from "@/lib/redux/slices/TrackingSlice";
import { formatDateTime } from "@/lib/admin";

function StatCard({
  title,
  value,
  hint,
  icon,
}: {
  title: string;
  value: number;
  hint: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">{icon}</div>
      </div>
      <p className="mt-4 text-3xl font-semibold text-slate-900">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{hint}</p>
    </div>
  );
}

export default function DepartmentDashboardPage() {
  const { data: documents = [] } = useGetDocumentsQuery({ ordering: "-created_at" });
  const { data: workflows = [] } = useGetDocumentWorkflowsQuery();
  const { data: trackingEvents = [] } = useGetTrackingEventsQuery();

  const activeDocuments = documents.filter((document) => document.status !== "ARCHIVED");
  const completedDocuments = documents.filter((document) => document.status === "ARCHIVED");
  const activeWorkflows = workflows.filter((workflow) => !workflow.completed);
  const overdueDocuments = documents.filter((document) => {
    if (!document.due_date || document.status === "ARCHIVED") {
      return false;
    }
    return new Date(document.due_date) < new Date();
  });

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-[28px] bg-gradient-to-br from-slate-900 to-slate-700 px-6 py-8 text-white shadow-xl">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-300">Department Workspace</p>
          <h1 className="mt-3 text-3xl font-semibold">Review assigned correspondence, act on workflows, and keep processing within SLA</h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-300">
            This dashboard uses the live document, workflow, and tracking endpoints currently available in the backend.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Active Documents" value={activeDocuments.length} hint="Items still being handled" icon={<FileText className="h-5 w-5" />} />
          <StatCard title="Workflow Tasks" value={activeWorkflows.length} hint="Workflow instances in progress" icon={<Workflow className="h-5 w-5" />} />
          <StatCard title="Overdue Items" value={overdueDocuments.length} hint="Documents past due date" icon={<AlertTriangle className="h-5 w-5" />} />
          <StatCard title="Completed" value={completedDocuments.length} hint="Archived or closed records" icon={<CheckCircle2 className="h-5 w-5" />} />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Current Document Queue</h2>
            <p className="text-sm text-slate-500">Latest non-archived documents visible to the department workspace.</p>
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-3 pr-4 font-medium">Tracking ID</th>
                    <th className="py-3 pr-4 font-medium">Title</th>
                    <th className="py-3 pr-4 font-medium">Priority</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 font-medium">Due</th>
                  </tr>
                </thead>
                <tbody>
                  {activeDocuments.slice(0, 8).map((document) => (
                    <tr key={document.id} className="border-b border-slate-100">
                      <td className="py-3 pr-4 font-medium text-slate-900">{document.tracking_id}</td>
                      <td className="py-3 pr-4 text-slate-700">{document.title}</td>
                      <td className="py-3 pr-4 text-slate-600">{document.priority}</td>
                      <td className="py-3 pr-4 text-slate-600">{document.status}</td>
                      <td className="py-3 text-slate-600">{document.due_date || "No due date"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Recent Activity</h2>
            <p className="text-sm text-slate-500">Latest tracking entries generated by document handling and workflow changes.</p>
            <div className="mt-5 space-y-3">
              {trackingEvents.slice(0, 8).map((event) => (
                <div key={event.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900">{event.document_tracking_id}</p>
                      <p className="mt-1 text-sm text-slate-500">{event.status}</p>
                    </div>
                    <span className="text-xs text-slate-400">{formatDateTime(event.timestamp)}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{event.remarks || "No remarks"}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
