import { Bookmark, FileText } from 'lucide-react';
import type { CurriculumDocumentItem } from '../types.js';

interface DocumentCardProps {
  document: CurriculumDocumentItem;
  isEn: boolean;
  isSelected?: boolean;
  isCompact?: boolean;
  isBookmarked: boolean;
  onSelect: (document: CurriculumDocumentItem) => void;
  onToggleBookmark: (id: string) => void;
}

export function DocumentCard({
  document: doc,
  isEn,
  isSelected = false,
  isCompact = false,
  isBookmarked,
  onSelect,
  onToggleBookmark,
}: DocumentCardProps) {
  const title = isEn ? doc.titleEn : doc.titleTh;
  const department = isEn ? doc.departmentEn : doc.departmentTh;
  const revision = isEn ? doc.revisionEn : doc.revisionTh;

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onSelect(doc)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(doc);
        }
      }}
      className={`w-full rounded-[12px] px-4 sm:px-6 py-4 min-h-[76px] flex items-center justify-between gap-3 sm:gap-4 cursor-pointer transition-colors duration-200 font-[ChulaCharasNew] outline-none border border-[#ECECEC] shadow-[0_2px_8px_rgba(0,0,0,0.06)] min-w-0 ${
        isSelected ? 'bg-[#EBEBEC]' : 'bg-white hover:bg-[#F5F5F6]'
      }`}
    >
      {/* Left: File icon + Title/Department */}
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <div
          aria-hidden="true"
          className="w-[40px] h-[40px] rounded-[10px] bg-[#F2F2F3] text-[#545455] flex items-center justify-center shrink-0"
        >
          <FileText size={19} strokeWidth={1.8} />
        </div>

        <div className="flex flex-col justify-center min-w-0 gap-[2px]">
          <h2 className="m-0 text-[16px] sm:text-[17px] font-bold leading-normal py-0.5 text-[#000000] truncate">
            {title}
          </h2>
          <p className="m-0 text-[13.5px] sm:text-[14px] font-normal leading-normal text-[#6D6D6D] truncate">
            {department} · {revision}
          </p>
        </div>
      </div>

      {/* Right: PDF Badge + Yellow Bookmark Button */}
      <div className="flex items-center gap-2 shrink-0">
        {!isCompact && (
          <span className="hidden sm:inline-flex items-center justify-center bg-[#E57DA5] text-white font-bold text-[12px] leading-none px-2.5 py-1 rounded-full whitespace-nowrap">
            {doc.fileFormat}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(doc.id);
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
          className="w-[34px] h-[34px] rounded-[8px] bg-[#F8C135] hover:bg-[#E5AD22] active:scale-95 text-white flex items-center justify-center border-none cursor-pointer transition-all shrink-0"
        >
          <Bookmark
            size={16}
            strokeWidth={2}
            fill={isBookmarked ? '#FFFFFF' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>
    </article>
  );
}
