import { apiSlice } from "./ApiSlice";
import type {
  Notification,
  NotificationQueryParams,
  NotificationSummary,
  UUID,
} from "../types";

const notificationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<Notification[], NotificationQueryParams | void>({
      query: (params) => ({
        url: "notifications/",
        method: "GET",
        params: params
          ? {
              ...params,
              unread: params.unread ? "true" : undefined,
            }
          : undefined,
      }),
      providesTags: ["Notification"],
    }),
    getNotificationSummary: builder.query<NotificationSummary, void>({
      query: () => ({
        url: "notifications/summary/",
        method: "GET",
      }),
      providesTags: ["Notification"],
    }),
    markNotificationRead: builder.mutation<{ detail: string }, UUID>({
      query: (id) => ({
        url: `notifications/${id}/read/`,
        method: "POST",
      }),
      invalidatesTags: ["Notification"],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetNotificationSummaryQuery,
  useMarkNotificationReadMutation,
} = notificationApi;
