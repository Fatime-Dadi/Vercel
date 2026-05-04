import { apiSlice } from "./ApiSlice";
import type {
  DashboardReport,
  DepartmentPerformanceReport,
  DocumentFlowReport,
  ReportQueryParams,
} from "../types";

const reportApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardReport: builder.query<DashboardReport, ReportQueryParams | void>({
      query: (params) => ({
        url: "reports/dashboard/",
        method: "GET",
        params: params ?? undefined,
      }),
      providesTags: ["Report"],
    }),
    getDepartmentPerformanceReport: builder.query<
      DepartmentPerformanceReport,
      ReportQueryParams | void
    >({
      query: (params) => ({
        url: "reports/departments/",
        method: "GET",
        params: params ?? undefined,
      }),
      providesTags: ["Report"],
    }),
    getDocumentFlowReport: builder.query<DocumentFlowReport, ReportQueryParams | void>({
      query: (params) => ({
        url: "reports/flow/",
        method: "GET",
        params: params ?? undefined,
      }),
      providesTags: ["Report"],
    }),
    exportDocumentReport: builder.mutation<Blob, ReportQueryParams | void>({
      query: (params) => ({
        url: "reports/export/",
        method: "GET",
        params: params ?? undefined,
        responseHandler: async (response) => response.blob(),
      }),
    }),
  }),
});

export const {
  useGetDashboardReportQuery,
  useGetDepartmentPerformanceReportQuery,
  useGetDocumentFlowReportQuery,
  useExportDocumentReportMutation,
} = reportApi;
