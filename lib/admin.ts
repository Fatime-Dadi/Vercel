export const USER_ROLES = ["Admin", "Registry", "Staff"] as const;

export const DOCUMENT_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  REGISTERED: "Registered",
  PROCESSING: "Processing",
  RESOLVED: "Resolved",
  PENDING_ADMIN_SIGNATURE: "Pending Admin Signature",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};

export const PRIORITY_LABELS: Record<string, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
  TASK: "Task",
  REMINDER: "Reminder",
  ALERT: "Alert",
};

export function formatDate(value?: string | null) {
  if (!value) {
    return "N/A";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value?: string | null) {
  if (!value) {
    return "N/A";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getInitials(value?: string | null) {
  if (!value) {
    return "NA";
  }

  const parts = value.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "NA";
}
