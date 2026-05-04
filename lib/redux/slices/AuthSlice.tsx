import { apiSlice } from "./ApiSlice";
import type {
  AdminUserPayload,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ResetPasswordRequest,
  UpdateProfilePayload,
  UpdateProfileRequest,
  User,
  UserQueryParams,
} from "../types";

const buildProfileFormData = (payload: UpdateProfileRequest) => {
  if (payload instanceof FormData) {
    return payload;
  }

  const formData = new FormData();

  Object.entries(payload as UpdateProfilePayload).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }
    formData.append(key, value instanceof File ? value : String(value));
  });

  return formData;
};

const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (data) => ({
        url: "auth/login/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Auth"],
    }),
    register: builder.mutation<User, RegisterRequest>({
      query: (data) => ({
        url: "auth/register/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),
    createUser: builder.mutation<{ message: string; user?: User }, AdminUserPayload>({
      query: (data) => ({
        url: "auth/admin/users/create/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User", "AuditLog"],
    }),
    updateProfile: builder.mutation<User, UpdateProfileRequest>({
      query: (data) => ({
        url: "auth/update-profile/",
        method: "PUT",
        body: buildProfileFormData(data),
      }),
      invalidatesTags: ["Auth", "User"],
    }),
    forgotPassword: builder.mutation<{ message?: string; error?: string }, ForgotPasswordRequest>({
      query: (data) => ({
        url: "auth/forgot-password/",
        method: "POST",
        body: data,
      }),
    }),
    resetPassword: builder.mutation<{ message?: string; error?: string }, ResetPasswordRequest>({
      query: (data) => ({
        url: "auth/reset-password/",
        method: "POST",
        body: data,
      }),
    }),
    getAllUsers: builder.query<User[], UserQueryParams | void>({
      query: (params) => ({
        url: "auth/users/",
        method: "GET",
        params: params ?? undefined,
      }),
      providesTags: ["User"],
    }),
    getUserById: builder.query<User, number>({
      query: (id) => ({
        url: `auth/users/${id}/`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "User" as const, id }],
    }),
    getMyDetails: builder.mutation<User, void | Record<string, never>>({
      query: () => ({
        url: "auth/me/",
        method: "GET",
      }),
      invalidatesTags: ["Auth"],
    }),
    getCurrentUser: builder.query<User, void>({
      query: () => ({
        url: "auth/me/",
        method: "GET",
      }),
      providesTags: ["Auth"],
    }),
    updateUser: builder.mutation<{ message: string; user: User }, { id: number; data: Partial<AdminUserPayload> }>({
      query: ({ id, data }) => ({
        url: `auth/admin/users/${id}/update/`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        "User",
        { type: "User" as const, id },
        "AuditLog",
      ],
    }),
    deleteUser: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `auth/admin/users/${id}/delete/`,
        method: "DELETE",
      }),
      invalidatesTags: ["User", "AuditLog"],
    }),
    toggleUserActive: builder.mutation<
      { message: string; user: User; previous_status: string; new_status: string },
      number
    >({
      query: (id) => ({
        url: `auth/admin/users/${id}/toggle-active/`,
        method: "PATCH",
      }),
      invalidatesTags: (_result, _error, id) => [
        "User",
        { type: "User" as const, id },
        "AuditLog",
      ],
    }),
  }),
});

export const {
  useLoginMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useRegisterMutation,
  useUpdateProfileMutation,
  useGetAllUsersQuery,
  useGetUserByIdQuery,
  useGetMyDetailsMutation,
  useGetCurrentUserQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useToggleUserActiveMutation,
} = authApi;
