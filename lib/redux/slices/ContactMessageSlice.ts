import { apiSlice } from "./ApiSlice";
import type {
  ContactMessage,
  ContactMessageCreatePayload,
  ContactMessageUpdatePayload,
  UUID,
} from "../types";

const buildContactMessageFormData = (payload: ContactMessageCreatePayload) => {
  const formData = new FormData();
  formData.append("full_name", payload.full_name);
  formData.append("email", payload.email);
  formData.append("organization", payload.organization);
  formData.append("interest", payload.interest);
  formData.append("message", payload.message);
  if (payload.attachment) {
    formData.append("attachment", payload.attachment);
  }
  return formData;
};

const contactMessageApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createContactMessage: builder.mutation<ContactMessage, ContactMessageCreatePayload>({
      query: (data) => ({
        url: "contact-messages/create/",
        method: "POST",
        body: buildContactMessageFormData(data),
      }),
      invalidatesTags: ["ContactMessage", "Notification"],
    }),
    getContactMessages: builder.query<ContactMessage[], void>({
      query: () => ({
        url: "contact-messages/",
        method: "GET",
      }),
      providesTags: ["ContactMessage"],
    }),
    updateContactMessage: builder.mutation<ContactMessage, { id: UUID; data: ContactMessageUpdatePayload }>({
      query: ({ id, data }) => ({
        url: `contact-messages/${id}/`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["ContactMessage"],
    }),
  }),
});

export const {
  useCreateContactMessageMutation,
  useGetContactMessagesQuery,
  useUpdateContactMessageMutation,
} = contactMessageApi;
