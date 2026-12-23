import { aksornsaraApi, ArticleDto, isAdminApiConfigured } from './apiClient';

export interface BackofficeArticle {
  id: string;
  backendId?: string;
  title: string;
  year: string;
  date: string;
  author: string;
  proofreader?: string;
  illustrator?: string;
  excerpt: string;
  category: string;
  categories?: string[];
  metaDescription?: string;
  url?: string;
  readTime: string;
  coverImage?: string;
  imageUrl?: string;
  bodyImages?: string[];
  references?: string[];
  footnotes?: string[];
  status: 'เผยแพร่แล้ว' | 'ร่างบทความ' | 'รออนุมัติ';
  views: number;
  contentHtml?: string;
  tags?: string[];
  slug?: string;
  visibility?: 'สาธารณะ' | 'ส่วนตัว';
  publishedAt?: string;
  updatedAt?: string;
  isNewlyCreated?: boolean;
}

const toBuddhistYear = (yearStr?: string | number): string => {
  if (!yearStr) return '';
  const str = String(yearStr).trim();
  let candidate = str;
  if (str.includes('/')) {
    const parts = str.split('/');
    candidate = parts[parts.length - 1];
  }
  const match = candidate.match(/\d+/);
  if (!match) return '';
  const num = parseInt(match[0], 10);
  if (isNaN(num)) return '';
  if (num >= 2500) return String(num);
  if (num >= 2000 && num < 2100) return String(num + 543);
  if (num < 100) {
    return num > 40 ? String(2500 + num) : String(2000 + num + 543);
  }
  return String(num);
};

const toChristianYear = (yearStr?: string | number): string => {
  if (!yearStr) return '';
  const match = String(yearStr).match(/\d+/);
  if (!match) return '';
  const num = parseInt(match[0], 10);
  if (isNaN(num)) return '';
  if (num >= 2500) return String(num - 543);
  if (num >= 2000 && num < 2100) return String(num);
  return '';
};

const formatYearTag = (year?: string | number, fallbackDate?: string): string => {
  if (year) {
    const be = toBuddhistYear(year);
    if (be) return `ปี ${be}`;
  }
  if (fallbackDate) {
    const be = toBuddhistYear(fallbackDate);
    if (be) return `ปี ${be}`;
  }
  return 'ปี 2569';
};

function unwrapArticleDto(
  res: { data?: ArticleDto } & Partial<ArticleDto>,
): ArticleDto | null {
  if (res?.data && typeof res.data === 'object' && 'id' in res.data) {
    return res.data;
  }
  if (res && typeof res === 'object' && 'id' in res && res.id) {
    return res as ArticleDto;
  }
  return null;
}

function mapDtoToArticle(dto: ArticleDto): BackofficeArticle {
  const rawDate = dto.published_at || dto.created_at;
  const parsedDate = rawDate ? new Date(rawDate) : null;
  const validDate =
    parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;
  const yr = validDate ? String(validDate.getFullYear()) : '';
  const yearTag = formatYearTag(yr, rawDate ?? undefined);

  const catName =
    dto.category_name ||
    dto.category ||
    (Array.isArray(dto.categories) && dto.categories[0]) ||
    yearTag;

  const author = dto.author_name || dto.writer_credit || 'ชมรมสาราณียกร';
  const formattedDate = validDate
    ? `${validDate.getDate()}/${validDate.getMonth() + 1}/${validDate.getFullYear() + 543}`
    : yr
      ? `ปี ${yr}`
      : '';

  const cover = dto.cover_image_url || dto.image_url || '';

  return {
    id: String(dto.id),
    backendId: String(dto.id),
    title: dto.title,
    year: yr,
    date: formattedDate,
    author,
    proofreader: dto.proofreader_credit || '',
    illustrator: dto.illustrator_credit || '',
    excerpt: dto.excerpt || '',
    category: catName,
    categories:
      Array.isArray(dto.categories) && dto.categories.length > 0
        ? dto.categories
        : [catName],
    metaDescription: dto.meta_description || dto.seo_meta_description || '',
    url: '',
    readTime: '',
    coverImage: cover,
    imageUrl: cover,
    references: Array.isArray(dto.references) ? dto.references : [],
    footnotes: Array.isArray(dto.footnotes) ? dto.footnotes : [],
    status:
      dto.status === 'published'
        ? 'เผยแพร่แล้ว'
        : dto.status === 'pending'
          ? 'รออนุมัติ'
          : 'ร่างบทความ',
    views: Number(dto.views_count ?? dto.view_count ?? 0) || 0,
    contentHtml: dto.content || '',
    tags: Array.isArray(dto.tags)
      ? dto.tags.map((t) => (typeof t === 'string' ? t : t.name))
      : [yearTag, 'สาราณียกร'],
    slug: dto.slug,
    visibility: dto.visibility === 'private' ? 'ส่วนตัว' : 'สาธารณะ',
    publishedAt: dto.published_at || dto.created_at,
    updatedAt: dto.updated_at,
    isNewlyCreated: false,
  };
}

function resolvePublishedAtIso(
  publishedAt?: string,
  year?: string,
): string | null | undefined {
  if (publishedAt) {
    const d = new Date(publishedAt);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  const ce = toChristianYear(year);
  if (ce) {
    const now = new Date();
    if (String(now.getFullYear()) === ce) {
      return now.toISOString();
    }
    return new Date(Number(ce), 0, 1).toISOString();
  }
  return undefined;
}

const FOCUS_SYNC_THROTTLE_MS = 30_000;

export class ArticlesService {
  private static instance: ArticlesService;
  private articles: BackofficeArticle[] = [];
  private isApiConnected = false;
  private isSyncing = false;
  private hasLoadedOnce = false;
  private lastError: string | null = null;
  private lastSyncedAt = 0;
  private listeners: Array<() => void> = [];

  private constructor() {
    if (typeof window !== 'undefined') {
      // Clean up legacy mock storage keys from earlier dev iterations
      try {
        localStorage.removeItem('aksornsara_backoffice_articles');
        localStorage.removeItem('aksornsara_backoffice_articles_v3');
        localStorage.removeItem('aksornsara_backoffice_articles_shared');
        sessionStorage.removeItem('aksornsara_backoffice_session_articles');
        sessionStorage.removeItem('aksornsara_backoffice_session_articles_v3');
        sessionStorage.removeItem('aksornsara_backoffice_session_articles_v4');
        sessionStorage.removeItem('aksornsara_backoffice_session_articles_v5');
        sessionStorage.removeItem('aksornsara_backoffice_session_articles_v6');
      } catch {}

      window.addEventListener('focus', () => {
        if (Date.now() - this.lastSyncedAt > FOCUS_SYNC_THROTTLE_MS) {
          void this.syncWithApi();
        }
      });
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public notify(): void {
    for (const listener of this.listeners) {
      try {
        listener();
      } catch (err) {
        console.error('ArticlesService listener error:', err);
      }
    }
  }

  public static getInstance(): ArticlesService {
    if (!ArticlesService.instance) {
      ArticlesService.instance = new ArticlesService();
    }
    return ArticlesService.instance;
  }

  public async syncWithApi(force = false): Promise<void> {
    if (this.isSyncing) return;
    if (
      !force &&
      this.hasLoadedOnce &&
      Date.now() - this.lastSyncedAt < 5_000
    ) {
      return;
    }

    if (!isAdminApiConfigured()) {
      this.isApiConnected = false;
      this.hasLoadedOnce = true;
      this.lastError = 'VITE_API_BASE_URL is not configured.';
      this.notify();
      return;
    }

    this.isSyncing = true;
    this.lastError = null;
    this.notify();

    try {
      const items = await aksornsaraApi.getAllArticles();
      this.isApiConnected = true;
      this.articles = items.map(mapDtoToArticle);
      this.lastSyncedAt = Date.now();
    } catch (cause) {
      this.isApiConnected = false;
      this.lastError =
        cause instanceof Error ? cause.message : 'Unable to load articles.';
    } finally {
      this.isSyncing = false;
      this.hasLoadedOnce = true;
      this.notify();
    }
  }

  public getIsApiConnected(): boolean {
    return this.isApiConnected;
  }

  public isLoading(): boolean {
    return this.isSyncing && !this.hasLoadedOnce;
  }

  public getError(): string | null {
    return this.lastError;
  }

  public getAll(): BackofficeArticle[] {
    return [...this.articles];
  }

  public getById(id: string): BackofficeArticle | undefined {
    return this.articles.find(
      (a) => a.id === id || a.backendId === id || a.slug === id,
    );
  }

  private upsertArticle(article: BackofficeArticle): void {
    const idx = this.articles.findIndex(
      (a) =>
        a.id === article.id ||
        (article.backendId && a.backendId === article.backendId),
    );
    if (idx !== -1) {
      this.articles[idx] = article;
    } else {
      this.articles = [article, ...this.articles];
    }
    this.notify();
  }

  public async fetchById(id: string): Promise<BackofficeArticle> {
    const res = await aksornsaraApi.getArticleById(id);
    const dto = unwrapArticleDto(res);
    if (!dto) {
      throw new Error('ไม่พบข้อมูลบทความจากระบบ');
    }
    this.isApiConnected = true;
    const mapped = mapDtoToArticle(dto);
    this.upsertArticle(mapped);
    return mapped;
  }

  public isSlugTaken(slug: string, excludeId?: string): boolean {
    const normalized = slug.trim().toLowerCase();
    if (!normalized) return false;
    return this.articles.some((a) => {
      if (excludeId && (a.id === excludeId || a.backendId === excludeId)) {
        return false;
      }
      return a.slug?.trim().toLowerCase() === normalized;
    });
  }

  public async create(
    data: Partial<BackofficeArticle>,
  ): Promise<BackofficeArticle> {
    const now = new Date();
    const ceYear = toChristianYear(data.year) || String(now.getFullYear());
    const yearTag = formatYearTag(ceYear);
    const publishedAtIso = resolvePublishedAtIso(data.publishedAt, ceYear);

    const title = data.title?.trim() || 'บทความฉบับร่าง';
    const author = data.author?.trim() || 'ชมรมสาราณียกร';
    const contentHtml = data.contentHtml || '';
    const excerpt =
      data.excerpt ||
      (contentHtml ? contentHtml.replace(/<[^>]+>/g, '').slice(0, 180) : '');
    const category = data.category || data.categories?.[0] || yearTag;
    const categories =
      data.categories && data.categories.length > 0
        ? data.categories
        : [category];
    const coverImage = data.coverImage || data.imageUrl || '';
    const status = data.status || 'ร่างบทความ';
    const visibility = data.visibility || 'สาธารณะ';

    try {
      const res = await aksornsaraApi.createArticle({
        title,
        slug: data.slug?.trim() || undefined,
        content: contentHtml,
        excerpt,
        cover_image_url: coverImage,
        image_url: coverImage,
        status:
          status === 'เผยแพร่แล้ว'
            ? 'published'
            : status === 'รออนุมัติ'
              ? 'pending'
              : 'draft',
        visibility: visibility === 'ส่วนตัว' ? 'private' : 'public',
        writer_credit: author,
        author_name: author,
        proofreader_credit: data.proofreader?.trim() || '',
        illustrator_credit: data.illustrator?.trim() || '',
        category,
        categories,
        tags: data.tags || [],
        references: data.references || [],
        footnotes: data.footnotes || [],
        meta_description: data.metaDescription || '',
        published_at: publishedAtIso ?? null,
      });

      this.isApiConnected = true;
      this.lastError = null;
      const dto = unwrapArticleDto(res);
      if (dto) {
        const mapped = mapDtoToArticle(dto);
        this.upsertArticle(mapped);
        return mapped;
      }

      const fallbackId = String(res.id || `art-${now.getTime()}`);
      const created: BackofficeArticle = {
        id: fallbackId,
        backendId: fallbackId,
        title,
        year: ceYear,
        date: `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear() + 543}`,
        author,
        proofreader: data.proofreader?.trim() || '',
        illustrator: data.illustrator?.trim() || '',
        excerpt,
        category,
        categories,
        metaDescription: data.metaDescription || '',
        url: '',
        readTime: '',
        coverImage,
        imageUrl: coverImage,
        status,
        views: 0,
        contentHtml,
        tags: data.tags || [],
        slug: res.slug || data.slug,
        visibility,
        publishedAt: publishedAtIso || now.toISOString(),
        updatedAt: now.toISOString(),
        references: data.references || [],
        footnotes: data.footnotes || [],
        isNewlyCreated: true,
      };
      this.upsertArticle(created);
      return created;
    } catch (err) {
      this.lastError =
        err instanceof Error ? err.message : 'Unable to create article.';
      this.notify();
      throw err;
    }
  }

  public async update(
    id: string,
    updates: Partial<BackofficeArticle>,
  ): Promise<BackofficeArticle> {
    const existing = this.getById(id);
    const targetId = existing?.backendId || existing?.id || id;
    const publishedAtIso =
      updates.publishedAt !== undefined
        ? resolvePublishedAtIso(updates.publishedAt, updates.year ?? existing?.year)
        : updates.year && updates.year !== existing?.year
          ? resolvePublishedAtIso(undefined, updates.year)
          : undefined;

    const category =
      updates.categories && updates.categories.length > 0
        ? updates.categories[0]
        : updates.category ?? existing?.category;
    const categories =
      updates.categories && updates.categories.length > 0
        ? updates.categories
        : existing?.categories;
    const coverImage =
      updates.coverImage !== undefined
        ? updates.coverImage
        : updates.imageUrl !== undefined
          ? updates.imageUrl
          : undefined;

    const payload: Partial<ArticleDto> = {
      title: updates.title,
      slug: updates.slug?.trim() || undefined,
      content: updates.contentHtml,
      excerpt: updates.excerpt,
      cover_image_url: coverImage,
      image_url: coverImage,
      writer_credit: updates.author,
      author_name: updates.author,
      proofreader_credit: updates.proofreader,
      illustrator_credit: updates.illustrator,
      category,
      categories,
      tags: updates.tags,
      references: updates.references,
      footnotes: updates.footnotes,
      meta_description: updates.metaDescription,
      visibility:
        updates.visibility === 'ส่วนตัว'
          ? 'private'
          : updates.visibility === 'สาธารณะ'
            ? 'public'
            : undefined,
      published_at: publishedAtIso,
      status:
        updates.status === 'ร่างบทความ'
          ? 'draft'
          : updates.status === 'เผยแพร่แล้ว'
            ? 'published'
            : updates.status === 'รออนุมัติ'
              ? 'pending'
              : undefined,
    };

    try {
      const res = await aksornsaraApi.updateArticle(targetId, payload);
      this.isApiConnected = true;
      this.lastError = null;

      const dto = unwrapArticleDto(res);
      if (dto) {
        const mapped = mapDtoToArticle(dto);
        this.upsertArticle(mapped);
        return mapped;
      }

      const merged: BackofficeArticle = {
        ...(existing || {
          id: targetId,
          backendId: targetId,
          title: updates.title || '',
          year: toChristianYear(updates.year) || String(new Date().getFullYear()),
          date: '',
          author: updates.author || 'ชมรมสาราณียกร',
          excerpt: updates.excerpt || '',
          category: category || 'ปี 2569',
          readTime: '',
          status: updates.status || 'ร่างบทความ',
          views: 0,
        }),
        ...updates,
        category: category || existing?.category || 'ปี 2569',
        categories: categories || existing?.categories,
        updatedAt: new Date().toISOString(),
      };
      this.upsertArticle(merged);
      return merged;
    } catch (err) {
      this.lastError =
        err instanceof Error ? err.message : 'Unable to update article.';
      this.notify();
      throw err;
    }
  }

  public async updateStatus(
    id: string,
    status: 'published' | 'draft' | 'archived',
  ): Promise<BackofficeArticle | undefined> {
    const existing = this.getById(id);
    const targetId = existing?.backendId || existing?.id || id;
    const res = await aksornsaraApi.updateArticleStatus(targetId, status);
    const dto = unwrapArticleDto(res);
    if (dto) {
      const mapped = mapDtoToArticle(dto);
      this.upsertArticle(mapped);
      return mapped;
    }
    if (existing) {
      const updated: BackofficeArticle = {
        ...existing,
        status: status === 'published' ? 'เผยแพร่แล้ว' : 'ร่างบทความ',
        updatedAt: new Date().toISOString(),
      };
      this.upsertArticle(updated);
      return updated;
    }
    return undefined;
  }

  public async delete(id: string): Promise<boolean> {
    const target = this.articles.find(
      (a) => a.id === id || a.backendId === id || a.slug === id,
    );
    if (!target) return false;
    const targetId = target.backendId || target.id;

    await aksornsaraApi.deleteArticle(targetId);
    this.articles = this.articles.filter(
      (a) => a.id !== id && a.backendId !== id && a.slug !== id,
    );
    this.notify();
    return true;
  }

  public getMetrics() {
    const totalArticles = this.articles.length;
    const publishedArticles = this.articles.filter(
      (a) => a.status === 'เผยแพร่แล้ว',
    );
    const draftArticles = this.articles.filter(
      (a) => a.status === 'ร่างบทความ',
    );
    const totalViews = this.articles.reduce((sum, a) => sum + (a.views || 0), 0);

    const categoriesSet = new Set(
      this.articles.map((a) => a.category).filter(Boolean),
    );
    const totalCategories = categoriesSet.size;

    const topArticles = [...this.articles]
      .filter((a) => (a.views || 0) > 0)
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 5);

    const recentArticles = [...this.articles].slice(0, 5);

    const yearCounts: Record<string, number> = {};
    for (const a of this.articles) {
      const yr = a.year || '2026';
      yearCounts[yr] = (yearCounts[yr] || 0) + 1;
    }
    const sortedYears = Object.keys(yearCounts).sort();
    const maxCount = Math.max(...Object.values(yearCounts), 1);
    const yearlyData = sortedYears.map((yr) => ({
      year: `ปี ${yr}`,
      count: yearCounts[yr] || 0,
      pct: Math.round(((yearCounts[yr] || 0) / maxCount) * 100),
    }));

    const categoryCounts: Record<string, { count: number; views: number }> = {};
    for (const a of this.articles) {
      const cat = a.category || 'ทั่วไป';
      if (!categoryCounts[cat]) {
        categoryCounts[cat] = { count: 0, views: 0 };
      }
      categoryCounts[cat].count += 1;
      categoryCounts[cat].views += a.views || 0;
    }

    const categoryData = Object.entries(categoryCounts)
      .map(([name, data]) => ({
        name,
        count: data.count,
        views: data.views,
        pct: Math.round((data.count / (totalArticles || 1)) * 100),
      }))
      .sort((a, b) => b.count - a.count);

    return {
      totalArticles,
      publishedCount: publishedArticles.length,
      draftCount: draftArticles.length,
      totalViews,
      totalCategories,
      topArticles,
      recentArticles,
      yearlyData,
      categoryData,
    };
  }

  public getCategoryStats() {
    return this.getMetrics().categoryData;
  }

  public getMonthlyViewsData(targetYear: number | string = 2026) {
    const thaiMonths = [
      { short: 'ม.ค.', full: 'มกราคม', monthNum: 1 },
      { short: 'ก.พ.', full: 'กุมภาพันธ์', monthNum: 2 },
      { short: 'มี.ค.', full: 'มีนาคม', monthNum: 3 },
      { short: 'เม.ย.', full: 'เมษายน', monthNum: 4 },
      { short: 'พ.ค.', full: 'พฤษภาคม', monthNum: 5 },
      { short: 'มิ.ย.', full: 'มิถุนายน', monthNum: 6 },
      { short: 'ก.ค.', full: 'กรกฎาคม', monthNum: 7 },
      { short: 'ส.ค.', full: 'สิงหาคม', monthNum: 8 },
      { short: 'ก.ย.', full: 'กันยายน', monthNum: 9 },
      { short: 'ต.ค.', full: 'ตุลาคม', monthNum: 10 },
      { short: 'พ.ย.', full: 'พฤศจิกายน', monthNum: 11 },
      { short: 'ธ.ค.', full: 'ธันวาคม', monthNum: 12 },
    ];

    return thaiMonths.map((m) => {
      const matched = this.articles.filter((a) => {
        if (targetYear !== 'all') {
          const yr =
            a.year ||
            (a.publishedAt
              ? String(new Date(a.publishedAt).getFullYear())
              : '');
          if (String(yr) !== String(targetYear)) return false;
        }

        const raw = a.publishedAt || a.date || '';
        const dt = new Date(raw);
        if (!Number.isNaN(dt.getTime())) {
          return dt.getMonth() + 1 === m.monthNum;
        }
        return raw.includes(m.short) || raw.includes(m.full);
      });

      const views = matched.reduce((sum, a) => sum + (a.views || 0), 0);
      const articleCount = matched.length;

      return {
        month: m.short,
        monthFull: `${m.full} ${targetYear === 'all' ? '(รวมทุกปี)' : `ปี ${targetYear}`}`,
        views,
        articleCount,
      };
    });
  }
}

export const articlesService = ArticlesService.getInstance();
