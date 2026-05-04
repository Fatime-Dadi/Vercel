"use client";

import { Plus, Search, Send } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useCreateDocumentMutation,
  useGetDocumentTypesQuery,
  useGetDocumentsQuery,
} from "@/lib/redux/slices/DocumentSlice";
import { DOCUMENT_STATUS_LABELS, PRIORITY_LABELS, formatDate } from "@/lib/admin";
import type { DocumentCreatePayload, DocumentPriority } from "@/lib/redux/types";

type OutgoingFormState = {
  title: string;
  subject: string;
  reference_number: string;
  sender_name: string;
  sender_organization: string;
  receiver_name: string;
  receiver_organization: string;
  receiver_email: string;
  document_date: string;
  due_date: string;
  document_type_id: string;
  priority: DocumentPriority;
  document_file: File | null;
};

const initialOutgoingForm: OutgoingFormState = {
  title: "",
  subject: "",
  reference_number: "",
  sender_name: "Registry Office",
  sender_organization: "DGIT",
  receiver_name: "",
  receiver_organization: "",
  receiver_email: "",
  document_date: "",
  due_date: "",
  document_type_id: "",
  priority: "MEDIUM",
  document_file: null,
};

function CreateOutgoingModal({
  onClose,
  onSubmit,
  loading,
  documentTypes,
}: {
  onClose: () => void;
  onSubmit: (payload: DocumentCreatePayload) => Promise<void>;
  loading: boolean;
  documentTypes: Array<{ id: number; name: string }>;
}) {
  const [form, setForm] = useState<OutgoingFormState>(initialOutgoingForm);

  async function handleSubmit() {
    if (!form.title || !form.subject || !form.receiver_name || !form.document_date || !form.document_type_id) {
      toast.error("Complete the required outgoing fields.");
      return;
    }

    await onSubmit({
      title: form.title,
      subject: form.subject,
      reference_number: form.reference_number,
      mail_direction: "OUTGOING",
      sender_name: form.sender_name,
      sender_organization: form.sender_organization,
      receiver_name: form.receiver_name,
      receiver_organization: form.receiver_organization,
      receiver_email: form.receiver_email,
      document_date: form.document_date,
      due_date: form.due_date || undefined,
      document_type_id: Number(form.document_type_id),
      priority: form.priority,
      status: "DRAFT",
      document_file: form.document_file,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl">
        <h2 className="text-xl font-semibold text-slate-900">Create Outgoing Document</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none" placeholder="Title" value={form.title} onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))} />
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none" placeholder="Reference number" value={form.reference_number} onChange={(e) => setForm((s) => ({ ...s, reference_number: e.target.value }))} />
          <textarea className="min-h-28 rounded-2xl border border-slate-200 px-4 py-3 outline-none md:col-span-2" placeholder="Subject" value={form.subject} onChange={(e) => setForm((s) => ({ ...s, subject: e.target.value }))} />
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none" placeholder="Recipient name" value={form.receiver_name} onChange={(e) => setForm((s) => ({ ...s, receiver_name: e.target.value }))} />
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none" placeholder="Recipient organization" value={form.receiver_organization} onChange={(e) => setForm((s) => ({ ...s, receiver_organization: e.target.value }))} />
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none" placeholder="Recipient email" value={form.receiver_email} onChange={(e) => setForm((s) => ({ ...s, receiver_email: e.target.value }))} />
          <input type="date" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none" value={form.document_date} onChange={(e) => setForm((s) => ({ ...s, document_date: e.target.value }))} />
          <input type="date" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none" value={form.due_date} onChange={(e) => setForm((s) => ({ ...s, due_date: e.target.value }))} />
          <select className="rounded-2xl border border-slate-200 px-4 py-3 outline-none" value={form.document_type_id} onChange={(e) => setForm((s) => ({ ...s, document_type_id: e.target.value }))}>
            <option value="">Select document type</option>
            {documentTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
          <select className="rounded-2xl border border-slate-200 px-4 py-3 outline-none" value={form.priority} onChange={(e) => setForm((s) => ({ ...s, priority: e.target.value as DocumentPriority }))}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-500 md:col-span-2">
            <Send className="h-4 w-4" />
            <span>{form.document_file ? form.document_file.name : "Attach outgoing file"}</span>
            <input type="file" className="hidden" onChange={(e) => setForm((s) => ({ ...s, document_file: e.target.files?.[0] ?? null }))} />
          </label>
        </div>
        <div className="mt-6 flex gap-3">
          <button className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-slate-700" onClick={onClose}>
            Cancel
          </button>
          <button className="flex-1 rounded-2xl bg-slate-900 px-4 py-3 text-white" disabled={loading} onClick={handleSubmit}>
            {loading ? "Saving..." : "Create Outgoing"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RegistryOutgoingDocumentsPage() {
  const { data: documentTypes = [] } = useGetDocumentTypesQuery();
  const { data: documents = [], refetch } = useGetDocumentsQuery({ mail_direction: "OUTGOING", ordering: "-created_at" });
  const [createDocument, { isLoading }] = useCreateDocumentMutation();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const filteredDocuments = useMemo(() => {
    const query = search.toLowerCase();
    return documents.filter(
      (document) =>
        document.tracking_id.toLowerCase().includes(query) ||
        document.receiver_name.toLowerCase().includes(query) ||
        document.subject.toLowerCase().includes(query),
    );
  }, [documents, search]);

  async function handleCreate(payload: DocumentCreatePayload) {
    try {
      await createDocument(payload).unwrap();
      toast.success("Outgoing document created.");
      setOpen(false);
      refetch();
    } catch (error) {
      toast.error("Failed to create outgoing document.");
      console.error(error);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Outgoing Registry</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Prepare and dispatch outgoing correspondence</h1>
            <p className="mt-2 text-sm text-slate-500">Creates outgoing document records directly in the backend and keeps the dispatch register live.</p>
          </div>
          <button className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-white" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            New Outgoing Draft
          </button>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input className="w-full bg-transparent text-sm outline-none" placeholder="Search by tracking ID, recipient, or subject" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-medium">Tracking ID</th>
                <th className="py-3 pr-4 font-medium">Recipient</th>
                <th className="py-3 pr-4 font-medium">Subject</th>
                <th className="py-3 pr-4 font-medium">Priority</th>
                <th className="py-3 pr-4 font-medium">Status</th>
                <th className="py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocuments.map((document) => (
                <tr key={document.id} className="border-b border-slate-100">
                  <td className="py-3 pr-4 font-medium text-slate-900">{document.tracking_id}</td>
                  <td className="py-3 pr-4 text-slate-700">
                    <div>{document.receiver_name}</div>
                    <div className="text-xs text-slate-500">{document.receiver_organization || "Direct recipient"}</div>
                  </td>
                  <td className="py-3 pr-4 text-slate-700">{document.subject}</td>
                  <td className="py-3 pr-4 text-slate-600">{PRIORITY_LABELS[document.priority] || document.priority}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {DOCUMENT_STATUS_LABELS[document.status] || document.status}
                    </span>
                  </td>
                  <td className="py-3 text-slate-600">{formatDate(document.document_date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {open ? (
        <CreateOutgoingModal
          onClose={() => setOpen(false)}
          onSubmit={handleCreate}
          loading={isLoading}
          documentTypes={documentTypes.map((type) => ({ id: type.id, name: type.name }))}
        />
      ) : null}
    </main>
  );
}
