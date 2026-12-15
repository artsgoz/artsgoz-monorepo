import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MAJOR_OPTIONS,
  MINOR_OPTIONS,
  CURRICULUM_OPTIONS,
  DEFAULT_CURRICULUM,
} from '../constants.js';
import type { AcademicProfile } from '../types.js';
import { DropdownMenuContainer } from './DropdownMenuContainer.js';

interface ProfileSetupFormProps {
  initialProfile?: AcademicProfile | null;
  onSetupComplete: (profile: AcademicProfile) => void;
}

export function ProfileSetupForm({
  initialProfile,
  onSetupComplete,
}: ProfileSetupFormProps) {
  const { t, i18n } = useTranslation('credit_tracking');
  const isEn = i18n.language?.startsWith('en');

  const [major, setMajor] = useState(
    initialProfile?.major || 'profile.select_major',
  );
  const [minor, setMinor] = useState(
    initialProfile?.minor || 'profile.select_minor',
  );
  const [curriculum, setCurriculum] = useState(
    initialProfile?.curriculum || DEFAULT_CURRICULUM,
  );
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !major ||
      major === 'profile.select_major' ||
      major === 'credit_tracking.profile.select_major'
    ) {
      setError(
        t('profile.error_major', {
          defaultValue: isEn ? 'Please select a major' : 'กรุณาเลือกวิชาเอก',
        }),
      );
      return;
    }
    if (
      !minor ||
      minor === 'profile.select_minor' ||
      minor === 'credit_tracking.profile.select_minor'
    ) {
      setError(
        t('profile.error_minor', {
          defaultValue: isEn ? 'Please select a minor' : 'กรุณาเลือกวิชาโท',
        }),
      );
      return;
    }
    if (
      !curriculum ||
      curriculum === 'profile.select_curriculum' ||
      curriculum === 'credit_tracking.profile.select_curriculum'
    ) {
      setError(
        t('profile.error_curriculum', {
          defaultValue: isEn ? 'Please select a curriculum' : 'กรุณาเลือกหลักสูตร',
        }),
      );
      return;
    }

    setError('');
    onSetupComplete({ major, minor, curriculum });
  };

  const currentMajorKey = major
    ? major.replace(/^credit_tracking\./, '').replace(/^majors\./, '')
    : '';

  const filteredMinorOptions = MINOR_OPTIONS.filter((opt) => {
    if (opt === 'profile.select_minor' || opt === 'minors.none') return true;
    const minorKey = opt
      .replace(/^credit_tracking\./, '')
      .replace(/^minors\./, '');
    return minorKey !== currentMajorKey;
  });

  const handleMajorChange = (newMajor: string) => {
    setMajor(newMajor);
    setError('');
    const newMajorKey = newMajor
      .replace(/^credit_tracking\./, '')
      .replace(/^majors\./, '');
    const currentMinorKey = minor
      .replace(/^credit_tracking\./, '')
      .replace(/^minors\./, '');
    if (newMajorKey && currentMinorKey === newMajorKey) {
      setMinor('minors.none');
    }
  };

  return (
    <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-8 pt-10 sm:pt-14 pb-20 font-[ChulaCharasNew]">
      {/* Top-Left Page Title matching Figma 6110:23288 */}
      <div className="flex flex-col gap-1 mb-10 sm:mb-14">
        <h1 className="m-0 font-bold text-[30px] sm:text-[36px] leading-normal text-black">
          Academic Tracker
        </h1>
        <p className="m-0 font-bold text-[22px] sm:text-[28px] leading-normal text-[#6D6D6D]">
          {isEn ? 'Credit Tracking Table' : 'ตารางรวมหน่วยกิต'}
        </p>
      </div>

      {/* Centered Vertical Form Card matching Figma 6101:22583 */}
      <div className="w-full max-w-[566px] mx-auto bg-[#F7F8F9] rounded-[16px] shadow-[4px_8px_12px_rgba(0,0,0,0.16)] px-6 sm:px-[62px] pt-[48px] pb-[64px] flex flex-col items-center gap-8">
        <h2 className="m-0 text-black text-[28px] sm:text-[34px] font-bold text-center leading-normal">
          {isEn ? 'Enter Your Information' : 'กรุณากรอกข้อมูล'}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="w-full flex flex-col items-center gap-7"
        >
          {/* Vertically Stacked Dropdowns matching Figma 6110:22614 */}
          <div className="flex flex-col items-center gap-6 w-full">
            <DropdownMenuContainer
              id="select-major"
              label={isEn ? 'Major' : 'เอก'}
              value={major}
              options={MAJOR_OPTIONS}
              placeholder="profile.select_major"
              onChange={handleMajorChange}
              width={240}
            />
            <DropdownMenuContainer
              id="select-minor"
              label={isEn ? 'Minor' : 'โท'}
              value={minor}
              options={filteredMinorOptions}
              placeholder="profile.select_minor"
              onChange={(val) => {
                setMinor(val);
                setError('');
              }}
              width={240}
            />
            <DropdownMenuContainer
              id="select-curriculum"
              label={isEn ? 'Curriculum' : 'หลักสูตร'}
              value={curriculum}
              options={CURRICULUM_OPTIONS}
              placeholder="profile.select_curriculum"
              onChange={(val) => {
                setCurriculum(val);
                setError('');
              }}
              width={240}
            />
          </div>

          {error && (
            <div className="text-[#B2183A] text-[15px] font-bold text-center">
              {error}
            </div>
          )}

          {/* Full-width Pink Confirm Button matching Figma 6110:23275 */}
          <button
            type="submit"
            className="w-full h-[54px] rounded-[8px] bg-[#DE5D8F] hover:bg-[#CA5582] active:scale-[0.99] text-white font-bold text-[18px] border-none cursor-pointer transition-colors font-[ChulaCharasNew] mt-2"
          >
            {isEn ? 'Confirm' : 'ยืนยัน'}
          </button>
        </form>
      </div>
    </div>
  );
}
