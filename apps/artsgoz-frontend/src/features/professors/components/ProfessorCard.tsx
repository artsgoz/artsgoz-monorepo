import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import type { Professor } from '../types.js';

interface ProfessorCardProps {
  professor: Professor;
  isSelected?: boolean;
  onClick: (professor: Professor) => void;
}

export function ProfessorCard({
  professor,
  isSelected = false,
  onClick,
}: ProfessorCardProps) {
  const { i18n } = useTranslation('student_services');
  const isEn = i18n.language?.startsWith('en');

  const primaryName = isEn && professor.nameEn ? professor.nameEn : professor.nameTh;
  const secondaryName =
    isEn && professor.nameEn
      ? professor.nameTh
      : professor.nameEn && professor.nameEn !== professor.nameTh
        ? professor.nameEn
        : '';
  const subtitleText = [secondaryName, professor.department]
    .filter(Boolean)
    .join(' · ');

  return (
    <button
      type="button"
      onClick={() => onClick(professor)}
      className="w-full text-left border-none bg-transparent p-0 cursor-pointer group rounded-[10px] outline-none focus:outline-none"
    >
      <div
        className={`w-full rounded-[10px] flex items-center px-6 py-4 gap-4 min-h-[72px] transition-colors duration-200 min-w-0 border border-[#ECECEC] shadow-[0_2px_8px_rgba(0,0,0,0.06)] ${
          isSelected ? 'bg-[#EBEBEC]' : 'bg-white hover:bg-[#F5F5F6]'
        }`}
      >
        <div className="flex items-center justify-between w-full gap-2 min-w-0">
          <div className="flex items-center gap-4 min-w-0">
            {/* Avatar placeholder — plain 40×40 grey circle */}
            <div className="rounded-full shrink-0 w-[40px] h-[40px] bg-[#626262]" />

            {/* Name and department — constant 16px / 14px font size */}
            <div className="flex flex-col justify-center min-w-0 gap-[3px]">
              <span
                className={`font-[ChulaCharasNew] text-[16px] leading-[1.5] truncate text-[#000000] ${
                  isSelected ? 'font-bold' : 'font-normal'
                }`}
              >
                {primaryName}
              </span>
              <span className="font-[ChulaCharasNew] text-[14px] text-[#6D6D6D] leading-[1.5] truncate">
                {subtitleText}
              </span>
            </div>
          </div>

          <ChevronRight
            size={16}
            className={`shrink-0 transition-all duration-200 ${
              isSelected
                ? 'text-[#545455] opacity-100 translate-x-0.5'
                : 'text-[#99999A] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5'
            }`}
          />
        </div>
      </div>
    </button>
  );
}
