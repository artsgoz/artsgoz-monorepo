import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, PenLine, Search, X } from 'lucide-react';
import {
  Chip,
  Pagination,
  SearchFilterButton,
  SearchInput,
} from '@artsgoz/design-system';
import { Footer } from '../../../components/Footer/index.js';
import { internshipApi, type Review } from '../../../api/index.js';
import { useMobileDetailOverlay } from '../../../hooks/useMobileDetailOverlay.js';
import hero1 from '../../../assets/internships/internship_hero_1.png';
import {
  INTERNSHIP_CATEGORIES,
  INTERNSHIPS_PER_PAGE,
  MOCK_INTERNSHIP_REVIEWS,
  SORT_OPTIONS,
  type InternshipReviewItem,
} from '../internshipsData.js';
import { InternshipReviewCard } from '../components/InternshipReviewCard.js';
import { InternshipReviewDetailPanel } from '../components/InternshipReviewDetailPanel.js';
import { WriteReviewModal } from '../components/WriteReviewModal.js';

type SortOrder = 'newest' | 'oldest' | 'rating_high';

const REVIEW_BOOKMARK_KEY = 'bookmarked_internships_review';
const REVIEW_HELPFUL_KEY = 'artsgoz_helpful_reviews_v1';

function mapApiReviewToItem(review: Review): InternshipReviewItem {
  const categoryKey = (review.language_tag || 'english').toLowerCase();
  const displayDate =
    review.date ||
    (review.created_at
      ? new Date(review.created_at).toLocaleDateString('th-TH', {
          day: 'numeric',
          month: 'short',
          year: '2-digit',
        })
      : '');
  const displayDateEn =
    review.date ||
    (review.created_at
      ? new Date(review.created_at).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : '');
  const author = review.author || 'นิสิตอักษรฯ';

  return {
    id: review.id,
    positionKey: review.role,
    companyKey: review.company,
    excerptKey: review.content,
    categoryKey,
    categoryTagKey: `tags.${categoryKey}`,
    rating: review.rating || 5,
    thumbnail: hero1,
    authorKey: author,
    dateKey: displayDate,
    reviewerDisplayTh: author,
    reviewerDisplayEn: author,
    reviewDateTh: displayDate,
    reviewDateEn: displayDateEn,
    fullReviewTh: review.content,
    fullReviewEn: review.content,
    responsibilitiesTh: '',
    responsibilitiesEn: '',
    prosTh: '',
    prosEn: '',
    consTh: '',
    consEn: '',
    interviewReviewTh: '',
    interviewReviewEn: '',
    helpfulCount: 0,
    isRaw: true,
  };
}

export default function InternshipReviewPage() {
  const { t, i18n } = useTranslation('internships');
  const isEn = i18n.language?.startsWith('en');

  const [apiReviews, setApiReviews] = useState<InternshipReviewItem[] | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<SortOrder>('newest');
  const [savedOnly, setSavedOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const filterPopoverRef = useRef<HTMLDivElement>(null);

  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => {
    if (typeof window === 'undefined') return new Set();
    try {
      const raw = localStorage.getItem(REVIEW_BOOKMARK_KEY);
      return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
    } catch {
      return new Set();
    }
  });

  const [helpfulIds, setHelpfulIds] = useState<Set<string>>(() => {
    if (typeof window === 'undefined') return new Set();
    try {
      const raw = localStorage.getItem(REVIEW_HELPFUL_KEY);
      return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
    } catch {
      return new Set();
    }
  });

  const handleCloseDetail = useCallback(() => {
    setSelectedId(null);
  }, []);

  useMobileDetailOverlay(selectedId !== null, handleCloseDetail);

  // Load live approved reviews from Go backend (fallback to MOCK_INTERNSHIP_REVIEWS when offline)
  useEffect(() => {
    let active = true;
    void internshipApi
      .getPublicReviews({ limit: 100 })
      .then((res) => {
        if (!active || !Array.isArray(res.data) || res.data.length === 0) return;
        setApiReviews(res.data.map(mapApiReviewToItem));
      })
      .catch(() => {
        // Fallback smoothly to static mock reviews
      });
    return () => {
      active = false;
    };
  }, []);

  const sourceReviews = apiReviews ?? MOCK_INTERNSHIP_REVIEWS;
  const resolveField = useCallback(
    (item: InternshipReviewItem, key: string) => (item.isRaw ? key : t(key)),
    [t],
  );

  useEffect(() => {
    if (!isFilterOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (
        filterPopoverRef.current &&
        !filterPopoverRef.current.contains(event.target as Node)
      ) {
        setIsFilterOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isFilterOpen]);

  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(REVIEW_BOOKMARK_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const toggleHelpful = (id: string) => {
    setHelpfulIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(REVIEW_HELPFUL_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const getCategoryLabel = useCallback(
    (key: string) => {
      const found = INTERNSHIP_CATEGORIES.find((c) => c.key === key);
      if (!found) return key;
      return t(found.labelKey, {
        defaultValue: isEn ? found.defaultEn : found.defaultTh,
      });
    },
    [t, isEn],
  );

  const visibleCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return INTERNSHIP_CATEGORIES;
    return INTERNSHIP_CATEGORIES.filter((cat) =>
      getCategoryLabel(cat.key).toLowerCase().includes(q),
    );
  }, [categorySearch, getCategoryLabel]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = sourceReviews.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryKey !== selectedCategory) {
        return false;
      }
      if (savedOnly && !bookmarkedIds.has(item.id)) return false;
      if (!q) return true;

      const title = resolveField(item, item.positionKey).toLowerCase();
      const company = resolveField(item, item.companyKey).toLowerCase();
      const excerpt = (isEn ? item.fullReviewEn : item.fullReviewTh).toLowerCase();
      const reviewer = (
        isEn ? item.reviewerDisplayEn : item.reviewerDisplayTh
      ).toLowerCase();
      const tag = getCategoryLabel(item.categoryKey).toLowerCase();

      return (
        title.includes(q) ||
        company.includes(q) ||
        excerpt.includes(q) ||
        reviewer.includes(q) ||
        tag.includes(q)
      );
    });

    if (sortBy === 'rating_high') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    if (sortBy === 'oldest') {
      return [...list].reverse();
    }
    return list;
  }, [
    sourceReviews,
    resolveField,
    searchQuery,
    selectedCategory,
    savedOnly,
    bookmarkedIds,
    sortBy,
    isEn,
    getCategoryLabel,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredReviews.length / INTERNSHIPS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedReviews = useMemo(() => {
    const start = (safePage - 1) * INTERNSHIPS_PER_PAGE;
    return filteredReviews.slice(start, start + INTERNSHIPS_PER_PAGE);
  }, [filteredReviews, safePage]);

  const selectedReview = useMemo(
    () =>
      selectedId
        ? sourceReviews.find((r) => r.id === selectedId) ?? null
        : null,
    [selectedId, sourceReviews],
  );

  const isDetailOpen = selectedReview !== null;
  const hasActiveFilters =
    selectedCategory !== 'all' || savedOnly || sortBy !== 'newest';

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSavedOnly(false);
    setSortBy('newest');
    setCategorySearch('');
    setCurrentPage(1);
  };

  const handleSelectReview = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sortLabel =
    sortBy === 'rating_high'
      ? isEn
        ? 'Highest rating'
        : 'คะแนนสูงสุด'
      : sortBy === 'oldest'
        ? t(SORT_OPTIONS[1].labelKey, {
            defaultValue: isEn
              ? SORT_OPTIONS[1].defaultEn
              : SORT_OPTIONS[1].defaultTh,
          })
        : t(SORT_OPTIONS[0].labelKey, {
            defaultValue: isEn
              ? SORT_OPTIONS[0].defaultEn
              : SORT_OPTIONS[0].defaultTh,
          });

  return (
    <>
      <main className="w-full min-h-screen bg-white font-[ChulaCharasNew] overflow-x-clip">
        <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 sm:pt-12 pb-16">
          {/* Page Header (shown centered/full width when detail is closed) */}
          {!isDetailOpen && (
            <div className="max-w-[1062px] mx-auto flex items-center justify-between gap-4 mb-5 flex-wrap">
              <div className="flex items-baseline gap-3 flex-wrap">
                <h1 className="m-0 font-bold text-[28px] sm:text-[32px] leading-normal py-0.5 text-[#000000]">
                  {t('reviews.title', {
                    defaultValue: isEn ? 'Internship Reviews' : 'รีวิวฝึกงาน',
                  })}
                </h1>
                <span className="text-[15px] text-[#6D6D6D]">
                  {filteredReviews.length.toLocaleString()}{' '}
                  {isEn ? 'reviews' : 'รีวิว'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsWriteModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white font-bold text-[15px] border-none cursor-pointer transition-colors shadow-xs"
              >
                <PenLine size={16} />
                <span>{isEn ? 'Write a Review' : 'เขียนรีวิวฝึกงาน'}</span>
              </button>
            </div>
          )}

          {/* Split-View Container matching /internships/open, /professors, /forms */}
          <div className="flex flex-col lg:flex-row items-start w-full min-w-0">
            {/* LEFT COLUMN: Search + Review Cards (independent scroll on desktop when split open) */}
            <div
              className={`min-w-0 flex flex-col w-full ${
                isDetailOpen
                  ? 'lg:w-[400px] xl:w-[430px] lg:shrink-0 lg:sticky lg:top-[96px] lg:h-[calc(100vh-116px)]'
                  : 'max-w-[1062px] mx-auto'
              }`}
            >
              {isDetailOpen && (
                <div className="flex items-baseline justify-between gap-3 mb-4 flex-wrap shrink-0">
                  <h1 className="m-0 font-bold text-[28px] sm:text-[32px] leading-normal py-0.5 text-[#000000]">
                    {t('reviews.title', {
                      defaultValue: isEn ? 'Internship Reviews' : 'รีวิวฝึกงาน',
                    })}
                  </h1>
                  <span className="text-[15px] text-[#6D6D6D]">
                    {filteredReviews.length.toLocaleString()}{' '}
                    {isEn ? 'reviews' : 'รีวิว'}
                  </span>
                </div>
              )}

              {/* Search Bar + Pink Filter Popover Button */}
              <div
                ref={filterPopoverRef}
                className="flex items-center relative gap-[9px] w-full shrink-0"
              >
                <div className="flex-1 min-w-0">
                  <SearchInput
                    size="lg"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    onClear={() => {
                      setSearchQuery('');
                      setCurrentPage(1);
                    }}
                    onSearch={() => setCurrentPage(1)}
                    placeholder={
                      isEn
                        ? 'Search position, company, or review...'
                        : 'ค้นหาตำแหน่งงาน, บริษัท, รีวิว...'
                    }
                  />
                </div>

                <div className="relative shrink-0">
                  <SearchFilterButton
                    onClick={() => setIsFilterOpen((prev) => !prev)}
                    isOpen={isFilterOpen}
                    aria-expanded={isFilterOpen}
                    aria-label={isEn ? 'Filter reviews' : 'ตัวกรองรีวิว'}
                  />

                  {isFilterOpen && (
                    <div className="absolute right-0 top-[calc(100%+8px)] w-[min(calc(100vw-2rem),340px)] max-h-[75vh] overflow-y-auto p-5 bg-white border border-[#DFDFE0] rounded-[16px] shadow-xl z-50 flex flex-col gap-4 font-[ChulaCharasNew]">
                      <div className="flex items-center justify-between gap-3 border-b border-[#ECECEC] pb-2.5">
                        <span className="font-bold text-[16px] text-[#1A1C1C]">
                          {isEn ? 'Filter & Sort' : 'ตัวกรองและเรียงลำดับ'}
                        </span>
                        {hasActiveFilters && (
                          <button
                            type="button"
                            onClick={handleResetFilters}
                            className="text-[13px] font-bold text-[#DE5D8F] hover:underline bg-transparent border-none cursor-pointer p-0 shrink-0"
                          >
                            {isEn ? 'Reset filters' : 'ล้างตัวกรอง'}
                          </button>
                        )}
                      </div>

                      {/* Category filter */}
                      <div className="flex flex-col gap-2">
                        <span className="text-[13px] font-bold text-[#6D6D6D]">
                          {isEn ? 'Category' : 'หมวดหมู่สาขา'}
                        </span>
                        <div className="flex items-center gap-2 px-3 h-[34px] rounded-[8px] border border-[#DFDFE0] bg-[#FAFAFA] focus-within:border-[#DE5D8F] focus-within:bg-white transition-colors">
                          <Search size={14} className="text-[#99999A] shrink-0" />
                          <input
                            type="text"
                            value={categorySearch}
                            onChange={(e) => setCategorySearch(e.target.value)}
                            placeholder={
                              isEn ? 'Search category...' : 'ค้นหาหมวดหมู่...'
                            }
                            className="w-full bg-transparent outline-none border-none text-[13.5px] text-[#404041] placeholder:text-[#99999A] font-[ChulaCharasNew]"
                          />
                        </div>
                        <div className="flex flex-col gap-0.5 max-h-[160px] overflow-y-auto pr-1">
                          {visibleCategories.map((cat) => {
                            const isSelected = selectedCategory === cat.key;
                            return (
                              <button
                                key={cat.key}
                                type="button"
                                onClick={() => {
                                  setSelectedCategory(cat.key);
                                  setCurrentPage(1);
                                }}
                                className={`w-full text-left px-3 py-2 rounded-[8px] text-[14px] flex items-center justify-between gap-2 border-none cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-[#E992B4] text-white font-bold'
                                    : 'bg-transparent text-[#404041] hover:bg-[#F5F5F6]'
                                }`}
                              >
                                <span className="truncate leading-normal py-0.5">
                                  {getCategoryLabel(cat.key)}
                                </span>
                                {isSelected && (
                                  <Check size={14} className="shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Saved only */}
                      <div className="flex flex-col gap-2 border-t border-[#ECECEC] pt-3">
                        <span className="text-[13px] font-bold text-[#6D6D6D]">
                          {isEn ? 'Saved' : 'รายการที่บันทึก'}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <Chip
                            selected={savedOnly}
                            onClick={() => {
                              setSavedOnly((prev) => !prev);
                              setCurrentPage(1);
                            }}
                          >
                            {isEn ? 'Saved only' : 'ที่บันทึกไว้เท่านั้น'}
                          </Chip>
                        </div>
                      </div>

                      {/* Sort */}
                      <div className="flex flex-col gap-2 border-t border-[#ECECEC] pt-3">
                        <span className="text-[13px] font-bold text-[#6D6D6D]">
                          {isEn ? 'Sort by' : 'เรียงลำดับ'}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              {
                                key: 'newest' as SortOrder,
                                label: isEn ? 'Newest' : 'เพิ่มล่าสุด',
                              },
                              {
                                key: 'rating_high' as SortOrder,
                                label: isEn ? 'Highest rating' : 'คะแนนสูงสุด',
                              },
                              {
                                key: 'oldest' as SortOrder,
                                label: isEn ? 'Oldest' : 'เพิ่มเก่าสุด',
                              },
                            ] as const
                          ).map((opt) => (
                            <Chip
                              key={opt.key}
                              selected={sortBy === opt.key}
                              onClick={() => {
                                setSortBy(opt.key);
                                setCurrentPage(1);
                              }}
                            >
                              {opt.label}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Active Pink Filter Tags below Search Bar */}
              {hasActiveFilters && (
                <div className="flex items-center flex-wrap gap-2 mt-3 shrink-0">
                  {selectedCategory !== 'all' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('all');
                        setCurrentPage(1);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold border-none cursor-pointer transition-colors shrink-0"
                    >
                      <span>{getCategoryLabel(selectedCategory)}</span>
                      <X size={14} strokeWidth={2.5} />
                    </button>
                  )}

                  {savedOnly && (
                    <button
                      type="button"
                      onClick={() => {
                        setSavedOnly(false);
                        setCurrentPage(1);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold border-none cursor-pointer transition-colors shrink-0"
                    >
                      <span>{isEn ? 'Saved only' : 'ที่บันทึกไว้'}</span>
                      <X size={14} strokeWidth={2.5} />
                    </button>
                  )}

                  {sortBy !== 'newest' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSortBy('newest');
                        setCurrentPage(1);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold border-none cursor-pointer transition-colors shrink-0"
                    >
                      <span>{sortLabel}</span>
                      <X size={14} strokeWidth={2.5} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-[13px] font-bold text-[#6D6D6D] hover:text-[#DE5D8F] bg-transparent border-none cursor-pointer px-2 py-1"
                  >
                    {isEn ? 'Clear all' : 'ล้างทั้งหมด'}
                  </button>
                </div>
              )}

              {/* Review Cards List / Grid (extra top padding & row gap so protruding avatar circle never clips) */}
              <div
                className={`mt-4 pt-6 sm:pt-8 min-w-0 ${
                  isDetailOpen
                    ? 'lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-2 lg:pl-1.5'
                    : 'px-0.5'
                }`}
              >
                {paginatedReviews.length > 0 ? (
                  <div
                    className={
                      isDetailOpen
                        ? 'flex flex-col gap-8 w-full pb-2'
                        : 'grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-10 sm:gap-y-12 w-full pb-2'
                    }
                  >
                    {paginatedReviews.map((review) => (
                      <InternshipReviewCard
                        key={review.id}
                        review={review}
                        title={resolveField(review, review.positionKey)}
                        company={resolveField(review, review.companyKey)}
                        excerpt={
                          isEn ? review.fullReviewEn : review.fullReviewTh
                        }
                        isEn={isEn}
                        isSelected={selectedId === review.id}
                        isBookmarked={bookmarkedIds.has(review.id)}
                        compact={isDetailOpen}
                        onSelect={handleSelectReview}
                        onToggleBookmark={toggleBookmark}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center text-[#6D6D6D] w-full">
                    <Search
                      size={44}
                      className="text-[#D0D0D1] mb-3"
                      aria-hidden="true"
                    />
                    <span className="text-[18px] font-bold text-[#404041]">
                      {isEn
                        ? 'No internship reviews found'
                        : 'ไม่พบรีวิวฝึกงานที่ค้นหา'}
                    </span>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-3 px-4 py-1.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white text-[14px] font-bold border-none cursor-pointer transition-colors"
                      >
                        {isEn ? 'Clear filters' : 'ล้างตัวกรอง'}
                      </button>
                    )}
                  </div>
                )}

                {totalPages > 1 && (
                  <div className="mt-6 flex justify-center w-full">
                    <Pagination
                      currentPage={safePage}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                      className="w-full mt-0"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN — mobile full-screen popup sheet / desktop sticky side pane */}
            <AnimatePresence initial={false}>
              {selectedReview && (
                <motion.div
                  key="review-detail-panel"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 24 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => {
                    if (e.target === e.currentTarget && window.innerWidth < 1024) {
                      handleCloseDetail();
                    }
                  }}
                  className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] flex flex-col p-2.5 pt-3 sm:p-4 lg:sticky lg:inset-auto lg:top-[96px] lg:z-auto lg:bg-transparent lg:backdrop-blur-none lg:block lg:p-0 lg:flex-1 lg:min-w-0 lg:w-auto lg:pl-[24px] lg:h-[calc(100vh-116px)]"
                >
                  <motion.div
                    key={selectedReview.id}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    onClick={(e) => e.stopPropagation()}
                    className="h-full w-full shadow-2xl lg:shadow-none rounded-xl overflow-hidden"
                  >
                    <InternshipReviewDetailPanel
                      review={selectedReview}
                      title={resolveField(selectedReview, selectedReview.positionKey)}
                      company={resolveField(selectedReview, selectedReview.companyKey)}
                      isEn={isEn}
                      isBookmarked={bookmarkedIds.has(selectedReview.id)}
                      isHelpful={helpfulIds.has(selectedReview.id)}
                      onToggleBookmark={toggleBookmark}
                      onToggleHelpful={toggleHelpful}
                      onBack={handleCloseDetail}
                      scrollableBody
                    />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
      <WriteReviewModal
        isOpen={isWriteModalOpen}
        isEn={isEn}
        onClose={() => setIsWriteModalOpen(false)}
      />
      <Footer />
    </>
  );
}
