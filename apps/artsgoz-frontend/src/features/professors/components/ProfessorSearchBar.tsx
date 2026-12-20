import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SearchInput, SearchFilterButton } from '@artsgoz/design-system';

interface ProfessorSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  /** Width mode: 'full' for page 1 state, 'compact' for split detail view */
  mode?: 'full' | 'compact';
  isFilterOpen?: boolean;
  activeFilterCount?: number;
  onToggleFilter?: () => void;
  filterPopover?: ReactNode;
}

export function ProfessorSearchBar({
  value,
  onChange,
  onSearch,
  isFilterOpen = false,
  activeFilterCount = 0,
  onToggleFilter,
  filterPopover,
}: ProfessorSearchBarProps) {
  const { t } = useTranslation('student_services');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') onSearch();
  };

  return (
    <div className="flex items-center relative gap-[9px] w-full">
      <div className="flex-1 min-w-0">
        <SearchInput
          size="lg"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onClear={() => onChange('')}
          onSearch={onSearch}
          placeholder={t('professors.search_placeholder')}
        />
      </div>

      <div className="relative shrink-0">
        <SearchFilterButton
          onClick={onToggleFilter}
          isOpen={isFilterOpen}
          activeCount={activeFilterCount}
          aria-expanded={isFilterOpen}
          aria-label={t('professors.filter_btn')}
        />
        {filterPopover}
      </div>
    </div>
  );
}
