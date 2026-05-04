"use client";

import { CheckCircle2, MessageSquare, Search, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useCreateWorkflowActionMutation,
  useGetDocumentWorkflowsQuery,
} from "@/lib/redux/slices/WorkflowSlice";
import type { WorkflowActionType } from "@/lib/redux/types";

function ActionPanel({
  workflowId,
  onSubmit,
  loading,
}: {
  workflowId: string;
  onSubmit: (action: WorkflowActionType, comment: string) => Promise<void>;
  loading: boolean;
}) {
  const [comment, setComment] = useState("");

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-medium text-slate-700">Workflow Actions</p>
      <textarea
        className="mt-3 min-h-24 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
        placeholder="Add comment, review note, or forwarding remark"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="rounded-2xl bg-emerald-600 px-4 py-2 text-sm text-white" disabled={loading} onClick={() => onSubmit("APPROVED", comment)}>
          Approve
        </button>
        <button className="rounded-2xl bg-sky-600 px-4 py-2 text-sm text-white" disabled={loading} onClick={() => onSubmit("FORWARDED", comment)}>
          Forward
        </button>
        <button className="rounded-2xl bg-amber-600 px-4 py-2 text-sm text-white" disabled={loading} onClick={() => onSubmit("COMMENTED", comment)}>
          Comment
        </button>
        <button className="rounded-2xl bg-rose-600 px-4 py-2 text-sm text-white" disabled={loading} onClick={() => onSubmit("REJECTED", comment)}>
          Reject
        </button>
      </div>
      <div className="mt-2 text-xs text-slate-400">Workflow ID: {workflowId}</div>
    </div>
  );
}

export default function DepartmentWorkflowTasksPage() {
  const { data: workflows = [], refetch } = useGetDocumentWorkflowsQuery();
  const [createWorkflowAction, { isLoading }] = useCreateWorkflowActionMutation();
  const [search, setSearch] = useState("");

  const activeWorkflows = useMemo(() => {
    const query = search.toLowerCase();
    return workflows.filter(
      (workflow) =>
        !workflow.completed &&
        ((workflow.workflow_template_name || "").toLowerCase().includes(query) ||
          (workflow.current_step?.step_type || "").toLowerCase().includes(query)),
    );
  }, [workflows, search]);

  async function handleAction(workflowId: string, action: WorkflowActionType, comment: string) {
    try {
      const workflow = workflows.find((item) => item.id === workflowId);
      await createWorkflowAction({
        workflow: workflowId,
        step: workflow?.current_step?.id,
        action,
        comment,
      }).unwrap();
      toast.success(`Workflow ${action.toLowerCase()} successfully.`);
      refetch();
    } catch (error) {
      toast.error("Failed to submit workflow action.");
      console.error(error);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Workflow Tasks</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">Act on live workflow instances</h1>
          <p className="mt-2 text-sm text-slate-500">Department actions here create real workflow events through the backend workflow action endpoint.</p>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input className="w-full bg-transparent text-sm outline-none" placeholder="Search active workflow tasks" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="mt-6 space-y-4">
          {activeWorkflows.map((workflow) => (
            <div key={workflow.id} className="rounded-3xl border border-slate-200 p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-slate-900">{workflow.workflow_template_name}</h2>
                  <p className="text-sm text-slate-500">
                    Current step: {workflow.current_step ? `${workflow.current_step.step_order}. ${workflow.current_step.step_type}` : "No active step"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 text-xs font-medium text-sky-700">
                    <MessageSquare className="h-3 w-3" />
                    In progress
                  </span>
                  {workflow.current_step ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      Step {workflow.current_step.step_order}
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_360px]">
                <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                  <div>Workflow ID: {workflow.id}</div>
                  <div className="mt-1">Started: {workflow.started_at}</div>
                  <div className="mt-1">Completed: {workflow.completed ? "Yes" : "No"}</div>
                </div>
                <ActionPanel workflowId={workflow.id} onSubmit={(action, comment) => handleAction(workflow.id, action, comment)} loading={isLoading} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-5">
            <div className="flex items-center gap-2 text-slate-700">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-sm font-medium">Ready to approve</span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{activeWorkflows.length}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-5">
            <div className="flex items-center gap-2 text-slate-700">
              <MessageSquare className="h-4 w-4" />
              <span className="text-sm font-medium">Comment-driven reviews</span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{activeWorkflows.filter((item) => item.current_step).length}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-5">
            <div className="flex items-center gap-2 text-slate-700">
              <XCircle className="h-4 w-4" />
              <span className="text-sm font-medium">Escalation-capable</span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{activeWorkflows.length}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
