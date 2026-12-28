import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Bookmark,
  BookmarkX,
  Check,
  Feather,
  Search,
  Star,
  Timer,
} from 'lucide-react';
import { SearchInput } from '@artsgoz/design-system';
import {
  ArticleBannerMock,
  formatYearTag,
  publicArticlesApi,
  useAllPublishedArticles,
  type ArticleSummary,
} from '../../../features/articles/index.js';
import {
  INTERNSHIP_POSITIONS,
  InternshipCard,
  getCategoryLabel,
  getCompanyById,
  useBookmarkedInternships,
} from '../../../features/internships/index.js';
import { MOCK_INTERNSHIP_REVIEWS } from '../../internships/internshipsData.js';
import { PATHS } from '../../paths.js';
import { Footer } from '../../../components/Footer/index.js';

type SavedSectionTab = 'articles' | 'internships' | 'reviews';
type SavedSortBy = 'saved_newest' | 'saved_oldest' | 'post_newest' | 'post_oldest';

const REVIEW_STORAGE_KEY = 'bookmarked_internships_review';

const parseDateToTimestamp = (dateStr: string) => {
  try {
    if (!dateStr) return 0;
    if (/^\d{4}$/.test(dateStr.trim())) {
      return new Date(Number(dateStr.trim()), 0, 1).getTime();
    }
    const cleanStr = dateStr.replace(/[^0-9/]/g, '');
    const parts = cleanStr.split('/');
    if (parts.length === 3) {
      const [day, month, year] = parts.map(Number);
      const fullYear =
        year < 100
          ? year > 40
            ? 2500 + year - 543
            : 2000 + year
          : year > 2400
            ? year - 543
            : year;
      return new Date(fullYear, month - 1, day).getTime();
    }
    const parsed = Date.parse(dateStr);
    return Number.isNaN(parsed) ? 0 : parsed;
  } catch {
    return 0;
  }
};

function readReviewBookmarks(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(REVIEW_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function SavedArticleBannerCard({
  article,
  onUnbookmark,
}: {
  article: ArticleSummary;
  onUnbookmark: () => void;
}) {
  const { t } = useTranslation('articles');
  const navigate = useNavigate();

  const title = article.title.startsWith('mock.')
    ? t(article.title)
    : article.title;
  const yearTag = formatYearTag(article.year, article.date);
  const author = article.author.startsWith('mock.')
    ? t(article.author)
    : article.author || 'ชมรมสาราณียกร';
  const dateStr = article.date || 'วว/ดด/ปป';
  const routeKey = article.slug || article.id;

  return (
    <div
      onClick={() =>
        navigate(`/articles/${encodeURIComponent(routeKey)}`, {
          state: { articleSummary: article },
        })
      }
      onMouseEnter={() => publicArticlesApi.prefetchArticleBySlug(routeKey)}
      className="w-full max-w-[1056px] h-[260px] sm:h-[300px] md:h-[328px] rounded-[16px] relative overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group shrink-0"
      style={{
        background: 'linear-gradient(180deg, #FFFFFF 0%, #E992B4 100%)',
      }}
    >
      <div className="absolute inset-0 z-0">
        <img
          src={article.imageUrl || ArticleBannerMock}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-103"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(0, 0, 0, 0.05) 0%, rgba(0, 0, 0, 0.35) 45%, rgba(0, 0, 0, 0.78) 100%), linear-gradient(90deg, rgba(0, 0, 0, 0.75) 0%, rgba(0, 0, 0, 0.35) 55%, rgba(0, 0, 0, 0.05) 100%)',
          }}
        />
      </div>

      {/* Top Right: Category Chip + Yellow Bookmark Button */}
      <div className="absolute top-[14px] right-[20px] sm:right-[24px] z-10 flex items-center gap-[8px]">
        <div
          className="h-[40px] px-5 sm:px-6 rounded-[11px] flex items-center justify-center shadow-xs"
          style={{ backgroundColor: 'rgba(252, 239, 244, 0.9)' }}
        >
          <span className="text-[15px] sm:text-[16px] font-normal text-[#DE5D8F] whitespace-nowrap leading-none">
            {yearTag}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUnbookmark();
          }}
          className="w-[40px] h-[40px] rounded-[8px] bg-[#F8C135] hover:bg-[#E5AD22] active:scale-95 transition-all flex items-center justify-center shadow-xs cursor-pointer border-none"
          aria-label="ยกเลิกการบันทึก"
          title="ยกเลิกการบันทึก"
        >
          <Bookmark size={20} color="#FFFFFF" fill="#FFFFFF" strokeWidth={1.8} />
        </button>
      </div>

      {/* Bottom Left: Title + Author / Date Bar */}
      <div className="absolute left-[24px] sm:left-[36px] md:left-[49px] bottom-[20px] md:bottom-[28px] z-10 flex flex-col items-start gap-[14px] md:gap-[17px] max-w-[90%] sm:max-w-[75%] md:max-w-[620px]">
        <h2
          className="text-[20px] sm:text-[24px] md:text-[28px] font-bold text-white leading-snug line-clamp-2 m-0 font-serif"
          style={{ textShadow: '0 2px 6px rgba(0, 0, 0, 0.5)' }}
        >
          {title}
        </h2>

        <div
          className="h-[38px] md:h-[42px] px-[10px] py-[5px] rounded-[8px] flex items-center gap-[10px] max-w-full overflow-hidden"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.26)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
          }}
        >
          <div className="flex items-center gap-[8px]">
            <div className="w-[28px] md:w-[32px] h-[28px] md:h-[32px] rounded-full bg-[#E57DA5] flex items-center justify-center shrink-0">
              <Feather size={15} className="text-white" />
            </div>
            <span className="text-[13px] md:text-[14px] font-bold text-white leading-[20px] truncate max-w-[140px] md:max-w-[180px] font-serif">
              {author}
            </span>
          </div>

          <div className="flex items-center gap-[8px]">
            <div className="w-[28px] md:w-[32px] h-[28px] md:h-[32px] rounded-full bg-[#E57DA5] flex items-center justify-center shrink-0">
              <Timer size={15} className="text-white" />
            </div>
            <span className="text-[13px] md:text-[14px] font-bold text-white leading-[20px] whitespace-nowrap font-serif">
              {dateStr}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SavedItemsViewProps {
  bookmarkedArticleIds: string[];
  onUnbookmarkArticle: (id: string) => void;
}

export function SavedItemsView({
  bookmarkedArticleIds,
  onUnbookmarkArticle,
}: SavedItemsViewProps) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t: tIntern, i18n } = useTranslation('internships');
  const isEn = i18n.language?.startsWith('en');

  const sectionParam = searchParams.get('section');
  const activeTab: SavedSectionTab =
    sectionParam === 'internships'
      ? 'internships'
      : sectionParam === 'reviews'
        ? 'reviews'
        : 'articles';

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SavedSortBy>('saved_newest');

  // Saved Internships (shared live hook with /internships/open)
  const { bookmarkedOrder: savedInternshipIds, toggleBookmark: toggleInternshipBookmark } =
    useBookmarkedInternships();

  // Saved Internship Reviews
  const [savedReviewIds, setSavedReviewIds] = useState<string[]>(() =>
    readReviewBookmarks(),
  );

  const handleUnbookmarkReview = (id: string) => {
    setSavedReviewIds((prev) => {
      const next = prev.filter((item) => item !== id);
      try {
        localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Saved Articles (live backend query)
  const {
    articles: savedSourceArticles,
    loading: savedArticlesLoading,
    error: savedArticlesError,
  } = useAllPublishedArticles(bookmarkedArticleIds.length > 0);

  const savedArticles = useMemo(() => {
    let list = savedSourceArticles.filter(
      (article) =>
        bookmarkedArticleIds.includes(article.id) ||
        (article.slug ? bookmarkedArticleIds.includes(article.slug) : false),
    );

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (article) =>
          article.title.toLowerCase().includes(q) ||
          article.excerpt.toLowerCase().includes(q) ||
          article.author.toLowerCase().includes(q) ||
          article.category.toLowerCase().includes(q),
      );
    }

    if (sortBy === 'saved_newest') {
      list = [...list].sort(
        (a, b) =>
          bookmarkedArticleIds.indexOf(b.id) - bookmarkedArticleIds.indexOf(a.id),
      );
    } else if (sortBy === 'saved_oldest') {
      list = [...list].sort(
        (a, b) =>
          bookmarkedArticleIds.indexOf(a.id) - bookmarkedArticleIds.indexOf(b.id),
      );
    } else if (sortBy === 'post_newest') {
      list = [...list].sort(
        (a, b) => parseDateToTimestamp(b.date) - parseDateToTimestamp(a.date),
      );
    } else if (sortBy === 'post_oldest') {
      list = [...list].sort(
        (a, b) => parseDateToTimestamp(a.date) - parseDateToTimestamp(b.date),
      );
    }

    return list;
  }, [savedSourceArticles, bookmarkedArticleIds, searchQuery, sortBy]);

  const savedInternships = useMemo(() => {
    let list = INTERNSHIP_POSITIONS.filter((pos) =>
      savedInternshipIds.includes(pos.id),
    );

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((pos) => {
        const company = getCompanyById(pos.companyId);
        return (
          pos.titleTh.toLowerCase().includes(q) ||
          pos.titleEn.toLowerCase().includes(q) ||
          (pos.cardTitleTh?.toLowerCase().includes(q) ?? false) ||
          pos.skills.some((s) => s.toLowerCase().includes(q)) ||
          getCategoryLabel(pos.category, false).toLowerCase().includes(q) ||
          getCategoryLabel(pos.category, true).toLowerCase().includes(q) ||
          (company &&
            (company.nameTh.toLowerCase().includes(q) ||
              company.nameEn.toLowerCase().includes(q)))
        );
      });
    }

    if (sortBy === 'saved_newest') {
      list = [...list].sort(
        (a, b) =>
          savedInternshipIds.indexOf(b.id) - savedInternshipIds.indexOf(a.id),
      );
    } else if (sortBy === 'saved_oldest') {
      list = [...list].sort(
        (a, b) =>
          savedInternshipIds.indexOf(a.id) - savedInternshipIds.indexOf(b.id),
      );
    } else if (sortBy === 'post_newest') {
      list = [...list].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
    } else if (sortBy === 'post_oldest') {
      list = [...list].sort((a, b) => a.postedAt.localeCompare(b.postedAt));
    }

    return list;
  }, [savedInternshipIds, searchQuery, sortBy]);

  const savedReviews = useMemo(() => {
    let list = MOCK_INTERNSHIP_REVIEWS.filter((rev) =>
      savedReviewIds.includes(rev.id),
    );

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (rev) =>
          tIntern(rev.positionKey).toLowerCase().includes(q) ||
          tIntern(rev.companyKey).toLowerCase().includes(q) ||
          tIntern(rev.excerptKey).toLowerCase().includes(q),
      );
    }

    if (sortBy === 'saved_newest') {
      list = [...list].sort(
        (a, b) => savedReviewIds.indexOf(b.id) - savedReviewIds.indexOf(a.id),
      );
    } else if (sortBy === 'saved_oldest') {
      list = [...list].sort(
        (a, b) => savedReviewIds.indexOf(a.id) - savedReviewIds.indexOf(b.id),
      );
    } else if (sortBy === 'post_oldest') {
      list = [...list].reverse();
    }

    return list;
  }, [savedReviewIds, searchQuery, sortBy, tIntern]);

  const handleTabChange = (nextTab: SavedSectionTab) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextTab === 'articles') {
          next.delete('section');
        } else {
          next.set('section', nextTab);
        }
        return next;
      },
      { replace: true },
    );
  };

  const renderCheckbox = (checked: boolean) => (
    <span
      aria-hidden="true"
      className={`w-[20px] h-[20px] rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
        checked
          ? 'bg-[#DE5D8F] border-[#DE5D8F]'
          : 'bg-white border-[#8B8B8C] group-hover:border-[#545455] group-hover:bg-[#F7F8F9]'
      }`}
    >
      {checked && <Check size={13} className="text-white stroke-[3]" />}
    </span>
  );

  return (
    <div className="bg-white min-h-screen flex flex-col justify-between font-serif">
      <div className="w-full max-w-[1062px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 pb-16 flex flex-col gap-7">
        {/* ── Top Header Row: Title + Search + Tabs (Left) | Filter Card (Right) ── */}
        <div className="w-full flex flex-col lg:flex-row justify-between items-start gap-6 lg:gap-8">
          {/* Left Column */}
          <div className="flex flex-col items-start gap-5 w-full lg:flex-1 min-w-0">
            {/* Pink Bookmark Ribbon Icon + Title (32px matching site h1 scale) */}
            <div className="flex items-center gap-3">
              <div className="w-[28px] h-[28px] flex items-center justify-center shrink-0">
                <svg
                  width="24"
                  height="26"
                  viewBox="0 0 46 46"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M10 6C10 4.89543 10.8954 4 12 4H34C35.1046 4 36 4.89543 36 6V42L23 33.5L10 42V6Z"
                    fill="#E57DA5"
                  />
                </svg>
              </div>
              <h1 className="text-[28px] sm:text-[32px] font-bold text-black leading-normal py-0.5 m-0">
                {isEn ? 'Saved Items' : 'ที่บันทึกไว้'}
              </h1>
            </div>

            {/* Unified Search Input */}
            <div className="w-full max-w-[560px]">
              <SearchInput
                size="lg"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClear={() => setSearchQuery('')}
                placeholder={
                  isEn ? 'Search saved items...' : 'ค้นหาสิ่งที่บันทึกไว้'
                }
              />
            </div>

            {/* Category Tabs — normalized 18–20px scale matching rest of site */}
            <div
              role="tablist"
              aria-label={isEn ? 'Saved item categories' : 'หมวดหมู่ที่บันทึกไว้'}
              className="flex items-center gap-6 sm:gap-9 flex-wrap border-b border-[#ECECEC] w-full pt-1"
            >
              {(
                [
                  {
                    key: 'articles' as const,
                    label: isEn ? 'Articles' : 'บทความ',
                    count: bookmarkedArticleIds.length,
                  },
                  {
                    key: 'internships' as const,
                    label: isEn ? 'Internships' : 'ฝึกงาน',
                    count: savedInternshipIds.length,
                  },
                  {
                    key: 'reviews' as const,
                    label: isEn ? 'Reviews' : 'รีวิวฝึกงาน',
                    count: savedReviewIds.length,
                  },
                ]
              ).map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabChange(tab.key)}
                    className={`relative bg-transparent border-none px-1 pb-3 cursor-pointer font-serif font-bold text-[18px] sm:text-[20px] leading-normal transition-colors inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA5582] ${
                      isActive
                        ? 'text-black'
                        : 'text-[#6D6D6D] hover:text-black'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.count > 0 && (
                      <span
                        className={`text-[13.5px] font-bold px-2 py-0.5 rounded-full leading-none ${
                          isActive
                            ? 'bg-[#FCEFF4] text-[#DE5D8F]'
                            : 'bg-[#F5F5F6] text-[#6D6D6D]'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#DE5D8F] rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Clean "ตัวกรอง" Card */}
          <div className="w-full lg:w-[390px] bg-white rounded-[14px] px-6 py-5 flex flex-col gap-3.5 shrink-0 border border-[#DFDFE0] shadow-[0_4px_14px_rgba(0,0,0,0.06)]">
            <h2 className="text-[18px] font-bold text-black leading-normal m-0 border-b border-[#ECECEC] pb-2">
              {isEn ? 'Filter' : 'ตัวกรอง'}
            </h2>

            <div className="grid grid-cols-2 gap-5 w-full">
              {/* Col 1: วันที่บันทึก */}
              <div className="flex flex-col items-start gap-2">
                <span className="text-[16px] font-bold text-black leading-normal">
                  {isEn ? 'Date Saved' : 'วันที่บันทึก'}
                </span>

                <button
                  type="button"
                  onClick={() => setSortBy('saved_newest')}
                  className="w-full flex items-center gap-2.5 cursor-pointer bg-transparent hover:bg-[#F5F5F6] border-none px-1.5 py-1 -mx-1.5 rounded-[6px] transition-colors group text-left"
                >
                  {renderCheckbox(sortBy === 'saved_newest')}
                  <span
                    className={`text-[15.5px] leading-normal ${
                      sortBy === 'saved_newest'
                        ? 'text-black font-bold'
                        : 'text-[#404041]'
                    }`}
                  >
                    {isEn ? 'Newest first' : 'เรียงจากใหม่ที่สุด'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSortBy('saved_oldest')}
                  className="w-full flex items-center gap-2.5 cursor-pointer bg-transparent hover:bg-[#F5F5F6] border-none px-1.5 py-1 -mx-1.5 rounded-[6px] transition-colors group text-left"
                >
                  {renderCheckbox(sortBy === 'saved_oldest')}
                  <span
                    className={`text-[15.5px] leading-normal ${
                      sortBy === 'saved_oldest'
                        ? 'text-black font-bold'
                        : 'text-[#404041]'
                    }`}
                  >
                    {isEn ? 'Oldest first' : 'เรียงจากเก่าที่สุด'}
                  </span>
                </button>
              </div>

              {/* Col 2: วันที่โพสต์ */}
              <div className="flex flex-col items-start gap-2">
                <span className="text-[16px] font-bold text-black leading-normal">
                  {isEn ? 'Date Posted' : 'วันที่โพสต์'}
                </span>

                <button
                  type="button"
                  onClick={() => setSortBy('post_newest')}
                  className="w-full flex items-center gap-2.5 cursor-pointer bg-transparent hover:bg-[#F5F5F6] border-none px-1.5 py-1 -mx-1.5 rounded-[6px] transition-colors group text-left"
                >
                  {renderCheckbox(sortBy === 'post_newest')}
                  <span
                    className={`text-[15.5px] leading-normal ${
                      sortBy === 'post_newest'
                        ? 'text-black font-bold'
                        : 'text-[#404041]'
                    }`}
                  >
                    {isEn ? 'Newest first' : 'เรียงจากใหม่ที่สุด'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSortBy('post_oldest')}
                  className="w-full flex items-center gap-2.5 cursor-pointer bg-transparent hover:bg-[#F5F5F6] border-none px-1.5 py-1 -mx-1.5 rounded-[6px] transition-colors group text-left"
                >
                  {renderCheckbox(sortBy === 'post_oldest')}
                  <span
                    className={`text-[15.5px] leading-normal ${
                      sortBy === 'post_oldest'
                        ? 'text-black font-bold'
                        : 'text-[#404041]'
                    }`}
                  >
                    {isEn ? 'Oldest first' : 'เรียงจากเก่าที่สุด'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── TAB 1: SAVED ARTICLES (Figma 4661:11281) ── */}
        {activeTab === 'articles' && (
          <div className="w-full flex flex-col gap-[32px]">
            <div className="w-full flex flex-col gap-[36px] items-center pt-2">
              {savedArticlesLoading ? (
                <div className="w-full max-w-[1056px] flex flex-col gap-6 animate-pulse">
                  <div className="w-full h-[280px] rounded-[16px] bg-gray-100" />
                  <div className="w-full h-[280px] rounded-[16px] bg-gray-100" />
                </div>
              ) : savedArticlesError ? (
                <div className="flex flex-col items-center justify-center py-14 px-4 text-center w-full">
                  <h3 className="text-[20px] font-bold text-[#404041] mb-2">
                    ไม่สามารถโหลดรายการที่บันทึกไว้ได้ในขณะนี้
                  </h3>
                  <p className="text-[#6D6D6D] max-w-md text-[15px]">
                    กรุณาลองใหม่อีกครั้งในภายหลัง
                  </p>
                </div>
              ) : savedArticles.length > 0 ? (
                savedArticles.map((article) => (
                  <SavedArticleBannerCard
                    key={article.id}
                    article={article}
                    onUnbookmark={() => onUnbookmarkArticle(article.id)}
                  />
                ))
              ) : searchQuery.trim() !== '' ? (
                <div className="flex flex-col items-center justify-center py-14 px-4 text-center w-full">
                  <Search size={44} className="text-[#D0D0D1] mb-4" />
                  <h3 className="text-[20px] font-bold text-[#404041] mb-2">
                    ไม่พบบทความที่ตรงกับคำค้นหา
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="mt-2 px-6 py-2 bg-[#E992B4] hover:bg-[#DE5D8F] text-white font-bold rounded-full border-none cursor-pointer text-[14px]"
                  >
                    ล้างคำค้นหา
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-14 px-4 text-center w-full">
                  <div className="w-16 h-16 rounded-full bg-[#FCEFF4] flex items-center justify-center mb-4">
                    <BookmarkX size={30} className="text-[#DE5D8F]" />
                  </div>
                  <h3 className="text-[22px] font-bold text-[#404041] mb-2">
                    ยังไม่มีบทความที่บันทึกไว้
                  </h3>
                  <p className="text-[#6D6D6D] max-w-md text-[15px] mb-2">
                    กดไอคอนบันทึกบนบทความที่สนใจ เพื่อเก็บไว้อ่านภายหลังได้ที่นี่
                  </p>
                </div>
              )}
            </div>

            {/* Bottom-right Pink CTA Button */}
            <div className="w-full flex justify-end mt-2">
              <button
                type="button"
                onClick={() => navigate(PATHS.ARTICLES)}
                className="h-[46px] px-5 bg-[#DE5D8F] hover:bg-[#CA5582] text-white font-bold rounded-[8px] transition-colors cursor-pointer active:scale-95 text-[16px] border-none shadow-xs inline-flex items-center gap-2 group"
              >
                <span>{isEn ? 'Go to Articles' : 'ไปที่หน้าบทความ'}</span>
                <ArrowRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>
            </div>
          </div>
        )}

        {/* ── TAB 2: SAVED INTERNSHIPS ── */}
        {activeTab === 'internships' && (
          <div className="w-full flex flex-col gap-6">
            <div className="w-full flex flex-col gap-4">
              {savedInternships.length > 0 ? (
                savedInternships.map((position) => (
                  <InternshipCard
                    key={position.id}
                    position={position}
                    company={getCompanyById(position.companyId)}
                    isEn={isEn}
                    isBookmarked
                    onSelect={(pos) =>
                      navigate(`/internships/${encodeURIComponent(pos.id)}`, {
                        state: { fromSaved: true },
                      })
                    }
                    onToggleBookmark={toggleInternshipBookmark}
                  />
                ))
              ) : searchQuery.trim() !== '' ? (
                <div className="flex flex-col items-center justify-center py-14 px-4 text-center w-full">
                  <Search size={44} className="text-[#D0D0D1] mb-4" />
                  <h3 className="text-[20px] font-bold text-[#404041] mb-2">
                    ไม่พบงานฝึกงานที่ตรงกับคำค้นหา
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="mt-2 px-6 py-2 bg-[#E992B4] hover:bg-[#DE5D8F] text-white font-bold rounded-full border-none cursor-pointer text-[14px]"
                  >
                    ล้างคำค้นหา
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-14 px-4 text-center w-full">
                  <div className="w-16 h-16 rounded-full bg-[#FCEFF4] flex items-center justify-center mb-4">
                    <BookmarkX size={30} className="text-[#DE5D8F]" />
                  </div>
                  <h3 className="text-[22px] font-bold text-[#404041] mb-2">
                    ยังไม่มีตำแหน่งฝึกงานที่บันทึกไว้
                  </h3>
                  <p className="text-[#6D6D6D] max-w-md text-[15px] mb-2">
                    กดปุ่มบันทึกสีเหลืองบนตำแหน่งฝึกงานที่สนใจ เพื่อกลับมาดูภายหลังได้ที่นี่
                  </p>
                </div>
              )}
            </div>

            {/* Bottom-right Pink CTA Button */}
            <div className="w-full flex justify-end mt-2">
              <button
                type="button"
                onClick={() => navigate(PATHS.INTERNSHIPS_OPEN)}
                className="h-[46px] px-5 bg-[#DE5D8F] hover:bg-[#CA5582] text-white font-bold rounded-[8px] transition-colors cursor-pointer active:scale-95 text-[16px] border-none shadow-xs inline-flex items-center gap-2 group"
              >
                <span>{isEn ? 'Go to Internships' : 'ไปที่หน้าฝึกงาน'}</span>
                <ArrowRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>
            </div>
          </div>
        )}

        {/* ── TAB 3: SAVED INTERNSHIP REVIEWS ── */}
        {activeTab === 'reviews' && (
          <div className="w-full flex flex-col gap-6">
            <div className="w-full flex flex-col gap-4">
              {savedReviews.length > 0 ? (
                savedReviews.map((rev) => (
                  <article
                    key={rev.id}
                    onClick={() => navigate(PATHS.INTERNSHIPS_REVIEW)}
                    className="w-full bg-white hover:bg-[#F5F5F6] border border-[#ECECEC] rounded-[12px] shadow-[0_2px_8px_rgba(0,0,0,0.06)] p-5 sm:p-6 flex items-start justify-between gap-4 cursor-pointer transition-colors"
                  >
                    <div className="flex-1 min-w-0 flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="m-0 text-[19px] font-bold text-black leading-normal py-0.5 truncate">
                            {tIntern(rev.positionKey)}
                          </h3>
                          <p className="m-0 text-[15.5px] text-[#404041] truncate">
                            {tIntern(rev.companyKey)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-3 py-1 rounded-full bg-[#E57DA5] text-white text-[13.5px] font-bold leading-none">
                            {tIntern(rev.categoryTagKey)}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUnbookmarkReview(rev.id);
                            }}
                            aria-label="ยกเลิกการบันทึก"
                            className="w-[34px] h-[34px] rounded-[8px] bg-[#F8C135] hover:bg-[#E2B030] text-white flex items-center justify-center border-none cursor-pointer"
                          >
                            <Bookmark size={16} fill="#FFFFFF" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 text-[14.5px] text-[#545455]">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={14}
                              className={
                                star <= rev.rating
                                  ? 'text-[#F8C135]'
                                  : 'text-[#D0D0D1]'
                              }
                              fill={star <= rev.rating ? '#F8C135' : 'none'}
                            />
                          ))}
                        </div>
                        <span>
                          {tIntern(rev.authorKey)} · {tIntern(rev.dateKey)}
                        </span>
                      </div>

                      <p className="m-0 text-[15px] text-[#404041] leading-relaxed line-clamp-2">
                        {tIntern(rev.excerptKey)}
                      </p>
                    </div>
                  </article>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-14 px-4 text-center w-full">
                  <div className="w-16 h-16 rounded-full bg-[#FCEFF4] flex items-center justify-center mb-4">
                    <BookmarkX size={30} className="text-[#DE5D8F]" />
                  </div>
                  <h3 className="text-[20px] font-bold text-[#404041] mb-2">
                    ยังไม่มีรีวิวฝึกงานที่บันทึกไว้
                  </h3>
                  <p className="text-[#6D6D6D] max-w-md text-[15.5px] mb-2">
                    กดไอคอนบันทึกบนรีวิวฝึกงานที่สนใจ เพื่อกลับมาอ่านภายหลังได้ที่นี่
                  </p>
                </div>
              )}
            </div>

            <div className="w-full flex justify-end mt-2">
              <button
                type="button"
                onClick={() => navigate(PATHS.INTERNSHIPS_REVIEW)}
                className="h-[46px] px-5 bg-[#DE5D8F] hover:bg-[#CA5582] text-white font-bold rounded-[8px] transition-colors cursor-pointer active:scale-95 text-[16px] border-none shadow-xs inline-flex items-center gap-2 group"
              >
                <span>{isEn ? 'Go to Reviews' : 'ไปที่หน้ารีวิวฝึกงาน'}</span>
                <ArrowRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
