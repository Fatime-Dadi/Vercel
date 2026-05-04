export type ID = number;
export type UUID = string;

export type UserRole = "Admin" | "Registry" | "Staff" | "Officer" | "Stakeholder" | "Police";
export type UserStatus = "Active" | "Inactive";

export type DocumentDirection = "INCOMING" | "OUTGOING";
export type DocumentPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type DocumentStatus =
  | "DRAFT"
  | "REGISTERED"
  | "PROCESSING"
  | "RESOLVED"
  | "PENDING_ADMIN_SIGNATURE"
  | "COMPLETED"
  | "ARCHIVED";
export type NotificationType = "TASK" | "REMINDER" | "ALERT";
export type WorkflowStepType = "REVIEW" | "APPROVAL" | "DISPATCH";
export type WorkflowActionType = "APPROVED" | "REJECTED" | "FORWARDED" | "COMMENTED";
export type BatchStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";

export interface User {
  id: ID;
  username: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  department?: UUID | null;
  department_name?: string | null;
  is_active?: boolean;
  profile_picture?: string;
}

export interface AuthTokens {
  refresh: string;
  access: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse extends AuthTokens {
  user: User;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  uid: string;
  token: string;
  new_password: string;
  confirm_password?: string;
}

export interface UpdateProfilePayload {
  username?: string;
  email?: string;
  profile_picture?: File | null;
}

export type UpdateProfileRequest = FormData | UpdateProfilePayload;

export interface AdminUserPayload {
  username: string;
  email: string;
  role: UserRole;
  department?: UUID | null;
  status?: UserStatus;
  password?: string;
}

export interface UserQueryParams {
  role?: UserRole;
  department?: UUID;
  active?: boolean;
}

export interface AuditLog {
  id: ID;
  action: string;
  timestamp: string;
  user?: User | null;
  target_user?: User | null;
  additional_data?: Record<string, unknown>;
  ip_address?: string | null;
  user_agent?: string | null;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface AuditLogQueryParams {
  page?: number;
  page_size?: number;
  action?: string;
  ordering?: string;
}

export interface Department {
  id: UUID;
  name: string;
  code: string;
  description?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface DepartmentPayload {
  name: string;
  code: string;
  description?: string;
  is_active?: boolean;
}

export interface DocumentType {
  id: ID;
  name: string;
  code: string;
  description: string;
  created_at: string;
}

export interface DocumentAttachment {
  id: ID;
  file: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  uploaded_at: string;
  uploaded_by_name?: string;
}

export interface Document {
  id: ID;
  tracking_id: string;
  title: string;
  subject: string;
  reference_number: string;
  mail_direction: DocumentDirection;
  sender_name: string;
  sender_organization?: string;
  sender_address?: string;
  sender_email?: string;
  sender_phone?: string;
  receiver_name: string;
  receiver_organization?: string;
  receiver_address?: string;
  receiver_email?: string;
  receiver_phone?: string;
  document_date: string;
  received_date?: string;
  due_date?: string | null;
  document_type?: DocumentType;
  document_type_id?: ID;
  document_type_name?: string;
  priority: DocumentPriority;
  status: DocumentStatus;
  document_file?: string | null | File;
  file_name?: string;
  file_size?: number;
  mime_type?: string;
  qr_code?: string | null;
  ocr_text?: string;
  ocr_processed?: boolean;
  ocr_processed_at?: string | null;
  auto_category?: string;
  keywords?: string;
  created_by?: ID;
  created_by_name?: string;
  updated_by?: ID | null;
  updated_by_name?: string;
  assigned_to?: ID | null;
  assigned_to_name?: string;
  assigned_department?: UUID | null;
  assigned_department_name?: string;
  assigned_by?: ID | null;
  assigned_by_name?: string;
  assigned_at?: string | null;
  assignment_note?: string;
  public_submission?: boolean;
  resolution_file?: string | null;
  resolution_file_name?: string;
  resolution_file_size?: number;
  resolution_mime_type?: string;
  resolution_file_url?: string | null;
  resolution_notes?: string;
  resolved_at?: string | null;
  resolved_by?: ID | null;
  resolved_by_name?: string | null;
  signed_file?: string | null;
  signed_file_name?: string;
  signed_file_size?: number;
  signed_mime_type?: string;
  signed_file_url?: string | null;
  signature_note?: string;
  signed_at?: string | null;
  signed_by?: ID | null;
  signed_by_name?: string | null;
  sender_notified_at?: string | null;
  created_at: string;
  updated_at: string;
  metadata?: Record<string, unknown>;
  attachments?: DocumentAttachment[];
}

export interface DocumentCreatePayload {
  title: string;
  subject: string;
  reference_number?: string;
  mail_direction: DocumentDirection;
  sender_name: string;
  sender_organization?: string;
  sender_address?: string;
  sender_email?: string;
  sender_phone?: string;
  receiver_name: string;
  receiver_organization?: string;
  receiver_address?: string;
  receiver_email?: string;
  receiver_phone?: string;
  document_date: string;
  due_date?: string;
  document_type_id: ID;
  priority?: DocumentPriority;
  status?: DocumentStatus;
  document_file?: File | null;
  metadata?: Record<string, unknown>;
}

export interface DocumentListParams {
  status?: DocumentStatus;
  mail_direction?: DocumentDirection;
  priority?: DocumentPriority;
  document_type?: ID;
  assigned_to?: ID;
  assigned_department?: UUID;
  assigned_to_me?: boolean;
  public_submission?: boolean;
  start_date?: string;
  end_date?: string;
  search?: string;
  ordering?: string;
}

export interface PublicDocumentSubmissionPayload {
  title?: string;
  subject: string;
  reference_number?: string;
  sender_name: string;
  sender_organization?: string;
  sender_address?: string;
  sender_email: string;
  sender_phone?: string;
  document_date: string;
  due_date?: string;
  document_type_id: ID;
  department_id: UUID;
  priority?: DocumentPriority;
  document_file: File;
}

export interface DocumentResolutionPayload {
  resolution_file?: File | null;
  resolution_notes?: string;
  forward_to?: ID | null;
}

export interface FinalizePublicDocumentPayload {
  signature_note?: string;
  signed_file?: File | null;
}

export interface PublicDocumentTrackingPayload {
  tracking_id: string;
  sender_email: string;
}

export interface PublicDocumentTrackingResponse {
  document: Document;
  timeline: TrackingEvent[];
}

export interface DocumentAssignPayload {
  documentId: ID;
  assigned_to: ID;
  assignment_note?: string;
}

export interface DocumentStats {
  total_documents: number;
  incoming_mail: number;
  outgoing_mail: number;
  pending_documents: number;
}

export interface DocumentBatchItem {
  id: ID;
  sequence_number: number;
  tracking_id: string;
  title: string;
  status: DocumentStatus;
  created_at: string;
}

export interface DocumentBatch {
  id: ID;
  batch_id: string;
  name: string;
  description: string;
  document_count: number;
  created_by?: ID;
  created_by_name?: string;
  created_at: string;
  completed_at?: string | null;
  status: BatchStatus;
  error_log?: string;
  documents: DocumentBatchItem[];
}

export interface DocumentBatchCreatePayload {
  name: string;
  description?: string;
  sender_name: string;
  sender_organization?: string;
  sender_address?: string;
  sender_email?: string;
  sender_phone?: string;
  receiver_name: string;
  receiver_organization?: string;
  receiver_address?: string;
  receiver_email?: string;
  receiver_phone?: string;
  subject?: string;
  reference_number?: string;
  document_date: string;
  due_date?: string;
  document_type_id: ID;
  priority?: DocumentPriority;
  files: File[];
}

export interface TrackingEvent {
  id: UUID;
  document: ID;
  document_tracking_id?: string;
  document_title?: string;
  department?: UUID | null;
  department_name?: string;
  handled_by?: ID | null;
  handled_by_name?: string;
  status: string;
  remarks: string;
  timestamp: string;
}

export interface TrackingQueryParams {
  document?: ID;
  department?: UUID;
  status?: string;
}

export interface Notification {
  id: UUID;
  title: string;
  message: string;
  notification_type: NotificationType;
  is_read: boolean;
  created_at: string;
  read_at?: string | null;
  action_url?: string;
  related_document?: ID | null;
  related_document_tracking_id?: string;
}

export interface NotificationSummary {
  total: number;
  unread: number;
  alerts: number;
  reminders: number;
}

export interface NotificationQueryParams {
  unread?: boolean;
  type?: NotificationType;
}

export type ContactInterest = "demo" | "deployment" | "migration" | "integration" | "training";
export type ContactMessageStatus = "NEW" | "IN_PROGRESS" | "RESOLVED";

export interface ContactMessage {
  id: UUID;
  full_name: string;
  email: string;
  organization: string;
  interest: ContactInterest;
  message: string;
  attachment?: string | null;
  attachment_url?: string | null;
  attachment_name?: string;
  attachment_size?: number;
  attachment_mime_type?: string;
  status: ContactMessageStatus;
  assigned_team: string;
  handled_by?: ID | null;
  handled_by_name?: string | null;
  internal_note?: string;
  created_at: string;
  updated_at: string;
}

export interface ContactMessageCreatePayload {
  full_name: string;
  email: string;
  organization: string;
  interest: ContactInterest;
  message: string;
  attachment?: File | null;
}

export interface ContactMessageUpdatePayload {
  status?: ContactMessageStatus;
  assigned_team?: string;
  internal_note?: string;
}

export interface WorkflowStep {
  id: UUID;
  step_order: number;
  department?: UUID | null;
  department_name?: string;
  step_type: WorkflowStepType;
}

export interface WorkflowTemplate {
  id: UUID;
  name: string;
  description: string;
  created_by?: ID | null;
  created_at: string;
  steps?: WorkflowStep[];
}

export interface DocumentWorkflow {
  id: UUID;
  document: ID;
  document_tracking_id?: string;
  document_title?: string;
  document_status?: DocumentStatus;
  workflow_template: UUID;
  workflow_template_name?: string;
  current_step?: WorkflowStep | null;
  started_at: string;
  completed: boolean;
  completed_at?: string | null;
}

export interface WorkflowAction {
  id: UUID;
  workflow: UUID;
  step?: UUID | null;
  step_details?: WorkflowStep | null;
  performed_by?: ID | null;
  performed_by_name?: string;
  action: WorkflowActionType;
  comment: string;
  performed_at: string;
}

export interface WorkflowTemplatePayload {
  name: string;
  description?: string;
  steps: Array<{
    step_order: number;
    department?: UUID | null;
    step_type: WorkflowStepType;
  }>;
}

export interface CreateDocumentWorkflowPayload {
  document: ID;
  workflow_template: UUID;
}

export interface WorkflowQueryParams {
  completed?: boolean;
  document?: ID;
}

export interface CreateWorkflowActionPayload {
  workflow: UUID;
  step?: UUID | null;
  action: WorkflowActionType;
  comment?: string;
}

export interface ReportSummary {
  total_documents: number;
  archived_documents: number;
  active_documents: number;
  overdue_documents: number;
  average_document_age_days: number;
}

export interface ReportBreakdownItem {
  total: number;
  status?: string;
  priority?: string;
  mail_direction?: string;
}

export interface DashboardReport {
  generated_at: string;
  filters: Record<string, string>;
  summary: ReportSummary;
  breakdowns: {
    by_status: ReportBreakdownItem[];
    by_priority: ReportBreakdownItem[];
    by_direction: ReportBreakdownItem[];
  };
}

export interface DepartmentPerformanceItem {
  department__id: UUID | null;
  department__name: string | null;
  total_movements: number;
  unique_documents: number;
}

export interface DepartmentPerformanceReport {
  results: DepartmentPerformanceItem[];
}

export interface DocumentFlowItem {
  day: string;
  status: string;
  total: number;
}

export interface DocumentFlowReport {
  results: DocumentFlowItem[];
}

export interface ReportQueryParams {
  start_date?: string;
  end_date?: string;
  mail_direction?: DocumentDirection;
  status?: DocumentStatus;
}
