import { backendRequest } from '@base-components';

export interface AdminInternshipItem {
  id: string;
  position: string;
  company: string;
  category: string;
  workMode: 'Onsite' | 'Hybrid' | 'WFH';
  stipend: string;
  location: string;
  duration: string;
  deadline: string;
  applyUrl: string;
  thumbnailUrl: string;
  summary: string;
  responsibilities: string;
  mustHave: string;
  niceToHave: string;
  benefits: string;
  documents: string;
  status: 'open' | 'closed' | 'draft';
  updatedAt: string;
}

export interface AdminCalendarEvent {
  id: string;
  title: string;
  titleEn: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  location: string;
  tag: 'important' | 'activity' | 'academic' | 'meeting';
  source: 'manual' | 'google_calendar';
}

export interface GoogleCalendarSyncConfig {
  calendarId: string;
  enabled: boolean;
  lastSyncedAt: string | null;
}

export interface AdminBannerSlide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tag: string;
  ctaLabel: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  linkUrl: string;
  order: number;
  isActive: boolean;
}

export interface AdminDepartmentItem {
  id: string;
  code: string;
  name: string;
  section?: string;
}

export interface AdminProfessorItem {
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
  is_active?: boolean;
}

export interface AdminDocumentItem {
  id: string;
  titleTh: string;
  titleEn: string;
  departmentTh: string;
  revisionTh: string;
  totalCredits: string;
  category: 'curriculum' | 'petition' | 'general';
  downloadUrl: string;
  updatedAt: string;
}

export interface AdminMajorItem {
  id: string;
  nameTh: string;
  nameEn: string;
  departmentTh: string;
  revisionTh: string;
  totalCredits: string;
  majorCredits: number;
  minorCredits: number;
  tuitionPerSemester: string;
  summaryTh: string;
  pdfUrl: string;
  websiteUrl: string;
}

export interface ClubAchievementItem {
  id: string;
  title: string;
  venue: string;
  description: string;
}

export interface AdminClubItem {
  id: string;
  nameTh: string;
  category: string;
  logoUrl: string;
  galleryUrls: string[];
  aboutText: string;
  activitiesText: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  email: string;
  achievements: ClubAchievementItem[];
}

export interface AdminAboutDownloadItem {
  id: string;
  name: string;
  desc: string;
  format: string;
  url: string;
}

export interface AdminAboutConfig {
  academicYear: string;
  title: string;
  description: string;
  visionPoints: string[];
  policyPoints: string[];
  disbursementImageUrl: string;
  downloads: AdminAboutDownloadItem[];
}

export interface AdminContactTicket {
  id: string;
  name: string;
  studentId?: string;
  email: string;
  category: string;
  message: string;
  status: string;
  reply: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminFaqItem {
  id: string;
  question: string;
  answer: string;
  tags?: string[];
  sortOrder?: number;
  isActive?: boolean;
}

export const gozAdminApi = {
  // ── 1. Internships (/admin/internships) ──
  listInternships: () =>
    backendRequest<{ data: AdminInternshipItem[] }>('/admin/internships', {}, true),
  createInternship: (payload: Omit<AdminInternshipItem, 'id' | 'updatedAt'>) =>
    backendRequest<{ data: AdminInternshipItem }>(
      '/admin/internships',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),
  updateInternship: (id: string, payload: Partial<AdminInternshipItem>) =>
    backendRequest<{ data: AdminInternshipItem }>(
      `/admin/internships/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteInternship: (id: string) =>
    backendRequest<unknown>(
      `/admin/internships/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    ),

  // ── 2. Calendar Events (/admin/events) ──
  listEvents: () =>
    backendRequest<{
      data: AdminCalendarEvent[];
      googleSync?: GoogleCalendarSyncConfig;
    }>('/admin/events', {}, true),
  createEvent: (payload: Omit<AdminCalendarEvent, 'id'>) =>
    backendRequest<{ data: AdminCalendarEvent }>(
      '/admin/events',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),
  updateEvent: (id: string, payload: Partial<AdminCalendarEvent>) =>
    backendRequest<{ data: AdminCalendarEvent }>(
      `/admin/events/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteEvent: (id: string) =>
    backendRequest<unknown>(
      `/admin/events/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    ),
  syncGoogleCalendar: (payload: { calendarId: string; enabled: boolean }) =>
    backendRequest<{ data: GoogleCalendarSyncConfig }>(
      '/admin/events/sync-google',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),

  // ── 3. Home Banners (/admin/banners) ──
  listBanners: () =>
    backendRequest<{ data: AdminBannerSlide[] }>('/admin/banners', {}, true),
  createBanner: (payload: Omit<AdminBannerSlide, 'id'>) =>
    backendRequest<{ data: AdminBannerSlide }>(
      '/admin/banners',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),
  updateBanner: (id: string, payload: Partial<AdminBannerSlide>) =>
    backendRequest<{ data: AdminBannerSlide }>(
      `/admin/banners/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteBanner: (id: string) =>
    backendRequest<unknown>(
      `/admin/banners/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    ),

  // ── 4. Professors & Departments (Aligned with PR #88 live backend) ──
  listDepartments: () =>
    backendRequest<{ data: AdminDepartmentItem[] }>('/departments', {}, false),
  listProfessors: (limit = 500) =>
    backendRequest<{ data: AdminProfessorItem[] }>(
      `/professors?limit=${limit}`,
      {},
      false,
    ),
  createProfessor: (payload: Partial<AdminProfessorItem>) =>
    backendRequest<{ data: AdminProfessorItem }>(
      '/admin/professors',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),
  updateProfessor: (id: string, payload: Partial<AdminProfessorItem>) =>
    backendRequest<{ data: AdminProfessorItem }>(
      `/admin/professors/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteProfessor: (id: string) =>
    backendRequest<unknown>(
      `/admin/professors/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    ),
  importProfessors: (rows: Partial<AdminProfessorItem>[]) =>
    backendRequest<{ imported: number }>(
      '/admin/professors/import',
      { method: 'POST', body: JSON.stringify({ professors: rows }) },
      true,
    ),

  // ── 5. Documents & Curriculum (/admin/documents, /admin/curriculum) ──
  listDocuments: () =>
    backendRequest<{ data: AdminDocumentItem[] }>('/admin/documents', {}, true),
  createDocument: (payload: Omit<AdminDocumentItem, 'id' | 'updatedAt'>) =>
    backendRequest<{ data: AdminDocumentItem }>(
      '/admin/documents',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),
  updateDocument: (id: string, payload: Partial<AdminDocumentItem>) =>
    backendRequest<{ data: AdminDocumentItem }>(
      `/admin/documents/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteDocument: (id: string) =>
    backendRequest<unknown>(
      `/admin/documents/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    ),
  listMajors: () =>
    backendRequest<{ data: AdminMajorItem[] }>('/admin/curriculum', {}, true),
  saveMajor: (id: string, payload: Partial<AdminMajorItem>) =>
    backendRequest<{ data: AdminMajorItem }>(
      `/admin/curriculum/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  createMajor: (payload: Omit<AdminMajorItem, 'id'>) =>
    backendRequest<{ data: AdminMajorItem }>(
      '/admin/curriculum',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),

  // ── 6. Clubs (/admin/clubs) ──
  listClubs: () =>
    backendRequest<{ data: AdminClubItem[] }>('/admin/clubs', {}, true),
  createClub: (payload: Omit<AdminClubItem, 'id'>) =>
    backendRequest<{ data: AdminClubItem }>(
      '/admin/clubs',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),
  updateClub: (id: string, payload: Partial<AdminClubItem>) =>
    backendRequest<{ data: AdminClubItem }>(
      `/admin/clubs/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteClub: (id: string) =>
    backendRequest<unknown>(
      `/admin/clubs/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    ),

  // ── 7. About GOZ, Contacts (/admin/contacts) & FAQs (/faqs) ──
  getAboutConfig: () =>
    backendRequest<{ data: AdminAboutConfig }>('/admin/about', {}, true),
  saveAboutConfig: (payload: AdminAboutConfig) =>
    backendRequest<{ data: AdminAboutConfig }>(
      '/admin/about',
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  listContacts: () =>
    backendRequest<{ data: AdminContactTicket[] }>('/admin/contacts', {}, true),
  replyContact: (
    id: string,
    payload: { status: string; reply?: string },
  ) =>
    backendRequest<unknown>(
      `/admin/contacts/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  listFaqs: () =>
    backendRequest<{ data: AdminFaqItem[] }>('/faqs', {}, false),
  createFaq: (payload: {
    question: string;
    answer: string;
    tags?: string[];
    sortOrder?: number;
  }) =>
    backendRequest<{ data: { id: string } }>(
      '/faqs',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),
};
