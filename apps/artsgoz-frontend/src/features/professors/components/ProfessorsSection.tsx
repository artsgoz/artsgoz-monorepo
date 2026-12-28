import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Search, X } from 'lucide-react';
import { Chip, Pagination } from '@artsgoz/design-system';
import { professorApi, type ProfessorItem } from '../../../api/index.js';
import { useMobileDetailOverlay } from '../../../hooks/useMobileDetailOverlay.js';
import type { Professor } from '../types.js';
import {
  PROFESSORS_DATA,
  ALL_DEPARTMENTS_VALUE,
  DEPARTMENT_OPTIONS,
  PROFESSORS_PER_PAGE,
} from '../constants.js';
import { ProfessorCard } from './ProfessorCard.js';
import { ProfessorDetailPanel } from './ProfessorDetailPanel.js';
import { ProfessorSearchBar } from './ProfessorSearchBar.js';

type ProfessorSortKey = 'default' | 'name_asc' | 'name_desc' | 'department_asc';

function mapApiProfessor(item: ProfessorItem): Professor {
  return {
    id: item.id,
    abbreviation: item.abbreviation || '',
    nameTh: item.name || '',
    nameEn: '',
    department: item.department_name || item.department_code || '',
    email: item.email || undefined,
    status: item.status || undefined,
    location: item.location || undefined,
    achievements: item.achievements?.filter(Boolean),
    qualifications: item.qualifications?.filter(Boolean),
    courses: item.courses?.filter(Boolean),
  };
}

export function ProfessorsSection() {
  const { t, i18n } = useTranslation('student_services');
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedProfessor, setSelectedProfessor] = useState<Professor | null>(null);
  const [sortBy, setSortBy] = useState<ProfessorSortKey>('default');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [deptSearch, setDeptSearch] = useState('');
  const filterPopoverRef = useRef<HTMLDivElement>(null);

  // Live API state (from PR #88 professorApi)
  const [apiProfessors, setApiProfessors] = useState<Professor[] | null>(null);
  const [apiTotalCount, setApiTotalCount] = useState<number>(0);
  const [apiTotalPages, setApiTotalPages] = useState<number>(1);
  const [departmentOptions, setDepartmentOptions] = useState<string[]>(DEPARTMENT_OPTIONS);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  const isEn = i18n.language?.startsWith('en');

  const searchQuery = searchParams.get('q') ?? '';
  const departmentFilter = searchParams.get('department') ?? ALL_DEPARTMENTS_VALUE;
  const currentPage = Math.max(
    1,
    Number.parseInt(searchParams.get('page') ?? '1', 10) || 1,
  );
  const requestKey = `${searchQuery}|${departmentFilter}|${currentPage}`;
  const loading = loadedKey !== requestKey;

  const updateParam = useCallback(
    (updates: Record<string, string | null>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(updates)) {
            if (v === null || v === '' || v === ALL_DEPARTMENTS_VALUE) {
              next.delete(k);
            } else {
              next.set(k, v);
            }
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  // 1. Load live department filter options from GET /professors/filters
  useEffect(() => {
    let active = true;
    void professorApi
      .getProfessorFilters()
      .then((res) => {
        if (!active || !res.data) return;
        if (res.data.departments.length > 0) {
          setDepartmentOptions([
            ALL_DEPARTMENTS_VALUE,
            ...res.data.departments.map((d) => d.name),
          ]);
        }
      })
      .catch(() => {
        // Keep static Excel 2569 department options when backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  // 2. Load live professors from GET /professors with URL params & server-side pagination
  useEffect(() => {
    let active = true;
    void professorApi
      .getProfessors({
        q: searchQuery || undefined,
        department:
          departmentFilter !== ALL_DEPARTMENTS_VALUE
            ? departmentFilter
            : undefined,
        page: currentPage,
        limit: PROFESSORS_PER_PAGE,
      })
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res.data)) {
          setApiProfessors(res.data.map(mapApiProfessor));
          setApiTotalCount(res.meta?.total ?? res.data.length);
          setApiTotalPages(res.meta?.total_pages ?? 1);
        }
      })
      .catch(() => {
        if (!active) return;
        // Gracefully fall back to Excel 2569 UAT dataset when backend is offline
        setApiProfessors(null);
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [searchQuery, departmentFilter, currentPage, requestKey]);

  const getDepartmentLabel = (dept: string) =>
    dept === ALL_DEPARTMENTS_VALUE
      ? t('professors.departments.all', {
          defaultValue: isEn ? 'All Departments' : 'ทุกภาควิชา / สังกัด',
        })
      : dept;

  const visibleDepartments = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    if (!q) return departmentOptions;
    return departmentOptions.filter((opt) =>
      getDepartmentLabel(opt).toLowerCase().includes(q),
    );
  }, [deptSearch, departmentOptions, t]);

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

  const activeFilterCount =
    (departmentFilter !== ALL_DEPARTMENTS_VALUE ? 1 : 0) +
    (sortBy !== 'default' ? 1 : 0);

  const sortList = useCallback(
    (list: Professor[]) => {
      const locale = isEn ? 'en' : 'th';
      const getName = (p: Professor) => (isEn && p.nameEn ? p.nameEn : p.nameTh);
      if (sortBy === 'name_asc') {
        return [...list].sort((a, b) =>
          getName(a).localeCompare(getName(b), locale),
        );
      }
      if (sortBy === 'name_desc') {
        return [...list].sort((a, b) =>
          getName(b).localeCompare(getName(a), locale),
        );
      }
      if (sortBy === 'department_asc') {
        return [...list].sort((a, b) => {
          const cmp = a.department.localeCompare(b.department, 'th');
          return cmp !== 0
            ? cmp
            : getName(a).localeCompare(getName(b), locale);
        });
      }
      return list;
    },
    [isEn, sortBy],
  );

  // Offline / UAT fallback client-side filtering (only used when apiProfessors === null)
  const fallbackFiltered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = PROFESSORS_DATA.filter((prof) => {
      const matchesSearch =
        !query ||
        prof.nameTh.toLowerCase().includes(query) ||
        prof.nameEn.toLowerCase().includes(query) ||
        prof.abbreviation.toLowerCase().includes(query) ||
        prof.department.toLowerCase().includes(query);

      const matchesDept =
        departmentFilter === ALL_DEPARTMENTS_VALUE ||
        prof.department === departmentFilter;

      return matchesSearch && matchesDept;
    });
    return sortList(filtered);
  }, [searchQuery, departmentFilter, sortList]);

  const isLiveApi = apiProfessors !== null;

  const totalCount = isLiveApi ? apiTotalCount : fallbackFiltered.length;
  const totalPages = isLiveApi
    ? Math.max(1, apiTotalPages)
    : Math.max(1, Math.ceil(fallbackFiltered.length / PROFESSORS_PER_PAGE));

  const paginatedProfessors = useMemo(() => {
    if (isLiveApi) return sortList(apiProfessors);
    const start = (currentPage - 1) * PROFESSORS_PER_PAGE;
    return fallbackFiltered.slice(start, start + PROFESSORS_PER_PAGE);
  }, [isLiveApi, apiProfessors, fallbackFiltered, currentPage, sortList]);

  const handleSearch = () => {
    updateParam({ page: '1' });
    setSelectedProfessor(null);
  };

  const handlePageChange = (page: number) => {
    updateParam({ page: String(page) });
    setSelectedProfessor(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProfessor = (professor: Professor) => {
    setSelectedProfessor((prev) =>
      prev?.id === professor.id ? null : professor,
    );
  };

  const handleBack = useCallback(() => {
    setSelectedProfessor(null);
  }, []);

  const handleResetFilters = () => {
    updateParam({ department: null, page: '1' });
    setSortBy('default');
    setDeptSearch('');
  };

  const isDetailOpen = selectedProfessor !== null;
  useMobileDetailOverlay(isDetailOpen, handleBack);

  const sortOptions: {
    key: ProfessorSortKey;
    labelKey: string;
    defaultTh: string;
    defaultEn: string;
  }[] = [
    {
      key: 'default',
      labelKey: 'professors.sort.default',
      defaultTh: 'ค่าเริ่มต้น',
      defaultEn: 'Default',
    },
    {
      key: 'name_asc',
      labelKey: 'professors.sort.name_asc',
      defaultTh: 'ชื่อ ก–ฮ / A–Z',
      defaultEn: 'Name A–Z',
    },
    {
      key: 'name_desc',
      labelKey: 'professors.sort.name_desc',
      defaultTh: 'ชื่อ ฮ–ก / Z–A',
      defaultEn: 'Name Z–A',
    },
    {
      key: 'department_asc',
      labelKey: 'professors.sort.department_asc',
      defaultTh: 'เรียงตามภาควิชา',
      defaultEn: 'By Department',
    },
  ];

  const getSortLabel = (key: ProfessorSortKey) => {
    const found = sortOptions.find((o) => o.key === key) ?? sortOptions[0];
    return t(found.labelKey, {
      defaultValue: isEn ? found.defaultEn : found.defaultTh,
    });
  };

  return (
    <div className="w-full overflow-x-clip">
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="flex items-baseline justify-between gap-4 mt-6 sm:mt-[74px] mb-[22px] flex-wrap">
          <h1 className="font-[ChulaCharasNew] text-[#000000] truncate max-w-full font-bold leading-normal py-0.5 text-[32px] m-0">
            {t('professors.title', {
              defaultValue: isEn
                ? 'Faculty & Professors Directory'
                : 'รายนามอาจารย์และบุคลากร',
            })}
          </h1>
          <span className="font-[ChulaCharasNew] text-[15px] text-[#6D6D6D]">
            {totalCount.toLocaleString()}{' '}
            {t('professors.total_unit', {
              defaultValue: isEn ? 'faculty members' : 'รายชื่อ',
            })}
          </span>
        </div>

        <div className="flex items-start flex-col lg:flex-row">
          {/* LEFT COLUMN — pure CSS width transition only */}
          <div
            className={`flex flex-col min-w-0 shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isDetailOpen ? 'w-full lg:w-[420px]' : 'w-full'
            }`}
          >
            <div ref={filterPopoverRef}>
              <ProfessorSearchBar
                value={searchQuery}
                onChange={(val) => {
                  updateParam({ q: val, page: '1' });
                }}
                onSearch={handleSearch}
                mode={isDetailOpen ? 'compact' : 'full'}
                isFilterOpen={isFilterOpen}
                activeFilterCount={activeFilterCount}
                onToggleFilter={() => setIsFilterOpen((prev) => !prev)}
                filterPopover={
                  isFilterOpen ? (
                    <div className="absolute right-0 top-[calc(100%+8px)] w-[300px] sm:w-[340px] p-5 bg-white border border-[#DFDFE0] rounded-[16px] shadow-xl z-50 flex flex-col gap-4 font-[ChulaCharasNew]">
                      <div className="flex items-center justify-between gap-3 border-b border-[#ECECEC] pb-2.5">
                        <span className="font-bold text-[16px] text-[#1A1C1C]">
                          {t('professors.filter_popover_title', {
                            defaultValue: isEn
                              ? 'Filter & Sort'
                              : 'ตัวกรองและเรียงลำดับ',
                          })}
                        </span>
                        {activeFilterCount > 0 && (
                          <button
                            type="button"
                            onClick={handleResetFilters}
                            className="text-[13px] font-bold text-[#DE5D8F] hover:underline bg-transparent border-none cursor-pointer p-0 shrink-0"
                          >
                            {t('professors.reset_filters', {
                              defaultValue: isEn ? 'Reset filters' : 'ล้างตัวกรอง',
                            })}
                          </button>
                        )}
                      </div>

                      {/* 1. สังกัดภาควิชา (Department) with quick search */}
                      <div className="flex flex-col gap-2">
                        <span className="text-[13px] font-bold text-[#6D6D6D]">
                          {t('professors.department_label', {
                            defaultValue: isEn ? 'Department' : 'สังกัดภาควิชา',
                          })}
                        </span>
                        <div className="flex items-center gap-2 px-3 h-[34px] rounded-[8px] border border-[#DFDFE0] bg-[#FAFAFA] focus-within:border-[#DE5D8F] focus-within:bg-white transition-colors">
                          <Search size={14} className="text-[#99999A] shrink-0" />
                          <input
                            type="text"
                            value={deptSearch}
                            onChange={(e) => setDeptSearch(e.target.value)}
                            placeholder={t(
                              'professors.search_department_placeholder',
                              {
                                defaultValue: isEn
                                  ? 'Search department...'
                                  : 'ค้นหาภาควิชา...',
                              },
                            )}
                            className="w-full bg-transparent outline-none border-none text-[13.5px] text-[#404041] placeholder:text-[#99999A] font-[ChulaCharasNew]"
                          />
                        </div>
                        <div className="flex flex-col gap-0.5 max-h-[200px] overflow-y-auto pr-1">
                          {visibleDepartments.map((opt) => {
                            const isSelected = departmentFilter === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  updateParam({ department: opt, page: '1' });
                                }}
                                className={`w-full text-left px-3 py-1.5 rounded-[8px] text-[13.5px] font-[ChulaCharasNew] flex items-center justify-between gap-2 border-none cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-[#FCEFF4] text-[#DE5D8F] font-bold'
                                    : 'bg-transparent text-[#404041] hover:bg-[#F5F5F6]'
                                }`}
                              >
                                <span className="truncate">
                                  {getDepartmentLabel(opt)}
                                </span>
                                {isSelected && (
                                  <Check size={14} className="shrink-0 text-[#DE5D8F]" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 2. เรียงลำดับ (Sort) */}
                      <div className="flex flex-col gap-2 pt-2 border-t border-[#ECECEC]">
                        <span className="text-[13px] font-bold text-[#6D6D6D]">
                          {t('professors.sort_label', {
                            defaultValue: isEn ? 'Sort by' : 'เรียงลำดับรายชื่อ',
                          })}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {sortOptions.map((opt) => (
                            <Chip
                              key={opt.key}
                              size="medium"
                              selected={sortBy === opt.key}
                              onClick={() => {
                                setSortBy(opt.key);
                              }}
                            >
                              {t(opt.labelKey, {
                                defaultValue: isEn ? opt.defaultEn : opt.defaultTh,
                              })}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null
                }
              />
            </div>

            {/* Selected Filter Tags directly under the search bar */}
            {(departmentFilter !== ALL_DEPARTMENTS_VALUE ||
              sortBy !== 'default') && (
              <div className="flex items-center gap-2 mt-3 flex-wrap justify-start">
                {departmentFilter !== ALL_DEPARTMENTS_VALUE && (
                  <button
                    type="button"
                    onClick={() => {
                      updateParam({ department: null, page: '1' });
                    }}
                    className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold font-[ChulaCharasNew] border-none cursor-pointer transition-colors shrink-0"
                    aria-label="Remove department filter"
                  >
                    <span>{departmentFilter}</span>
                    <X size={14} strokeWidth={2.5} />
                  </button>
                )}
                {sortBy !== 'default' && (
                  <button
                    type="button"
                    onClick={() => setSortBy('default')}
                    className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold font-[ChulaCharasNew] border-none cursor-pointer transition-colors shrink-0"
                    aria-label="Reset sort"
                  >
                    <span>{getSortLabel(sortBy)}</span>
                    <X size={14} strokeWidth={2.5} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[13px] font-[ChulaCharasNew] font-bold text-[#6D6D6D] hover:text-[#DE5D8F] underline cursor-pointer border-none bg-transparent ml-1"
                >
                  {t('professors.reset_filters', {
                    defaultValue: isEn ? 'Reset filters' : 'ล้างตัวกรอง',
                  })}
                </button>
              </div>
            )}

            <div
              className={`flex flex-col mt-[16px] gap-3 min-w-0 ${
                isDetailOpen ? 'w-full' : 'mx-auto w-full max-w-[784px]'
              }`}
            >
              {loading && paginatedProfessors.length === 0 ? (
                <div
                  className="flex items-center justify-center py-16 font-[ChulaCharasNew] text-[#6D6D6D] text-center w-full"
                  style={{ fontSize: '18px' }}
                >
                  {isEn ? 'Loading professors...' : 'กำลังโหลดรายชื่ออาจารย์...'}
                </div>
              ) : (
                paginatedProfessors.map((professor) => (
                  <ProfessorCard
                    key={professor.id}
                    professor={professor}
                    isSelected={selectedProfessor?.id === professor.id}
                    onClick={handleSelectProfessor}
                  />
                ))
              )}

              {!loading && paginatedProfessors.length === 0 && (
                <div
                  className="flex items-center justify-center py-16 font-[ChulaCharasNew] text-[#6D6D6D] text-center w-full"
                  style={{ fontSize: '20px' }}
                >
                  {t('professors.no_results', {
                    defaultValue: isEn
                      ? 'No professors found'
                      : 'ไม่พบข้อมูลอาจารย์',
                  })}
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

          {/* RIGHT COLUMN — mobile full-screen slide-up sheet / desktop sticky side pane */}
          <AnimatePresence initial={false}>
            {selectedProfessor && (
              <motion.div
                key="professor-detail-panel"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => {
                  if (e.target === e.currentTarget && window.innerWidth < 1024) {
                    handleBack();
                  }
                }}
                className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] flex flex-col p-2.5 pt-3 sm:p-4 lg:sticky lg:inset-auto lg:top-[96px] lg:z-auto lg:bg-transparent lg:backdrop-blur-none lg:block lg:p-0 lg:flex-1 lg:min-w-0 lg:w-auto lg:pl-[24px] lg:h-[calc(100vh-116px)]"
              >
                <motion.div
                  key={selectedProfessor.id}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  onClick={(e) => e.stopPropagation()}
                  className="h-full w-full shadow-2xl lg:shadow-none rounded-xl overflow-hidden"
                >
                  <ProfessorDetailPanel
                    professor={selectedProfessor}
                    onBack={handleBack}
                    scrollableBody
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div style={{ height: '74px' }} />
      </div>
    </div>
  );
}
