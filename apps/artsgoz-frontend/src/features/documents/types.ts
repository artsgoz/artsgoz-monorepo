export interface CurriculumDocumentItem {
  id: string;
  majorId: string;
  titleTh: string;
  titleEn: string;
  departmentTh: string;
  departmentEn: string;
  revisionTh: string;
  revisionEn: string;
  totalCredits: string;
  fileFormat: 'PDF';
  downloadUrl: string;
  isRaw?: boolean;
}
