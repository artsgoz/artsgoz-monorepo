import { useTranslation } from 'react-i18next';
import { AgendaData } from '../hooks/useAgenda.js';
import {
  CalendarEvent,
  toBuddhistYear,
  THAI_MONTHS,
  THAI_MONTHS_SHORT,
  THAI_DAYS_FULL,
  EN_MONTHS,
  EN_MONTHS_SHORT,
  EN_DAYS_FULL,
  formatDateKey,
} from '../constants.js';

interface TodayFocusPanelProps {
  data: AgendaData;
  compact?: boolean;
}

interface UpcomingGroup {
  dateKey: string;
  year: number;
  month: number;
  day: number;
  headerLabel: string;
  events: CalendarEvent[];
}

export function TodayFocusPanel({ data, compact = false }: TodayFocusPanelProps) {
  const { i18n } = useTranslation('home');
  const isEn = i18n.language?.startsWith('en');

  const {
    year,
    month,
    selectedDate,
    todayDate,
    todayMonth,
    todayYear,
    eventsByDateKey,
    getDateKey,
    selectFullDate,
  } = data;

  const selectedObj = new Date(year, month - 1, selectedDate);
  const selectedDow = selectedObj.getDay();
  const selectedKey = getDateKey(selectedDate);
  const todayObj = new Date(todayYear, todayMonth - 1, todayDate);
  const todayKey = formatDateKey(todayObj);
  const tomorrowObj = new Date(todayYear, todayMonth - 1, todayDate + 1);
  const tomorrowKey = formatDateKey(tomorrowObj);

  const isSelectedToday = selectedKey === todayKey;

  const weekdayLabel = isEn
    ? EN_DAYS_FULL[selectedDow].toUpperCase()
    : `วัน${THAI_DAYS_FULL[selectedDow]}`;

  const monthYearLabel = isEn
    ? `${EN_MONTHS[month]} ${year}`
    : `${THAI_MONTHS[month]} ${toBuddhistYear(year)}`;

  const eventsOnSelectedDate: CalendarEvent[] = eventsByDateKey[selectedKey] || [];

  // Build upcoming date groups after the selected date (fallback to after today if none after selected)
  const sortedEntries = Object.entries(eventsByDateKey)
    .filter(([, evs]) => evs.length > 0)
    .sort(([a], [b]) => a.localeCompare(b));

  const afterSelected = sortedEntries.filter(([key]) => key > selectedKey);
  const upcomingSource =
    afterSelected.length > 0
      ? afterSelected
      : sortedEntries.filter(([key]) => key !== selectedKey && key >= todayKey);

  const upcomingGroups: UpcomingGroup[] = upcomingSource.slice(0, compact ? 2 : 3).map(([key, events]) => {
    const [y, m, d] = key.split('-').map(Number);
    const evDate = new Date(y, m - 1, d);
    const dow = evDate.getDay();

    let headerLabel: string;
    if (key === todayKey) {
      headerLabel = isEn ? 'TODAY' : 'วันนี้';
    } else if (key === tomorrowKey) {
      headerLabel = isEn ? 'TOMORROW' : 'พรุ่งนี้';
    } else if (isEn) {
      headerLabel = `${EN_DAYS_FULL[dow].toUpperCase()}, ${d} ${EN_MONTHS_SHORT[m].toUpperCase()}`;
    } else {
      headerLabel = `วัน${THAI_DAYS_FULL[dow]}ที่ ${d} ${THAI_MONTHS_SHORT[m]}`;
    }

    return {
      dateKey: key,
      year: y,
      month: m,
      day: d,
      headerLabel,
      events,
    };
  });

  return (
    <div
      className={`flex flex-col h-full bg-white select-none font-serif ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7 md:p-8'
      }`}
    >
      <div
        className={`grid flex-1 items-start ${
          compact
            ? 'grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5'
            : 'grid-cols-1 md:grid-cols-2 gap-6 md:gap-7'
        }`}
      >
        {/* Left Sub-Column: Selected Date Header + Event Pills (iOS Widget Left) */}
        <div className="flex flex-col h-full min-w-0">
          {/* Weekday & Month/Year Header */}
          <div className="flex items-center justify-between gap-2">
            <span
              className={`font-serif font-bold tracking-wide text-[#DE5D8F] ${
                compact ? 'text-[13px]' : 'text-[14px] sm:text-[15px]'
              }`}
            >
              {weekdayLabel}
            </span>
            {isSelectedToday && (
              <span className="font-serif text-[11px] sm:text-[12px] font-bold text-[#DE5D8F] bg-[#FCEFF4] px-2 py-0.5 rounded-full shrink-0">
                {isEn ? 'Today' : 'วันนี้'}
              </span>
            )}
          </div>

          {/* Crisp Large iOS Day Number + Month/Year */}
          <div className={`flex items-baseline gap-2.5 ${compact ? 'mt-0.5 mb-3' : 'mt-1 mb-5'}`}>
            <span
              className={`font-serif font-bold leading-none tracking-tight text-[#1A1C1C] ${
                compact ? 'text-[40px] sm:text-[44px]' : 'text-[52px] sm:text-[62px]'
              }`}
            >
              {selectedDate}
            </span>
            <span
              className={`font-serif font-medium text-[#8B8B8C] truncate ${
                compact ? 'text-[13px]' : 'text-[15px] sm:text-[16px]'
              }`}
            >
              {monthYearLabel}
            </span>
          </div>

          {/* Selected Date Events */}
          <div className="flex flex-col gap-2 flex-1">
            {eventsOnSelectedDate.length === 0 ? (
              <div
                className={`flex flex-col items-center justify-center rounded-[12px] bg-[#F7F7F8] px-3 text-center ${
                  compact ? 'py-4' : 'py-8'
                }`}
              >
                <p
                  className={`font-serif font-medium text-[#8B8B8C] ${
                    compact ? 'text-[13px]' : 'text-[15px] sm:text-[16px]'
                  }`}
                >
                  {isEn ? 'No events scheduled' : 'ไม่มีกิจกรรมในวันนี้'}
                </p>
              </div>
            ) : (
              eventsOnSelectedDate.slice(0, compact ? 2 : eventsOnSelectedDate.length).map((ev) => (
                <div
                  key={ev.id}
                  className={`flex items-stretch gap-2.5 rounded-[12px] bg-[#FCEFF4] transition-colors hover:bg-[#F8E2EB] ${
                    compact ? 'px-2.5 py-2' : 'gap-3 px-3.5 py-3'
                  }`}
                >
                  <span
                    className="w-[4px] shrink-0 rounded-full bg-[#DE5D8F]"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col min-w-0 flex-1 gap-0.5">
                    <span
                      className={`font-serif font-bold text-[#6E2643] leading-snug ${
                        compact ? 'text-[13px] line-clamp-2 py-0.5' : 'text-[15px] sm:text-[16px]'
                      }`}
                    >
                      {isEn ? ev.titleEn : ev.title}
                    </span>
                    <span
                      className={`font-serif font-medium text-[#9E4266] leading-snug ${
                        compact ? 'text-[12px]' : 'text-[13px] sm:text-[14px]'
                      }`}
                    >
                      {ev.time}
                    </span>
                    {!compact && ev.location && (
                      <span className="font-serif text-[12px] sm:text-[13px] text-[#8B6A78] leading-snug mt-0.5">
                        {ev.location}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Sub-Column: Upcoming Schedule Grouped by Date (iOS Widget Right) */}
        <div
          className={`flex flex-col border-t border-[#EFEFF1] h-full min-w-0 ${
            compact
              ? 'gap-3 pt-4 sm:border-t-0 sm:pt-0 sm:border-l sm:border-[#EFEFF1] sm:pl-4'
              : 'gap-4 pt-5 md:border-t-0 md:pt-0 md:border-l md:border-[#EFEFF1] md:pl-7'
          }`}
        >
          {upcomingGroups.length === 0 ? (
            <div className="flex flex-col items-center justify-center flex-1 py-6 text-center">
              <p className="font-serif text-[13px] sm:text-[14px] text-[#8B8B8C]">
                {isEn ? 'No upcoming events' : 'ยังไม่มีกิจกรรมที่กำลังจะมาถึง'}
              </p>
            </div>
          ) : (
            upcomingGroups.map((group) => {
              const maxPerGroup = compact ? 1 : 2;
              const visibleEvents = group.events.slice(0, maxPerGroup);
              const hiddenCount = group.events.length - visibleEvents.length;

              return (
                <div key={group.dateKey} className="flex flex-col gap-1.5">
                  {/* Upcoming Date Group Label (TOMORROW / THURSDAY, 2 APR) */}
                  <button
                    type="button"
                    onClick={() => selectFullDate(group.year, group.month, group.day)}
                    className={`text-left font-serif font-bold tracking-wide text-[#8B8B8C] hover:text-[#1A1C1C] transition-colors cursor-pointer w-fit ${
                      compact ? 'text-[12px]' : 'text-[13px] sm:text-[14px]'
                    }`}
                  >
                    {group.headerLabel}
                  </button>

                  {/* Tinted Event Pills */}
                  <div className="flex flex-col gap-1.5">
                    {visibleEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => selectFullDate(group.year, group.month, group.day)}
                        className={`w-full text-left flex items-stretch gap-2.5 rounded-[12px] bg-[#FCEFF4]/70 hover:bg-[#F8E2EB] transition-colors cursor-pointer ${
                          compact ? 'px-2.5 py-2' : 'gap-3 px-3.5 py-2.5'
                        }`}
                      >
                        <span
                          className="w-[4px] shrink-0 rounded-full bg-[#E57DA5]"
                          aria-hidden="true"
                        />
                        <div className="flex flex-col min-w-0 flex-1 gap-0.5">
                          <span
                            className={`font-serif font-bold text-[#6E2643] leading-snug line-clamp-1 py-0.5 ${
                              compact ? 'text-[13px]' : 'text-[14px] sm:text-[15px]'
                            }`}
                          >
                            {isEn ? ev.titleEn : ev.title}
                          </span>
                          <span
                            className={`font-serif font-medium text-[#9E4266] leading-snug ${
                              compact ? 'text-[11px] sm:text-[12px]' : 'text-[12px] sm:text-[13px]'
                            }`}
                          >
                            {ev.time}
                          </span>
                        </div>
                      </button>
                    ))}
                    {hiddenCount > 0 && (
                      <button
                        type="button"
                        onClick={() => selectFullDate(group.year, group.month, group.day)}
                        className="text-left font-serif text-[12px] font-medium text-[#8B8B8C] hover:text-[#DE5D8F] pl-1 transition-colors cursor-pointer w-fit"
                      >
                        {isEn
                          ? `+${hiddenCount} more event${hiddenCount > 1 ? 's' : ''}`
                          : `+${hiddenCount} กิจกรรมเพิ่มเติม`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
