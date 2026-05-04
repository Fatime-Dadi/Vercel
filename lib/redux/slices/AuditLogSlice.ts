import { apiSlice } from "./ApiSlice";
import type { AuditLog, AuditLogQueryParams, PaginatedResponse } from "../types";

const auditLogApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAuditLogs: builder.query<PaginatedResponse<AuditLog>, AuditLogQueryParams | void>({
      query: (params) => ({
        url: "audit-logs/",
        method: "GET",
        params: params ?? undefined,
      }),
      providesTags: ["AuditLog"],
    }),
    deleteAuditLog: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `audit-logs/${id}/delete/`,
        method: "DELETE",
      }),
      invalidatesTags: ["AuditLog"],
    }),
  }),
});

export const {
  useGetAuditLogsQuery,
  useDeleteAuditLogMutation,
} = auditLogApi;
