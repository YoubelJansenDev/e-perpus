export type UserRole = "visitor" | "admin";

export interface User {
  id: string;
  member_code?: string;
  full_name: string;
  email?: string;
  nfc_card_uid?: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  user: User;
  is_new_user: boolean;
}

export interface Theme {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon_name: string;
  accent_bg_hex: string;
  accent_fg_hex: string;
  primary_rack_code?: string;
  book_count: number;
}

export interface RoutePoint {
  x: number;
  y: number;
}

export interface DirectionStep {
  step: number;
  title: string;
  detail: string;
}

export interface Rack {
  id: string;
  code: string;
  name: string;
  floor: number;
  primary_theme_id?: string;
  theme_slug?: string;
  theme_name?: string;
  zone_label: string;
  side_direction: "kiri" | "kanan" | "depan";
  map_x: number;
  map_y: number;
  map_width: number;
  map_height: number;
  route_path: RoutePoint[];
  directions: DirectionStep[];
}

export interface RackDetailResponse {
  rack: Rack;
  floor_racks: Rack[];
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  call_number: string;
  theme_id: string;
  theme_slug: string;
  theme_name: string;
  rack_id: string;
  rack_code: string;
  rack_name: string;
  rack_floor: number;
  total_copies: number;
  available_copies: number;
  cover_code: string;
  cover_color_hex: string;
  created_at: string;
  updated_at: string;
}

export type DueStatus = "overdue" | "due_soon" | "on_track" | "returned";

export interface Loan {
  id: string;
  book_id: string;
  book_title: string;
  call_number: string;
  rack_code: string;
  rack_name: string;
  theme_name: string;
  borrower_id?: string;
  borrower_name: string;
  member_code: string;
  reminder_email: string;
  reminder_enabled: boolean;
  borrowed_at: string;
  due_date: string;
  returned_at?: string;
  status: "active" | "returned";
  days_remaining: number;
  due_status: DueStatus;
  created_at: string;
}

export interface EmailReminder {
  id: string;
  loan_id: string;
  recipient_email: string;
  reminder_type: "h_minus_3" | "h_minus_1" | "due_day" | "manual";
  scheduled_for: string;
  status: "pending" | "sent" | "failed" | "cancelled";
  sent_at?: string;
  error_message?: string;
  triggered_by?: string;
  created_at: string;
}

export interface LoanDetail {
  loan: Loan;
  reminders: EmailReminder[];
}

export interface DashboardSummary {
  total_books: number;
  active_loans: number;
  due_soon: number;
}

export interface MemberSummary {
  id: string;
  member_code: string;
  full_name: string;
  email?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}
