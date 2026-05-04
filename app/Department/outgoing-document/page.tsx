"use client";

import { Download, FileText, Search, Send, Workflow } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useDownloadDocumentMutation,
  useGetDocumentByIdQuery,
  useGetDocumentsQuery,
} from "@/lib/redux/slices/DocumentSlice";
import {
  useGetDocumentWorkflowsQuery,
  useGetWorkflowActionsQuery,
} from "@/lib/redux/slices/WorkflowSlice";
import { DOCUMENT_STATUS_LABELS, PRIORITY_LABELS, formatDate, formatDateTime } from "@/lib/admin";

export default function DepartmentDocumentReviewPage() {
  const { data: documents = [], isLoading, isError } = useGetDocumentsQuery({
    mail_direction: "OUTGOING",
    ordering: "-created_at",
  });
  const { data: workflows = [] } = useGetDocumentWorkflowsQuery();
  const [downloadDocument, { isLoading: downloading }] = useDownloadDocumentMutation();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(null);

  const filteredDocuments = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    const activeOutgoing = documents.filter((document) => document.mail_direction === "OUTGOING");

    if (!query) {
      return activeOutgoing;
    }

    return activeOutgoing.filter(
      (document) =>
        document.tracking_id.toLowerCase().includes(query) ||
        document.title.toLowerCase().includes(query) ||
        document.subject.toLowerCase().includes(query) ||
        document.receiver_name.toLowerCase().includes(query),
    );
  }, [deferredSearch, documents]);

  useEffect(() => {
    if (!filteredDocuments.length) {
      setSelectedDocumentId(null);
      return;
    }

    setSelectedDocumentId((current) =>
      current && filteredDocuments.some((document) => document.id === current)
        ? current
        : filteredDocuments[0].id,
    );
  }, [filteredDocuments]);

  const selectedDocumentSummary = filteredDocuments.find((document) => document.id === selectedDocumentId);
  const { data: selectedDocument } = useGetDocumentByIdQuery(selectedDocumentId ?? 0, {
    skip: !selectedDocumentId,
  });
  const relatedWorkflow = workflows.find((workflow) => workflow.document === selectedDocumentId);
  const { data: workflowActions = [] } = useGetWorkflowActionsQuery(
    relatedWorkflow ? { workflow: relatedWorkflow.id } : undefined,
  );

  const stats = useMemo(
    () => ({
      total: documents.length,
      active: documents.filter((document) => document.status !== "ARCHIVED").length,
      inWorkflow: documents.filter((document) => workflows.some((workflow) => workflow.document === document.id && !workflow.completed)).length,
    }),
    [documents, workflows],
  );

  async function handleDownload() {
    if (!selectedDocumentId || !selectedDocumentSummary) {
      return;
    }

    try {
      const url = await downloadDocument(selectedDocumentId).unwrap();
      const fileName = selectedDocument?.file_name || `${selectedDocumentSummary.tracking_id}.pdf`;
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Document download started.");
    } catch (error) {
      toast.error("This document file is not available for download.");
      console.error(error);
    }
  }

  if (isLoading) {
    return <div className="p-8 text-slate-600">Loading outgoing documents...</div>;
  }

  if (isError) {
    return <div className="p-8 text-red-600">Unable to load outgoing documents.</div>;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[28px] bg-white p-6 shadow-sm md:col-span-2">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Outgoing Review Desk</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Review outgoing correspondence with live workflow and dispatch context</h1>
            <p className="mt-2 text-sm text-slate-500">
              This workspace now uses real outgoing documents, selected document details, workflow state, and action history from the backend.
            </p>

            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                className="w-full bg-transparent text-sm outline-none"
                placeholder="Search by tracking ID, recipient, title, or subject"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-sm text-slate-500">Outgoing records</div>
              <div className="mt-2 text-3xl font-semibold text-slate-900">{stats.total}</div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-sm text-slate-500">Active handling</div>
              <div className="mt-2 text-3xl font-semibold text-slate-900">{stats.active}</div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-sm text-slate-500">In workflow</div>
              <div className="mt-2 text-3xl font-semibold text-slate-900">{stats.inWorkflow}</div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[360px_1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Send className="h-4 w-4 text-slate-500" />
              <h2 className="text-lg font-semibold text-slate-900">Outgoing Queue</h2>
            </div>

            <div className="space-y-3">
              {filteredDocuments.map((document) => {
                const isSelected = document.id === selectedDocumentId;
                const workflow = workflows.find((item) => item.document === document.id);

                return (
                  <button
                    key={document.id}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-300"
                    }`}
                    onClick={() => setSelectedDocumentId(document.id)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs uppercase tracking-wide opacity-70">{document.tracking_id}</div>
                        <div className="mt-1 font-medium">{document.title}</div>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${isSelected ? "bg-white/10 text-white" : "bg-white text-slate-700"}`}>
                        {DOCUMENT_STATUS_LABELS[document.status] || document.status}
                      </span>
                    </div>
                    <div className={`mt-2 text-sm ${isSelected ? "text-slate-200" : "text-slate-500"}`}>
                      {document.receiver_name} · {formatDate(document.document_date)}
                    </div>
                    <div className={`mt-3 flex items-center justify-between text-xs ${isSelected ? "text-slate-300" : "text-slate-500"}`}>
                      <span>{PRIORITY_LABELS[document.priority] || document.priority}</span>
                      <span>{workflow && !workflow.completed ? "Workflow active" : "No active workflow"}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedDocumentSummary && selectedDocument ? (
            <div className="space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Tracking ID</p>
                    <h2 className="mt-1 text-2xl font-semibold text-slate-900">{selectedDocument.tracking_id}</h2>
                    <p className="mt-2 text-slate-600">{selectedDocument.title}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {DOCUMENT_STATUS_LABELS[selectedDocument.status] || selectedDocument.status}
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {PRIORITY_LABELS[selectedDocument.priority] || selectedDocument.priority}
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Subject</p>
                    <p className="mt-2 text-sm text-slate-700">{selectedDocument.subject}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Document Type</p>
                    <p className="mt-2 text-sm text-slate-700">
                      {selectedDocument.document_type?.name || selectedDocument.document_type_name || "Not specified"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Recipient</p>
                    <p className="mt-2 text-sm text-slate-700">{selectedDocument.receiver_name}</p>
                    <p className="text-xs text-slate-500">{selectedDocument.receiver_organization || "Direct recipient"}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Sender</p>
                    <p className="mt-2 text-sm text-slate-700">{selectedDocument.sender_name}</p>
                    <p className="text-xs text-slate-500">{selectedDocument.sender_organization || "No organization"}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Document Date</p>
                    <p className="mt-2 text-sm text-slate-700">{formatDate(selectedDocument.document_date)}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Due Date</p>
                    <p className="mt-2 text-sm text-slate-700">{formatDate(selectedDocument.due_date || undefined)}</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-white disabled:opacity-60"
                    disabled={downloading || !selectedDocument.document_file}
                    onClick={handleDownload}
                  >
                    <Download className="h-4 w-4" />
                    {downloading ? "Preparing..." : "Download File"}
                  </button>
                </div>

                <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                  <FileText className="mx-auto h-12 w-12 text-slate-400" />
                  <p className="mt-4 text-sm font-medium text-slate-700">
                    {selectedDocument.document_file ? "Attachment is available for secure download." : "No file has been attached yet."}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {selectedDocument.document_file
                      ? "Use the download action above to open the official outgoing file from the backend."
                      : "This outgoing record exists in metadata only until a file is uploaded."}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2">
                    <Workflow className="h-4 w-4 text-slate-500" />
                    <h3 className="text-lg font-semibold text-slate-900">Workflow Context</h3>
                  </div>
                  {relatedWorkflow ? (
                    <div className="mt-4 space-y-3 text-sm text-slate-600">
                      <div>
                        Template
                        <div className="font-medium text-slate-900">{relatedWorkflow.workflow_template_name}</div>
                      </div>
                      <div>
                        Started
                        <div className="font-medium text-slate-900">{formatDateTime(relatedWorkflow.started_at)}</div>
                      </div>
                      <div>
                        Current step
                        <div className="font-medium text-slate-900">
                          {relatedWorkflow.current_step
                            ? `${relatedWorkflow.current_step.step_order}. ${relatedWorkflow.current_step.step_type}`
                            : "Completed"}
                        </div>
                      </div>
                      <div>
                        Department
                        <div className="font-medium text-slate-900">
                          {relatedWorkflow.current_step?.department_name || "Archive"}
                        </div>
                      </div>
                      <div>
                        State
                        <div className="font-medium text-slate-900">{relatedWorkflow.completed ? "Completed" : "In Progress"}</div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-slate-500">No workflow has been started for this outgoing document yet.</p>
                  )}
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-slate-900">Workflow Activity</h3>
                  <p className="mt-1 text-sm text-slate-500">Recent actions recorded for this document workflow.</p>
                  <div className="mt-5 space-y-3">
                    {workflowActions.length > 0 ? (
                      workflowActions.map((action) => (
                        <div key={action.id} className="rounded-2xl bg-slate-50 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <div className="font-medium text-slate-900">{action.action}</div>
                              <div className="text-sm text-slate-500">
                                {action.performed_by_name || "System"} · {formatDateTime(action.performed_at)}
                              </div>
                            </div>
                            <span className="rounded-full bg-white px-2.5 py-1 text-xs text-slate-700">
                              {action.step_details
                                ? `Step ${action.step_details.step_order}`
                                : "No step"}
                            </span>
                          </div>
                          <p className="mt-3 text-sm text-slate-600">{action.comment || "No comment provided."}</p>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                        No workflow actions recorded yet for this document.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
              No outgoing document matches the current search.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
