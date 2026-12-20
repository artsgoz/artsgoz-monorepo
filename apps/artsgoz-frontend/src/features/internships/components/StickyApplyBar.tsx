import { Bookmark, Send } from 'lucide-react';

interface StickyApplyBarProps {
  isEn: boolean;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onApplyClick: () => void;
}

export function StickyApplyBar({
  isEn,
  isBookmarked,
  onToggleBookmark,
  onApplyClick,
}: StickyApplyBarProps) {
  return (
    <div
      role="region"
      aria-label={isEn ? 'Quick apply actions' : 'แถบสมัครฝึกงานด่วน'}
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-[#E5E5E6] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.08)] font-[ChulaCharasNew]"
    >
      <div className="max-w-[640px] mx-auto flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleBookmark}
          aria-pressed={isBookmarked}
          aria-label={
            isBookmarked
              ? isEn
                ? 'Remove from saved'
                : 'ยกเลิกการบันทึก'
              : isEn
                ? 'Save position'
                : 'บันทึกตำแหน่งนี้'
          }
          className={`min-w-[48px] min-h-[48px] rounded-[10px] flex items-center justify-center border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA5582] focus-visible:ring-offset-2 ${
            isBookmarked
              ? 'bg-[#FCEFF4] text-[#9E3560] border-[#CA5582]'
              : 'bg-[#F7F8F9] text-[#404041] border-[#D0D0D1]'
          }`}
        >
          <Bookmark
            size={20}
            fill={isBookmarked ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={onApplyClick}
          className="flex-1 min-h-[48px] px-5 rounded-[10px] bg-[#CA5582] hover:bg-[#B2416D] active:scale-[0.99] text-white text-[16px] font-bold border-none cursor-pointer inline-flex items-center justify-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA5582] focus-visible:ring-offset-2"
        >
          <Send size={17} aria-hidden="true" />
          <span>{isEn ? 'Apply Now' : 'สมัครฝึกงาน'}</span>
        </button>
      </div>
    </div>
  );
}
