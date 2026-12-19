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
// 5. Academic Tracking & Curricula Types
// ==========================================

export type SectionType =
  | 'BASIC'
  | 'GENERAL'
  | 'SPECIFIC_REQUIREMENT'
  | 'SPECIALIZED'
  | 'SURVEY'
  | 'MINOR'
  | 'FREE';

export interface SectionCurriculumItem {
  id: string;
  curriculum_id: string;
  section_type: SectionType;
  title: string;
  required_credits: number;
  sort_order: number;
}

export interface CurriculumItem {
  id: string;
  code: string;
  name: string;
  department_id: string;
  department?: DepartmentItem;
  degree: string;
  program_type: string;
  track_type: string;
  active_year: string;
  due_year: string;
  total_credits: number;
  is_active: boolean;
  sections?: SectionCurriculumItem[];
}

export interface StudentAcademicProfileItem {
  user_id: string;
  curriculum_id?: string | null;
  minor_department_id?: string | null;
  pdpa_agreed: boolean;
  curriculum?: CurriculumItem | null;
}

export interface TrackedCourseItem {
  course_id: string;
  course_code: string;
  name: string;
  credits: number;
  section_curriculum_id?: string;
  section_type: SectionType;
  section_title: string;
  group_name?: string;
  semester: number;
  grade?: string;
  completed: boolean;
  is_custom: boolean;
}

export interface SectionProgressItem {
  section_curriculum_id?: string;
  section_type: SectionType;
  title: string;
  completed_credits: number;
  required_credits: number;
}

export interface TrackingOverviewData {
  curriculum?: CurriculumItem | null;
  minor_department_id?: string | null;
  total_completed_credits: number;
  total_required_credits: number;
  progress: SectionProgressItem[];
  subjects: TrackedCourseItem[];
}

export interface UpsertStudentCoursePayload {
  section_curriculum_id?: string | null;
  semester: number;
  grade?: string;
  completed: boolean;
}

export interface AddCustomSubjectPayload {
  course_code: string;
  name: string;
  credits: number;
  section_curriculum_id?: string | null;
  semester: number;
  grade?: string;
  completed: boolean;
}

// ==========================================
// 6. Internships & Reviews Types
// ==========================================

export interface InternshipItem {
  id: string;
  company: string;
  position: string;
  detail: string;
  language_tag: string;
  logo_placeholder: string;
  logo_url: string;
  location: string;
  apply_url: string;
  deadline?: string | null;
  is_active: boolean;
  is_bookmarked?: boolean;
  created_at: string;
  updated_at: string;
}

export interface ListInternshipsParams {
  q?: string;
  language_tag?: string;
  sort?: 'newest' | 'oldest' | string;
  page?: number;
  limit?: number;
}

export interface Review {
  id: string;
  user_id?: string | null;
  internship_id?: string | null;
  company: string;
  role: string;
  content: string;
  rating: number;
  language_tag: string;
  logo_placeholder: string;
  author: string;
  date: string;
  status: string;
  reject_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateReviewPayload {
  internship_id?: string | null;
  company: string;
  role: string;
  content: string;
  rating: number;
  language_tag?: string;
  logo_placeholder?: string;
}

// ==========================================
// 7. Documents & Forms Types
// ==========================================

export interface DocumentApiItem {
  id: string;
  name: string;
  details: string;
  category: string;
  status: 'failed' | 'pending' | 'neutral' | 'none';
  file_url: string;
  file_name: string;
  file_size: number;
  is_active: boolean;
  is_bookmarked?: boolean;
  created_at: string;
  updated_at: string;
}

export interface ListDocumentsParams {
  q?: string;
  category?: string;
  page?: number;
  limit?: number;
}

// ==========================================
// 8. Clubs Types
// ==========================================

export interface ClubActivityApiItem {
  title: string;
  description: string;
  imageUrl: string;
}

export interface ClubAchievementApiItem {
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
}

export interface ClubApiItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  about_text: string;
  activities_text: string;
  image_url: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  email: string;
  phone: string;
  building: string;
  gallery_images: string[];
  activities: ClubActivityApiItem[];
  achievements: ClubAchievementApiItem[];
  sort_order: number;
  is_active: boolean;
}

export interface ListClubsParams {
  q?: string;
  category?: string;
  page?: number;
  limit?: number;
}
