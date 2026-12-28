import { useState } from 'react';
import { Star, X, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@base-components';
import { contactApi, internshipApi } from '../../../api/index.js';

interface WriteReviewModalProps {
  isOpen: boolean;
  isEn: boolean;
  onClose: () => void;
}

export function WriteReviewModal({
  isOpen,
  isEn,
  onClose,
}: WriteReviewModalProps) {
  const { profile } = useAuth();
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [rating, setRating] = useState(5);
  const [fullReview, setFullReview] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [pros, setPros] = useState('');
  const [cons, setCons] = useState('');
  const [interviewReview, setInterviewReview] = useState('');
  const [authorName, setAuthorName] = useState(
    profile?.username || (isEn ? 'Anonymous Arts Student' : 'นิสิตอักษรฯ (ไม่ระบุชื่อ)'),
  );

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim() || !fullReview.trim()) {
      setError(
        isEn
          ? 'Please fill in company, role, and overall review.'
          : 'กรุณากรอกชื่อบริษัท ตำแหน่ง และรีวิวภาพรวมให้ครบถ้วน',
      );
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = {
      company: company.trim(),
      role: role.trim(),
      rating,
      content: fullReview.trim(),
      responsibilities: responsibilities.trim(),
      pros: pros.trim(),
      cons: cons.trim(),
      interview_review: interviewReview.trim(),
      author: authorName.trim() || 'นิสิตอักษรฯ',
    };

    try {
      // Submit live via POST /reviews; fall back to POST /contacts only if offline/unauthenticated
      try {
        const res = await internshipApi.createReview({
          company: payload.company,
          role: payload.role,
          content: [
            payload.content,
            payload.responsibilities ? `หน้าที่ความรับผิดชอบ: ${payload.responsibilities}` : '',
            payload.pros ? `ข้อดี: ${payload.pros}` : '',
            payload.cons ? `ข้อสังเกต: ${payload.cons}` : '',
            payload.interview_review ? `รีวิวการสัมภาษณ์: ${payload.interview_review}` : '',
          ]
            .filter(Boolean)
            .join('\n\n'),
          rating: payload.rating,
        });
        if (!res.success) {
          throw new Error(res.message || 'POST /reviews failed');
        }
      } catch {
        await contactApi.submitContact({
          name: payload.author,
          email: profile?.email || 'student@arts.chula.ac.th',
          category: 'ส่งรีวิวฝึกงานใหม่',
          message: [
            `บริษัท: ${payload.company}`,
            `ตำแหน่ง: ${payload.role}`,
            `คะแนน: ${payload.rating}/5`,
            `\n[รีวิวภาพรวม]\n${payload.content}`,
            payload.responsibilities
              ? `\n[หน้าที่ความรับผิดชอบ]\n${payload.responsibilities}`
              : '',
            payload.pros ? `\n[ข้อดี]\n${payload.pros}` : '',
            payload.cons ? `\n[ข้อสังเกต]\n${payload.cons}` : '',
            payload.interview_review
              ? `\n[รีวิวการสัมภาษณ์]\n${payload.interview_review}`
              : '',
          ]
            .filter(Boolean)
            .join('\n'),
        });
      }
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Unable to submit review right now. Please try again later.'
            : 'ไม่สามารถส่งรีวิวได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4 font-serif"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[660px] max-h-[90vh] bg-white rounded-[18px] shadow-2xl border border-[#EBEBED] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFF1]">
          <h2 className="m-0 text-[20px] sm:text-[22px] font-bold text-[#1A1C1C]">
            {isEn ? 'Write an Internship Review' : 'เขียนรีวิวประสบการณ์ฝึกงาน'}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label={isEn ? 'Close' : 'ปิด'}
            className="p-1.5 rounded-full text-[#545455] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 flex flex-col items-center text-center gap-4">
            <CheckCircle2 size={48} className="text-[#64A93C]" />
            <h3 className="m-0 text-[20px] font-bold text-[#1A1C1C]">
              {isEn
                ? 'Review submitted for approval!'
                : 'ส่งรีวิวเรียบร้อยแล้ว ขอบคุณที่ร่วมแบ่งปัน!'}
            </h3>
            <p className="m-0 text-[15px] text-[#6D6D6D] max-w-[420px]">
              {isEn
                ? 'Your review has been sent to the GOZ Admin team for verification and will appear once approved.'
                : 'รีวิวของคุณถูกส่งไปยังระบบหลังบ้าน ก.อศ. เพื่อรอการตรวจสอบและอนุมัติก่อนแสดงผลบนหน้าเว็บไซต์ครับ'}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-2 px-6 py-2.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white font-bold text-[15px] border-none cursor-pointer transition-colors"
            >
              {isEn ? 'Done' : 'ปิดหน้าต่าง'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col min-h-0 flex-1">
            <div className="p-6 overflow-y-auto flex flex-col gap-4 text-[14.5px]">
              {error && (
                <div
                  role="alert"
                  className="px-4 py-3 rounded-[10px] bg-[#FCE8E6] text-[#C5221F] text-[14px] font-medium"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">
                    {isEn ? 'Company / Organization *' : 'ชื่อบริษัท / หน่วยงาน *'}
                  </span>
                  <input
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={isEn ? 'e.g. SCG, Agoda' : 'เช่น SCG, กระทรวงการต่างประเทศ'}
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">
                    {isEn ? 'Role / Position *' : 'ตำแหน่งที่ฝึกงาน *'}
                  </span>
                  <input
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder={isEn ? 'e.g. UX/UI Designer, Translator' : 'เช่น ล่าม / แปลภาษา, PR & Content'}
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              {/* Star Rating Picker */}
              <div className="flex items-center justify-between flex-wrap gap-3 py-1">
                <span className="font-bold text-[#1A1C1C]">
                  {isEn ? 'Overall Rating' : 'คะแนนความพึงพอใจโดยรวม'}
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} stars`}
                      className="p-1 bg-transparent border-none cursor-pointer"
                    >
                      <Star
                        size={24}
                        className={
                          star <= rating
                            ? 'fill-[#F8C135] text-[#F8C135]'
                            : 'text-[#D4D4D8]'
                        }
                      />
                    </button>
                  ))}
                  <span className="ml-1 font-bold text-[#1A1C1C]">
                    {rating}.0 / 5
                  </span>
                </div>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">
                  {isEn ? '1. Overall Experience *' : '1. รีวิวภาพรวมและบรรยากาศการทำงาน *'}
                </span>
                <textarea
                  required
                  rows={3}
                  value={fullReview}
                  onChange={(e) => setFullReview(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Share your overall internship experience...'
                      : 'เล่าบรรยากาศทีม วัฒนธรรมองค์กร และภาพรวมที่ได้รับจากการฝึกงาน...'
                  }
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F] resize-y"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">
                  {isEn ? '2. Responsibilities' : '2. หน้าที่ความรับผิดชอบ'}
                </span>
                <textarea
                  rows={2}
                  value={responsibilities}
                  onChange={(e) => setResponsibilities(e.target.value)}
                  placeholder={isEn ? 'What tasks did you work on?' : 'ลักษณะงานที่ได้รับมอบหมายในแต่ละวัน...'}
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F] resize-y"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">
                    {isEn ? '3. Pros / Highlights' : '3. สิ่งที่ประทับใจ (ข้อดี)'}
                  </span>
                  <textarea
                    rows={2}
                    value={pros}
                    onChange={(e) => setPros(e.target.value)}
                    className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F] resize-y"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">
                    {isEn ? '4. Things to Keep in Mind' : '4. ข้อสังเกต / สิ่งที่ควรเตรียมใจ'}
                  </span>
                  <textarea
                    rows={2}
                    value={cons}
                    onChange={(e) => setCons(e.target.value)}
                    className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F] resize-y"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">
                  {isEn
                    ? '5. Application & Interview Tips'
                    : '5. รีวิวการสมัครและสัมภาษณ์'}
                </span>
                <textarea
                  rows={2}
                  value={interviewReview}
                  onChange={(e) => setInterviewReview(e.target.value)}
                  placeholder={isEn ? 'How was the interview process?' : 'ขั้นตอนการสมัคร คำถามสัมภาษณ์ หรือคำแนะนำสำหรับรุ่นน้อง...'}
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F] resize-y"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">
                  {isEn ? 'Display Name (Reviewer)' : 'ชื่อที่แสดงเป็นผู้รีวิว'}
                </span>
                <input
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#EFEFF1]">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[#404041] font-bold text-[14px] cursor-pointer"
              >
                {isEn ? 'Cancel' : 'ยกเลิก'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] disabled:opacity-50 text-white font-bold text-[14px] border-none cursor-pointer transition-colors"
              >
                {submitting
                  ? isEn
                    ? 'Submitting...'
                    : 'กำลังส่งรีวิว...'
                  : isEn
                    ? 'Submit Review'
                    : 'ส่งรีวิวฝึกงาน'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
