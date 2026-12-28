export type WorkMode = 'onsite' | 'hybrid' | 'wfh';

export type AllowanceType = 'paid' | 'unpaid' | 'negotiable';

export type IntakePeriod = 'summer' | 'semester_1' | 'semester_2' | 'year_round';

export type InternshipSortOrder = 'newest' | 'deadline' | 'oldest';

export interface CompanyProfile {
  id: string;
  nameTh: string;
  nameEn: string;
  shortCode: string;
  logoUrl?: string;
  industryTh: string;
  industryEn: string;
  aboutTh: string;
  aboutEn: string;
  locationTh?: string;
  locationEn?: string;
  shortLocationTh?: string;
  shortLocationEn?: string;
  transitStation?: string;
  websiteUrl?: string;
}

export interface InternshipPosition {
  id: string;
  companyId: string;
  titleTh: string;
  titleEn: string;
  /** Optional shorter title for cards/recommendations */
  cardTitleTh?: string;
  cardTitleEn?: string;
  /** Optional department/function line shown in ข้อมูลเบื้องต้น */
  departmentLineTh?: string;
  departmentLineEn?: string;
  category: string;
  skills: string[];
  workMode: WorkMode;
  workScheduleTh?: string;
  workScheduleEn?: string;
  jobTypeTh?: string;
  jobTypeEn?: string;
  allowanceType: AllowanceType;
  allowanceDetailTh?: string;
  allowanceDetailEn?: string;
  locationTh?: string;
  locationEn?: string;
  shortLocationTh?: string;
  shortLocationEn?: string;
  transitStation?: string;
  durationTh?: string;
  durationEn?: string;
  intakePeriod: IntakePeriod;
  intakeLabelTh?: string;
  intakeLabelEn?: string;
  /** ISO date string (YYYY-MM-DD). Optional for graceful fallback when open-ended. */
  deadline?: string;
  postedAt: string;
  summaryTh: string;
  summaryEn: string;
  responsibilitiesTh?: string[];
  responsibilitiesEn?: string[];
  mustHaveTh?: string[];
  mustHaveEn?: string[];
  niceToHaveTh?: string[];
  niceToHaveEn?: string[];
  benefitsTh?: string[];
  benefitsEn?: string[];
  documentsRequiredTh?: string[];
  documentsRequiredEn?: string[];
  applicationStepsTh?: string[];
  applicationStepsEn?: string[];
  applyUrl?: string;
  applyEmail?: string;
  thumbnail?: string;
}

export interface InternshipFilterState {
  searchQuery: string;
  category: string;
  workMode: WorkMode | 'all';
  allowance: 'all' | 'paid' | 'unpaid';
  intakePeriod: IntakePeriod | 'all';
  savedOnly: boolean;
  sortBy: InternshipSortOrder;
  companyId: string | null;
}
