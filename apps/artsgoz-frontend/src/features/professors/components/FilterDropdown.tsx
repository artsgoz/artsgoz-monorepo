import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Check } from 'lucide-react';

interface FilterDropdownProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  compact?: boolean;
}

export function FilterDropdown({
  label,
  options,
  value,
  onChange,
  compact = false,
}: FilterDropdownProps) {
  const { t } = useTranslation('student_services');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isFiltered = Boolean(value && !value.endsWith('.all'));
  const displayText = isFiltered ? t(value) : label;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={`flex items-center justify-between border cursor-pointer transition-all duration-300 ease-out font-[ChulaCharasNew] font-bold shadow-2xs ${
          compact
            ? 'h-[34px] px-3 gap-1.5 rounded-[8px] text-[13.5px] min-w-[120px] max-w-[185px]'
            : 'h-[38px] px-4 gap-2.5 rounded-[10px] text-[15px] min-w-[160px] max-w-[240px]'
        } ${
          isFiltered || isOpen
            ? 'bg-[#FCEFF4] border-[#DE5D8F] text-[#DE5D8F]'
            : 'bg-white border-[#DFDFE0] text-[#404041] hover:border-[#BBBBBB] hover:bg-[#F7F8F9]'
        }`}
        title={displayText}
      >
        <span className="truncate">{displayText}</span>
        <ChevronDown
          size={compact ? 13 : 15}
          className={`shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          } ${isFiltered || isOpen ? 'text-[#DE5D8F]' : 'text-[#6D6D6D]'}`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute top-[calc(100%+6px)] right-0 z-50 bg-white border border-[#DFDFE0] rounded-[12px] shadow-lg min-w-[210px] max-h-[280px] overflow-y-auto py-1.5"
        >
          {options.map((option) => {
            const isSelected = value === option;
            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-2 text-[14px] font-[ChulaCharasNew] flex items-center justify-between gap-3 transition-colors border-none cursor-pointer ${
                  isSelected
                    ? 'bg-[#FCEFF4]/70 text-[#DE5D8F] font-bold'
                    : 'bg-transparent text-[#404041] font-normal hover:bg-[#F5F5F6]'
                }`}
              >
                <span className="truncate">{t(option)}</span>
                {isSelected && (
                  <Check size={14} className="shrink-0 text-[#DE5D8F]" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
