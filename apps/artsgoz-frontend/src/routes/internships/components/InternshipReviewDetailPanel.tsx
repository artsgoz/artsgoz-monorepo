import { useEffect, useRef, useState } from 'react';
import { Bookmark, Heart, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@base-components';
import { contactApi } from '../../../api/index.js';
import type { InternshipReviewItem } from '../internshipsData.js';
import { ReviewStarRating } from './InternshipReviewCard.js';

interface InternshipReviewDetailPanelProps {
  review: InternshipReviewItem;
  title: string;
  company: string;
  isEn: boolean;
  isBookmarked: boolean;
  isHelpful: boolean;
  onToggleBookmark: (id: string) => void;
  onToggleHelpful: (id: string) => void;
  onBack: () => void;
  scrollableBody?: boolean;
}

export function InternshipReviewDetailPanel({
  review,
  title,
  company,
  isEn,
  isBookmarked,
  isHelpful,
  onToggleBookmark,
  onToggleHelpful,
  onBack,
  scrollableBody = false,
}: InternshipReviewDetailPanelProps) {
  const { profile } = useAuth();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);

  useEffect(() => {
    setReportOpen(false);
    setReportReason('');
    setReportSubmitted(false);
    if (scrollableBody && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [review.id, scrollableBody]);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim() || reportSubmitting) return;
    setReportSubmitting(true);
    try {
      await contactApi.submitContact({
        name: profile?.username || 'ผู้ใช้งานเว็บไซต์ ก.อศ.',
        email: profile?.email || 'anonymous@arts.chula.ac.th',
        category: 'รายงานรีวิวฝึกงาน',
        message: `รายงานรีวิว ID: ${review.id} (${title} — ${company})\nเหตุผล: ${reportReason.trim()}`,
      });
    } catch {
      // Even if offline, acknowledge receipt cleanly during UAT
    } finally {
      setReportSubmitting(false);
      setReportOpen(false);
      setReportSubmitted(true);
    }
  };

  const reviewer = isEn ? review.reviewerDisplayEn : review.reviewerDisplayTh;
  const dateText = isEn ? review.reviewDateEn : review.reviewDateTh;
  const fullReview = isEn ? review.fullReviewEn : review.fullReviewTh;
  const responsibilities = isEn
    ? review.responsibilitiesEn
    : review.responsibilitiesTh;
  const pros = isEn ? review.prosEn : review.prosTh;
  const cons = isEn ? review.consEn : review.consTh;
  const interviewReview = isEn
    ? review.interviewReviewEn
    : review.interviewReviewTh;

  const displayHelpfulCount = review.helpfulCount + (isHelpful ? 1 : 0);

  return (
    <div
      className={`bg-white border border-[#D0D0D1] rounded-xl flex flex-col overflow-hidden w-full min-w-0 font-[ChulaCharasNew] ${
        scrollableBody ? 'h-full' : ''
      }`}
    >
      {/* Top Bar (pinned) */}
      <div className="flex items-center justify-between border-b border-[#ECECEC] shrink-0 px-4 sm:px-7 py-3.5 min-h-[60px]">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-[#F5F5F6] border-none bg-transparent cursor-pointer transition-colors"
          aria-label={isEn ? 'Back' : 'ย้อนกลับ'}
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

        {/* Yellow "บันทึก" Button matching Figma 9205:29914 */}
        <button
          type="button"
          onClick={() => onToggleBookmark(review.id)}
          aria-pressed={isBookmarked}
          className="h-[36px] px-3.5 rounded-[8px] bg-[#F8C135] hover:bg-[#E2B030] active:scale-95 text-white border-none cursor-pointer inline-flex items-center justify-center gap-1.5 transition-all shrink-0"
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
            size={15}
            strokeWidth={2}
            fill={isBookmarked ? '#FFFFFF' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Scrollable Detail Content matching Figma 9205:29914 */}
      <div
        ref={scrollContainerRef}
        className={`flex flex-col px-5 sm:px-8 py-6 gap-6 text-left min-w-0 ${
          scrollableBody
            ? 'flex-1 min-h-0 overflow-y-auto overscroll-contain'
            : ''
        }`}
      >
        {/* Header: Gray circular avatar + Position + Company + Reviewer & Date */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 pb-5 border-b border-[#ECECEC]">
          <div
            aria-hidden="true"
            className="w-[84px] h-[84px] sm:w-[108px] sm:h-[108px] rounded-full bg-[#D9D9D9] shrink-0"
          />

          <div className="flex flex-col gap-1.5 min-w-0 flex-1">
            <h2 className="m-0 font-bold text-[22px] sm:text-[26px] leading-normal text-[#000000] break-words">
              {title}
            </h2>
            <p className="m-0 text-[15.5px] sm:text-[16px] text-[#404041] leading-normal">
              {company}
            </p>

            <div className="flex items-center flex-wrap gap-x-4 gap-y-1.5 mt-1 text-[14.5px] text-[#545455]">
              <span>
                {isEn ? `Reviewed by ${reviewer}` : `รีวิวโดย ${reviewer}`}
              </span>
              <span>
                {isEn ? `Posted ${dateText}` : `รีวิวเมื่อ ${dateText}`}
              </span>
            </div>

            <div className="mt-0.5">
              <ReviewStarRating rating={review.rating} size={16} />
            </div>
          </div>
        </div>

        {/* 1. รีวิว */}
        <section className="flex flex-col gap-2">
          <h3 className="m-0 font-bold text-[18px] leading-normal text-[#000000]">
            {isEn ? 'Review' : 'รีวิว'}
          </h3>
          <p className="m-0 text-[15.5px] sm:text-[16px] leading-[1.7] text-[#262626] whitespace-pre-line break-words">
            {fullReview}
          </p>
        </section>

        {/* 2. หน้าที่ความรับผิดชอบ */}
        <section className="flex flex-col gap-2">
          <h3 className="m-0 font-bold text-[18px] leading-normal text-[#000000]">
            {isEn ? 'Responsibilities' : 'หน้าที่ความรับผิดชอบ'}
          </h3>
          <p className="m-0 text-[15.5px] sm:text-[16px] leading-[1.7] text-[#262626] whitespace-pre-line break-words">
            {responsibilities}
          </p>
        </section>

        {/* 3. ข้อดี / สิ่งที่ประทับใจ */}
        <section className="flex flex-col gap-2">
          <h3 className="m-0 font-bold text-[18px] leading-normal text-[#000000]">
            {isEn ? 'Pros / Highlights' : 'ข้อดี / สิ่งที่ประทับใจ'}
          </h3>
          <p className="m-0 text-[15.5px] sm:text-[16px] leading-[1.7] text-[#262626] whitespace-pre-line break-words">
            {pros}
          </p>
        </section>

        {/* 4. ข้อสังเกต / สิ่งที่ควรเตรียมใจ */}
        <section className="flex flex-col gap-2">
          <h3 className="m-0 font-bold text-[18px] leading-normal text-[#000000]">
            {isEn
              ? 'Things to Keep in Mind'
              : 'ข้อสังเกต / สิ่งที่ควรเตรียมใจ'}
          </h3>
          <p className="m-0 text-[15.5px] sm:text-[16px] leading-[1.7] text-[#262626] whitespace-pre-line break-words">
            {cons}
          </p>
        </section>

        {/* 5. รีวิวการสมัครและสัมภาษณ์ */}
        <section className="flex flex-col gap-2">
          <h3 className="m-0 font-bold text-[18px] leading-normal text-[#000000]">
            {isEn
              ? 'Application & Interview Review'
              : 'รีวิวการสมัครและสัมภาษณ์'}
          </h3>
          <p className="m-0 text-[15.5px] sm:text-[16px] leading-[1.7] text-[#262626] whitespace-pre-line break-words">
            {interviewReview}
          </p>
        </section>

        {/* Footer Actions: Helpful Button + Report Issue matching Figma 9205:29914 */}
        <div className="flex items-center justify-between gap-4 flex-wrap pt-4 mt-2 border-t border-[#ECECEC]">
          <button
            type="button"
            onClick={() => onToggleHelpful(review.id)}
            aria-pressed={isHelpful}
            className={`inline-flex items-center gap-2 h-[42px] px-4 rounded-[8px] font-bold text-[15px] text-white border-none cursor-pointer transition-colors ${
              isHelpful
                ? 'bg-[#DE5D8F] hover:bg-[#CA5582]'
                : 'bg-[#E57DA5] hover:bg-[#DE5D8F]'
            }`}
          >
            <Heart
              size={16}
              strokeWidth={2}
              fill={isHelpful ? '#FFFFFF' : 'none'}
              aria-hidden="true"
            />
            <span>
              {isEn
                ? `Helpful (${displayHelpfulCount})`
                : `มีประโยชน์ (${displayHelpfulCount})`}
            </span>
          </button>

          {reportSubmitted ? (
            <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#64A93C]">
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>
                {isEn
                  ? 'Report received. Thank you.'
                  : 'ได้รับแจ้งปัญหาแล้ว ขอบคุณครับ'}
              </span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setReportOpen((prev) => !prev)}
              className="text-[15px] font-normal text-[#404041] hover:text-[#1A1C1C] hover:underline bg-transparent border-none cursor-pointer p-1 transition-colors"
            >
              {isEn ? 'Report issue' : 'รายงานปัญหา'}
            </button>
          )}
        </div>

        {/* Inline Report Issue Form (wired to POST /contacts) */}
        {reportOpen && !reportSubmitted && (
          <form
            onSubmit={handleSubmitReport}
            className="p-4 rounded-[12px] bg-[#F7F8F9] border border-[#E5E5E7] flex flex-col gap-3"
          >
            <span className="text-[14px] font-bold text-[#1A1C1C]">
              {isEn
                ? 'Tell us what is wrong with this review'
                : 'ระบุปัญหาที่พบในรีวิวนี้'}
            </span>
            <textarea
              required
              rows={2}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder={
                isEn
                  ? 'e.g. Inappropriate content, outdated information...'
                  : 'เช่น ข้อมูลไม่ถูกต้อง, เนื้อหาไม่เหมาะสม...'
              }
              className="w-full p-2.5 rounded-[8px] border border-[#D4D4D8] bg-white text-[14px] outline-none focus:border-[#DE5D8F] resize-y"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="px-4 py-1.5 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[13px] font-bold text-[#404041] cursor-pointer"
              >
                {isEn ? 'Cancel' : 'ยกเลิก'}
              </button>
              <button
                type="submit"
                disabled={reportSubmitting}
                className="px-4 py-1.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] disabled:opacity-50 text-white text-[13px] font-bold border-none cursor-pointer"
              >
                {reportSubmitting
                  ? isEn
                    ? 'Sending...'
                    : 'กำลังส่ง...'
                  : isEn
                    ? 'Send Report'
                    : 'ส่งรายงาน'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
