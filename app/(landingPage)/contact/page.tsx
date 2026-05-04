'use client';

import { useGetDepartmentsQuery } from '@/lib/redux/slices/DepartmentSlice';
import {
  useGetDocumentTypesQuery,
  useSubmitPublicDocumentMutation,
  useTrackPublicDocumentMutation,
} from '@/lib/redux/slices/DocumentSlice';
import type { DocumentPriority, PublicDocumentTrackingResponse } from '@/lib/redux/types';
import { Building2, Mail, PhoneCall, QrCode, Search, Send, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const initialForm = {
  senderName: '',
  senderEmail: '',
  senderPhone: '',
  senderOrganization: '',
  subject: '',
  title: '',
  referenceNumber: '',
  documentDate: '',
  dueDate: '',
  departmentId: '',
  documentTypeId: '',
  priority: 'MEDIUM' as DocumentPriority,
  attachment: null as File | null,
};

const initialTrackingForm = {
  trackingId: '',
  senderEmail: '',
};

export default function ContactPage() {
  const { data: departments = [] } = useGetDepartmentsQuery({ active: true });
  const { data: documentTypes = [] } = useGetDocumentTypesQuery();
  const [submitPublicDocument, { isLoading: isSubmitting }] = useSubmitPublicDocumentMutation();
  const [trackPublicDocument, { isLoading: isTracking }] = useTrackPublicDocumentMutation();
  const [formData, setFormData] = useState(initialForm);
  const [trackingForm, setTrackingForm] = useState(initialTrackingForm);
  const [trackingResult, setTrackingResult] = useState<PublicDocumentTrackingResponse | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.attachment) {
      toast.error('Attach the document that needs to be processed.');
      return;
    }

    try {
      const response = await submitPublicDocument({
        title: formData.title || undefined,
        subject: formData.subject,
        reference_number: formData.referenceNumber || undefined,
        sender_name: formData.senderName,
        sender_email: formData.senderEmail,
        sender_phone: formData.senderPhone || undefined,
        sender_organization: formData.senderOrganization || undefined,
        document_date: formData.documentDate,
        due_date: formData.dueDate || undefined,
        department_id: formData.departmentId,
        document_type_id: Number(formData.documentTypeId),
        priority: formData.priority,
        document_file: formData.attachment,
      }).unwrap();

      setFormData(initialForm);
      toast.success(`Submission received. Tracking ID: ${response.document.tracking_id}`);
    } catch (error) {
      const fallback = 'We could not submit your document. Please check the form and try again.';
      const message =
        typeof error === 'object' &&
        error !== null &&
        'data' in error &&
        typeof (error as { data?: { error?: string } }).data?.error === 'string'
          ? (error as { data: { error: string } }).data.error
          : fallback;
      toast.error(message);
    }
  };

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: type === 'file' ? (event.target as HTMLInputElement).files?.[0] ?? null : value,
    }));
  };

  const handleTrackDocument = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const response = await trackPublicDocument({
        tracking_id: trackingForm.trackingId,
        sender_email: trackingForm.senderEmail,
      }).unwrap();
      setTrackingResult(response);
      toast.success('Tracking details loaded successfully.');
    } catch {
      setTrackingResult(null);
      toast.error('We could not find a document with that tracking ID and sender email.');
    }
  };

  return (
    <section id="contact" className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.82fr_1.18fr]">
        <div className="rounded-[2rem] bg-[linear-gradient(160deg,rgba(15,23,42,0.98),rgba(30,41,59,0.96))] p-8 text-white shadow-2xl shadow-slate-900/10 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-300">
            Public correspondence intake
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight">
            Submit a document and route it into the official processing workflow.
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-300">
            Each public submission is registered as official incoming correspondence, given a tracking
            ID, linked to a QR code, and delivered into the registry workflow for the department you choose.
          </p>

          <div className="mt-10 space-y-5">
            <InfoRow
              icon={Building2}
              label="Routing"
              value="Choose the responsible department before sending the document."
            />
            <InfoRow
              icon={QrCode}
              label="Tracking"
              value="Every accepted submission receives a unique tracking ID and QR-based traceability."
            />
            <InfoRow
              icon={ShieldCheck}
              label="Resolution flow"
              value="Departments resolve the case, admin signs the final response, and the sender receives it by email."
            />
          </div>

          <div className="mt-10 rounded-[1.5rem] border border-white/10 bg-white/[0.05] p-5">
            <p className="text-sm font-semibold text-white">What happens after submission?</p>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Registry receives the registered document, assigns it to the target department, the department
              downloads the original file and uploads the resolved version, then admin signs and sends the final
              response back to the sender email.
            </p>
          </div>

          <div className="mt-6 rounded-[1.5rem] border border-sky-300/15 bg-sky-400/10 p-5">
            <p className="text-sm font-semibold text-white">Sender notifications</p>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              The sender receives email updates when the document is received, assigned, forwarded, resolved,
              and finalized. This keeps correspondence transparent without requiring manual follow-up.
            </p>
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-700">
              Submit a public document
            </p>
            <h3 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
              Send your document into the official resolution pipeline.
            </h3>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Complete the fields below carefully. The sender email will be used later to return the
              signed final response.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-10 grid gap-5 md:grid-cols-2">
            <Field label="Sender name" htmlFor="senderName">
              <input id="senderName" name="senderName" value={formData.senderName} onChange={handleChange} className="landing-input" required />
            </Field>

            <Field label="Sender email" htmlFor="senderEmail">
              <input id="senderEmail" name="senderEmail" type="email" value={formData.senderEmail} onChange={handleChange} className="landing-input" required />
            </Field>

            <Field label="Phone number" htmlFor="senderPhone">
              <input id="senderPhone" name="senderPhone" value={formData.senderPhone} onChange={handleChange} className="landing-input" />
            </Field>

            <Field label="Organization" htmlFor="senderOrganization">
              <input id="senderOrganization" name="senderOrganization" value={formData.senderOrganization} onChange={handleChange} className="landing-input" />
            </Field>

            <Field label="Target department" htmlFor="departmentId">
              <select id="departmentId" name="departmentId" value={formData.departmentId} onChange={handleChange} className="landing-input" required>
                <option value="">Select department</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Document type" htmlFor="documentTypeId">
              <select id="documentTypeId" name="documentTypeId" value={formData.documentTypeId} onChange={handleChange} className="landing-input" required>
                <option value="">Select type</option>
                {documentTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Subject" htmlFor="subject" className="md:col-span-2">
              <input id="subject" name="subject" value={formData.subject} onChange={handleChange} className="landing-input" required />
            </Field>

            <Field label="Document title" htmlFor="title">
              <input id="title" name="title" value={formData.title} onChange={handleChange} className="landing-input" />
            </Field>

            <Field label="Reference number" htmlFor="referenceNumber">
              <input id="referenceNumber" name="referenceNumber" value={formData.referenceNumber} onChange={handleChange} className="landing-input" />
            </Field>

            <Field label="Document date" htmlFor="documentDate">
              <input id="documentDate" name="documentDate" type="date" value={formData.documentDate} onChange={handleChange} className="landing-input" required />
            </Field>

            <Field label="Preferred due date" htmlFor="dueDate">
              <input id="dueDate" name="dueDate" type="date" value={formData.dueDate} onChange={handleChange} className="landing-input" />
            </Field>

            <Field label="Priority" htmlFor="priority">
              <select id="priority" name="priority" value={formData.priority} onChange={handleChange} className="landing-input">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </Field>

            <Field label="Document file" htmlFor="attachment" className="md:col-span-2">
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                <input
                  id="attachment"
                  name="attachment"
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={handleChange}
                  className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-slate-900 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800"
                  required
                />
                <p className="mt-3 text-xs leading-6 text-slate-500">
                  Accepted: PDF, DOC, DOCX, JPG, PNG.
                </p>
                {formData.attachment && (
                  <div className="mt-3 rounded-xl bg-white px-4 py-3 text-sm text-slate-700 shadow-sm">
                    Selected file: <span className="font-medium">{formData.attachment.name}</span>
                  </div>
                )}
              </div>
            </Field>

            <div className="md:col-span-2 flex items-center gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-slate-900/10 transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? 'Submitting...' : 'Submit document'}
                <Send className="h-4 w-4" />
              </button>
              <p className="text-sm text-slate-500">
                Tracking details will be generated after successful submission.
              </p>
            </div>
          </form>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-7xl rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="grid gap-8 lg:grid-cols-[0.78fr_1.22fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-700">
              Track your document
            </p>
            <h3 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
              Follow the current status using your tracking ID and sender email.
            </h3>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              This public tracker reflects the real workflow timeline, including department routing and final
              administrative completion.
            </p>

            <form onSubmit={handleTrackDocument} className="mt-8 grid gap-4">
              <Field label="Tracking ID" htmlFor="trackingId">
                <input
                  id="trackingId"
                  value={trackingForm.trackingId}
                  onChange={(event) =>
                    setTrackingForm((previous) => ({ ...previous, trackingId: event.target.value }))
                  }
                  className="landing-input"
                  placeholder="Example: IN-ABC12345-202605"
                  required
                />
              </Field>

              <Field label="Sender email" htmlFor="trackingSenderEmail">
                <input
                  id="trackingSenderEmail"
                  type="email"
                  value={trackingForm.senderEmail}
                  onChange={(event) =>
                    setTrackingForm((previous) => ({ ...previous, senderEmail: event.target.value }))
                  }
                  className="landing-input"
                  placeholder="Enter the same email used during submission"
                  required
                />
              </Field>

              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  disabled={isTracking}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-slate-900/10 transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isTracking ? 'Loading...' : 'Track document'}
                  <Search className="h-4 w-4" />
                </button>
                <p className="text-sm text-slate-500">
                  Email updates are also sent automatically for each key status change.
                </p>
              </div>
            </form>
          </div>

          <div className="rounded-[1.75rem] bg-slate-50 p-6">
            {trackingResult ? (
              <div>
                <div className="flex flex-col gap-4 rounded-[1.5rem] bg-white p-5 shadow-sm md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Current status</p>
                    <h4 className="mt-2 text-2xl font-semibold text-slate-950">{trackingResult.document.status}</h4>
                    <p className="mt-2 text-sm text-slate-600">{trackingResult.document.subject}</p>
                  </div>
                  <div className="rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700">
                    {trackingResult.document.tracking_id}
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <TrackerCard label="Department" value={trackingResult.document.assigned_department_name || 'Pending assignment'} />
                  <TrackerCard label="Submitted on" value={new Date(trackingResult.document.created_at).toLocaleString()} />
                </div>

                <div className="mt-6 space-y-4">
                  {trackingResult.timeline.map((event) => (
                    <div key={event.id} className="rounded-[1.25rem] border border-slate-200 bg-white p-4 shadow-sm">
                      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{event.status}</p>
                          <p className="mt-1 text-sm text-slate-500">
                            {event.department_name || 'System'}{event.handled_by_name ? ` · ${event.handled_by_name}` : ''}
                          </p>
                        </div>
                        <div className="text-sm text-slate-400">
                          {new Date(event.timestamp).toLocaleString()}
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        {event.remarks || 'No additional details recorded.'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-slate-300 bg-white p-8 text-center">
                <Mail className="h-8 w-8 text-slate-400" />
                <p className="mt-4 text-lg font-semibold text-slate-900">No tracking result loaded yet</p>
                <p className="mt-2 max-w-md text-sm leading-7 text-slate-500">
                  Enter your tracking ID and sender email to see the real document timeline and current status.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-400/10 text-sky-300">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{label}</p>
        <p className="mt-1 text-sm leading-7 text-white">{value}</p>
      </div>
    </div>
  );
}

function TrackerCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.25rem] bg-white p-4 shadow-sm">
      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}

function Field({
  children,
  label,
  htmlFor,
  className = '',
}: {
  children: React.ReactNode;
  label: string;
  htmlFor: string;
  className?: string;
}) {
  return (
    <label htmlFor={htmlFor} className={`block ${className}`}>
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}
