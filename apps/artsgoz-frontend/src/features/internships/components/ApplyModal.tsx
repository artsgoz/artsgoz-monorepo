import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Mail,
  X,
} from 'lucide-react';
import type { CompanyProfile, InternshipPosition } from '../types.js';

interface ApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  position: InternshipPosition;
  company?: CompanyProfile;
  isEn: boolean;
}

export function ApplyModal({
  isOpen,
  onClose,
  position,
  company,
  isEn,
}: ApplyModalProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const title = isEn ? position.titleEn : position.titleTh;
  const companyName = company
    ? isEn
      ? company.nameEn
      : company.nameTh
    : '';
  const docs = isEn ? position.documentsRequiredEn : position.documentsRequiredTh;
  const steps = isEn ? position.applicationStepsEn : position.applicationStepsTh;

  const handleCopyEmail = async () => {
    if (!position.applyEmail) return;
    try {
      await navigator.clipboard.writeText(position.applyEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4 font-[ChulaCharasNew]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[540px] max-h-[88vh] overflow-y-auto bg-white rounded-t-[20px] sm:rounded-[18px] shadow-2xl p-6 flex flex-col gap-5"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#ECECEC] pb-4">
          <div className="min-w-0">
            <h2
              id="apply-modal-title"
              className="text-[20px] font-bold text-[#1A1C1C] leading-normal m-0"
            >
              {isEn ? 'Apply for Internship' : 'ช่องทางการสมัครฝึกงาน'}
            </h2>
            <p className="text-[14px] text-[#59595A] leading-normal m-0 mt-1">
              {title}
              {companyName ? ` · ${companyName}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close modal' : 'ปิดหน้าต่าง'}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#59595A] hover:bg-[#F7F8F9] border-none bg-transparent cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA5582]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Required Documents Checklist (graceful hide if absent) */}
        {docs && docs.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="text-[15px] font-bold text-[#9E3560] m-0 flex items-center gap-1.5">
              <FileText size={16} aria-hidden="true" />
              <span>{isEn ? 'Required Documents' : 'เอกสารที่ต้องเตรียม'}</span>
            </h3>
            <ul className="list-disc pl-5 m-0 flex flex-col gap-1 text-[14.5px] text-[#33363F] leading-relaxed">
              {docs.map((doc, idx) => (
                <li key={idx}>{doc}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Steps (graceful hide if absent) */}
        {steps && steps.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="text-[15px] font-bold text-[#9E3560] m-0">
              {isEn ? 'How to Apply' : 'ขั้นตอนการสมัคร'}
            </h3>
            <ol className="list-decimal pl-5 m-0 flex flex-col gap-1.5 text-[14.5px] text-[#33363F] leading-relaxed">
              {steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>
        )}

        {/* Direct Action Channels */}
        <div className="flex flex-col gap-2.5 pt-2 border-t border-[#ECECEC]">
          {position.applyUrl && (
            <a
              href={position.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[46px] px-5 rounded-[10px] bg-[#CA5582] hover:bg-[#B2416D] text-white text-[15.5px] font-bold no-underline inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA5582] focus-visible:ring-offset-2"
            >
              <span>{isEn ? 'Apply on Company Website' : 'ไปที่หน้าใบสมัครของบริษัท'}</span>
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          )}

          {position.applyEmail && (
            <div className="flex flex-col sm:flex-row gap-2">
              <a
                href={`mailto:${position.applyEmail}?subject=${encodeURIComponent(
                  `[Internship Application] ${title}`,
                )}`}
                className={`flex-1 min-h-[46px] px-4 rounded-[10px] text-[15px] font-bold no-underline inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA5582] focus-visible:ring-offset-2 ${
                  position.applyUrl
                    ? 'bg-[#FCEFF4] hover:bg-[#F5CDDC] text-[#9E3560]'
                    : 'bg-[#CA5582] hover:bg-[#B2416D] text-white'
                }`}
              >
                <Mail size={16} aria-hidden="true" />
                <span className="truncate">
                  {isEn ? 'Email Application' : 'ส่งใบสมัครทางอีเมล'}
                </span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="min-h-[46px] px-4 rounded-[10px] bg-[#F7F8F9] hover:bg-[#ECECEC] text-[#33363F] border border-[#D0D0D1] text-[14px] font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA5582]"
              >
                {copiedEmail ? (
                  <>
                    <Check size={15} className="text-[#1E6B3A]" aria-hidden="true" />
                    <span>{isEn ? 'Copied!' : 'คัดลอกแล้ว'}</span>
                  </>
                ) : (
                  <>
                    <Copy size={15} aria-hidden="true" />
                    <span>{position.applyEmail}</span>
                  </>
                )}
              </button>
            </div>
          )}

          {!position.applyUrl && !position.applyEmail && (
            <p className="text-[14.5px] text-[#59595A] bg-[#F8F9FA] rounded-[10px] p-4 m-0 leading-relaxed">
              {isEn
                ? 'Please contact the Faculty of Arts Academic Affairs office or the partner organization directly for application instructions.'
                : 'โปรดติดต่อฝ่ายวิชาการคณะอักษรศาสตร์ หรือหน่วยงานเจ้าของตำแหน่งโดยตรงเพื่อสอบถามช่องทางการส่งเอกสารสมัคร'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
