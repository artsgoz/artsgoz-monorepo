import { useMemo, useState, useRef } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { SearchInput, Pagination } from '@artsgoz/design-system';
import {
  Search,
  SlidersHorizontal,
  ArrowRight,
  Feather,
  Timer,
  BookmarkX,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArticleCard,
  ArticleCardSkeleton,
  CategoryFilterBar,
  AKSORNSARA_CATEGORIES,
  ArticleBannerMock,
  formatYearTag,
  usePaginatedArticles,
  useAllPublishedArticles,
  publicArticlesApi,
  type ArticleSummary,
} from '../../../features/articles/index.js';
import { Footer } from '../../../components/Footer/index.js';
import { useClickOutside } from '../../../components/Navbar/useClickOutside.js';

const ITEMS_PER_PAGE = 8;

// Helper to parse Thai date or year (e.g. '28/05/69' or '2026')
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
      const fullYear = year < 100 ? (year > 40 ? 2500 + year - 543 : 2000 + year) : (year > 2400 ? year - 543 : year);
      return new Date(fullYear, month - 1, day).getTime();
    }
    const parsed = Date.parse(dateStr);
    return isNaN(parsed) ? 0 : parsed;
  } catch {
    return 0;
  }
};

// 100% Figma Spec Matching Saved Article Card (blog banner - 1056x328px)
function SavedArticleCard({
  article,
  onUnbookmark,
}: {
  article: ArticleSummary;
  onUnbookmark: () => void;
}) {
  const { t } = useTranslation('articles');
  const navigate = useNavigate();

  const title = article.title.startsWith('mock.') ? t(article.title) : article.title;
  const yearTag = formatYearTag(article.year, article.date);
  const author = article.author.startsWith('mock.') ? t(article.author) : (article.author || 'ชมรมสาราณียกร');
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
      className="w-full max-w-[1056px] h-[280px] sm:h-[300px] md:h-[328px] rounded-[16px] relative overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group shrink-0"
      style={{
        background: 'linear-gradient(180deg, #FFFFFF 0%, #E992B4 100%)',
      }}
    >
      {/* Background Image & Gradient Overlays */}
      <div className="absolute inset-0 z-0">
        <img
          src={article.imageUrl || ArticleBannerMock}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-103"
        />
        {/* Layered Gradient Overlay for Figma faithful contrast & readability */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(0, 0, 0, 0.05) 0%, rgba(0, 0, 0, 0.35) 45%, rgba(0, 0, 0, 0.78) 100%), linear-gradient(90deg, rgba(0, 0, 0, 0.75) 0%, rgba(0, 0, 0, 0.35) 55%, rgba(0, 0, 0, 0.05) 100%)',
          }}
        />
      </div>

      {/* Top Right: Frame 6160 (Category chip + Yellow Bookmark Button) */}
      <div className="absolute top-[14px] right-[24px] z-10 flex items-center gap-[8px]">
        {/* System banner chip */}
        <div
          className="h-[40px] px-6 rounded-[11px] flex items-center justify-center shadow-xs"
          style={{
            backgroundColor: 'rgba(252, 239, 244, 0.85)',
            fontFamily: "'Inter', 'Noto Sans Thai', sans-serif",
          }}
        >
          <span
            className="text-[16px] font-normal text-[#DE5D8F] whitespace-nowrap leading-none"
            style={{ fontFamily: "'Inter', 'Noto Sans Thai', sans-serif" }}
          >
            {yearTag}
          </span>
        </div>

        {/* Yellow Bookmark button: 40x40px, #F8C135, rounded 8px */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUnbookmark();
          }}
          className="w-[40px] h-[40px] rounded-[8px] bg-[#F8C135] hover:bg-[#e6b12f] active:scale-95 transition-all flex items-center justify-center shadow-xs cursor-pointer border-none"
          aria-label="Remove bookmark"
          title="ยกเลิกการบันทึก"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="white"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      </div>

      {/* Bottom Left: text container */}
      <div className="absolute left-[24px] sm:left-[36px] md:left-[49px] bottom-[20px] md:bottom-[28px] z-10 flex flex-col items-start gap-[14px] md:gap-[17px] max-w-[90%] sm:max-w-[75%] md:max-w-[620px]">
        {/* ชื่อบทความ */}
        <h2
          className="text-[20px] sm:text-[22px] md:text-[24px] font-bold text-white leading-[28px] sm:leading-[32px] line-clamp-2 m-0"
          style={{
            fontFamily: "'ChulaCharasNew', serif",
            textShadow: '0 2px 6px rgba(0, 0, 0, 0.5)',
          }}
        >
          {title}
        </h2>

        {/* author / date bar */}
        <div
          className="h-[38px] md:h-[42px] px-[10px] py-[5px] rounded-[8px] flex items-center gap-[8px] sm:gap-[11px] max-w-full overflow-hidden"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.26)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
          }}
        >
          {/* Author */}
          <div className="flex items-center gap-[8px] md:gap-[11px]">
            <div className="w-[28px] md:w-[32px] h-[28px] md:h-[32px] rounded-full bg-[#E57DA5] flex items-center justify-center shrink-0">
              <Feather size={15} className="text-white" />
            </div>
            <span
              className="text-[13px] md:text-[14px] font-bold text-white leading-[20px] truncate max-w-[140px] md:max-w-[180px]"
              style={{ fontFamily: "'ChulaCharasNew', serif" }}
            >
              {author}
            </span>
          </div>

          {/* Date */}
          <div className="flex items-center gap-[8px] md:gap-[11px]">
            <div className="w-[28px] md:w-[32px] h-[28px] md:h-[32px] rounded-full bg-[#E57DA5] flex items-center justify-center shrink-0">
              <Timer size={15} className="text-white" />
            </div>
            <span
              className="text-[13px] md:text-[14px] font-bold text-white leading-[20px] whitespace-nowrap"
              style={{ fontFamily: "'ChulaCharasNew', serif" }}
            >
              {dateStr}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ArticlesPage() {
  const { t } = useTranslation('articles');
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const CATEGORIES = AKSORNSARA_CATEGORIES;

  // Sync state from URL parameters
  const searchQuery = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || 'all';
  const currentPage = Number(searchParams.get('page')) || 1;
  const isSavedTab = searchParams.get('tab') === 'saved' || location.pathname === '/saved';

  // State for Saved Items page
  const [savedSearchQuery, setSavedSearchQuery] = useState('');
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('bookmarked_articles');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback to empty list
    }
    return [];
  });

  // Filter & Sort state for Saved Items (Frame 6463)
  const [savedSortBy, setSavedSortBy] = useState<
    'saved_newest' | 'saved_oldest' | 'post_newest' | 'post_oldest'
  >('saved_newest');

  // Filter & Sort order for main articles view ('newest' = ใหม่ไปเก่า, 'oldest' = เก่าไปใหม่)
  const [articlesSortOrder, setArticlesSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [isArticlesFilterOpen, setIsArticlesFilterOpen] = useState(false);
  const filterDropdownRef = useRef<HTMLDivElement>(null);

  useClickOutside(filterDropdownRef, () => setIsArticlesFilterOpen(false));

  const handleUnbookmark = (id: string) => {
    try {
      const updated = bookmarkedIds.filter((bid) => bid !== id);
      setBookmarkedIds(updated);
      localStorage.setItem('bookmarked_articles', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Only query full published pool when the Saved tab is actually active
  const { articles: savedSourceArticles, loading: savedLoading } =
    useAllPublishedArticles(isSavedTab);

  // Filter and Sort Saved Articles
  const savedArticles = useMemo(() => {
    let list = savedSourceArticles.filter(
      (article) =>
        bookmarkedIds.includes(article.id) ||
        (article.slug ? bookmarkedIds.includes(article.slug) : false),
    );

    if (savedSearchQuery.trim() !== '') {
      const query = savedSearchQuery.trim().toLowerCase();
      list = list.filter(
        (article) =>
          article.title.toLowerCase().includes(query) ||
          article.excerpt.toLowerCase().includes(query) ||
          article.author.toLowerCase().includes(query) ||
          article.category.toLowerCase().includes(query)
      );
    }

    if (savedSortBy === 'saved_newest') {
      list = [...list].sort(
        (a, b) => bookmarkedIds.indexOf(b.id) - bookmarkedIds.indexOf(a.id)
      );
    } else if (savedSortBy === 'saved_oldest') {
      list = [...list].sort(
        (a, b) => bookmarkedIds.indexOf(a.id) - bookmarkedIds.indexOf(b.id)
      );
    } else if (savedSortBy === 'post_newest') {
      list = [...list].sort((a, b) => parseDateToTimestamp(b.date) - parseDateToTimestamp(a.date));
    } else if (savedSortBy === 'post_oldest') {
      list = [...list].sort((a, b) => parseDateToTimestamp(a.date) - parseDateToTimestamp(b.date));
    }

    return list;
  }, [savedSourceArticles, bookmarkedIds, savedSearchQuery, savedSortBy]);

  // Handler helpers to update URL params for main tab
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchParams(
      (prev) => {
        if (value) {
          prev.set('search', value);
        } else {
          prev.delete('search');
        }
        prev.set('page', '1');
        return prev;
      },
      { replace: true }
    );
  };

  const handleCategorySelect = (category: string) => {
    setSearchParams(
      (prev) => {
        if (category && category !== 'all' && category !== 'categories.all') {
          prev.set('category', category);
        } else {
          prev.delete('category');
        }
        prev.set('page', '1');
        return prev;
      },
      { replace: true }
    );
  };

  const handlePageChange = (page: number) => {
    setSearchParams(
      (prev) => {
        prev.set('page', String(page));
        return prev;
      },
      { replace: true }
    );
  };

  const handleClearFilters = () => {
    setArticlesSortOrder('newest');
    setSearchParams(
      (prev) => {
        prev.delete('search');
        prev.delete('category');
        prev.set('page', '1');
        return prev;
      },
      { replace: true }
    );
  };

  // Server-side paginated, cached & debounced articles query (8 per page instead of 1000)
  const {
    articles: currentArticles,
    pagination,
    loading: articlesLoading,
    isFetching: articlesFetching,
    error: articlesError,
    refetch: refetchArticles,
  } = usePaginatedArticles({
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    search: searchQuery,
    category: selectedCategory,
    sort: articlesSortOrder,
    enabled: !isSavedTab,
  });

  const totalPages = pagination.totalPages;

  // ── Render Saved Items View (100% Figma Spec Matching) ──
  if (isSavedTab) {
    return (
      <div className="bg-white min-h-screen flex flex-col justify-between">
        <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-[112px] pt-[24px] md:pt-[36px] pb-[60px] flex flex-col gap-[36px]">
          {/* Header Row: Frame 6311 (left) + Frame 6463 Filter Box (right) */}
          <div className="w-full flex flex-col lg:flex-row justify-between items-start gap-8 lg:gap-6">
            {/* Left Column: Frame 6311 */}
            <div className="flex flex-col items-start gap-[24px] md:gap-[27px] w-full max-w-[485px]">
              {/* Frame 6307: Bookmark Ribbon Icon + Title */}
              <div className="flex items-center gap-[16px] h-auto py-1">
                {/* Pink Bookmark ribbon icon matching Figma Vector */}
                <div className="w-[34px] h-[34px] flex items-center justify-center shrink-0">
                  <svg
                    width="34"
                    height="34"
                    viewBox="0 0 46 46"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M10 6C10 4.89543 10.8954 4 12 4H34C35.1046 4 36 4.89543 36 6V42L23 33.5L10 42V6Z"
                      fill="#E57DA5"
                    />
                  </svg>
                </div>
                {/* ที่บันทึกไว้ */}
                <h1
                  className="text-[26px] sm:text-[28px] md:text-[32px] font-bold text-black leading-tight tracking-tight m-0"
                  style={{ fontFamily: "'ChulaCharasNew', serif" }}
                >
                  ที่บันทึกไว้
                </h1>
              </div>

              {/* Search Fields: Pill with 2px solid #8B8B8C */}
              <div
                className="w-full h-[41px] bg-white rounded-full flex items-center justify-between px-5 transition-all"
                style={{ border: '2px solid #8B8B8C' }}
              >
                <input
                  type="text"
                  value={savedSearchQuery}
                  onChange={(e) => setSavedSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      (e.target as HTMLInputElement).blur();
                    }
                  }}
                  placeholder="ค้นหาสิ่งที่บันทึกไว้"
                  className="w-full bg-transparent border-none outline-none text-[18px] md:text-[20px] text-black placeholder-[#99999A]"
                  style={{ fontFamily: "'ChulaCharasNew', serif" }}
                />
                <Search size={20} className="text-[#33363F] shrink-0 ml-2" strokeWidth={2} />
              </div>

              {/* Frame 6310: Title (บทความ) */}
              <div
                className="flex items-center w-full"
                style={{ height: '36px' }}
              >
                <span
                  className="text-[18px] md:text-[20px] font-bold leading-[28px] text-black"
                  style={{ fontFamily: "'ChulaCharasNew', serif" }}
                >
                  บทความ
                </span>
              </div>
            </div>

            {/* Right Column: Frame 6463 (Filter Card) */}
            <div
              className="w-full sm:w-[432px] min-h-[175px] h-auto sm:h-[175px] bg-white rounded-[16px] p-4 sm:p-[16px_32px] flex flex-col justify-between shrink-0"
              style={{
                boxShadow: '0px 25px 50px -12px rgba(0, 0, 0, 0.25)',
              }}
            >
              {/* Title: ตัวกรอง */}
              <h3
                className="text-[18px] font-bold text-black text-center leading-[24px] m-0"
                style={{ fontFamily: "'ChulaCharasNew', serif" }}
              >
                ตัวกรอง
              </h3>

              {/* Frame 6469: Two Columns */}
              <div className="flex flex-row justify-between items-start gap-4 sm:gap-[60px] w-full">
                {/* Col 1: วันที่บันทึก */}
                <div className="flex flex-col items-start gap-[9px] min-w-[126px]">
                  <span
                    className="text-[15px] font-bold text-black text-center w-full leading-[22px]"
                    style={{ fontFamily: "'ChulaCharasNew', serif" }}
                  >
                    วันที่บันทึก
                  </span>

                  <button
                    type="button"
                    onClick={() => setSavedSortBy('saved_newest')}
                    className="flex items-center gap-[11px] cursor-pointer bg-transparent border-none p-0 group"
                  >
                    <div
                      className={`w-[20px] h-[20px] rounded-[4px] border flex items-center justify-center transition-colors ${
                        savedSortBy === 'saved_newest'
                          ? 'bg-[#E57DA5] border-[#E57DA5]'
                          : 'bg-[#F7F8F9] border-[#545455]'
                      }`}
                    >
                      {savedSortBy === 'saved_newest' && (
                        <Check size={14} className="text-white stroke-[3]" />
                      )}
                    </div>
                    <span
                      className="text-[14px] text-black leading-[20px]"
                      style={{ fontFamily: "'ChulaCharasNew', serif" }}
                    >
                      เรียงจากใหม่ที่สุด
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSavedSortBy('saved_oldest')}
                    className="flex items-center gap-[11px] cursor-pointer bg-transparent border-none p-0 group"
                  >
                    <div
                      className={`w-[20px] h-[20px] rounded-[4px] border flex items-center justify-center transition-colors ${
                        savedSortBy === 'saved_oldest'
                          ? 'bg-[#E57DA5] border-[#E57DA5]'
                          : 'bg-[#F7F8F9] border-[#545455]'
                      }`}
                    >
                      {savedSortBy === 'saved_oldest' && (
                        <Check size={14} className="text-white stroke-[3]" />
                      )}
                    </div>
                    <span
                      className="text-[14px] text-black leading-[20px]"
                      style={{ fontFamily: "'ChulaCharasNew', serif" }}
                    >
                      เรียงจากเก่าที่สุด
                    </span>
                  </button>
                </div>

                {/* Col 2: วันที่โพสต์ */}
                <div className="flex flex-col items-start gap-[9px] min-w-[126px]">
                  <span
                    className="text-[15px] font-bold text-black text-center w-full leading-[22px]"
                    style={{ fontFamily: "'ChulaCharasNew', serif" }}
                  >
                    วันที่โพสต์
                  </span>

                  <button
                    type="button"
                    onClick={() => setSavedSortBy('post_newest')}
                    className="flex items-center gap-[11px] cursor-pointer bg-transparent border-none p-0 group"
                  >
                    <div
                      className={`w-[20px] h-[20px] rounded-[4px] border flex items-center justify-center transition-colors ${
                        savedSortBy === 'post_newest'
                          ? 'bg-[#E57DA5] border-[#E57DA5]'
                          : 'bg-[#F7F8F9] border-[#545455]'
                      }`}
                    >
                      {savedSortBy === 'post_newest' && (
                        <Check size={14} className="text-white stroke-[3]" />
                      )}
                    </div>
                    <span
                      className="text-[14px] text-black leading-[20px]"
                      style={{ fontFamily: "'ChulaCharasNew', serif" }}
                    >
                      เรียงจากใหม่ที่สุด
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSavedSortBy('post_oldest')}
                    className="flex items-center gap-[11px] cursor-pointer bg-transparent border-none p-0 group"
                  >
                    <div
                      className={`w-[20px] h-[20px] rounded-[4px] border flex items-center justify-center transition-colors ${
                        savedSortBy === 'post_oldest'
                          ? 'bg-[#E57DA5] border-[#E57DA5]'
                          : 'bg-[#F7F8F9] border-[#545455]'
                      }`}
                    >
                      {savedSortBy === 'post_oldest' && (
                        <Check size={14} className="text-white stroke-[3]" />
                      )}
                    </div>
                    <span
                      className="text-[14px] text-black leading-[20px]"
                      style={{ fontFamily: "'ChulaCharasNew', serif" }}
                    >
                      เรียงจากเก่าที่สุด
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Cards List: Frame blog banner (1056px wide, 44px gap) */}
          <div className="w-full flex flex-col gap-[44px] items-center">
            {savedLoading ? (
              <div className="w-full max-w-[1056px] flex flex-col gap-6 animate-pulse">
                <div className="w-full h-[280px] rounded-[16px] bg-gray-100" />
                <div className="w-full h-[280px] rounded-[16px] bg-gray-100" />
              </div>
            ) : savedArticles.length > 0 ? (
              <div className="w-full flex flex-col gap-[44px] items-center">
                {savedArticles.map((article) => (
                  <SavedArticleCard
                    key={article.id}
                    article={article}
                    onUnbookmark={() => handleUnbookmark(article.id)}
                  />
                ))}
              </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center bg-[#FDF8FA]/30 border border-dashed border-pink-200 rounded-[24px] w-full max-w-[1056px] px-4">
                  <BookmarkX size={64} className="text-pink-300 mb-4" />
                  <h3
                    className="text-[24px] font-bold text-gray-700 mb-2"
                    style={{ fontFamily: "'ChulaCharasNew', serif" }}
                  >
                    ยังไม่มีบทความที่บันทึกไว้
                  </h3>
                  <p
                    className="text-gray-400 max-w-sm text-[16px] mb-6 leading-relaxed"
                    style={{ fontFamily: "'ChulaCharasNew', serif" }}
                  >
                    คุณสามารถบันทึกบทความที่สนใจเพื่อกลับมาอ่านภายหลังได้
                  </p>
                  <button
                    onClick={() => {
                      if (searchParams.get('tab') === 'saved') {
                        setSearchParams((prev) => {
                          prev.delete('tab');
                          return prev;
                        });
                      } else {
                        navigate('/articles');
                      }
                    }}
                    className="px-6 py-2.5 bg-[#DE5D8F] hover:bg-[#d44d80] text-white font-bold rounded-lg transition-all cursor-pointer active:scale-95 text-[18px] border-none shadow-sm"
                    style={{ fontFamily: "'ChulaCharasNew', serif" }}
                  >
                    สำรวจบทความ
                  </button>
                </div>
              )}
            </div>

          {/* Bottom Action Button: ไปที่หน้าบทความ (Frame button matching Figma) */}
          <div className="w-full max-w-[1056px] mx-auto flex justify-end mt-[20px]">
            <button
              type="button"
              onClick={() => {
                if (searchParams.get('tab') === 'saved') {
                  setSearchParams((prev) => {
                    prev.delete('tab');
                    return prev;
                  });
                } else {
                  navigate('/articles');
                }
              }}
              className="w-[253px] min-w-[158px] h-[58px] rounded-[8px] bg-[#DE5D8F] hover:bg-[#d44d80] active:scale-98 transition-all flex items-center justify-center gap-[8px] cursor-pointer border-none shadow-sm group"
            >
              <span
                className="text-[18px] md:text-[20px] font-bold text-white leading-[26px]"
                style={{ fontFamily: "'ChulaCharasNew', serif" }}
              >
                ไปที่หน้าบทความ
              </span>
              <ArrowRight size={24} className="text-white group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Footer */}
        <Footer />
      </div>
    );
  }

  // ── Standard Articles Page View ──
  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 w-full py-8 md:py-14 flex flex-col gap-8">
        {/* Page Title */}
        <div className="flex flex-col gap-2">
          <h1 className="text-[28px] sm:text-[34px] md:text-[36px] font-bold text-black font-serif leading-tight">
            {t('section_title', { defaultValue: 'บทความสาราณียกร (Aksornsara Archive)' })}
          </h1>
        </div>

        {/* Search + Filter Button + Category Filter */}
        <div className="flex flex-col gap-5 w-full">
          <div className="flex items-center gap-3 w-full">
            <div className="flex-1">
              <SearchInput
                size="lg"
                placeholder={t('search_placeholder', { defaultValue: 'ค้นหาบทความ, ชื่อผู้เขียน, หรือเนื้อหา...' })}
                value={searchQuery}
                onChange={handleSearchChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    (e.target as HTMLInputElement).blur();
                  }
                }}
              />
            </div>
            <div className="relative shrink-0" ref={filterDropdownRef}>
              <button
                type="button"
                onClick={() => setIsArticlesFilterOpen((prev) => !prev)}
                className="w-[52px] md:w-[55px] h-[52px] md:h-[55px] rounded-[14px] text-white hover:opacity-90 active:scale-95 transition-all flex items-center justify-center shrink-0 cursor-pointer shadow-sm border-none"
                style={{ backgroundColor: '#E992B4' }}
                aria-label={t('filter_and_sort', { defaultValue: 'ตัวเลือกการกรองและจัดเรียง' })}
                title={t('filter_and_sort', { defaultValue: 'ตัวเลือกการกรองและจัดเรียง' })}
              >
                <SlidersHorizontal size={20} />
              </button>

              <AnimatePresence>
                {isArticlesFilterOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-[60px] w-[260px] sm:w-[280px] p-5 bg-white border border-gray-100 rounded-[16px] shadow-xl z-50 flex flex-col gap-4 font-serif"
                    style={{
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                    }}
                  >
                    <h4 className="font-bold text-[16px] sm:text-[17px] text-[#404041] border-b border-gray-100 pb-2">
                      {t('filter_and_sort', { defaultValue: 'ตัวเลือกการกรองและจัดเรียง' })}
                    </h4>

                    {/* Date Posted Sort */}
                    <div className="flex flex-col gap-2">
                      <span className="text-[13px] font-bold text-gray-400">
                        {t('date_posted', { defaultValue: 'วันที่โพสต์' })}
                      </span>
                      <div className="flex flex-col gap-1.5">
                        <label className="flex items-center gap-2.5 cursor-pointer group text-gray-700 hover:text-[#DE5D8F] transition-colors p-1.5 rounded-lg hover:bg-pink-50/50">
                          <input
                            type="radio"
                            name="articleSortDate"
                            checked={articlesSortOrder === 'newest'}
                            onChange={() => {
                              setArticlesSortOrder('newest');
                              handlePageChange(1);
                            }}
                            className="w-4 h-4 accent-[#DE5D8F] border-gray-300 cursor-pointer"
                          />
                          <span className="text-[14px] font-bold">
                            {t('sort_newest', { defaultValue: 'เรียงจากใหม่ที่สุด' })}
                          </span>
                        </label>
                        <label className="flex items-center gap-2.5 cursor-pointer group text-gray-700 hover:text-[#DE5D8F] transition-colors p-1.5 rounded-lg hover:bg-pink-50/50">
                          <input
                            type="radio"
                            name="articleSortDate"
                            checked={articlesSortOrder === 'oldest'}
                            onChange={() => {
                              setArticlesSortOrder('oldest');
                              handlePageChange(1);
                            }}
                            className="w-4 h-4 accent-[#DE5D8F] border-gray-300 cursor-pointer"
                          />
                          <span className="text-[14px] font-bold">
                            {t('sort_oldest', { defaultValue: 'เรียงจากเก่าที่สุด' })}
                          </span>
                        </label>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <CategoryFilterBar
            categories={CATEGORIES}
            selectedCategory={selectedCategory}
            onSelect={handleCategorySelect}
          />
        </div>

        {/* Articles List / Grid */}
        {articlesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full justify-items-center">
            {Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => (
              <ArticleCardSkeleton key={`art-sk-${idx}`} />
            ))}
          </div>
        ) : articlesError ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center py-16 px-4 text-center w-full"
          >
            <h3 className="text-[20px] font-bold text-[#404041] font-serif mb-2">
              {t('load_error_title', {
                defaultValue: 'ไม่สามารถโหลดบทความได้ในขณะนี้',
              })}
            </h3>
            <p className="text-[#6D6D6D] max-w-md text-[15px] font-serif leading-relaxed break-words">
              {t('load_error_desc', {
                defaultValue:
                  'ระบบอาจกำลังเชื่อมต่อข้อมูลอยู่ กรุณาลองใหม่อีกครั้ง',
              })}
            </p>
            <button
              type="button"
              onClick={refetchArticles}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#DE5D8F] hover:bg-[#CA5582] text-white text-[14px] font-serif font-bold border-none cursor-pointer transition-colors shadow-xs"
            >
              {t('retry', { defaultValue: 'ลองใหม่อีกครั้ง' })}
            </button>
          </div>
        ) : currentArticles.length > 0 ? (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-6 w-full justify-items-center transition-opacity duration-200 ${
              articlesFetching ? 'opacity-65' : 'opacity-100'
            }`}
          >
            {currentArticles.map((article) => (
              <ArticleCard
                key={article.id}
                id={article.id}
                slug={article.slug}
                title={article.title}
                author={article.author}
                date={article.date}
                year={article.year}
                excerpt={article.excerpt}
                category={article.category}
                imageUrl={article.imageUrl}
                onBookmarkChange={(id, bookmarked) => {
                  setBookmarkedIds((prev) => {
                    const updated = bookmarked
                      ? (prev.includes(id) ? prev : [...prev, id])
                      : prev.filter((bid) => bid !== id);
                    try {
                      localStorage.setItem('bookmarked_articles', JSON.stringify(updated));
                    } catch {}
                    return updated;
                  });
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center w-full">
            <Search size={48} className="text-[#D0D0D1] mb-4" strokeWidth={1.75} />
            <h3 className="text-[20px] font-bold text-[#404041] font-serif mb-2">
              {searchQuery.trim() || selectedCategory !== 'all'
                ? t('no_results_title', {
                    defaultValue: 'ไม่พบบทความที่ตรงกับเงื่อนไข',
                  })
                : t('no_articles_title', {
                    defaultValue: 'ยังไม่มีบทความในขณะนี้',
                  })}
            </h3>
            <p className="text-[#6D6D6D] max-w-md text-[15px] font-serif leading-relaxed break-words">
              {searchQuery.trim()
                ? t('no_results_query_desc', {
                    query: searchQuery.trim(),
                    defaultValue: `ไม่พบบทความที่ตรงกับ "${searchQuery.trim()}" ลองใช้คำค้นหาอื่นหรือดูบทความทั้งหมด`,
                  })
                : selectedCategory !== 'all'
                  ? t('no_results_desc', {
                      defaultValue: 'ลองเปลี่ยนคำค้นหา หรือเลือกดูบทความจากปีอื่น',
                    })
                  : t('no_articles_desc', {
                      defaultValue:
                        'ติดตามบทความและเรื่องราวใหม่ ๆ จากชมรมสาราณียกรได้เร็ว ๆ นี้',
                    })}
            </p>
            {(searchQuery.trim() || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#DE5D8F] hover:bg-[#CA5582] text-white text-[14px] font-serif font-bold border-none cursor-pointer transition-colors shadow-xs"
              >
                {t('clear_filters', { defaultValue: 'ดูบทความทั้งหมด' })}
              </button>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center pt-8">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
