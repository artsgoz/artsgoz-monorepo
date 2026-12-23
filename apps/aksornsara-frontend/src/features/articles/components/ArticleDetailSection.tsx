import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, useLocation } from 'react-router';
import { ArrowLeft, Bookmark, ExternalLink, Clock, Share2, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Pagination } from '@artsgoz/design-system';
import {
  formatYearTag,
  ArticleBannerMock,
  saveMockArticleToSession,
  isPubliclyPublished,
} from '../constants.js';
import { ArticleCard, ArticleCardSkeleton } from './ArticleCard.js';
import { publicArticlesApi } from '../services/apiClient.js';
import {
  usePublicArticleDetail,
  useRelatedArticles,
} from '../hooks/usePublicArticles.js';
import type { ArticleDetail, ArticleSummary } from '../types.js';

function setOrCreateMetaTag(attributeName: 'name' | 'property', attributeValue: string, content: string) {
  if (typeof document === 'undefined') return;
  let element = document.head.querySelector(`meta[${attributeName}="${attributeValue}"]`) as HTMLMetaElement | null;
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attributeName, attributeValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function setOrCreateCanonicalLink(href: string) {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function ArticleDetailSection() {
  const { t } = useTranslation('articles');
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Scroll to top and reset Read More pagination on id change / mount (F-DTL-002, F-NAV-003)
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setReadMorePage(1);
  }, [id]);

  // Support mock preview passed via URL query param from backoffice
  const mockArticle = useMemo<ArticleDetail | undefined>(() => {
    const mockDataStr = searchParams.get('mock');
    if (!mockDataStr) return undefined;
    try {
      const parsed = JSON.parse(decodeURIComponent(mockDataStr));
      if (parsed && parsed.id) {
        if (!isPubliclyPublished(parsed)) {
          return undefined;
        }
        saveMockArticleToSession(parsed);
        return {
          ...parsed,
          imageUrl: parsed.imageUrl || parsed.coverImage || ArticleBannerMock,
          href: `/articles/${parsed.slug || parsed.id}`,
        };
      }
    } catch (err) {
      console.warn('Failed to parse mock article from URL', err);
    }
    return undefined;
  }, [searchParams]);

  const routerPreview = (location.state as { articleSummary?: ArticleSummary } | null)
    ?.articleSummary;

  const {
    article: fetchedArticle,
    loading: detailLoading,
    error: detailError,
  } = usePublicArticleDetail(mockArticle ? undefined : id, routerPreview);

  const article = mockArticle ?? fetchedArticle;

  // Dynamic SEO & Head Tags Updater (F-SEO-003..007, F-SEO-012)
  useEffect(() => {
    if (!article) {
      if (!detailLoading) {
        document.title = 'ไม่พบบทความ | Aksorn Sara';
      }
      return;
    }

    const fullTitle = `${article.title} | Aksorn Sara – ชมรมอักษรสาราณียกร`;
    document.title = fullTitle;

    const description = (article as any).metaDescription || article.excerpt || '';
    if (description) {
      setOrCreateMetaTag('name', 'description', description);
    }

    const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
    const imageUrl = article.imageUrl
      ? (article.imageUrl.startsWith('http') ? article.imageUrl : (typeof window !== 'undefined' ? window.location.origin + article.imageUrl : article.imageUrl))
      : (typeof window !== 'undefined' ? window.location.origin + ArticleBannerMock : ArticleBannerMock);

    // OpenGraph Tags (F-SEO-005)
    setOrCreateMetaTag('property', 'og:title', fullTitle);
    setOrCreateMetaTag('property', 'og:description', description);
    setOrCreateMetaTag('property', 'og:image', imageUrl);
    setOrCreateMetaTag('property', 'og:url', currentUrl);
    setOrCreateMetaTag('property', 'og:type', 'article');

    // Twitter Card Tags (F-SEO-006)
    setOrCreateMetaTag('name', 'twitter:card', 'summary_large_image');
    setOrCreateMetaTag('name', 'twitter:title', fullTitle);
    setOrCreateMetaTag('name', 'twitter:description', description);
    setOrCreateMetaTag('name', 'twitter:image', imageUrl);

    // Canonical Link (F-SEO-007, F-SEO-012)
    const canonicalSlug = (article as any).slug || article.id;
    const canonicalUrl = typeof window !== 'undefined'
      ? `${window.location.origin}/articles/${encodeURIComponent(canonicalSlug)}`
      : `/articles/${encodeURIComponent(canonicalSlug)}`;
    setOrCreateCanonicalLink(canonicalUrl);

    return () => {
      document.title = 'Aksorn Sara – ชมรมอักษรสาราณียกร';
      const canonicalLink = document.head.querySelector('link[rel="canonical"]');
      if (canonicalLink) {
        canonicalLink.remove();
      }
    };
  }, [article, detailLoading]);

  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('bookmarked_articles');
      if (saved && article?.id) {
        const ids = JSON.parse(saved) as string[];
        setIsBookmarked(ids.includes(article.id));
        return;
      }
    } catch (e) {
      console.error('Failed to parse bookmarked_articles', e);
    }
    setIsBookmarked(false);
  }, [article?.id]);

  const [shareToast, setShareToast] = useState<string | null>(null);
  const [readMorePage, setReadMorePage] = useState(1);

  // Record real view directly to artsgoz-backend (`POST /articles/:id/views` matches UUID `id`)
  useEffect(() => {
    if (article?.id && !mockArticle) {
      void publicArticlesApi.recordView(article.id).catch(() => {});
    }
  }, [article?.id, mockArticle]);

  // Lightweight paginated "อ่านต่อ" query (fetches only 5 items instead of 1000)
  const READ_MORE_PER_PAGE = 4;
  const {
    articles: currentReadMoreArticles,
    totalPages: totalReadMorePages,
    loading: readMoreLoading,
  } = useRelatedArticles(
    article?.id,
    article?.slug,
    readMorePage,
    READ_MORE_PER_PAGE,
  );

  const handleBookmarkToggle = () => {
    if (!article) return;
    const nextState = !isBookmarked;
    setIsBookmarked(nextState);
    try {
      const saved = localStorage.getItem('bookmarked_articles');
      let ids: string[] = [];
      if (saved) {
        ids = JSON.parse(saved) as string[];
      }
      if (nextState) {
        if (!ids.includes(article.id)) ids.push(article.id);
      } else {
        ids = ids.filter((bid) => bid !== article.id);
      }
      localStorage.setItem('bookmarked_articles', JSON.stringify(ids));
    } catch (err) {
      console.error('Failed to update bookmarked_articles', err);
    }
  };

  // Share handler (F-ENG-001)
  const handleShare = async () => {
    if (!article) return;
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.excerpt || article.title,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard if share was cancelled or failed
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareToast('คัดลอกลิงก์เรียบร้อยแล้ว');
      setTimeout(() => setShareToast(null), 3000);
    } catch {
      // Last-ditch prompt fallback
      setShareToast('คัดลอกลิงก์เรียบร้อยแล้ว');
      setTimeout(() => setShareToast(null), 3000);
    }
  };

  if (!article && detailLoading) {
    return (
      <div className="w-full bg-white">
        <div className="max-w-[1080px] mx-auto px-4 sm:px-6 py-8 md:py-14 flex flex-col gap-8 animate-pulse">
          <div className="h-5 w-40 rounded bg-gray-200" />
          <div className="w-full max-w-[520px] h-[360px] mx-auto rounded-[20px] bg-gray-200" />
          <div className="flex flex-col gap-3 border-b border-gray-100 pb-6">
            <div className="h-9 w-3/4 rounded bg-gray-200" />
            <div className="h-6 w-24 rounded-[11px] bg-pink-100/80" />
            <div className="h-4 w-1/2 rounded bg-gray-200" />
          </div>
          <div className="flex flex-col gap-3">
            <div className="h-4 w-full rounded bg-gray-200" />
            <div className="h-4 w-11/12 rounded bg-gray-200" />
            <div className="h-4 w-5/6 rounded bg-gray-200" />
            <div className="h-4 w-full rounded bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div
        className="w-full bg-white min-h-[60vh] flex flex-col items-center justify-center p-8 text-center"
        style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
      >
        <h2 className="text-[28px] font-bold text-[#1A1C1C] m-0">ไม่พบบทความ</h2>
        <p className="text-[#6D6D6D] text-[16px] mt-2 mb-6 max-w-[420px]">
          {detailError || 'บทความนี้อาจยังไม่ได้รับการเผยแพร่ หรือ URL อาจไม่ถูกต้อง'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/articles')}
          className="px-6 py-2.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white font-bold cursor-pointer transition-all border-none shadow-xs text-[16px]"
        >
          {t('detail.back_to_articles', { defaultValue: 'กลับไปหน้ารวมบทความ' })}
        </button>
      </div>
    );
  }

  return (
    <div className="w-full bg-white relative">
      {/* Toast Notification (F-ENG-001) */}
      {shareToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1A1C1C] text-white px-5 py-2.5 rounded-full shadow-lg flex items-center gap-2 text-[15px] font-serif transition-all">
          <Check size={16} className="text-green-400" />
          <span>{shareToast}</span>
        </div>
      )}

      <div className="max-w-[1080px] mx-auto px-4 sm:px-6 py-8 md:py-14 flex flex-col gap-10">

        {/* Back navigation */}
        <button
          onClick={() => navigate('/articles')}
          className="group flex items-center gap-2 text-[#DE5D8F] hover:text-[#CA5582] font-serif font-bold text-[16px] transition-colors cursor-pointer w-fit border-none bg-transparent"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span>{t('detail.back_to_articles', { defaultValue: 'กลับไปหน้ารวมบทความ' })}</span>
        </button>

        {/* ── Top Hero Poster (Full uncropped cover image) ── */}
        <div className="w-full flex justify-center">
          <div className="max-w-full rounded-[20px] overflow-hidden shadow-md border border-gray-100 bg-gray-50 flex items-center justify-center">
            <img
              src={article.imageUrl || ArticleBannerMock}
              alt={article.title}
              loading="eager"
              decoding="async"
              onError={(e) => {
                e.currentTarget.src = ArticleBannerMock;
              }}
              className="w-auto max-w-full max-h-[600px] sm:max-h-[700px] md:max-h-[800px] h-auto object-contain block rounded-[20px]"
            />
          </div>
        </div>

        {/* ── Article Header & Meta ── */}
        <div className="flex flex-col gap-3 w-full border-b border-gray-100 pb-6">
          {/* Title Row with Share + Bookmark Action Buttons (F-ENG-001) */}
          <div className="flex items-start justify-between gap-4 w-full">
            <h1 className="font-serif text-[26px] sm:text-[32px] md:text-[38px] font-bold leading-tight text-[#2B2B2B] flex-1 break-words">
              {article.title}
            </h1>

            <div className="flex items-center gap-2 shrink-0 pt-1">
              {/* Share Button (F-ENG-001) */}
              <button
                type="button"
                onClick={handleShare}
                aria-label="แชร์บทความ"
                title="แชร์บทความ"
                className="h-9 sm:h-10 px-3.5 rounded-[8px] bg-white border border-[#DFDFE0] text-[#DE5D8F] hover:bg-[#FCEFF4] hover:border-[#DE5D8F] flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs font-serif font-bold text-[14px]"
              >
                <Share2 size={18} />
                <span className="hidden sm:inline">แชร์</span>
              </button>

              {/* Bookmark Button */}
              <button
                type="button"
                onClick={handleBookmarkToggle}
                aria-label="Bookmark article"
                title={isBookmarked ? 'ยกเลิกการบันทึก' : 'บันทึกบทความ'}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-[8px] bg-[#F8C135] text-white flex items-center justify-center shrink-0 cursor-pointer border-none hover:bg-[#DE5D8F] transition-colors shadow-xs"
              >
                <Bookmark
                  size={20}
                  fill={isBookmarked ? '#fff' : 'none'}
                  stroke="#fff"
                  strokeWidth={2}
                />
              </button>
            </div>
          </div>

          {/* Badges: Category (Year) & Read Time */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className="font-normal text-[13px] sm:text-[14px] text-[#DE5D8F] rounded-[11px] px-3.5 py-1.5 w-fit"
              style={{
                backgroundColor: 'rgba(252, 239, 244, 0.85)',
                fontFamily: "'Inter', 'Noto Sans Thai', sans-serif",
              }}
            >
              {formatYearTag(article.year, article.date)}
            </span>
            {article.readTime && (
              <span className="flex items-center gap-1.5 font-serif text-[13px] font-bold text-gray-500 bg-gray-100 rounded-[11px] px-3 py-1.5">
                <Clock size={14} className="text-gray-400" />
                ใช้เวลาอ่านประมาณ {article.readTime}
              </span>
            )}
          </div>

          {/* Author and Published Info */}
          <div className="text-[14px] sm:text-[15px] font-serif font-bold text-[#6D6D6D] flex flex-wrap items-center gap-2 pt-1">
            <span>{t('written_by', { author: article.author })}</span>
            {article.proofreader && (
              <>
                <span>•</span>
                <span>พิสูจน์อักษร: {article.proofreader}</span>
              </>
            )}
            {article.illustrator && (
              <>
                <span>•</span>
                <span>ภาพประกอบ: {article.illustrator}</span>
              </>
            )}
            <span>|</span>
            <span className="text-[#99999A]">สาราณียกร ฉบับปี {article.year}</span>
          </div>
        </div>

        {/* ── Article Body Text ── */}
        <article className="flex flex-col gap-6 w-full text-[16px] md:text-[18px] leading-[32px] text-[#2B2B2B] font-serif">
          {article.contentHtml ? (
            <div
              className="tiptap-content flex flex-col gap-4 font-serif"
              dangerouslySetInnerHTML={{ __html: article.contentHtml }}
            />
          ) : article.content && article.content.length > 0 ? (
            article.content.map((paragraph: string, index: number) => (
              <p key={index} className="indent-8 text-justify break-words">
                {paragraph}
              </p>
            ))
          ) : detailLoading ? (
            <div className="flex flex-col gap-3 py-2 animate-pulse">
              <div className="h-4 w-full rounded bg-gray-200" />
              <div className="h-4 w-11/12 rounded bg-gray-200" />
              <div className="h-4 w-5/6 rounded bg-gray-200" />
              <div className="h-4 w-full rounded bg-gray-200 mt-2" />
              <div className="h-4 w-4/5 rounded bg-gray-200" />
            </div>
          ) : (
            <p className="indent-8 text-justify break-words">
              {article.excerpt}
            </p>
          )}
        </article>

        {/* ── Link to Original Article on Aksornsara.com (only for real external URLs) ── */}
        {article.url && /^https?:\/\//.test(article.url) && (
          <div className="flex items-center justify-end w-full pt-2">
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 text-[14px] sm:text-[15px] font-serif font-bold text-[#DE5D8F] hover:text-[#CA5582] hover:underline transition-colors"
            >
              <span>อ่านบทความต้นฉบับบน Aksornsara.com</span>
              <ExternalLink size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
        )}

        {/* ── Footnotes Section ("เชิงอรรถ" - Paper bottom margin style) ── */}
        {article.footnotes && article.footnotes.length > 0 && (
          <section
            aria-label={t('detail.footnotes', { defaultValue: 'เชิงอรรถ' })}
            className="flex flex-col gap-2.5 w-full pt-4"
          >
            <div className="w-40 sm:w-52 border-t border-[#99999A]/80" />
            <span className="font-serif text-[12.5px] font-bold text-[#8B8B8C] tracking-wide">
              {t('detail.footnotes', { defaultValue: 'เชิงอรรถ' })}
            </span>
            <ol className="m-0 pl-5 list-decimal flex flex-col gap-1.5 font-serif text-[13.5px] sm:text-[14.5px] leading-[24px] text-[#4A4A4A]">
              {article.footnotes.map((note: string, idx: number) => (
                <li key={idx} className="pl-1 break-words">
                  {note}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* ── References Section ("รายการอ้างอิง") ── */}
        {article.references && article.references.length > 0 && (
          <div className="flex flex-col gap-4 w-full pt-6 border-t border-gray-200">
            <h2 className="font-serif font-bold text-[22px] sm:text-[26px] md:text-[28px] text-black">
              {t('detail.references', { defaultValue: 'รายการอ้างอิง' })}
            </h2>
            <div className="flex flex-col gap-2.5 font-serif text-[14px] sm:text-[15px] leading-[26px] text-[#4A4A4A] pl-4 border-l-2 border-[#DE5D8F]/30">
              {article.references.map((ref: string, idx: number) => (
                <p key={idx} className="break-words">
                  {ref}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* ── "อ่านต่อ" (Read More) Section ── */}
        <div className="flex flex-col gap-6 w-full pt-8 border-t border-gray-200">
          <h2 className="font-serif font-bold text-[22px] sm:text-[26px] md:text-[28px] text-black">
            {t('detail.read_more', { defaultValue: 'อ่านต่อบทความอื่น ๆ' })}
          </h2>

          {/* 4 Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
            {readMoreLoading
              ? Array.from({ length: READ_MORE_PER_PAGE }).map((_, idx) => (
                  <ArticleCardSkeleton key={`rm-sk-${idx}`} compact={true} />
                ))
              : currentReadMoreArticles.map((a) => (
                  <ArticleCard
                    key={a.id}
                    id={a.id}
                    slug={a.slug}
                    title={a.title}
                    author={a.author}
                    date={a.date}
                    year={a.year}
                    excerpt={a.excerpt}
                    category={a.category}
                    imageUrl={a.imageUrl}
                    compact={true}
                  />
                ))}
          </div>

          {/* Pagination for "อ่านต่อ" */}
          {totalReadMorePages > 1 && (
            <div className="flex justify-center items-center w-full mt-4">
              <Pagination
                currentPage={readMorePage}
                totalPages={totalReadMorePages}
                onPageChange={(page) => setReadMorePage(page)}
              />
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
