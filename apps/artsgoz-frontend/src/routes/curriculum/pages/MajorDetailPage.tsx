import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Briefcase,
  Download,
  ExternalLink,
  Search,
} from 'lucide-react';
import type { CourseDetail } from '@artsgoz/yellow-card-shared';
import { Footer } from '../../../components/Footer/index.js';
import { PATHS } from '../../paths.js';
import majorHeroDefault from '../../../assets/curriculum/major_hero_default.png';
import { getCurriculumMajorById } from '../curriculumData.js';

type DetailSection = 'overview' | 'courses' | 'careers';

export default function MajorDetailPage() {
  const { majorId } = useParams<{ majorId: string }>();
  const navigate = useNavigate();
  const { i18n } = useTranslation('curriculum');
  const isEn = i18n.language?.startsWith('en');

  const [activeSection, setActiveSection] = useState<DetailSection>('overview');
  const [courseSearch, setCourseSearch] = useState('');

  const major = useMemo(() => getCurriculumMajorById(majorId), [majorId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setActiveSection('overview');
    setCourseSearch('');
  }, [majorId]);

  const groupedCourses = useMemo(() => {
    if (!major) return [];
    const q = courseSearch.trim().toLowerCase();
    const filtered = q
      ? major.courses.filter(
          (c) =>
            c.code.toLowerCase().includes(q) ||
            c.nameTh.toLowerCase().includes(q) ||
            c.nameEn.toLowerCase().includes(q) ||
            c.group.toLowerCase().includes(q),
        )
      : major.courses;

    const map = new Map<string, CourseDetail[]>();
    for (const c of filtered) {
      const groupName = c.group || (isEn ? 'Curriculum Courses' : 'รายวิชาในหลักสูตร');
      const existing = map.get(groupName) ?? [];
      existing.push(c);
      map.set(groupName, existing);
    }
    return Array.from(map.entries());
  }, [major, courseSearch, isEn]);

  if (!major) {
    return (
      <>
        <main className="min-h-[60vh] bg-white font-[ChulaCharasNew] flex flex-col items-center justify-center px-4 py-16 text-center gap-4">
          <h1 className="m-0 text-[26px] font-bold text-[#000000]">
            {isEn ? 'Major not found' : 'ไม่พบข้อมูลสาขาวิชาที่ต้องการ'}
          </h1>
          <button
            type="button"
            onClick={() => navigate(PATHS.CURRICULUM)}
            className="inline-flex items-center gap-2 px-5 h-[44px] rounded-[8px] bg-[#E992B4] hover:bg-[#DE5D8F] text-white font-bold text-[15px] border-none cursor-pointer transition-colors"
          >
            <ArrowLeft size={16} />
            <span>{isEn ? 'Back to Curriculum' : 'กลับไปหน้าหลักสูตร'}</span>
          </button>
        </main>
        <Footer />
      </>
    );
  }

  const sidebarItems: { key: DetailSection; label: string }[] = [
    { key: 'overview', label: isEn ? 'Overview' : 'ภาพรวม' },
    { key: 'courses', label: isEn ? 'Courses' : 'วิชาเรียน' },
    { key: 'careers', label: isEn ? 'Career Paths' : 'แนวทางอาชีพ' },
  ];

  const encodedPdfUrl = encodeURI(major.pdfUrl);

  return (
    <>
      <main className="w-full min-h-screen bg-white font-[ChulaCharasNew]">
        <div className="w-full max-w-[1080px] mx-auto px-4 sm:px-8 pt-6 sm:pt-10 pb-16 sm:pb-24">
          {/* Top Back Button above Hero Image (per user request) */}
          <div className="mb-4 sm:mb-5">
            <button
              type="button"
              onClick={() => navigate(PATHS.CURRICULUM)}
              className="inline-flex items-center gap-2 px-3.5 h-[40px] rounded-[8px] bg-white hover:bg-[#F5F5F6] border border-[#DFDFE0] text-[#1A1C1C] font-bold text-[15px] cursor-pointer transition-colors"
            >
              <ArrowLeft size={17} strokeWidth={2.2} />
              <span>{isEn ? 'Back to Curriculum' : 'กลับไปหน้าหลักสูตร'}</span>
            </button>
          </div>

          {/* Hero Banner matching Figma 5600:17141 */}
          <div className="relative w-full h-[220px] sm:h-[340px] md:h-[420px] rounded-[16px] overflow-hidden border border-[#ECECEC] bg-[#F5F5F6]">
            <img
              src={majorHeroDefault}
              alt={isEn ? major.nameEn : major.nameTh}
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(0, 0, 0, 0) 52%, rgba(222, 93, 143, 0.48) 100%)',
              }}
            />
            <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-8 sm:right-8 text-white">
              <h1 className="m-0 font-bold text-[24px] sm:text-[32px] leading-snug drop-shadow-sm">
                {isEn ? major.nameEn : major.nameTh}
              </h1>
              <p className="m-0 text-[14px] sm:text-[16px] text-white/95 mt-0.5 drop-shadow-sm">
                {isEn ? major.departmentEn : major.departmentTh} ·{' '}
                {isEn ? major.revisionEn : major.revisionTh}
              </p>
            </div>
          </div>

          {/* Content Split matching Figma 5600:17141 (Social/Website row + Left Nav + Right Content) */}
          <div className="mt-7 sm:mt-9 flex flex-col md:flex-row items-start gap-7 md:gap-12">
            {/* Left Sidebar */}
            <aside className="w-full md:w-[220px] shrink-0 flex flex-col gap-5">
              {/* Social icons row matching Figma 5600:17141 */}
              <div className="flex items-center justify-between md:justify-start md:gap-10 pb-3 md:pb-2 border-b border-[#ECECEC] md:border-b-0">
                <div className="flex items-center gap-4">
                  <a
                    href={major.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="w-9 h-9 rounded-full bg-white hover:bg-[#F5F5F6] border border-[#ECECEC] flex items-center justify-center text-[#1A1C1C] transition-colors"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                  </a>
                  <a
                    href={major.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-9 h-9 rounded-full bg-white hover:bg-[#F5F5F6] border border-[#ECECEC] flex items-center justify-center text-[#1A1C1C] transition-colors"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                  </a>
                </div>

                {/* Mobile Website link */}
                <a
                  href={major.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="md:hidden inline-flex items-center gap-1.5 text-[15px] text-[#545455] hover:text-[#1A1C1C] no-underline"
                >
                  <span>website</span>
                  <ExternalLink size={14} />
                </a>
              </div>

              {/* Navigation Items: ภาพรวม / วิชาเรียน / แนวทางอาชีพ */}
              <nav
                aria-label={isEn ? 'Major sections' : 'หมวดหมู่รายละเอียดสาขา'}
                className="flex flex-row md:flex-col gap-2 overflow-x-auto pb-1 md:pb-0 [scrollbar-width:none]"
              >
                {sidebarItems.map((item) => {
                  const isActive = activeSection === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setActiveSection(item.key)}
                      className={`text-left px-3.5 py-2 rounded-[8px] text-[18px] sm:text-[20px] leading-snug whitespace-nowrap border-none cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#F5F5F6] md:bg-transparent text-[#000000] font-bold'
                          : 'bg-transparent text-[#6D6D6D] hover:bg-[#F5F5F6] hover:text-[#1A1C1C] font-normal'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Right Main Content Column */}
            <div className="flex-1 min-w-0 flex flex-col gap-6">
              {/* Desktop Website & PDF Utility Row */}
              <div className="hidden md:flex items-center justify-between gap-4 pb-2">
                <a
                  href={major.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[16px] text-[#545455] hover:text-[#1A1C1C] no-underline transition-colors"
                >
                  <span>website</span>
                  <ExternalLink size={15} />
                </a>

                <a
                  href={encodedPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 h-[38px] rounded-[8px] bg-[#E992B4] hover:bg-[#DE5D8F] text-white font-bold text-[14.5px] no-underline transition-colors shrink-0"
                >
                  <Download size={15} />
                  <span>{isEn ? 'Download Curriculum PDF' : 'ดาวน์โหลดเอกสารหลักสูตร (PDF)'}</span>
                </a>
              </div>

              {/* SECTION 1: ภาพรวม (exact structure from Figma 5600:17141 using real MAJOR_CURRICULUMS data) */}
              {activeSection === 'overview' && (
                <div className="flex flex-col gap-6 text-[16px] sm:text-[17px] leading-[1.75] text-[#1A1C1C]">
                  <div className="flex flex-col gap-1 font-bold">
                    <p className="m-0">
                      {isEn
                        ? `Program: Bachelor of Arts in ${major.nameEn} (${major.revisionEn})`
                        : `หลักสูตร: อักษรศาสตรบัณฑิต ${major.nameTh} (${major.revisionTh})`}
                    </p>
                    <p className="m-0">
                      {isEn
                        ? `Department: ${major.departmentEn}, Faculty of Arts, Chulalongkorn University`
                        : `หน่วยงาน: ${major.departmentTh} คณะอักษรศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย`}
                    </p>
                    <p className="m-0">
                      {isEn
                        ? `Total Credits Required: ${major.totalCredits} credits`
                        : `หน่วยกิตรวมตลอดหลักสูตร: ${major.totalCredits} หน่วยกิต`}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1 font-bold">
                    <p className="m-0">
                      {isEn
                        ? `Format: ${major.studyFormatEn}`
                        : `รูปแบบ: ${major.studyFormatTh}`}
                    </p>
                    <p className="m-0">
                      {isEn
                        ? `Total Major & Minor Credits: ${major.majorCredits + major.minorCredits} credits`
                        : `รวมหน่วยกิตเฉพาะสาขา: ${major.majorCredits + major.minorCredits} หน่วยกิต`}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <p className="m-0 font-bold">
                      {isEn
                        ? `Major: ${major.majorCredits} credits`
                        : `วิชาเอก (Major): ${major.majorCredits} หน่วยกิต`}
                    </p>
                    <ul className="m-0 pl-6 list-disc flex flex-col gap-1 font-bold text-[#262626]">
                      <li>
                        {isEn
                          ? `Core / Foundation Group (Compulsory): ${major.compulsoryCredits} credits`
                          : `กลุ่มวิชาพื้นฐาน (บังคับ): ${major.compulsoryCredits} หน่วยกิต`}
                      </li>
                      <li>
                        {isEn
                          ? `Specified Electives Group: ${major.specifiedCredits} credits`
                          : `กลุ่มวิชาข้อกำหนดเฉพาะ (เลือก): ${major.specifiedCredits} หน่วยกิต`}
                      </li>
                      <li>
                        {isEn
                          ? `Specialized Group: ${major.specializedCredits} credits`
                          : `กลุ่มวิชาเชี่ยวชาญ (เลือก): ${major.specializedCredits} หน่วยกิต`}
                      </li>
                    </ul>
                    <p className="m-0 font-bold mt-1">
                      {isEn
                        ? `Minor: ${major.minorCredits} credits (selected from another field inside or outside the Faculty)`
                        : `วิชาโท (Minor): ${major.minorCredits} หน่วยกิต (เลือกเรียนสาขาอื่นในหรือนอกคณะ)`}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#ECECEC] flex flex-col gap-3">
                    <p className="m-0 text-[15.5px] sm:text-[16px] text-[#404041] leading-relaxed font-normal">
                      {isEn ? major.summaryEn : major.summaryTh}
                    </p>

                    <div className="md:hidden pt-1">
                      <a
                        href={encodedPdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 h-[40px] rounded-[8px] bg-[#E992B4] hover:bg-[#DE5D8F] text-white font-bold text-[14.5px] no-underline transition-colors"
                      >
                        <Download size={15} />
                        <span>
                          {isEn
                            ? 'Download Curriculum PDF'
                            : 'ดาวน์โหลดเอกสารหลักสูตร (PDF)'}
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 2: วิชาเรียน (real courses from MAJOR_CURRICULUMS) */}
              {activeSection === 'courses' && (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h2 className="m-0 text-[20px] sm:text-[22px] font-bold text-[#000000]">
                      {isEn
                        ? `Courses (${major.courses.length})`
                        : `รายวิชาในหลักสูตร (${major.courses.length} รายวิชา)`}
                    </h2>

                    {major.courses.length > 0 && (
                      <div className="flex items-center gap-2 px-3 h-[38px] rounded-[8px] border border-[#DFDFE0] bg-white focus-within:border-[#8B8B8C] sm:w-[240px]">
                        <Search size={15} className="text-[#8B8B8C] shrink-0" />
                        <input
                          type="text"
                          value={courseSearch}
                          onChange={(e) => setCourseSearch(e.target.value)}
                          placeholder={
                            isEn ? 'Search code or title...' : 'ค้นหารหัสหรือชื่อวิชา...'
                          }
                          className="w-full bg-transparent outline-none border-none text-[14px] text-[#1A1C1C] placeholder:text-[#8B8B8C] font-[ChulaCharasNew]"
                        />
                      </div>
                    )}
                  </div>

                  {groupedCourses.length > 0 ? (
                    <div className="flex flex-col gap-5">
                      {groupedCourses.map(([groupName, courses]) => (
                        <div key={groupName} className="flex flex-col gap-2">
                          <h3 className="m-0 text-[16px] font-bold text-[#1A1C1C] bg-[#F5F5F6] px-4 py-2 rounded-[8px]">
                            {groupName} ({courses.length})
                          </h3>
                          <div className="divide-y divide-[#F0F0F1] border border-[#ECECEC] rounded-[10px] overflow-hidden bg-white">
                            {courses.map((course, idx) => (
                              <div
                                key={`${course.code}-${idx}`}
                                className="px-4 py-3 flex items-baseline justify-between gap-3 text-[15px] hover:bg-[#F5F5F6] transition-colors"
                              >
                                <div className="flex items-baseline gap-3 min-w-0">
                                  <span className="font-mono text-[13.5px] font-bold text-[#545455] shrink-0">
                                    {course.code}
                                  </span>
                                  <div className="min-w-0">
                                    <span className="text-[#000000] leading-normal block">
                                      {isEn
                                        ? course.nameEn || course.nameTh
                                        : course.nameTh}
                                    </span>
                                    {!isEn && course.nameEn && (
                                      <span className="text-[13px] text-[#6D6D6D] leading-normal block">
                                        {course.nameEn}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <span className="text-[14px] text-[#545455] whitespace-nowrap shrink-0">
                                  {course.credits} {isEn ? 'cr.' : 'หน่วยกิต'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-[12px] border border-[#ECECEC] bg-[#F8F9FA] p-6 text-center text-[#545455] text-[15px]">
                      {major.courses.length === 0
                        ? isEn
                          ? 'Please see the full course catalog on the official program website.'
                          : 'สามารถดูรายวิชาทั้งหมดได้จากเว็บไซต์และเอกสารหลักสูตรอย่างเป็นทางการของหลักสูตร'
                        : isEn
                          ? 'No matching courses found.'
                          : 'ไม่พบรายวิชาที่ตรงกับคำค้นหา'}
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 3: แนวทางอาชีพ */}
              {activeSection === 'careers' && (
                <div className="flex flex-col gap-4">
                  <h2 className="m-0 text-[20px] sm:text-[22px] font-bold text-[#000000]">
                    {isEn ? 'Career Pathways' : 'แนวทางอาชีพหลังสำเร็จการศึกษา'}
                  </h2>

                  <div className="flex flex-col gap-3.5">
                    {major.careers.map((career, idx) => (
                      <div
                        key={idx}
                        className="rounded-[12px] border border-[#ECECEC] bg-white hover:bg-[#F5F5F6] transition-colors p-5 flex items-start gap-4"
                      >
                        <div className="w-10 h-10 rounded-[10px] bg-[#F5F5F6] text-[#404041] flex items-center justify-center shrink-0 mt-0.5">
                          <Briefcase size={19} strokeWidth={1.8} />
                        </div>
                        <div className="flex flex-col gap-1 min-w-0">
                          <h3 className="m-0 text-[17px] sm:text-[18px] font-bold text-[#000000] leading-snug">
                            {isEn ? career.titleEn : career.titleTh}
                          </h3>
                          <p className="m-0 text-[15px] text-[#404041] leading-relaxed">
                            {isEn ? career.descEn : career.descTh}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
