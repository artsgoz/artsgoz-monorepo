import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import {
  Chip,
  SearchFilterButton,
  SearchInput,
} from '@artsgoz/design-system';
import {
  ALLOWANCE_OPTIONS,
  CATEGORY_OPTIONS,
  INTAKE_OPTIONS,
  SORT_OPTIONS,
  WORK_MODE_OPTIONS,
  getCategoryLabel,
  getCompanyById,
  getIntakeLabel,
  getWorkModeLabel,
} from '../data.js';
import type {
  IntakePeriod,
  InternshipFilterState,
  InternshipSortOrder,
  WorkMode,
} from '../types.js';

interface FilterBarProps {
  filters: InternshipFilterState;
  isEn: boolean;
  onChange: (patch: Partial<InternshipFilterState>) => void;
  onReset: () => void;
}

export function FilterBar({
  filters,
  isEn,
  onChange,
  onReset,
}: FilterBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const visibleCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return CATEGORY_OPTIONS;
    return CATEGORY_OPTIONS.filter(
      (cat) =>
        cat.th.toLowerCase().includes(q) || cat.en.toLowerCase().includes(q),
    );
  }, [categorySearch]);

  const selectedCompany = filters.companyId
    ? getCompanyById(filters.companyId)
    : undefined;

  const hasActiveFilters =
    filters.category !== 'all' ||
    filters.workMode !== 'all' ||
    filters.allowance !== 'all' ||
    filters.intakePeriod !== 'all' ||
    filters.savedOnly ||
    filters.sortBy !== 'newest' ||
    Boolean(filters.companyId);

  return (
    <div className="w-full flex flex-col font-[ChulaCharasNew]">
      {/* Unified Search Bar + Pink Filter Button matching Figma 9155:33644 */}
      <div
        ref={popoverRef}
        className="flex items-center relative gap-[9px] w-full"
      >
        <div className="flex-1 min-w-0">
          <SearchInput
            size="lg"
            value={filters.searchQuery}
            onChange={(e) => onChange({ searchQuery: e.target.value })}
            onClear={() => onChange({ searchQuery: '' })}
            onSearch={() => setIsOpen(false)}
            aria-label={
              isEn
                ? 'Search internships by role, company, or skill'
                : 'ค้นหาตำแหน่งฝึกงาน ชื่อบริษัท หรือทักษะ'
            }
            placeholder={
              isEn
                ? 'Search internships, companies, or skills...'
                : 'ค้นหาตำแหน่งงาน, บริษัท, ทักษะ...'
            }
          />
        </div>

        <div className="relative shrink-0">
          <SearchFilterButton
            onClick={() => setIsOpen((prev) => !prev)}
            isOpen={isOpen}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            aria-label={isEn ? 'Open filters' : 'เปิดตัวกรอง'}
          />

          {isOpen && (
            <div
              role="dialog"
              aria-label={isEn ? 'Filter internships' : 'ตัวกรองตำแหน่งฝึกงาน'}
              className="absolute right-0 top-[calc(100%+8px)] w-[min(calc(100vw-2rem),360px)] max-h-[75vh] overflow-y-auto p-5 bg-white border border-[#DFDFE0] rounded-[16px] shadow-xl z-50 flex flex-col gap-4"
            >
              {/* Popover Header */}
              <div className="flex items-center justify-between gap-3 border-b border-[#ECECEC] pb-2.5">
                <span className="font-bold text-[16px] text-[#1A1C1C]">
                  {isEn ? 'Filter & Sort' : 'ตัวกรองและเรียงลำดับ'}
                </span>
                <div className="flex items-center gap-3">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        onReset();
                        setCategorySearch('');
                      }}
                      className="text-[13px] font-bold text-[#DE5D8F] hover:underline bg-transparent border-none cursor-pointer p-0"
                    >
                      {isEn ? 'Reset all' : 'ล้างตัวกรอง'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label={isEn ? 'Close filters' : 'ปิดตัวกรอง'}
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[#59595A] hover:bg-[#F7F8F9] border-none bg-transparent cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* 1. Category / Field */}
              <div className="flex flex-col gap-2">
                <span className="text-[13px] font-bold text-[#6D6D6D]">
                  {isEn ? 'Field / Category' : 'หมวดหมู่สายงาน'}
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
                    const isSelected = filters.category === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => onChange({ category: cat.key })}
                        className={`w-full text-left px-3 py-1.5 rounded-[8px] text-[13.5px] font-[ChulaCharasNew] flex items-center justify-between gap-2 border-none cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#FCEFF4] text-[#DE5D8F] font-bold'
                            : 'bg-transparent text-[#404041] hover:bg-[#F7F8F9]'
                        }`}
                      >
                        <span className="truncate leading-normal">
                          {isEn ? cat.en : cat.th}
                        </span>
                        {isSelected && (
                          <Check size={14} className="shrink-0 text-[#DE5D8F]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Work Mode */}
              <div className="flex flex-col gap-2 pt-2 border-t border-[#ECECEC]">
                <span className="text-[13px] font-bold text-[#6D6D6D]">
                  {isEn ? 'Work Mode' : 'รูปแบบการทำงาน'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {WORK_MODE_OPTIONS.map((opt) => (
                    <Chip
                      key={opt.key}
                      size="medium"
                      selected={filters.workMode === opt.key}
                      onClick={() =>
                        onChange({ workMode: opt.key as WorkMode | 'all' })
                      }
                    >
                      {isEn ? opt.en : opt.th}
                    </Chip>
                  ))}
                </div>
              </div>

              {/* 3. Allowance */}
              <div className="flex flex-col gap-2 pt-2 border-t border-[#ECECEC]">
                <span className="text-[13px] font-bold text-[#6D6D6D]">
                  {isEn ? 'Allowance' : 'เบี้ยเลี้ยง'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ALLOWANCE_OPTIONS.map((opt) => (
                    <Chip
                      key={opt.key}
                      size="medium"
                      selected={filters.allowance === opt.key}
                      onClick={() => onChange({ allowance: opt.key })}
                    >
                      {isEn ? opt.en : opt.th}
                    </Chip>
                  ))}
                </div>
              </div>

              {/* 4. Intake Period */}
              <div className="flex flex-col gap-2 pt-2 border-t border-[#ECECEC]">
                <span className="text-[13px] font-bold text-[#6D6D6D]">
                  {isEn ? 'Intake Period' : 'ช่วงเวลาที่เปิดรับ'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {INTAKE_OPTIONS.map((opt) => (
                    <Chip
                      key={opt.key}
                      size="medium"
                      selected={filters.intakePeriod === opt.key}
                      onClick={() =>
                        onChange({
                          intakePeriod: opt.key as IntakePeriod | 'all',
                        })
                      }
                    >
                      {isEn ? opt.en : opt.th}
                    </Chip>
                  ))}
                </div>
              </div>

              {/* 5. Sort & Saved */}
              <div className="flex flex-col gap-2 pt-2 border-t border-[#ECECEC]">
                <span className="text-[13px] font-bold text-[#6D6D6D]">
                  {isEn ? 'Sort by' : 'เรียงลำดับ'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SORT_OPTIONS.map((opt) => (
                    <Chip
                      key={opt.key}
                      size="medium"
                      selected={filters.sortBy === opt.key}
                      onClick={() =>
                        onChange({ sortBy: opt.key as InternshipSortOrder })
                      }
                    >
                      {isEn ? opt.en : opt.th}
                    </Chip>
                  ))}
                  <Chip
                    size="medium"
                    selected={filters.savedOnly}
                    onClick={() => onChange({ savedOnly: !filters.savedOnly })}
                  >
                    {isEn ? 'Saved only' : 'ที่บันทึกไว้'}
                  </Chip>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Active Pink Filter Pills — only shown when filters are applied */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          {selectedCompany && (
            <button
              type="button"
              onClick={() => onChange({ companyId: null })}
              className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold border-none cursor-pointer transition-colors"
            >
              <span className="truncate max-w-[220px]">
                {isEn ? selectedCompany.nameEn : selectedCompany.nameTh}
              </span>
              <X size={14} strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}

          {filters.category !== 'all' && (
            <button
              type="button"
              onClick={() => onChange({ category: 'all' })}
              className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold border-none cursor-pointer transition-colors"
            >
              <span>{getCategoryLabel(filters.category, isEn)}</span>
              <X size={14} strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}

          {filters.workMode !== 'all' && (
            <button
              type="button"
              onClick={() => onChange({ workMode: 'all' })}
              className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold border-none cursor-pointer transition-colors"
            >
              <span>{getWorkModeLabel(filters.workMode)}</span>
              <X size={14} strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}

          {filters.allowance !== 'all' && (
            <button
              type="button"
              onClick={() => onChange({ allowance: 'all' })}
              className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold border-none cursor-pointer transition-colors"
            >
              <span>
                {filters.allowance === 'paid'
                  ? isEn
                    ? 'Paid'
                    : 'มีเบี้ยเลี้ยง'
                  : isEn
                    ? 'Unpaid'
                    : 'ไม่มีเบี้ยเลี้ยง'}
              </span>
              <X size={14} strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}

          {filters.intakePeriod !== 'all' && (
            <button
              type="button"
              onClick={() => onChange({ intakePeriod: 'all' })}
              className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold border-none cursor-pointer transition-colors"
            >
              <span>{getIntakeLabel(filters.intakePeriod, isEn)}</span>
              <X size={14} strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}

          {filters.sortBy !== 'newest' && (
            <button
              type="button"
              onClick={() => onChange({ sortBy: 'newest' })}
              className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold border-none cursor-pointer transition-colors"
            >
              <span>
                {
                  SORT_OPTIONS.find((s) => s.key === filters.sortBy)?.[
                    isEn ? 'en' : 'th'
                  ]
                }
              </span>
              <X size={14} strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}

          {filters.savedOnly && (
            <button
              type="button"
              onClick={() => onChange({ savedOnly: false })}
              className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3.5 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white text-[14px] font-bold border-none cursor-pointer transition-colors"
            >
              <span>{isEn ? 'Saved' : 'ที่บันทึกไว้'}</span>
              <X size={14} strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className="text-[13px] font-bold text-[#6D6D6D] hover:text-[#DE5D8F] underline cursor-pointer border-none bg-transparent ml-1"
          >
            {isEn ? 'Reset filters' : 'ล้างตัวกรอง'}
          </button>
        </div>
      )}
    </div>
  );
}
