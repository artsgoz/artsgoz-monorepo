import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  Download,
  MessageSquareWarning,
} from 'lucide-react';
import { MAJOR_CURRICULUMS, MINOR_CURRICULUMS } from '@artsgoz/yellow-card-shared';
import type { Subject, AcademicProfile, CategoryProgress } from '../types.js';
import { SystemBanner } from '../../../components/SystemBanner/index.js';
import {
  getGroupLabel,
  getMajorGroups,
  getMinorGroups,
} from '../utils/subjectGenerator.js';

interface SummaryViewProps {
  subjects: Subject[];
  profile: AcademicProfile;
  progressList?: CategoryProgress[];
  lastSavedTime: string;
}

function StatusPill({
  completed,
  required,
  isEn,
  fullWidthMobile = false,
}: {
  completed: number;
  required: number;
  isEn: boolean;
  fullWidthMobile?: boolean;
}) {
  const isDone = completed >= required;
  const missing = Math.max(0, required - completed);

  if (isDone) {
    return (
      <div
        className={`inline-flex items-center gap-2 h-[40px] sm:h-[44px] px-3.5 sm:px-4 rounded-[8px] sm:rounded-[10px] border border-[#64A93C] bg-[#F5FBF1] text-[#2F7A0D] text-[13.5px] sm:text-[15px] font-bold whitespace-nowrap shrink-0 ${
          fullWidthMobile ? 'w-full sm:w-auto' : ''
        }`}
      >
        <span className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px] rounded-[4px] bg-[#64A93C] sm:bg-transparent border border-[#64A93C] flex items-center justify-center shrink-0 text-white sm:text-[#2F7A0D]">
          <Check size={12} strokeWidth={3} />
        </span>
        <span>{isEn ? 'All credits completed' : 'เรียนครบทุกหน่วยกิต'}</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2 h-[40px] sm:h-[44px] px-3.5 sm:px-4 rounded-[8px] sm:rounded-[10px] border border-[#EA6D24] bg-[#FFF8F4] text-[#C25416] text-[13.5px] sm:text-[15px] font-bold whitespace-nowrap shrink-0 ${
        fullWidthMobile ? 'w-full sm:w-auto' : ''
      }`}
    >
      <MessageSquareWarning size={16} strokeWidth={2} className="shrink-0 sm:hidden" />
      <BookOpen size={16} strokeWidth={2} className="shrink-0 hidden sm:inline" />
      <span>
        {isEn ? `Missing ${missing} credits` : `ขาด ${missing} หน่วยกิต`}
      </span>
    </div>
  );
}

/**
 * Responsive Sub-Group Header:
 * - Mobile (< sm): Single unified bordered card matching Figma 8060:22339
 *   (title + credits on top, divider, status strip on bottom).
 * - Desktop (sm+): Side-by-side bordered box + StatusPill matching Figma 4786:5552.
 */
function SubGroupHeader({
  label,
  required,
  completed,
  isEn,
}: {
  label: string;
  required: number;
  completed: number;
  isEn: boolean;
}) {
  const isDone = completed >= required;
  const missing = Math.max(0, required - completed);

  return (
    <>
      {/* Mobile unified card (Figma 8060:22339) */}
      <div className="sm:hidden w-full rounded-[10px] border border-[#D0D0D1] bg-white overflow-hidden">
        <div className="px-3.5 py-2.5 flex items-start justify-between gap-3">
          <span className="text-black text-[14px] font-bold leading-snug break-words">
            {label}
          </span>
          <span className="text-black text-[13.5px] font-bold whitespace-nowrap shrink-0">
            {required} {isEn ? 'credits' : 'หน่วยกิต'}
          </span>
        </div>
        <div className="border-t border-[#ECECEC] mx-3.5" />
        <div className="px-3.5 py-2.5 flex items-center gap-2">
          {isDone ? (
            <>
              <span className="w-[18px] h-[18px] rounded-[4px] bg-[#64A93C] text-white flex items-center justify-center shrink-0">
                <Check size={12} strokeWidth={3} />
              </span>
              <span className="text-[#2F7A0D] text-[13.5px] font-bold">
                {isEn ? 'All credits completed' : 'เรียนครบทุกหน่วยกิต'}
              </span>
            </>
          ) : (
            <>
              <MessageSquareWarning
                size={16}
                strokeWidth={2}
                className="text-[#545455] shrink-0"
              />
              <span className="text-[#404041] text-[13.5px] font-bold">
                {isEn ? `Missing ${missing} credits` : `ขาด ${missing} หน่วยกิต`}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Desktop & Tablet side-by-side layout (Figma 4786:5552) */}
      <div className="hidden sm:flex items-center gap-3">
        <div className="flex-1 min-h-[44px] bg-white border border-[#D0D0D1] rounded-[8px] px-4 py-2 flex items-center justify-between gap-4">
          <span className="text-black text-[15.5px] font-bold leading-normal">
            {label}
          </span>
          <span className="text-black text-[15px] font-bold whitespace-nowrap">
            {required} {isEn ? 'credits' : 'หน่วยกิต'}
          </span>
        </div>
        <StatusPill completed={completed} required={required} isEn={isEn} />
      </div>
    </>
  );
}

function EnrolledCoursesTable({
  courses,
  isEn,
  translateName,
}: {
  courses: Subject[];
  isEn: boolean;
  translateName: (sub: Subject) => string;
}) {
  if (courses.length === 0) {
    return (
      <p className="m-0 text-[#EA6D24] text-[13.5px] sm:text-[15px] leading-normal py-1 text-center sm:text-left">
        {isEn
          ? 'You have not enrolled in any courses in this category yet.'
          : 'คุณยังไม่ได้เรียนวิชาในหมวดนี้'}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2 w-full min-w-0">
      <h4 className="m-0 text-black text-[15px] sm:text-[17px] font-bold leading-normal">
        {isEn ? 'Enrolled Courses' : 'วิชาที่ลงทะเบียนแล้ว'}
      </h4>

      <div className="w-full flex flex-col min-w-0">
        <div className="grid grid-cols-[74px_1fr_52px] sm:grid-cols-[110px_1fr_90px] gap-x-3 sm:gap-x-6 items-center text-[#404041] font-bold text-[13.5px] sm:text-[15px] pb-2 border-b border-[#ECECEC]">
          <span className="text-left">{isEn ? 'Code' : 'รหัสวิชา'}</span>
          <span className="text-left">{isEn ? 'Course Title' : 'ชื่อวิชา'}</span>
          <span className="text-right pr-1 sm:pr-2">{isEn ? 'Credits' : 'หน่วยกิต'}</span>
        </div>

        <div className="divide-y divide-[#F2F2F3]">
          {courses.map((sub) => (
            <div
              key={sub.id}
              className="grid grid-cols-[74px_1fr_52px] sm:grid-cols-[110px_1fr_90px] gap-x-3 sm:gap-x-6 items-baseline py-2.5 sm:py-3 text-[13.5px] sm:text-[15px] text-black"
            >
              <span className="font-mono text-[13px] sm:text-[14.5px] text-[#33363F] shrink-0">
                {sub.code}
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-black leading-snug sm:leading-normal break-words">
                  {translateName(sub)}
                </span>
                {sub.nameEn && (
                  <span className="text-[#6D6D6D] text-[12px] sm:text-[13.5px] leading-snug sm:leading-normal break-words mt-0.5">
                    {sub.nameEn}
                  </span>
                )}
              </div>
              <span className="text-right font-mono text-[13px] sm:text-[14.5px] text-black pr-1 sm:pr-2 shrink-0">
                {sub.credits.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SummaryView({
  subjects,
  profile,
  progressList = [],
  lastSavedTime,
}: SummaryViewProps) {
  const { t, i18n } = useTranslation('credit_tracking');
  const isEn = i18n.language?.startsWith('en');
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Collapsible category sections matching Figma 8399:27318 (collapsed) & 8060:22339 (expanded)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [key]: prev[key] === false ? true : false,
    }));
  };

  const isSectionExpanded = (key: string) => expandedSections[key] !== false;

  const translateKey = (key: string): string => {
    if (!key) return '';
    const cleanKey = key.replace(/^credit_tracking\./, '');
    return t(cleanKey, { defaultValue: key });
  };

  const translateCourseName = (sub: Subject): string => {
    if (!sub.nameKey) return '';
    if (
      sub.nameKey.startsWith('credit_tracking.') ||
      sub.nameKey.startsWith('subjects.')
    ) {
      return translateKey(sub.nameKey);
    }
    return sub.nameKey;
  };

  const normalizeCat = (cat: string) => cat.replace(/^credit_tracking\./, '');
  const normalizeGroup = (grp?: string) =>
    (grp || '').replace(/^credit_tracking\./, '');

  const majorKey = (profile.major || '')
    .replace(/^credit_tracking\./, '')
    .replace(/^majors\./, '');
  const minorKey = (profile.minor || '')
    .replace(/^credit_tracking\./, '')
    .replace(/^minors\./, '');
  const hasMinor = Boolean(
    minorKey && minorKey !== 'none' && minorKey !== 'profile.select_minor',
  );

  const majorInfo = MAJOR_CURRICULUMS[majorKey];
  const minorInfo = hasMinor ? MINOR_CURRICULUMS[minorKey] : undefined;

  const majorName =
    profile.major &&
    profile.major !== 'profile.select_major' &&
    profile.major !== 'credit_tracking.profile.select_major'
      ? translateKey(profile.major)
      : isEn
        ? 'Major'
        : 'สาขาวิชาเอก';

  // Completed courses grouped by category
  const completedSubjects = useMemo(
    () => subjects.filter((s) => s.completed),
    [subjects],
  );

  const totalCompleted = useMemo(() => {
    if (progressList.length > 0) {
      return progressList.reduce((sum, item) => sum + item.completed, 0);
    }
    return completedSubjects.reduce((sum, s) => sum + s.credits, 0);
  }, [progressList, completedSubjects]);

  const basicCompleted = useMemo(
    () =>
      completedSubjects.filter(
        (s) => normalizeCat(s.category) === 'categories.basic',
      ),
    [completedSubjects],
  );
  const basicCredits = basicCompleted.reduce((sum, s) => sum + s.credits, 0);

  const generalCompleted = useMemo(
    () =>
      completedSubjects.filter(
        (s) => normalizeCat(s.category) === 'categories.general',
      ),
    [completedSubjects],
  );

  const generalSubGroups = useMemo(
    () => [
      {
        key: 'planner.groups.general.g1',
        label: isEn
          ? '1. General Education (Soc / Hum / Sci & Math / Inter)'
          : '1. วิชาการศึกษาทั่วไป (จากกลุ่มวิชาสังคมศาสตร์ มนุษยศาสตร์ วิทยาศาสตร์และคณิตศาสตร์ และสหศาสตร์)',
        required: 12,
        courses: generalCompleted.filter(
          (s) =>
            normalizeGroup(s.group) === 'planner.groups.general.g1' || !s.group,
        ),
      },
      {
        key: 'planner.groups.general.g2',
        label: isEn
          ? '2. Foreign Language Group'
          : '2. หมวดการศึกษาทั่วไป (กลุ่มภาษาต่างประเทศ)',
        required: 12,
        courses: generalCompleted.filter(
          (s) => normalizeGroup(s.group) === 'planner.groups.general.g2',
        ),
      },
      {
        key: 'planner.groups.general.g3',
        label: isEn
          ? '3. Special Group'
          : '3. หมวดการศึกษาทั่วไป (กลุ่มพิเศษ)',
        required: 6,
        courses: generalCompleted.filter(
          (s) => normalizeGroup(s.group) === 'planner.groups.general.g3',
        ),
      },
    ],
    [generalCompleted, isEn],
  );

  const freeCompleted = useMemo(
    () =>
      completedSubjects.filter(
        (s) => normalizeCat(s.category) === 'categories.free',
      ),
    [completedSubjects],
  );
  const freeCredits = freeCompleted.reduce((sum, s) => sum + s.credits, 0);

  const majorCompleted = useMemo(
    () =>
      completedSubjects.filter(
        (s) => normalizeCat(s.category) === 'categories.major',
      ),
    [completedSubjects],
  );
  const majorGroups = useMemo(() => {
    const groups = getMajorGroups(subjects);
    const list =
      groups.length > 0
        ? groups
        : ['major-compulsory', 'major-specified', 'major-specialized'];
    return list.map((grp, index) => {
      let required = 18;
      if (grp === 'major-compulsory') {
        required = majorInfo?.breakdown.majorCompulsory ?? 18;
      } else if (
        grp === 'major-specified' ||
        grp === 'major-required-elective'
      ) {
        required = majorInfo?.breakdown.majorSpecified ?? 12;
      } else if (grp === 'major-specialized' || grp === 'major-elective') {
        required = majorInfo?.breakdown.majorSpecialized ?? 18;
      }
      const courses = majorCompleted.filter(
        (s) => normalizeGroup(s.group) === grp,
      );
      return {
        key: grp,
        label: `${index + 1}. ${getGroupLabel(grp)}`,
        required,
        courses,
      };
    });
  }, [subjects, majorCompleted, majorInfo]);

  const minorCompleted = useMemo(
    () =>
      completedSubjects.filter(
        (s) => normalizeCat(s.category) === 'categories.minor',
      ),
    [completedSubjects],
  );
  const minorGroups = useMemo(() => {
    if (!hasMinor) return [];
    const groups = getMinorGroups(subjects);
    const list =
      groups.length > 0 ? groups : ['minor-compulsory', 'minor-elective'];
    return list.map((grp, index) => {
      let required = 9;
      if (grp === 'minor-compulsory') {
        required = minorInfo?.breakdown.compulsory ?? 9;
      } else if (grp === 'minor-required-elective') {
        required = minorInfo?.breakdown.requiredElective ?? 6;
      } else if (grp === 'minor-elective') {
        required = minorInfo?.breakdown.elective ?? 9;
      }
      const courses = minorCompleted.filter(
        (s) => normalizeGroup(s.group) === grp,
      );
      return {
        key: grp,
        label: `${index + 1}. ${getGroupLabel(grp)}`,
        required,
        courses,
      };
    });
  }, [hasMinor, subjects, minorCompleted, minorInfo]);

  const handleSaveImage = () => {
    setSuccessBanner(
      t('summary.save_image_success', {
        defaultValue: isEn
          ? 'Preparing summary for print / PDF export'
          : 'กำลังเตรียมหน้าสรุปสำหรับบันทึกเป็นรูปภาพ / PDF',
      }),
    );
    setTimeout(() => setSuccessBanner(null), 4000);
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="w-full max-w-[1062px] mx-auto font-[ChulaCharasNew] pb-16 sm:pb-20 text-black min-w-0 relative">
      {successBanner && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 shadow-lg min-w-[300px] md:min-w-[480px] px-4">
          <SystemBanner
            type="success"
            emphasis="subtle"
            message={successBanner}
          />
        </div>
      )}

      {/* Top Sub-Header matching Figma 8399:27318 (Mobile) & 4903:12395 (Desktop) */}
      <div className="w-full flex items-center justify-between pb-4 sm:pb-6 mb-4 sm:mb-6 print:hidden gap-3">
        <div className="min-w-0">
          <h3 className="m-0 text-black text-[19px] sm:text-[28px] font-bold leading-snug sm:leading-normal">
            {isEn ? 'Curriculum Summary' : 'สรุปข้อมูลหลักสูตร'}
          </h3>
          <p className="m-0 text-[#6D6D6D] text-[12.5px] sm:text-[15px] leading-normal mt-0.5">
            {lastSavedTime
              ? isEn
                ? `Last updated at ${lastSavedTime}`
                : `จัดตารางเรียนล่าสุดเวลา ${lastSavedTime}`
              : isEn
                ? 'Not yet confirmed'
                : 'ยังไม่ได้กดยืนยันข้อมูล'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveImage}
          className="inline-flex items-center justify-center bg-white hover:bg-[#F5F5F6] text-[#64A93C] border border-[#64A93C] sm:bg-[#64A93C] sm:hover:bg-[#528f2e] sm:text-white rounded-[8px] h-[38px] sm:h-[46px] px-3.5 sm:px-5 gap-1.5 sm:gap-2 text-[13.5px] sm:text-[15.5px] font-bold shadow-xs cursor-pointer transition-colors shrink-0 whitespace-nowrap"
        >
          <span>Save Image</span>
          <Download size={16} className="sm:w-[18px] sm:h-[18px]" />
        </button>
      </div>

      {/* Main Summary Document Container matching Figma 8060:22339 (Mobile) & 4786:5552 (Desktop) */}
      <div className="w-full flex flex-col gap-6 sm:gap-10 bg-white print:p-0 min-w-0">
        {/* ══ PART 1: หลักสูตรอักษรศาสตรบัณฑิต (Basic Arts + GenEd + Free) ══ */}
        <section className="flex flex-col gap-4 sm:gap-7">
          <div className="w-full min-h-[48px] sm:min-h-[54px] bg-[#DE5D8F] rounded-[8px] px-4 sm:px-5 py-3 flex items-center justify-between gap-4">
            <span className="text-white text-[16.5px] sm:text-[18px] font-bold leading-snug">
              {isEn ? 'Bachelor of Arts Curriculum' : 'หลักสูตรอักษรศาสตรบัณฑิต'}
            </span>
          </div>

          {/* Mobile Total Credits Row matching Figma 8060:22339 */}
          <div className="flex sm:hidden w-full bg-white border border-[#DFDFE0] rounded-[8px] px-4 py-2.5 items-center justify-between">
            <span className="text-black text-[15px] font-bold">Total :</span>
            <span className="font-bold whitespace-nowrap">
              <span className="text-[#DE5D8F] text-[18px]">{totalCompleted}</span>{' '}
              <span className="text-black text-[14px]">credit</span>
            </span>
          </div>

          {/* 1. หมวดวิชาพื้นฐานอักษร */}
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="button"
                onClick={() => toggleSection('basic')}
                aria-expanded={isSectionExpanded('basic')}
                className="flex-1 w-full min-h-[46px] sm:min-h-[50px] bg-[#F5CDDC] hover:bg-[#efbfd1] rounded-[8px] px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 transition-colors border-none cursor-pointer text-left"
              >
                <span className="text-black text-[15.5px] sm:text-[17px] font-bold leading-snug">
                  {isEn ? 'Arts Foundation' : 'หมวดวิชาพื้นฐานอักษร'}
                </span>
                <span className="inline-flex items-center gap-2 text-black text-[14.5px] sm:text-[16px] font-bold whitespace-nowrap shrink-0">
                  <span>27 {isEn ? 'credits' : 'หน่วยกิต'}</span>
                  <ChevronDown
                    size={18}
                    className="transition-transform duration-200 print:hidden"
                    style={{
                      transform: isSectionExpanded('basic')
                        ? 'rotate(180deg)'
                        : 'rotate(0deg)',
                    }}
                  />
                </span>
              </button>
              <div className="hidden sm:block">
                <StatusPill completed={basicCredits} required={27} isEn={isEn} />
              </div>
            </div>

            <div
              className={`flex flex-col gap-3 sm:gap-4 ${
                isSectionExpanded('basic') ? 'flex' : 'hidden print:flex'
              }`}
            >
              <div className="sm:hidden">
                <StatusPill
                  completed={basicCredits}
                  required={27}
                  isEn={isEn}
                  fullWidthMobile
                />
              </div>
              <EnrolledCoursesTable
                courses={basicCompleted}
                isEn={isEn}
                translateName={translateCourseName}
              />
            </div>
          </div>

          {/* 2. หมวดการศึกษาทั่วไป (with 3 sub-groups) */}
          <div className="flex flex-col gap-3.5 sm:gap-5 pt-1 sm:pt-2">
            <button
              type="button"
              onClick={() => toggleSection('general')}
              aria-expanded={isSectionExpanded('general')}
              className="w-full min-h-[46px] sm:min-h-[50px] bg-[#F5CDDC] hover:bg-[#efbfd1] rounded-[8px] px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 transition-colors border-none cursor-pointer text-left"
            >
              <span className="text-black text-[15.5px] sm:text-[17px] font-bold leading-snug">
                {isEn ? 'General Education' : 'หมวดการศึกษาทั่วไป'}
              </span>
              <span className="inline-flex items-center gap-2 text-black text-[14.5px] sm:text-[16px] font-bold whitespace-nowrap shrink-0">
                <span>30 {isEn ? 'credits' : 'หน่วยกิต'}</span>
                <ChevronDown
                  size={18}
                  className="transition-transform duration-200 print:hidden"
                  style={{
                    transform: isSectionExpanded('general')
                      ? 'rotate(180deg)'
                      : 'rotate(0deg)',
                  }}
                />
              </span>
            </button>

            <div
              className={`flex-col gap-5 sm:gap-6 pl-0 sm:pl-3 ${
                isSectionExpanded('general') ? 'flex' : 'hidden print:flex'
              }`}
            >
              {generalSubGroups.map((sub) => {
                const subCredits = sub.courses.reduce(
                  (sum, s) => sum + s.credits,
                  0,
                );
                return (
                  <div key={sub.key} className="flex flex-col gap-3">
                    <SubGroupHeader
                      label={sub.label}
                      required={sub.required}
                      completed={subCredits}
                      isEn={isEn}
                    />
                    <EnrolledCoursesTable
                      courses={sub.courses}
                      isEn={isEn}
                      translateName={translateCourseName}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. หมวดวิชาเลือกเสรี */}
          <div className="flex flex-col gap-3 sm:gap-4 pt-1 sm:pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="button"
                onClick={() => toggleSection('free')}
                aria-expanded={isSectionExpanded('free')}
                className="flex-1 w-full min-h-[46px] sm:min-h-[50px] bg-[#F5CDDC] hover:bg-[#efbfd1] rounded-[8px] px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 transition-colors border-none cursor-pointer text-left"
              >
                <span className="text-black text-[15.5px] sm:text-[17px] font-bold leading-snug">
                  {isEn ? 'Free Electives' : 'หมวดวิชาเลือกเสรี'}
                </span>
                <span className="inline-flex items-center gap-2 text-black text-[14.5px] sm:text-[16px] font-bold whitespace-nowrap shrink-0">
                  <span>6 {isEn ? 'credits' : 'หน่วยกิต'}</span>
                  <ChevronDown
                    size={18}
                    className="transition-transform duration-200 print:hidden"
                    style={{
                      transform: isSectionExpanded('free')
                        ? 'rotate(180deg)'
                        : 'rotate(0deg)',
                    }}
                  />
                </span>
              </button>
              <div className="hidden sm:block">
                <StatusPill completed={freeCredits} required={6} isEn={isEn} />
              </div>
            </div>

            <div
              className={`flex-col gap-3 sm:gap-4 ${
                isSectionExpanded('free') ? 'flex' : 'hidden print:flex'
              }`}
            >
              <div className="sm:hidden">
                <StatusPill
                  completed={freeCredits}
                  required={6}
                  isEn={isEn}
                  fullWidthMobile
                />
              </div>
              <EnrolledCoursesTable
                courses={freeCompleted}
                isEn={isEn}
                translateName={translateCourseName}
              />
            </div>
          </div>
        </section>

        {/* ══ PART 2: วิชาเอก + วิชาโท ══ */}
        <section className="flex flex-col gap-4 sm:gap-7 pt-2 sm:pt-4">
          <div className="w-full min-h-[48px] sm:min-h-[54px] bg-[#DE5D8F] rounded-[8px] px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
            <span className="text-white text-[16.5px] sm:text-[18px] font-bold leading-snug break-words">
              {isEn ? `Major: ${majorName}` : `วิชาเอก ${majorName}`}
            </span>
            <span className="text-white text-[14.5px] sm:text-[16px] font-bold whitespace-nowrap shrink-0">
              {hasMinor ? 66 : 48} {isEn ? 'credits' : 'หน่วยกิต'}
            </span>
          </div>

          {/* วิชาเอก Sub-groups */}
          <div className="flex flex-col gap-3.5 sm:gap-5">
            <button
              type="button"
              onClick={() => toggleSection('major')}
              aria-expanded={isSectionExpanded('major')}
              className="w-full min-h-[46px] sm:min-h-[50px] bg-[#F5CDDC] hover:bg-[#efbfd1] rounded-[8px] px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 transition-colors border-none cursor-pointer text-left"
            >
              <span className="text-black text-[15.5px] sm:text-[17px] font-bold leading-snug">
                {isEn ? 'Major Courses' : 'วิชาเอก'}
              </span>
              <span className="inline-flex items-center gap-2 text-black text-[14.5px] sm:text-[16px] font-bold whitespace-nowrap shrink-0">
                <span>48 {isEn ? 'credits' : 'หน่วยกิต'}</span>
                <ChevronDown
                  size={18}
                  className="transition-transform duration-200 print:hidden"
                  style={{
                    transform: isSectionExpanded('major')
                      ? 'rotate(180deg)'
                      : 'rotate(0deg)',
                  }}
                />
              </span>
            </button>

            <div
              className={`flex-col gap-5 sm:gap-6 pl-0 sm:pl-3 ${
                isSectionExpanded('major') ? 'flex' : 'hidden print:flex'
              }`}
            >
              {majorGroups.map((grp) => {
                const grpCredits = grp.courses.reduce(
                  (sum, s) => sum + s.credits,
                  0,
                );
                return (
                  <div key={grp.key} className="flex flex-col gap-3">
                    <SubGroupHeader
                      label={grp.label}
                      required={grp.required}
                      completed={grpCredits}
                      isEn={isEn}
                    />
                    <EnrolledCoursesTable
                      courses={grp.courses}
                      isEn={isEn}
                      translateName={translateCourseName}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* วิชาโท Sub-groups (if minor selected) */}
          {hasMinor && (
            <div className="flex flex-col gap-3.5 sm:gap-5 pt-1 sm:pt-2">
              <button
                type="button"
                onClick={() => toggleSection('minor')}
                aria-expanded={isSectionExpanded('minor')}
                className="w-full min-h-[46px] sm:min-h-[50px] bg-[#F5CDDC] hover:bg-[#efbfd1] rounded-[8px] px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 transition-colors border-none cursor-pointer text-left"
              >
                <span className="text-black text-[15.5px] sm:text-[17px] font-bold leading-snug">
                  {isEn ? 'Minor Courses' : 'วิชาโท'}
                </span>
                <span className="inline-flex items-center gap-2 text-black text-[14.5px] sm:text-[16px] font-bold whitespace-nowrap shrink-0">
                  <span>18 {isEn ? 'credits' : 'หน่วยกิต'}</span>
                  <ChevronDown
                    size={18}
                    className="transition-transform duration-200 print:hidden"
                    style={{
                      transform: isSectionExpanded('minor')
                        ? 'rotate(180deg)'
                        : 'rotate(0deg)',
                    }}
                  />
                </span>
              </button>

              <div
                className={`flex-col gap-5 sm:gap-6 pl-0 sm:pl-3 ${
                  isSectionExpanded('minor') ? 'flex' : 'hidden print:flex'
                }`}
              >
                {minorGroups.map((grp) => {
                  const grpCredits = grp.courses.reduce(
                    (sum, s) => sum + s.credits,
                    0,
                  );
                  return (
                    <div key={grp.key} className="flex flex-col gap-3">
                      <SubGroupHeader
                        label={grp.label}
                        required={grp.required}
                        completed={grpCredits}
                        isEn={isEn}
                      />
                      <EnrolledCoursesTable
                        courses={grp.courses}
                        isEn={isEn}
                        translateName={translateCourseName}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Floating Yellow Scroll-Up Button matching Figma 4890:7836 */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="print:hidden fixed right-4 sm:right-5 bottom-5 sm:bottom-6 z-30 flex flex-col items-center gap-1 bg-transparent border-none cursor-pointer group"
        aria-label={isEn ? 'Scroll to top' : 'ขึ้นบน'}
      >
        <span className="w-[42px] h-[42px] sm:w-[46px] sm:h-[46px] rounded-full bg-[#F8C135] group-hover:bg-[#E2B030] text-white shadow-md flex items-center justify-center transition-colors">
          <ArrowUp size={18} strokeWidth={2.5} className="sm:w-[20px] sm:h-[20px]" />
        </span>
        <span className="text-[12px] sm:text-[13px] font-bold text-[#545455]">
          {isEn ? 'Top' : 'ขึ้นบน'}
        </span>
      </button>
    </div>
  );
}
