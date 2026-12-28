import { useTranslation } from 'react-i18next';
import { AgendaData } from '../hooks/useAgenda.js';
import {
  EN_DAYS_SHORT,
  EN_MONTHS,
  EN_MONTHS_SHORT,
  THAI_DAYS_SHORT,
  THAI_MONTHS_SHORT,
} from '../constants.js';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MiniCalendarPanelProps {
  data: AgendaData;
}

const EN_WEEKDAYS_MIN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function MiniCalendarPanel({ data }: MiniCalendarPanelProps) {
  const { i18n } = useTranslation('home');
  const isEn = i18n.language?.startsWith('en');

  const {
    monthNameThai,
    buddhistYear,
    calendarDays,
    daysOfWeek,
    prevMonth,
    nextMonth,
    selectedDate,
    setSelectedDate,
    goToToday,
    eventsByDateKey,
    getDateKey,
    todayDate,
    todayMonth,
    todayYear,
    month,
    year,
  } = data;

  const isCurrentMonth = month === todayMonth && year === todayYear;
  const isViewingToday = isCurrentMonth && selectedDate === todayDate;

  const selectedObj = new Date(year, month - 1, selectedDate);
  const selectedDow = selectedObj.getDay();

  const selectedHeaderLabel = isEn
    ? `${EN_DAYS_SHORT[selectedDow]}, ${EN_MONTHS_SHORT[month]} ${selectedDate}`
    : `${THAI_DAYS_SHORT[selectedDow]} ${selectedDate} ${THAI_MONTHS_SHORT[month]} ${buddhistYear}`;

  const monthTitle = isEn
    ? `${EN_MONTHS[month]} ${year}`
    : `${monthNameThai} ${buddhistYear}`;

  const weekdayLabels = isEn ? EN_WEEKDAYS_MIN : daysOfWeek;

  // Group calendar cells into week rows (7 days each) for crisp iOS hairline row dividers
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < calendarDays.length; i += 7) {
    weeks.push(calendarDays.slice(i, i + 7));
  }

  return (
    <div className="flex flex-col h-full bg-white select-none font-serif">
      {/* Top Selected Date Bar (matches iOS / rounded calendar top strip) */}
      <div className="flex items-center justify-between gap-3 px-5 sm:px-6 pt-5 pb-4 border-b border-[#EFEFF1]">
        <span className="font-serif text-[20px] sm:text-[22px] font-bold text-[#1A1C1C] leading-tight">
          {selectedHeaderLabel}
        </span>

        <button
          type="button"
          onClick={goToToday}
          disabled={isViewingToday}
          className={`font-serif text-[13px] sm:text-[14px] font-bold px-3 py-1 rounded-full transition-colors ${
            isViewingToday
              ? 'text-[#B5B5BA] cursor-default'
              : 'text-[#DE5D8F] hover:bg-[#F5F5F6] cursor-pointer'
          }`}
        >
          {isEn ? 'Today' : 'วันนี้'}
        </button>
      </div>

      {/* Month & Year Navigation Row */}
      <div className="flex items-center justify-between px-5 sm:px-6 pt-4 pb-2">
        <span className="font-serif text-[16px] sm:text-[17px] font-bold text-[#1A1C1C]">
          {monthTitle}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#303030] hover:bg-[#F5F5F6] transition-colors cursor-pointer active:scale-95"
            aria-label={isEn ? 'Previous Month' : 'เดือนก่อนหน้า'}
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#303030] hover:bg-[#F5F5F6] transition-colors cursor-pointer active:scale-95"
            aria-label={isEn ? 'Next Month' : 'เดือนถัดไป'}
          >
            <ChevronRight className="w-5 h-5" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Days of Week Header Row */}
      <div className="grid grid-cols-7 text-center px-4 sm:px-5 pt-2 pb-2">
        {weekdayLabels.map((day, idx) => (
          <span
            key={idx}
            className={`font-serif text-[12px] sm:text-[13px] font-bold ${
              idx === 0 || idx === 6 ? 'text-[#A0A0A6]' : 'text-[#6D6D6D]'
            }`}
          >
            {day}
          </span>
        ))}
      </div>

      {/* Calendar Weeks Grid with iOS Hairline Row Dividers */}
      <div className="flex-1 flex flex-col justify-between px-4 sm:px-5 pb-5">
        {weeks.map((week, weekIdx) => (
          <div
            key={weekIdx}
            className="grid grid-cols-7 text-center border-t border-[#F1F1F3] pt-2 pb-1"
          >
            {week.map((day, colIdx) => {
              if (day === null) {
                return <div key={colIdx} className="h-[44px] sm:h-[48px]" />;
              }

              const dateKey = getDateKey(day);
              const hasEvents = (eventsByDateKey[dateKey]?.length ?? 0) > 0;
              const isSelected = selectedDate === day;
              const isToday = isCurrentMonth && day === todayDate;
              const isWeekend = colIdx === 0 || colIdx === 6;

              return (
                <div
                  key={colIdx}
                  className="flex flex-col items-center justify-start"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedDate(day)}
                    aria-pressed={isSelected}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-serif text-[15px] sm:text-[16px] leading-none transition-colors cursor-pointer focus:outline-none ${
                      isSelected
                        ? 'bg-[#DE5D8F] text-white font-bold shadow-[0_2px_8px_rgba(222,93,143,0.32)]'
                        : isToday
                        ? 'border-[1.5px] border-[#DE5D8F] text-[#DE5D8F] font-bold hover:bg-[#F5F5F6]'
                        : isWeekend
                        ? 'text-[#9A9AA0] font-normal hover:bg-[#F5F5F6]'
                        : 'text-[#1A1C1C] font-medium hover:bg-[#F5F5F6]'
                    }`}
                  >
                    {day}
                  </button>

                  {/* iOS Event Indicator Dot */}
                  <div className="h-2 flex items-center justify-center mt-0.5">
                    {hasEvents && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-[#E992B4]' : 'bg-[#DE5D8F]'
                        }`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
