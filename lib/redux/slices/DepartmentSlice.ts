import { apiSlice } from "./ApiSlice";
import type { Department, DepartmentPayload, UUID } from "../types";

type DepartmentQueryParams = {
  active?: boolean;
};

const departmentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDepartments: builder.query<Department[], DepartmentQueryParams | void>({
      query: (params) => ({
        url: "departments/",
        method: "GET",
        params: params ?? undefined,
      }),
      providesTags: ["Department"],
    }),
    createDepartment: builder.mutation<Department, DepartmentPayload>({
      query: (data) => ({
        url: "departments/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Department", "WorkflowTemplate", "AuditLog"],
    }),
    updateDepartment: builder.mutation<Department, { id: UUID; data: Partial<DepartmentPayload> }>({
      query: ({ id, data }) => ({
        url: `departments/${id}/`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Department", "WorkflowTemplate", "AuditLog"],
    }),
    deleteDepartment: builder.mutation<{ message?: string }, UUID>({
      query: (id) => ({
        url: `departments/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["Department", "WorkflowTemplate", "AuditLog"],
    }),
    toggleDepartmentActive: builder.mutation<{ message: string; department: Department }, UUID>({
      query: (id) => ({
        url: `departments/${id}/toggle-active/`,
        method: "PATCH",
      }),
      invalidatesTags: ["Department", "WorkflowTemplate", "AuditLog"],
    }),
  }),
});

export const {
  useGetDepartmentsQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
  useToggleDepartmentActiveMutation,
} = departmentApi;
