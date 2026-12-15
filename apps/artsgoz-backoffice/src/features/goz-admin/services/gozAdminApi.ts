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

// ── Go Backend Raw DTOs & Adapters ───────────────────────────────────────────

interface BackendPaginatedMeta {
  page?: number;
  limit?: number;
  total?: number;
  total_pages?: number;
}

interface BackendInternship {
  id: string;
  company?: string;
  position?: string;
  detail?: string;
  language_tag?: string;
  logo_url?: string;
  location?: string;
  apply_url?: string;
  deadline?: string | null;
  is_active?: boolean;
  updated_at?: string;
  created_at?: string;
}

interface BackendDocument {
  id: string;
  name?: string;
  details?: string;
  category?: string;
  status?: string;
  file_url?: string;
  file_name?: string;
  file_size?: number;
  is_active?: boolean;
  updated_at?: string;
  created_at?: string;
}

interface BackendClub {
  id: string;
  slug?: string;
  name?: string;
  category?: string;
  description?: string;
  about_text?: string;
  activities_text?: string;
  image_url?: string;
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  email?: string;
  gallery_images?: string[];
  achievements?: {
    title?: string;
    subtitle?: string;
    description?: string;
    imageUrl?: string;
  }[];
  is_active?: boolean;
}

interface BackendCurriculum {
  id: string;
  code?: string;
  name?: string;
  department_id?: string;
  department?: { id?: string; code?: string; name?: string };
  degree?: string;
  program_type?: string;
  track_type?: string;
  active_year?: string;
  due_year?: string;
  total_credits?: number;
  is_active?: boolean;
}

const CATEGORY_TO_LANG: Record<string, string> = {
  ภาษาญี่ปุ่น: 'japanese',
  ภาษาจีน: 'chinese',
  ภาษาเกาหลี: 'korean',
  ภาษาอังกฤษ: 'english',
  ภาษาฝรั่งเศส: 'french',
  ภาษาสเปน: 'spanish',
  ภาษาเยอรมัน: 'german',
  ภาษาไทย: 'thai',
};

const LANG_TO_CATEGORY: Record<string, string> = {
  japanese: 'ภาษาญี่ปุ่น',
  chinese: 'ภาษาจีน',
  korean: 'ภาษาเกาหลี',
  english: 'ภาษาอังกฤษ',
  french: 'ภาษาฝรั่งเศส',
  spanish: 'ภาษาสเปน',
  german: 'ภาษาเยอรมัน',
  thai: 'ภาษาไทย',
};

function extractTaggedBlock(raw: string, label: string): string {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`\\[${escaped}\\]\\n([\\s\\S]*?)(?=\\n\\n\\[|$)`);
  const match = raw.match(re);
  return match ? match[1].trim() : '';
}

function extractInlineMeta(raw: string, label: string): string {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`^${escaped}:\\s*(.+)$`, 'm');
  const match = raw.match(re);
  return match ? match[1].trim() : '';
}

function mapBackendInternshipToAdmin(raw: BackendInternship): AdminInternshipItem {
  const detail = raw.detail || '';
  const hasStructured =
    detail.includes('[รายละเอียด]') || detail.includes('รูปแบบงาน:');
  const workModeRaw = extractInlineMeta(detail, 'รูปแบบงาน');
  const workMode: AdminInternshipItem['workMode'] =
    workModeRaw === 'Onsite' || workModeRaw === 'WFH' || workModeRaw === 'Hybrid'
      ? workModeRaw
      : 'Hybrid';
  const customCategory = extractInlineMeta(detail, 'หมวดหมู่');
  const langTag = (raw.language_tag || 'english').toLowerCase();

  return {
    id: raw.id,
    position: raw.position || '',
    company: raw.company || '',
    category: customCategory || LANG_TO_CATEGORY[langTag] || 'อื่น ๆ',
    workMode,
    stipend: extractInlineMeta(detail, 'ค่าตอบแทน'),
    location: raw.location || '',
    duration: extractInlineMeta(detail, 'ระยะเวลา'),
    deadline: raw.deadline ? String(raw.deadline).slice(0, 10) : '',
    applyUrl: raw.apply_url || '',
    thumbnailUrl: raw.logo_url || '',
    summary: hasStructured ? extractTaggedBlock(detail, 'รายละเอียด') : detail,
    responsibilities: extractTaggedBlock(detail, 'หน้าที่ความรับผิดชอบ'),
    mustHave: extractTaggedBlock(detail, 'คุณสมบัติที่จำเป็น'),
    niceToHave: extractTaggedBlock(detail, 'คุณสมบัติเพิ่มเติม'),
    benefits: extractTaggedBlock(detail, 'สวัสดิการ'),
    documents: extractTaggedBlock(detail, 'เอกสารประกอบการสมัคร'),
    status: raw.is_active === false ? 'closed' : 'open',
    updatedAt: raw.updated_at || raw.created_at || '',
  };
}

function serializeInternshipDetail(payload: Partial<AdminInternshipItem>): string {
  const metaLines: string[] = [];
  if (payload.category) metaLines.push(`หมวดหมู่: ${payload.category}`);
  if (payload.workMode) metaLines.push(`รูปแบบงาน: ${payload.workMode}`);
  if (payload.stipend?.trim()) metaLines.push(`ค่าตอบแทน: ${payload.stipend.trim()}`);
  if (payload.duration?.trim()) metaLines.push(`ระยะเวลา: ${payload.duration.trim()}`);

  const blocks: string[] = [];
  if (metaLines.length > 0) blocks.push(metaLines.join('\n'));
  if (payload.summary?.trim()) blocks.push(`[รายละเอียด]\n${payload.summary.trim()}`);
  if (payload.responsibilities?.trim()) {
    blocks.push(`[หน้าที่ความรับผิดชอบ]\n${payload.responsibilities.trim()}`);
  }
  if (payload.mustHave?.trim()) {
    blocks.push(`[คุณสมบัติที่จำเป็น]\n${payload.mustHave.trim()}`);
  }
  if (payload.niceToHave?.trim()) {
    blocks.push(`[คุณสมบัติเพิ่มเติม]\n${payload.niceToHave.trim()}`);
  }
  if (payload.benefits?.trim()) {
    blocks.push(`[สวัสดิการ]\n${payload.benefits.trim()}`);
  }
  if (payload.documents?.trim()) {
    blocks.push(`[เอกสารประกอบการสมัคร]\n${payload.documents.trim()}`);
  }
  return blocks.join('\n\n');
}

function mapAdminInternshipToBackend(
  payload: Partial<AdminInternshipItem>,
  isPartial = false,
): Record<string, unknown> {
  // Status-only toggle leverages backend partial update (UpdateInternshipInput)
  const keys = Object.keys(payload);
  if (isPartial && keys.length === 1 && keys[0] === 'status') {
    return { is_active: payload.status === 'open' };
  }

  const body: Record<string, unknown> = {};
  if (payload.company !== undefined) body.company = payload.company.trim();
  if (payload.position !== undefined) body.position = payload.position.trim();
  if (payload.location !== undefined) body.location = payload.location.trim();
  if (payload.applyUrl !== undefined) body.apply_url = payload.applyUrl.trim();
  if (payload.thumbnailUrl !== undefined) body.logo_url = payload.thumbnailUrl.trim();
  if (payload.category !== undefined) {
    body.language_tag = CATEGORY_TO_LANG[payload.category] || 'english';
  }
  if (payload.deadline !== undefined) {
    const trimmed = payload.deadline.trim();
    body.deadline = trimmed ? trimmed.slice(0, 10) : '';
  }
  if (payload.status !== undefined) {
    body.is_active = payload.status === 'open';
  }
  if (
    payload.summary !== undefined ||
    payload.responsibilities !== undefined ||
    payload.mustHave !== undefined ||
    payload.niceToHave !== undefined ||
    payload.benefits !== undefined ||
    payload.documents !== undefined ||
    payload.workMode !== undefined ||
    payload.stipend !== undefined ||
    payload.duration !== undefined
  ) {
    body.detail = serializeInternshipDetail(payload);
  }
  return body;
}

function mapBackendDocCategoryToAdmin(
  cat?: string,
): AdminDocumentItem['category'] {
  const norm = (cat || '').toLowerCase();
  if (norm === 'courses' || norm === 'curriculum') return 'curriculum';
  if (
    norm === 'kos' ||
    norm === 'scholarships' ||
    norm === 'internships' ||
    norm === 'petition'
  ) {
    return 'petition';
  }
  return 'general';
}

function mapAdminDocCategoryToBackend(cat?: AdminDocumentItem['category']): string {
  if (cat === 'curriculum') return 'courses';
  if (cat === 'petition') return 'kos';
  return 'others';
}

function mapBackendDocumentToAdmin(raw: BackendDocument): AdminDocumentItem {
  const details = raw.details || '';
  const dept = extractInlineMeta(details, 'ภาควิชา');
  const rev = extractInlineMeta(details, 'ฉบับปรับปรุง');
  const credits = extractInlineMeta(details, 'หน่วยกิต');
  const titleEn = extractInlineMeta(details, 'ชื่อภาษาอังกฤษ');

  return {
    id: raw.id,
    titleTh: raw.name || '',
    titleEn,
    departmentTh: dept || details,
    revisionTh: rev,
    totalCredits: credits,
    category: mapBackendDocCategoryToAdmin(raw.category),
    downloadUrl: raw.file_url || '',
    updatedAt: raw.updated_at || raw.created_at || '',
  };
}

function mapAdminDocumentToBackend(
  payload: Partial<AdminDocumentItem>,
): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (payload.titleTh !== undefined) body.name = payload.titleTh.trim();
  if (payload.downloadUrl !== undefined) {
    const url = payload.downloadUrl.trim();
    body.file_url = url;
    try {
      const seg = new URL(url).pathname.split('/').pop();
      if (seg) body.file_name = decodeURIComponent(seg);
    } catch {
      // ignore non-URL parse here; backend validates http/https
    }
  }
  if (payload.category !== undefined) {
    body.category = mapAdminDocCategoryToBackend(payload.category);
  }
  const detailLines: string[] = [];
  if (payload.departmentTh?.trim()) {
    detailLines.push(`ภาควิชา: ${payload.departmentTh.trim()}`);
  }
  if (payload.titleEn?.trim()) {
    detailLines.push(`ชื่อภาษาอังกฤษ: ${payload.titleEn.trim()}`);
  }
  if (payload.revisionTh?.trim()) {
    detailLines.push(`ฉบับปรับปรุง: ${payload.revisionTh.trim()}`);
  }
  if (payload.totalCredits?.trim()) {
    detailLines.push(`หน่วยกิต: ${payload.totalCredits.trim()}`);
  }
  if (detailLines.length > 0) {
    body.details = detailLines.join('\n');
  }
  return body;
}

function mapBackendClubToAdmin(raw: BackendClub): AdminClubItem {
  return {
    id: raw.id,
    nameTh: raw.name || '',
    category: raw.category || 'ทั่วไป',
    logoUrl: raw.image_url || '',
    galleryUrls: Array.isArray(raw.gallery_images) ? raw.gallery_images : [],
    aboutText: raw.about_text || raw.description || '',
    activitiesText: raw.activities_text || '',
    instagram: raw.instagram || '',
    facebook: raw.facebook || '',
    tiktok: raw.tiktok || '',
    email: raw.email || '',
    achievements: Array.isArray(raw.achievements)
      ? raw.achievements.map((a, idx) => ({
          id: `ach-${raw.id}-${idx}`,
          title: a.title || '',
          venue: a.subtitle || '',
          description: a.description || '',
        }))
      : [],
  };
}

function mapAdminClubToBackend(
  payload: Partial<AdminClubItem>,
): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (payload.nameTh !== undefined) body.name = payload.nameTh.trim();
  if (payload.category !== undefined) body.category = payload.category.trim();
  if (payload.logoUrl !== undefined) body.image_url = payload.logoUrl.trim();
  if (payload.galleryUrls !== undefined) body.gallery_images = payload.galleryUrls;
  if (payload.aboutText !== undefined) {
    const about = payload.aboutText.trim();
    body.about_text = about;
    body.description = about.slice(0, 220);
  }
  if (payload.activitiesText !== undefined) {
    body.activities_text = payload.activitiesText.trim();
  }
  if (payload.instagram !== undefined) body.instagram = payload.instagram.trim();
  if (payload.facebook !== undefined) body.facebook = payload.facebook.trim();
  if (payload.tiktok !== undefined) body.tiktok = payload.tiktok.trim();
  if (payload.email !== undefined) body.email = payload.email.trim();
  if (payload.achievements !== undefined) {
    body.achievements = payload.achievements
      .filter((a) => a.title.trim() || a.description.trim())
      .map((a) => ({
        title: a.title.trim(),
        subtitle: a.venue.trim(),
        description: a.description.trim(),
        imageUrl: '',
      }));
  }
  return body;
}

function mapBackendCurriculumToMajor(raw: BackendCurriculum): AdminMajorItem {
  const trackLabel =
    raw.track_type === 'MAJOR_MINOR'
      ? 'เอก-โท'
      : raw.track_type === 'MINOR_ONLY'
        ? 'วิชาโท'
        : 'เอกเดี่ยว';
  return {
    id: raw.id,
    nameTh: raw.name || '',
    nameEn: raw.code || '',
    departmentTh: raw.department?.name || '',
    revisionTh: raw.active_year ? `หลักสูตร พ.ศ. ${raw.active_year}` : '',
    totalCredits: String(raw.total_credits ?? 129),
    majorCredits: raw.track_type === 'MINOR_ONLY' ? 0 : 48,
    minorCredits: raw.track_type === 'SINGLE_MAJOR' ? 0 : 18,
    tuitionPerSemester: '21,000 บาท / ภาคการศึกษา',
    summaryTh: `${trackLabel} (${raw.program_type || 'NORMAL'})`,
    pdfUrl: '',
    websiteUrl: '',
  };
}

export const gozAdminApi = {
  // ── 1. Internships (/admin/internships) ──
  listInternships: async (): Promise<{ data: AdminInternshipItem[] }> => {
    const res = await backendRequest<{
      data: BackendInternship[];
      meta?: BackendPaginatedMeta;
    }>('/admin/internships?include_inactive=true&limit=100', {}, true);
    const items = Array.isArray(res?.data) ? res.data : [];
    return { data: items.map(mapBackendInternshipToAdmin) };
  },
  createInternship: async (
    payload: Omit<AdminInternshipItem, 'id' | 'updatedAt'>,
  ): Promise<{ data: AdminInternshipItem }> => {
    const res = await backendRequest<{ data: BackendInternship }>(
      '/admin/internships',
      { method: 'POST', body: JSON.stringify(mapAdminInternshipToBackend(payload)) },
      true,
    );
    return { data: mapBackendInternshipToAdmin(res.data) };
  },
  updateInternship: async (
    id: string,
    payload: Partial<AdminInternshipItem>,
  ): Promise<{ data: AdminInternshipItem }> => {
    const res = await backendRequest<{ data: BackendInternship }>(
      `/admin/internships/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(mapAdminInternshipToBackend(payload, true)),
      },
      true,
    );
    return { data: mapBackendInternshipToAdmin(res.data) };
  },
  deleteInternship: (id: string) =>
    backendRequest<unknown>(
      `/admin/internships/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    ),

  // ── 2. Calendar Events (/admin/events — Phase 2 backend endpoint) ──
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

  // ── 3. Home Banners (/admin/banners — Phase 2 backend endpoint) ──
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

  // ── 4. Professors & Departments (/departments, /admin/professors) ──
  listDepartments: () =>
    backendRequest<{ data: AdminDepartmentItem[] }>('/departments', {}, false),
  listProfessors: async (
    limit = 100,
  ): Promise<{ data: AdminProfessorItem[] }> => {
    const pageLimit = Math.min(Math.max(limit, 1), 100);
    const first = await backendRequest<{
      data: AdminProfessorItem[];
      meta?: BackendPaginatedMeta;
    }>(
      `/admin/professors?include_inactive=true&page=1&limit=${pageLimit}`,
      {},
      true,
    );
    const all = Array.isArray(first?.data) ? [...first.data] : [];
    const totalPages = Math.min(first?.meta?.total_pages ?? 1, 10);
    if (totalPages > 1) {
      const rest = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, i) =>
          backendRequest<{ data: AdminProfessorItem[] }>(
            `/admin/professors?include_inactive=true&page=${i + 2}&limit=${pageLimit}`,
            {},
            true,
          ),
        ),
      );
      for (const pageRes of rest) {
        if (Array.isArray(pageRes?.data)) {
          all.push(...pageRes.data);
        }
      }
    }
    return { data: all };
  },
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

  // ── 5. Documents & Curricula (/admin/documents, /curricula, /admin/curricula) ──
  listDocuments: async (): Promise<{ data: AdminDocumentItem[] }> => {
    const res = await backendRequest<{ data: BackendDocument[] }>(
      '/admin/documents?include_inactive=true&limit=100',
      {},
      true,
    );
    const items = Array.isArray(res?.data) ? res.data : [];
    return { data: items.map(mapBackendDocumentToAdmin) };
  },
  createDocument: async (
    payload: Omit<AdminDocumentItem, 'id' | 'updatedAt'>,
  ): Promise<{ data: AdminDocumentItem }> => {
    const res = await backendRequest<{ data: BackendDocument }>(
      '/admin/documents',
      { method: 'POST', body: JSON.stringify(mapAdminDocumentToBackend(payload)) },
      true,
    );
    return { data: mapBackendDocumentToAdmin(res.data) };
  },
  updateDocument: async (
    id: string,
    payload: Partial<AdminDocumentItem>,
  ): Promise<{ data: AdminDocumentItem }> => {
    const res = await backendRequest<{ data: BackendDocument }>(
      `/admin/documents/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(mapAdminDocumentToBackend(payload)) },
      true,
    );
    return { data: mapBackendDocumentToAdmin(res.data) };
  },
  deleteDocument: (id: string) =>
    backendRequest<unknown>(
      `/admin/documents/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    ),
  listMajors: async (): Promise<{ data: AdminMajorItem[] }> => {
    const res = await backendRequest<{ data: BackendCurriculum[] }>(
      '/curricula',
      {},
      false,
    );
    const items = Array.isArray(res?.data) ? res.data : [];
    return { data: items.map(mapBackendCurriculumToMajor) };
  },
  saveMajor: async (
    id: string,
    payload: Partial<AdminMajorItem>,
  ): Promise<{ data: AdminMajorItem }> => {
    const body: Record<string, unknown> = {};
    if (payload.nameTh !== undefined) body.name = payload.nameTh.trim();
    if (payload.nameEn !== undefined && payload.nameEn.trim()) {
      body.code = payload.nameEn.trim();
    }
    if (payload.revisionTh !== undefined) {
      const yearMatch = payload.revisionTh.match(/\d{4}/);
      if (yearMatch) body.active_year = yearMatch[0];
    }
    if (payload.totalCredits !== undefined) {
      const parsed = Number.parseInt(payload.totalCredits, 10);
      if (parsed > 0) body.total_credits = parsed;
    }
    if (payload.departmentTh?.trim()) {
      const deptRes = await backendRequest<{ data: AdminDepartmentItem[] }>(
        '/departments',
        {},
        false,
      );
      const depts = Array.isArray(deptRes?.data) ? deptRes.data : [];
      const needle = payload.departmentTh.trim().toLowerCase();
      const matched = depts.find(
        (d) =>
          d.name.toLowerCase() === needle ||
          d.code.toLowerCase() === needle ||
          d.name.toLowerCase().includes(needle),
      );
      if (matched) body.department_id = matched.id;
    }
    const res = await backendRequest<{ data: BackendCurriculum }>(
      `/admin/curricula/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(body) },
      true,
    );
    return { data: mapBackendCurriculumToMajor(res.data) };
  },
  createMajor: async (
    payload: Omit<AdminMajorItem, 'id'>,
  ): Promise<{ data: AdminMajorItem }> => {
    const deptRes = await backendRequest<{ data: AdminDepartmentItem[] }>(
      '/departments',
      {},
      false,
    );
    const depts = Array.isArray(deptRes?.data) ? deptRes.data : [];
    const targetDeptName = payload.departmentTh.trim().toLowerCase();
    const matchedDept =
      depts.find(
        (d) =>
          d.name.toLowerCase() === targetDeptName ||
          d.code.toLowerCase() === targetDeptName ||
          (targetDeptName && d.name.toLowerCase().includes(targetDeptName)),
      ) || depts[0];
    if (!matchedDept) {
      throw new Error('ไม่พบข้อมูลภาควิชาสำหรับสร้างหลักสูตร');
    }
    const yearMatch = payload.revisionTh.match(/\d{4}/);
    const totalCredits = Number.parseInt(payload.totalCredits, 10) || 129;
    const code =
      payload.nameEn.trim() ||
      `CURR-${matchedDept.code}-${Date.now().toString().slice(-4)}`;
    const res = await backendRequest<{ data: BackendCurriculum }>(
      '/admin/curricula',
      {
        method: 'POST',
        body: JSON.stringify({
          code,
          name: payload.nameTh.trim(),
          department_id: matchedDept.id,
          degree: 'UNDERGRADUATE',
          program_type: 'NORMAL',
          track_type: 'SINGLE_MAJOR',
          active_year: yearMatch ? yearMatch[0] : '2566',
          total_credits: totalCredits,
        }),
      },
      true,
    );
    return { data: mapBackendCurriculumToMajor(res.data) };
  },

  // ── 6. Clubs (/admin/clubs) ──
  listClubs: async (): Promise<{ data: AdminClubItem[] }> => {
    const res = await backendRequest<{ data: BackendClub[] }>(
      '/admin/clubs?include_inactive=true&limit=100',
      {},
      true,
    );
    const items = Array.isArray(res?.data) ? res.data : [];
    return { data: items.map(mapBackendClubToAdmin) };
  },
  createClub: async (
    payload: Omit<AdminClubItem, 'id'>,
  ): Promise<{ data: AdminClubItem }> => {
    const res = await backendRequest<{ data: BackendClub }>(
      '/admin/clubs',
      { method: 'POST', body: JSON.stringify(mapAdminClubToBackend(payload)) },
      true,
    );
    return { data: mapBackendClubToAdmin(res.data) };
  },
  updateClub: async (
    id: string,
    payload: Partial<AdminClubItem>,
  ): Promise<{ data: AdminClubItem }> => {
    const res = await backendRequest<{ data: BackendClub }>(
      `/admin/clubs/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(mapAdminClubToBackend(payload)) },
      true,
    );
    return { data: mapBackendClubToAdmin(res.data) };
  },
  deleteClub: (id: string) =>
    backendRequest<unknown>(
      `/admin/clubs/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    ),

  // ── 7. About GOZ (Phase 2), Contacts (/admin/contacts) & FAQs (/admin/faqs) ──
  getAboutConfig: () =>
    backendRequest<{ data: AdminAboutConfig }>('/admin/about', {}, true),
  saveAboutConfig: (payload: AdminAboutConfig) =>
    backendRequest<{ data: AdminAboutConfig }>(
      '/admin/about',
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  listContacts: () =>
    backendRequest<{ data: AdminContactTicket[] }>(
      '/admin/contacts?limit=100',
      {},
      true,
    ),
  replyContact: (id: string, payload: { status: string; reply?: string }) =>
    backendRequest<unknown>(
      `/admin/contacts/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  listFaqs: () =>
    backendRequest<{ data: AdminFaqItem[] }>(
      '/admin/faqs?include_inactive=true',
      {},
      true,
    ),
  createFaq: (payload: {
    question: string;
    answer: string;
    tags?: string[];
    sortOrder?: number;
  }) =>
    backendRequest<{ data: { id: string } }>(
      '/admin/faqs',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),
  updateFaq: (
    id: string,
    payload: {
      question?: string;
      answer?: string;
      tags?: string[];
      sortOrder?: number;
      isActive?: boolean;
    },
  ) =>
    backendRequest<{ data: AdminFaqItem }>(
      `/admin/faqs/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteFaq: (id: string) =>
    backendRequest<unknown>(
      `/admin/faqs/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    ),
};
