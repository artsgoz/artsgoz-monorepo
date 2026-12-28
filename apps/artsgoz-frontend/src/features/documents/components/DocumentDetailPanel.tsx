import { useState, useEffect } from 'react';
import { Bookmark, Download, ExternalLink } from 'lucide-react';
import type { CurriculumDocumentItem } from '../types.js';

interface DocumentDetailPanelProps {
  document: CurriculumDocumentItem;
  isEn: boolean;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onBack: () => void;
  scrollableBody?: boolean;
}

export function DocumentDetailPanel({
  document: doc,
  isEn,
  isBookmarked,
  onToggleBookmark,
  onBack,
  scrollableBody = false,
}: DocumentDetailPanelProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(false);
  }, [doc.id]);

  const title = isEn ? doc.titleEn : doc.titleTh;
  const pdfUrl = encodeURI(doc.downloadUrl);

  return (
    <div
      className={`bg-white border border-[#D0D0D1] rounded-xl flex flex-col overflow-hidden w-full min-w-0 font-[ChulaCharasNew] ${
        scrollableBody ? 'h-full' : ''
      }`}
    >
      {/* Top Bar (pinned) */}
      <div className="flex items-center justify-between gap-2 border-b border-[#ECECEC] shrink-0 px-3 sm:px-5 py-2.5 min-h-[56px]">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#F5F5F6] border-none bg-transparent cursor-pointer transition-colors shrink-0"
            aria-label={isEn ? 'Close document' : 'ย้อนกลับ'}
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

          <span className="text-[15px] sm:text-[16px] font-bold text-[#1A1C1C] leading-normal py-0.5 truncate">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-[36px] w-[36px] sm:w-auto sm:px-3 rounded-[8px] border border-[#DFDFE0] bg-white hover:bg-[#F5F5F6] text-[#404041] font-bold text-[14px] leading-none no-underline inline-flex items-center justify-center gap-1.5 transition-colors shrink-0"
            title={isEn ? 'Open in new tab' : 'เปิดในแท็บใหม่'}
            aria-label={isEn ? 'Open in new tab' : 'เปิดในแท็บใหม่'}
          >
            <ExternalLink size={15} strokeWidth={2} aria-hidden="true" />
            <span className="hidden xl:inline">
              {isEn ? 'Open' : 'เปิดแท็บใหม่'}
            </span>
          </a>

          <a
            href={pdfUrl}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="h-[36px] px-3 sm:px-3.5 rounded-[8px] bg-[#DE5D8F] hover:bg-[#CA5582] text-white font-bold text-[14px] leading-none no-underline inline-flex items-center justify-center gap-1.5 transition-colors shrink-0"
          >
            <Download size={15} strokeWidth={2} aria-hidden="true" />
            <span className="hidden sm:inline">
              {isEn ? 'Download PDF' : 'ดาวน์โหลด PDF'}
            </span>
          </a>

          <button
            type="button"
            onClick={() => onToggleBookmark(doc.id)}
            aria-pressed={isBookmarked}
            className="h-[36px] px-3 sm:px-3.5 rounded-[8px] bg-[#F8C135] hover:bg-[#E2B030] active:scale-95 text-white border-none cursor-pointer inline-flex items-center justify-center gap-1.5 transition-all shrink-0"
          >
            <span className="hidden sm:inline font-bold text-[14px] leading-none text-white whitespace-nowrap">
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
      </div>

      {/* Raw Embedded Browser PDF Viewer */}
      <div
        className={`relative w-full bg-[#525659] min-w-0 ${
          scrollableBody
            ? 'flex-1 min-h-0'
            : 'h-[78vh] min-h-[600px]'
        }`}
      >
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#525659] text-white/85 text-[15px] pointer-events-none">
            {isEn ? 'Loading PDF document...' : 'กำลังโหลดเอกสาร PDF...'}
          </div>
        )}
        <iframe
          key={doc.id}
          src={pdfUrl}
          title={title}
          onLoad={() => setIsLoaded(true)}
          className="w-full h-full border-0 block"
        />
      </div>
    </div>
  );
}
