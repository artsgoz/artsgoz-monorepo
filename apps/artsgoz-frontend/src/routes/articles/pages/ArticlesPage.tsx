import { useState, useRef } from 'react';
import { useSearchParams, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { SearchInput, Pagination } from '@artsgoz/design-system';
import { Search, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArticleCard,
  ArticleCardSkeleton,
  CategoryFilterBar,
  AKSORNSARA_CATEGORIES,
  usePaginatedArticles,
} from '../../../features/articles/index.js';
import { Footer } from '../../../components/Footer/index.js';
import { useClickOutside } from '../../../components/Navbar/useClickOutside.js';
import { SavedItemsView } from '../components/SavedItemsView.js';

const ITEMS_PER_PAGE = 8;

export default function ArticlesPage() {
  const { t } = useTranslation('articles');
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const CATEGORIES = AKSORNSARA_CATEGORIES;

  // Sync state from URL parameters
  const searchQuery = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || 'all';
  const currentPage = Number(searchParams.get('page')) || 1;
  const isSavedTab =
    searchParams.get('tab') === 'saved' || location.pathname === '/saved';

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
      { replace: true },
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
      { replace: true },
    );
  };

  const handlePageChange = (page: number) => {
    setSearchParams(
      (prev) => {
        prev.set('page', String(page));
        return prev;
      },
      { replace: true },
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
      { replace: true },
    );
  };

  // Server-side paginated, cached & debounced articles query (8 per page)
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

  // ── Saved Items View (Articles + Internships + Reviews per Figma 4661:11281 & 4661:11347) ──
  if (isSavedTab) {
    return (
      <SavedItemsView
        bookmarkedArticleIds={bookmarkedIds}
        onUnbookmarkArticle={handleUnbookmark}
      />
    );
  }

  // ── Standard Articles Page View ──
  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 w-full py-8 md:py-14 flex flex-col gap-8">
        {/* Page Title */}
        <div className="flex flex-col gap-2">
          <h1 className="text-[28px] sm:text-[34px] md:text-[36px] font-bold text-black font-serif leading-tight">
            {t('section_title', {
              defaultValue: 'บทความสาราณียกร (Aksornsara Archive)',
            })}
          </h1>
        </div>

        {/* Search + Filter Button + Category Filter */}
        <div className="flex flex-col gap-5 w-full">
          <div className="flex items-center gap-3 w-full">
            <div className="flex-1">
              <SearchInput
                size="lg"
                placeholder={t('search_placeholder', {
                  defaultValue: 'ค้นหาบทความ, ชื่อผู้เขียน, หรือเนื้อหา...',
                })}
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
                aria-label={t('filter_and_sort', {
                  defaultValue: 'ตัวเลือกการกรองและจัดเรียง',
                })}
                title={t('filter_and_sort', {
                  defaultValue: 'ตัวเลือกการกรองและจัดเรียง',
                })}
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
                      boxShadow:
                        '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                    }}
                  >
                    <h4 className="font-bold text-[16px] sm:text-[17px] text-[#404041] border-b border-gray-100 pb-2">
                      {t('filter_and_sort', {
                        defaultValue: 'ตัวเลือกการกรองและจัดเรียง',
                      })}
                    </h4>

                    {/* Date Posted Sort */}
                    <div className="flex flex-col gap-2">
                      <span className="text-[13px] font-bold text-gray-400">
                        {t('date_posted', { defaultValue: 'วันที่โพสต์' })}
                      </span>
                      <div className="flex flex-col gap-1.5">
                        <label className="flex items-center gap-2.5 cursor-pointer group text-gray-700 transition-colors p-1.5 rounded-lg hover:bg-[#F5F5F6]">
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
                            {t('sort_newest', {
                              defaultValue: 'เรียงจากใหม่ที่สุด',
                            })}
                          </span>
                        </label>
                        <label className="flex items-center gap-2.5 cursor-pointer group text-gray-700 transition-colors p-1.5 rounded-lg hover:bg-[#F5F5F6]">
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
                            {t('sort_oldest', {
                              defaultValue: 'เรียงจากเก่าที่สุด',
                            })}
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
              className="mt-5 px-6 py-2.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-serif font-bold border-none cursor-pointer transition-colors shadow-xs"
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
                      ? prev.includes(id)
                        ? prev
                        : [...prev, id]
                      : prev.filter((bid) => bid !== id);
                    try {
                      localStorage.setItem(
                        'bookmarked_articles',
                        JSON.stringify(updated),
                      );
                    } catch {
                      // ignore storage errors
                    }
                    return updated;
                  });
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center w-full">
            <Search
              size={48}
              className="text-[#D0D0D1] mb-4"
              strokeWidth={1.75}
            />
            <h3 className="text-[20px] font-bold text-[#404041] font-serif mb-2">
              {searchQuery.trim() || selectedCategory !== 'all'
                ? t('no_results_title', { defaultValue: 'ไม่พบบทความ' })
                : t('no_articles_title', { defaultValue: 'ไม่พบบทความ' })}
            </h3>
            <p className="text-[#6D6D6D] max-w-md text-[15px] font-serif leading-relaxed break-words">
              {searchQuery.trim()
                ? t('no_results_query_desc', {
                    query: searchQuery.trim(),
                    defaultValue: `ไม่พบบทความที่ตรงกับ "${searchQuery.trim()}" ลองใช้คำค้นหาอื่นหรือดูบทความทั้งหมด`,
                  })
                : selectedCategory !== 'all'
                  ? t('no_results_desc', {
                      defaultValue:
                        'ลองเปลี่ยนคำค้นหา หรือเลือกดูบทความจากปีอื่น',
                    })
                  : t('no_articles_desc', {
                      defaultValue: 'ยังไม่มีบทความที่เผยแพร่ในขณะนี้',
                    })}
            </p>
            {(searchQuery.trim() || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-serif font-bold border-none cursor-pointer transition-colors shadow-xs"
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
