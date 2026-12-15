import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { SectionHeading, Pagination, Button } from '@artsgoz/design-system';
import { ArticleCard, ArticleCardSkeleton } from './ArticleCard.js';
import { usePaginatedArticles } from '../hooks/usePublicArticles.js';
import { PATHS } from '../../../routes/paths.js';

const ITEMS_PER_PAGE = 2;

export function ArticlesSection() {
  const { t } = useTranslation('articles');
  const [currentPage, setCurrentPage] = useState(1);

  const { articles, pagination, loading, error } = usePaginatedArticles({
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    sort: 'newest',
  });

  const totalPages = pagination.totalPages;

  return (
    <section className="w-full flex flex-col gap-8 lg:gap-10 relative select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 w-full">
        <SectionHeading
          title={t('section_title')}
          description={t('section_desc')}
        />
        <Link to={PATHS.ARTICLES} className="shrink-0">
          <Button variant="outline">{t('view_all')}</Button>
        </Link>
      </div>

      {error && (
        <p role="alert" className="text-[#D52048] font-serif text-[15px]">
          {error}
        </p>
      )}

      {!loading && !error && articles.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center w-full">
          <p className="text-[#404041] font-serif font-bold text-[18px]">
            ไม่พบบทความ
          </p>
        </div>
      )}

      {/* Mobile & Tablet (< xl / < 1244px): Horizontal Scroll Row */}
      <div
        className="
        xl:hidden
        flex flex-row gap-4 sm:gap-6
        overflow-x-auto snap-x snap-mandatory
        pb-3 w-full
        [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]
      "
      >
        {loading
          ? Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => (
              <div
                key={`sk-mob-${idx}`}
                className="w-[300px] sm:w-[380px] shrink-0 snap-start"
              >
                <ArticleCardSkeleton />
              </div>
            ))
          : articles.map((article) => (
              <div
                key={article.id}
                className="w-[300px] sm:w-[380px] shrink-0 snap-start"
              >
                <ArticleCard
                  id={article.id}
                  slug={article.slug}
                  title={article.title}
                  author={article.author}
                  date={article.date}
                  year={article.year}
                  excerpt={article.excerpt}
                  category={article.category}
                  imageUrl={article.imageUrl}
                />
              </div>
            ))}
      </div>

      {/* Desktop (>= xl / >= 1244px): 2-Card Row Layout with server-side pagination */}
      <div className="hidden xl:flex flex-row items-center justify-center gap-8 w-full max-w-[1120px] mx-auto">
        {loading
          ? Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => (
              <ArticleCardSkeleton key={`sk-desk-${idx}`} />
            ))
          : articles.map((article) => (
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
              />
            ))}
      </div>

      {/* Pagination for Desktop */}
      {totalPages > 1 && (
        <div className="hidden xl:flex relative items-center justify-center w-full pt-2">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </section>
  );
}
