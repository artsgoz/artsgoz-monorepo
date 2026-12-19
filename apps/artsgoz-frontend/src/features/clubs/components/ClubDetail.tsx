import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Globe, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MOCK_CLUBS } from '../constants.js';
import type { Club } from '../types.js';

interface ClubDetailProps {
  clubId: string;
  clubs?: Club[];
}

export function ClubDetail({ clubId, clubs = MOCK_CLUBS }: ClubDetailProps) {
  const { t, i18n } = useTranslation('clubs');
  const isEn = i18n.language?.startsWith('en');

  const selectedClub =
    clubs.find((c) => c.id === clubId || c.slug === clubId) ||
    clubs.find((c) => c.id === 'club-04') ||
    clubs[0];

  const resolveText = (val: string) => (selectedClub.isRaw ? val : t(val));
  const clubName = resolveText(selectedClub.nameKey);
  const displayClubTitle = isEn
    ? clubName
    : clubName.startsWith('ชมรม')
      ? clubName
      : `ชมรม${clubName}`;

  const aboutHeading = isEn
    ? `About ${clubName}`
    : `${displayClubTitle}เกี่ยวกับอะไร`;

  const fbDisplayName = isEn
    ? `${clubName} (Arts CU)`
    : `${displayClubTitle} อักษรฯ`;

  const aboutText = selectedClub.aboutTextKey
    ? resolveText(selectedClub.aboutTextKey)
    : resolveText(selectedClub.descriptionKey);
  const activitiesText = selectedClub.activitiesTextKey
    ? resolveText(selectedClub.activitiesTextKey)
    : t('detail.default_activities_desc', {
        category: resolveText(selectedClub.categoryKey),
      });

  const instagramUsername = selectedClub.instagram || 'arts_goz';
  const facebookUrl =
    selectedClub.facebook || 'https://www.facebook.com/artsgozcu/';
  const tiktokUrl = selectedClub.tiktok || 'https://www.tiktok.com/@artsgoz';
  const emailAddress = selectedClub.email || 'artsgoz@gmail.com';

  const englishName = selectedClub.isRaw
    ? selectedClub.nameKey
    : t(selectedClub.nameKey, { lng: 'en' });
  const safeName = (englishName || selectedClub.id)
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();

  const galleryImages =
    selectedClub.galleryImages && selectedClub.galleryImages.length > 0
      ? selectedClub.galleryImages
      : selectedClub.imageUrl
        ? [selectedClub.imageUrl]
        : ['', '', '', ''];

  const activities =
    selectedClub.activities && selectedClub.activities.length > 0
      ? selectedClub.activities.map((act) => ({
          title: resolveText(act.titleKey),
          description: resolveText(act.descriptionKey),
          imageUrl: act.imageUrl,
        }))
      : [
          {
            title: isEn
              ? `Weekly Practice — ${clubName}`
              : `กิจกรรมซ้อมประจำสัปดาห์ของ${displayClubTitle}`,
            description: t('detail.default_act01_desc'),
            imageUrl: '',
          },
          {
            title: t('detail.default_act02_title'),
            description: t('detail.default_act02_desc'),
            imageUrl: '',
          },
        ];

  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [prevClubId, setPrevClubId] = useState(clubId);

  if (clubId !== prevClubId) {
    setPrevClubId(clubId);
    setActiveImgIndex(0);
  }

  const handlePrevImg = () => {
    setActiveImgIndex((prev) =>
      prev === 0 ? galleryImages.length - 1 : prev - 1,
    );
  };

  const handleNextImg = () => {
    setActiveImgIndex((prev) =>
      prev === galleryImages.length - 1 ? 0 : prev + 1,
    );
  };

  const [showAllActivities, setShowAllActivities] = useState(false);
  const displayedActivities = showAllActivities
    ? activities
    : activities.slice(0, 2);

  return (
    <div className="w-full flex flex-col gap-12 font-serif text-black">
      {/* SECTION 1: Club Title & Hero (Gallery + About Panels) */}
      <div className="flex flex-col gap-6 w-full">
        <h1 className="m-0 text-[26px] sm:text-[32px] md:text-[38px] font-bold leading-tight py-0.5 text-[#2B2B2B]">
          {displayClubTitle}
        </h1>

        <div className="flex flex-col lg:flex-row gap-8 items-stretch w-full">
          <div className="w-full lg:w-[60%] flex flex-col gap-3 min-h-[280px]">
            <div className="relative overflow-hidden w-full aspect-[2.1/1] rounded-[12px] bg-[#D9D9D9] shadow-xs group">
              {galleryImages[activeImgIndex] && (
                <img
                  src={galleryImages[activeImgIndex]}
                  alt={displayClubTitle}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImg}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-8 h-8 rounded-full bg-white/80 hover:bg-white text-black hover:scale-105 active:scale-95 transition-all shadow-xs cursor-pointer opacity-0 group-hover:opacity-100 border-none"
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={16} strokeWidth={2.5} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImg}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-8 h-8 rounded-full bg-white/80 hover:bg-white text-black hover:scale-105 active:scale-95 transition-all shadow-xs cursor-pointer opacity-0 group-hover:opacity-100 border-none"
                    aria-label="Next image"
                  >
                    <ChevronRight size={16} strokeWidth={2.5} />
                  </button>

                  <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-10">
                    {galleryImages.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImgIndex(idx)}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer border-none ${
                          idx === activeImgIndex
                            ? 'w-6 bg-white'
                            : 'w-2 bg-white/50 hover:bg-white/80'
                        }`}
                        aria-label={`Go to slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="w-full lg:w-[40%] flex flex-col gap-6 justify-between">
            <div className="flex flex-col gap-2 bg-white py-1">
              <h2 className="m-0 text-[20px] sm:text-[22px] font-bold text-[#2B2B2B] leading-[1.4]">
                {aboutHeading}
              </h2>
              <p className="m-0 text-[16px] md:text-[18px] leading-[32px] text-[#2B2B2B]">
                {aboutText}
              </p>
            </div>

            <div className="flex flex-col gap-2 bg-white py-1">
              <h2 className="m-0 text-[20px] sm:text-[22px] font-bold text-[#2B2B2B] leading-[1.4]">
                {t('detail.what_we_do')}
              </h2>
              <p className="m-0 text-[16px] md:text-[18px] leading-[32px] text-[#2B2B2B]">
                {activitiesText}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Social Media & Contacts — clean icon + text with gray border */}
      <div className="flex flex-col gap-4 w-full">
        <h2 className="m-0 text-[22px] sm:text-[26px] font-bold text-[#2B2B2B] leading-[1.35]">
          {t('detail.contacts')}
        </h2>

        <div className="flex flex-wrap gap-3">
          {instagramUsername && (
            <a
              href={`https://instagram.com/${instagramUsername.replace(/^@/, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[10px] border border-[#DFDFE0] bg-white hover:bg-[#F5F5F6] text-[#2B2B2B] font-serif text-[16px] font-medium no-underline transition-colors cursor-pointer"
            >
              <svg
                className="w-[18px] h-[18px] text-[#404041] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
              <span>@{instagramUsername.replace(/^@/, '')}</span>
            </a>
          )}

          {facebookUrl && (
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[10px] border border-[#DFDFE0] bg-white hover:bg-[#F5F5F6] text-[#2B2B2B] font-serif text-[16px] font-medium no-underline transition-colors cursor-pointer"
            >
              <svg
                className="w-[18px] h-[18px] text-[#404041] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
              <span>{fbDisplayName}</span>
            </a>
          )}

          {tiktokUrl && (
            <a
              href={tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[10px] border border-[#DFDFE0] bg-white hover:bg-[#F5F5F6] text-[#2B2B2B] font-serif text-[16px] font-medium no-underline transition-colors cursor-pointer"
            >
              <Globe
                size={18}
                strokeWidth={1.9}
                className="text-[#404041] shrink-0"
                aria-hidden="true"
              />
              <span>
                {tiktokUrl.match(/@[a-zA-Z0-9._-]+/)?.[0] ||
                  `@${safeName || 'artsgoz'}`}
              </span>
            </a>
          )}

          {emailAddress && (
            <a
              href={`mailto:${emailAddress}`}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[10px] border border-[#DFDFE0] bg-white hover:bg-[#F5F5F6] text-[#2B2B2B] font-serif text-[16px] font-medium no-underline transition-colors cursor-pointer"
            >
              <Mail
                size={18}
                strokeWidth={1.9}
                className="text-[#404041] shrink-0"
                aria-hidden="true"
              />
              <span>{emailAddress}</span>
            </a>
          )}
        </div>
      </div>

      {/* SECTION 3: Club Activities — AksornSara h2/h3/body scale */}
      <div className="flex flex-col gap-7 w-full border-t border-[#ECECEC] pt-9">
        <h2 className="m-0 text-[22px] sm:text-[26px] font-bold text-[#2B2B2B] leading-[1.35]">
          {t('detail.activities')}
        </h2>

        <div className="flex flex-col gap-10 w-full">
          {displayedActivities.map((activity, index) => {
            const isEven = index % 2 === 0;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                className={`flex flex-col lg:flex-row gap-8 items-center w-full ${
                  isEven ? '' : 'lg:flex-row-reverse'
                }`}
              >
                <div className="w-full lg:w-[48%] flex flex-col gap-3">
                  <h3 className="m-0 text-[20px] sm:text-[22px] font-bold text-[#333333] leading-[1.4]">
                    {activity.title}
                  </h3>
                  <p className="m-0 text-[16px] md:text-[18px] text-[#2B2B2B] leading-[32px] whitespace-pre-line">
                    {activity.description}
                  </p>
                </div>

                <div className="w-full lg:w-[52%]">
                  <div className="w-full aspect-[16/10] rounded-[12px] bg-[#D9D9D9] overflow-hidden">
                    {activity.imageUrl && (
                      <img
                        src={activity.imageUrl}
                        alt={activity.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {activities.length > 2 && (
          <div className="w-full flex justify-center mt-2">
            <button
              type="button"
              onClick={() => setShowAllActivities(!showAllActivities)}
              className="w-full max-w-[1056px] py-3 px-6 text-center rounded-[10px] border border-[#DFDFE0] bg-white text-[16px] font-bold text-black transition-colors cursor-pointer hover:bg-[#F5F5F6] flex items-center justify-center gap-2 select-none"
            >
              {showAllActivities ? t('detail.show_less') : t('detail.see_more')}
            </button>
          </div>
        )}
      </div>

      {/* SECTION 4: Club Achievements — intentionally left empty for future content */}
      <div className="flex flex-col gap-4 w-full border-t border-[#ECECEC] pt-9 pb-6">
        <h2 className="m-0 text-[22px] sm:text-[26px] font-bold text-[#2B2B2B] leading-[1.35]">
          {t('detail.achievements')}
        </h2>
        <div className="min-h-[80px] w-full" />
      </div>
    </div>
  );
}
