import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Settings } from 'lucide-react';
import { useAuth } from '@base-components';
import {
  academicApi,
  userApi,
  type CurriculumItem,
  type SectionType,
  type TrackedCourseItem,
} from '../../../api/index.js';
import type {
  AcademicProfile,
  Subject,
  SubjectCategory,
  CategoryProgress,
} from '../types.js';
import { CATEGORIES_CONFIG, MAJOR_OPTIONS, MINOR_OPTIONS, CURRICULUM_OPTIONS, DEFAULT_CURRICULUM } from '../constants.js';
import { DropdownMenuContainer } from './DropdownMenuContainer.js';
import { PDPAForm } from './PDPAForm.js';
import { ProfileSetupForm } from './ProfileSetupForm.js';
import { CreditsSummaryCard } from './CreditsSummaryCard.js';
import { CurriculumView } from './CurriculumView.js';
import { PlannerView } from './PlannerView.js';
import { AcademicTrackerNavBar, type ActiveTab } from './AcademicTrackerNavBar.js';
import { SummaryView } from './SummaryView.js';

import { generateSubjectsForProfile } from '../utils/subjectGenerator.js';

type AppStep = 'pdpa' | 'setup' | 'dashboard';

const FLOW_VERSION_KEY = 'tracker_flow_v2';
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function mapSectionTypeToCategory(sec: SectionType): SubjectCategory {
  switch (sec) {
    case 'BASIC':
      return 'categories.basic';
    case 'GENERAL':
      return 'categories.general';
    case 'MINOR':
      return 'categories.minor';
    case 'FREE':
      return 'categories.free';
    case 'SPECIFIC_REQUIREMENT':
    case 'SPECIALIZED':
    case 'SURVEY':
    default:
      return 'categories.major';
  }
}

function mapTrackedCourseToSubject(item: TrackedCourseItem): Subject {
  return {
    id: item.course_id,
    code: item.course_code,
    nameKey: item.name,
    credits: item.credits,
    category: mapSectionTypeToCategory(item.section_type),
    semester: item.semester || 1,
    completed: item.completed,
    group: item.group_name || item.section_title || undefined,
    isCustom: item.is_custom,
  };
}

function findMatchingCurriculum(
  curricula: CurriculumItem[],
  majorKey: string,
  minorKey: string,
): CurriculumItem | undefined {
  const deptCode = majorKey
    .replace(/^credit_tracking\./, '')
    .replace(/^majors\./, '');
  const hasMinor = Boolean(
    minorKey && minorKey !== 'minors.none' && minorKey !== 'profile.select_minor',
  );
  const desiredTrack = hasMinor ? 'MAJOR_MINOR' : 'SINGLE_MAJOR';
  return (
    curricula.find(
      (c) =>
        c.department?.code === deptCode && c.track_type === desiredTrack,
    ) ?? curricula.find((c) => c.department?.code === deptCode)
  );
}

export function CreditTrackingSection() {
  const { t, i18n } = useTranslation('credit_tracking');
  const { user, profile: authProfile } = useAuth();
  const isAuthenticated = Boolean(user || authProfile);
  const isEn = i18n.language?.startsWith('en');
  const [curricula, setCurricula] = useState<CurriculumItem[]>([]);
  const [activeCurriculumId, setActiveCurriculumId] = useState<string | null>(
    null,
  );

  const [step, setStep] = useState<AppStep>(() => {
    if (typeof window !== 'undefined') {
      try {
        // Start from PDPA on first visit to the updated flow so user sees PDPA -> Setup -> Planner -> Summary
        if (localStorage.getItem(FLOW_VERSION_KEY) !== '1') {
          return 'pdpa';
        }
        const savedStep = localStorage.getItem('tracker_step');
        if (savedStep) return savedStep as AppStep;
      } catch (e) {
        console.error('Failed to load tracker_step', e);
      }
    }
    return 'pdpa';
  });
  const [profile, setProfile] = useState<AcademicProfile | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedProfile = localStorage.getItem('tracker_profile');
        if (savedProfile) {
          const parsed = JSON.parse(savedProfile) as AcademicProfile;
          if (parsed.curriculum !== DEFAULT_CURRICULUM) {
            const migrated: AcademicProfile = { ...parsed, curriculum: DEFAULT_CURRICULUM };
            localStorage.setItem('tracker_profile', JSON.stringify(migrated));
            return migrated;
          }
          return parsed;
        }
      } catch (e) {
        console.error('Failed to load tracker_profile', e);
      }
    }
    return null;
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('planner');

  const [showSummaryTab, setShowSummaryTab] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('tracker_show_summary');
        return saved === 'true';
      } catch (e) {
        console.error('Failed to load tracker_show_summary', e);
      }
    }
    return false;
  });

  const [lastSavedTime, setLastSavedTime] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      try {
        return localStorage.getItem('tracker_last_saved_time') || '';
      } catch (e) {
        console.error('Failed to load tracker_last_saved_time', e);
      }
    }
    return '';
  });

  const [subjects, setSubjects] = useState<Subject[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedProfile = localStorage.getItem('tracker_profile');
        const parsedProfile = savedProfile ? JSON.parse(savedProfile) : null;
        if (parsedProfile?.major) {
          const generated = generateSubjectsForProfile(parsedProfile.major, parsedProfile.minor || '');
          const savedSubjects = localStorage.getItem('tracker_subjects');
          if (savedSubjects) {
            const parsed = JSON.parse(savedSubjects) as Subject[];
            const merged = [...parsed];
            generated.forEach((gen) => {
              if (!merged.some((s) => s.code === gen.code)) {
                merged.push(gen);
              }
            });
            return merged;
          }
          return generated;
        }
      } catch (e) {
        console.error('Failed to load tracker_subjects', e);
      }
    }
    return generateSubjectsForProfile('credit_tracking.majors.thai', '');
  });

  const [storageError, setStorageError] = useState<string | null>(null);

  // Mobile "ตั้งค่าหลักสูตร" settings modal (Figma 8104:29310)
  const [showMobileSettings, setShowMobileSettings] = useState(false);
  const [draftMajor, setDraftMajor] = useState('');
  const [draftMinor, setDraftMinor] = useState('');
  const [draftCurriculum, setDraftCurriculum] = useState(DEFAULT_CURRICULUM);

  const openMobileSettings = () => {
    if (!profile) return;
    setDraftMajor(profile.major);
    setDraftMinor(profile.minor);
    setDraftCurriculum(profile.curriculum || DEFAULT_CURRICULUM);
    setShowMobileSettings(true);
  };

  const handleConfirmMobileSettings = () => {
    if (!profile) return;
    const majorChanged = draftMajor !== profile.major;
    const minorChanged = draftMinor !== profile.minor;
    const nextProfile: AcademicProfile = {
      major: draftMajor,
      minor: draftMinor,
      curriculum: draftCurriculum || DEFAULT_CURRICULUM,
    };
    const nextSubjects =
      majorChanged || minorChanged
        ? generateSubjectsForProfile(nextProfile.major, nextProfile.minor)
        : subjects;
    setProfile(nextProfile);
    if (majorChanged || minorChanged) {
      setSubjects(nextSubjects);
    }
    saveState(step, nextProfile, nextSubjects);
    void syncCurriculumProfile(nextProfile);
    setShowMobileSettings(false);
  };

  useEffect(() => {
    if (!showMobileSettings) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowMobileSettings(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showMobileSettings]);

  useEffect(() => {
    const handleError = (e: Event) => {
      const customEvent = e as CustomEvent<{ message: string }>;
      setStorageError(customEvent.detail?.message || 'ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบการตั้งค่าเบราว์เซอร์');
    };
    window.addEventListener('localstorage-error', handleError);
    return () => window.removeEventListener('localstorage-error', handleError);
  }, []);

  // Save states helper
  const saveState = (newStep: AppStep, newProfile: AcademicProfile | null, newSubjects: Subject[]) => {
    try {
      localStorage.setItem('tracker_step', newStep);
      if (newProfile) {
        localStorage.setItem('tracker_profile', JSON.stringify(newProfile));
      } else {
        localStorage.removeItem('tracker_profile');
      }
      localStorage.setItem('tracker_subjects', JSON.stringify(newSubjects));
    } catch (e) {
      console.error('Failed to save tracker state', e);
      setStorageError('ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบการตั้งค่าเบราว์เซอร์');
    }
  };

  // Load available curricula from live backend
  useEffect(() => {
    let active = true;
    void academicApi
      .getCurricula()
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setCurricula(res.data);
        }
      })
      .catch(() => {
        // Offline/mock fallback handled seamlessly
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync PDPA status and student credit tracking overview from live backend when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    void Promise.all([
      userApi.getPdpaStatus(),
      academicApi.getCreditTrackingSubjects(),
    ])
      .then(([pdpaRes, trackingRes]) => {
        if (!active) return;
        const agreed = pdpaRes.data?.agreed === true;
        const overview = trackingRes.data;
        if (overview?.curriculum) {
          const deptCode = overview.curriculum.department?.code || 'thai';
          const matchedMinor = overview.minor_department_id
            ? curricula.find(
                (c) =>
                  (c.track_type === 'MINOR' || c.track_type === 'MINOR_ONLY') &&
                  c.department_id === overview.minor_department_id,
              )
            : undefined;
          const minorCode = matchedMinor?.department?.code;
          const syncedProfile: AcademicProfile = {
            major: `majors.${deptCode}`,
            minor: minorCode ? `minors.${minorCode}` : 'minors.none',
            curriculum: overview.curriculum.active_year || DEFAULT_CURRICULUM,
          };
          const syncedSubjects = overview.subjects.map(mapTrackedCourseToSubject);
          try {
            localStorage.setItem(FLOW_VERSION_KEY, '1');
          } catch {
            // ignore storage errors
          }
          setActiveCurriculumId(overview.curriculum.id);
          setProfile(syncedProfile);
          if (syncedSubjects.length > 0) {
            setSubjects(syncedSubjects);
          }
          setStep('dashboard');
        } else if (agreed) {
          try {
            localStorage.setItem(FLOW_VERSION_KEY, '1');
          } catch {
            // ignore storage errors
          }
          setStep((prev) => (prev === 'pdpa' ? 'setup' : prev));
        }
      })
      .catch(() => {
        // Keep local flow state if API is unreachable
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, curricula]);

  const syncCurriculumProfile = async (nextProfile: AcademicProfile) => {
    if (!isAuthenticated || curricula.length === 0) return;
    const matched = findMatchingCurriculum(
      curricula,
      nextProfile.major,
      nextProfile.minor,
    );
    if (!matched) return;
    const minorCode = (nextProfile.minor || '')
      .replace(/^credit_tracking\./, '')
      .replace(/^minors\./, '');
    const matchedMinor =
      minorCode && minorCode !== 'none' && minorCode !== 'profile.select_minor'
        ? curricula.find(
            (c) =>
              (c.track_type === 'MINOR' || c.track_type === 'MINOR_ONLY') &&
              c.department?.code === minorCode,
          )
        : undefined;
    try {
      await academicApi.updateCreditTrackingProfile({
        curriculum_id: matched.id,
        minor_department_id: matchedMinor?.department_id ?? null,
      });
      setActiveCurriculumId(matched.id);
      const res = await academicApi.getCreditTrackingSubjects(matched.id);
      if (res.data?.subjects?.length) {
        const mapped = res.data.subjects.map(mapTrackedCourseToSubject);
        setSubjects(mapped);
        saveState('dashboard', nextProfile, mapped);
      }
    } catch {
      // Keep local generated subjects if backend fails
    }
  };

  const handleConfirmPDPA = () => {
    try {
      localStorage.setItem(FLOW_VERSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    if (isAuthenticated) {
      void userApi.recordPdpa(true, '1.0').catch(() => {
        // Non-blocking sync when offline
      });
    }
    setStep('setup');
    saveState('setup', profile, subjects);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmSetup = (setupProfile: AcademicProfile) => {
    const newSubjects = generateSubjectsForProfile(setupProfile.major, setupProfile.minor);
    setProfile(setupProfile);
    setSubjects(newSubjects);
    setActiveTab('planner');
    setStep('dashboard');
    saveState('dashboard', setupProfile, newSubjects);
    void syncCurriculumProfile(setupProfile);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestartFlow = () => {
    setStep('pdpa');
    setShowSummaryTab(false);
    setActiveTab('planner');
    try {
      localStorage.setItem('tracker_step', 'pdpa');
      localStorage.removeItem('tracker_show_summary');
    } catch {
      // ignore storage errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSubject = (id: string) => {
    const target = subjects.find((s) => s.id === id);
    const nextCompleted = target ? !target.completed : true;
    const nextSubjects = subjects.map((sub) =>
      sub.id === id ? { ...sub, completed: nextCompleted } : sub
    );
    setSubjects(nextSubjects);
    saveState(step, profile, nextSubjects);

    if (isAuthenticated && UUID_REGEX.test(id)) {
      void academicApi
        .upsertStudentCourse(id, {
          semester: target?.semester ?? 1,
          completed: nextCompleted,
        })
        .catch(() => undefined);
    }
  };

  const handleAddSubject = (newSub: Subject) => {
    const nextSubjects = [...subjects, newSub];
    setSubjects(nextSubjects);
    saveState(step, profile, nextSubjects);

    if (isAuthenticated) {
      void academicApi
        .addCustomSubject({
          course_code: newSub.code,
          name: newSub.nameKey,
          credits: newSub.credits,
          semester: newSub.semester || 1,
          completed: newSub.completed,
        })
        .then((res) => {
          if (res.data?.course_id) {
            const persisted = mapTrackedCourseToSubject(res.data);
            setSubjects((prev) =>
              prev.map((s) => (s.id === newSub.id ? persisted : s)),
            );
          }
        })
        .catch(() => undefined);
    }
  };

  const handleDeleteSubject = (id: string) => {
    const nextSubjects = subjects.filter((sub) => sub.id !== id);
    setSubjects(nextSubjects);
    saveState(step, profile, nextSubjects);

    if (isAuthenticated && UUID_REGEX.test(id)) {
      void academicApi.deleteCustomSubject(id).catch(() => undefined);
    }
  };

  const handleUpdateMajor = (newMajor: string) => {
    if (!profile) return;
    const newMajorKey = newMajor.replace(/^credit_tracking\./, '').replace(/^majors\./, '');
    const currentMinorKey = profile.minor ? profile.minor.replace(/^credit_tracking\./, '').replace(/^minors\./, '') : '';
    const nextMinor = (newMajorKey && currentMinorKey === newMajorKey) ? 'minors.none' : profile.minor;
    const nextProfile = { ...profile, major: newMajor, minor: nextMinor };
    const nextSubjects = generateSubjectsForProfile(newMajor, nextMinor);
    setProfile(nextProfile);
    setSubjects(nextSubjects);
    saveState(step, nextProfile, nextSubjects);
    void syncCurriculumProfile(nextProfile);
  };

  const handleUpdateMinor = (newMinor: string) => {
    if (!profile) return;
    const nextProfile = { ...profile, minor: newMinor };
    const nextSubjects = generateSubjectsForProfile(profile.major, newMinor);
    setProfile(nextProfile);
    setSubjects(nextSubjects);
    saveState(step, nextProfile, nextSubjects);
    void syncCurriculumProfile(nextProfile);
  };

  const handleUpdateCurriculum = (newCurriculum: string) => {
    if (!profile) return;
    const nextProfile = { ...profile, curriculum: newCurriculum };
    setProfile(nextProfile);
    saveState(step, nextProfile, subjects);
    if (isAuthenticated && activeCurriculumId) {
      void syncCurriculumProfile(nextProfile);
    }
  };

  const handleConfirmPlan = () => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;

    setShowSummaryTab(true);
    setLastSavedTime(timeStr);
    setActiveTab('summary');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      localStorage.setItem('tracker_show_summary', 'true');
      localStorage.setItem('tracker_last_saved_time', timeStr);
    } catch (e) {
      console.error('Failed to save summary confirmation state', e);
    }
  };

  // Calculate live progress for each category
  const progressList = useMemo<CategoryProgress[]>(() => {
    return CATEGORIES_CONFIG.map((cfg) => {
      const catCompleted = subjects
        .filter((sub) => sub.category === cfg.category && sub.completed)
        .reduce((sum, sub) => sum + sub.credits, 0);

      return {
        category: cfg.category,
        completed: catCompleted,
        required: cfg.required,
      };
    });
  }, [subjects]);

  // Handle rendering of current step
  if (step === 'pdpa') {
    return <PDPAForm onConfirm={handleConfirmPDPA} />;
  }

  if (step === 'setup' || !profile) {
    return (
      <ProfileSetupForm
        initialProfile={profile}
        onSetupComplete={handleConfirmSetup}
      />
    );
  }

  const filteredDraftMinorOptions = MINOR_OPTIONS.filter((opt) => {
    if (opt === 'profile.select_minor' || opt === 'minors.none') return true;
    const currentMajorKey = draftMajor
      ? draftMajor.replace(/^credit_tracking\./, '').replace(/^majors\./, '')
      : '';
    const minorKey = opt.replace(/^credit_tracking\./, '').replace(/^minors\./, '');
    return minorKey !== currentMajorKey;
  });

  const handleDraftMajorChange = (newMajor: string) => {
    setDraftMajor(newMajor);
    const newMajorKey = newMajor.replace(/^credit_tracking\./, '').replace(/^majors\./, '');
    const currentMinorKey = draftMinor
      ? draftMinor.replace(/^credit_tracking\./, '').replace(/^minors\./, '')
      : '';
    if (newMajorKey && currentMinorKey === newMajorKey) {
      setDraftMinor('minors.none');
    }
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 md:px-8 py-6 sm:py-10 md:py-14 font-[ChulaCharasNew] min-w-0">
      {/* Top Header Section with profile display */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-6 mb-5 md:mb-8 lg:mb-10 min-w-0">
        <div className="flex items-start justify-between gap-3 min-w-0 w-full lg:w-auto">
          <div className="min-w-0">
            <h1 className="text-black text-[22px] sm:text-[30px] md:text-[36px] font-bold leading-snug sm:leading-normal py-0.5 mb-0.5 sm:mb-1">
              {t('title')}
            </h1>
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              <h2 className="text-[#6D6D6D] text-[16px] sm:text-[18px] md:text-[20px] font-medium m-0 leading-snug">
                {t('subtitle')}
              </h2>
              <button
                type="button"
                onClick={handleRestartFlow}
                className="hidden md:inline-block print:hidden text-[14px] font-bold text-[#9E3560] hover:underline bg-transparent border-none p-0 cursor-pointer"
              >
                {isEn ? 'Restart setup' : 'เริ่มกรอกใหม่'}
              </button>
            </div>
          </div>

          {/* Mobile "ตั้งค่าหลักสูตร" Settings Button matching Figma 8104:29310 / 8386:25795 / 8399:27318 */}
          <button
            type="button"
            onClick={openMobileSettings}
            aria-expanded={showMobileSettings}
            className={`md:hidden print:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] text-[13.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors mt-1 ${
              showMobileSettings
                ? 'bg-[#DE5D8F] border border-[#DE5D8F] text-white'
                : 'bg-white border border-[#DE5D8F] text-[#DE5D8F] hover:bg-[#F5F5F6]'
            }`}
          >
            <span>{isEn ? 'Curriculum Settings' : 'ตั้งค่าหลักสูตร'}</span>
            <Settings size={15} strokeWidth={2.2} className="shrink-0" />
          </button>
        </div>

        {/* Tablet & Desktop inline Major/Minor/Curriculum dropdowns */}
        <div className="hidden md:flex flex-row flex-wrap gap-4 lg:gap-6 items-end min-w-0 w-full lg:w-auto">
          <DropdownMenuContainer
            id="select-major"
            label={t('profile.major_label')}
            value={profile.major}
            options={MAJOR_OPTIONS}
            placeholder="profile.select_major"
            onChange={handleUpdateMajor}
            width={200}
          />
          <DropdownMenuContainer
            id="select-minor"
            label={t('profile.minor_label')}
            value={profile.minor}
            options={MINOR_OPTIONS.filter(opt => {
              if (opt === 'profile.select_minor' || opt === 'minors.none') return true;
              const currentMajorKey = profile.major ? profile.major.replace(/^credit_tracking\./, '').replace(/^majors\./, '') : '';
              const minorKey = opt.replace(/^credit_tracking\./, '').replace(/^minors\./, '');
              return minorKey !== currentMajorKey;
            })}
            placeholder="profile.select_minor"
            onChange={handleUpdateMinor}
            width={200}
          />
          <DropdownMenuContainer
            id="select-curriculum"
            label={t('profile.curriculum_label')}
            value={profile.curriculum}
            options={CURRICULUM_OPTIONS}
            placeholder="profile.select_curriculum"
            onChange={handleUpdateCurriculum}
            width={200}
          />
        </div>
      </div>

      {/* Desktop & Tablet Credit Summary Table (mobile uses compact Total dropdown in Planner & Total card in Summary) */}
      {activeTab !== 'summary' && (
        <div className="hidden md:flex w-full justify-center mt-4 sm:mt-8 mb-8 sm:mb-12">
          <CreditsSummaryCard progressList={progressList} />
        </div>
      )}

      {/* Navigation Tabs Bar */}
      <div className="w-full max-w-[1062px] mx-auto mb-5 sm:mb-8 overflow-hidden print:hidden">
        <AcademicTrackerNavBar activeTab={activeTab} onTabChange={setActiveTab} showSummary={showSummaryTab} />
      </div>

      {/* Main Tab Views Switch */}
      <div className="mt-4 sm:mt-8 min-w-0">
        {activeTab === 'curriculum' && (
          <CurriculumView subjects={subjects} onToggleSubject={handleToggleSubject} profile={profile} />
        )}
        {activeTab === 'planner' && (
          <PlannerView
            subjects={subjects}
            onToggleSubject={handleToggleSubject}
            onAddSubject={handleAddSubject}
            onDeleteSubject={handleDeleteSubject}
            profile={profile}
            progressList={progressList}
            onConfirmPlan={handleConfirmPlan}
          />
        )}
        {activeTab === 'summary' && (
          <SummaryView
            subjects={subjects}
            profile={profile}
            progressList={progressList}
            lastSavedTime={lastSavedTime}
          />
        )}
      </div>

      {/* Mobile "ตั้งค่าหลักสูตร" Modal matching Figma 8104:29310 */}
      {showMobileSettings && (
        <div
          className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[2px] flex items-center justify-center p-4 md:hidden"
          onClick={() => setShowMobileSettings(false)}
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? 'Curriculum Settings' : 'ตั้งค่าหลักสูตร'}
        >
          <div
            className="w-full max-w-[320px] bg-[#F7F8F9] rounded-[16px] shadow-[0_12px_32px_rgba(0,0,0,0.2)] px-6 py-7 flex flex-col items-center gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex flex-col gap-4">
              <DropdownMenuContainer
                id="mobile-select-major"
                label={t('profile.major_label')}
                value={draftMajor}
                options={MAJOR_OPTIONS}
                placeholder="profile.select_major"
                onChange={handleDraftMajorChange}
                width="100%"
              />
              <DropdownMenuContainer
                id="mobile-select-minor"
                label={t('profile.minor_label')}
                value={draftMinor}
                options={filteredDraftMinorOptions}
                placeholder="profile.select_minor"
                onChange={setDraftMinor}
                width="100%"
              />
              <DropdownMenuContainer
                id="mobile-select-curriculum"
                label={t('profile.curriculum_label')}
                value={draftCurriculum}
                options={CURRICULUM_OPTIONS}
                placeholder="profile.select_curriculum"
                onChange={setDraftCurriculum}
                width="100%"
              />
            </div>

            <button
              type="button"
              onClick={handleConfirmMobileSettings}
              className="mt-1 min-w-[120px] h-[44px] px-8 rounded-[8px] bg-[#DE5D8F] hover:bg-[#CA5582] text-white font-bold text-[16px] border-none cursor-pointer transition-colors"
            >
              {isEn ? 'Confirm' : 'ยืนยัน'}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowMobileSettings(false);
                handleRestartFlow();
              }}
              className="text-[13px] font-bold text-[#9E3560] hover:underline bg-transparent border-none p-0 cursor-pointer"
            >
              {isEn ? 'Restart setup from PDPA' : 'เริ่มกรอกข้อมูลใหม่'}
            </button>
          </div>
        </div>
      )}

      {storageError && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#DE5D8F] text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-3 font-[ChulaCharasNew] text-[15px] font-bold">
          <span>{storageError}</span>
          <button
            type="button"
            onClick={() => setStorageError(null)}
            className="text-white hover:opacity-80 font-bold ml-2 border-none bg-transparent cursor-pointer text-lg leading-none"
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
