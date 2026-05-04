'use client';

import {
  useDownloadDocumentMutation,
  useFinalizePublicDocumentMutation,
  useGetDocumentByIdQuery,
  useGetDocumentQrCodeMutation,
  useGetDocumentsQuery,
} from '@/lib/redux/slices/DocumentSlice';
import { DOCUMENT_STATUS_LABELS, formatDateTime } from '@/lib/admin';
import { Download, Mail, PenSquare, QrCode, Send } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

const initialFinalizeForm = {
  signature_note: '',
  signed_file: null as File | null,
};

export default function AdminPublicResolutionsPage() {
  const { data: documents = [], refetch } = useGetDocumentsQuery({
    public_submission: true,
    ordering: '-updated_at',
  });
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(null);
  const [finalizeForm, setFinalizeForm] = useState(initialFinalizeForm);
  const [downloadDocument] = useDownloadDocumentMutation();
  const [downloadQrCode] = useGetDocumentQrCodeMutation();
  const [finalizePublicDocument, { isLoading }] = useFinalizePublicDocumentMutation();

  const actionableDocuments = useMemo(
    () =>
      documents.filter((document) =>
        ['PENDING_ADMIN_SIGNATURE', 'COMPLETED', 'PROCESSING', 'RESOLVED'].includes(document.status)
      ),
    [documents]
  );

  useEffect(() => {
    if (!actionableDocuments.length) {
      setSelectedDocumentId(null);
      return;
    }
    setSelectedDocumentId((current) =>
      current && actionableDocuments.some((document) => document.id === current)
        ? current
        : actionableDocuments[0].id
    );
  }, [actionableDocuments]);

  const selectedDocument = actionableDocuments.find((document) => document.id === selectedDocumentId);
  const { data: selectedDocumentDetail } = useGetDocumentByIdQuery(selectedDocumentId ?? 0, {
    skip: !selectedDocumentId,
  });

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
      toast.error('The original file is not available.');
    }
  };

  const handleDownloadQr = async () => {
    if (!selectedDocumentId || !selectedDocumentDetail) return;
    try {
      const url = await downloadQrCode(selectedDocumentId).unwrap();
      downloadFile(url, `${selectedDocumentDetail.tracking_id}-qr.png`);
      toast.success('QR code download started.');
    } catch {
      toast.error('QR code is not available for this document yet.');
    }
  };

  const handleFinalize = async () => {
    if (!selectedDocumentId) return;
    try {
      const result = await finalizePublicDocument({
        documentId: selectedDocumentId,
        data: finalizeForm,
      }).unwrap();
      toast.success(result.message);
      setFinalizeForm(initialFinalizeForm);
      refetch();
    } catch {
      toast.error('We could not send the signed response to the sender.');
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-[28px] bg-slate-900 px-6 py-8 text-white shadow-xl">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-300">Public resolution desk</p>
          <h1 className="mt-3 text-3xl font-semibold">Review resolved public submissions, sign them, and send them back to the sender</h1>
          <p className="mt-3 max-w-3xl text-sm text-slate-300">
            Admin completes the last mile by reviewing the department’s resolved file, adding the signed final version, and emailing the response back to the public sender.
          </p>
        </section>

        <section className="grid gap-6 xl:grid-cols-[360px_1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="space-y-3">
              {actionableDocuments.map((document) => (
                <button
                  key={document.id}
                  type="button"
                  onClick={() => setSelectedDocumentId(document.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    selectedDocument?.id === document.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs uppercase tracking-wide opacity-70">{document.tracking_id}</div>
                  <div className="mt-2 font-medium">{document.title}</div>
                  <div className={`mt-2 text-sm ${selectedDocument?.id === document.id ? 'text-slate-300' : 'text-slate-500'}`}>
                    {document.sender_name} · {document.sender_email || 'No sender email'}
                  </div>
                  <div className={`mt-3 text-xs ${selectedDocument?.id === document.id ? 'text-slate-300' : 'text-slate-500'}`}>
                    {DOCUMENT_STATUS_LABELS[document.status] || document.status}
                  </div>
                </button>
              ))}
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
                  <DetailCard label="Sender email" value={selectedDocumentDetail.sender_email || 'Not provided'} />
                  <DetailCard label="Target department" value={selectedDocumentDetail.assigned_department_name || 'Not assigned'} />
                  <DetailCard label="Resolved by" value={selectedDocumentDetail.resolved_by_name || 'Not yet resolved'} />
                  <DetailCard label="Resolved at" value={formatDateTime(selectedDocumentDetail.resolved_at)} />
                  <DetailCard label="Last update" value={formatDateTime(selectedDocumentDetail.updated_at)} />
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
                  {selectedDocumentDetail.resolution_file_url ? (
                    <a
                      href={selectedDocumentDetail.resolution_file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-700"
                    >
                      <Download className="h-4 w-4" />
                      Open resolved file
                    </a>
                  ) : null}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-slate-900 p-3 text-white">
                    <PenSquare className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">Finalize and send</h3>
                    <p className="text-sm text-slate-500">Upload the signed file if needed, add the admin note, then email the final response back to the sender.</p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4">
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Signed file (optional if the resolved file is already final)</span>
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-slate-900 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800"
                        onChange={(event) =>
                          setFinalizeForm((current) => ({
                            ...current,
                            signed_file: event.target.files?.[0] ?? null,
                          }))
                        }
                      />
                    </div>
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Admin signature note</span>
                    <textarea
                      value={finalizeForm.signature_note}
                      onChange={(event) =>
                        setFinalizeForm((current) => ({ ...current, signature_note: event.target.value }))
                      }
                      className="landing-input min-h-[140px] resize-none"
                      placeholder="Add the final approval note that should accompany the signed response."
                    />
                  </label>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleFinalize}
                    disabled={isLoading}
                    className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-white disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {isLoading ? 'Sending...' : 'Sign and email to sender'}
                  </button>
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    <Mail className="h-4 w-4" />
                    {selectedDocumentDetail.sender_email || 'No sender email on record'}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
              No public submission is ready for admin action.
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
