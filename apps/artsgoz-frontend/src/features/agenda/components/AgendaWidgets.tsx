import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { cmsApi, type CalendarEventApiItem } from '../../../api/index.js';
import { buildAgendaData } from '../hooks/useAgenda.js';
import {
  formatDateKey,
  getDaysInMonth,
  type CalendarEvent,
} from '../constants.js';
import { TodayFocusPanel } from './TodayFocusPanel.js';
import { MiniCalendarPanel } from './MiniCalendarPanel.js';

const TAG_COLOR_MAP: Record<string, string> = {
  important: '#DE5D8F',
  academic: '#3B82F6',
  meeting: '#8B5CF6',
  activity: '#10B981',
};

function mapApiEventsByDate(
  items: CalendarEventApiItem[],
): Record<string, CalendarEvent[]> {
  const now = new Date();
  const todayKey = formatDateKey(now);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tomorrowKey = formatDateKey(tomorrow);

  const grouped: Record<string, CalendarEvent[]> = {};
  for (const item of items) {
    const key = (item.date || '').slice(0, 10);
    if (!key) continue;
    const tags: CalendarEvent['tags'] = [];
    if (key === todayKey) tags.push('today');
    else if (key === tomorrowKey) tags.push('tomorrow');
    if (item.tag === 'important') tags.push('important');

    const timeRange =
      item.startTime && item.endTime
        ? `${item.startTime} – ${item.endTime} น.`
        : item.startTime
          ? `${item.startTime} น.`
          : 'ตลอดวัน';

    const mapped: CalendarEvent = {
      id: item.id,
      title: item.title,
      titleEn: item.titleEn || item.title,
      time: timeRange,
      location: item.location || 'คณะอักษรศาสตร์ จุฬาฯ',
      color: TAG_COLOR_MAP[item.tag] || '#DE5D8F',
      tags,
    };
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(mapped);
  }
  return grouped;
}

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

  const [displayYear, setDisplayYear] = useState(() => new Date().getFullYear());
  const [displayMonth, setDisplayMonth] = useState(() => new Date().getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(() => new Date().getDate());
  const [apiEventsByDate, setApiEventsByDate] = useState<
    Record<string, CalendarEvent[]> | null
  >(null);

  useEffect(() => {
    let active = true;
    void cmsApi
      .getEvents()
      .then((res) => {
        if (!active || !Array.isArray(res.data) || res.data.length === 0) return;
        setApiEventsByDate(mapApiEventsByDate(res.data));
      })
      .catch(() => {
        // Keep mock events fallback when backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const prevMonth = () => {
    const nextM = displayMonth === 1 ? 12 : displayMonth - 1;
    const nextY = displayMonth === 1 ? displayYear - 1 : displayYear;
    const maxDay = getDaysInMonth(nextY, nextM);
    setDisplayYear(nextY);
    setDisplayMonth(nextM);
    setSelectedDate((d) => Math.min(d, maxDay));
  };

  const nextMonth = () => {
    const nextM = displayMonth === 12 ? 1 : displayMonth + 1;
    const nextY = displayMonth === 12 ? displayYear + 1 : displayYear;
    const maxDay = getDaysInMonth(nextY, nextM);
    setDisplayYear(nextY);
    setDisplayMonth(nextM);
    setSelectedDate((d) => Math.min(d, maxDay));
  };

  const selectFullDate = (year: number, month: number, day: number) => {
    setDisplayYear(year);
    setDisplayMonth(month);
    setSelectedDate(day);
  };

  const goToToday = () => {
    const today = new Date();
    setDisplayYear(today.getFullYear());
    setDisplayMonth(today.getMonth() + 1);
    setSelectedDate(today.getDate());
  };

  const data = buildAgendaData(
    displayYear,
    displayMonth,
    selectedDate,
    prevMonth,
    nextMonth,
    setSelectedDate,
    selectFullDate,
    goToToday,
    apiEventsByDate,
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
