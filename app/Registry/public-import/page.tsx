"use client";

import { useGetAllUsersQuery } from "@/lib/redux/slices/AuthSlice";
import { useGetDepartmentsQuery } from "@/lib/redux/slices/DepartmentSlice";
import {
  useAssignDocumentMutation,
  useDownloadDocumentMutation,
  useGetDocumentByIdQuery,
  useGetDocumentQrCodeMutation,
  useGetDocumentsQuery,
} from "@/lib/redux/slices/DocumentSlice";
import { DOCUMENT_STATUS_LABELS, PRIORITY_LABELS, formatDateTime } from "@/lib/admin";
import { Download, Inbox, QrCode, Send, Users } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

export default function RegistryPublicImportPage() {
  const { data: departments = [] } = useGetDepartmentsQuery({ active: true });
  const { data: staffUsers = [] } = useGetAllUsersQuery({ role: "Staff", active: true });
  const { data: documents = [], isLoading, isError, refetch } = useGetDocumentsQuery({
    public_submission: true,
    ordering: "-created_at",
  });
  const [downloadDocument] = useDownloadDocumentMutation();
  const [downloadQrCode] = useGetDocumentQrCodeMutation();
  const [assignDocument, { isLoading: isAssigning }] = useAssignDocumentMutation();
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [assignmentNote, setAssignmentNote] = useState("");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const filteredDocuments = useMemo(() => {
    const query = deferredSearch.toLowerCase().trim();
    const baseDocuments = documents.filter((document) => document.public_submission);

    if (!query) {
      return baseDocuments;
    }

    return baseDocuments.filter(
      (document) =>
        document.tracking_id.toLowerCase().includes(query) ||
        document.title.toLowerCase().includes(query) ||
        document.subject.toLowerCase().includes(query) ||
        (document.sender_name || "").toLowerCase().includes(query),
    );
  }, [deferredSearch, documents]);

  useEffect(() => {
    if (!filteredDocuments.length) {
      setSelectedDocumentId(null);
      return;
    }

    setSelectedDocumentId((current) =>
      current && filteredDocuments.some((document) => document.id === current) ? current : filteredDocuments[0].id,
    );
  }, [filteredDocuments]);
  const { data: selectedDocumentDetail } = useGetDocumentByIdQuery(selectedDocumentId ?? 0, {
    skip: !selectedDocumentId,
  });

  useEffect(() => {
    if (selectedDocumentDetail?.assigned_department) {
      setSelectedDepartment(String(selectedDocumentDetail.assigned_department));
    }
  }, [selectedDocumentDetail?.assigned_department]);

  const filteredStaff = useMemo(
    () => staffUsers.filter((user) => !selectedDepartment || String(user.department) === selectedDepartment),
    [selectedDepartment, staffUsers],
  );

  const registryQueue = useMemo(
    () => filteredDocuments.filter((document) => document.status !== "COMPLETED"),
    [filteredDocuments],
  );

  const downloadFile = (url: string, filename: string) => {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleDownloadOriginal = async () => {
    if (!selectedDocumentId || !selectedDocumentDetail) return;

    try {
      const url = await downloadDocument(selectedDocumentId).unwrap();
      downloadFile(url, selectedDocumentDetail.file_name || `${selectedDocumentDetail.tracking_id}.pdf`);
      toast.success("Original document download started.");
    } catch {
      toast.error("The original document is not available.");
    }
  };

  const handleDownloadQr = async () => {
    if (!selectedDocumentId || !selectedDocumentDetail) return;

    try {
      const url = await downloadQrCode(selectedDocumentId).unwrap();
      downloadFile(url, `${selectedDocumentDetail.tracking_id}-qr.png`);
      toast.success("QR code download started.");
    } catch {
      toast.error("This document does not have a QR code yet.");
    }
  };

  const handleAssign = async () => {
    if (!selectedDocumentId || !selectedUser) {
      toast.error("Select a public submission and choose the responsible staff user.");
      return;
    }

    try {
      const response = await assignDocument({
        documentId: selectedDocumentId,
        assigned_to: Number(selectedUser),
        assignment_note: assignmentNote,
      }).unwrap();
      toast.success(response.message || "Document assigned successfully.");
      setAssignmentNote("");
      setSelectedUser("");
      refetch();
    } catch {
      toast.error("We could not assign this public submission.");
    }
  };

  if (isLoading) {
    return <div className="p-8 text-slate-600">Loading public submissions...</div>;
  }

  if (isError) {
    return <div className="p-8 text-rose-600">Unable to load the registry public intake queue.</div>;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[28px] bg-slate-900 p-6 text-white md:col-span-2">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-300">Registry Public Intake</p>
            <h1 className="mt-3 text-3xl font-semibold">
              Receive public submissions, verify them, and assign them into the right department workflow
            </h1>
            <p className="mt-3 max-w-3xl text-sm text-slate-300">
              Every public document arrives with a tracking ID and QR code. Registry remains the intake control
              point before the responsible department begins work.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-sm text-slate-500">Active public queue</div>
            <div className="mt-2 text-3xl font-semibold text-slate-900">{registryQueue.length}</div>
            <p className="mt-2 text-sm text-slate-500">
              {departments.length} departments and {staffUsers.length} active staff available for assignment
            </p>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[360px_1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <input
                className="w-full bg-transparent text-sm outline-none"
                placeholder="Search tracking ID, title, subject, or sender"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="mt-4 space-y-3">
              {filteredDocuments.map((document) => {
                const isSelected = document.id === selectedDocumentId;
                return (
                  <button
                    key={document.id}
                    type="button"
                    onClick={() => setSelectedDocumentId(document.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-300"
                    }`}
                  >
                    <div className="text-xs uppercase tracking-wide opacity-70">{document.tracking_id}</div>
                    <div className="mt-2 font-medium">{document.title}</div>
                    <div className={`mt-2 text-sm ${isSelected ? "text-slate-300" : "text-slate-500"}`}>
                      {document.sender_name} Â· {document.assigned_department_name || "No target department"}
                    </div>
                    <div className={`mt-3 flex items-center justify-between text-xs ${isSelected ? "text-slate-300" : "text-slate-500"}`}>
                      <span>{PRIORITY_LABELS[document.priority] || document.priority}</span>
                      <span>{DOCUMENT_STATUS_LABELS[document.status] || document.status}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedDocumentDetail ? (
            <div className="space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Tracking ID</p>
                    <h2 className="mt-1 text-2xl font-semibold text-slate-900">{selectedDocumentDetail.tracking_id}</h2>
                    <p className="mt-2 text-slate-600">{selectedDocumentDetail.subject}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    {DOCUMENT_STATUS_LABELS[selectedDocumentDetail.status] || selectedDocumentDetail.status}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <DetailCard label="Sender" value={selectedDocumentDetail.sender_name} />
                  <DetailCard label="Sender email" value={selectedDocumentDetail.sender_email || "Not provided"} />
                  <DetailCard label="Sender organization" value={selectedDocumentDetail.sender_organization || "Not provided"} />
                  <DetailCard label="Requested department" value={selectedDocumentDetail.assigned_department_name || "Not set"} />
                  <DetailCard label="Submitted at" value={formatDateTime(selectedDocumentDetail.created_at)} />
                  <DetailCard label="Priority" value={PRIORITY_LABELS[selectedDocumentDetail.priority] || selectedDocumentDetail.priority} />
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-white"
                    onClick={handleDownloadOriginal}
                  >
                    <Download className="h-4 w-4" />
                    Download original
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-700"
                    onClick={handleDownloadQr}
                  >
                    <QrCode className="h-4 w-4" />
                    Download QR
                  </button>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-slate-900 p-3 text-white">
                    <Inbox className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">Registry assignment</h3>
                    <p className="text-sm text-slate-500">
                      Confirm the receiving department, choose the responsible staff member, and route the case into active resolution.
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Department</span>
                    <select
                      className="landing-input"
                      value={selectedDepartment}
                      onChange={(event) => {
                        setSelectedDepartment(event.target.value);
                        setSelectedUser("");
                      }}
                    >
                      <option value="">Select department</option>
                      {departments.map((department) => (
                        <option key={department.id} value={department.id}>
                          {department.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Responsible staff user</span>
                    <select
                      className="landing-input"
                      value={selectedUser}
                      onChange={(event) => setSelectedUser(event.target.value)}
                    >
                      <option value="">Select staff user</option>
                      {filteredStaff.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.username} - {user.department_name || "No department"}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block md:col-span-2">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Registry note</span>
                    <textarea
                      className="landing-input min-h-[120px] resize-none"
                      placeholder="Add the intake note, special instruction, or routing explanation."
                      value={assignmentNote}
                      onChange={(event) => setAssignmentNote(event.target.value)}
                    />
                  </label>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleAssign}
                    disabled={isAssigning}
                    className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-white disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {isAssigning ? "Assigning..." : "Assign to department staff"}
                  </button>
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    <Users className="h-4 w-4" />
                    Registry remains the intake owner for traceability while staff handles the resolution.
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
              No public submission matches the current search.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function DetailCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-2 text-sm text-slate-700">{value}</p>
    </div>
  );
}
