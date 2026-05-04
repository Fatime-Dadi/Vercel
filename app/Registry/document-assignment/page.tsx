"use client";

import { Send, UserCheck, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useGetAllUsersQuery } from "@/lib/redux/slices/AuthSlice";
import { useGetDepartmentsQuery } from "@/lib/redux/slices/DepartmentSlice";
import {
  useAssignDocumentMutation,
  useGetDocumentsQuery,
} from "@/lib/redux/slices/DocumentSlice";
import { DOCUMENT_STATUS_LABELS, PRIORITY_LABELS, formatDateTime } from "@/lib/admin";

export default function RegistryDocumentAssignmentPage() {
  const { data: departments = [] } = useGetDepartmentsQuery({ active: true });
  const { data: staffUsers = [] } = useGetAllUsersQuery({ role: "Staff", active: true });
  const { data: documents = [], refetch } = useGetDocumentsQuery({ ordering: "-created_at" });
  const [assignDocument, { isLoading }] = useAssignDocumentMutation();
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedDocument, setSelectedDocument] = useState<number | null>(null);
  const [assignmentNote, setAssignmentNote] = useState("");

  const filteredStaff = useMemo(
    () => staffUsers.filter((user) => !selectedDepartment || user.department === selectedDepartment),
    [selectedDepartment, staffUsers],
  );

  const assignableDocuments = useMemo(
    () => documents.filter((document) => document.status !== "ARCHIVED"),
    [documents],
  );

  async function handleAssign() {
    if (!selectedDocument || !selectedUser) {
      toast.error("Select a document and a staff user first.");
      return;
    }

    try {
      await assignDocument({
        documentId: selectedDocument,
        assigned_to: Number(selectedUser),
        assignment_note: assignmentNote,
      }).unwrap();
      toast.success("Document assigned successfully.");
      setAssignmentNote("");
      refetch();
    } catch (error) {
      toast.error("Failed to assign document.");
      console.error(error);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[28px] bg-white p-6 shadow-sm md:col-span-2">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Assignment Console</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Assign documents to departmental staff with department-aware routing</h1>
            <p className="mt-2 text-sm text-slate-500">
              Registry can now assign or reassign documents directly to active staff members, and each staff user sees only their own queue.
            </p>
          </div>
          <div className="grid gap-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-sm text-slate-500">Active staff users</div>
              <div className="mt-2 text-3xl font-semibold text-slate-900">{staffUsers.length}</div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-sm text-slate-500">Departments</div>
              <div className="mt-2 text-3xl font-semibold text-slate-900">{departments.length}</div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[400px_1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-slate-500" />
              <h2 className="text-lg font-semibold text-slate-900">Assign Document</h2>
            </div>

            <div className="mt-5 space-y-4">
              <select
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                value={selectedDepartment}
                onChange={(event) => {
                  setSelectedDepartment(event.target.value);
                  setSelectedUser("");
                }}
              >
                <option value="">All departments</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>

              <select
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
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

              <select
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                value={selectedDocument ?? ""}
                onChange={(event) => setSelectedDocument(Number(event.target.value))}
              >
                <option value="">Select document</option>
                {assignableDocuments.map((document) => (
                  <option key={document.id} value={document.id}>
                    {document.tracking_id} - {document.title}
                  </option>
                ))}
              </select>

              <textarea
                className="min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                placeholder="Assignment note"
                value={assignmentNote}
                onChange={(event) => setAssignmentNote(event.target.value)}
              />

              <button
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-white disabled:opacity-60"
                disabled={isLoading}
                onClick={handleAssign}
              >
                <Send className="h-4 w-4" />
                {isLoading ? "Assigning..." : "Assign Document"}
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <Users className="h-4 w-4 text-slate-500" />
              <h2 className="text-lg font-semibold text-slate-900">Assignment Overview</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-3 pr-4 font-medium">Document</th>
                    <th className="py-3 pr-4 font-medium">Assigned User</th>
                    <th className="py-3 pr-4 font-medium">Department</th>
                    <th className="py-3 pr-4 font-medium">Priority</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 font-medium">Assigned At</th>
                  </tr>
                </thead>
                <tbody>
                  {assignableDocuments.map((document) => (
                    <tr key={document.id} className="border-b border-slate-100">
                      <td className="py-4 pr-4">
                        <div className="font-medium text-slate-900">{document.tracking_id}</div>
                        <div className="text-xs text-slate-500">{document.title}</div>
                      </td>
                      <td className="py-4 pr-4 text-slate-700">{document.assigned_to_name || "Unassigned"}</td>
                      <td className="py-4 pr-4 text-slate-600">{document.assigned_department_name || "Unassigned"}</td>
                      <td className="py-4 pr-4 text-slate-600">{PRIORITY_LABELS[document.priority] || document.priority}</td>
                      <td className="py-4 pr-4">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {DOCUMENT_STATUS_LABELS[document.status] || document.status}
                        </span>
                      </td>
                      <td className="py-4 text-slate-600">{formatDateTime(document.assigned_at || document.updated_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
