import { Bookmark } from 'lucide-react';
import {
  formatDeadline,
  getAllowanceShortLabel,
  getCategoryLabel,
  getWorkModeLabel,
} from '../data.js';
import type { CompanyProfile, InternshipPosition } from '../types.js';

interface InternshipCardProps {
  position: InternshipPosition;
  company?: CompanyProfile;
  isEn: boolean;
  isSelected?: boolean;
  isCompact?: boolean;
  isBookmarked: boolean;
  onSelect: (position: InternshipPosition) => void;
  onToggleBookmark: (id: string) => void;
}

export function InternshipCard({
  position,
  company,
  isEn,
  isSelected = false,
  isCompact = false,
  isBookmarked,
  onSelect,
  onToggleBookmark,
}: InternshipCardProps) {
  const title = isEn
    ? position.cardTitleEn || position.titleEn
    : position.cardTitleTh || position.titleTh;
  const companyName = company
    ? isEn
      ? company.nameEn
      : company.nameTh
    : isEn
      ? 'Partner Organization'
      : 'หน่วยงานพันธมิตร';
  const categoryLabel = getCategoryLabel(position.category, isEn);
  const allowanceText = getAllowanceShortLabel(
    position.allowanceType,
    position.allowanceDetailTh,
    position.allowanceDetailEn,
    isEn,
  );
  const workModeText = getWorkModeLabel(position.workMode);
  const jobTypeText = isEn
    ? position.jobTypeEn || 'Internship'
    : position.jobTypeTh || 'ฝึกงาน';
  const deadlineText = formatDeadline(position.deadline, isEn);
  const previewImage = position.thumbnail || company?.logoUrl;

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onSelect(position)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(position);
        }
      }}
      className={`w-full rounded-[12px] px-5 sm:px-6 py-4 sm:py-5 min-h-[136px] flex flex-col sm:flex-row sm:items-stretch justify-between gap-4 sm:gap-6 cursor-pointer transition-colors duration-200 font-serif group outline-none border border-[#ECECEC] shadow-[0_2px_8px_rgba(0,0,0,0.06)] ${
        isSelected ? 'bg-[#EBEBEC]' : 'bg-white hover:bg-[#F5F5F6]'
      }`}
    >
      {/* Left/Center Content Column — constant font size & height in both full and compact mode */}
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
        {/* Top Row: Title + Company (Left) | Pink Category Pill + Yellow Bookmark (Right) */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-[19px] font-bold leading-normal py-0.5 truncate text-[#000000]">
              {title}
            </h2>
            <p className="m-0 text-[15.5px] font-normal leading-normal text-[#404041] truncate">
              {companyName}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 pt-0.5">
            <span className="inline-flex items-center justify-center bg-[#E57DA5] text-white font-bold text-[13.5px] leading-none px-3 py-1.5 rounded-full whitespace-nowrap">
              {categoryLabel}
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleBookmark(position.id);
              }}
              aria-pressed={isBookmarked}
              aria-label={
                isBookmarked
                  ? isEn
                    ? `Remove ${title} from saved`
                    : `ยกเลิกบันทึก ${title}`
                  : isEn
                    ? `Save ${title}`
                    : `บันทึก ${title}`
              }
              className="w-[34px] h-[34px] rounded-[8px] bg-[#F8C135] hover:bg-[#E5AD22] active:scale-95 text-white flex items-center justify-center border-none cursor-pointer transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA5582]"
            >
              <Bookmark
                size={16}
                strokeWidth={2}
                fill={isBookmarked ? '#FFFFFF' : 'none'}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Bottom Row: Allowance + Work Mode + Type (Left) | Green Deadline (Right) */}
        <div className="flex items-center justify-between gap-x-4 gap-y-1.5 flex-wrap">
          <div className="flex items-center flex-wrap gap-x-4 sm:gap-x-5 gap-y-1 text-[15px] leading-normal text-[#545455]">
            <span>{allowanceText}</span>
            <span>{workModeText}</span>
            <span>{jobTypeText}</span>
          </div>

          <span className="text-[15px] leading-normal text-[#38870A] whitespace-nowrap">
            {position.deadline
              ? isEn
                ? `Deadline ${deadlineText}`
                : `ปิดรับสมัคร ${deadlineText}`
              : deadlineText}
          </span>
        </div>
      </div>

      {/* Right Gray Placeholder / Thumbnail — hidden on desktop split mode so narrowed cards stay uncluttered */}
      <div
        className={`rounded-[10px] bg-[#D9D9D9]/55 shrink-0 overflow-hidden self-center ${
          isCompact
            ? 'hidden sm:block lg:hidden w-[124px] h-[98px]'
            : 'w-full sm:w-[144px] h-[120px] sm:h-[108px]'
        }`}
      >
        {previewImage && (
          <img
            src={previewImage}
            alt={companyName}
            className="w-full h-full object-cover"
          />
        )}
      </div>
    </article>
  );
}
