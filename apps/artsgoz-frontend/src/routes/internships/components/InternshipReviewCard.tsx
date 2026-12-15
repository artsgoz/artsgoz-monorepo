import { Bookmark, Star } from 'lucide-react';
import type { InternshipReviewItem } from '../internshipsData.js';

interface InternshipReviewCardProps {
  review: InternshipReviewItem;
  title: string;
  company: string;
  excerpt: string;
  isEn: boolean;
  isSelected: boolean;
  isBookmarked: boolean;
  compact?: boolean;
  onSelect: (id: string) => void;
  onToggleBookmark: (id: string, e: React.MouseEvent) => void;
}

export function ReviewStarRating({
  rating,
  size = 16,
}: {
  rating: number;
  size?: number;
}) {
  return (
    <div
      className="inline-flex items-center gap-1"
      aria-label={`${rating.toFixed(1)} out of 5`}
    >
      <div className="inline-flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className="text-[#F8C135] shrink-0"
            fill={star <= rating ? '#F8C135' : 'none'}
            strokeWidth={1.8}
          />
        ))}
      </div>
      <span className="font-[ChulaCharasNew] font-bold text-[15px] text-[#6D6D6D] ml-1.5 leading-none">
        {rating.toFixed(1)}/5
      </span>
    </div>
  );
}

export function InternshipReviewCard({
  review,
  title,
  company,
  excerpt,
  isEn,
  isSelected,
  isBookmarked,
  compact = false,
  onSelect,
  onToggleBookmark,
}: InternshipReviewCardProps) {
  const reviewer = isEn ? review.reviewerDisplayEn : review.reviewerDisplayTh;
  const dateText = isEn ? review.reviewDateEn : review.reviewDateTh;

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onSelect(review.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(review.id);
        }
      }}
      aria-pressed={isSelected}
      className={`relative overflow-visible rounded-[10px] border-none transition-colors cursor-pointer text-left w-full min-w-0 font-[ChulaCharasNew] shadow-[-3px_2px_6px_rgba(0,0,0,0.18)] ${
        compact ? 'px-4 pt-4 pb-4' : 'px-5 sm:px-6 pt-5 pb-5 sm:pb-6'
      } ${isSelected ? 'bg-[#E2E2E3]' : 'bg-[#F7F8F9] hover:bg-[#ECECEC]'}`}
    >
      <div className={`flex items-start ${compact ? 'gap-3.5' : 'gap-4 sm:gap-6'}`}>
        {/* Left Avatar (intentionally protruding above top border per Figma 9205:30015) + Reviewer Meta */}
        <div
          className={`flex flex-col items-center text-center shrink-0 ${
            compact ? 'w-[82px]' : 'w-[104px] sm:w-[136px]'
          }`}
        >
          <div
            aria-hidden="true"
            className={`rounded-full bg-[#D9D9D9] shrink-0 ${
              compact
                ? 'w-[76px] h-[76px] -mt-[30px]'
                : 'w-[100px] h-[100px] sm:w-[132px] sm:h-[132px] -mt-[38px] sm:-mt-[46px]'
            }`}
          />
          <span
            className={`font-bold text-[#1A1C1C] leading-snug mt-2.5 break-words w-full ${
              compact ? 'text-[12.5px] line-clamp-2' : 'text-[13.5px]'
            }`}
          >
            {reviewer}
          </span>
          <span className="text-[12px] sm:text-[12.5px] text-[#545455] leading-snug mt-0.5">
            {isEn ? dateText : `รีวิวเมื่อ ${dateText}`}
          </span>
        </div>

        {/* Right Content matching Figma 9205:30015 with normalized site typography */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top row: Stars + Yellow Bookmark button */}
          <div className="flex items-start justify-between gap-2">
            <div className="pt-1">
              <ReviewStarRating rating={review.rating} size={compact ? 15 : 16} />
            </div>

            <button
              type="button"
              onClick={(e) => onToggleBookmark(review.id, e)}
              aria-pressed={isBookmarked}
              aria-label={
                isBookmarked
                  ? isEn
                    ? 'Remove saved review'
                    : 'ยกเลิกการบันทึกรีวิว'
                  : isEn
                    ? 'Save review'
                    : 'บันทึกรีวิว'
              }
              className="w-[34px] h-[34px] rounded-[8px] bg-[#F8C135] hover:bg-[#E2B030] active:scale-95 text-white border-none cursor-pointer flex items-center justify-center transition-all shrink-0"
            >
              <Bookmark
                size={16}
                strokeWidth={2}
                fill={isBookmarked ? '#FFFFFF' : 'none'}
              />
            </button>
          </div>

          {/* Position Title & Company — constant 18px / 14.5px matching InternshipCard */}
          <h3 className="m-0 font-bold text-[18px] text-[#000000] leading-normal py-0.5 mt-1.5 break-words">
            {title}
          </h3>
          <p className="m-0 text-[14.5px] text-[#404041] leading-normal">
            {company}
          </p>

          {/* Review Excerpt + Read More cue */}
          <p className="m-0 text-[14.5px] text-[#262626] leading-relaxed mt-2.5 line-clamp-3 break-words">
            {excerpt}
          </p>

          <div className="flex justify-end mt-1.5">
            <span className="text-[13.5px] text-[#6D6D6D] font-normal">
              {isEn ? 'Read more...' : 'อ่านต่อ...'}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
