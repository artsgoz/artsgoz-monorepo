import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Search, X } from 'lucide-react';
import { useAuth } from '@base-components';
import {
  Chip,
  Pagination,
  SearchFilterButton,
  SearchInput,
} from '@artsgoz/design-system';
import { documentApi, type DocumentApiItem } from '../../../api/index.js';
import { useMobileDetailOverlay } from '../../../hooks/useMobileDetailOverlay.js';
import {
  ALL_DOCUMENT_DEPARTMENTS,
  CURRICULUM_DOCUMENTS,
  DOCUMENT_DEPARTMENT_OPTIONS,
  DOCUMENTS_PER_PAGE,
} from '../constants.js';
import type { CurriculumDocumentItem } from '../types.js';
import { DocumentCard } from './DocumentCard.js';
import { DocumentDetailPanel } from './DocumentDetailPanel.js';

type DocumentSortKey = 'default' | 'name_asc' | 'department_asc';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const DOC_CATEGORY_LABELS: Record<string, { th: string; en: string }> = {
  courses: { th: 'รายวิชาและหลักสูตร', en: 'Courses & Curriculum' },
  scholarships: { th: 'ทุนการศึกษา', en: 'Scholarships' },
  internships: { th: 'การฝึกงาน', en: 'Internships' },
  kos: { th: 'ก.อศ. / กิจกรรมนิสิต', en: 'Student Council (GOZ)' },
  others: { th: 'เอกสารทั่วไป', en: 'General Documents' },
};

function extractMeta(raw: string, label: string): string {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = raw.match(new RegExp(`^${escaped}:\\s*(.+)$`, 'm'));
  return match ? match[1].trim() : '';
}

function mapApiDocumentToItem(doc: DocumentApiItem): CurriculumDocumentItem {
  const details = doc.details || '';
  const cat = DOC_CATEGORY_LABELS[(doc.category || 'others').toLowerCase()] ?? {
    th: doc.category || 'เอกสารทั่วไป',
    en: doc.category || 'General Documents',
  };
  const parsedDept = extractMeta(details, 'ภาควิชา');
  const parsedTitleEn = extractMeta(details, 'ชื่อภาษาอังกฤษ');
  const parsedRev = extractMeta(details, 'ฉบับปรับปรุง');
  const parsedCredits = extractMeta(details, 'หน่วยกิต');

  return {
    id: doc.id,
    majorId: doc.category || 'others',
    titleTh: doc.name,
    titleEn: parsedTitleEn || doc.name,
    departmentTh: parsedDept || cat.th,
    departmentEn: parsedDept || cat.en,
    revisionTh: parsedRev || details || doc.file_name || cat.th,
    revisionEn: parsedRev || details || doc.file_name || cat.en,
    totalCredits: parsedCredits || '',
    fileFormat: 'PDF',
    downloadUrl: doc.file_url,
    isRaw: true,
  };
}

export function DocumentSearchSection() {
  const { t, i18n } = useTranslation('student_services');
  const { user, profile: authProfile } = useAuth();
  const isAuthenticated = Boolean(user || authProfile);
  const isEn = i18n.language?.startsWith('en');

  const [apiDocuments, setApiDocuments] = useState<CurriculumDocumentItem[] | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState(
    ALL_DOCUMENT_DEPARTMENTS,
  );
  const [sortBy, setSortBy] = useState<DocumentSortKey>('default');
  const [savedOnly, setSavedOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDoc, setSelectedDoc] =
    useState<CurriculumDocumentItem | null>(null);

  const handleCloseDoc = useCallback(() => {
    setSelectedDoc(null);
  }, []);

  useMobileDetailOverlay(selectedDoc !== null, handleCloseDoc);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [deptSearch, setDeptSearch] = useState('');
  const filterPopoverRef = useRef<HTMLDivElement>(null);

  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('bookmarked_documents');
        if (saved) return new Set(JSON.parse(saved) as string[]);
      } catch {
        // ignore storage parse error
      }
    }
    return new Set();
  });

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
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsFilterOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isFilterOpen]);

  // Load live documents (and per-user bookmark flags via OptionalAuth) from Go backend
  useEffect(() => {
    let active = true;
    void documentApi
      .getDocuments({ limit: 100 })
      .then((res) => {
        if (!active || !Array.isArray(res.data) || res.data.length === 0) return;
        setApiDocuments(res.data.map(mapApiDocumentToItem));
        if (isAuthenticated) {
          const serverBookmarked = res.data
            .filter((d) => d.is_bookmarked)
            .map((d) => d.id);
          setBookmarkedIds(new Set(serverBookmarked));
        }
      })
      .catch(() => {
        // Fallback smoothly to static CURRICULUM_DOCUMENTS when backend is unreachable
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleToggleBookmark = (id: string) => {
    const willBookmark = !bookmarkedIds.has(id);
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(
          'bookmarked_documents',
          JSON.stringify(Array.from(next)),
        );
      } catch {
        // ignore storage quota errors
      }
      return next;
    });

    if (isAuthenticated && UUID_REGEX.test(id)) {
      const req = willBookmark
        ? documentApi.addDocumentBookmark(id)
        : documentApi.removeDocumentBookmark(id);
      void req.catch(() => {
        // Keep optimistic UI state on transient offline failure
      });
    }
  };

  const sourceDocuments = apiDocuments ?? CURRICULUM_DOCUMENTS;

  const departmentOptions = useMemo(() => {
    if (!apiDocuments) return DOCUMENT_DEPARTMENT_OPTIONS;
    const unique = Array.from(
      new Set(apiDocuments.map((d) => d.departmentTh).filter(Boolean)),
    );
    return [ALL_DOCUMENT_DEPARTMENTS, ...unique];
  }, [apiDocuments]);

  const getDepartmentLabel = useCallback(
    (dept: string) =>
      dept === ALL_DOCUMENT_DEPARTMENTS
        ? isEn
          ? 'All Departments'
          : 'ทุกภาควิชา'
        : dept,
    [isEn],
  );

  const visibleDepartments = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    if (!q) return departmentOptions;
    return departmentOptions.filter((opt) =>
      getDepartmentLabel(opt).toLowerCase().includes(q),
    );
  }, [deptSearch, departmentOptions, getDepartmentLabel]);

  const sortOptions: { key: DocumentSortKey; th: string; en: string }[] = [
    { key: 'default', th: 'ค่าเริ่มต้น', en: 'Default' },
    { key: 'name_asc', th: 'ชื่อ ก–ฮ / A–Z', en: 'Name A–Z' },
    { key: 'department_asc', th: 'เรียงตามภาควิชา', en: 'By Department' },
  ];

  const getSortLabel = (key: DocumentSortKey) => {
    const found = sortOptions.find((o) => o.key === key) ?? sortOptions[0];
    return isEn ? found.en : found.th;
  };

  const filteredDocuments = useMemo(() => {
    const locale = isEn ? 'en' : 'th';
    const q = searchQuery.trim().toLowerCase();

    const filtered = sourceDocuments.filter((doc) => {
      const matchesSearch =
        !q ||
        doc.titleTh.toLowerCase().includes(q) ||
        doc.titleEn.toLowerCase().includes(q) ||
        doc.departmentTh.toLowerCase().includes(q) ||
        doc.departmentEn.toLowerCase().includes(q) ||
        doc.revisionTh.toLowerCase().includes(q);

      const matchesDept =
        departmentFilter === ALL_DOCUMENT_DEPARTMENTS ||
        doc.departmentTh === departmentFilter;

      const matchesSaved = !savedOnly || bookmarkedIds.has(doc.id);

      return matchesSearch && matchesDept && matchesSaved;
    });

    const getName = (d: CurriculumDocumentItem) => (isEn ? d.titleEn : d.titleTh);

    if (sortBy === 'name_asc') {
      return [...filtered].sort((a, b) =>
        getName(a).localeCompare(getName(b), locale),
      );
    }
    if (sortBy === 'department_asc') {
      return [...filtered].sort((a, b) => {
        const cmp = a.departmentTh.localeCompare(b.departmentTh, 'th');
        return cmp !== 0 ? cmp : getName(a).localeCompare(getName(b), locale);
      });
    }
    return filtered;
  }, [sourceDocuments, searchQuery, departmentFilter, sortBy, savedOnly, bookmarkedIds, isEn]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDocuments.length / DOCUMENTS_PER_PAGE),
  );

  const paginatedDocuments = useMemo(() => {
    const start = (currentPage - 1) * DOCUMENTS_PER_PAGE;
    return filteredDocuments.slice(start, start + DOCUMENTS_PER_PAGE);
  }, [filteredDocuments, currentPage]);

  const handleSelectDocument = (doc: CurriculumDocumentItem) => {
    setSelectedDoc((prev) => (prev?.id === doc.id ? null : doc));
  };

  const handleResetFilters = () => {
    setDepartmentFilter(ALL_DOCUMENT_DEPARTMENTS);
    setSortBy('default');
    setSavedOnly(false);
    setDeptSearch('');
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedDoc(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilters =
    departmentFilter !== ALL_DOCUMENT_DEPARTMENTS ||
    sortBy !== 'default' ||
    savedOnly;

  const isDetailOpen = selectedDoc !== null;

  const pageTitle = t('documents.title', {
    defaultValue: isEn ? 'Documents & Forms' : 'เอกสารและแบบฟอร์ม',
  });

  return (
    <main className="w-full bg-white min-h-screen overflow-x-clip font-[ChulaCharasNew]">
      <div
        className={`w-full max-w-[1280px] mx-auto px-4 sm:px-8 ${
          isDetailOpen ? 'pt-6 sm:pt-8' : ''
        }`}
      >
        {/* Full-width Header Row when split-view is closed */}
        {!isDetailOpen && (
          <div className="flex items-baseline justify-between gap-4 mt-6 sm:mt-[74px] mb-[22px] flex-wrap">
            <h1 className="font-[ChulaCharasNew] text-[#000000] font-bold leading-normal py-0.5 text-[32px] m-0">
              {pageTitle}
            </h1>
            <span className="font-[ChulaCharasNew] text-[15px] text-[#6D6D6D]">
              {filteredDocuments.length.toLocaleString()}{' '}
              {isEn ? 'documents' : 'เอกสาร'}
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
            {/* Pinned header + search + active tags */}
            <div className="shrink-0">
              {isDetailOpen && (
                <div className="flex items-baseline justify-between gap-3 mb-4 flex-wrap">
                  <h1 className="font-[ChulaCharasNew] text-[#000000] font-bold leading-normal py-0.5 text-[32px] m-0">
                    {pageTitle}
                  </h1>
                  <span className="font-[ChulaCharasNew] text-[15px] text-[#6D6D6D]">
                    {filteredDocuments.length.toLocaleString()}{' '}
                    {isEn ? 'documents' : 'เอกสาร'}
                  </span>
                </div>
              )}

              {/* Unified Search Bar + Filter Popover Button */}
              <div
                ref={filterPopoverRef}
                className="flex items-center relative gap-[9px] w-full"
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
                        ? 'Search curriculum documents, departments...'
                        : 'ค้นหาเอกสารหลักสูตร, ภาควิชา, สาขาวิชา...'
                    }
                  />
                </div>

                <div className="relative shrink-0">
                  <SearchFilterButton
                    onClick={() => setIsFilterOpen((prev) => !prev)}
                    isOpen={isFilterOpen}
                    aria-expanded={isFilterOpen}
                    aria-label={isEn ? 'Filter documents' : 'ตัวกรองเอกสาร'}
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

                      {/* 1. Department filter with quick search */}
                      <div className="flex flex-col gap-2">
                        <span className="text-[13px] font-bold text-[#6D6D6D]">
                          {isEn ? 'Department' : 'ภาควิชา / สังกัด'}
                        </span>
                        <div className="flex items-center gap-2 px-3 h-[34px] rounded-[8px] border border-[#DFDFE0] bg-[#FAFAFA] focus-within:border-[#DE5D8F] focus-within:bg-white transition-colors">
                          <Search size={14} className="text-[#99999A] shrink-0" />
                          <input
                            type="text"
                            value={deptSearch}
                            onChange={(e) => setDeptSearch(e.target.value)}
                            placeholder={
                              isEn ? 'Search department...' : 'ค้นหาภาควิชา...'
                            }
                            className="w-full bg-transparent outline-none border-none text-[13.5px] text-[#404041] placeholder:text-[#99999A] font-[ChulaCharasNew]"
                          />
                        </div>
                        <div className="flex flex-col gap-0.5 max-h-[190px] overflow-y-auto pr-1">
                          {visibleDepartments.map((opt) => {
                            const isSelected = departmentFilter === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setDepartmentFilter(opt);
                                  setCurrentPage(1);
                                }}
                                className={`w-full text-left px-3 py-1.5 rounded-[8px] text-[13.5px] font-[ChulaCharasNew] flex items-center justify-between gap-2 border-none cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-[#FCEFF4] text-[#DE5D8F] font-bold'
                                    : 'bg-transparent text-[#404041] hover:bg-[#F7F8F9]'
                                }`}
                              >
                                <span className="truncate">
                                  {getDepartmentLabel(opt)}
                                </span>
                                {isSelected && (
                                  <Check
                                    size={14}
                                    className="shrink-0 text-[#DE5D8F]"
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 2. Sort + Saved */}
                      <div className="flex flex-col gap-2 pt-2 border-t border-[#ECECEC]">
                        <span className="text-[13px] font-bold text-[#6D6D6D]">
                          {isEn ? 'Sort & Bookmarks' : 'เรียงลำดับและที่บันทึกไว้'}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {sortOptions.map((opt) => (
                            <Chip
                              key={opt.key}
                              size="medium"
                              selected={sortBy === opt.key}
                              onClick={() => {
                                setSortBy(opt.key);
                                setCurrentPage(1);
                              }}
                            >
                              {isEn ? opt.en : opt.th}
                            </Chip>
                          ))}
                          <Chip
                            size="medium"
                            selected={savedOnly}
                            onClick={() => {
                              setSavedOnly((prev) => !prev);
                              setCurrentPage(1);
                            }}
                          >
                            {isEn ? 'Saved only' : 'ที่บันทึกไว้'}
                          </Chip>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Active Pink Filter Tags below search bar */}
              {hasActiveFilters && (
                <div className="flex items-center gap-2 mt-3 flex-wrap justify-start">
                  {departmentFilter !== ALL_DOCUMENT_DEPARTMENTS && (
                    <button
                      type="button"
                      onClick={() => {
                        setDepartmentFilter(ALL_DOCUMENT_DEPARTMENTS);
                        setCurrentPage(1);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold font-[ChulaCharasNew] border-none cursor-pointer transition-colors shrink-0"
                    >
                      <span>{departmentFilter}</span>
                      <X size={14} strokeWidth={2.5} />
                    </button>
                  )}

                  {sortBy !== 'default' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSortBy('default');
                        setCurrentPage(1);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold font-[ChulaCharasNew] border-none cursor-pointer transition-colors shrink-0"
                    >
                      <span>{getSortLabel(sortBy)}</span>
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
                      <span>{isEn ? 'Saved' : 'ที่บันทึกไว้'}</span>
                      <X size={14} strokeWidth={2.5} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-[13px] font-[ChulaCharasNew] font-bold text-[#6D6D6D] hover:text-[#DE5D8F] underline cursor-pointer border-none bg-transparent ml-1"
                  >
                    {isEn ? 'Reset filters' : 'ล้างตัวกรอง'}
                  </button>
                </div>
              )}
            </div>

            {/* Scrollable Document Cards List + Pagination */}
            <div
              className={`mt-[20px] min-w-0 ${
                isDetailOpen
                  ? 'w-full lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-2 lg:pl-1 lg:-ml-1 lg:pb-4'
                  : 'mx-auto w-full max-w-[881px]'
              }`}
            >
              <div className="flex flex-col gap-3 min-w-0 py-0.5">
                {paginatedDocuments.length > 0 ? (
                  paginatedDocuments.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      document={doc}
                      isEn={isEn}
                      isSelected={selectedDoc?.id === doc.id}
                      isCompact={isDetailOpen}
                      isBookmarked={bookmarkedIds.has(doc.id)}
                      onSelect={handleSelectDocument}
                      onToggleBookmark={handleToggleBookmark}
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
                      {isEn ? 'No documents found' : 'ไม่พบเอกสารที่ค้นหา'}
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
            {selectedDoc && (
              <motion.div
                key="document-detail-panel"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => {
                  if (e.target === e.currentTarget && window.innerWidth < 1024) {
                    handleCloseDoc();
                  }
                }}
                className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] flex flex-col p-2.5 pt-3 sm:p-4 lg:sticky lg:inset-auto lg:top-[96px] lg:z-auto lg:bg-transparent lg:backdrop-blur-none lg:block lg:p-0 lg:flex-1 lg:min-w-0 lg:w-auto lg:pl-[24px] lg:h-[calc(100vh-116px)]"
              >
                <motion.div
                  key={selectedDoc.id}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  onClick={(e) => e.stopPropagation()}
                  className="h-full w-full shadow-2xl lg:shadow-none rounded-xl overflow-hidden"
                >
                  <DocumentDetailPanel
                    document={selectedDoc}
                    isEn={isEn}
                    isBookmarked={bookmarkedIds.has(selectedDoc.id)}
                    onToggleBookmark={handleToggleBookmark}
                    onBack={handleCloseDoc}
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
  );
}
