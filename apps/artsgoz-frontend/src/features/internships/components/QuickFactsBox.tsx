import {
  Briefcase,
  CalendarClock,
  Clock,
  Coins,
  TrainFront,
} from 'lucide-react';
import {
  formatDeadline,
  getIntakeLabel,
  getWorkModeLabel,
} from '../data.js';
import type { CompanyProfile, InternshipPosition } from '../types.js';

interface QuickFactsBoxProps {
  position: InternshipPosition;
  company?: CompanyProfile;
  isEn: boolean;
}

export function QuickFactsBox({ position, company, isEn }: QuickFactsBoxProps) {
  const allowanceText =
    (isEn ? position.allowanceDetailEn : position.allowanceDetailTh) ||
    (position.allowanceType === 'paid'
      ? isEn
        ? 'Paid allowance'
        : 'มีเบี้ยเลี้ยง'
      : position.allowanceType === 'negotiable'
        ? isEn
          ? 'Negotiable'
          : 'ตามตกลง'
        : isEn
          ? 'Unpaid'
          : 'ไม่มีเบี้ยเลี้ยง');

  const workModeText = getWorkModeLabel(position.workMode);
  const locationText =
    (isEn ? position.locationEn : position.locationTh) ||
    (company ? (isEn ? company.locationEn : company.locationTh) : undefined);
  const transitText = position.transitStation || company?.transitStation;

  const durationText =
    (isEn ? position.durationEn : position.durationTh) ||
    (isEn ? 'Flexible / per curriculum' : 'ตามหลักสูตร / ตกลงร่วมกัน');

  const intakeText =
    (isEn ? position.intakeLabelEn : position.intakeLabelTh) ||
    getIntakeLabel(position.intakePeriod, isEn);
  const deadlineText = formatDeadline(position.deadline, isEn);

  return (
    <section
      aria-labelledby="quick-facts-heading"
      className="w-full rounded-[14px] bg-[#FDF8FA] border border-[#F2D5E1] p-5 sm:p-6 font-[ChulaCharasNew]"
    >
      <h2
        id="quick-facts-heading"
        className="text-[16px] font-bold text-[#9E3560] mb-4 m-0 leading-normal"
      >
        {isEn ? 'Quick Facts' : 'ข้อมูลสรุปเบื้องต้น'}
      </h2>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 m-0">
        {/* 1. Allowance */}
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="w-10 h-10 rounded-[10px] bg-white border border-[#F2D5E1] text-[#9E3560] flex items-center justify-center shrink-0"
          >
            <Coins size={19} />
          </div>
          <div className="min-w-0">
            <dt className="text-[13px] font-bold text-[#59595A] leading-normal">
              {isEn ? 'Allowance' : 'เบี้ยเลี้ยง'}
            </dt>
            <dd className="text-[16px] font-bold text-[#1A1C1C] leading-normal m-0 mt-0.5 break-words">
              {allowanceText}
            </dd>
          </div>
        </div>

        {/* 2. Work Mode + Location + BTS/MRT */}
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="w-10 h-10 rounded-[10px] bg-white border border-[#F2D5E1] text-[#9E3560] flex items-center justify-center shrink-0"
          >
            <Briefcase size={19} />
          </div>
          <div className="min-w-0">
            <dt className="text-[13px] font-bold text-[#59595A] leading-normal">
              {isEn ? 'Work Mode & Location' : 'รูปแบบการทำงาน & สถานที่ตั้ง'}
            </dt>
            <dd className="text-[16px] font-bold text-[#1A1C1C] leading-normal m-0 mt-0.5 break-words">
              {workModeText}
              {locationText ? ` · ${locationText}` : ''}
            </dd>
            {transitText && (
              <dd className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#9E3560] m-0 mt-1">
                <TrainFront size={14} aria-hidden="true" className="shrink-0" />
                <span>{transitText}</span>
              </dd>
            )}
          </div>
        </div>

        {/* 3. Duration */}
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="w-10 h-10 rounded-[10px] bg-white border border-[#F2D5E1] text-[#9E3560] flex items-center justify-center shrink-0"
          >
            <Clock size={19} />
          </div>
          <div className="min-w-0">
            <dt className="text-[13px] font-bold text-[#59595A] leading-normal">
              {isEn ? 'Internship Duration' : 'ระยะเวลาฝึกงาน'}
            </dt>
            <dd className="text-[16px] font-bold text-[#1A1C1C] leading-normal m-0 mt-0.5">
              {durationText}
            </dd>
          </div>
        </div>

        {/* 4. Intake & Deadline */}
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="w-10 h-10 rounded-[10px] bg-white border border-[#F2D5E1] text-[#9E3560] flex items-center justify-center shrink-0"
          >
            <CalendarClock size={19} />
          </div>
          <div className="min-w-0">
            <dt className="text-[13px] font-bold text-[#59595A] leading-normal">
              {isEn ? 'Intake & Deadline' : 'ช่วงเวลาเปิดรับ & วันปิดรับสมัคร'}
            </dt>
            <dd className="text-[16px] font-bold text-[#1A1C1C] leading-normal m-0 mt-0.5 break-words">
              {intakeText}
            </dd>
            <dd className="text-[13.5px] text-[#59595A] m-0 mt-0.5">
              {position.deadline
                ? isEn
                  ? `Apply by ${deadlineText}`
                  : `ปิดรับสมัคร ${deadlineText}`
                : deadlineText}
            </dd>
          </div>
        </div>
      </dl>
    </section>
  );
}
