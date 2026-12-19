import { useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useDragToScroll } from '../../../hooks/useDragToScroll.js';
import { MOCK_CLUBS } from '../constants.js';
import type { Club } from '../types.js';

interface ClubSelectorProps {
  clubs?: Club[];
}

export function ClubSelector({ clubs = MOCK_CLUBS }: ClubSelectorProps) {
  const { t } = useTranslation('clubs');
  const [searchParams, setSearchParams] = useSearchParams();
  const activeId = searchParams.get('id') || clubs[0]?.id || 'club-04';
  const {
    ref: scrollContainerRef,
    isDragging,
    dragHandlers,
  } = useDragToScroll<HTMLDivElement>();

  const handleSelectClub = (id: string) => {
    setSearchParams(
      (prev) => {
        prev.set('id', id);
        return prev;
      },
      { replace: true },
    );
    const element = document.getElementById(`selector-item-${id}`);
    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 360;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="relative w-full py-6 select-none font-serif">
      {/* Left Scroll Control */}
      <button
        type="button"
        onClick={() => scroll('left')}
        className="absolute left-[-12px] top-[42%] -translate-y-1/2 z-20 hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-white hover:bg-[#F5F5F6] shadow-md border border-[#ECECEC] active:scale-95 transition-all text-[#404041] hover:text-black cursor-pointer"
        aria-label="Scroll left"
      >
        <ChevronLeft size={20} strokeWidth={2.5} />
      </button>

      {/* Edge Fade Overlays */}
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-white to-transparent pointer-events-none z-10 hidden md:block" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-white to-transparent pointer-events-none z-10 hidden md:block" />

      {/* Horizontal Club Strip — enlarged circles with grab-and-drag scrolling */}
      <div
        ref={scrollContainerRef}
        {...dragHandlers}
        className={`flex flex-row gap-6 sm:gap-8 overflow-x-auto pt-2 pb-4 px-4 md:px-10 w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab snap-x scroll-smooth'
        }`}
      >
        {clubs.map((club) => {
          const isActive = club.id === activeId || club.slug === activeId;
          const translatedName = club.isRaw ? club.nameKey : t(club.nameKey);
          return (
            <button
              key={club.id}
              type="button"
              draggable={false}
              id={`selector-item-${club.id}`}
              onClick={() => handleSelectClub(club.id)}
              className={`flex flex-col items-center gap-3 shrink-0 snap-center group focus:outline-none border-none bg-transparent w-[124px] sm:w-[144px] md:w-[156px] ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {/* Large Circular Avatar (112px–144px so logos/photos are clearly visible) */}
              <div
                className={`w-[112px] h-[112px] sm:w-[132px] sm:h-[132px] md:w-[144px] md:h-[144px] rounded-full overflow-hidden transition-all duration-200 relative flex items-center justify-center bg-[#D9D9D9] ${
                  isActive
                    ? 'border-[3px] border-[#DE5D8F] shadow-md'
                    : 'border-2 border-[#DFDFE0] group-hover:border-[#8B8B8C]'
                }`}
              >
                {club.imageUrl ? (
                  <img
                    src={club.imageUrl}
                    alt={translatedName}
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#D9D9D9]" />
                )}
              </div>

              {/* Club Title */}
              <span
                className={`text-[15px] sm:text-[16px] text-center font-serif leading-snug py-0.5 w-full line-clamp-2 transition-colors ${
                  isActive
                    ? 'text-[#DE5D8F] font-bold'
                    : 'text-[#2B2B2B] font-medium group-hover:text-black'
                }`}
              >
                {translatedName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right Scroll Control */}
      <button
        type="button"
        onClick={() => scroll('right')}
        className="absolute right-[-12px] top-[42%] -translate-y-1/2 z-20 hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-white hover:bg-[#F5F5F6] shadow-md border border-[#ECECEC] active:scale-95 transition-all text-[#404041] hover:text-black cursor-pointer"
        aria-label="Scroll right"
      >
        <ChevronRight size={20} strokeWidth={2.5} />
      </button>
    </div>
  );
}
