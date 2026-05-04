"use client";

import { FilePlus2, FolderArchive, Pencil, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useCreateDocumentTypeMutation,
  useDeleteDocumentTypeMutation,
  useGetDocumentStatsQuery,
  useGetDocumentTypesQuery,
  useGetDocumentsQuery,
  useUpdateDocumentTypeMutation,
} from "@/lib/redux/slices/DocumentSlice";
import { DOCUMENT_STATUS_LABELS, PRIORITY_LABELS, formatDate } from "@/lib/admin";
import type { DocumentType } from "@/lib/redux/types";

type TypeFormState = {
  name: string;
  code: string;
  description: string;
};

function TypeModal({
  title,
  initialValue,
  onClose,
  onSubmit,
  loading,
}: {
  title: string;
  initialValue: TypeFormState;
  onClose: () => void;
  onSubmit: (value: TypeFormState) => Promise<void>;
  loading: boolean;
}) {
  const [form, setForm] = useState<TypeFormState>(initialValue);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
        <div className="mt-5 space-y-4">
          <input
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
            placeholder="Type name"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          />
          <input
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 uppercase outline-none"
            placeholder="Code"
            value={form.code}
            onChange={(event) => setForm((current) => ({ ...current, code: event.target.value.toUpperCase() }))}
          />
          <textarea
            className="min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
            placeholder="Description"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          />
        </div>
        <div className="mt-6 flex gap-3">
          <button className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-slate-700" onClick={onClose}>
            Cancel
          </button>
          <button className="flex-1 rounded-2xl bg-slate-900 px-4 py-3 text-white" disabled={loading} onClick={() => onSubmit(form)}>
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

const emptyType: TypeFormState = { name: "", code: "", description: "" };

export default function AdminDocumentsPage() {
  const { data: stats } = useGetDocumentStatsQuery();
  const { data: documentTypes = [], refetch: refetchTypes } = useGetDocumentTypesQuery();
  const { data: documents = [], refetch: refetchDocuments } = useGetDocumentsQuery({ ordering: "-created_at" });
  const [createType, { isLoading: creating }] = useCreateDocumentTypeMutation();
  const [updateType, { isLoading: updating }] = useUpdateDocumentTypeMutation();
  const [deleteType, { isLoading: deleting }] = useDeleteDocumentTypeMutation();
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingType, setEditingType] = useState<DocumentType | null>(null);

  const filteredDocuments = useMemo(() => {
    return documents.filter((document) => {
      const query = search.toLowerCase();
      return (
        document.tracking_id.toLowerCase().includes(query) ||
        document.title.toLowerCase().includes(query) ||
        document.reference_number.toLowerCase().includes(query)
      );
    });
  }, [documents, search]);

  async function handleCreate(values: TypeFormState) {
    try {
      await createType(values).unwrap();
      toast.success("Document type created.");
      setCreateOpen(false);
      refetchTypes();
    } catch (error) {
      toast.error("Failed to create document type.");
      console.error(error);
    }
  }

  async function handleUpdate(values: TypeFormState) {
    if (!editingType) {
      return;
    }

    try {
      await updateType({ id: editingType.id, data: values }).unwrap();
      toast.success("Document type updated.");
      setEditingType(null);
      refetchTypes();
    } catch (error) {
      toast.error("Failed to update document type.");
      console.error(error);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this document type?")) {
      return;
    }

    try {
      await deleteType(id).unwrap();
      toast.success("Document type deleted.");
      refetchTypes();
      refetchDocuments();
    } catch (error) {
      toast.error("Failed to delete document type.");
      console.error(error);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="grid gap-4 md:grid-cols-4">
          <div className="rounded-3xl bg-slate-900 p-6 text-white md:col-span-2">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-300">Document Administration</p>
            <h1 className="mt-3 text-3xl font-semibold">Registration, classification, and lifecycle controls</h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-300">
              Use this workspace to monitor system volume and maintain the active document taxonomy.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total documents</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{stats?.total_documents ?? 0}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Pending processing</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{stats?.pending_documents ?? 0}</p>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Document Types</h2>
                <p className="text-sm text-slate-500">These values feed registration and reporting flows.</p>
              </div>
              <button
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-white"
                onClick={() => setCreateOpen(true)}
              >
                <FilePlus2 className="h-4 w-4" />
                Add Type
              </button>
            </div>
            <div className="mt-5 space-y-3">
              {documentTypes.map((type) => (
                <div key={type.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-slate-900">{type.name}</h3>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                          {type.code}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-500">{type.description || "No description provided."}</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="rounded-xl border border-slate-200 p-2" onClick={() => setEditingType(type)}>
                        <Pencil className="h-4 w-4 text-slate-700" />
                      </button>
                      <button className="rounded-xl border border-rose-200 p-2" disabled={deleting} onClick={() => handleDelete(type.id)}>
                        <Trash2 className="h-4 w-4 text-rose-700" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Latest Registered Documents</h2>
                <p className="text-sm text-slate-500">Live list of the newest records entering the platform.</p>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  className="bg-transparent text-sm outline-none"
                  placeholder="Search tracking ID, title, reference"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-3 pr-4 font-medium">Tracking ID</th>
                    <th className="py-3 pr-4 font-medium">Title</th>
                    <th className="py-3 pr-4 font-medium">Priority</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocuments.slice(0, 10).map((document) => (
                    <tr key={document.id} className="border-b border-slate-100">
                      <td className="py-3 pr-4 font-medium text-slate-900">{document.tracking_id}</td>
                      <td className="py-3 pr-4">
                        <div className="text-slate-900">{document.title}</div>
                        <div className="text-xs text-slate-500">{document.reference_number}</div>
                      </td>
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
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-slate-700">
                  <FolderArchive className="h-4 w-4" />
                  <span className="text-sm font-medium">Archived</span>
                </div>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{documents.filter((item) => item.status === "ARCHIVED").length}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-slate-700">
                  <FilePlus2 className="h-4 w-4" />
                  <span className="text-sm font-medium">Incoming</span>
                </div>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{stats?.incoming_mail ?? 0}</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {createOpen ? (
        <TypeModal title="Create document type" initialValue={emptyType} onClose={() => setCreateOpen(false)} onSubmit={handleCreate} loading={creating} />
      ) : null}

      {editingType ? (
        <TypeModal
          title="Edit document type"
          initialValue={{ name: editingType.name, code: editingType.code, description: editingType.description }}
          onClose={() => setEditingType(null)}
          onSubmit={handleUpdate}
          loading={updating}
        />
      ) : null}
    </main>
  );
}
