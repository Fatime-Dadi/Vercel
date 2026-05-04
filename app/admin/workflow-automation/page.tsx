"use client";

import { GitBranch, PlayCircle, PlusCircle, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useGetDepartmentsQuery } from "@/lib/redux/slices/DepartmentSlice";
import { useGetDocumentsQuery } from "@/lib/redux/slices/DocumentSlice";
import {
  useCreateDocumentWorkflowMutation,
  useCreateWorkflowTemplateMutation,
  useGetDocumentWorkflowsQuery,
  useGetWorkflowTemplatesQuery,
} from "@/lib/redux/slices/WorkflowSlice";
import { DOCUMENT_STATUS_LABELS, formatDateTime } from "@/lib/admin";
import type { WorkflowStepType } from "@/lib/redux/types";

type StepDraft = {
  step_order: number;
  department: string;
  step_type: WorkflowStepType;
};

const defaultStep = (order: number): StepDraft => ({
  step_order: order,
  department: "",
  step_type: "REVIEW",
});

export default function WorkflowAutomationPage() {
  const { data: departments = [] } = useGetDepartmentsQuery({ active: true });
  const { data: templates = [], refetch: refetchTemplates } = useGetWorkflowTemplatesQuery();
  const { data: instances = [], refetch: refetchInstances } = useGetDocumentWorkflowsQuery();
  const { data: documents = [] } = useGetDocumentsQuery({ ordering: "-created_at" });
  const [createTemplateMutation, { isLoading: creatingTemplate }] = useCreateWorkflowTemplateMutation();
  const [createInstance, { isLoading: creatingInstance }] = useCreateDocumentWorkflowMutation();
  const [templateForm, setTemplateForm] = useState({
    name: "",
    description: "",
    steps: [defaultStep(1), defaultStep(2)],
  });
  const [instanceForm, setInstanceForm] = useState({ document: "", workflow_template: "" });

  const unassignedDocuments = useMemo(() => {
    const assignedIds = new Set(instances.filter((item) => !item.completed).map((item) => item.document));
    return documents.filter((document) => !assignedIds.has(document.id));
  }, [documents, instances]);

  async function handleCreateTemplate() {
    if (!templateForm.name.trim()) {
      toast.error("Template name is required.");
      return;
    }

    if (templateForm.steps.some((step) => !step.department)) {
      toast.error("Each workflow step needs a target department.");
      return;
    }

    try {
      await createTemplateMutation({
        name: templateForm.name,
        description: templateForm.description,
        steps: templateForm.steps.map((step, index) => ({
          step_order: index + 1,
          department: step.department,
          step_type: step.step_type,
        })),
      }).unwrap();
      toast.success("Workflow template created.");
      setTemplateForm({ name: "", description: "", steps: [defaultStep(1), defaultStep(2)] });
      refetchTemplates();
    } catch (error) {
      toast.error("Failed to create workflow template.");
      console.error(error);
    }
  }

  async function handleCreateInstance() {
    if (!instanceForm.document || !instanceForm.workflow_template) {
      toast.error("Select a document and a template first.");
      return;
    }

    try {
      await createInstance({
        document: Number(instanceForm.document),
        workflow_template: instanceForm.workflow_template,
      }).unwrap();
      toast.success("Workflow started.");
      setInstanceForm({ document: "", workflow_template: "" });
      refetchInstances();
    } catch (error) {
      toast.error("Failed to start workflow.");
      console.error(error);
    }
  }

  function updateStep(index: number, patch: Partial<StepDraft>) {
    setTemplateForm((current) => ({
      ...current,
      steps: current.steps.map((step, stepIndex) =>
        stepIndex === index ? { ...step, ...patch } : step,
      ),
    }));
  }

  function addStep() {
    setTemplateForm((current) => ({
      ...current,
      steps: [...current.steps, defaultStep(current.steps.length + 1)],
    }));
  }

  function removeStep(index: number) {
    setTemplateForm((current) => ({
      ...current,
      steps: current.steps
        .filter((_, stepIndex) => stepIndex !== index)
        .map((step, stepIndex) => ({ ...step, step_order: stepIndex + 1 })),
    }));
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-[28px] bg-gradient-to-br from-slate-900 to-slate-700 px-6 py-8 text-white shadow-xl">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-300">Workflow Automation</p>
          <h1 className="mt-3 text-3xl font-semibold">Build approval routes and launch production-ready document workflows</h1>
          <p className="mt-3 max-w-3xl text-sm text-slate-300">
            Templates now include ordered workflow steps with departments, and launched instances immediately move documents into processing.
          </p>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-blue-100 p-3 text-blue-700">
                  <PlusCircle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Create Template</h2>
                  <p className="text-sm text-slate-500">Define the exact departments and step types for each route.</p>
                </div>
              </div>
              <div className="mt-5 space-y-4">
                <input
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                  placeholder="Template name"
                  value={templateForm.name}
                  onChange={(event) => setTemplateForm((current) => ({ ...current, name: event.target.value }))}
                />
                <textarea
                  className="min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                  placeholder="Description"
                  value={templateForm.description}
                  onChange={(event) => setTemplateForm((current) => ({ ...current, description: event.target.value }))}
                />
                <div className="space-y-3 rounded-3xl bg-slate-50 p-4">
                  {templateForm.steps.map((step, index) => (
                    <div key={`${step.step_order}-${index}`} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[80px_1fr_180px_48px]">
                      <div className="rounded-2xl bg-slate-100 px-3 py-3 text-center text-sm font-medium text-slate-700">
                        Step {index + 1}
                      </div>
                      <select
                        className="rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                        value={step.department}
                        onChange={(event) => updateStep(index, { department: event.target.value })}
                      >
                        <option value="">Select department</option>
                        {departments.map((department) => (
                          <option key={department.id} value={department.id}>
                            {department.name}
                          </option>
                        ))}
                      </select>
                      <select
                        className="rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                        value={step.step_type}
                        onChange={(event) =>
                          updateStep(index, { step_type: event.target.value as WorkflowStepType })
                        }
                      >
                        <option value="REVIEW">Review</option>
                        <option value="APPROVAL">Approval</option>
                        <option value="DISPATCH">Dispatch</option>
                      </select>
                      <button
                        className="rounded-2xl border border-slate-200 text-slate-500 disabled:opacity-40"
                        disabled={templateForm.steps.length <= 1}
                        onClick={() => removeStep(index)}
                      >
                        <Trash2 className="mx-auto h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button className="rounded-2xl border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-700" onClick={addStep}>
                    Add step
                  </button>
                </div>
                <button className="rounded-2xl bg-slate-900 px-4 py-3 text-white" disabled={creatingTemplate} onClick={handleCreateTemplate}>
                  {creatingTemplate ? "Creating..." : "Create Template"}
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700">
                  <PlayCircle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Start Workflow</h2>
                  <p className="text-sm text-slate-500">Attach a template to a document that is ready for processing.</p>
                </div>
              </div>
              <div className="mt-5 space-y-4">
                <select
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                  value={instanceForm.document}
                  onChange={(event) => setInstanceForm((current) => ({ ...current, document: event.target.value }))}
                >
                  <option value="">Select document</option>
                  {unassignedDocuments.map((document) => (
                    <option key={document.id} value={document.id}>
                      {document.tracking_id} - {document.title}
                    </option>
                  ))}
                </select>
                <select
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                  value={instanceForm.workflow_template}
                  onChange={(event) => setInstanceForm((current) => ({ ...current, workflow_template: event.target.value }))}
                >
                  <option value="">Select template</option>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
                <button className="rounded-2xl bg-emerald-600 px-4 py-3 text-white" disabled={creatingInstance} onClick={handleCreateInstance}>
                  {creatingInstance ? "Starting..." : "Start Workflow"}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-violet-100 p-3 text-violet-700">
                  <GitBranch className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Registered Templates</h2>
                  <p className="text-sm text-slate-500">Templates are now fully step-aware and department-routed.</p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {templates.map((template) => (
                  <div key={template.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-medium text-slate-900">{template.name}</h3>
                        <p className="mt-1 text-sm text-slate-500">{template.description || "No description provided."}</p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {template.steps?.length ?? 0} steps
                      </span>
                    </div>
                    <div className="mt-3 space-y-2">
                      {(template.steps || []).map((step) => (
                        <div key={step.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
                          <span>
                            {step.step_order}. {step.step_type}
                          </span>
                          <span className="text-slate-500">{step.department_name || "No department"}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Running Workflow Instances</h2>
              <p className="text-sm text-slate-500">Live execution state for started workflows and the documents they control.</p>
              <div className="mt-5 space-y-3">
                {instances.map((instance) => (
                  <div key={instance.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-medium text-slate-900">{instance.workflow_template_name}</h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {instance.document_tracking_id} · {instance.document_title}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          instance.completed ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {instance.completed ? "Completed" : "In Progress"}
                      </span>
                    </div>
                    <div className="mt-3 grid gap-3 text-sm text-slate-600 md:grid-cols-3">
                      <div>
                        Current step
                        <div className="font-medium text-slate-900">
                          {instance.current_step
                            ? `${instance.current_step.step_order}. ${instance.current_step.step_type}`
                            : "Completed"}
                        </div>
                      </div>
                      <div>
                        Department
                        <div className="font-medium text-slate-900">
                          {instance.current_step?.department_name || "Archive"}
                        </div>
                      </div>
                      <div>
                        Document status
                        <div className="font-medium text-slate-900">
                          {DOCUMENT_STATUS_LABELS[instance.document_status || ""] || instance.document_status || "N/A"}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 text-xs text-slate-500">Started {formatDateTime(instance.started_at)}</div>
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
