import { useEffect, useMemo, useState } from 'react';
import { API_BASE_URL } from '@base-components';
import {
  publicArticlesApi,
  isPublicApiConfigured,
  getCachedArticlesList,
  getCachedArticleDetail,
  getCachedArticleSummary,
  type ArticleListQueryParams,
  type NormalizedPagination,
  type PublicArticleDetail,
  type PublicArticleItem,
} from '../services/apiClient.js';
import {
  formatYearTag,
  toBuddhistYear,
  toChristianYear,
  getArticlesSummaryList,
  getArticleDetail,
  fetchArticleDetail,
} from '../constants.js';
import type { ArticleDetail, ArticleSummary } from '../types.js';

export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export function toArticle(
  item: PublicArticleItem | PublicArticleDetail,
): ArticleDetail {
  const date = item.published_at ? new Date(item.published_at) : null;
  const validDate = date && !Number.isNaN(date.getTime()) ? date : null;
  const year = validDate ? String(validDate.getFullYear()) : '';
  const yearTag = formatYearTag(year, item.published_at);

  const image = item.cover_image_url;
  const imageUrl =
    image && !/^https?:\/\//.test(image) && !image.startsWith('/article-images/')
      ? API_BASE_URL
        ? new URL(image, API_BASE_URL).href
        : image
      : image;

  const routeKey = item.slug || String(item.id);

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
    category: item.category_name || yearTag,
    tags: item.tags?.map((tag) => (typeof tag === 'string' ? tag : tag.name)),
    url: `/articles/${routeKey}`,
    href: `/articles/${routeKey}`,
    readTime: '',
    imageUrl,
    contentHtml: 'content' in item ? item.content : undefined,
    proofreader:
      'proofreader_credit' in item ? item.proofreader_credit : undefined,
    illustrator:
      'illustrator_credit' in item ? item.illustrator_credit : undefined,
  };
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

function queryLocalArticles(params: {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  sort: 'newest' | 'oldest';
}): { articles: ArticleSummary[]; pagination: NormalizedPagination } {
  const all = getArticlesSummaryList();
  const query = (params.search || '').trim().toLowerCase();
  const selectedCategory = params.category || 'all';

  const filtered = all.filter((article) => {
    const yearTag = formatYearTag(article.year, article.date);
    const matchesCategory =
      selectedCategory === 'all' ||
      selectedCategory === 'categories.all' ||
      selectedCategory === 'ทั้งหมด' ||
      yearTag === selectedCategory ||
      article.year === selectedCategory ||
      toBuddhistYear(article.year) === toBuddhistYear(selectedCategory) ||
      article.category === selectedCategory ||
      (article.tags && article.tags.includes(selectedCategory));

    const matchesSearch =
      query === '' ||
      article.title.toLowerCase().includes(query) ||
      article.excerpt.toLowerCase().includes(query) ||
      article.author.toLowerCase().includes(query) ||
      yearTag.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  filtered.sort((a, b) => {
    const yrA = Number(a.year) || 0;
    const yrB = Number(b.year) || 0;
    if (params.sort === 'newest') {
      if (yrB !== yrA) return yrB - yrA;
      return b.id.localeCompare(a.id);
    }
    if (yrA !== yrB) return yrA - yrB;
    return a.id.localeCompare(b.id);
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / params.limit));
  const safePage = Math.min(Math.max(1, params.page), totalPages);
  const start = (safePage - 1) * params.limit;

  return {
    articles: filtered.slice(start, start + params.limit),
    pagination: {
      page: safePage,
      limit: params.limit,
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
 * Server-side paginated articles query hook with:
 * - Debounced search (300ms)
 * - In-memory TTL caching (instant back/forward navigation)
 * - Background prefetching of next page
 * - Graceful local fallback when API_BASE is not configured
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
  const apiEnabled = isPublicApiConfigured();

  const apiParams: ArticleListQueryParams = useMemo(
    () => ({
      page,
      limit,
      search: debouncedSearch || undefined,
      year: yearCe,
      category_slug:
        !yearCe && category && category !== 'all' && category !== 'categories.all'
          ? category
          : undefined,
      sort,
    }),
    [page, limit, debouncedSearch, yearCe, category, sort],
  );

  // Local fallback result (computed synchronously when no API is configured)
  const localResult = useMemo(() => {
    if (apiEnabled) return null;
    return queryLocalArticles({
      page,
      limit,
      search: debouncedSearch,
      category,
      sort,
    });
  }, [apiEnabled, page, limit, debouncedSearch, category, sort]);

  const initialCached = apiEnabled ? getCachedArticlesList(apiParams) : undefined;

  const [articles, setArticles] = useState<ArticleSummary[]>(() => {
    if (!apiEnabled && localResult) return localResult.articles;
    return initialCached ? initialCached.data.map(toArticle) : [];
  });
  const [pagination, setPagination] = useState<NormalizedPagination>(() => {
    if (!apiEnabled && localResult) return localResult.pagination;
    return (
      initialCached?.pagination ?? {
        page,
        limit,
        total: 0,
        totalPages: 1,
      }
    );
  });
  const [loading, setLoading] = useState<boolean>(
    () => apiEnabled && enabled && !initialCached,
  );
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    if (!apiEnabled) {
      if (localResult) {
        setArticles(localResult.articles);
        setPagination(localResult.pagination);
      }
      setLoading(false);
      setIsFetching(false);
      setError(null);
      return;
    }

    let active = true;
    const cached = getCachedArticlesList(apiParams);

    if (cached) {
      const mapped = cached.data.map(toArticle);
      setArticles(mapped);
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
    if (articles.length === 0) {
      setLoading(true);
    }

    void publicArticlesApi
      .getArticles(apiParams)
      .then((response) => {
        if (!active) return;

        let mapped = response.data.map(toArticle);
        let nextPagination = response.pagination;

        // Safeguard: if backend ignores `year` / `limit` and returns an oversized list,
        // apply client-side filter/sort/slice so UI stays consistent.
        if (yearCe) {
          const allMatchYear = mapped.every(
            (art) => !art.year || art.year === yearCe,
          );
          if (!allMatchYear) {
            mapped = mapped.filter((art) => art.year === yearCe);
          }
        }

        if (mapped.length > limit) {
          mapped.sort((a, b) => {
            const yrA = Number(a.year) || 0;
            const yrB = Number(b.year) || 0;
            return sort === 'newest' ? yrB - yrA : yrA - yrB;
          });
          const total = mapped.length;
          const totalPages = Math.max(1, Math.ceil(total / limit));
          const safePage = Math.min(Math.max(1, page), totalPages);
          mapped = mapped.slice((safePage - 1) * limit, safePage * limit);
          nextPagination = { page: safePage, limit, total, totalPages };
        }

        setArticles(mapped);
        setPagination(nextPagination);

        // Prefetch next page quietly so clicking Next Page feels instant
        if (nextPagination.page < nextPagination.totalPages) {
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
  }, [apiEnabled, enabled, apiParams, localResult, limit, page, sort, yearCe]);

  return {
    articles,
    pagination,
    loading,
    isFetching,
    error,
    isApiMode: apiEnabled,
  };
}

/**
 * Fetch a single article detail with instant cache/preview seeding so hero & title render immediately.
 */
export function usePublicArticleDetail(
  idOrSlug: string | undefined,
  initialPreview?: ArticleSummary,
) {
  const apiEnabled = isPublicApiConfigured();

  const resolveInstantArticle = (): ArticleDetail | undefined => {
    if (!idOrSlug) return undefined;

    if (apiEnabled) {
      const cachedDetail = getCachedArticleDetail(idOrSlug);
      if (cachedDetail) return toArticle(cachedDetail);

      if (initialPreview) return initialPreview;

      const cachedSummary = getCachedArticleSummary(idOrSlug);
      if (cachedSummary) return toArticle(cachedSummary);
      return undefined;
    }

    return getArticleDetail(idOrSlug);
  };

  const [article, setArticle] = useState<ArticleDetail | undefined>(() =>
    resolveInstantArticle(),
  );
  const [loading, setLoading] = useState<boolean>(() => {
    if (!idOrSlug) return false;
    if (apiEnabled) {
      return !getCachedArticleDetail(idOrSlug);
    }
    return false;
  });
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

    if (!apiEnabled) {
      const syncArticle = getArticleDetail(idOrSlug);
      setArticle(syncArticle);
      setLoading(false);
      void fetchArticleDetail(idOrSlug).then((full) => {
        if (active && full) setArticle(full);
      });
      return () => {
        active = false;
      };
    }

    const cachedDetail = getCachedArticleDetail(idOrSlug);
    if (cachedDetail) {
      setArticle(toArticle(cachedDetail));
      setLoading(false);
      return;
    }

    // Seed immediately with preview (title + cover) while full content streams in
    const cachedSummary = getCachedArticleSummary(idOrSlug);
    setArticle(initialPreview ?? (cachedSummary ? toArticle(cachedSummary) : undefined));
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
  }, [idOrSlug, apiEnabled]);

  return { article, loading, error, isApiMode: apiEnabled };
}

/**
 * Lightweight related articles query for the "อ่านต่อ" (Read More) section.
 * Fetches only `limit + 1` items instead of 1000!
 */
export function useRelatedArticles(
  currentArticleId: string | undefined,
  year: string | undefined,
  page = 1,
  limit = 4,
) {
  const apiEnabled = isPublicApiConfigured();

  const { articles, pagination, loading } = usePaginatedArticles({
    page,
    limit: limit + 1,
    category: year || 'all',
    sort: 'newest',
    enabled: Boolean(currentArticleId),
  });

  const related = useMemo(() => {
    if (!currentArticleId) return [];

    if (!apiEnabled) {
      const all = getArticlesSummaryList();
      const sameYear = all.filter(
        (a) => a.id !== currentArticleId && a.year === year,
      );
      const diffYear = all.filter(
        (a) => a.id !== currentArticleId && a.year !== year,
      );
      const merged = [...sameYear, ...diffYear];
      return merged.slice((page - 1) * limit, page * limit);
    }

    return articles
      .filter(
        (a) =>
          a.id !== currentArticleId &&
          a.slug !== currentArticleId,
      )
      .slice(0, limit);
  }, [apiEnabled, articles, currentArticleId, year, page, limit]);

  const totalPages = useMemo(() => {
    if (!apiEnabled) {
      const total = Math.max(0, getArticlesSummaryList().length - 1);
      return Math.max(1, Math.ceil(total / limit));
    }
    return pagination.totalPages;
  }, [apiEnabled, pagination.totalPages, limit]);

  return { articles: related, totalPages, loading };
}

/**
 * Backward-compatible hook with a safe bounded limit (default 24 instead of 1000) and caching.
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
