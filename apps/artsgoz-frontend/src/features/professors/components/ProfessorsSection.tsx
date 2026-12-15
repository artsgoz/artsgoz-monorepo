import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { professorApi, type ProfessorItem } from '../../../api/index.js';
import type { Professor } from '../types.js';
import {
  MOCK_PROFESSORS,
  DEPARTMENT_OPTIONS,
  STATUS_OPTIONS,
  PROFESSORS_PER_PAGE,
} from '../constants.js';
import { ProfessorCard } from './ProfessorCard.js';
import { ProfessorDetailPanel } from './ProfessorDetailPanel.js';
import { ProfessorSearchBar } from './ProfessorSearchBar.js';
import { FilterDropdown } from './FilterDropdown.js';
import { ProfessorPagination } from './ProfessorPagination.js';

const ALL_DEPT = 'professors.departments.all';
const ALL_STATUS = 'professors.status.all';

function mapApiProfessor(item: ProfessorItem): Professor {
  return {
    id: item.id,
    nameKey: item.name,
    email: item.email,
    abbreviationKey: item.abbreviation || '-',
    departmentKey: item.department_name || item.department_code || '-',
    statusKey: item.status || '-',
    locationKey: item.location || '-',
    achievementsKeys: item.achievements ?? [],
    qualificationsKeys: item.qualifications ?? [],
    coursesKeys: item.courses ?? [],
    isRaw: true,
  };
}

export function ProfessorsSection() {
  const { t } = useTranslation('student_services');
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedProfessor, setSelectedProfessor] = useState<Professor | null>(
    null,
  );
  const [apiProfessors, setApiProfessors] = useState<Professor[] | null>(null);
  const [apiTotalPages, setApiTotalPages] = useState<number>(1);
  const [departmentOptions, setDepartmentOptions] =
    useState<string[]>(DEPARTMENT_OPTIONS);
  const [statusOptions, setStatusOptions] = useState<string[]>(STATUS_OPTIONS);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  const searchQuery = searchParams.get('q') ?? '';
  const departmentFilter = searchParams.get('department') ?? ALL_DEPT;
  const statusFilter = searchParams.get('status') ?? ALL_STATUS;
  const currentPage = Math.max(
    1,
    Number.parseInt(searchParams.get('page') ?? '1', 10) || 1,
  );
  const requestKey = `${searchQuery}|${departmentFilter}|${statusFilter}|${currentPage}`;
  const loading = loadedKey !== requestKey;

  const updateParam = (updates: Record<string, string | null>) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(updates)) {
          if (v === null || v === '' || v === ALL_DEPT || v === ALL_STATUS) {
            next.delete(k);
          } else {
            next.set(k, v);
          }
        }
        return next;
      },
      { replace: true },
    );
  };

  // Load filter dropdown options from backend (fallback to static mock options if offline)
  useEffect(() => {
    let active = true;
    void professorApi
      .getProfessorFilters()
      .then((res) => {
        if (!active || !res.data) return;
        if (res.data.departments.length > 0) {
          setDepartmentOptions([
            ALL_DEPT,
            ...res.data.departments.map((d) => d.name),
          ]);
        }
        if (res.data.statuses.length > 0) {
          setStatusOptions([ALL_STATUS, ...res.data.statuses]);
        }
      })
      .catch(() => {
        // Fallback silently to default static options when backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  // Load professors from backend API with search, filters, and pagination
  useEffect(() => {
    let active = true;
    void professorApi
      .getProfessors({
        q: searchQuery || undefined,
        department:
          departmentFilter !== ALL_DEPT ? departmentFilter : undefined,
        status: statusFilter !== ALL_STATUS ? statusFilter : undefined,
        page: currentPage,
        limit: PROFESSORS_PER_PAGE,
      })
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res.data)) {
          setApiProfessors(res.data.map(mapApiProfessor));
          setApiTotalPages(res.meta?.total_pages ?? 1);
        }
      })
      .catch(() => {
        if (!active) return;
        setApiProfessors(null);
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [searchQuery, departmentFilter, statusFilter, currentPage, requestKey]);

  // Fallback client-side filtering when backend is offline
  const mockFiltered = useMemo(() => {
    return MOCK_PROFESSORS.filter((prof) => {
      const name = t(prof.nameKey).toLowerCase();
      const email = prof.email.toLowerCase();
      const department = t(prof.departmentKey).toLowerCase();
      const query = searchQuery.toLowerCase();

      const matchesSearch =
        !searchQuery ||
        name.includes(query) ||
        email.includes(query) ||
        department.includes(query);

      const matchesDept =
        departmentFilter === ALL_DEPT ||
        prof.departmentKey === departmentFilter;

      const matchesStatus =
        statusFilter === ALL_STATUS || prof.statusKey === statusFilter;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [searchQuery, departmentFilter, statusFilter, t]);

  const usingApi = apiProfessors !== null;
  const totalPages = usingApi
    ? apiTotalPages
    : Math.max(1, Math.ceil(mockFiltered.length / PROFESSORS_PER_PAGE));

  const paginatedProfessors = useMemo(() => {
    if (usingApi) return apiProfessors;
    const start = (currentPage - 1) * PROFESSORS_PER_PAGE;
    return mockFiltered.slice(start, start + PROFESSORS_PER_PAGE);
  }, [usingApi, apiProfessors, mockFiltered, currentPage]);

  const resolveFilterLabel = (val: string) =>
    val.startsWith('professors.') ? t(val) : val;

  const handleSearch = () => {
    updateParam({ page: '1' });
    setSelectedProfessor(null);
  };

  const handlePageChange = (page: number) => {
    updateParam({ page: String(page) });
    setSelectedProfessor(null);
  };

  const handleSelectProfessor = (professor: Professor) => {
    setSelectedProfessor(professor);
  };

  const handleBack = () => {
    setSelectedProfessor(null);
  };

  const isDetailOpen = selectedProfessor !== null;

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8">
      <h1
        className="font-[ChulaCharasNew] text-[#000000] truncate max-w-full mt-6 sm:mt-[74px] mb-[22px] font-bold leading-tight"
        style={{
          fontSize: isDetailOpen ? '24px' : '32px',
        }}
      >
        {t('professors.title')}
      </h1>

      <div
        className={`flex gap-0 ${isDetailOpen ? 'items-start flex-col lg:flex-row' : 'flex-col'}`}
      >
        {/* LEFT COLUMN — search + filters + list + pagination */}
        <div
          className={`flex flex-col min-w-0 ${isDetailOpen ? 'w-full lg:w-[434px] shrink-0' : 'w-full'}`}
          style={{
            maxWidth: '100%',
          }}
        >
          <ProfessorSearchBar
            value={searchQuery}
            onChange={(val) => updateParam({ q: val, page: '1' })}
            onSearch={handleSearch}
            mode={isDetailOpen ? 'compact' : 'full'}
          />

          <div
            className={`flex items-center mt-[16px] flex-wrap gap-[18px] ${isDetailOpen ? 'justify-start' : 'justify-end'}`}
          >
            <FilterDropdown
              label={t('professors.department_label')}
              options={departmentOptions}
              value={departmentFilter}
              onChange={(v) => updateParam({ department: v, page: '1' })}
            />
            <FilterDropdown
              label={t('professors.status_label')}
              options={statusOptions}
              value={statusFilter}
              onChange={(v) => updateParam({ status: v, page: '1' })}
            />
          </div>

          {(departmentFilter !== ALL_DEPT || statusFilter !== ALL_STATUS) && (
            <div
              className={`flex items-center gap-2 mt-2 flex-wrap ${isDetailOpen ? 'justify-start' : 'justify-end'}`}
            >
              {departmentFilter !== ALL_DEPT && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-bold bg-[#FCF0F4] text-[#DE5D8F] border border-[#F5CDDC]">
                  {resolveFilterLabel(departmentFilter)}
                  <button
                    type="button"
                    onClick={() =>
                      updateParam({ department: null, page: '1' })
                    }
                    className="hover:opacity-75 cursor-pointer border-none bg-transparent text-[#DE5D8F] font-bold text-sm leading-none p-0 ml-0.5"
                    aria-label="Remove department filter"
                  >
                    ×
                  </button>
                </span>
              )}
              {statusFilter !== ALL_STATUS && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-bold bg-[#FCF0F4] text-[#DE5D8F] border border-[#F5CDDC]">
                  {resolveFilterLabel(statusFilter)}
                  <button
                    type="button"
                    onClick={() => updateParam({ status: null, page: '1' })}
                    className="hover:opacity-75 cursor-pointer border-none bg-transparent text-[#DE5D8F] font-bold text-sm leading-none p-0 ml-0.5"
                    aria-label="Remove status filter"
                  >
                    ×
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={() =>
                  updateParam({ department: null, status: null, page: '1' })
                }
                className="text-[12px] text-[#6D6D6D] hover:text-[#DE5D8F] underline cursor-pointer border-none bg-transparent ml-1"
              >
                {t('clear_search')}
              </button>
            </div>
          )}

          <div
            className={`flex flex-col mt-[16px] min-w-0 ${!isDetailOpen ? 'mx-auto' : 'w-full'}`}
            style={{
              gap: '12px',
              width: isDetailOpen ? '100%' : '784px',
              maxWidth: '100%',
            }}
          >
            {loading && paginatedProfessors.length === 0 ? (
              <div
                className="flex items-center justify-center py-16 font-[ChulaCharasNew] text-[#6D6D6D] text-center w-full"
                style={{ fontSize: '18px' }}
              >
                กำลังโหลดรายชื่ออาจารย์...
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
                {t('professors.no_results')}
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex justify-center w-full">
              <ProfessorPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>

        {/* RIGHT COLUMN — detail panel (only visible in STATE 2) */}
        {isDetailOpen && (
          <div className="flex-1 ml-0 w-full lg:w-auto mt-6 lg:mt-[-74px] pl-0 lg:pl-[24px]">
            {selectedProfessor && (
              <ProfessorDetailPanel
                professor={selectedProfessor}
                onBack={handleBack}
              />
            )}
          </div>
        )}
      </div>

      <div style={{ height: '74px' }} />
    </div>
  );
}
