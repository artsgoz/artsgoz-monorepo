import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';

interface PDPAFormProps {
  onConfirm: () => void;
}

export function PDPAForm({ onConfirm }: PDPAFormProps) {
  const { i18n } = useTranslation('credit_tracking');
  const isEn = i18n.language?.startsWith('en');
  const [acknowledged, setAcknowledged] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (acknowledged) {
      onConfirm();
    }
  };

  return (
    <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-8 pt-10 sm:pt-14 pb-20 font-[ChulaCharasNew]">
      {/* Top-Left Page Title matching Figma 6214:23078 */}
      <div className="flex flex-col gap-1 mb-10 sm:mb-14">
        <h1 className="m-0 font-bold text-[30px] sm:text-[36px] leading-normal text-black">
          Academic Tracker
        </h1>
        <p className="m-0 font-bold text-[22px] sm:text-[28px] leading-normal text-[#6D6D6D]">
          {isEn ? 'Credit Tracking Table' : 'ตารางรวมหน่วยกิต'}
        </p>
      </div>

      {/* Centered PDPA Card matching Figma 6214:23081 */}
      <div className="w-full max-w-[630px] mx-auto bg-[#F7F8F9] rounded-[16px] shadow-[4px_8px_12px_rgba(0,0,0,0.16)] px-6 sm:px-[60px] pt-[44px] pb-[60px] flex flex-col items-center gap-6">
        <h2 className="m-0 text-black text-[24px] sm:text-[32px] font-bold text-center leading-normal break-words">
          {isEn
            ? 'Personal Data Collection (PDPA)'
            : 'การขอเก็บข้อมูลส่วนบุคคลตาม PDPA'}
        </h2>

        <div className="w-full max-w-[493px] text-black text-[16px] sm:text-[18px] font-normal leading-[28px] space-y-2">
          <p className="m-0 indent-8 break-words">
            {isEn
              ? 'The Personal Data Protection Act (PDPA) grants data owners the right to establish security standards for personal data and requires consent before collecting or using personal data for its stated purpose.'
              : 'นโยบายการคุ้มครองข้อมูลส่วนบุคคลตาม PDPA เป็นกฎหมายที่มอบสิทธิ์ให้กับเจ้าของข้อมูลส่วนบุคคลในการสร้างมาตรฐานการรักษาความปลอดภัยของข้อมูลส่วนบุคคลและกำหนดให้ต้องได้รับความยินยอมในการใช้ข้อมูลตามวัตถุประสงค์ที่เจ้าของข้อมูลอนุญาต'}
          </p>
          <p className="m-0 indent-8 break-words">
            {isEn
              ? 'This website stores your academic profile details including name, student ID, email, major, minor, and selected courses. Therefore, we kindly request your consent before proceeding.'
              : 'ทางเว็บไซต์จะมีการเก็บข้อมูลส่วนบุคคลของท่าน ได้แก่ ชื่อ รหัสนิสิต อีเมล ข้อมูลวิชาเอก วิชาโท และวิชาที่ท่านเลือกเรียน ดังนั้นจึงจำเป็นต้องขอความยินยอมจากผู้กรอกข้อมูลทุกท่าน'}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-[493px] flex flex-col gap-6 pt-2"
        >
          {/* Left-aligned Square Checkbox matching Figma 6227:20669 */}
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none self-start group">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className={`w-[20px] h-[20px] rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                acknowledged
                  ? 'bg-[#DE5D8F] border-[#DE5D8F]'
                  : 'bg-white border-[#8B8B8C] group-hover:border-[#545455]'
              }`}
            >
              {acknowledged && <Check size={13} className="text-white stroke-[3]" />}
            </span>
            <span className="text-[18px] text-black leading-normal">
              {isEn ? 'Acknowledge' : 'รับทราบ'}
            </span>
          </label>

          {/* Full-width Pink Confirm Button matching Figma 6214:23093 */}
          <button
            type="submit"
            disabled={!acknowledged}
            className={`w-full h-[54px] rounded-[8px] font-bold text-[18px] text-white border-none transition-colors font-[ChulaCharasNew] ${
              acknowledged
                ? 'bg-[#DE5D8F] hover:bg-[#CA5582] cursor-pointer active:scale-[0.99]'
                : 'bg-[#E5A9C0] cursor-not-allowed'
            }`}
          >
            {isEn ? 'Confirm' : 'ยืนยัน'}
          </button>
        </form>
      </div>
    </div>
  );
}
