import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { Pagination } from '@artsgoz/design-system';
import { Footer } from '../../../components/Footer/index.js';
import { internshipApi } from '../../../api/index.js';
import { useMobileDetailOverlay } from '../../../hooks/useMobileDetailOverlay.js';
import {
  FilterBar,
  INTERNSHIP_POSITIONS,
  InternshipCard,
  InternshipDetailPanel,
  POSITIONS_PER_PAGE,
  getCategoryLabel,
  getCompanyById,
  mapBackendInternshipToPosition,
  useBookmarkedInternships,
  type CompanyProfile,
  type InternshipFilterState,
  type InternshipPosition,
} from '../../../features/internships/index.js';

const DEFAULT_FILTERS: InternshipFilterState = {
  searchQuery: '',
  category: 'all',
  workMode: 'all',
  allowance: 'all',
  intakePeriod: 'all',
  savedOnly: false,
  sortBy: 'newest',
  companyId: null,
};

export default function InternshipListingPage() {
  const { i18n } = useTranslation('internships');
  const isEn = i18n.language?.startsWith('en');
  const [searchParams, setSearchParams] = useSearchParams();

  const [livePositions, setLivePositions] = useState<InternshipPosition[] | null>(
    null,
  );
  const [liveCompanies, setLiveCompanies] = useState<
    Record<string, CompanyProfile>
  >({});
  const [filters, setFilters] = useState<InternshipFilterState>({
    ...DEFAULT_FILTERS,
    searchQuery: searchParams.get('q') ?? '',
    companyId: searchParams.get('company'),
  });
  const [selectedPosition, setSelectedPosition] =
    useState<InternshipPosition | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const handleCloseDetail = useCallback(() => {
    setSelectedPosition(null);
  }, []);

  useMobileDetailOverlay(selectedPosition !== null, handleCloseDetail);

  const { bookmarkedIds, toggleBookmark, isBookmarked } =
    useBookmarkedInternships();

  // Load live open internships from Go backend (fallback to static mock if unreachable)
  useEffect(() => {
    let active = true;
    void internshipApi
      .getInternships({ limit: 100 })
      .then((res) => {
        if (!active || !Array.isArray(res.data) || res.data.length === 0) return;
        const positions: InternshipPosition[] = [];
        const companies: Record<string, CompanyProfile> = {};
        for (const item of res.data) {
          const mapped = mapBackendInternshipToPosition(item);
          positions.push(mapped.position);
          companies[mapped.company.id] = mapped.company;
        }
        setLivePositions(positions);
        setLiveCompanies(companies);
      })
      .catch(() => {
        // Fallback smoothly to INTERNSHIP_POSITIONS when offline
      });
    return () => {
      active = false;
    };
  }, []);

  const resolveCompany = useCallback(
    (companyId: string): CompanyProfile | undefined =>
      liveCompanies[companyId] ?? getCompanyById(companyId),
    [liveCompanies],
  );

  const sourcePositions = livePositions ?? INTERNSHIP_POSITIONS;

  const handleFilterChange = (patch: Partial<InternshipFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setCurrentPage(1);
    if ('companyId' in patch && !patch.companyId) {
      const next = new URLSearchParams(searchParams);
      next.delete('company');
      setSearchParams(next, { replace: true });
    }
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
    const next = new URLSearchParams(searchParams);
    next.delete('company');
    next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const handleSelectPosition = (position: InternshipPosition) => {
    setSelectedPosition((prev) => (prev?.id === position.id ? null : position));
  };

  const handleViewCompanyJobs = (companyId: string) => {
    setFilters((prev) => ({ ...prev, companyId }));
    setCurrentPage(1);
    const next = new URLSearchParams(searchParams);
    next.set('company', companyId);
    setSearchParams(next, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredPositions = useMemo(() => {
    const q = filters.searchQuery.trim().toLowerCase();

    const matched = sourcePositions.filter((pos) => {
      const company = resolveCompany(pos.companyId);

      const matchesSearch =
        !q ||
        pos.titleTh.toLowerCase().includes(q) ||
        pos.titleEn.toLowerCase().includes(q) ||
        (pos.cardTitleTh?.toLowerCase().includes(q) ?? false) ||
        (pos.cardTitleEn?.toLowerCase().includes(q) ?? false) ||
        pos.summaryTh.toLowerCase().includes(q) ||
        pos.summaryEn.toLowerCase().includes(q) ||
        pos.skills.some((s) => s.toLowerCase().includes(q)) ||
        getCategoryLabel(pos.category, false).toLowerCase().includes(q) ||
        getCategoryLabel(pos.category, true).toLowerCase().includes(q) ||
        (company &&
          (company.nameTh.toLowerCase().includes(q) ||
            company.nameEn.toLowerCase().includes(q)));

      const matchesCategory =
        filters.category === 'all' || pos.category === filters.category;
      const matchesWorkMode =
        filters.workMode === 'all' || pos.workMode === filters.workMode;
      const matchesAllowance =
        filters.allowance === 'all' ||
        (filters.allowance === 'paid' && pos.allowanceType === 'paid') ||
        (filters.allowance === 'unpaid' && pos.allowanceType === 'unpaid');
      const matchesIntake =
        filters.intakePeriod === 'all' ||
        pos.intakePeriod === filters.intakePeriod;
      const matchesSaved = !filters.savedOnly || bookmarkedIds.has(pos.id);
      const matchesCompany =
        !filters.companyId || pos.companyId === filters.companyId;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesWorkMode &&
        matchesAllowance &&
        matchesIntake &&
        matchesSaved &&
        matchesCompany
      );
    });

    const sorted = [...matched];
    if (filters.sortBy === 'newest') {
      sorted.sort((a, b) => b.postedAt.localeCompare(a.postedAt));
    } else if (filters.sortBy === 'oldest') {
      sorted.sort((a, b) => a.postedAt.localeCompare(b.postedAt));
    } else if (filters.sortBy === 'deadline') {
      sorted.sort((a, b) => {
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.localeCompare(b.deadline);
      });
    }

    return sorted;
  }, [sourcePositions, resolveCompany, filters, bookmarkedIds]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPositions.length / POSITIONS_PER_PAGE),
  );

  const paginatedPositions = useMemo(() => {
    const start = (currentPage - 1) * POSITIONS_PER_PAGE;
    return filteredPositions.slice(start, start + POSITIONS_PER_PAGE);
  }, [filteredPositions, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedPosition(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isDetailOpen = selectedPosition !== null;

  return (
    <>
      <main className="w-full bg-white min-h-screen overflow-x-clip font-[ChulaCharasNew]">
        <div
          className={`w-full max-w-[1280px] mx-auto px-4 sm:px-8 ${
            isDetailOpen ? 'pt-6 sm:pt-8' : ''
          }`}
        >
          {/* Header Row (shown full-width only when detail panel is closed) */}
          {!isDetailOpen && (
            <div className="flex items-baseline justify-between gap-4 mt-6 sm:mt-[74px] mb-[22px] flex-wrap">
              <h1 className="font-[ChulaCharasNew] text-[#000000] font-bold leading-normal py-0.5 text-[32px] m-0">
                {isEn ? 'Find Internships for Students' : 'หาที่ฝึกงานสำหรับนิสิต'}
              </h1>
              <span className="font-[ChulaCharasNew] text-[15px] text-[#6D6D6D]">
                {filteredPositions.length.toLocaleString()}{' '}
                {isEn ? 'positions' : 'ตำแหน่ง'}
              </span>
            </div>
          )}

          <div className="flex items-start flex-col lg:flex-row">
            {/* LEFT COLUMN — independent scroll pane on desktop when split-view is open */}
            <div
              className={`flex flex-col min-w-0 shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isDetailOpen
                  ? 'w-full lg:w-[440px] lg:sticky lg:top-[96px] lg:h-[calc(100vh-116px)]'
                  : 'w-full'
              }`}
            >
              {/* Pinned header + search bar inside left column during split-view */}
              <div className="shrink-0">
                {isDetailOpen && (
                  <div className="flex items-baseline justify-between gap-3 mb-4 flex-wrap">
                    <h1 className="font-[ChulaCharasNew] text-[#000000] font-bold leading-normal py-0.5 text-[32px] m-0">
                      {isEn
                        ? 'Find Internships for Students'
                        : 'หาที่ฝึกงานสำหรับนิสิต'}
                    </h1>
                    <span className="font-[ChulaCharasNew] text-[15px] text-[#6D6D6D]">
                      {filteredPositions.length.toLocaleString()}{' '}
                      {isEn ? 'positions' : 'ตำแหน่ง'}
                    </span>
                  </div>
                )}

                <FilterBar
                  filters={filters}
                  isEn={isEn}
                  onChange={handleFilterChange}
                  onReset={handleResetFilters}
                />
              </div>

              {/* Scrollable Cards List + Pagination */}
              <div
                className={`mt-[20px] min-w-0 ${
                  isDetailOpen
                    ? 'w-full lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-2 lg:pl-1 lg:-ml-1 lg:pb-4'
                    : 'mx-auto w-full max-w-[881px]'
                }`}
              >
                <div className="flex flex-col gap-3.5 min-w-0 py-0.5">
                  {paginatedPositions.length > 0 ? (
                    paginatedPositions.map((position) => (
                      <InternshipCard
                        key={position.id}
                        position={position}
                        company={resolveCompany(position.companyId)}
                        isEn={isEn}
                        isSelected={selectedPosition?.id === position.id}
                        isCompact={isDetailOpen}
                        isBookmarked={isBookmarked(position.id)}
                        onSelect={handleSelectPosition}
                        onToggleBookmark={toggleBookmark}
                      />
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center text-[#6D6D6D] w-full">
                      <Search
                        size={44}
                        className="text-[#D0D0D1] mb-3"
                        aria-hidden="true"
                      />
                      <span className="text-[18px] font-bold text-[#404041]">
                        {isEn
                          ? 'No internships found'
                          : 'ไม่พบตำแหน่งฝึกงานที่ค้นหา'}
                      </span>
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-3 px-4 py-1.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white text-[14px] font-bold border-none cursor-pointer transition-colors"
                      >
                        {isEn ? 'Clear filters' : 'ล้างตัวกรอง'}
                      </button>
                    </div>
                  )}
                </div>

                {totalPages > 1 && (
                  <div className="mt-6 flex justify-center w-full">
                    <Pagination
                      currentPage={currentPage}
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
              {selectedPosition && (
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
                  <motion.div
                    key={selectedPosition.id}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    onClick={(e) => e.stopPropagation()}
                    className="h-full w-full shadow-2xl lg:shadow-none rounded-xl overflow-hidden"
                  >
                    <InternshipDetailPanel
                      position={selectedPosition}
                      company={resolveCompany(selectedPosition.companyId)}
                      allPositions={sourcePositions}
                      resolveCompany={resolveCompany}
                      isEn={isEn}
                      isBookmarked={isBookmarked(selectedPosition.id)}
                      isPositionBookmarked={isBookmarked}
                      onToggleBookmark={toggleBookmark}
                      onBack={handleCloseDetail}
                      onSelectPosition={(nextPos) => {
                        setSelectedPosition(nextPos);
                      }}
                      onViewCompanyJobs={handleViewCompanyJobs}
                      scrollableBody
                    />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div style={{ height: '74px' }} />
        </div>
      </main>
      <Footer />
    </>
  );
}
