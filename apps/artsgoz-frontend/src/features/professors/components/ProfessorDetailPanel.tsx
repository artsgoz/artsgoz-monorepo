import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { Professor } from '../types.js';

interface ProfessorDetailPanelProps {
  professor: Professor;
  onBack: () => void;
  scrollableBody?: boolean;
}

export function ProfessorDetailPanel({
  professor,
  onBack,
  scrollableBody = false,
}: ProfessorDetailPanelProps) {
  const { t, i18n } = useTranslation('student_services');
  const isEn = i18n.language?.startsWith('en');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollableBody && scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [professor.id, scrollableBody]);

  const headlineName =
    isEn && professor.nameEn ? professor.nameEn : professor.nameTh;
  const subName =
    isEn && professor.nameEn
      ? professor.nameTh
      : professor.nameEn && professor.nameEn !== professor.nameTh
        ? professor.nameEn
        : professor.department;

  return (
    <div
      className={`bg-white border border-[#D0D0D1] rounded-xl flex flex-col overflow-hidden w-full min-w-0 ${
        scrollableBody ? 'h-full' : ''
      }`}
    >
      {/* Back button header (pinned) */}
      <div className="flex items-center border-b border-[#ECECEC] shrink-0 px-4 sm:px-8 py-3.5 sm:py-5 min-h-[60px] sm:min-h-[76px]">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center justify-center rounded-full hover:bg-[#F5F5F6] transition-colors border-none bg-transparent cursor-pointer"
          aria-label={t('professors.back')}
          style={{ width: '44px', height: '44px' }}
        >
          <svg
            width="12"
            height="24"
            viewBox="0 0 12 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 20L2 12L10 4"
              stroke="#DE5D8F"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* Content area — only fields present in Excel */}
      <div
        ref={scrollRef}
        className={`flex flex-col px-6 sm:px-10 pb-10 pt-5 min-w-0 gap-6 ${
          scrollableBody
            ? 'flex-1 min-h-0 overflow-y-auto overscroll-contain'
            : ''
        }`}
      >
        {/* Avatar + Name */}
        <div className="flex items-start sm:items-center flex-col sm:flex-row gap-5 sm:gap-8 pt-4">
          <div className="rounded-full shrink-0 bg-[#D9D9D9] w-24 h-24 sm:w-32 sm:h-32" />
          <div className="flex flex-col gap-1.5 min-w-0 text-left">
            <span className="font-[ChulaCharasNew] text-[#DE5D8F] break-words text-[22px] sm:text-[26px] font-bold leading-normal text-left max-w-full">
              {headlineName}
            </span>
            <span className="font-[ChulaCharasNew] text-[#6D6D6D] break-words text-[15px] sm:text-[16px] font-normal leading-normal text-left">
              {subName}
            </span>
          </div>
        </div>

        {/* Info rows (all flush left — renders only non-empty fields) */}
        <div className="flex flex-col mt-2 pt-6 border-t border-[#ECECEC] min-w-0 gap-5">
          {professor.nameTh && (
            <InfoRow
              label={t('professors.name_th_label', {
                defaultValue: isEn ? 'Full Name (Thai)' : 'ชื่อ-นามสกุล (ไทย)',
              })}
              value={professor.nameTh}
            />
          )}
          {professor.nameEn && (
            <InfoRow
              label={t('professors.name_en_label', {
                defaultValue: isEn
                  ? 'Full Name (English)'
                  : 'ชื่อ-นามสกุล (อังกฤษ)',
              })}
              value={professor.nameEn}
            />
          )}
          {professor.abbreviation && (
            <InfoRow
              label={t('professors.abbreviation_label', {
                defaultValue: isEn ? 'Instructor Code' : 'ชื่อย่ออาจารย์',
              })}
              value={professor.abbreviation}
            />
          )}
          {professor.department && (
            <InfoRow
              label={t('professors.department_agency_label', {
                defaultValue: isEn ? 'Department / Affiliation' : 'สังกัดภาควิชา',
              })}
              value={professor.department}
            />
          )}
          {professor.email && (
            <InfoRow
              label={t('professors.email_label', {
                defaultValue: isEn ? 'Email' : 'อีเมล',
              })}
              value={professor.email}
            />
          )}
          {professor.status && (
            <InfoRow
              label={t('professors.status_label', {
                defaultValue: isEn ? 'Status' : 'สถานะ',
              })}
              value={professor.status}
            />
          )}
          {professor.location && (
            <InfoRow
              label={t('professors.location_label', {
                defaultValue: isEn ? 'Office / Location' : 'ห้องพักอาจารย์',
              })}
              value={professor.location}
            />
          )}
          {professor.qualifications && professor.qualifications.length > 0 && (
            <InfoRow
              label={t('professors.qualifications_label', {
                defaultValue: isEn ? 'Qualifications' : 'คุณวุฒิ',
              })}
              value={professor.qualifications.join('\n')}
            />
          )}
          {professor.courses && professor.courses.length > 0 && (
            <InfoRow
              label={t('professors.courses_label', {
                defaultValue: isEn ? 'Courses Taught' : 'รายวิชาที่สอน',
              })}
              value={professor.courses.join('\n')}
            />
          )}
          {professor.achievements && professor.achievements.length > 0 && (
            <InfoRow
              label={t('professors.achievements_label', {
                defaultValue: isEn ? 'Achievements' : 'ผลงานทางวิชาการ',
              })}
              value={professor.achievements.join('\n')}
            />
          )}
        </div>
      </div>
    </div>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex items-start sm:items-baseline flex-col sm:flex-row gap-1 sm:gap-6 min-h-[34px]">
      <div className="flex items-center justify-start text-left shrink-0 sm:w-[200px]">
        <span className="font-[ChulaCharasNew] text-[#DE5D8F] font-bold break-words text-[16px] sm:text-[17px] text-left leading-normal">
          {label}
        </span>
      </div>
      <div className="flex items-center justify-start text-left flex-1 min-w-0">
        <span className="font-[ChulaCharasNew] text-[#000000] break-words whitespace-pre-line text-[15.5px] sm:text-[16px] font-normal text-left leading-normal">
          {value}
        </span>
      </div>
    </div>
  );
}
