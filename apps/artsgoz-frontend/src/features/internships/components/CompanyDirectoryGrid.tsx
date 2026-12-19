import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  Building2,
  ExternalLink,
  MapPin,
  TrainFront,
} from 'lucide-react';
import { getWorkModeLabel } from '../data.js';
import type { CompanyProfile, InternshipPosition } from '../types.js';

interface CompanyGroup {
  company: CompanyProfile;
  positions: InternshipPosition[];
}

interface CompanyDirectoryGridProps {
  groups: CompanyGroup[];
  isEn: boolean;
  highlightedCompanyId?: string | null;
  onFilterByCompany: (companyId: string) => void;
}

export function CompanyDirectoryGrid({
  groups,
  isEn,
  highlightedCompanyId,
  onFilterByCompany,
}: CompanyDirectoryGridProps) {
  const highlightedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (highlightedCompanyId && highlightedRef.current) {
      highlightedRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedCompanyId]);

  if (groups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center font-[ChulaCharasNew] text-[#59595A]">
        <Building2 size={44} className="text-[#C8C8CA] mb-3" aria-hidden="true" />
        <p className="text-[18px] font-bold m-0">
          {isEn ? 'No matching companies found' : 'ไม่พบบริษัทที่ตรงกับเงื่อนไขการค้นหา'}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-[ChulaCharasNew]">
      {groups.map(({ company, positions }) => {
        const isHighlighted = highlightedCompanyId === company.id;
        const name = isEn ? company.nameEn : company.nameTh;
        const industry = isEn ? company.industryEn : company.industryTh;
        const about = isEn ? company.aboutEn : company.aboutTh;
        const locationText =
          company.transitStation ||
          (isEn ? company.locationEn : company.locationTh);

        return (
          <article
            key={company.id}
            ref={isHighlighted ? highlightedRef : null}
            className={`bg-white rounded-[14px] p-5 flex flex-col justify-between gap-4 transition-all ${
              isHighlighted
                ? 'border-2 border-[#CA5582] shadow-md'
                : 'border border-[#E5E5E6] shadow-[0_2px_8px_rgba(0,0,0,0.05)] hover:border-[#CA5582]/60'
            }`}
          >
            <div className="flex flex-col gap-3">
              {/* Company Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  {company.logoUrl ? (
                    <img
                      src={company.logoUrl}
                      alt={name}
                      className="w-12 h-12 rounded-[10px] object-cover border border-[#ECECEC] shrink-0"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-12 h-12 rounded-[10px] bg-[#FCEFF4] border border-[#F2C6D7] text-[#9E3560] flex items-center justify-center font-sans text-[14px] font-bold tracking-wide shrink-0"
                    >
                      {company.shortCode}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h2 className="text-[18px] font-bold text-[#1A1C1C] leading-normal py-0.5 m-0 break-words">
                      {name}
                    </h2>
                    <p className="text-[14px] text-[#59595A] leading-normal m-0">
                      {industry}
                    </p>
                  </div>
                </div>

                <span className="px-3 py-1 rounded-full bg-[#FCEFF4] text-[#9E3560] text-[13px] font-bold whitespace-nowrap shrink-0">
                  {isEn
                    ? `${positions.length} open`
                    : `เปิดรับ ${positions.length} ตำแหน่ง`}
                </span>
              </div>

              {/* Location / Transit */}
              {locationText && (
                <div className="flex items-center gap-1.5 text-[13.5px] text-[#59595A]">
                  {company.transitStation ? (
                    <TrainFront size={14} className="text-[#9E3560] shrink-0" aria-hidden="true" />
                  ) : (
                    <MapPin size={14} className="text-[#9E3560] shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">{locationText}</span>
                </div>
              )}

              {/* About */}
              <p className="text-[14px] text-[#404041] leading-relaxed line-clamp-3 m-0">
                {about}
              </p>

              {/* Open Roles inside this company */}
              <div className="flex flex-col gap-1.5 pt-2 border-t border-[#F0F0F1]">
                <span className="text-[13px] font-bold text-[#59595A]">
                  {isEn ? 'Open Positions' : 'ตำแหน่งที่เปิดรับ'}
                </span>
                <ul className="flex flex-col gap-1.5 list-none p-0 m-0">
                  {positions.map((pos) => (
                    <li key={pos.id}>
                      <Link
                        to={`/internships/${encodeURIComponent(pos.id)}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-[8px] bg-[#F8F9FA] hover:bg-[#EBEBEC] text-[#1A1C1C] text-[14px] font-bold no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA5582]"
                      >
                        <span className="truncate leading-normal py-0.5">
                          {isEn ? pos.titleEn : pos.titleTh}
                        </span>
                        <span className="text-[12px] font-bold px-2 py-0.5 rounded bg-white text-[#59595A] border border-[#E5E5E6] shrink-0">
                          {getWorkModeLabel(pos.workMode)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Card Footer Actions */}
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#F0F0F1] flex-wrap">
              {company.websiteUrl ? (
                <a
                  href={company.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[13.5px] font-bold text-[#59595A] hover:text-[#9E3560] no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA5582] rounded"
                >
                  <span>{isEn ? 'Website' : 'เว็บไซต์บริษัท'}</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={() => onFilterByCompany(company.id)}
                className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#9E3560] hover:text-[#CA5582] bg-transparent border-none cursor-pointer p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA5582]"
              >
                <span>
                  {isEn ? 'View roles in list' : 'ดูตำแหน่งทั้งหมดในรายการ'}
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
