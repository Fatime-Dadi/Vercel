import { apiSlice } from "./ApiSlice";
import type { ID, TrackingEvent, TrackingQueryParams } from "../types";

const trackingApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTrackingEvents: builder.query<TrackingEvent[], TrackingQueryParams | void>({
      query: (params) => ({
        url: "tracking/events/",
        method: "GET",
        params: params ?? undefined,
      }),
      providesTags: ["Tracking"],
    }),
    getDocumentTimeline: builder.query<TrackingEvent[], ID>({
      query: (documentId) => ({
        url: `documents/${documentId}/timeline/`,
        method: "GET",
      }),
      providesTags: (_result, _error, documentId) => [
        "Tracking",
        { type: "Document" as const, id: documentId },
      ],
    }),
  }),
});

export const {
  useGetTrackingEventsQuery,
  useGetDocumentTimelineQuery,
} = trackingApi;
