"use client";

import { ArrowRight, PlayCircle, Workflow } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useGetDocumentsQuery } from "@/lib/redux/slices/DocumentSlice";
import {
  useCreateDocumentWorkflowMutation,
  useGetDocumentWorkflowsQuery,
  useGetWorkflowTemplatesQuery,
} from "@/lib/redux/slices/WorkflowSlice";
import { formatDateTime } from "@/lib/admin";

export default function RegistryWorkflowPage() {
  const { data: templates = [] } = useGetWorkflowTemplatesQuery();
  const { data: instances = [], refetch } = useGetDocumentWorkflowsQuery();
  const { data: documents = [] } = useGetDocumentsQuery({ status: "REGISTERED", ordering: "-created_at" });
  const [createWorkflow, { isLoading }] = useCreateDocumentWorkflowMutation();
  const [selectedDocument, setSelectedDocument] = useState<string>("");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");

  const availableDocuments = useMemo(() => {
    const used = new Set(instances.map((instance) => instance.document));
    return documents.filter((document) => !used.has(document.id));
  }, [documents, instances]);

  async function handleLaunch() {
    if (!selectedDocument || !selectedTemplate) {
      toast.error("Select both a document and a workflow template.");
      return;
    }

    try {
      await createWorkflow({
        document: Number(selectedDocument),
        workflow_template: selectedTemplate,
      }).unwrap();
      toast.success("Workflow launched.");
      setSelectedDocument("");
      setSelectedTemplate("");
      refetch();
    } catch (error) {
      toast.error("Failed to launch workflow.");
      console.error(error);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-[28px] bg-white p-6 shadow-sm">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Workflow Initiation</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">Move registered documents into active processing workflows</h1>
          <p className="mt-2 text-sm text-slate-500">
            Registry can start workflow instances using templates already configured on the backend. Step editing is not exposed by the current API.
          </p>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-blue-100 p-3 text-blue-700">
                <PlayCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Start a Workflow</h2>
                <p className="text-sm text-slate-500">Select a registered document and attach a workflow template.</p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <select className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none" value={selectedDocument} onChange={(e) => setSelectedDocument(e.target.value)}>
                <option value="">Select registered document</option>
                {availableDocuments.map((document) => (
                  <option key={document.id} value={document.id}>
                    {document.tracking_id} - {document.title}
                  </option>
                ))}
              </select>

              <select className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none" value={selectedTemplate} onChange={(e) => setSelectedTemplate(e.target.value)}>
                <option value="">Select workflow template</option>
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>

              <button className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-white" disabled={isLoading} onClick={handleLaunch}>
                {isLoading ? "Launching..." : "Launch Workflow"}
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-violet-100 p-3 text-violet-700">
                  <Workflow className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Available Templates</h2>
                  <p className="text-sm text-slate-500">Configured workflow options currently exposed by the backend.</p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {templates.map((template) => (
                  <div key={template.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-medium text-slate-900">{template.name}</h3>
                        <p className="mt-1 text-sm text-slate-500">{template.description || "No description provided."}</p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {template.steps?.length ?? 0} steps
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(template.steps || []).map((step) => (
                        <span key={step.id} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                          {step.step_order}
                          <ArrowRight className="h-3 w-3" />
                          {step.step_type}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Active Workflow Instances</h2>
              <p className="text-sm text-slate-500">Running and completed workflow records.</p>
              <div className="mt-5 overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-slate-500">
                      <th className="py-3 pr-4 font-medium">Template</th>
                      <th className="py-3 pr-4 font-medium">Current Step</th>
                      <th className="py-3 pr-4 font-medium">Started</th>
                      <th className="py-3 font-medium">State</th>
                    </tr>
                  </thead>
                  <tbody>
                    {instances.map((instance) => (
                      <tr key={instance.id} className="border-b border-slate-100">
                        <td className="py-3 pr-4 font-medium text-slate-900">{instance.workflow_template_name}</td>
                        <td className="py-3 pr-4 text-slate-600">
                          {instance.current_step ? `${instance.current_step.step_order}. ${instance.current_step.step_type}` : "Completed"}
                        </td>
                        <td className="py-3 pr-4 text-slate-600">{formatDateTime(instance.started_at)}</td>
                        <td className="py-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${instance.completed ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}>
                            {instance.completed ? "Completed" : "In Progress"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
