import { API_BASE_URL } from '@base-components';
/**
 * Public Reader AksornSara API Client
 * Aligned with artsgoz-backend (`internal/article/handler.go` & `model.go`).
 *
 * Includes in-memory TTL caching, in-flight request deduplication,
 * and batched full-list caching for client-side year filtering.
 */

export interface PublicArticleItem {
  id: number | string;
  title: string;
  slug: string;
  subtitle?: string;
  excerpt: string;
  content?: string;
  cover_image_url: string;
  image_url?: string;
  category?: string | { id: number; name: string; slug: string };
  categories?: string[];
  category_name?: string;
  tags?: { id: number; name: string; slug: string }[] | string[];
  author_name: string;
  writer_credit?: string;
  proofreader_credit?: string;
  illustrator_credit?: string;
  meta_title?: string;
  meta_description?: string;
  seo_meta_description?: string;
  references?: string[];
  footnotes?: string[];
  view_count?: number;
  views_count?: number;
  status?: string;
  published_at: string | null;
  created_at?: string;
}

export interface PublicArticleDetail extends PublicArticleItem {
  content: string;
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
  category?: string;
  search?: string;
  sort?: 'published_at' | 'date' | 'title' | 'views' | 'created_at';
  order?: 'asc' | 'desc';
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

const API_BASE = (
  (import.meta.env.VITE_AKSORNSARA_API_URL as string) ||
  API_BASE_URL ||
  ''
).replace(/\/$/, '');

export function isPublicApiConfigured(): boolean {
  return Boolean(API_BASE);
}

// ── In-memory TTL Cache & In-flight Deduplication ──
const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes for paginated slices
const ALL_ARTICLES_TTL_MS = 5 * 60 * 1000; // 5 minutes for year-filter cache
const BACKEND_MAX_PAGE_SIZE = 100; // artsgoz-backend repository.go caps pageSize at 100

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const listCache = new Map<string, CacheEntry<PublicArticlesResponse>>();
const detailCache = new Map<string, CacheEntry<PublicArticleDetail>>();
const summaryIndex = new Map<string, PublicArticleItem>();
const inFlightRequests = new Map<string, Promise<unknown>>();
let allPublishedCache: CacheEntry<PublicArticleItem[]> | null = null;

function getFreshCache<T>(map: Map<string, CacheEntry<T>>, key: string): T | undefined {
  const entry = map.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    map.delete(key);
    return undefined;
  }
  return entry.value;
}

function indexItems(items: PublicArticleItem[]): void {
  const expiresAt = Date.now() + CACHE_TTL_MS;
  for (const item of items) {
    const idKey =
      item.id !== undefined && item.id !== null
        ? String(item.id).toLowerCase()
        : '';
    const slugKey = item.slug ? item.slug.toLowerCase() : '';

    if (idKey) summaryIndex.set(idKey, item);
    if (slugKey) summaryIndex.set(slugKey, item);

    // If the backend included full HTML content in the list response,
    // seed detailCache too so opening the article renders in 0ms.
    // Remains forward-compatible when backend adds `.Omit("content")`.
    if (item.content && item.content.trim().length > 0) {
      const detail = item as PublicArticleDetail;
      if (idKey && !getFreshCache(detailCache, idKey)) {
        detailCache.set(idKey, { value: detail, expiresAt });
      }
      if (slugKey && !getFreshCache(detailCache, slugKey)) {
        detailCache.set(slugKey, { value: detail, expiresAt });
      }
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

export function getCachedAllPublishedArticles(): PublicArticleItem[] | undefined {
  if (!allPublishedCache) return undefined;
  if (Date.now() > allPublishedCache.expiresAt) {
    allPublishedCache = null;
    return undefined;
  }
  return allPublishedCache.value;
}

export function buildArticlesQueryString(params: ArticleListQueryParams): string {
  const query = new URLSearchParams();
  if (params.page && params.page > 0) query.append('page', String(params.page));
  if (params.limit && params.limit > 0) query.append('limit', String(params.limit));
  if (params.category && params.category !== 'all') {
    query.append('category', params.category);
  }
  if (params.search?.trim()) query.append('search', params.search.trim());
  if (params.sort) query.append('sort', params.sort);
  if (params.order) query.append('order', params.order);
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
  allPublishedCache = null;
}

function normalizePagination(
  raw: any,
  dataLength: number,
  requestedPage: number,
  requestedLimit: number,
): NormalizedPagination {
  const page = Number(raw?.page ?? raw?.current_page ?? requestedPage) || 1;
  const limit = Number(raw?.limit ?? raw?.page_size ?? raw?.per_page ?? requestedLimit) || requestedLimit;
  const total =
    Number(
      raw?.total_records ??
        raw?.total_items ??
        raw?.total ??
        raw?.totalCount ??
        dataLength,
    ) || dataLength;
  const totalPages =
    Number(raw?.total_pages ?? raw?.totalPages ?? raw?.last_page) ||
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
      category:
        params.category && params.category !== 'all'
          ? params.category
          : undefined,
      search: params.search?.trim() || undefined,
      sort: params.sort ?? 'published_at',
      order: params.order ?? 'desc',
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
        meta?: any;
      }>(`/articles${qs ? `?${qs}` : ''}`);

      const items = Array.isArray(raw?.data) ? raw.data : [];
      indexItems(items);

      const result: PublicArticlesResponse = {
        success: raw?.success ?? true,
        data: items,
        pagination: normalizePagination(
          raw?.pagination ?? raw?.meta,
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

  /**
   * Batched & cached loader used ONLY when filtering by publication year or viewing Saved items
   * (because artsgoz-backend currently caps `limit` at 100 and does not yet expose `?year=`).
   * Fetches page 1 (up to 100), then fetches any remaining pages in parallel and caches for 5 minutes.
   */
  async getAllPublishedArticles(options?: {
    bypassCache?: boolean;
  }): Promise<PublicArticleItem[]> {
    if (!options?.bypassCache) {
      const cached = getCachedAllPublishedArticles();
      if (cached) return cached;
    }

    return deduplicateRequest('list:all-published', async () => {
      const firstPage = await this.getArticles(
        {
          page: 1,
          limit: BACKEND_MAX_PAGE_SIZE,
          sort: 'published_at',
          order: 'desc',
        },
        options,
      );

      let allItems = [...firstPage.data];
      const totalPages = Math.min(firstPage.pagination.totalPages, 20);

      if (totalPages > 1) {
        const remainingPromises: Promise<PublicArticlesResponse>[] = [];
        for (let p = 2; p <= totalPages; p++) {
          remainingPromises.push(
            this.getArticles(
              {
                page: p,
                limit: BACKEND_MAX_PAGE_SIZE,
                sort: 'published_at',
                order: 'desc',
              },
              options,
            ),
          );
        }
        const remainingPages = await Promise.all(remainingPromises);
        for (const pageRes of remainingPages) {
          allItems = allItems.concat(pageRes.data);
        }
      }

      // Deduplicate by id in case items shifted between pages
      const seen = new Set<string>();
      const deduped: PublicArticleItem[] = [];
      for (const item of allItems) {
        const key = String(item.id);
        if (!seen.has(key)) {
          seen.add(key);
          deduped.push(item);
        }
      }

      indexItems(deduped);
      allPublishedCache = {
        value: deduped,
        expiresAt: Date.now() + ALL_ARTICLES_TTL_MS,
      };
      return deduped;
    });
  },

  async getArticleBySlug(
    slugOrId: string,
    options?: { bypassCache?: boolean },
  ): Promise<{ success: boolean; data: PublicArticleDetail }> {
    const cacheKey = slugOrId.trim().toLowerCase();

    if (!options?.bypassCache) {
      const cached = getFreshCache(detailCache, cacheKey);
      if (cached) {
        return { success: true, data: cached };
      }
    }

    const detail = await deduplicateRequest(`detail:${cacheKey}`, async () => {
      const response = await publicRequest<
        PublicArticleDetail | { success: boolean; data: PublicArticleDetail }
      >(`/articles/${encodeURIComponent(slugOrId)}`);
      const data =
        'data' in response && response.data ? response.data : (response as PublicArticleDetail);

      const expiresAt = Date.now() + CACHE_TTL_MS;
      detailCache.set(cacheKey, { value: data, expiresAt });
      if (data.id !== undefined && data.id !== null) {
        detailCache.set(String(data.id).toLowerCase(), { value: data, expiresAt });
      }
      if (data.slug) {
        detailCache.set(data.slug.toLowerCase(), { value: data, expiresAt });
      }
      indexItems([data]);
      return data;
    });

    return { success: true, data: detail };
  },

  prefetchArticles(params: ArticleListQueryParams): void {
    if (!isPublicApiConfigured()) return;
    if (getCachedArticlesList(params)) return;
    void this.getArticles(params).catch(() => {});
  },

  prefetchArticleBySlug(slugOrId: string): void {
    if (!slugOrId || !isPublicApiConfigured()) return;
    if (getCachedArticleDetail(slugOrId)) return;
    void this.getArticleBySlug(slugOrId).catch(() => {});
  },

  /**
   * Increment view count by article UUID (`WHERE id = ?` in artsgoz-backend).
   */
  async recordView(articleId: string) {
    if (!articleId || !isPublicApiConfigured()) return;
    return publicRequest<{ status?: string; success?: boolean }>(
      `/articles/${encodeURIComponent(articleId)}/views`,
      { method: 'POST' },
    );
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
