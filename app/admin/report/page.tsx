"use client";

import { Download, Filter } from "lucide-react";
import { useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  useGetDashboardReportQuery,
  useGetDepartmentPerformanceReportQuery,
  useGetDocumentFlowReportQuery,
} from "@/lib/redux/slices/ReportSlice";
import { useGetCurrentUserQuery } from "@/lib/redux/slices/AuthSlice";
import { useGetDocumentsQuery } from "@/lib/redux/slices/DocumentSlice";
import type { DocumentDirection, DocumentStatus, ReportQueryParams } from "@/lib/redux/types";

type ReportFilters = {
  start_date: string;
  end_date: string;
  status: "" | DocumentStatus;
  mail_direction: "" | DocumentDirection;
};

async function loadImageAsDataUrl(src: string) {
  const response = await fetch(src);
  const blob = await response.blob();

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export default function AdminReportsPage() {
  const [filters, setFilters] = useState<ReportFilters>({ start_date: "", end_date: "", status: "", mail_direction: "" });
  const reportParams = useMemo<ReportQueryParams>(
    () => ({
      start_date: filters.start_date || undefined,
      end_date: filters.end_date || undefined,
      status: filters.status || undefined,
      mail_direction: filters.mail_direction || undefined,
    }),
    [filters],
  );

  const { data: dashboard } = useGetDashboardReportQuery(reportParams);
  const { data: departments } = useGetDepartmentPerformanceReportQuery(reportParams);
  const { data: flow } = useGetDocumentFlowReportQuery(reportParams);
  const { data: documents = [] } = useGetDocumentsQuery({
    ...reportParams,
    ordering: "-created_at",
  });
  const { data: currentUser } = useGetCurrentUserQuery();

  async function handleExport() {
    try {
      const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
      const logoDataUrl = await loadImageAsDataUrl("/dgit-logo.jpg").catch(() => null);
      const generatedAt = new Date();
      const exportedBy = currentUser?.username
        ? `${currentUser.username}${currentUser.email ? ` (${currentUser.email})` : ""}`
        : currentUser?.email || "Authenticated user";
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const leftMargin = 40;
      const fileTimestamp = generatedAt.toISOString().slice(0, 19).replace(/[:T]/g, "-");

      const filterSummary = [
        filters.start_date ? `From: ${filters.start_date}` : "From: All dates",
        filters.end_date ? `To: ${filters.end_date}` : "To: Today",
        filters.status ? `Status: ${filters.status}` : "Status: All",
        filters.mail_direction ? `Direction: ${filters.mail_direction}` : "Direction: All",
      ].join("   |   ");
      const wrappedFilterSummary = doc.splitTextToSize(filterSummary, pageWidth - leftMargin * 2);
      const tableStartY = 108 + wrappedFilterSummary.length * 12 + 12;
      const separatorY = tableStartY - 14;

      autoTable(doc, {
        startY: tableStartY,
        head: [[
          "Tracking ID",
          "Title",
          "Type",
          "Direction",
          "Status",
          "Priority",
          "Department",
          "Sender",
          "Document Date",
        ]],
        body: documents.map((document) => [
          document.tracking_id,
          document.title,
          document.document_type_name || document.document_type?.name || "N/A",
          document.mail_direction,
          document.status,
          document.priority,
          document.assigned_department_name || "Unassigned",
          document.sender_name,
          document.document_date,
        ]),
        styles: {
          fontSize: 8.5,
          cellPadding: 7,
          lineColor: [226, 232, 240],
          lineWidth: 0.6,
          textColor: [30, 41, 59],
        },
        headStyles: {
          fillColor: [15, 23, 42],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        margin: { left: leftMargin, right: leftMargin, bottom: 48, top: tableStartY },
        theme: "grid",
        didDrawPage: () => {
          if (logoDataUrl) {
            doc.addImage(logoDataUrl, "JPEG", leftMargin, 26, 52, 52);
          }

          doc.setFont("helvetica", "bold");
          doc.setFontSize(16);
          doc.setTextColor(15, 23, 42);
          doc.text("DGIT Electronic Document Report", logoDataUrl ? 104 : leftMargin, 48);

          doc.setFont("helvetica", "normal");
          doc.setFontSize(9.5);
          doc.setTextColor(71, 85, 105);
          doc.text("Direction Generale des Infrastructures des Transports", logoDataUrl ? 104 : leftMargin, 66);
          doc.text(`Generated on ${generatedAt.toLocaleString()}`, logoDataUrl ? 104 : leftMargin, 82);
          doc.text(wrappedFilterSummary, leftMargin, 108);

          doc.setDrawColor(203, 213, 225);
          doc.line(leftMargin, separatorY, pageWidth - leftMargin, separatorY);

          doc.setFontSize(9);
          doc.setTextColor(100, 116, 139);
          doc.line(leftMargin, pageHeight - 34, pageWidth - leftMargin, pageHeight - 34);
          doc.text(`Exported by: ${exportedBy}`, leftMargin, pageHeight - 18);
          doc.text(
            `Page ${doc.getNumberOfPages()}`,
            pageWidth - leftMargin,
            pageHeight - 18,
            { align: "right" },
          );
        },
      });

      doc.save(`registry-report-${fileTimestamp}.pdf`);
      toast.success("PDF report exported.");
    } catch (error) {
      toast.error("Failed to export PDF report.");
      console.error(error);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-[28px] bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Reports and Analytics</p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-900">Operational reporting for document flow and departmental performance</h1>
            </div>
            <button
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-white"
              onClick={handleExport}
            >
              <Download className="h-4 w-4" />
              Export PDF
            </button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <label className="space-y-2 text-sm text-slate-600">
              <span>Start date</span>
              <input
                type="date"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                value={filters.start_date}
                onChange={(event) => setFilters((current) => ({ ...current, start_date: event.target.value }))}
              />
            </label>
            <label className="space-y-2 text-sm text-slate-600">
              <span>End date</span>
              <input
                type="date"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                value={filters.end_date}
                onChange={(event) => setFilters((current) => ({ ...current, end_date: event.target.value }))}
              />
            </label>
            <label className="space-y-2 text-sm text-slate-600">
              <span>Status</span>
              <select
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                value={filters.status}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, status: event.target.value as ReportFilters["status"] }))
                }
              >
                <option value="">All statuses</option>
                <option value="DRAFT">Draft</option>
                <option value="REGISTERED">Registered</option>
                <option value="PROCESSING">Processing</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </label>
            <label className="space-y-2 text-sm text-slate-600">
              <span>Direction</span>
              <select
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                value={filters.mail_direction}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    mail_direction: event.target.value as ReportFilters["mail_direction"],
                  }))
                }
              >
                <option value="">All directions</option>
                <option value="INCOMING">Incoming</option>
                <option value="OUTGOING">Outgoing</option>
              </select>
            </label>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total documents</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{dashboard?.summary.total_documents ?? 0}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Active documents</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{dashboard?.summary.active_documents ?? 0}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Overdue documents</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{dashboard?.summary.overdue_documents ?? 0}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Average Document Days</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{dashboard?.summary.average_document_age_days ?? 0} days</p>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-500" />
              <h2 className="text-lg font-semibold text-slate-900">Department Performance</h2>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departments?.results ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="department__name" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total_movements" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="unique_documents" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Document Flow Over Time</h2>
            <p className="text-sm text-slate-500">Daily counts from the filtered reporting window.</p>
            <div className="mt-4 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={flow?.results ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="total" stroke="#7c3aed" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Breakdowns</h2>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <h3 className="font-medium text-slate-900">By status</h3>
              <div className="mt-3 space-y-2 text-sm">
                {(dashboard?.breakdowns.by_status ?? []).map((item, index) => (
                  <div key={`${item.status}-${index}`} className="flex items-center justify-between">
                    <span className="text-slate-600">{item.status}</span>
                    <span className="font-medium text-slate-900">{item.total}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <h3 className="font-medium text-slate-900">By priority</h3>
              <div className="mt-3 space-y-2 text-sm">
                {(dashboard?.breakdowns.by_priority ?? []).map((item, index) => (
                  <div key={`${item.priority}-${index}`} className="flex items-center justify-between">
                    <span className="text-slate-600">{item.priority}</span>
                    <span className="font-medium text-slate-900">{item.total}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <h3 className="font-medium text-slate-900">By direction</h3>
              <div className="mt-3 space-y-2 text-sm">
                {(dashboard?.breakdowns.by_direction ?? []).map((item, index) => (
                  <div key={`${item.mail_direction}-${index}`} className="flex items-center justify-between">
                    <span className="text-slate-600">{item.mail_direction}</span>
                    <span className="font-medium text-slate-900">{item.total}</span>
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
