import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Bookmark, Check, Search, Star, X } from 'lucide-react';
import {
  Chip,
  Pagination,
  SearchFilterButton,
  SearchInput,
  SelectDropdown,
} from '@artsgoz/design-system';
import { Footer } from '../../../components/Footer/index.js';
import { useMobileDetailOverlay } from '../../../hooks/useMobileDetailOverlay.js';
import { PATHS } from '../../paths.js';
import {
  INTERNSHIP_CATEGORIES,
  INTERNSHIPS_PER_PAGE,
  MOCK_INTERNSHIP_REVIEWS,
  MOCK_OPEN_INTERNSHIPS,
  SORT_OPTIONS,
  type InternshipCardItem,
  type InternshipReviewItem,
} from '../internshipsData.js';

type InternshipMode = 'open' | 'review';
type SortOrder = 'newest' | 'oldest';

interface InternshipsViewProps {
  mode: InternshipMode;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={14}
          className={star <= rating ? 'text-[#F8C135]' : 'text-[#D0D0D1]'}
          fill={star <= rating ? '#F8C135' : 'none'}
        />
      ))}
    </div>
  );
}

export function InternshipsView({ mode }: InternshipsViewProps) {
  const { t, i18n } = useTranslation('internships');
  const navigate = useNavigate();
  const isEn = i18n.language?.startsWith('en');

  const storageKey =
    mode === 'open' ? 'bookmarked_internships_open' : 'bookmarked_internships_review';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [savedOnly, setSavedOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const filterPopoverRef = useRef<HTMLDivElement>(null);

  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => {
    if (typeof window === 'undefined') return new Set();
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
    } catch {
      return new Set();
    }
  });

  const handleCloseDetail = useCallback(() => {
    setSelectedId(null);
  }, []);

  useMobileDetailOverlay(selectedId !== null, handleCloseDetail);

  // Reset view state when switching between open & review routes
  useEffect(() => {
    setSelectedId(null);
    setCurrentPage(1);
    setIsFilterOpen(false);
    try {
      const raw = localStorage.getItem(storageKey);
      setBookmarkedIds(raw ? new Set(JSON.parse(raw) as string[]) : new Set());
    } catch {
      setBookmarkedIds(new Set());
    }
  }, [storageKey]);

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
        localStorage.setItem(storageKey, JSON.stringify(Array.from(next)));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const getCategoryLabel = (key: string) => {
    const found = INTERNSHIP_CATEGORIES.find((c) => c.key === key);
    if (!found) return key;
    return t(found.labelKey, {
      defaultValue: isEn ? found.defaultEn : found.defaultTh,
    });
  };

  const getSortLabel = (key: SortOrder) => {
    const found = SORT_OPTIONS.find((s) => s.key === key) ?? SORT_OPTIONS[0];
    return t(found.labelKey, {
      defaultValue: isEn ? found.defaultEn : found.defaultTh,
    });
  };

  const visibleCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return INTERNSHIP_CATEGORIES;
    return INTERNSHIP_CATEGORIES.filter((cat) =>
      getCategoryLabel(cat.key).toLowerCase().includes(q),
    );
  }, [categorySearch, t, isEn]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    if (mode === 'open') {
      let list = MOCK_OPEN_INTERNSHIPS.filter((item) => {
        const matchesSearch =
          !q ||
          t(item.positionKey).toLowerCase().includes(q) ||
          t(item.companyKey).toLowerCase().includes(q) ||
          t(item.detailKey).toLowerCase().includes(q) ||
          getCategoryLabel(item.categoryKey).toLowerCase().includes(q);
        const matchesCategory =
          selectedCategory === 'all' || item.categoryKey === selectedCategory;
        const matchesSaved = !savedOnly || bookmarkedIds.has(item.id);
        return matchesSearch && matchesCategory && matchesSaved;
      });
      if (sortOrder === 'oldest') list = [...list].reverse();
      return list;
    }

    let list = MOCK_INTERNSHIP_REVIEWS.filter((item) => {
      const matchesSearch =
        !q ||
        t(item.positionKey).toLowerCase().includes(q) ||
        t(item.companyKey).toLowerCase().includes(q) ||
        t(item.excerptKey).toLowerCase().includes(q) ||
        getCategoryLabel(item.categoryKey).toLowerCase().includes(q);
      const matchesCategory =
        selectedCategory === 'all' || item.categoryKey === selectedCategory;
      const matchesSaved = !savedOnly || bookmarkedIds.has(item.id);
      return matchesSearch && matchesCategory && matchesSaved;
    });
    if (sortOrder === 'oldest') list = [...list].reverse();
    return list;
  }, [mode, searchQuery, selectedCategory, sortOrder, savedOnly, bookmarkedIds, t, isEn]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / INTERNSHIPS_PER_PAGE));

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * INTERNSHIPS_PER_PAGE;
    return filteredItems.slice(start, start + INTERNSHIPS_PER_PAGE);
  }, [filteredItems, currentPage]);

  const selectedOpenItem: InternshipCardItem | null = useMemo(() => {
    if (mode !== 'open' || !selectedId) return null;
    return MOCK_OPEN_INTERNSHIPS.find((i) => i.id === selectedId) ?? null;
  }, [mode, selectedId]);

  const selectedReviewItem: InternshipReviewItem | null = useMemo(() => {
    if (mode !== 'review' || !selectedId) return null;
    return MOCK_INTERNSHIP_REVIEWS.find((i) => i.id === selectedId) ?? null;
  }, [mode, selectedId]);

  const isDetailOpen = selectedOpenItem !== null || selectedReviewItem !== null;

  const hasActiveFilters =
    selectedCategory !== 'all' || savedOnly || sortOrder !== 'newest';

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSavedOnly(false);
    setSortOrder('newest');
    setCategorySearch('');
    setCurrentPage(1);
  };

  const handleSelectCard = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pageTitle =
    mode === 'open'
      ? t('open.title', {
          defaultValue: isEn ? 'Find Internships for Students' : 'หาที่ฝึกงานสำหรับนิสิต',
        }).replace(/\n/g, ' ')
      : t('reviews.title', {
          defaultValue: isEn ? 'Internship Reviews' : 'รีวิวฝึกงาน',
        });

  const searchPlaceholder =
    mode === 'open'
      ? t('open.search_placeholder', {
          defaultValue: isEn ? 'Search positions, companies, categories...' : 'ค้นหาตำแหน่งงาน, บริษัท, หมวดหมู่...',
        })
      : t('reviews.search_placeholder', {
          defaultValue: isEn ? 'Search reviews, companies, categories...' : 'ค้นหารีวิว, บริษัท, หมวดหมู่...',
        });

  const countUnit =
    mode === 'open'
      ? isEn
        ? 'positions'
        : 'ตำแหน่ง'
      : isEn
        ? 'reviews'
        : 'รีวิว';

  return (
    <>
      <div className="w-full bg-white min-h-screen overflow-x-clip font-[ChulaCharasNew]">
        <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8">
          {/* Header Row — consistent with /professors and /documents */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-6 sm:mt-[74px] mb-[22px]">
            <div className="flex flex-col gap-3 min-w-0">
              <div className="flex items-baseline gap-3 flex-wrap">
                <h1 className="font-[ChulaCharasNew] text-[#000000] font-bold text-[32px] leading-normal py-0.5 m-0">
                  {pageTitle}
                </h1>
                <span className="font-[ChulaCharasNew] text-[15px] text-[#6D6D6D]">
                  {filteredItems.length.toLocaleString()} {countUnit}
                </span>
              </div>

              {/* Mode Switcher Tabs (Open Internships vs Reviews) */}
              <div className="flex items-center gap-2 flex-wrap">
                <Chip
                  size="medium"
                  selected={mode === 'open'}
                  onClick={() => navigate(PATHS.INTERNSHIPS_OPEN)}
                >
                  {t('tabs.open', {
                    defaultValue: isEn ? 'Open Internships' : 'ที่ฝึกงานที่เปิดรับอยู่',
                  })}
                </Chip>
                <Chip
                  size="medium"
                  selected={mode === 'review'}
                  onClick={() => navigate(PATHS.INTERNSHIPS_REVIEW)}
                >
                  {t('tabs.review', {
                    defaultValue: isEn ? 'Internship Reviews' : 'รีวิวฝึกงาน',
                  })}
                </Chip>
              </div>
            </div>
          </div>

          <div className="flex items-start flex-col lg:flex-row">
            {/* LEFT COLUMN — pure CSS width transition only (no FLIP vertical stretch) */}
            <div
              className={`flex flex-col min-w-0 shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isDetailOpen ? 'w-full lg:w-[440px]' : 'w-full'
              }`}
            >
              {/* Unified Search Bar + Filter Popover Button */}
              <div ref={filterPopoverRef} className="flex items-center relative gap-[9px] w-full">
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
                    placeholder={searchPlaceholder}
                  />
                </div>

                <div className="relative shrink-0">
                  <SearchFilterButton
                    onClick={() => setIsFilterOpen((prev) => !prev)}
                    isOpen={isFilterOpen}
                    aria-expanded={isFilterOpen}
                    aria-label={t('filter_popover_title', {
                      defaultValue: isEn ? 'Filter & Sort' : 'ตัวกรองและเรียงลำดับ',
                    })}
                  />

                  {isFilterOpen && (
                    <div className="absolute right-0 top-[calc(100%+8px)] w-[300px] sm:w-[340px] p-5 bg-white border border-[#DFDFE0] rounded-[16px] shadow-xl z-50 flex flex-col gap-4 font-[ChulaCharasNew]">
                      <div className="flex items-center justify-between gap-3 border-b border-[#ECECEC] pb-2.5">
                        <span className="font-bold text-[16px] text-[#1A1C1C]">
                          {t('filter_popover_title', {
                            defaultValue: isEn ? 'Filter & Sort' : 'ตัวกรองและเรียงลำดับ',
                          })}
                        </span>
                        {hasActiveFilters && (
                          <button
                            type="button"
                            onClick={handleResetFilters}
                            className="text-[13px] font-bold text-[#DE5D8F] hover:underline bg-transparent border-none cursor-pointer p-0 shrink-0"
                          >
                            {t('reset_filters', {
                              defaultValue: isEn ? 'Reset filters' : 'ล้างตัวกรอง',
                            })}
                          </button>
                        )}
                      </div>

                      {/* 1. Category with quick search */}
                      <div className="flex flex-col gap-2">
                        <span className="text-[13px] font-bold text-[#6D6D6D]">
                          {t('category_label', {
                            defaultValue: isEn ? 'Category' : 'หมวดหมู่',
                          })}
                        </span>
                        <div className="flex items-center gap-2 px-3 h-[34px] rounded-[8px] border border-[#DFDFE0] bg-[#FAFAFA] focus-within:border-[#DE5D8F] focus-within:bg-white transition-colors">
                          <Search size={14} className="text-[#99999A] shrink-0" />
                          <input
                            type="text"
                            value={categorySearch}
                            onChange={(e) => setCategorySearch(e.target.value)}
                            placeholder={t('search_category_placeholder', {
                              defaultValue: isEn ? 'Search category...' : 'ค้นหาหมวดหมู่...',
                            })}
                            className="w-full bg-transparent outline-none border-none text-[13.5px] text-[#404041] placeholder:text-[#99999A] font-[ChulaCharasNew]"
                          />
                        </div>
                        <div className="flex flex-col gap-0.5 max-h-[200px] overflow-y-auto pr-1">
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
                                className={`w-full text-left px-3 py-1.5 rounded-[8px] text-[13.5px] font-[ChulaCharasNew] flex items-center justify-between gap-2 border-none cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-[#FCEFF4] text-[#DE5D8F] font-bold'
                                    : 'bg-transparent text-[#404041] hover:bg-[#F7F8F9]'
                                }`}
                              >
                                <span className="truncate">{getCategoryLabel(cat.key)}</span>
                                {isSelected && (
                                  <Check size={14} className="shrink-0 text-[#DE5D8F]" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 2. Saved Only toggle */}
                      <div className="flex flex-col gap-2 pt-2 border-t border-[#ECECEC]">
                        <span className="text-[13px] font-bold text-[#6D6D6D]">
                          {t('saved_only', {
                            defaultValue: isEn ? 'Saved' : 'ที่บันทึกไว้',
                          })}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          <Chip
                            size="medium"
                            selected={savedOnly}
                            onClick={() => {
                              setSavedOnly((prev) => !prev);
                              setCurrentPage(1);
                            }}
                          >
                            {t('saved_only', {
                              defaultValue: isEn ? 'Saved only' : 'เฉพาะที่บันทึกไว้',
                            })}
                          </Chip>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Utility Bar: Active Pink Filter Tags (left) + Unified Sort SelectDropdown (right) */}
              <div className="flex items-center justify-between gap-3 mt-4 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  {selectedCategory !== 'all' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('all');
                        setCurrentPage(1);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold font-[ChulaCharasNew] border-none cursor-pointer transition-colors shrink-0"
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
                      className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold font-[ChulaCharasNew] border-none cursor-pointer transition-colors shrink-0"
                    >
                      <span>
                        {t('saved_only', {
                          defaultValue: isEn ? 'Saved' : 'ที่บันทึกไว้',
                        })}
                      </span>
                      <X size={14} strokeWidth={2.5} />
                    </button>
                  )}

                  {(selectedCategory !== 'all' || savedOnly) && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-[13px] font-[ChulaCharasNew] font-bold text-[#6D6D6D] hover:text-[#DE5D8F] underline cursor-pointer border-none bg-transparent ml-1"
                    >
                      {t('reset_filters', {
                        defaultValue: isEn ? 'Reset filters' : 'ล้างตัวกรอง',
                      })}
                    </button>
                  )}
                </div>

                {/* Sort Dropdown matching Credit Tracking */}
                <div className="flex items-center gap-2.5 ml-auto">
                  <span className="text-[14px] font-bold text-[#404041] whitespace-nowrap">
                    {t('sort.label', { defaultValue: isEn ? 'Sort by' : 'เรียงตาม' })}
                  </span>
                  <SelectDropdown
                    value={sortOrder}
                    ariaLabel={t('sort.label', { defaultValue: isEn ? 'Sort by' : 'เรียงตาม' })}
                    width={168}
                    options={SORT_OPTIONS.map((opt) => ({
                      value: opt.key,
                      label: getSortLabel(opt.key),
                    }))}
                    onChange={(val) => {
                      setSortOrder(val as SortOrder);
                      setCurrentPage(1);
                    }}
                  />
                </div>
              </div>

              {/* Card List */}
              <div
                className={`flex flex-col mt-4 gap-3 min-w-0 ${
                  isDetailOpen ? 'w-full' : 'mx-auto w-full max-w-[908px]'
                }`}
              >
                {paginatedItems.length > 0 ? (
                  paginatedItems.map((item) => {
                    const isSelected = selectedId === item.id;
                    const isBookmarked = bookmarkedIds.has(item.id);
                    const isReview = mode === 'review';
                    const reviewItem = isReview ? (item as InternshipReviewItem) : null;
                    const openItem = !isReview ? (item as InternshipCardItem) : null;

                    const title = t(item.positionKey);
                    const company = t(item.companyKey);
                    const bodyText = openItem
                      ? t(openItem.detailKey)
                      : reviewItem
                        ? t(reviewItem.excerptKey)
                        : '';
                    const categoryLabel = getCategoryLabel(item.categoryKey);

                    return (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleSelectCard(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectCard(item.id);
                          }
                        }}
                        className={`w-full rounded-[12px] p-4 sm:p-5 flex items-start justify-between gap-4 cursor-pointer transition-colors duration-200 group outline-none border border-[#ECECEC] shadow-[0_2px_8px_rgba(0,0,0,0.06)] min-w-0 ${
                          isSelected ? 'bg-[#EBEBEC]' : 'bg-white hover:bg-[#F5F5F6]'
                        }`}
                      >
                        {/* Text Info Column */}
                        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                          {/* Top Row: Title + Category Tag + Bookmark */}
                          <div className="flex items-start justify-between gap-2 min-w-0">
                            <div className="min-w-0 flex-1">
                              <h3 className="font-[ChulaCharasNew] text-[18px] font-bold leading-normal py-0.5 truncate m-0 text-[#000000]">
                                {title}
                              </h3>
                              <p className="font-[ChulaCharasNew] text-[15px] font-bold text-[#404041] leading-normal truncate m-0">
                                {company}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 pt-0.5">
                              <span className="px-3 py-0.5 rounded-full bg-[#FCEFF4] text-[#CA5582] text-[13px] font-bold whitespace-nowrap leading-normal">
                                {categoryLabel}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => toggleBookmark(item.id, e)}
                                className="w-8 h-8 rounded-[8px] flex items-center justify-center transition-colors cursor-pointer border-none shrink-0"
                                style={{
                                  backgroundColor: isBookmarked ? '#E992B4' : '#F7F8F9',
                                  color: isBookmarked ? '#FFFFFF' : '#E992B4',
                                }}
                                aria-label={
                                  isBookmarked
                                    ? t('detail.bookmark_saved', {
                                        defaultValue: isEn ? 'Saved' : 'บันทึกไว้แล้ว',
                                      })
                                    : t('detail.bookmark_save', {
                                        defaultValue: isEn ? 'Save' : 'บันทึกไว้ดูภายหลัง',
                                      })
                                }
                              >
                                <Bookmark
                                  size={15}
                                  fill={isBookmarked ? 'currentColor' : 'none'}
                                />
                              </button>
                            </div>
                          </div>

                          {/* Review Rating Row (review mode only) */}
                          {reviewItem && (
                            <div className="flex items-center gap-3 flex-wrap pt-0.5">
                              <StarRating rating={reviewItem.rating} />
                              <span className="text-[13px] text-[#8B8B8C]">
                                {t(reviewItem.authorKey)} · {t(reviewItem.dateKey)}
                              </span>
                            </div>
                          )}

                          {/* Description / Excerpt */}
                          <p className="font-[ChulaCharasNew] text-[14px] text-[#6D6D6D] leading-relaxed line-clamp-2 m-0 mt-0.5">
                            {bodyText}
                          </p>
                        </div>

                        {/* Right Thumbnail (matches rough ref card image; hides on desktop split mode so card stays uncluttered) */}
                        <div
                          className={`shrink-0 rounded-[10px] overflow-hidden border border-[#ECECEC] bg-[#F7F8F9] ${
                            isDetailOpen
                              ? 'hidden sm:block lg:hidden w-[88px] h-[88px]'
                              : 'w-[80px] h-[80px] sm:w-[112px] sm:h-[112px]'
                          }`}
                        >
                          <img
                            src={item.thumbnail}
                            alt={title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center font-[ChulaCharasNew] text-[#6D6D6D] w-full">
                    <Search size={48} className="text-[#D0D0D1] mb-3" />
                    <span className="text-[20px] font-bold">
                      {t('no_results', {
                        defaultValue: isEn ? 'No results found' : 'ไม่พบผลลัพธ์ที่ค้นหา',
                      })}
                    </span>
                  </div>
                )}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex justify-center w-full">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                    className="w-full mt-0"
                  />
                </div>
              )}
            </div>

            {/* RIGHT COLUMN — mobile full-screen popup sheet / desktop sticky side pane */}
            <AnimatePresence initial={false}>
              {(selectedOpenItem || selectedReviewItem) && (
                <motion.div
                  key="internship-detail-panel"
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
                  {(() => {
                    const activeItem = (selectedOpenItem ?? selectedReviewItem)!;
                    const isBookmarked = bookmarkedIds.has(activeItem.id);
                    const title = t(activeItem.positionKey);
                    const company = t(activeItem.companyKey);
                    const categoryLabel = getCategoryLabel(activeItem.categoryKey);

                    return (
                      <motion.div
                        key={activeItem.id}
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white border border-[#D0D0D1] rounded-xl flex flex-col overflow-hidden w-full h-full min-w-0 shadow-2xl lg:shadow-none"
                      >
                        {/* Top Bar (pinned) */}
                        <div className="flex items-center justify-between border-b border-[#ECECEC] px-4 sm:px-8 py-3.5 shrink-0">
                          <button
                            type="button"
                            onClick={handleCloseDetail}
                            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-[#F5F5F6] border-none bg-transparent cursor-pointer transition-colors"
                            aria-label="Back"
                          >
                            <svg
                              width="11"
                              height="20"
                              viewBox="0 0 12 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M10 20L2 12L10 4"
                                stroke="#DE5D8F"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => toggleBookmark(activeItem.id, e)}
                            className={`inline-flex items-center gap-2 h-[36px] px-4 rounded-full text-[14px] font-bold font-[ChulaCharasNew] border-none cursor-pointer transition-colors ${
                              isBookmarked
                                ? 'bg-[#E992B4] text-white hover:bg-[#DE5D8F]'
                                : 'bg-[#FCEFF4] text-[#CA5582] hover:bg-[#F5CDDC]'
                            }`}
                          >
                            <Bookmark
                              size={15}
                              fill={isBookmarked ? 'currentColor' : 'none'}
                            />
                            <span>
                              {isBookmarked
                                ? t('detail.bookmark_saved', {
                                    defaultValue: isEn ? 'Saved' : 'บันทึกไว้แล้ว',
                                  })
                                : t('detail.bookmark_save', {
                                    defaultValue: isEn ? 'Save for later' : 'บันทึกไว้ดูภายหลัง',
                                  })}
                            </span>
                          </button>
                        </div>

                        {/* Scrollable body (cover photo + details) */}
                        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col">
                          {/* Cover Photo */}
                          <div className="w-full h-[200px] sm:h-[240px] bg-[#F7F8F9] overflow-hidden shrink-0">
                            <img
                              src={activeItem.thumbnail}
                              alt={title}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          {/* Detail Body (all flush-left) */}
                          <div className="flex flex-col px-6 sm:px-8 py-6 gap-5 text-left">
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-3.5 py-1 rounded-full bg-[#FCEFF4] text-[#CA5582] text-[13px] font-bold">
                                {categoryLabel}
                              </span>
                              {selectedReviewItem && (
                                <StarRating rating={selectedReviewItem.rating} />
                              )}
                            </div>
                            <h2 className="font-[ChulaCharasNew] text-[#DE5D8F] font-bold text-[24px] sm:text-[28px] leading-normal m-0">
                              {title}
                            </h2>
                            <p className="font-[ChulaCharasNew] text-[#404041] font-bold text-[18px] leading-normal m-0">
                              {company}
                            </p>
                          </div>

                          <div className="flex flex-col gap-4 pt-4 border-t border-[#ECECEC]">
                            {selectedOpenItem && (
                              <div className="flex flex-col gap-1.5">
                                <span className="text-[16px] font-bold text-[#DE5D8F]">
                                  {t('detail.description_label', {
                                    defaultValue: isEn ? 'Job Description' : 'รายละเอียดงาน',
                                  })}
                                </span>
                                <p className="text-[16px] text-[#000000] leading-relaxed m-0">
                                  {t(selectedOpenItem.detailKey)}
                                </p>
                              </div>
                            )}

                            {selectedReviewItem && (
                              <>
                                <div className="flex flex-col gap-1.5">
                                  <span className="text-[16px] font-bold text-[#DE5D8F]">
                                    {t('detail.review_label', {
                                      defaultValue: isEn
                                        ? 'Internship Review'
                                        : 'รีวิวประสบการณ์ฝึกงาน',
                                    })}
                                  </span>
                                  <p className="text-[16px] text-[#000000] leading-relaxed m-0">
                                    {t(selectedReviewItem.excerptKey)}
                                  </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#ECECEC]">
                                  <div className="flex flex-col gap-0.5">
                                    <span className="text-[14px] font-bold text-[#DE5D8F]">
                                      {t('detail.reviewer_label', {
                                        defaultValue: isEn ? 'Reviewer' : 'ผู้รีวิว',
                                      })}
                                    </span>
                                    <span className="text-[15px] text-[#000000]">
                                      {t(selectedReviewItem.authorKey)}
                                    </span>
                                  </div>
                                  <div className="flex flex-col gap-0.5">
                                    <span className="text-[14px] font-bold text-[#DE5D8F]">
                                      {t('detail.date_label', {
                                        defaultValue: isEn ? 'Period' : 'ช่วงเวลา',
                                      })}
                                    </span>
                                    <span className="text-[15px] text-[#000000]">
                                      {t(selectedReviewItem.dateKey)}
                                    </span>
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                        </div>
                      </motion.div>
                    );
                  })()}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div style={{ height: '74px' }} />
        </div>
      </div>
      <Footer />
    </>
  );
}
