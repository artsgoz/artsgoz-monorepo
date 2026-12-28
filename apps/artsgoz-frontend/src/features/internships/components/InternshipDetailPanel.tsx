import { useEffect, useMemo, useRef } from 'react';
import { Banknote, Bookmark, Clock, MapPin, PcCase } from 'lucide-react';
import {
  INTERNSHIP_POSITIONS,
  getAllowanceShortLabel,
  getCompanyById,
  getWorkModeLabel,
} from '../data.js';
import type { CompanyProfile, InternshipPosition } from '../types.js';

interface InternshipDetailPanelProps {
  position: InternshipPosition;
  company?: CompanyProfile;
  allPositions?: InternshipPosition[];
  resolveCompany?: (companyId: string) => CompanyProfile | undefined;
  isEn: boolean;
  isBookmarked: boolean;
  isPositionBookmarked: (id: string) => boolean;
  onToggleBookmark: (id: string) => void;
  onBack: () => void;
  onSelectPosition: (position: InternshipPosition) => void;
  onViewCompanyJobs: (companyId: string) => void;
  /** When true (desktop split-view), fills parent height and scrolls body independently */
  scrollableBody?: boolean;
}

export function InternshipDetailPanel({
  position,
  company,
  allPositions,
  resolveCompany = getCompanyById,
  isEn,
  isBookmarked,
  isPositionBookmarked,
  onToggleBookmark,
  onBack,
  onSelectPosition,
  onViewCompanyJobs,
  scrollableBody = false,
}: InternshipDetailPanelProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollableBody && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [position.id, scrollableBody]);
  const title = isEn ? position.titleEn : position.titleTh;
  const companyName = company
    ? isEn
      ? company.nameEn
      : company.nameTh
    : isEn
      ? 'Partner Organization'
      : 'หน่วยงานพันธมิตร';

  const locationLine =
    (isEn ? position.locationEn : position.locationTh) ||
    position.transitStation ||
    (company ? (isEn ? company.locationEn : company.locationTh) : undefined);

  const departmentLine =
    (isEn ? position.departmentLineEn : position.departmentLineTh) || title;

  const scheduleLine =
    (isEn ? position.workScheduleEn : position.workScheduleTh) ||
    (isEn
      ? `${getWorkModeLabel(position.workMode)} internship`
      : `งาน ${getWorkModeLabel(position.workMode)}`);

  const allowanceLine = getAllowanceShortLabel(
    position.allowanceType,
    position.allowanceDetailTh,
    position.allowanceDetailEn,
    isEn,
  );

  const responsibilities = isEn
    ? position.responsibilitiesEn
    : position.responsibilitiesTh;
  const mustHave = (isEn ? position.mustHaveEn : position.mustHaveTh) ?? [];
  const niceToHave = (isEn ? position.niceToHaveEn : position.niceToHaveTh) ?? [];
  const combinedQualifications = [
    ...mustHave,
    ...niceToHave.map((item) =>
      isEn ? `${item} (Preferred)` : `${item} (พิจารณาเป็นพิเศษ)`,
    ),
  ];

  const recommendedPositions = useMemo(() => {
    const pool = allPositions && allPositions.length > 0 ? allPositions : INTERNSHIP_POSITIONS;
    const others = pool.filter((p) => p.id !== position.id);
    const prioritized = others.filter(
      (p) => p.category === position.category || p.companyId === position.companyId,
    );
    const rest = others.filter(
      (p) => p.category !== position.category && p.companyId !== position.companyId,
    );
    return [...prioritized, ...rest].slice(0, 4);
  }, [position, allPositions]);

  return (
    <div
      className={`bg-white border border-[#D0D0D1] rounded-xl flex flex-col overflow-hidden w-full min-w-0 font-[ChulaCharasNew] ${
        scrollableBody ? 'h-full' : ''
      }`}
    >
      {/* Top Bar matching ProfessorDetailPanel */}
      <div className="flex items-center justify-between border-b border-[#ECECEC] shrink-0 px-4 sm:px-7 py-3.5 min-h-[64px]">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-[#F5F5F6] border-none bg-transparent cursor-pointer transition-colors"
          aria-label={isEn ? 'Close details' : 'ย้อนกลับ'}
        >
          <svg
            width="11"
            height="20"
            viewBox="0 0 12 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 20L2 12L10 4"
              stroke="#DE5D8F"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Yellow "บันทึก" Button matching Figma 9168:53436 */}
        <button
          type="button"
          onClick={() => onToggleBookmark(position.id)}
          aria-pressed={isBookmarked}
          className="h-[36px] px-3.5 rounded-[8px] bg-[#F8C135] hover:bg-[#E5AD22] active:scale-95 text-white border-none cursor-pointer inline-flex items-center justify-center gap-1.5 transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA5582]"
        >
          <span className="font-bold text-[15px] leading-none text-white whitespace-nowrap">
            {isBookmarked
              ? isEn
                ? 'Saved'
                : 'บันทึกแล้ว'
              : isEn
                ? 'Save'
                : 'บันทึก'}
          </span>
          <Bookmark
            size={16}
            strokeWidth={2}
            fill={isBookmarked ? '#FFFFFF' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Main Content Area — all flush-left, proportional typography */}
      <div
        ref={scrollContainerRef}
        className={`flex flex-col px-5 sm:px-8 py-5 sm:py-6 gap-6 text-left min-w-0 ${
          scrollableBody
            ? 'flex-1 min-h-0 overflow-y-auto overscroll-contain'
            : ''
        }`}
      >
        {/* 1. Square Logo Box */}
        <div className="w-[88px] h-[88px] sm:w-[100px] sm:h-[100px] rounded-[10px] bg-[#D9D9D9] overflow-hidden shrink-0">
          {company?.logoUrl && (
            <img
              src={company.logoUrl}
              alt={companyName}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* 2. Job Title + Company & "ดูงานทั้งหมด" */}
        <div className="flex flex-col gap-1.5">
          <h2 className="m-0 font-bold text-[22px] sm:text-[26px] leading-normal text-[#000000] break-words">
            {title}
          </h2>
          <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-[15px] sm:text-[16px] leading-normal text-[#404041]">
            <span>{companyName}</span>
            {company && (
              <button
                type="button"
                onClick={() => onViewCompanyJobs(company.id)}
                className="text-[#000000] underline hover:text-[#CA5582] bg-transparent border-none p-0 cursor-pointer font-[ChulaCharasNew] text-[15px] sm:text-[16px] transition-colors"
              >
                {isEn ? 'View all jobs' : 'ดูงานทั้งหมด'}
              </button>
            )}
          </div>
        </div>

        {/* 3. ข้อมูลเบื้องต้น */}
        <section className="flex flex-col gap-2.5 pt-4 border-t border-[#ECECEC]">
          <h3 className="m-0 font-bold text-[18px] leading-normal text-[#000000]">
            {isEn ? 'Basic Information' : 'ข้อมูลเบื้องต้น'}
          </h3>
          <div className="flex flex-col gap-2 text-[15px] leading-normal text-[#404041]">
            {locationLine && (
              <div className="flex items-center gap-3">
                <MapPin
                  size={18}
                  strokeWidth={1.8}
                  className="text-[#404041] shrink-0"
                  aria-hidden="true"
                />
                <span>{locationLine}</span>
              </div>
            )}
            <div className="flex items-center gap-3">
              <PcCase
                size={18}
                strokeWidth={1.8}
                className="text-[#404041] shrink-0"
                aria-hidden="true"
              />
              <span>{departmentLine}</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock
                size={18}
                strokeWidth={1.8}
                className="text-[#404041] shrink-0"
                aria-hidden="true"
              />
              <span>{scheduleLine}</span>
            </div>
            <div className="flex items-center gap-3">
              <Banknote
                size={18}
                strokeWidth={1.8}
                className="text-[#404041] shrink-0"
                aria-hidden="true"
              />
              <span>{allowanceLine}</span>
            </div>
          </div>
        </section>

        {/* 4. หน้าที่ความรับผิดชอบ */}
        {responsibilities && responsibilities.length > 0 && (
          <section className="flex flex-col gap-2">
            <h3 className="m-0 font-bold text-[18px] leading-normal text-[#000000]">
              {isEn ? 'Responsibilities' : 'หน้าที่ความรับผิดชอบ'}
            </h3>
            <ul className="list-disc pl-6 m-0 flex flex-col gap-1.5 text-[15px] leading-relaxed text-[#2A2A2B]">
              {responsibilities.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {/* 5. คุณสมบัติผู้สมัคร */}
        {combinedQualifications.length > 0 && (
          <section className="flex flex-col gap-2">
            <h3 className="m-0 font-bold text-[18px] leading-normal text-[#000000]">
              {isEn ? 'Qualifications' : 'คุณสมบัติผู้สมัคร'}
            </h3>
            <ul className="list-disc pl-6 m-0 flex flex-col gap-1.5 text-[15px] leading-relaxed text-[#2A2A2B]">
              {combinedQualifications.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {/* 6. เกี่ยวกับบริษัท */}
        {company && (
          <section className="flex flex-col gap-2.5 pt-4 border-t border-[#ECECEC]">
            <h3 className="m-0 font-bold text-[18px] leading-normal text-[#000000]">
              {isEn
                ? `About ${company.nameEn}`
                : `เกี่ยวกับบริษัท ${company.nameTh}`}
            </h3>
            <p className="m-0 text-[15px] leading-relaxed text-[#2A2A2B]">
              {isEn ? company.aboutEn : company.aboutTh}
            </p>
            <div className="mt-1 flex items-center flex-wrap gap-x-6 gap-y-1 text-[15px]">
              <button
                type="button"
                onClick={() => onViewCompanyJobs(company.id)}
                className="text-[#000000] underline hover:text-[#CA5582] bg-transparent border-none p-0 cursor-pointer font-[ChulaCharasNew] text-[15px] transition-colors"
              >
                {isEn ? 'View all jobs' : 'ดูงานทั้งหมด'}
              </button>
              {company.websiteUrl && (
                <a
                  href={company.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#000000] underline hover:text-[#CA5582] transition-colors"
                >
                  {isEn ? 'Company Website' : 'เว็บไซต์บริษัท'}
                </a>
              )}
            </div>
          </section>
        )}

        {/* 7. งานที่คุณอาจสนใจ */}
        {recommendedPositions.length > 0 && (
          <section className="flex flex-col gap-3 pt-4 border-t border-[#ECECEC]">
            <h3 className="m-0 font-bold text-[18px] leading-normal text-[#000000]">
              {isEn ? 'Jobs You Might Like' : 'งานที่คุณอาจสนใจ'}
            </h3>

            <div className="flex items-stretch gap-3.5 overflow-x-auto pb-2 pt-0.5 -mx-1 px-1">
              {recommendedPositions.map((rec) => {
                const recCompany = resolveCompany(rec.companyId);
                const recTitle = isEn
                  ? rec.cardTitleEn || rec.titleEn
                  : rec.cardTitleTh || rec.titleTh;
                const recCompanyName = recCompany
                  ? isEn
                    ? recCompany.nameEn
                    : recCompany.nameTh
                  : '';
                const recLocation =
                  (isEn ? rec.shortLocationEn : rec.shortLocationTh) ||
                  (recCompany
                    ? isEn
                      ? recCompany.shortLocationEn
                      : recCompany.shortLocationTh
                    : undefined) ||
                  (isEn ? rec.locationEn : rec.locationTh) ||
                  '';
                const recSaved = isPositionBookmarked(rec.id);

                return (
                  <article
                    key={rec.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectPosition(rec)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectPosition(rec);
                      }
                    }}
                    className="w-[235px] sm:w-[255px] shrink-0 bg-white hover:bg-[#F5F5F6] border border-[#ECECEC] rounded-[12px] shadow-[0_2px_8px_rgba(0,0,0,0.06)] p-4 flex flex-col justify-between gap-3.5 cursor-pointer transition-colors group outline-none"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-[74px] h-[62px] rounded-[8px] bg-[#D9D9D9] overflow-hidden shrink-0">
                        {recCompany?.logoUrl && (
                          <img
                            src={recCompany.logoUrl}
                            alt={recCompanyName}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmark(rec.id);
                        }}
                        aria-pressed={recSaved}
                        aria-label={
                          recSaved
                            ? isEn
                              ? `Remove ${recTitle} from saved`
                              : `ยกเลิกบันทึก ${recTitle}`
                            : isEn
                              ? `Save ${recTitle}`
                              : `บันทึก ${recTitle}`
                        }
                        className="w-[32px] h-[32px] rounded-[8px] bg-[#F8C135] hover:bg-[#E5AD22] text-white flex items-center justify-center border-none cursor-pointer transition-colors shrink-0"
                      >
                        <Bookmark
                          size={15}
                          strokeWidth={2}
                          fill={recSaved ? '#FFFFFF' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-bold text-[16px] leading-normal py-0.5 text-[#000000] truncate">
                        {recTitle}
                      </span>
                      <span className="text-[13.5px] leading-normal text-[#404041] truncate">
                        {recCompanyName}
                      </span>
                      {recLocation && (
                        <span className="text-[13px] leading-normal text-[#6D6D6D] truncate">
                          {recLocation}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
