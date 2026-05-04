import { apiSlice } from "./ApiSlice";
import type {
  Document,
  DocumentAssignPayload,
  DocumentAttachment,
  DocumentBatch,
  DocumentBatchCreatePayload,
  DocumentCreatePayload,
  DocumentResolutionPayload,
  DocumentListParams,
  DocumentStats,
  DocumentType,
  FinalizePublicDocumentPayload,
  ID,
  PublicDocumentTrackingPayload,
  PublicDocumentTrackingResponse,
  PublicDocumentSubmissionPayload,
} from "../types";

const appendScalar = (formData: FormData, key: string, value: unknown) => {
  if (value === undefined || value === null || value === "") {
    return;
  }

  if (value instanceof File) {
    formData.append(key, value);
    return;
  }

  if (typeof value === "object") {
    formData.append(key, JSON.stringify(value));
    return;
  }

  formData.append(key, String(value));
};

const buildDocumentFormData = (payload: Partial<DocumentCreatePayload>) => {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    appendScalar(formData, key, value);
  });

  return formData;
};

const buildBatchFormData = (payload: DocumentBatchCreatePayload) => {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (key === "files" || !value) {
      return;
    }
    appendScalar(formData, key, value);
  });

  payload.files.forEach((file) => {
    formData.append("files", file);
  });

  return formData;
};

const buildPublicSubmissionFormData = (payload: PublicDocumentSubmissionPayload) => {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    appendScalar(formData, key, value);
  });
  return formData;
};

const buildResolutionFormData = (payload: DocumentResolutionPayload) => {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    appendScalar(formData, key, value);
  });
  return formData;
};

const buildFinalizeFormData = (payload: FinalizePublicDocumentPayload) => {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    appendScalar(formData, key, value);
  });
  return formData;
};

const documentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDocumentTypes: builder.query<DocumentType[], void>({
      query: () => ({
        url: "document-types/",
        method: "GET",
      }),
      providesTags: ["DocumentType"],
    }),
    createDocumentType: builder.mutation<DocumentType, Partial<DocumentType>>({
      query: (data) => ({
        url: "document-types/create/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["DocumentType"],
    }),
    updateDocumentType: builder.mutation<DocumentType, { id: ID; data: Partial<DocumentType> }>({
      query: ({ id, data }) => ({
        url: `document-types/${id}/update/`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["DocumentType"],
    }),
    deleteDocumentType: builder.mutation<void, ID>({
      query: (id) => ({
        url: `document-types/${id}/delete/`,
        method: "DELETE",
      }),
      invalidatesTags: ["DocumentType", "Document"],
    }),
    getDocuments: builder.query<Document[], DocumentListParams | void>({
      query: (params) => ({
        url: "documents/",
        method: "GET",
        params: params ?? undefined,
      }),
      providesTags: ["Document"],
    }),
    getDocumentById: builder.query<Document, ID>({
      query: (id) => ({
        url: `documents/${id}/`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "Document" as const, id }],
    }),
    createDocument: builder.mutation<Document, DocumentCreatePayload>({
      query: (data) => ({
        url: "documents/create/",
        method: "POST",
        body: buildDocumentFormData(data),
      }),
      invalidatesTags: ["Document", "Tracking", "Notification", "Report"],
    }),
    submitPublicDocument: builder.mutation<{ message: string; document: Document }, PublicDocumentSubmissionPayload>({
      query: (data) => ({
        url: "documents/public-submit/",
        method: "POST",
        body: buildPublicSubmissionFormData(data),
      }),
      invalidatesTags: ["Document", "Tracking", "Notification", "Report"],
    }),
    trackPublicDocument: builder.mutation<PublicDocumentTrackingResponse, PublicDocumentTrackingPayload>({
      query: (params) => ({
        url: "documents/public-track/",
        method: "GET",
        params,
      }),
    }),
    updateDocument: builder.mutation<Document, { id: ID; data: Partial<DocumentCreatePayload> }>({
      query: ({ id, data }) => ({
        url: `documents/${id}/update/`,
        method: "PUT",
        body: buildDocumentFormData(data),
      }),
      invalidatesTags: (_result, _error, { id }) => [
        "Document",
        { type: "Document" as const, id },
        "Tracking",
        "Notification",
        "Report",
      ],
    }),
    deleteDocument: builder.mutation<void, ID>({
      query: (id) => ({
        url: `documents/${id}/delete/`,
        method: "DELETE",
      }),
      invalidatesTags: ["Document", "Tracking", "Notification", "Report"],
    }),
    uploadDocumentAttachment: builder.mutation<DocumentAttachment, { documentId: ID; file: File }>({
      query: ({ documentId, file }) => {
        const formData = new FormData();
        formData.append("file", file);

        return {
          url: `documents/${documentId}/attachments/`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: (_result, _error, { documentId }) => [
        "Document",
        { type: "Document" as const, id: documentId },
      ],
    }),
    assignDocument: builder.mutation<{ message: string }, DocumentAssignPayload>({
      query: ({ documentId, assigned_to, assignment_note }) => ({
        url: `documents/${documentId}/assign/`,
        method: "PATCH",
        body: { assigned_to, assignment_note },
      }),
      invalidatesTags: (_result, _error, { documentId }) => [
        "Document",
        { type: "Document" as const, id: documentId },
        "Tracking",
        "Notification",
        "Workflow",
      ],
    }),
    resolveDocument: builder.mutation<{ message: string; document: Document }, { documentId: ID; data: DocumentResolutionPayload }>({
      query: ({ documentId, data }) => ({
        url: `documents/${documentId}/resolve/`,
        method: "POST",
        body: buildResolutionFormData(data),
      }),
      invalidatesTags: (_result, _error, { documentId }) => [
        "Document",
        { type: "Document" as const, id: documentId },
        "Tracking",
        "Notification",
      ],
    }),
    finalizePublicDocument: builder.mutation<{ message: string; document: Document }, { documentId: ID; data: FinalizePublicDocumentPayload }>({
      query: ({ documentId, data }) => ({
        url: `documents/${documentId}/finalize-public/`,
        method: "POST",
        body: buildFinalizeFormData(data),
      }),
      invalidatesTags: (_result, _error, { documentId }) => [
        "Document",
        { type: "Document" as const, id: documentId },
        "Tracking",
        "Notification",
        "Report",
      ],
    }),
    getDocumentStats: builder.query<DocumentStats, void>({
      query: () => ({
        url: "stats/",
        method: "GET",
      }),
      providesTags: ["Report"],
    }),
    getDocumentBatches: builder.query<DocumentBatch[], void>({
      query: () => ({
        url: "document-batches/",
        method: "GET",
      }),
      providesTags: ["Document", "Report"],
    }),
    createDocumentBatch: builder.mutation<DocumentBatch, DocumentBatchCreatePayload>({
      query: (data) => ({
        url: "document-batches/create/",
        method: "POST",
        body: buildBatchFormData(data),
      }),
      invalidatesTags: ["Document", "Tracking", "Notification", "Report"],
    }),
    downloadDocument: builder.mutation<string, ID>({
      query: (id) => ({
        url: `documents/${id}/download/`,
        method: "GET",
        responseHandler: async (response) => response.blob(),
      }),
      transformResponse: (response: Blob) => URL.createObjectURL(response),
    }),
    getDocumentQrCode: builder.mutation<string, ID>({
      query: (id) => ({
        url: `documents/${id}/qrcode/`,
        method: "GET",
        responseHandler: async (response) => response.blob(),
      }),
      transformResponse: (response: Blob) => URL.createObjectURL(response),
    }),
  }),
});

export const {
  useGetDocumentTypesQuery,
  useCreateDocumentTypeMutation,
  useUpdateDocumentTypeMutation,
  useDeleteDocumentTypeMutation,
  useGetDocumentsQuery,
  useGetDocumentByIdQuery,
  useCreateDocumentMutation,
  useSubmitPublicDocumentMutation,
  useTrackPublicDocumentMutation,
  useUpdateDocumentMutation,
  useDeleteDocumentMutation,
  useUploadDocumentAttachmentMutation,
  useAssignDocumentMutation,
  useResolveDocumentMutation,
  useFinalizePublicDocumentMutation,
  useGetDocumentStatsQuery,
  useGetDocumentBatchesQuery,
  useCreateDocumentBatchMutation,
  useDownloadDocumentMutation,
  useGetDocumentQrCodeMutation,
} = documentApi;
