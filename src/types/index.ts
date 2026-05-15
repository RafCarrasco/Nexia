// ─── Enums de Status ────────────────────────────────────────────────────────

export type PaymentItemStatus =
  | "draft"
  | "awaiting_docs"
  | "pending_review"
  | "ready"
  | "approved"
  | "scheduled"
  | "awaiting_bank"
  | "paid"
  | "cancelled"
  | "questioned";

export type RequestStatus =
  | "draft"
  | "sent_for_approval"
  | "approved"
  | "partially_approved"
  | "questioned"
  | "completed";

// ─── Entidades Core ──────────────────────────────────────────────────────────

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface Client {
  id: string;
  tenant_id: string;
  name: string;
  email: string;
  company: string;
  country: string;
  created_at: string;
}

export interface PaymentItem {
  id: string;
  request_id: string;
  tenant_id: string;
  vendor: string;
  description: string;
  amount: number;
  currency: string;
  due_date: string;
  status: PaymentItemStatus;
  document_url?: string;
  document_name?: string;
  notes?: string;
  assignee_id?: string;
  client_comment?: string;
  created_at: string;
  updated_at: string;
}

export interface ApprovalRequest {
  id: string;
  tenant_id: string;
  client_id: string;
  title: string;
  status: RequestStatus;
  magic_token?: string;
  magic_token_expires_at?: string;
  sent_at?: string;
  completed_at?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  // joined
  client?: Client;
  items?: PaymentItem[];
}

export interface Profile {
  id: string;
  tenant_id: string;
  full_name: string;
  email: string;
  role: "admin" | "analyst";
  avatar_url?: string;
  created_at: string;
}

// ─── Tipos de UI ─────────────────────────────────────────────────────────────

export interface StatusConfig {
  label: string;
  color: string;
  bg: string;
  dot: string;
}

export type SortDirection = "asc" | "desc";

export interface TableFilter {
  status?: PaymentItemStatus | RequestStatus | "all";
  client_id?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
}
