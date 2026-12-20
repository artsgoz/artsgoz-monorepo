import type { ArticleDetail } from './types.js';
import ArticleBannerMock from '../../assets/ArticleBannerMock.jpg';

// Year helper utilities for Buddhist Era (BE 2569..2564) and Christian Era (CE 2026..2021)
export const toBuddhistYear = (yearStr?: string | number): string => {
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

export const toChristianYear = (yearStr?: string | number): string => {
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
  if (num >= 2500) return String(num - 543);
  if (num >= 2000 && num < 2100) return String(num);
  if (num < 100) {
    return num > 40 ? String(2500 + num - 543) : String(2000 + num);
  }
  return String(num);
};

export const formatYearTag = (year?: string | number, fallbackDate?: string): string => {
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

// Filter categories by publication year (BE)
export const AKSORNSARA_YEAR_CATEGORIES = [
  'all',
  'ปี 2569',
  'ปี 2568',
  'ปี 2567',
  'ปี 2566',
  'ปี 2565',
  'ปี 2564',
] as const;

export const AKSORNSARA_CATEGORIES = AKSORNSARA_YEAR_CATEGORIES;
export const SARANEEYAKORN_CATEGORIES = AKSORNSARA_CATEGORIES;

export const AKSORNSARA_TAGS = [
  'ปี 2569',
  'ปี 2568',
  'ปี 2567',
  'ปี 2566',
  'ปี 2565',
  'ปี 2564',
  'สาราณียกร',
] as const;

export const AKSORNSARA_YEARS = [
  'all',
  '2026',
  '2025',
  '2024',
  '2023',
  '2022',
  '2021',
] as const;

/**
 * Checks if an article preview is legitimately published for public viewing (F-DTL-024).
 */
export const isPubliclyPublished = (article: {
  status?: string;
  publishedAt?: string;
  scheduledAt?: string;
  date?: string;
}): boolean => {
  if (
    article.status &&
    article.status !== 'เผยแพร่แล้ว' &&
    article.status.toLowerCase() !== 'published'
  ) {
    return false;
  }
  const dateStr = article.publishedAt || article.scheduledAt;
  if (dateStr) {
    const timestamp = new Date(dateStr).getTime();
    if (!isNaN(timestamp) && timestamp > Date.now()) {
      return false;
    }
  }
  return true;
};

/**
 * Saves an admin preview payload into sessionStorage when opened via Backoffice "ดูหน้าบ้าน".
 */
export const saveMockArticleToSession = (article: ArticleDetail): void => {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  try {
    const raw = sessionStorage.getItem('aksornsara_mock_articles');
    const current: ArticleDetail[] = raw ? JSON.parse(raw) : [];
    const existingIndex = current.findIndex((a) => a.id === article.id);
    let updated: ArticleDetail[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = article;
    } else {
      updated = [article, ...current];
    }
    sessionStorage.setItem('aksornsara_mock_articles', JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to save preview article to sessionStorage', e);
  }
};

export { ArticleBannerMock };
