'use client';

import { useGetAllUsersQuery, useGetCurrentUserQuery } from '@/lib/redux/slices/AuthSlice';
import {
  useDownloadDocumentMutation,
  useGetDocumentByIdQuery,
  useGetDocumentQrCodeMutation,
  useGetDocumentsQuery,
  useResolveDocumentMutation,
} from '@/lib/redux/slices/DocumentSlice';
import { DOCUMENT_STATUS_LABELS, PRIORITY_LABELS, formatDate, formatDateTime } from '@/lib/admin';
import { Download, QrCode, Search, Send, Upload } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

const initialActionForm = {
  resolution_notes: '',
  resolution_file: null as File | null,
  forward_to: '',
};

export default function DepartmentAssignedDocumentsPage() {
  const { data: currentUser } = useGetCurrentUserQuery();
  const { data: staffUsers = [] } = useGetAllUsersQuery({ role: 'Staff', active: true });
  const { data: documents = [], isLoading, isError } = useGetDocumentsQuery({
    assigned_to_me: true,
    ordering: '-assigned_at',
  });
  const [downloadDocument] = useDownloadDocumentMutation();
  const [getQrCode] = useGetDocumentQrCodeMutation();
  const [resolveDocument, { isLoading: isSubmitting }] = useResolveDocumentMutation();
  const [search, setSearch] = useState('');
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(null);
  const [actionForm, setActionForm] = useState(initialActionForm);
  const deferredSearch = useDeferredValue(search);

  const filteredDocuments = useMemo(() => {
    const query = deferredSearch.toLowerCase().trim();
    if (!query) return documents;
    return documents.filter(
      (document) =>
        document.tracking_id.toLowerCase().includes(query) ||
        document.title.toLowerCase().includes(query) ||
        document.subject.toLowerCase().includes(query) ||
        (document.sender_name || '').toLowerCase().includes(query)
    );
  }, [documents, deferredSearch]);

  useEffect(() => {
    if (!filteredDocuments.length) {
      setSelectedDocumentId(null);
      return;
    }
    setSelectedDocumentId((current) =>
      current && filteredDocuments.some((document) => document.id === current) ? current : filteredDocuments[0].id
    );
  }, [filteredDocuments]);

  const selectedDocument = filteredDocuments.find((document) => document.id === selectedDocumentId);
  const { data: selectedDocumentDetail } = useGetDocumentByIdQuery(selectedDocumentId ?? 0, {
    skip: !selectedDocumentId,
  });

  const forwardCandidates = useMemo(
    () => staffUsers.filter((user) => user.id !== currentUser?.id),
    [staffUsers, currentUser?.id]
  );

  const downloadFile = (url: string, filename: string) => {
    const anchor = document.createElement('a');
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
      toast.success('Original document download started.');
    } catch {
      toast.error('The original file is not available for download.');
    }
  };

  const handleDownloadQr = async () => {
    if (!selectedDocumentId || !selectedDocumentDetail) return;
    try {
      const url = await getQrCode(selectedDocumentId).unwrap();
      downloadFile(url, `${selectedDocumentDetail.tracking_id}-qr.png`);
      toast.success('QR code download started.');
    } catch {
      toast.error('The QR code is not available yet for this document.');
    }
  };

  const handleSendToAdmin = async () => {
    if (!selectedDocumentId || !actionForm.resolution_file) {
      toast.error('Upload the resolved document before sending it to admin.');
      return;
    }

    try {
      await resolveDocument({
        documentId: selectedDocumentId,
        data: {
          resolution_file: actionForm.resolution_file,
          resolution_notes: actionForm.resolution_notes,
        },
      }).unwrap();
      toast.success('Resolved document sent to admin for signature.');
      setActionForm(initialActionForm);
    } catch {
      toast.error('We could not send the resolved document to admin.');
    }
  };

  const handleForward = async () => {
    if (!selectedDocumentId || !actionForm.forward_to) {
      toast.error('Choose the staff member who should receive this document next.');
      return;
    }

    try {
      await resolveDocument({
        documentId: selectedDocumentId,
        data: {
          resolution_file: actionForm.resolution_file,
          resolution_notes: actionForm.resolution_notes,
          forward_to: Number(actionForm.forward_to),
        },
      }).unwrap();
      toast.success('Document forwarded to the next department staff member.');
      setActionForm(initialActionForm);
    } catch {
      toast.error('We could not forward the document.');
    }
  };

  if (isLoading) {
    return <div className="p-8 text-slate-600">Loading your assigned documents...</div>;
  }

  if (isError) {
    return <div className="p-8 text-red-600">Unable to load assigned documents.</div>;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[28px] bg-white p-6 shadow-sm md:col-span-2">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Department Resolution Desk</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Download, resolve, forward, and complete public submissions</h1>
            <p className="mt-2 text-sm text-slate-500">
              Each assigned document keeps its tracking ID, QR code, original file, and final resolution history.
            </p>

            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                className="w-full bg-transparent text-sm outline-none"
                placeholder="Search by tracking ID, title, subject, or sender"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm text-slate-500">My active queue</div>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{filteredDocuments.length}</p>
            <p className="mt-2 text-sm text-slate-500">{currentUser?.username || 'Staff user'} · {currentUser?.department_name || 'No department'}</p>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[360px_1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="space-y-3">
              {filteredDocuments.map((document) => {
                const isSelected = document.id === selectedDocumentId;
                return (
                  <button
                    key={document.id}
                    type="button"
                    onClick={() => setSelectedDocumentId(document.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs uppercase tracking-wide opacity-70">{document.tracking_id}</div>
                    <div className="mt-2 font-medium">{document.title}</div>
                    <div className={`mt-2 text-sm ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                      {document.sender_name} · {formatDate(document.document_date)}
                    </div>
                    <div className={`mt-3 flex items-center justify-between text-xs ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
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
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {DOCUMENT_STATUS_LABELS[selectedDocumentDetail.status] || selectedDocumentDetail.status}
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {PRIORITY_LABELS[selectedDocumentDetail.priority] || selectedDocumentDetail.priority}
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <DetailCard label="Sender" value={selectedDocumentDetail.sender_name} />
                  <DetailCard label="Organization" value={selectedDocumentDetail.sender_organization || 'Not provided'} />
                  <DetailCard label="Sender email" value={selectedDocumentDetail.sender_email || 'Not provided'} />
                  <DetailCard label="Requested department" value={selectedDocumentDetail.assigned_department_name || 'Not assigned'} />
                  <DetailCard label="Received" value={formatDateTime(selectedDocumentDetail.created_at)} />
                  <DetailCard label="Due date" value={formatDate(selectedDocumentDetail.due_date || undefined)} />
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-white" onClick={handleDownloadOriginal}>
                    <Download className="h-4 w-4" />
                    Download original
                  </button>
                  <button className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-700" onClick={handleDownloadQr}>
                    <QrCode className="h-4 w-4" />
                    Download QR
                  </button>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900">Resolution and routing</h3>
                <p className="mt-2 text-sm text-slate-500">
                  Upload the resolved file, then either forward the case to another department user or send it to admin for signature and sender notification.
                </p>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <label className="block md:col-span-2">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Resolved document</span>
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-slate-900 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800"
                        onChange={(event) =>
                          setActionForm((current) => ({
                            ...current,
                            resolution_file: event.target.files?.[0] ?? null,
                          }))
                        }
                      />
                      {actionForm.resolution_file ? (
                        <p className="mt-3 text-sm text-slate-700">Selected file: {actionForm.resolution_file.name}</p>
                      ) : null}
                    </div>
                  </label>

                  <label className="block md:col-span-2">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Resolution note</span>
                    <textarea
                      value={actionForm.resolution_notes}
                      onChange={(event) =>
                        setActionForm((current) => ({ ...current, resolution_notes: event.target.value }))
                      }
                      className="landing-input min-h-[120px] resize-none"
                      placeholder="Summarize the action taken, findings, or why this case should move to another department."
                    />
                  </label>

                  <label className="block md:col-span-2">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Forward to another department staff user</span>
                    <select
                      value={actionForm.forward_to}
                      onChange={(event) =>
                        setActionForm((current) => ({ ...current, forward_to: event.target.value }))
                      }
                      className="landing-input"
                    >
                      <option value="">Do not forward</option>
                      {forwardCandidates.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.username} - {user.department_name || 'No department'}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleForward}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-700 disabled:opacity-60"
                  >
                    <Upload className="h-4 w-4" />
                    Forward to department
                  </button>
                  <button
                    type="button"
                    onClick={handleSendToAdmin}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-white disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    Send resolved file to admin
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
              No assigned document matches the current search.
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
