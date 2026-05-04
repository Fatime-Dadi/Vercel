"use client";

import { Activity, Bell, ShieldAlert, UserCog } from "lucide-react";
import { useMemo } from "react";
import { useGetAuditLogsQuery } from "@/lib/redux/slices/AuditLogSlice";
import { useGetNotificationSummaryQuery } from "@/lib/redux/slices/NotificationSlice";
import { formatDateTime } from "@/lib/admin";

export default function AdminSecurityPage() {
  const { data: auditLogPage, isLoading, isError } = useGetAuditLogsQuery({ page: 1, page_size: 20 });
  const { data: notifications } = useGetNotificationSummaryQuery();
  const auditLogs = auditLogPage?.results ?? [];

  const securitySummary = useMemo(() => {
    const failedLogins = auditLogs.filter((log) => {
      if (log.action !== "LOGIN") {
        return false;
      }

      const metadata = log.additional_data as Record<string, unknown> | undefined;
      return metadata?.status === "failed";
    }).length;
    const profileChanges = auditLogs.filter((log) => log.action === "PROFILE_UPDATE").length;
    const adminChanges = auditLogs.filter((log) => log.action.startsWith("USER_")).length;

    return { failedLogins, profileChanges, adminChanges };
  }, [auditLogs]);

  if (isLoading) {
    return <div className="p-8 text-slate-600">Loading audit logs...</div>;
  }

  if (isError) {
    return <div className="p-8 text-red-600">Unable to load security data.</div>;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-[28px] bg-white p-6 shadow-sm">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Security and Compliance</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">Audit visibility for account changes and operational risk</h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-500">
            This page is powered by the admin-only audit endpoint. It gives you a current security view without relying on static permission mock data.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Audit events</p>
              <Activity className="h-5 w-5 text-slate-500" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{auditLogPage?.count ?? 0}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Failed logins</p>
              <ShieldAlert className="h-5 w-5 text-rose-600" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{securitySummary.failedLogins}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">User/admin changes</p>
              <UserCog className="h-5 w-5 text-blue-600" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{securitySummary.adminChanges}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Unread notifications</p>
              <Bell className="h-5 w-5 text-amber-600" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{notifications?.unread ?? 0}</p>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Recent Audit Log</h2>
          <p className="text-sm text-slate-500">Latest backend-recorded actions visible to admins.</p>
          <div className="mt-5 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-3 pr-4 font-medium">Action</th>
                  <th className="py-3 pr-4 font-medium">Actor</th>
                  <th className="py-3 pr-4 font-medium">Target</th>
                  <th className="py-3 pr-4 font-medium">Timestamp</th>
                  <th className="py-3 font-medium">Metadata</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-100 align-top">
                    <td className="py-3 pr-4 font-medium text-slate-900">{log.action.replaceAll("_", " ")}</td>
                    <td className="py-3 pr-4 text-slate-600">{log.user?.email || "System"}</td>
                    <td className="py-3 pr-4 text-slate-600">{log.target_user?.email || "N/A"}</td>
                    <td className="py-3 pr-4 text-slate-600">{formatDateTime(log.timestamp)}</td>
                    <td className="py-3 text-xs text-slate-500">
                      <pre className="whitespace-pre-wrap font-mono">{JSON.stringify(log.additional_data || {}, null, 2)}</pre>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
