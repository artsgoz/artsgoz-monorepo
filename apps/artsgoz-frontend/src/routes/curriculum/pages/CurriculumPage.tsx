import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { SelectDropdown } from '@artsgoz/design-system';
import { Footer } from '../../../components/Footer/index.js';
import { useDragToScroll } from '../../../hooks/useDragToScroll.js';
import { PATHS } from '../../paths.js';
import artsBuildingImg from '../../../assets/curriculum/arts_building.jpg';
import { CURRICULUM_MAJORS } from '../curriculumData.js';

type CurriculumTab = 'about' | 'structure' | 'tuition' | 'admission';

const FACULTY_STRUCTURE_ITEMS = [
  {
    key: 'gen_ed',
    titleTh: 'หมวดวิชาศึกษาทั่วไป',
    titleEn: 'General Education Courses',
    credits: 30,
    descTh:
      'รายวิชาศึกษาทั่วไปเพื่อเสริมสร้างทักษะการคิดวิเคราะห์ การสื่อสาร และความเข้าใจสังคมร่วมสมัย แบ่งเป็นกลุ่มสังคมศาสตร์ มนุษยศาสตร์ วิทยาศาสตร์และคณิตศาสตร์ สหศาสตร์ ภาษาต่างประเทศ และกลุ่มพิเศษ',
    descEn:
      'General education courses building analytical thinking, communication, and interdisciplinary understanding across humanities, social sciences, sciences, foreign languages, and special tracks.',
    bulletsTh: [
      'วิชาการศึกษาทั่วไป (สังคมศาสตร์ มนุษยศาสตร์ วิทยาศาสตร์ คณิตศาสตร์ และสหศาสตร์) 12 หน่วยกิต',
      'วิชาการศึกษาทั่วไป กลุ่มภาษาต่างประเทศ 12 หน่วยกิต',
      'วิชาการศึกษาทั่วไป กลุ่มพิเศษ 6 หน่วยกิต',
    ],
    bulletsEn: [
      'Interdisciplinary & Core General Education: 12 credits',
      'Foreign Languages Group: 12 credits',
      'Special Group: 6 credits',
    ],
  },
  {
    key: 'faculty_core',
    titleTh: 'หมวดวิชาพื้นฐานอักษรศาสตร์',
    titleEn: 'Arts Foundation Courses',
    credits: 27,
    descTh:
      'รายวิชาบังคับพื้นฐานของคณะอักษรศาสตร์ เพื่อวางรากฐานทักษะการแสวงหาความรู้ การคิดเชิงวิพากษ์ การตระหนักความเป็นไทย พลเมืองโลก และภูมิปัญญามนุษย์',
    descEn:
      'Faculty-wide foundation courses cultivating digital literacy, critical judgment, Thai cultural awareness, global citizenship, and human expression.',
    bulletsTh: [
      'กลุ่มที่ 1 ทักษะการแสวงหาความรู้และการจัดการในโลกดิจิทัล',
      'กลุ่มที่ 2 วิจารณญาณเพื่อการดำรงตนในโลกร่วมสมัย',
      'กลุ่มที่ 3 การเรียนรู้และการตระหนักความเป็นไทย',
      'กลุ่มที่ 4 ความรู้เรื่องโลก / การเสริมสร้างความเป็นพลเมืองโลก',
      'กลุ่มที่ 5 ภูมิปัญญาและการแสดงออกของมนุษย์',
    ],
    bulletsEn: [
      'Group 1: Information Literacy & Digital Management',
      'Group 2: Critical Thinking for Contemporary Living',
      'Group 3: Learning & Thai Cultural Awareness',
      'Group 4: Global Knowledge & Global Citizenship',
      'Group 5: Human Wisdom & Expression',
    ],
  },
  {
    key: 'major_minor',
    titleTh: 'หมวดวิชาเฉพาะ (วิชาเอกและวิชาโท)',
    titleEn: 'Specific Courses (Major & Minor)',
    credits: 66,
    descTh:
      'นิสิตเลือกเรียนสาขาวิชาเอกตามความถนัด (48 หน่วยกิต) ควบคู่กับสาขาวิชาโทในหรือนอกคณะอักษรศาสตร์ (18 หน่วยกิต) เพื่อสร้างความเชี่ยวชาญเฉพาะทางและทักษะสหวิทยาการ',
    descEn:
      'Students specialize in their chosen Arts major (48 credits) alongside a minor field inside or outside the Faculty of Arts (18 credits).',
    bulletsTh: [
      'วิชาเอก (Major) 48 หน่วยกิต — กลุ่มวิชาพื้นฐาน (บังคับ) กลุ่มวิชาข้อกำหนดเฉพาะ และกลุ่มวิชาเชี่ยวชาญ',
      'วิชาโท (Minor) 18 หน่วยกิต — เลือกเรียนสาขาอื่นในคณะอักษรศาสตร์หรือนอกคณะ',
    ],
    bulletsEn: [
      'Major: 48 credits (compulsory core, specified electives, and specialized courses)',
      'Minor: 18 credits (another field inside or outside the Faculty of Arts)',
    ],
  },
  {
    key: 'free_elective',
    titleTh: 'หมวดวิชาเลือกเสรี',
    titleEn: 'Free Electives',
    credits: 6,
    descTh:
      'เปิดโอกาสให้นิสิตเลือกเรียนรายวิชาใดก็ได้ที่เปิดสอนในจุฬาลงกรณ์มหาวิทยาลัยตามความสนใจส่วนตัวเพื่อเปิดโลกทัศน์และเสริมทักษะข้ามศาสตร์',
    descEn:
      'Allows students to take any eligible course offered across Chulalongkorn University according to personal interest.',
    bulletsTh: ['เลือกเรียนรายวิชาในหรือนอกคณะอักษรศาสตร์ไม่น้อยกว่า 6 หน่วยกิต'],
    bulletsEn: ['Minimum 6 credits from any faculty at Chulalongkorn University'],
  },
];

export default function CurriculumPage() {
  const { t, i18n } = useTranslation('curriculum');
  const isEn = i18n.language?.startsWith('en');
  const navigate = useNavigate();

  const [dropdownValue, setDropdownValue] = useState('');
  const [activeTab, setActiveTab] = useState<CurriculumTab>('about');
  const [expandedStructure, setExpandedStructure] = useState<number | null>(0);
  const [expandedTuition, setExpandedTuition] = useState<number | null>(0);

  const {
    ref: carouselRef,
    isDragging,
    dragHandlers,
  } = useDragToScroll<HTMLDivElement>();

  const handleOpenMajor = (majorId: string) => {
    if (!majorId) return;
    navigate(`${PATHS.CURRICULUM}/${majorId}`);
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = 260;
      carouselRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <>
      <div className="bg-white min-h-screen pb-16 font-serif">
        <div className="max-w-[1282px] mx-auto px-4 lg:px-6 w-full py-12 md:py-16 flex flex-col">
          {/* Header Row: สาขาวิชา + Unified Dropdown */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 pb-4 mb-4 w-full">
            <div className="flex flex-col gap-1">
              <h1 className="m-0 text-[28px] sm:text-[34px] font-bold text-[#2B2B2B] leading-tight py-0.5">
                {t('select_major_label', {
                  defaultValue: isEn ? 'Majors & Programs' : 'สาขาวิชา',
                })}
              </h1>
              <p className="m-0 text-[15px] sm:text-[16px] text-[#6D6D6D]">
                {isEn
                  ? 'Explore Bachelor of Arts majors and programs at Chulalongkorn University'
                  : 'เลือกดูรายละเอียดหลักสูตร รายวิชา และแนวทางอาชีพของแต่ละสาขาวิชาในคณะอักษรศาสตร์'}
              </p>
            </div>

            <div className="w-full sm:w-[290px] shrink-0">
              <SelectDropdown
                value={dropdownValue}
                placeholder={isEn ? 'Select a major' : 'เลือกหลักสูตร / สาขาวิชา'}
                placeholderValue=""
                ariaLabel={isEn ? 'Select a major' : 'เลือกหลักสูตร'}
                width="100%"
                options={CURRICULUM_MAJORS.map((m) => ({
                  value: m.id,
                  label: isEn ? m.nameEn : m.nameTh,
                }))}
                onChange={(val) => {
                  setDropdownValue(val);
                  handleOpenMajor(val);
                }}
              />
            </div>
          </div>

          {/* Majors Strip — styled cleanly like ClubSelector (edge fades, white arrows, large gray circles) */}
          <div className="relative w-full py-6 mb-10 sm:mb-14 select-none">
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              className="absolute left-[-12px] top-[42%] -translate-y-1/2 z-20 hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-white hover:bg-[#F5F5F6] shadow-md border border-[#ECECEC] active:scale-95 transition-all text-[#404041] hover:text-black cursor-pointer"
              aria-label={isEn ? 'Previous major' : 'สาขาก่อนหน้า'}
            >
              <ChevronLeft size={20} strokeWidth={2.5} />
            </button>

            {/* Edge Fade Overlays matching ClubSelector */}
            <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-white to-transparent pointer-events-none z-10 hidden md:block" />
            <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-white to-transparent pointer-events-none z-10 hidden md:block" />

            <div
              ref={carouselRef}
              {...dragHandlers}
              className={`flex flex-row gap-6 sm:gap-8 overflow-x-auto pt-2 pb-4 px-4 md:px-10 w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] ${
                isDragging
                  ? 'cursor-grabbing'
                  : 'cursor-grab snap-x scroll-smooth'
              }`}
            >
              {CURRICULUM_MAJORS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  draggable={false}
                  onClick={() => handleOpenMajor(m.id)}
                  className={`flex flex-col items-center gap-3 shrink-0 snap-center group focus:outline-none border-none bg-transparent w-[124px] sm:w-[144px] md:w-[156px] ${
                    isDragging ? 'cursor-grabbing' : 'cursor-grab'
                  }`}
                >
                  <div className="w-[112px] h-[112px] sm:w-[132px] sm:h-[132px] md:w-[144px] md:h-[144px] rounded-full overflow-hidden transition-all duration-200 relative flex items-center justify-center border-2 border-[#DFDFE0] group-hover:border-[#8B8B8C]">
                    <div className="w-full h-full bg-[#D9D9D9]" />
                  </div>

                  <span className="text-[15px] sm:text-[16px] text-center font-serif leading-snug py-0.5 w-full line-clamp-2 text-[#2B2B2B] font-medium group-hover:text-black transition-colors">
                    {isEn ? m.nameEn : m.nameTh}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              className="absolute right-[-12px] top-[42%] -translate-y-1/2 z-20 hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-white hover:bg-[#F5F5F6] shadow-md border border-[#ECECEC] active:scale-95 transition-all text-[#404041] hover:text-black cursor-pointer"
              aria-label={isEn ? 'Next major' : 'สาขาถัดไป'}
            >
              <ChevronRight size={20} strokeWidth={2.5} />
            </button>
          </div>

          {/* Faculty of Arts Overview Tabs Bar matching Figma 5599:15745 */}
          <div className="flex flex-row items-center overflow-x-auto gap-6 sm:gap-10 border-b border-[#ECECEC] mb-8 sm:mb-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {(['about', 'structure', 'tuition', 'admission'] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3.5 text-[18px] sm:text-[24px] lg:text-[28px] font-bold cursor-pointer relative bg-transparent border-none transition-colors whitespace-nowrap leading-normal ${
                    activeTab === tab
                      ? 'text-black'
                      : 'text-[#6D6D6D] hover:text-black'
                  }`}
                >
                  {t(`tab_${tab}`)}
                  {activeTab === tab && (
                    <motion.div
                      layoutId="curriculumTabUnderline"
                      className="absolute bottom-0 left-0 right-0 h-[3px] bg-black rounded-full"
                    />
                  )}
                </button>
              ),
            )}
          </div>

          {/* Tab Content — Faculty of Arts Overview (not tied to a single major) */}
          <div className="w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {/* 1. เกี่ยวกับหลักสูตร — คณะอักษรศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย (Figma 5599:15745) */}
                {activeTab === 'about' && (
                  <div className="flex flex-col lg:flex-row items-stretch gap-7 lg:gap-10 w-full">
                    {/* Left: Faculty of Arts Building Photo */}
                    <div className="w-full lg:w-[460px] h-[260px] sm:h-[340px] lg:h-[430px] rounded-[16px] overflow-hidden border border-[#ECECEC] shadow-sm shrink-0 bg-[#F5F5F6]">
                      <img
                        src={artsBuildingImg}
                        alt={
                          isEn
                            ? 'Maha Chulalongkorn Building, Faculty of Arts, Chulalongkorn University'
                            : 'อาคารมหาจุฬาลงกรณ์ คณะอักษรศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย'
                        }
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Right: White Card with Faculty of Arts Overview Text matching Figma 5599:15745 */}
                    <div className="flex-1 bg-white border border-[#ECECEC] rounded-[16px] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 sm:p-10 md:p-12 flex flex-col justify-center gap-6">
                      <h2 className="m-0 text-[22px] sm:text-[26px] font-bold text-[#000000] leading-snug">
                        {isEn
                          ? 'Bachelor of Arts — Faculty of Arts, Chulalongkorn University'
                          : 'หลักสูตรอักษรศาสตรบัณฑิต คณะอักษรศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย'}
                      </h2>

                      <div className="flex flex-col gap-5 text-[16px] sm:text-[18px] text-[#1A1C1C] leading-[1.75]">
                        <p className="m-0">
                          {isEn
                            ? 'The Bachelor of Arts curriculum aims to cultivate knowledgeable, capable graduates who contribute meaningfully to Thai society and are prepared to thrive as global citizens.'
                            : 'เป็นหลักสูตรที่เน้นการสร้างบัณฑิตที่มีความรู้ความสามารถ เป็นพลเมืองที่มีคุณค่าต่อสังคมไทยและมีความพร้อมเป็นพลเมืองโลก'}
                        </p>

                        <p className="m-0 text-[#404041]">
                          {isEn
                            ? 'Applicants must have completed Upper Secondary Education (Mathayom 6) or equivalent, either in the formal or non-formal education system, and meet all admission criteria announced by Chulalongkorn University and the Council of University Presidents of Thailand (CUPT).'
                            : 'คุณสมบัติของผู้เข้าศึกษาหลักสูตรนี้ คือ เป็นผู้ที่สำเร็จการศึกษาชั้นมัธยมศึกษาปีที่ 6 หรือเทียบเท่า ทั้งในระบบโรงเรียนหรือนอกระบบโรงเรียน และมีคุณสมบัติอื่นตามประกาศว่าด้วยการรับนักเรียนเข้าศึกษาในจุฬาลงกรณ์มหาวิทยาลัย และประกาศของสมาคมอธิการบดีแห่งประเทศไทย (สอท.)'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. โครงสร้างหลักสูตร — Clean White Accordions (no pink on click) */}
                {activeTab === 'structure' && (
                  <div className="flex flex-col gap-5">
                    <h2 className="m-0 text-[20px] sm:text-[24px] font-bold text-black leading-snug">
                      {isEn
                        ? 'Total Credits: 129–135 credits | Duration: 4 years (Curriculum 2023)'
                        : 'จำนวนหน่วยกิตรวมตลอดหลักสูตร 129–135 หน่วยกิต | ระยะเวลาศึกษา 4 ปี (หลักสูตรปรับปรุง พ.ศ. 2566)'}
                    </h2>

                    <div className="flex flex-col gap-3.5">
                      {FACULTY_STRUCTURE_ITEMS.map((item, idx) => {
                        const isExpanded = expandedStructure === idx;
                        return (
                          <div
                            key={item.key}
                            className="rounded-[14px] bg-white border border-[#DFDFE0] overflow-hidden transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedStructure(isExpanded ? null : idx)
                              }
                              aria-expanded={isExpanded}
                              className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 cursor-pointer text-left border-none bg-white hover:bg-[#F5F5F6] transition-colors"
                            >
                              <div className="flex items-baseline gap-3 flex-wrap min-w-0">
                                <span className="text-[18px] sm:text-[21px] font-bold text-[#1A1C1C]">
                                  {isEn ? item.titleEn : item.titleTh}
                                </span>
                                <span className="text-[14.5px] sm:text-[15.5px] font-normal text-[#6D6D6D]">
                                  ({item.credits} {isEn ? 'credits' : 'หน่วยกิต'})
                                </span>
                              </div>
                              <ChevronDown
                                className={`w-5 h-5 text-[#545455] shrink-0 transition-transform duration-200 ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                            </button>

                            <AnimatePresence initial={false}>
                              {isExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="overflow-hidden"
                                >
                                  <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-[#ECECEC] bg-white flex flex-col gap-3 text-[15px] sm:text-[16px] text-[#262626] leading-relaxed">
                                    <p className="m-0">
                                      {isEn ? item.descEn : item.descTh}
                                    </p>
                                    <ul className="m-0 pl-5 list-disc flex flex-col gap-1.5 text-[#404041]">
                                      {(isEn
                                        ? item.bulletsEn
                                        : item.bulletsTh
                                      ).map((b, bIdx) => (
                                        <li key={bIdx}>{b}</li>
                                      ))}
                                    </ul>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 3. ค่าเล่าเรียน — Clean White Accordions (no pink on click) */}
                {activeTab === 'tuition' && (
                  <div className="flex flex-col gap-5">
                    <h2 className="m-0 text-[20px] sm:text-[24px] font-bold text-black leading-snug">
                      {t('tuition_rates')}
                    </h2>

                    <div className="flex flex-col gap-3.5">
                      {/* Accordion 1: Regular B.A. */}
                      <div className="rounded-[14px] bg-white border border-[#DFDFE0] overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedTuition(expandedTuition === 0 ? null : 0)
                          }
                          aria-expanded={expandedTuition === 0}
                          className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 cursor-pointer text-left border-none bg-white hover:bg-[#F5F5F6] transition-colors"
                        >
                          <span className="text-[18px] sm:text-[21px] font-bold text-[#1A1C1C]">
                            {t('tuition_regular')}
                          </span>
                          <ChevronDown
                            className={`w-5 h-5 text-[#545455] shrink-0 transition-transform duration-200 ${
                              expandedTuition === 0 ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {expandedTuition === 0 && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-[#ECECEC] bg-white flex flex-col gap-3.5">
                                <p className="m-0 text-[15px] sm:text-[16px] text-[#404041] leading-relaxed">
                                  {t('tuition_regular_desc')}
                                </p>
                                <div className="flex flex-col gap-2 text-[15.5px] sm:text-[17px] font-bold text-[#1A1C1C]">
                                  <div>{t('tuition_details.regular.sem_regular')}</div>
                                  <div>{t('tuition_details.regular.sem_summer')}</div>
                                  <div>{t('tuition_details.regular.sem_inter')}</div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Accordion 2: BALAC */}
                      <div className="rounded-[14px] bg-white border border-[#DFDFE0] overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedTuition(expandedTuition === 1 ? null : 1)
                          }
                          aria-expanded={expandedTuition === 1}
                          className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 cursor-pointer text-left border-none bg-white hover:bg-[#F5F5F6] transition-colors"
                        >
                          <span className="text-[18px] sm:text-[21px] font-bold text-[#1A1C1C]">
                            {t('tuition_international')}
                          </span>
                          <ChevronDown
                            className={`w-5 h-5 text-[#545455] shrink-0 transition-transform duration-200 ${
                              expandedTuition === 1 ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {expandedTuition === 1 && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-[#ECECEC] bg-white flex flex-col gap-3.5">
                                <p className="m-0 text-[15px] sm:text-[16px] text-[#404041] leading-relaxed">
                                  {t('tuition_international_desc')}
                                </p>
                                <div className="flex flex-col gap-2 text-[15.5px] sm:text-[17px] font-bold text-[#1A1C1C]">
                                  <div>{t('tuition_details.balac.sem_thai')}</div>
                                  <div>{t('tuition_details.balac.sem_inter')}</div>
                                  <div>{t('tuition_details.balac.sem_summer')}</div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. ข้อมูลการรับสมัคร — Fixed clearly visible MyTCAS button */}
                {activeTab === 'admission' && (
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#ECECEC] pb-4">
                      <h2 className="m-0 text-[20px] sm:text-[24px] font-bold text-black leading-snug">
                        {t('admission_title')}
                      </h2>

                      <a
                        href="https://course.mytcas.com/universities/001/faculties/22/fields/90_43"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-5 h-[44px] rounded-[10px] border border-[#1A1C1C] bg-white hover:bg-[#F5F5F6] text-[#1A1C1C] font-bold text-[15px] no-underline transition-colors shrink-0"
                      >
                        <span>
                          {t('visit_mytcas_btn', {
                            defaultValue: isEn
                              ? 'Visit MyTCAS'
                              : 'เยี่ยมชมเว็บไซต์ MyTCAS',
                          })}
                        </span>
                        <ExternalLink size={15} />
                      </a>
                    </div>

                    <p className="m-0 text-[15px] sm:text-[16px] text-[#545455] leading-relaxed">
                      {t('admission_desc')}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div className="p-6 rounded-[14px] border border-[#ECECEC] bg-white flex flex-col gap-3 shadow-2xs">
                        <span className="w-8 h-8 rounded-full bg-[#F5F5F6] text-black flex items-center justify-center text-[15px] font-bold">
                          1
                        </span>
                        <h3 className="m-0 font-bold text-[17px] text-black leading-snug">
                          {t('admission.tcas_round1')}
                        </h3>
                        <p className="m-0 text-[14.5px] text-[#545455] leading-relaxed">
                          {t('admission.tcas_round1_desc')}
                        </p>
                      </div>

                      <div className="p-6 rounded-[14px] border border-[#ECECEC] bg-white flex flex-col gap-3 shadow-2xs">
                        <span className="w-8 h-8 rounded-full bg-[#F5F5F6] text-black flex items-center justify-center text-[15px] font-bold">
                          2
                        </span>
                        <h3 className="m-0 font-bold text-[17px] text-black leading-snug">
                          {t('admission.tcas_round2')}
                        </h3>
                        <p className="m-0 text-[14.5px] text-[#545455] leading-relaxed">
                          {t('admission.tcas_round2_desc')}
                        </p>
                      </div>

                      <div className="p-6 rounded-[14px] border border-[#ECECEC] bg-white flex flex-col gap-3 shadow-2xs">
                        <span className="w-8 h-8 rounded-full bg-[#F5F5F6] text-black flex items-center justify-center text-[15px] font-bold">
                          3
                        </span>
                        <h3 className="m-0 font-bold text-[17px] text-black leading-snug">
                          {t('admission.tcas_round3')}
                        </h3>
                        <p className="m-0 text-[14.5px] text-[#545455] leading-relaxed">
                          {t('admission.tcas_round3_desc')}
                        </p>
                      </div>
                    </div>

                    <div className="p-6 rounded-[14px] bg-[#F7F8F9] border border-[#ECECEC] flex flex-col gap-3">
                      <h3 className="m-0 font-bold text-[16px] text-black">
                        {t('admission.requirements_title')}
                      </h3>
                      <ul className="m-0 flex flex-col gap-2 text-[14.5px] sm:text-[15.5px] text-[#404041] pl-5 list-disc">
                        <li>{t('admission.gpa_req')}</li>
                        <li>{t('admission.tgas_req')}</li>
                      </ul>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
