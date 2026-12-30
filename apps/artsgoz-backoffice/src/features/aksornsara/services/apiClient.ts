import { auth, API_BASE_URL } from '@base-components';
/**
 * AksornSara API Client
 * Conforms to: AksornSara RESTful API Specification v1.0
 */

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: { field: string; issue: string }[];
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total_records: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
}

export interface ArticleDto {
  id: number | string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  cover_image_url: string;
  image_url?: string;
  status: 'draft' | 'published' | 'pending' | 'archived';
  visibility?: 'public' | 'private';
  category_id?: number | string;
  category?: string;
  categories?: string[];
  category_name?: string;
  tags?: Array<{ id: number; name: string; slug: string }> | string[];
  references?: string[];
  footnotes?: string[];
  meta_title?: string;
  meta_description?: string;
  seo_meta_description?: string;
  author_name: string;
  writer_credit?: string;
  proofreader_credit?: string;
  illustrator_credit?: string;
  view_count?: number;
  views_count?: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardStatsDto {
  total_views: number;
  published_articles: number;
  draft_articles: number;
  pending_comments: number;
  total_categories: number;
}

export interface MonthlyTrendDto {
  month: string;
  label?: string;
  views?: number;
  visits?: number;
}

export interface TopArticleDto {
  id: string | number;
  title: string;
  slug?: string;
  view_count?: number;
  views?: number;
  views_count?: number;
  thumb?: string;
  published_at?: string;
}

export class ApiHttpError extends Error {
  public readonly status: number;
  public readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiHttpError';
    this.status = status;
    this.code = code;
  }
}

export function getPublicArticleUrl(slugOrId: string): string {
  const cleanSlug = encodeURIComponent(slugOrId.trim());
  const envUrl =
    (import.meta.env.VITE_AKSORNSARA_FRONTEND_URL as string | undefined) ||
    (import.meta.env.VITE_FRONTEND_URL as string | undefined);
  if (envUrl) {
    return `${envUrl.replace(/\/$/, '')}/articles/${cleanSlug}`;
  }
  if (typeof window !== 'undefined') {
    if (window.location.hostname.includes('backoffice')) {
      const feHost = window.location.hostname.replace(
        'backoffice',
        'aksornsara',
      );
      return `${window.location.protocol}//${feHost}/articles/${cleanSlug}`;
    }
  }
  return `http://localhost:4202/articles/${cleanSlug}`;
}

const API_BASE = (
  (import.meta.env.VITE_AKSORNSARA_API_URL as string) ||
  (import.meta.env.VITE_API_BASE_URL as string) ||
  API_BASE_URL ||
  ''
).replace(/\/$/, '');

export function isAdminApiConfigured(): boolean {
  return Boolean(API_BASE);
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  if (!API_BASE) throw new Error('VITE_API_BASE_URL is not configured.');
  const url = `${API_BASE}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  let token = '';
  if (auth.currentUser) {
    try {
      token = await auth.currentUser.getIdToken();
    } catch {
      // Proceed without token when Firebase token retrieval fails
    }
  }
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData
      ? {}
      : { 'Content-Type': 'application/json' }),
    Accept: 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
    redirect: 'error',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errCode = errorData?.error?.code as string | undefined;
    const errMessage =
      (errorData?.error?.message as string | undefined) ||
      (errorData?.message as string | undefined) ||
      `API Error: ${response.status} ${response.statusText}`;
    throw new ApiHttpError(errMessage, response.status, errCode);
  }

  return response.json() as Promise<T>;
}

export const aksornsaraApi = {
  // ─── ARTICLES (BACKOFFICE) ──────────────────────────────────
  async getArticles(params: {
    page?: number;
    limit?: number;
    status?: string;
    category_id?: number | string;
    search?: string;
    sort_by?: string;
    order?: 'asc' | 'desc';
  }): Promise<PaginatedResponse<ArticleDto>> {
    const query = new URLSearchParams();
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));
    if (params.status) query.append('status', params.status);
    if (params.category_id)
      query.append('category_id', String(params.category_id));
    if (params.search) query.append('search', params.search);
    if (params.sort_by) query.append('sort_by', params.sort_by);
    if (params.order) query.append('order', params.order);

    return request<PaginatedResponse<ArticleDto>>(
      `/admin/articles?${query.toString()}`,
    );
  },

  /**
   * Fetches all admin articles across backend pages (respecting artsgoz-backend's 100/page cap).
   */
  async getAllArticles(): Promise<ArticleDto[]> {
    const first = await this.getArticles({
      page: 1,
      limit: 100,
      sort_by: 'published_at',
      order: 'desc',
    });
    let all = Array.isArray(first.data) ? [...first.data] : [];
    const totalPages = Math.min(
      Number(first.pagination?.total_pages ?? 1) || 1,
      20,
    );
    if (totalPages > 1) {
      const rest = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, i) =>
          this.getArticles({
            page: i + 2,
            limit: 100,
            sort_by: 'published_at',
            order: 'desc',
          }),
        ),
      );
      for (const pageRes of rest) {
        if (Array.isArray(pageRes.data)) {
          all = all.concat(pageRes.data);
        }
      }
    }
    return all;
  },

  async getArticleById(
    id: number | string,
  ): Promise<ApiResponse<ArticleDto> & Partial<ArticleDto>> {
    return request<ApiResponse<ArticleDto> & Partial<ArticleDto>>(
      `/admin/articles/${encodeURIComponent(String(id))}`,
    );
  },

  async createArticle(
    data: Partial<ArticleDto>,
  ): Promise<ApiResponse<ArticleDto> & Partial<ArticleDto>> {
    return request<ApiResponse<ArticleDto> & Partial<ArticleDto>>(
      '/admin/articles',
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    );
  },

  async updateArticle(
    id: number | string,
    data: Partial<ArticleDto>,
  ): Promise<ApiResponse<ArticleDto> & Partial<ArticleDto>> {
    return request<ApiResponse<ArticleDto> & Partial<ArticleDto>>(
      `/admin/articles/${encodeURIComponent(String(id))}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      },
    );
  },

  async updateArticleStatus(
    id: number | string,
    status: 'published' | 'draft' | 'archived',
  ): Promise<ApiResponse<ArticleDto> & Partial<ArticleDto>> {
    return request<ApiResponse<ArticleDto> & Partial<ArticleDto>>(
      `/admin/articles/${encodeURIComponent(String(id))}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
    );
  },

  async deleteArticle(id: number | string): Promise<ApiResponse<null>> {
    return request<ApiResponse<null>>(
      `/admin/articles/${encodeURIComponent(String(id))}`,
      {
        method: 'DELETE',
      },
    );
  },

  // ─── DASHBOARD ──────────────────────────────────────────────
  async getDashboardStats(): Promise<ApiResponse<DashboardStatsDto>> {
    return request<ApiResponse<DashboardStatsDto>>('/admin/dashboard/stats');
  },

  async getMonthlyTrends(
    year?: number,
  ): Promise<ApiResponse<MonthlyTrendDto[]>> {
    return request<ApiResponse<MonthlyTrendDto[]>>(
      `/admin/dashboard/monthly-trends${year ? `?year=${year}` : ''}`,
    );
  },

  async getTopArticles(limit = 5): Promise<ApiResponse<TopArticleDto[]>> {
    return request<ApiResponse<TopArticleDto[]>>(
      `/admin/dashboard/top-articles?limit=${limit}`,
    );
  },

  // ─── CATEGORIES & TAGS ──────────────────────────────────────
  async getCategories(): Promise<
    ApiResponse<
      { id: number; name: string; slug: string; article_count?: number }[]
    >
  > {
    return request<
      ApiResponse<
        { id: number; name: string; slug: string; article_count?: number }[]
      >
    >('/admin/categories');
  },

  async getTags(
    search?: string,
  ): Promise<ApiResponse<{ id: number; name: string; slug: string }[]>> {
    return request<ApiResponse<{ id: number; name: string; slug: string }[]>>(
      `/admin/tags${search ? `?search=${encodeURIComponent(search)}` : ''}`,
    );
  },

  // ─── MEDIA UPLOAD ───────────────────────────────────────────
  async uploadMedia(
    file: File | { url: string },
  ): Promise<{ url: string; file_name?: string }> {
    const res =
      'url' in file
        ? await request<
            ApiResponse<{ url: string; file_name?: string }> & { url?: string }
          >('/admin/media/upload', {
            method: 'POST',
            body: JSON.stringify({ url: file.url }),
          })
        : await (() => {
            const formData = new FormData();
            formData.append('file', file);
            return request<
              ApiResponse<{ url: string; file_name?: string }> & {
                url?: string;
              }
            >('/admin/media/upload', {
              method: 'POST',
              body: formData,
              headers: {},
            });
          })();

    const url = res?.data?.url || res?.url;
    if (!url) {
      throw new Error('อัปโหลดรูปภาพไม่สำเร็จ (ไม่พบ URL จากระบบ)');
    }
    return {
      url,
      file_name: res?.data?.file_name,
    };
  },

  // ─── COMMENTS ───────────────────────────────────────────────
  async getComments(
    status?: string,
    page = 1,
    limit = 20,
  ): Promise<PaginatedResponse<Record<string, unknown>>> {
    const q = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) q.append('status', status);
    return request<PaginatedResponse<Record<string, unknown>>>(
      `/admin/comments?${q.toString()}`,
    );
  },

  async updateCommentStatus(
    id: number | string,
    status: 'approved' | 'rejected' | 'spam',
  ): Promise<ApiResponse<Record<string, unknown>>> {
    return request<ApiResponse<Record<string, unknown>>>(
      `/admin/comments/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
    );
  },
};
