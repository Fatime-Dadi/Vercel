"use client";

import { Bell, FileText, Inbox, Send, Workflow } from "lucide-react";
import Link from "next/link";
import { useGetDocumentsQuery, useGetDocumentStatsQuery } from "@/lib/redux/slices/DocumentSlice";
import { useGetNotificationsQuery, useGetNotificationSummaryQuery } from "@/lib/redux/slices/NotificationSlice";
import { useGetDocumentWorkflowsQuery } from "@/lib/redux/slices/WorkflowSlice";
import { DOCUMENT_STATUS_LABELS, NOTIFICATION_TYPE_LABELS, formatDateTime } from "@/lib/admin";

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

export default function RegistryDashboardPage() {
  const { data: stats } = useGetDocumentStatsQuery();
  const { data: allDocuments = [] } = useGetDocumentsQuery({ ordering: "-created_at" });
  const { data: notifications = [] } = useGetNotificationsQuery();
  const { data: notificationSummary } = useGetNotificationSummaryQuery();
  const { data: workflows = [] } = useGetDocumentWorkflowsQuery();

  const incomingDocuments = allDocuments.filter((document) => document.mail_direction === "INCOMING");
  const outgoingDocuments = allDocuments.filter((document) => document.mail_direction === "OUTGOING");
  const pendingDispatch = outgoingDocuments.filter((document) => document.status !== "ARCHIVED");
  const runningWorkflows = workflows.filter((workflow) => !workflow.completed);

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-[28px] bg-gradient-to-br from-slate-900 to-blue-900 px-6 py-8 text-white shadow-xl">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-300">Registry Command Desk</p>
          <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-semibold">Receive, register, dispatch, and follow up on correspondence in one live workspace</h1>
              <p className="mt-2 max-w-3xl text-sm text-slate-300">
                This dashboard is wired to live document, workflow, and notification APIs used by the Registry team.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <div className="rounded-3xl bg-white/10 px-5 py-4">
                <p className="text-sm text-slate-300">Unread notifications</p>
                <p className="mt-2 text-3xl font-semibold">{notificationSummary?.unread ?? 0}</p>
              </div>
              <Link
                href="/Registry/document-assignment"
                className="inline-flex items-center justify-center rounded-2xl bg-white px-4 py-3 text-sm font-medium text-slate-900"
              >
                Open Assignment Console
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Incoming Mail" value={stats?.incoming_mail ?? 0} hint="Registered incoming correspondence" icon={<Inbox className="h-5 w-5" />} />
          <StatCard title="Outgoing Mail" value={stats?.outgoing_mail ?? 0} hint="Prepared or dispatched outgoing records" icon={<Send className="h-5 w-5" />} />
          <StatCard title="Pending Actions" value={stats?.pending_documents ?? 0} hint="Documents still in active handling" icon={<FileText className="h-5 w-5" />} />
          <StatCard title="Running Workflows" value={runningWorkflows.length} hint="Documents currently moving through workflow" icon={<Workflow className="h-5 w-5" />} />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Latest Incoming Documents</h2>
                <p className="text-sm text-slate-500">Newest items waiting for registry handling or routing.</p>
              </div>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-3 pr-4 font-medium">Tracking ID</th>
                    <th className="py-3 pr-4 font-medium">Sender</th>
                    <th className="py-3 pr-4 font-medium">Subject</th>
                    <th className="py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {incomingDocuments.slice(0, 8).map((document) => (
                    <tr key={document.id} className="border-b border-slate-100">
                      <td className="py-3 pr-4 font-medium text-slate-900">{document.tracking_id}</td>
                      <td className="py-3 pr-4 text-slate-600">{document.sender_name}</td>
                      <td className="py-3 pr-4 text-slate-700">{document.subject}</td>
                      <td className="py-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {DOCUMENT_STATUS_LABELS[document.status] || document.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Notification Center</h2>
                <p className="text-sm text-slate-500">Latest tasks and reminders for Registry.</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {notifications.slice(0, 6).map((notification) => (
                <div key={notification.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900">{notification.title}</p>
                      <p className="mt-1 text-sm text-slate-500">{notification.message}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        notification.is_read ? "bg-slate-100 text-slate-600" : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {notification.is_read ? "Read" : "Unread"}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                    <span>{NOTIFICATION_TYPE_LABELS[notification.notification_type] || notification.notification_type}</span>
                    <span>{formatDateTime(notification.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Outgoing Queue</h2>
          <p className="text-sm text-slate-500">Items prepared for dispatch or still awaiting final completion.</p>
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {pendingDispatch.slice(0, 6).map((document) => (
              <div key={document.id} className="rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-400">{document.document_type?.name || document.document_type_name || "Document"}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-600">{document.priority}</span>
                </div>
                <h3 className="mt-3 font-medium text-slate-900">{document.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{document.receiver_name}</p>
                <div className="mt-3 text-xs text-slate-400">{document.tracking_id}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
