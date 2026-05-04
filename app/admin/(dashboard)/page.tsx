"use client";

import { AlertTriangle, Bell, FileText, Shield, Users, Workflow } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useGetAuditLogsQuery } from "@/lib/redux/slices/AuditLogSlice";
import { useGetDocumentStatsQuery, useGetDocumentsQuery } from "@/lib/redux/slices/DocumentSlice";
import { useGetNotificationSummaryQuery } from "@/lib/redux/slices/NotificationSlice";
import { useGetAllUsersQuery } from "@/lib/redux/slices/AuthSlice";
import { useGetDocumentWorkflowsQuery } from "@/lib/redux/slices/WorkflowSlice";
import { DOCUMENT_STATUS_LABELS, formatDateTime } from "@/lib/admin";

const statusColors: Record<string, string> = {
  DRAFT: "#94a3b8",
  REGISTERED: "#f59e0b",
  PROCESSING: "#2563eb",
  ARCHIVED: "#16a34a",
};

function MetricCard({
  title,
  value,
  hint,
  icon,
}: {
  title: string;
  value: number | string;
  hint: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="rounded-xl bg-slate-100 p-2 text-slate-700">{icon}</div>
      </div>
      <p className="mt-4 text-3xl font-semibold text-slate-900">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{hint}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useGetDocumentStatsQuery();
  const { data: users = [], isLoading: usersLoading } = useGetAllUsersQuery({});
  const { data: workflows = [], isLoading: workflowsLoading } = useGetDocumentWorkflowsQuery();
  const { data: notifications } = useGetNotificationSummaryQuery();
  const { data: documents = [] } = useGetDocumentsQuery({ ordering: "-created_at" });
  const { data: auditLogPage } = useGetAuditLogsQuery({ page: 1, page_size: 10 });
  const auditLogs = auditLogPage?.results ?? [];

  const recentDocuments = documents.slice(0, 6);
  const activeUsers = users.filter((user) => user.is_active).length;
  const activeWorkflows = workflows.filter((workflow) => !workflow.completed).length;

  const workflowStatusData = [
    { name: "Active", value: activeWorkflows, fill: "#2563eb" },
    { name: "Completed", value: workflows.filter((workflow) => workflow.completed).length, fill: "#16a34a" },
  ].filter((item) => item.value > 0);

  const activityTrend = recentDocuments
    .slice()
    .reverse()
    .map((document, index) => ({
      trackingId: document.tracking_id,
      createdAt: formatDateTime(document.created_at),
      status: document.status,
      total: index + 1,
    }));

  const documentStatusData = Object.entries(
    recentDocuments.reduce<Record<string, number>>((acc, document) => {
      acc[document.status] = (acc[document.status] || 0) + 1;
      return acc;
    }, {}),
  ).map(([status, value]) => ({
    name: DOCUMENT_STATUS_LABELS[status] || status,
    value,
    fill: statusColors[status] || "#64748b",
  }));

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-[28px] bg-slate-900 px-6 py-8 text-white shadow-xl">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-300">Admin Command Center</p>
          <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-semibold">Operational view of users, documents, workflows, and audit activity</h1>
              <p className="mt-2 max-w-3xl text-sm text-slate-300">
                This dashboard is now backed by live backend data across the admin APIs.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-white/10 px-4 py-3">
                <div className="text-slate-300">Unread alerts</div>
                <div className="mt-1 text-2xl font-semibold">{notifications?.unread ?? 0}</div>
              </div>
              <div className="rounded-2xl bg-white/10 px-4 py-3">
                <div className="text-slate-300">Audit events</div>
                <div className="mt-1 text-2xl font-semibold">{auditLogPage?.count ?? 0}</div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Documents"
            value={statsLoading ? "..." : stats?.total_documents ?? 0}
            hint={`${stats?.pending_documents ?? 0} awaiting action`}
            icon={<FileText className="h-5 w-5" />}
          />
          <MetricCard
            title="Users"
            value={usersLoading ? "..." : users.length}
            hint={`${activeUsers} active accounts`}
            icon={<Users className="h-5 w-5" />}
          />
          <MetricCard
            title="Workflow Instances"
            value={workflowsLoading ? "..." : workflows.length}
            hint={`${activeWorkflows} currently in progress`}
            icon={<Workflow className="h-5 w-5" />}
          />
          <MetricCard
            title="Notifications"
            value={notifications?.total ?? 0}
            hint={`${notifications?.alerts ?? 0} alerts, ${notifications?.reminders ?? 0} reminders`}
            icon={<Bell className="h-5 w-5" />}
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Recent Document Throughput</h2>
                <p className="text-sm text-slate-500">Latest documents entering the system</p>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activityTrend}>
                  <defs>
                    <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="trackingId" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} stroke="#64748b" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="total" stroke="#2563eb" fill="url(#activityFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Current Status Mix</h2>
            <p className="text-sm text-slate-500">Distribution across the latest documents</p>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={documentStatusData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3} />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid gap-2 text-sm">
              {documentStatusData.map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.fill }} />
                    <span className="text-slate-600">{item.name}</span>
                  </div>
                  <span className="font-medium text-slate-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Latest Documents</h2>
                <p className="text-sm text-slate-500">Most recent registrations and their current status</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-3 pr-4 font-medium">Tracking ID</th>
                    <th className="py-3 pr-4 font-medium">Title</th>
                    <th className="py-3 pr-4 font-medium">Direction</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {recentDocuments.map((document) => (
                    <tr key={document.id} className="border-b border-slate-100">
                      <td className="py-3 pr-4 font-medium text-slate-900">{document.tracking_id}</td>
                      <td className="py-3 pr-4 text-slate-700">{document.title}</td>
                      <td className="py-3 pr-4 text-slate-600">{document.mail_direction}</td>
                      <td className="py-3 pr-4">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {DOCUMENT_STATUS_LABELS[document.status] || document.status}
                        </span>
                      </td>
                      <td className="py-3 text-slate-600">{formatDateTime(document.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Workflow Snapshot</h2>
                  <p className="text-sm text-slate-500">Current execution health</p>
                </div>
              </div>
              <div className="mt-5 grid gap-3">
                {workflowStatusData.map((item) => (
                  <div key={item.name} className="rounded-2xl bg-slate-50 px-4 py-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">{item.name}</span>
                      <span className="font-semibold text-slate-900">{item.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-rose-100 p-3 text-rose-700">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Recent Audit Activity</h2>
                  <p className="text-sm text-slate-500">Latest admin-visible security and user events</p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {auditLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium text-slate-900">{log.action.replaceAll("_", " ")}</p>
                        <p className="mt-1 text-sm text-slate-500">{log.user?.email || "System action"}</p>
                      </div>
                      <span className="text-xs text-slate-400">{formatDateTime(log.timestamp)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
