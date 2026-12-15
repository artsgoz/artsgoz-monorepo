import type { InternshipItem } from '../../api/types.js';
import type {
  AllowanceType,
  CompanyProfile,
  InternshipPosition,
  WorkMode,
} from './types.js';

function extractTaggedBlock(raw: string, label: string): string {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`\\[${escaped}\\]\\n([\\s\\S]*?)(?=\\n\\n\\[|$)`);
  const match = raw.match(re);
  return match ? match[1].trim() : '';
}

function extractInlineMeta(raw: string, label: string): string {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`^${escaped}:\\s*(.+)$`, 'm');
  const match = raw.match(re);
  return match ? match[1].trim() : '';
}

function splitBullets(raw: string): string[] | undefined {
  const lines = raw
    .split('\n')
    .map((s) => s.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
  return lines.length > 0 ? lines : undefined;
}

export function mapBackendInternshipToPosition(item: InternshipItem): {
  position: InternshipPosition;
  company: CompanyProfile;
} {
  const detail = item.detail || '';
  const hasStructured =
    detail.includes('[รายละเอียด]') || detail.includes('รูปแบบงาน:');

  const workModeRaw = extractInlineMeta(detail, 'รูปแบบงาน').toLowerCase();
  const workMode: WorkMode =
    workModeRaw === 'onsite'
      ? 'onsite'
      : workModeRaw === 'wfh' || workModeRaw === 'remote'
        ? 'wfh'
        : 'hybrid';

  const stipend = extractInlineMeta(detail, 'ค่าตอบแทน');
  const allowanceType: AllowanceType = stipend
    ? stipend.includes('ไม่') || stipend === '0'
      ? 'unpaid'
      : 'paid'
    : 'negotiable';

  const duration = extractInlineMeta(detail, 'ระยะเวลา') || undefined;
  const summary =
    (hasStructured ? extractTaggedBlock(detail, 'รายละเอียด') : detail) ||
    item.position;
  const responsibilities = splitBullets(
    extractTaggedBlock(detail, 'หน้าที่ความรับผิดชอบ'),
  );
  const mustHave = splitBullets(
    extractTaggedBlock(detail, 'คุณสมบัติที่จำเป็น'),
  );
  const niceToHave = splitBullets(
    extractTaggedBlock(detail, 'คุณสมบัติเพิ่มเติม'),
  );
  const benefits = splitBullets(extractTaggedBlock(detail, 'สวัสดิการ'));
  const documents = splitBullets(
    extractTaggedBlock(detail, 'เอกสารประกอบการสมัคร'),
  );

  const companyId = `api-co-${item.id}`;
  const shortCode =
    item.logo_placeholder?.trim() ||
    item.company.trim().slice(0, 2).toUpperCase() ||
    'CO';
  const langTag = (item.language_tag || 'english').toLowerCase();

  const company: CompanyProfile = {
    id: companyId,
    nameTh: item.company,
    nameEn: item.company,
    shortCode,
    logoUrl: item.logo_url || undefined,
    industryTh: item.location || 'องค์กรพันธมิตรคณะอักษรศาสตร์',
    industryEn: item.location || 'Faculty of Arts Partner Organization',
    aboutTh: summary,
    aboutEn: summary,
    locationTh: item.location || undefined,
    locationEn: item.location || undefined,
    shortLocationTh: item.location || undefined,
    shortLocationEn: item.location || undefined,
  };

  const position: InternshipPosition = {
    id: item.id,
    companyId,
    titleTh: item.position,
    titleEn: item.position,
    category: langTag,
    skills: langTag ? [langTag] : [],
    workMode,
    allowanceType,
    allowanceDetailTh: stipend || undefined,
    allowanceDetailEn: stipend || undefined,
    locationTh: item.location || undefined,
    locationEn: item.location || undefined,
    shortLocationTh: item.location || undefined,
    shortLocationEn: item.location || undefined,
    durationTh: duration,
    durationEn: duration,
    intakePeriod: 'year_round',
    deadline: item.deadline ? String(item.deadline).slice(0, 10) : undefined,
    postedAt: (item.created_at || new Date().toISOString()).slice(0, 10),
    summaryTh: summary,
    summaryEn: summary,
    responsibilitiesTh: responsibilities,
    responsibilitiesEn: responsibilities,
    mustHaveTh: mustHave,
    mustHaveEn: mustHave,
    niceToHaveTh: niceToHave,
    niceToHaveEn: niceToHave,
    benefitsTh: benefits,
    benefitsEn: benefits,
    documentsRequiredTh: documents,
    documentsRequiredEn: documents,
    applyUrl: item.apply_url || undefined,
    thumbnail: item.logo_url || undefined,
  };

  return { position, company };
}
