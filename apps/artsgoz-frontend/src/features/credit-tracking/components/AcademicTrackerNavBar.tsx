import { useTranslation } from 'react-i18next';

export type ActiveTab = 'curriculum' | 'planner' | 'summary';

interface AcademicTrackerNavBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  showSummary: boolean;
}

export function AcademicTrackerNavBar({
  activeTab,
  onTabChange,
  showSummary,
}: AcademicTrackerNavBarProps) {
  const { i18n } = useTranslation('credit_tracking');
  const isEn = i18n.language?.startsWith('en');

  const tabs: { key: ActiveTab; label: string }[] = [
    { key: 'curriculum', label: isEn ? 'Curriculum' : 'หลักสูตร' },
    { key: 'planner', label: isEn ? 'Plan' : 'วางแผน' },
    ...(showSummary
      ? [
          {
            key: 'summary' as ActiveTab,
            label: isEn ? 'Curriculum Summary' : 'สรุปข้อมูลหลักสูตร',
          },
        ]
      : []),
  ];

  return (
    <div
      className="relative w-full overflow-x-auto overflow-y-hidden scrollbar-none border-b border-[#F0F0F1]"
      style={{ minHeight: '42px' }}
    >
      <div className="relative flex items-end gap-1.5 sm:gap-3 min-h-[40px] sm:min-h-[48px]">
        {tabs.map(({ key, label }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              id={`tab-${key}`}
              onClick={() => onTabChange(key)}
              className={`cursor-pointer transition-colors outline-none whitespace-nowrap flex items-center justify-center font-[ChulaCharasNew] font-bold px-3.5 sm:px-7 md:px-10 py-2 sm:py-2.5 min-h-[38px] sm:min-h-[46px] text-[14px] sm:text-[17px] md:text-[18px] leading-normal rounded-t-[10px] border border-b-0 ${
                isActive
                  ? 'text-white bg-[#DE5D8F] border-[#DE5D8F] shadow-[0px_4px_12px_rgba(222,93,143,0.28)]'
                  : 'text-[#DE5D8F] bg-white border-[#ECECEC] hover:bg-[#F5F5F6]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
