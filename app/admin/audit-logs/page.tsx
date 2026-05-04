"use client";

import { AlertTriangle, ChevronLeft, ChevronRight, Loader2, ShieldCheck, Trash2, User, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/admin";
import { useDeleteAuditLogMutation, useGetAuditLogsQuery } from "@/lib/redux/slices/AuditLogSlice";
import type { AuditLog } from "@/lib/redux/types";

const ACTION_OPTIONS = [
  { label: "All actions", value: "" },
  { label: "Login", value: "LOGIN" },
  { label: "Logout", value: "LOGOUT" },
  { label: "User create", value: "USER_CREATE" },
  { label: "User update", value: "USER_UPDATE" },
  { label: "User delete", value: "USER_DELETE" },
  { label: "Profile update", value: "PROFILE_UPDATE" },
] as const;

const PAGE_SIZE = 20;

function resolveName(user?: AuditLog["user"] | null, fallback?: AuditLog["target_user"] | null) {
  if (user && typeof user === "object" && "username" in user) {
    return user.username;
  }
  if (fallback && typeof fallback === "object" && "username" in fallback) {
    return fallback.username;
  }
  return "System";
}

function getActionTone(action: string) {
  if (action.includes("DELETE")) return "bg-rose-100 text-rose-700";
  if (action.includes("LOGIN") || action.includes("LOGOUT")) return "bg-emerald-100 text-emerald-700";
  if (action.includes("UPDATE") || action.includes("CHANGE")) return "bg-amber-100 text-amber-700";
  return "bg-slate-100 text-slate-700";
}

export default function ActivityLogsDashboard() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const { data, isLoading, isError, refetch } = useGetAuditLogsQuery({
    page,
    page_size: PAGE_SIZE,
    action: action || undefined,
    ordering: "-timestamp",
  });
  const [deleteAuditLog, { isLoading: isDeleting }] = useDeleteAuditLogMutation();

  const auditLogs = data?.results ?? [];
  const totalLogs = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalLogs / PAGE_SIZE));

  const stats = useMemo(
    () => [
      { title: "Visible Logs", value: auditLogs.length, icon: User, color: "bg-teal-500" },
      { title: "Login Events", value: auditLogs.filter((log) => log.action === "LOGIN").length, icon: Zap, color: "bg-violet-500" },
      { title: "Profile Changes", value: auditLogs.filter((log) => log.action === "PROFILE_UPDATE").length, icon: ShieldCheck, color: "bg-amber-500" },
      { title: "Delete Events", value: auditLogs.filter((log) => log.action.includes("DELETE")).length, icon: AlertTriangle, color: "bg-rose-500" },
    ],
    [auditLogs],
  );

  const handleDelete = async (log: AuditLog) => {
    const confirmed = window.confirm(
      `Delete this audit log entry for "${log.action}" created on ${formatDateTime(log.timestamp)}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      const result = await deleteAuditLog(log.id).unwrap();
      toast.success(result.message);

      if (auditLogs.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        refetch();
      }
    } catch {
      toast.error("We could not delete this audit log entry.");
    }
  };

  const handleActionChange = (value: string) => {
    setAction(value);
    setPage(1);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <Loader2 className="h-8 w-8 animate-spin text-slate-700" />
        <span className="ml-2 text-slate-600">Loading audit logs...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="max-w-md rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-sm">
          <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-rose-500" />
          <h3 className="mb-2 text-lg font-semibold text-slate-900">Failed to load audit logs</h3>
          <p className="text-sm text-slate-500">There was a problem loading audit history. Please try again in a moment.</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-[28px] bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Audit Logs</p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-900">Monitor system activity with paginated audit history</h1>
              <p className="mt-2 text-sm text-slate-500">
                Review authentication events, administrative changes, and protected operations with controlled deletion when needed.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={action}
                onChange={(event) => handleActionChange(event.target.value)}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none"
              >
                {ACTION_OPTIONS.map((option) => (
                  <option key={option.value || "all"} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((card) => (
            <div key={card.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{card.title}</p>
                  <p className="mt-3 text-3xl font-semibold text-slate-900">{card.value}</p>
                </div>
                <div className={`${card.color} rounded-2xl p-3`}>
                  <card.icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Audit timeline</h2>
                <p className="text-sm text-slate-500">
                  Showing page {page} of {totalPages} with {totalLogs} total audit records.
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span>Page size: {PAGE_SIZE}</span>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left font-medium uppercase tracking-wider text-slate-500">Time</th>
                  <th className="px-6 py-3 text-left font-medium uppercase tracking-wider text-slate-500">Actor</th>
                  <th className="px-6 py-3 text-left font-medium uppercase tracking-wider text-slate-500">Action</th>
                  <th className="px-6 py-3 text-left font-medium uppercase tracking-wider text-slate-500">Target</th>
                  <th className="px-6 py-3 text-left font-medium uppercase tracking-wider text-slate-500">Context</th>
                  <th className="px-6 py-3 text-right font-medium uppercase tracking-wider text-slate-500">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {auditLogs.length > 0 ? (
                  auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-6 py-4 text-slate-900">{formatDateTime(log.timestamp)}</td>
                      <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
                        {resolveName(log.user, log.target_user)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getActionTone(log.action)}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        {resolveName(log.target_user, null)}
                      </td>
                      <td className="max-w-xl px-6 py-4 text-slate-500">
                        <div className="space-y-1">
                          <div>{log.additional_data ? JSON.stringify(log.additional_data) : "No additional context"}</div>
                          {log.ip_address ? <div className="text-xs text-slate-400">IP: {log.ip_address}</div> : null}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(log)}
                          disabled={isDeleting}
                          className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                      No audit logs match the current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 px-6 py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Use pagination to review historical activity without overloading the page.
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page === 1}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <div className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">
                  {page} / {totalPages}
                </div>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  disabled={page >= totalPages}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
