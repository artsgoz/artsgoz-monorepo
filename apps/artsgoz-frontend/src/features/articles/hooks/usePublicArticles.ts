import { useEffect, useMemo, useState } from 'react';
import { API_BASE_URL } from '@base-components';
import {
  publicArticlesApi,
  getCachedArticlesList,
  getCachedAllPublishedArticles,
  getCachedArticleDetail,
  getCachedArticleSummary,
  type ArticleListQueryParams,
  type NormalizedPagination,
  type PublicArticleDetail,
  type PublicArticleItem,
} from '../services/apiClient.js';
import { formatYearTag, toChristianYear } from '../constants.js';
import type { ArticleDetail, ArticleSummary } from '../types.js';

export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

function resolveCategoryName(item: PublicArticleItem): string {
  if (typeof item.category === 'string' && item.category.trim()) {
    return item.category.trim();
  }
  if (
    item.category &&
    typeof item.category === 'object' &&
    'name' in item.category &&
    item.category.name
  ) {
    return item.category.name;
  }
  if (item.category_name?.trim()) {
    return item.category_name.trim();
  }
  if (Array.isArray(item.categories) && item.categories.length > 0) {
    return item.categories[0];
  }
  return '';
}

function parseTimestamp(dateStr?: string | null): number {
  if (!dateStr) return 0;
  const ms = new Date(dateStr).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

export function toArticle(
  item: PublicArticleItem | PublicArticleDetail,
): ArticleDetail {
  const rawDate = item.published_at || item.created_at || null;
  const date = rawDate ? new Date(rawDate) : null;
  const validDate = date && !Number.isNaN(date.getTime()) ? date : null;
  const year = validDate ? String(validDate.getFullYear()) : '';
  const yearTag = formatYearTag(year, rawDate ?? undefined);

  const rawImage = item.cover_image_url || item.image_url || '';
  const imageUrl =
    rawImage && !/^https?:\/\//.test(rawImage) && !rawImage.startsWith('data:')
      ? API_BASE_URL
        ? new URL(rawImage, API_BASE_URL).href
        : rawImage
      : rawImage || undefined;

  const routeKey = item.slug || String(item.id);
  const categoryName = resolveCategoryName(item);

  return {
    id: String(item.id),
    slug: item.slug,
    title: item.title,
    year,
    date: validDate
      ? validDate.toLocaleDateString('th-TH', {
          day: '2-digit',
          month: '2-digit',
          year: '2-digit',
        })
      : '',
    author: item.author_name || item.writer_credit || 'ชมรมสาราณียกร',
    excerpt: item.excerpt || '',
    category: categoryName || yearTag,
    tags: item.tags?.map((tag) => (typeof tag === 'string' ? tag : tag.name)),
    url: '',
    href: `/articles/${routeKey}`,
    readTime: '',
    imageUrl,
    contentHtml:
      'content' in item && item.content && item.content.trim().length > 0
        ? item.content
        : undefined,
    proofreader: item.proofreader_credit || undefined,
    illustrator: item.illustrator_credit || undefined,
    references: Array.isArray(item.references) ? item.references : undefined,
    footnotes: Array.isArray(item.footnotes) ? item.footnotes : undefined,
    ...(item.meta_description || item.seo_meta_description
      ? { metaDescription: item.meta_description || item.seo_meta_description }
      : {}),
  } as ArticleDetail;
}

function normalizeYearFilter(categoryOrYear?: string): string | undefined {
  if (
    !categoryOrYear ||
    categoryOrYear === 'all' ||
    categoryOrYear === 'categories.all' ||
    categoryOrYear === 'ทั้งหมด'
  ) {
    return undefined;
  }
  const ce = toChristianYear(categoryOrYear);
  return /^\d{4}$/.test(ce) ? ce : undefined;
}

function filterAndPaginateByYear(
  rawItems: PublicArticleItem[],
  yearCe: string,
  search: string,
  sort: 'newest' | 'oldest',
  page: number,
  limit: number,
): { articles: ArticleSummary[]; pagination: NormalizedPagination } {
  const query = search.trim().toLowerCase();

  const matching = rawItems.filter((item) => {
    const rawDate = item.published_at || item.created_at;
    const dt = rawDate ? new Date(rawDate) : null;
    const itemYear =
      dt && !Number.isNaN(dt.getTime()) ? String(dt.getFullYear()) : '';

    if (itemYear !== yearCe) return false;

    if (!query) return true;
    const haystack = [
      item.title,
      item.excerpt,
      item.author_name,
      item.writer_credit,
      resolveCategoryName(item),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });

  matching.sort((a, b) => {
    const tsA = parseTimestamp(a.published_at || a.created_at);
    const tsB = parseTimestamp(b.published_at || b.created_at);
    return sort === 'newest' ? tsB - tsA : tsA - tsB;
  });

  const total = matching.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;

  return {
    articles: matching.slice(start, start + limit).map(toArticle),
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
    },
  };
}

export interface UsePaginatedArticlesOptions {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  sort?: 'newest' | 'oldest';
  enabled?: boolean;
}

/**
 * Production backend-connected articles hook aligned with artsgoz-backend:
 * - Normal browsing (`all` + search + sort): true server-side pagination (`limit: 8`,
 *   `sort=published_at`, `order=desc|asc`) with 2-minute TTL cache & next-page prefetch.
 * - Year filter (`ปี 2569`..`ปี 2564`): batched 100-item loader cached for 5 minutes,
 *   filtering accurately by `published_at` year across all published articles.
 */
export function usePaginatedArticles(options: UsePaginatedArticlesOptions = {}) {
  const {
    page = 1,
    limit = 8,
    search = '',
    category = 'all',
    sort = 'newest',
    enabled = true,
  } = options;

  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const yearCe = normalizeYearFilter(category);
  const order: 'asc' | 'desc' = sort === 'oldest' ? 'asc' : 'desc';

  const apiParams: ArticleListQueryParams = useMemo(
    () => ({
      page,
      limit,
      search: debouncedSearch || undefined,
      category:
        !yearCe && category && category !== 'all' && category !== 'categories.all'
          ? category
          : undefined,
      sort: 'published_at',
      order,
    }),
    [page, limit, debouncedSearch, yearCe, category, order],
  );

  // Instant seed from cache if available
  const initialData = useMemo(() => {
    if (!enabled) return null;
    if (yearCe) {
      const cachedAll = getCachedAllPublishedArticles();
      if (!cachedAll) return null;
      return filterAndPaginateByYear(
        cachedAll,
        yearCe,
        debouncedSearch,
        sort,
        page,
        limit,
      );
    }
    const cachedPage = getCachedArticlesList(apiParams);
    if (!cachedPage) return null;
    return {
      articles: cachedPage.data.map(toArticle),
      pagination: cachedPage.pagination,
    };
  }, [enabled, yearCe, debouncedSearch, sort, page, limit, apiParams]);

  const [articles, setArticles] = useState<ArticleSummary[]>(
    () => initialData?.articles ?? [],
  );
  const [pagination, setPagination] = useState<NormalizedPagination>(
    () =>
      initialData?.pagination ?? {
        page,
        limit,
        total: 0,
        totalPages: 1,
      },
  );
  const [loading, setLoading] = useState<boolean>(
    () => enabled && !initialData,
  );
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = () => setReloadTick((n) => n + 1);

  useEffect(() => {
    if (!enabled) return;

    let active = true;

    // ── Mode A: Year Filter (hybrid cached filter by `published_at`) ──
    if (yearCe) {
      const cachedAll = getCachedAllPublishedArticles();
      if (cachedAll) {
        const computed = filterAndPaginateByYear(
          cachedAll,
          yearCe,
          debouncedSearch,
          sort,
          page,
          limit,
        );
        setArticles(computed.articles);
        setPagination(computed.pagination);
        setLoading(false);
        setIsFetching(false);
        setError(null);
        return;
      }

      setError(null);
      setIsFetching(true);
      if (articles.length === 0) setLoading(true);

      void publicArticlesApi
        .getAllPublishedArticles()
        .then((allItems) => {
          if (!active) return;
          const computed = filterAndPaginateByYear(
            allItems,
            yearCe,
            debouncedSearch,
            sort,
            page,
            limit,
          );
          setArticles(computed.articles);
          setPagination(computed.pagination);
        })
        .catch((cause) => {
          if (!active) return;
          setError(
            cause instanceof Error ? cause.message : 'Unable to load articles.',
          );
        })
        .finally(() => {
          if (!active) return;
          setLoading(false);
          setIsFetching(false);
        });

      return () => {
        active = false;
      };
    }

    // ── Mode B: True Server-Side Pagination (`GET /articles?page=N&limit=8`) ──
    const cached = getCachedArticlesList(apiParams);
    if (cached) {
      setArticles(cached.data.map(toArticle));
      setPagination(cached.pagination);
      setLoading(false);
      setIsFetching(false);
      setError(null);

      if (cached.pagination.page < cached.pagination.totalPages) {
        publicArticlesApi.prefetchArticles({ ...apiParams, page: page + 1 });
      }
      return;
    }

    setError(null);
    setIsFetching(true);
    if (articles.length === 0) setLoading(true);

    void publicArticlesApi
      .getArticles(apiParams)
      .then((response) => {
        if (!active) return;
        setArticles(response.data.map(toArticle));
        setPagination(response.pagination);

        // Prefetch next page quietly so clicking Next Page feels instant
        if (response.pagination.page < response.pagination.totalPages) {
          publicArticlesApi.prefetchArticles({ ...apiParams, page: page + 1 });
        }
      })
      .catch((cause) => {
        if (!active) return;
        setError(
          cause instanceof Error ? cause.message : 'Unable to load articles.',
        );
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
        setIsFetching(false);
      });

    return () => {
      active = false;
    };
  }, [enabled, yearCe, apiParams, debouncedSearch, sort, page, limit, reloadTick]);

  return {
    articles,
    pagination,
    loading,
    isFetching,
    error,
    refetch,
  };
}

/**
 * Fetch a single article detail from artsgoz-backend (`GET /articles/:idOrSlug`).
 * Seeds immediately from detail cache, router state preview, or summary cache so
 * the cover & headline render instantaneously while HTML content loads.
 */
export function usePublicArticleDetail(
  idOrSlug: string | undefined,
  initialPreview?: ArticleSummary,
) {
  const resolveInstantArticle = (): ArticleDetail | undefined => {
    if (!idOrSlug) return undefined;

    const cachedDetail = getCachedArticleDetail(idOrSlug);
    if (cachedDetail) return toArticle(cachedDetail);

    if (initialPreview) return initialPreview;

    const cachedSummary = getCachedArticleSummary(idOrSlug);
    if (cachedSummary) return toArticle(cachedSummary);

    return undefined;
  };

  const [article, setArticle] = useState<ArticleDetail | undefined>(() =>
    resolveInstantArticle(),
  );
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(idOrSlug && !getCachedArticleDetail(idOrSlug)),
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!idOrSlug) {
      setArticle(undefined);
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    setError(null);

    const cachedDetail = getCachedArticleDetail(idOrSlug);
    if (cachedDetail) {
      setArticle(toArticle(cachedDetail));
      setLoading(false);
      return;
    }

    // Show preview (cover + title) immediately while fetching full detail
    const cachedSummary = getCachedArticleSummary(idOrSlug);
    setArticle(
      initialPreview ?? (cachedSummary ? toArticle(cachedSummary) : undefined),
    );
    setLoading(true);

    void publicArticlesApi
      .getArticleBySlug(idOrSlug)
      .then((response) => {
        if (active) setArticle(toArticle(response.data));
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : 'Unable to load article.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idOrSlug]);

  return { article, loading, error };
}

/**
 * Lightweight related articles query for the "อ่านต่อ" (Read More) section.
 * Uses only `limit + 1` (5 items) via server-side pagination, or slices from
 * the already-warm year cache in 0ms without triggering another network call.
 */
export function useRelatedArticles(
  currentArticleId: string | undefined,
  currentArticleSlug: string | undefined,
  page = 1,
  limit = 4,
) {
  const { articles, pagination, loading } = usePaginatedArticles({
    page,
    limit: limit + 1,
    sort: 'newest',
    enabled: Boolean(currentArticleId),
  });

  const related = useMemo(() => {
    if (!currentArticleId) return [];
    return articles
      .filter(
        (a) =>
          a.id !== currentArticleId &&
          (!currentArticleSlug || a.slug !== currentArticleSlug),
      )
      .slice(0, limit);
  }, [articles, currentArticleId, currentArticleSlug, limit]);

  return { articles: related, totalPages: pagination.totalPages, loading };
}

/**
 * Loads all published articles (cached for 5 minutes) — used ONLY when the user
 * opens the Saved Articles tab so bookmarked IDs from any year resolve accurately.
 */
export function useAllPublishedArticles(enabled = true) {
  const initialCached = enabled ? getCachedAllPublishedArticles() : undefined;
  const [articles, setArticles] = useState<ArticleSummary[]>(() =>
    initialCached ? initialCached.map(toArticle) : [],
  );
  const [loading, setLoading] = useState<boolean>(
    () => enabled && !initialCached,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const cached = getCachedAllPublishedArticles();
    if (cached) {
      setArticles(cached.map(toArticle));
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    void publicArticlesApi
      .getAllPublishedArticles()
      .then((items) => {
        if (active) setArticles(items.map(toArticle));
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : 'Unable to load articles.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled]);

  return { articles, loading, error };
}

/**
 * Backward-compatible hook with bounded limit (default 24 instead of 1000) and caching.
 */
export function usePublicArticles(options?: { limit?: number; enabled?: boolean }) {
  const limit = options?.limit ?? 24;
  const enabled = options?.enabled ?? true;
  const { articles, loading, error } = usePaginatedArticles({
    page: 1,
    limit,
    enabled,
  });
  return { articles, loading, error };
}
