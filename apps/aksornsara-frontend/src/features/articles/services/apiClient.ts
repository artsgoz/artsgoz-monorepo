import { API_BASE_URL } from '@base-components';
/**
 * Public Reader AksornSara API Client
 * Conforms to: AksornSara RESTful API Specification v1.0
 *
 * Includes lightweight in-memory TTL caching and in-flight request deduplication
 * so back/forward navigation and shared widgets never trigger redundant queries.
 */

export interface PublicArticleItem {
  id: number | string;
  title: string;
  slug: string;
  excerpt: string;
  cover_image_url: string;
  category_name?: string;
  tags?: { id: number; name: string; slug: string }[] | string[];
  author_name: string;
  writer_credit?: string;
  view_count: number;
  published_at: string;
}

export interface PublicArticleDetail extends PublicArticleItem {
  content: string;
  category?: { id: number; name: string; slug: string };
  tags?: { id: number; name: string; slug: string }[];
  proofreader_credit?: string;
  illustrator_credit?: string;
  meta_title?: string;
  meta_description?: string;
}

export interface PublicComment {
  id: number;
  author_name: string;
  content: string;
  created_at: string;
}

export interface ArticleListQueryParams {
  page?: number;
  limit?: number;
  category_slug?: string;
  tag_slug?: string;
  search?: string;
  year?: string;
  sort?: 'newest' | 'oldest';
}

export interface NormalizedPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PublicArticlesResponse {
  success: boolean;
  data: PublicArticleItem[];
  pagination: NormalizedPagination;
}

const API_BASE =
  (import.meta.env.VITE_AKSORNSARA_API_URL as string) || API_BASE_URL;

export function isPublicApiConfigured(): boolean {
  return Boolean(API_BASE);
}

// ── In-memory TTL Cache & In-flight Deduplication ──
const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const listCache = new Map<string, CacheEntry<PublicArticlesResponse>>();
const detailCache = new Map<string, CacheEntry<PublicArticleDetail>>();
const summaryIndex = new Map<string, PublicArticleItem>();
const inFlightRequests = new Map<string, Promise<unknown>>();

function getFreshCache<T>(map: Map<string, CacheEntry<T>>, key: string): T | undefined {
  const entry = map.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    map.delete(key);
    return undefined;
  }
  return entry.value;
}

function indexSummaries(items: PublicArticleItem[]): void {
  for (const item of items) {
    if (item.id !== undefined && item.id !== null) {
      summaryIndex.set(String(item.id).toLowerCase(), item);
    }
    if (item.slug) {
      summaryIndex.set(item.slug.toLowerCase(), item);
    }
  }
}

export function getCachedArticleSummary(
  slugOrId: string,
): PublicArticleItem | undefined {
  if (!slugOrId) return undefined;
  return summaryIndex.get(slugOrId.trim().toLowerCase());
}

export function getCachedArticleDetail(
  slugOrId: string,
): PublicArticleDetail | undefined {
  if (!slugOrId) return undefined;
  return getFreshCache(detailCache, slugOrId.trim().toLowerCase());
}

export function buildArticlesQueryString(params: ArticleListQueryParams): string {
  const query = new URLSearchParams();
  if (params.page && params.page > 0) query.append('page', String(params.page));
  if (params.limit && params.limit > 0) query.append('limit', String(params.limit));
  if (params.category_slug) query.append('category_slug', params.category_slug);
  if (params.tag_slug) query.append('tag_slug', params.tag_slug);
  if (params.search?.trim()) query.append('search', params.search.trim());
  if (params.year && params.year !== 'all') query.append('year', params.year);
  if (params.sort) query.append('sort', params.sort);
  return query.toString();
}

export function getCachedArticlesList(
  params: ArticleListQueryParams,
): PublicArticlesResponse | undefined {
  const qs = buildArticlesQueryString(params);
  return getFreshCache(listCache, qs);
}

export function clearArticlesCache(): void {
  listCache.clear();
  detailCache.clear();
  summaryIndex.clear();
}

function normalizePagination(
  raw: any,
  dataLength: number,
  requestedPage: number,
  requestedLimit: number,
): NormalizedPagination {
  const page = Number(raw?.page ?? raw?.current_page ?? requestedPage) || 1;
  const limit = Number(raw?.limit ?? raw?.per_page ?? requestedLimit) || requestedLimit;
  const total =
    Number(raw?.total ?? raw?.total_items ?? raw?.totalCount ?? dataLength) || dataLength;
  const totalPages =
    Number(raw?.totalPages ?? raw?.total_pages ?? raw?.last_page) ||
    Math.max(1, Math.ceil(total / Math.max(1, limit)));

  return { page, limit, total, totalPages };
}

async function publicRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  if (!API_BASE) throw new Error('VITE_API_BASE_URL is not configured.');
  const url = `${API_BASE}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.headers as Record<string, string>),
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData?.error?.message || `API Error: ${response.status}`,
    );
  }

  return response.json() as Promise<T>;
}

function deduplicateRequest<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const existing = inFlightRequests.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const promise = fetcher().finally(() => {
    inFlightRequests.delete(key);
  });
  inFlightRequests.set(key, promise);
  return promise;
}

export const publicArticlesApi = {
  async getArticles(
    params: ArticleListQueryParams = {},
    options?: { bypassCache?: boolean },
  ): Promise<PublicArticlesResponse> {
    const normalizedParams: ArticleListQueryParams = {
      page: params.page ?? 1,
      limit: params.limit ?? 8,
      category_slug: params.category_slug,
      tag_slug: params.tag_slug,
      search: params.search?.trim() || undefined,
      year: params.year && params.year !== 'all' ? params.year : undefined,
      sort: params.sort,
    };

    const qs = buildArticlesQueryString(normalizedParams);

    if (!options?.bypassCache) {
      const cached = getFreshCache(listCache, qs);
      if (cached) return cached;
    }

    return deduplicateRequest(`list:${qs}`, async () => {
      const raw = await publicRequest<{
        success?: boolean;
        data?: PublicArticleItem[];
        pagination?: any;
      }>(`/articles${qs ? `?${qs}` : ''}`);

      const items = Array.isArray(raw?.data) ? raw.data : [];
      indexSummaries(items);

      const result: PublicArticlesResponse = {
        success: raw?.success ?? true,
        data: items,
        pagination: normalizePagination(
          raw?.pagination,
          items.length,
          normalizedParams.page ?? 1,
          normalizedParams.limit ?? 8,
        ),
      };

      listCache.set(qs, {
        value: result,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });

      return result;
    });
  },

  async getArticleBySlug(
    slug: string,
    options?: { bypassCache?: boolean },
  ): Promise<{ success: boolean; data: PublicArticleDetail }> {
    const cacheKey = slug.trim().toLowerCase();

    if (!options?.bypassCache) {
      const cached = getFreshCache(detailCache, cacheKey);
      if (cached) {
        return { success: true, data: cached };
      }
    }

    const detail = await deduplicateRequest(`detail:${cacheKey}`, async () => {
      const response = await publicRequest<
        PublicArticleDetail | { success: boolean; data: PublicArticleDetail }
      >(`/articles/${encodeURIComponent(slug)}`);
      const data = 'data' in response ? response.data : response;

      const expiresAt = Date.now() + CACHE_TTL_MS;
      detailCache.set(cacheKey, { value: data, expiresAt });
      if (data.id !== undefined && data.id !== null) {
        detailCache.set(String(data.id).toLowerCase(), { value: data, expiresAt });
      }
      if (data.slug) {
        detailCache.set(data.slug.toLowerCase(), { value: data, expiresAt });
      }
      indexSummaries([data]);
      return data;
    });

    return { success: true, data: detail };
  },

  prefetchArticles(params: ArticleListQueryParams): void {
    if (!isPublicApiConfigured()) return;
    if (getCachedArticlesList(params)) return;
    void this.getArticles(params).catch(() => {});
  },

  prefetchArticleBySlug(slug: string): void {
    if (!slug || !isPublicApiConfigured()) return;
    if (getCachedArticleDetail(slug)) return;
    void this.getArticleBySlug(slug).catch(() => {});
  },

  async recordView(slug: string) {
    if (!isPublicApiConfigured()) return;
    return publicRequest<{
      success: boolean;
      data: { id: number | string; view_count: number };
    }>(`/articles/${encodeURIComponent(slug)}/views`, { method: 'POST' });
  },

  async getComments(slug: string) {
    return publicRequest<{ success: boolean; data: PublicComment[] }>(
      `/articles/${slug}/comments`,
    );
  },

  async postComment(
    slug: string,
    body: { author_name: string; author_email?: string; content: string },
  ) {
    return publicRequest<{ success: boolean; data: any; message: string }>(
      `/articles/${slug}/comments`,
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
    );
  },

  async getCategories() {
    return publicRequest<{
      success: boolean;
      data: { id: number; name: string; slug: string }[];
    }>('/categories');
  },
};
