import { useState } from 'react';
import { Plus, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@artsgoz/design-system';
import { HomeBanner } from '../../../features/banner-carousel/index.js';
import { AgendaWidgets } from '../../../features/agenda/index.js';
import { QuickAccessSection, useQuickAccess, AddShortcutModal } from '../../../features/quick-access/index.js';
import { ArticlesSection } from '../../../features/articles/index.js';
import { ClubsSection } from '../../../features/clubs/index.js';
import { Footer } from '../../../components/Footer/index.js';

function NoiseOverlay() {
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-[0.018] mix-blend-overlay">
      <svg className="w-[200%] h-[200%] absolute -top-1/2 -left-1/2 select-none pointer-events-none animate-[noiseShift_0.6s_infinite_steps(8)]">
        <filter id="noiseFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noiseFilter)" />
      </svg>
      <style>{`
        @keyframes noiseShift {
          0% { transform: translate(0, 0); }
          10% { transform: translate(-1%, -1%); }
          20% { transform: translate(-2%, 1%); }
          30% { transform: translate(1%, -2%); }
          40% { transform: translate(-1%, 3%); }
          50% { transform: translate(-2%, 1%); }
          60% { transform: translate(1%, 2%); }
          70% { transform: translate(2%, -2%); }
          80% { transform: translate(-1%, 1%); }
          90% { transform: translate(1%, 3%); }
          100% { transform: translate(0, 0); }
        }
      `}</style>
    </div>
  );
}

export function HomePage() {
  const { menus, addMenu, deleteMenu } = useQuickAccess();
  const { t } = useTranslation('home');
  const [isManageMode, setIsManageMode] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  return (
    <div className="mt-[-65px] lg:mt-[-81px] pt-[65px] lg:pt-[81px] w-full bg-white overflow-y-auto scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex flex-col">
      {/* Section 1: Hero Banner — Responsive height */}
      <div className="w-full h-[280px] sm:h-[400px] md:h-[520px] lg:h-[80vh] bg-gray-200 shrink-0 relative overflow-hidden">
        <HomeBanner />
        <NoiseOverlay />
      </div>

      {/* Section 2: Calendar & Agenda (Left) + Quick Access / บริการนิสิต (Right) — Figma 4477:8947 */}
      <div
        id="student-services-section"
        className="w-full bg-white mt-4 sm:mt-8 lg:mt-12 py-10 sm:py-16 md:py-20 lg:py-24 scroll-mt-[85px] lg:scroll-mt-[105px] relative overflow-hidden"
      >
        <div className="max-w-[1282px] mx-auto px-4 lg:px-6 w-full relative z-10">
          <div className="w-full flex flex-col lg:flex-row items-start gap-10 lg:gap-12">
            {/* Left Column: Stacked iOS Agenda Focus + Monthly Calendar */}
            <div className="w-full lg:w-[440px] xl:w-[460px] shrink-0">
              <AgendaWidgets layout="stacked" hideHeader />
            </div>

            {/* Right Column: Quick Access / บริการนิสิต */}
            <div className="flex-1 min-w-0 w-full flex flex-col gap-8">
              <div className="flex flex-col justify-start">
                <h2 className="font-serif text-[40px] lg:text-[48px] font-bold leading-[1.2] text-[#404041] mb-3">
                  {t('home.student_services_title')}
                </h2>
                <p className="font-serif text-[16px] leading-[24px] text-[#6D6D6D]">
                  {t('home.student_services_desc')}
                </p>
              </div>

              <QuickAccessSection
                hideHeading
                showActionButtons={false}
                menus={menus}
                isManageMode={isManageMode}
                onDeleteMenu={deleteMenu}
              />

              {/* Action buttons under Quick Access */}
              <div className="flex flex-row justify-end items-center gap-4 mt-2 w-full border-t border-gray-100 pt-6">
                {isManageMode ? (
                  <Button
                    onClick={() => setIsManageMode(false)}
                    className="flex items-center gap-2 bg-[#de5d8f] hover:bg-[#ca5582] text-white border-none active:scale-95 transition-all"
                  >
                    {t('home.done')}
                  </Button>
                ) : (
                  <Button
                    onClick={() => setIsManageMode(true)}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <Settings size={16} />
                    {t('home.manage_menu')}
                  </Button>
                )}
                <Button
                  onClick={() => setIsAddModalOpen(true)}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Plus size={16} />
                  {t('home.add_shortcut')}
                </Button>
              </div>
            </div>
          </div>
        </div>
        <NoiseOverlay />
      </div>

      {/* Section 3: Articles (บทความจากชมรมสาราณียกร) */}
      <div className="w-full bg-white py-10 sm:py-16 md:py-20 lg:py-24 relative overflow-hidden">
        <div className="max-w-[1282px] mx-auto px-4 lg:px-6 w-full relative z-10">
          <ArticlesSection />
        </div>
        <NoiseOverlay />
      </div>

      {/* Section 4: Clubs (ชมรมในคณะอักษรศาสตร์) */}
      <div className="w-full bg-white py-10 sm:py-16 md:py-20 lg:py-24 relative overflow-hidden">
        <div className="max-w-[1282px] mx-auto px-4 lg:px-6 w-full relative z-10">
          <ClubsSection />
        </div>
        <NoiseOverlay />
      </div>

      {/* Section 5: Footer */}
      <div className="w-full">
        <Footer />
      </div>

      {/* Add Shortcut dialog popup */}
      <AddShortcutModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        currentMenus={menus}
        onAdd={addMenu}
      />
    </div>
  );
}

export default HomePage;
