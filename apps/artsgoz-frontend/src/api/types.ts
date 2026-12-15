// Common API response structure
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  meta?: PaginationMeta;
  message?: string;
  error?: string | { code: string; message: string };
  detail?: string;
}

export class ApiError extends Error {
  status?: number;
  data?: unknown;
  detail?: string;

  constructor(
    message: string,
    status?: number,
    data?: unknown,
    detail?: string,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.detail = detail;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

// ==========================================
// 1. User, Auth & PDPA Module Types
// ==========================================

export interface LoginRequest {
  id_token: string;
}

export interface User {
  id: string;
  firebase_uid?: string;
  username: string;
  email: string;
  role: string;
  avatar_url: string;
  full_name?: string;
  nickname?: string;
  phone?: string;
  student_id?: string | null;
  curriculum_id?: string | null;
  minor_department_id?: string | null;
  pdpa_agreed?: boolean;
  pdpa_agreed_at?: string | null;
  pdpa_version?: string;
  created_at: string;
  updated_at: string;
}

export interface PDPAStatus {
  agreed: boolean;
  agreed_at?: string | null;
  version?: string;
}

export interface UpdateProfileInput {
  username?: string;
  avatar_url?: string;
  full_name?: string;
  nickname?: string;
  phone?: string;
  student_id?: string | null;
  curriculum_id?: string | null;
  minor_department_id?: string | null;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  user: User;
  data: { token: string; user: User };
}

export interface RegisterRequest extends LoginRequest {
  username?: string;
}

export interface MeResponse {
  success: boolean;
  user: User;
  data: User;
}

export interface AdminDashboardResponse {
  message: string;
  role: string;
}

export interface UpdateUserRoleRequest {
  role: string;
}

// ==========================================
// 2. FAQ Module Types
// ==========================================

export interface ListFAQsInput {
  tag?: string;
  q?: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  tags?: string[];
  sortOrder?: number;
  isActive?: boolean;
}

export interface CreateFAQInput {
  question: string;
  answer: string;
  tags?: string[];
  sortOrder?: number;
}

export interface CreateFAQOutput {
  id: string;
}

// ==========================================
// 3. Contact Module Types
// ==========================================

export interface SubmitContactInput {
  name: string;
  studentId?: string;
  email: string;
  category: string;
  message: string;
}

export interface SubmitContactOutput {
  id: string;
}

export interface ContactItem {
  id: string;
  name: string;
  studentId?: string;
  email: string;
  category: string;
  message: string;
  status: string;
  reply: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReplyContactInput {
  status: string;
  reply?: string;
}

// ==========================================
// 4. Departments & Professors Types
// ==========================================

export interface DepartmentItem {
  id: string;
  code: string;
  name: string;
  section: 'EAST' | 'WEST' | 'GENERAL' | 'OTHERS' | string;
  website: string;
  facebook_url: string;
  phone: string;
}

export interface ProfessorItem {
  id: string;
  name: string;
  abbreviation: string;
  email: string;
  department_id: string;
  department_code: string;
  department_name: string;
  status: string;
  location: string;
  achievements: string[];
  qualifications: string[];
  courses: string[];
  is_active: boolean;
}

export interface ProfessorFiltersData {
  departments: DepartmentItem[];
  statuses: string[];
}

export interface ListProfessorsParams {
  q?: string;
  department_id?: string;
  department?: string;
  status?: string;
  page?: number;
  limit?: number;
}

// ==========================================
// 5. Reviews Types (Baseline preserved until PR #2)
// ==========================================

export interface Review {
  id: string;
  company: string;
  role: string;
  content: string;
  author: string;
  date: string;
  status: string;
  created_at: string;
  updated_at: string;
}
