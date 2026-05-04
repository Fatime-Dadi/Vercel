import { apiSlice } from "./ApiSlice";
import type {
  CreateDocumentWorkflowPayload,
  CreateWorkflowActionPayload,
  DocumentWorkflow,
  WorkflowAction,
  WorkflowQueryParams,
  WorkflowTemplate,
  WorkflowTemplatePayload,
} from "../types";

const workflowApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getWorkflowTemplates: builder.query<WorkflowTemplate[], void>({
      query: () => ({
        url: "workflow/templates/",
        method: "GET",
      }),
      providesTags: ["WorkflowTemplate"],
    }),
    createWorkflowTemplate: builder.mutation<WorkflowTemplate, WorkflowTemplatePayload>({
      query: (data) => ({
        url: "workflow/templates/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["WorkflowTemplate"],
    }),
    getDocumentWorkflows: builder.query<DocumentWorkflow[], WorkflowQueryParams | void>({
      query: (params) => ({
        url: "workflow/instances/",
        method: "GET",
        params: params ?? undefined,
      }),
      providesTags: ["Workflow"],
    }),
    createDocumentWorkflow: builder.mutation<DocumentWorkflow, CreateDocumentWorkflowPayload>({
      query: (data) => ({
        url: "workflow/instances/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Workflow", "Tracking", "Document"],
    }),
    getWorkflowActions: builder.query<WorkflowAction[], { workflow?: string } | void>({
      query: (params) => ({
        url: "workflow/actions/",
        method: "GET",
        params: params ?? undefined,
      }),
      providesTags: ["Workflow"],
    }),
    createWorkflowAction: builder.mutation<WorkflowAction, CreateWorkflowActionPayload>({
      query: (data) => ({
        url: "workflow/actions/create/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Workflow", "Tracking", "Document", "Notification", "Report"],
    }),
  }),
});

export const {
  useGetWorkflowTemplatesQuery,
  useCreateWorkflowTemplateMutation,
  useGetDocumentWorkflowsQuery,
  useCreateDocumentWorkflowMutation,
  useGetWorkflowActionsQuery,
  useCreateWorkflowActionMutation,
} = workflowApi;
