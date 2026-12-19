import { MAJOR_CURRICULUMS } from '@artsgoz/yellow-card-shared';
import type { CurriculumDocumentItem } from './types.js';

interface MajorDocumentMeta {
  majorId: string;
  departmentTh: string;
  departmentEn: string;
  downloadUrl: string;
}

const MAJOR_DOCUMENT_META: MajorDocumentMeta[] = [
  {
    majorId: 'thai',
    departmentTh: 'ภาควิชาภาษาไทย',
    departmentEn: 'Department of Thai',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/1-สาขาวิชาภาษาไทย.pdf',
  },
  {
    majorId: 'english',
    departmentTh: 'ภาควิชาภาษาอังกฤษ',
    departmentEn: 'Department of English',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2025/08/2-สาขาวิชาภาษาอังกฤษ_.pdf',
  },
  {
    majorId: 'history',
    departmentTh: 'ภาควิชาประวัติศาสตร์',
    departmentEn: 'Department of History',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/3-สาขาวิชาประวัติศาสตร์.pdf',
  },
  {
    majorId: 'geography',
    departmentTh: 'ภาควิชาภูมิศาสตร์',
    departmentEn: 'Department of Geography',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/4-สาขาวิชาภูมิศาสตร์และภูมิสารสนเทศ.pdf',
  },
  {
    majorId: 'information_studies',
    departmentTh: 'ภาควิชาบรรณารักษศาสตร์',
    departmentEn: 'Department of Library Science',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/5-สาขาวิชาสารสนเทศศึกษา.pdf',
  },
  {
    majorId: 'philosophy',
    departmentTh: 'ภาควิชาปรัชญา',
    departmentEn: 'Department of Philosophy',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/6-สาขาวิชาปรัชญา.pdf',
  },
  {
    majorId: 'dramatic_arts',
    departmentTh: 'ภาควิชาศิลปการละคร',
    departmentEn: 'Department of Dramatic Arts',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/7-สาขาวิชาศิลปการละคร.pdf',
  },
  {
    majorId: 'south_asian_languages',
    departmentTh: 'ภาควิชาภาษาตะวันออก',
    departmentEn: 'Department of Eastern Languages',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/8-สาขาวิชาภาษาเอเชียใต้.pdf',
  },
  {
    majorId: 'chinese',
    departmentTh: 'ภาควิชาภาษาตะวันออก',
    departmentEn: 'Department of Eastern Languages',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/9-สาขาวิชาภาษาจีน.pdf',
  },
  {
    majorId: 'japanese',
    departmentTh: 'ภาควิชาภาษาตะวันออก',
    departmentEn: 'Department of Eastern Languages',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/10-สาขาวิชาภาษาญี่ปุ่น.pdf',
  },
  {
    majorId: 'korean',
    departmentTh: 'ภาควิชาภาษาตะวันออก',
    departmentEn: 'Department of Eastern Languages',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/11-สาขาวิชาภาษาเกาหลี.pdf',
  },
  {
    majorId: 'french',
    departmentTh: 'ภาควิชาภาษาตะวันตก',
    departmentEn: 'Department of Western Languages',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/12-สาขาวิชาภาษาฝรั่งเศส.pdf',
  },
  {
    majorId: 'german',
    departmentTh: 'ภาควิชาภาษาตะวันตก',
    departmentEn: 'Department of Western Languages',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/13-สาขาวิชาภาษาเยอรมัน.pdf',
  },
  {
    majorId: 'spanish',
    departmentTh: 'ภาควิชาภาษาตะวันตก',
    departmentEn: 'Department of Western Languages',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/14-สาขาวิชาภาษาสเปน.pdf',
  },
  {
    majorId: 'italian',
    departmentTh: 'ภาควิชาภาษาตะวันตก',
    departmentEn: 'Department of Western Languages',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/15-สาขาวิชาภาษาอิตาเลียน.pdf',
  },
  {
    majorId: 'russian',
    departmentTh: 'ภาควิชาภาษาตะวันตก',
    departmentEn: 'Department of Western Languages',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/16-สาขาวิชาภาษารัสเซีย.pdf',
  },
  {
    majorId: 'world_literature',
    departmentTh: 'ภาควิชาวรรณคดีเปรียบเทียบ',
    departmentEn: 'Department of Comparative Literature',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/17-สาขาวิชาวรรณกรรมโลกและการเขียนเชิงสร้างสรรค์.pdf',
  },
  {
    majorId: 'language_technology',
    departmentTh: 'ภาควิชาภาษาศาสตร์',
    departmentEn: 'Department of Linguistics',
    downloadUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/18-สาขาวิชาเทคโนโลยีภาษาและสารสนเทศ.pdf',
  },
];

export const CURRICULUM_DOCUMENTS: CurriculumDocumentItem[] =
  MAJOR_DOCUMENT_META.map((meta) => {
    const info = MAJOR_CURRICULUMS[meta.majorId];
    const majorNameTh = info?.nameTh ?? meta.majorId;
    const majorNameEn = info?.nameEn ?? meta.majorId;
    return {
      id: `curriculum-${meta.majorId}`,
      majorId: meta.majorId,
      titleTh: `เอกสารหลักสูตร ${majorNameTh}`,
      titleEn: `B.A. Curriculum — ${majorNameEn}`,
      departmentTh: meta.departmentTh,
      departmentEn: meta.departmentEn,
      revisionTh: info?.revision || 'หลักสูตรปรับปรุง พ.ศ. 2566',
      revisionEn: 'Curriculum 2023 (B.A.)',
      totalCredits: info?.totalCredits || '129-131',
      fileFormat: 'PDF',
      downloadUrl: meta.downloadUrl,
    };
  });

export const ALL_DOCUMENT_DEPARTMENTS = 'ALL';

export const DOCUMENT_DEPARTMENT_OPTIONS: string[] = [
  ALL_DOCUMENT_DEPARTMENTS,
  ...Array.from(new Set(CURRICULUM_DOCUMENTS.map((d) => d.departmentTh))),
];

export const DOCUMENTS_PER_PAGE = 10;
