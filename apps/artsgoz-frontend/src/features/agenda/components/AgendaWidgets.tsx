import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { buildAgendaData } from '../hooks/useAgenda.js';
import { getDaysInMonth } from '../constants.js';
import { TodayFocusPanel } from './TodayFocusPanel.js';
import { MiniCalendarPanel } from './MiniCalendarPanel.js';

interface AgendaWidgetsProps {
  layout?: 'horizontal' | 'stacked';
  hideHeader?: boolean;
}

/**
 * AgendaWidgets — owns month/date state and composes the iOS-styled
 * agenda focus card and monthly calendar card.
 */
export function AgendaWidgets({
  layout = 'horizontal',
  hideHeader = false,
}: AgendaWidgetsProps = {}) {
  const { t } = useTranslation('home');

  const now = new Date();
  const [displayYear, setDisplayYear] = useState(now.getFullYear());
  const [displayMonth, setDisplayMonth] = useState(now.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(now.getDate());

  const prevMonth = useCallback(() => {
    setDisplayMonth((m) => {
      const nextM = m === 1 ? 12 : m - 1;
      const nextY = m === 1 ? displayYear - 1 : displayYear;
      if (m === 1) setDisplayYear(nextY);
      const maxDay = getDaysInMonth(nextY, nextM);
      setSelectedDate((d) => Math.min(d, maxDay));
      return nextM;
    });
  }, [displayYear]);

  const nextMonth = useCallback(() => {
    setDisplayMonth((m) => {
      const nextM = m === 12 ? 1 : m + 1;
      const nextY = m === 12 ? displayYear + 1 : displayYear;
      if (m === 12) setDisplayYear(nextY);
      const maxDay = getDaysInMonth(nextY, nextM);
      setSelectedDate((d) => Math.min(d, maxDay));
      return nextM;
    });
  }, [displayYear]);

  const selectFullDate = useCallback((year: number, month: number, day: number) => {
    setDisplayYear(year);
    setDisplayMonth(month);
    setSelectedDate(day);
  }, []);

  const goToToday = useCallback(() => {
    const today = new Date();
    setDisplayYear(today.getFullYear());
    setDisplayMonth(today.getMonth() + 1);
    setSelectedDate(today.getDate());
  }, []);

  const data = buildAgendaData(
    displayYear,
    displayMonth,
    selectedDate,
    prevMonth,
    nextMonth,
    setSelectedDate,
    selectFullDate,
    goToToday,
  );

  const isStacked = layout === 'stacked';

  return (
    <div className={`w-full flex flex-col ${isStacked ? 'gap-5' : 'gap-8'} select-none relative font-serif`}>
      {/* Section Header */}
      {!hideHeader && (
        <div className="flex flex-col gap-2 relative z-10">
          <h2 className="font-serif text-[32px] sm:text-[40px] lg:text-[48px] font-bold leading-[1.15] text-[#1A1C1C]">
            {t('agenda.title')}
          </h2>
          <p className="font-serif text-[16px] leading-[26px] text-[#6D6D6D]">
            {t('agenda.description')}
          </p>
        </div>
      )}

      {/* Layout: Horizontal 2-column split OR Stacked vertical column (Left sidebar of HomePage) */}
      <div
        className={
          isStacked
            ? 'flex flex-col gap-5 relative z-10 w-full'
            : 'grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 lg:gap-8 items-stretch relative z-10'
        }
      >
        {/* iOS Calendar Widget (Selected Day + Upcoming Days) */}
        <div
          className={`rounded-[24px] border border-[#EBEBED] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col ${
            isStacked ? '' : 'min-h-[420px] lg:min-h-[460px]'
          }`}
        >
          <TodayFocusPanel data={data} compact={isStacked} />
        </div>

        {/* iOS Monthly Calendar */}
        <div
          className={`rounded-[24px] border border-[#EBEBED] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col ${
            isStacked ? '' : 'min-h-[420px] lg:min-h-[460px]'
          }`}
        >
          <MiniCalendarPanel data={data} />
        </div>
      </div>
    </div>
  );
}
