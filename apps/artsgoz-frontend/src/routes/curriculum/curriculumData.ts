import { MAJOR_CURRICULUMS } from '@artsgoz/yellow-card-shared';
import type { CourseDetail } from '@artsgoz/yellow-card-shared';

export interface MajorCareerItem {
  titleTh: string;
  titleEn: string;
  descTh: string;
  descEn: string;
}

export interface CurriculumMajorProfile {
  id: string;
  initials: string;
  nameTh: string;
  nameEn: string;
  departmentTh: string;
  departmentEn: string;
  revisionTh: string;
  revisionEn: string;
  totalCredits: string;
  studyFormatTh: string;
  studyFormatEn: string;
  majorCredits: number;
  minorCredits: number;
  compulsoryCredits: number;
  specifiedCredits: number;
  specializedCredits: number;
  summaryTh: string;
  summaryEn: string;
  pdfUrl: string;
  websiteUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  accentColor: string;
  careers: MajorCareerItem[];
  courses: CourseDetail[];
}

interface MajorSeed {
  id: string;
  initials: string;
  departmentTh: string;
  departmentEn: string;
  pdfUrl: string;
  websiteUrl: string;
  accentColor: string;
  summaryTh: string;
  summaryEn: string;
  careers: MajorCareerItem[];
  fallbackNameTh?: string;
  fallbackNameEn?: string;
  fallbackTotalCredits?: string;
  fallbackMajorCredits?: number;
  fallbackMinorCredits?: number;
}

const DEFAULT_ARTS_FB = 'https://www.facebook.com/ArtsChulalongkorn';
const DEFAULT_ARTS_IG = 'https://www.instagram.com/arts_goz/';

const MAJOR_SEEDS: MajorSeed[] = [
  {
    id: 'thai',
    initials: 'TH',
    departmentTh: 'ภาควิชาภาษาไทย',
    departmentEn: 'Department of Thai',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/1-สาขาวิชาภาษาไทย.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/thai/',
    accentColor: '#DE5D8F',
    summaryTh:
      'มุ่งเน้นการศึกษาภาษาไทย วรรณคดีไทย คติชนวิทยา และการใช้ภาษาไทยอย่างมีวิจารณญาณและสร้างสรรค์ ทั้งในบริบทวิชาการและสื่อร่วมสมัย',
    summaryEn:
      'Focuses on Thai linguistics, Thai literature, folklore, and critical/creative Thai communication across academic and contemporary media contexts.',
    careers: [
      {
        titleTh: 'บรรณาธิการและนักเขียนคอนเทนต์ / สื่อสารมวลชน',
        titleEn: 'Editor, Content Writer & Media Producer',
        descTh: 'ทำงานในสำนักพิมพ์ สื่อออนไลน์ ทีมผลิตคอนเทนต์ บทภาพยนตร์ และงานประชาสัมพันธ์องค์กร',
        descEn: 'Work in publishing houses, digital media, scriptwriting, and corporate communications.',
      },
      {
        titleTh: 'นักภาษาไทยและผู้เชี่ยวชาญด้านการสื่อสารองค์กร',
        titleEn: 'Thai Language Specialist & Corporate Communicator',
        descTh: 'วางกลยุทธ์การสื่อสาร ตรวจทานภาษาเชิงวิชาการและเอกสารทางการในหน่วยงานรัฐและเอกชน',
        descEn: 'Lead communication strategy and editorial quality in public and private organizations.',
      },
      {
        titleTh: 'อาจารย์ นักวิชาการ และผู้สอนภาษาไทยให้ชาวต่างชาติ',
        titleEn: 'Educator, Researcher & Thai-as-a-Foreign-Language Instructor',
        descTh: 'สอนภาษาและวรรณคดีไทย วิจัยด้านภาษาและวัฒนธรรม หรือสอนภาษาไทยแก่นักเรียนต่างชาติทั้งในและต่างประเทศ',
        descEn: 'Teach Thai language/literature, conduct humanities research, or teach Thai to international learners.',
      },
    ],
  },
  {
    id: 'english',
    initials: 'EN',
    departmentTh: 'ภาควิชาภาษาอังกฤษ',
    departmentEn: 'Department of English',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2025/08/2-สาขาวิชาภาษาอังกฤษ_.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/english/',
    accentColor: '#CA5582',
    summaryTh:
      'พัฒนาทักษะภาษาอังกฤษขั้นสูง ภาษาศาสตร์ วรรณคดีอังกฤษและอเมริกัน การแปล และการสื่อสารข้ามวัฒนธรรมในระดับสากล',
    summaryEn:
      'Develops advanced English proficiency, linguistics, Anglophone literature, translation, and intercultural communication.',
    careers: [
      {
        titleTh: 'นักแปล ล่าม และผู้เชี่ยวชาญด้าน Localization',
        titleEn: 'Translator, Interpreter & Localization Specialist',
        descTh: 'แปลเอกสารธุรกิจ วรรณกรรม สื่อบันเทิง ซับไตเติล และปรับภาษาให้เหมาะกับตลาดสากล',
        descEn: 'Translate corporate, literary, and media content or localize products for global markets.',
      },
      {
        titleTh: 'เจ้าหน้าที่สื่อสารองค์กร การตลาดระหว่างประเทศ และประชาสัมพันธ์',
        titleEn: 'International Marketing, PR & Corporate Communications',
        descTh: 'ดูแลภาพลักษณ์แบรนด์ แคมเปญสองภาษา และการประสานงานกับพาร์ตเนอร์ต่างประเทศในบริษัทข้ามชาติ',
        descEn: 'Manage global brand messaging, bilingual campaigns, and international partnerships.',
      },
      {
        titleTh: 'นักการทูต องค์กรระหว่างประเทศ และอาจารย์ผู้สอนภาษาอังกฤษ',
        titleEn: 'Diplomat, International Organizations & English Educator',
        descTh: 'ปฏิบัติงานในกระทรวงการต่างประเทศ องค์กร NGO ระหว่างประเทศ หรือศึกษาต่อและสอนภาษาอังกฤษระดับสูง',
        descEn: 'Serve in diplomatic missions, international NGOs, or teach academic English.',
      },
    ],
  },
  {
    id: 'history',
    initials: 'HS',
    departmentTh: 'ภาควิชาประวัติศาสตร์',
    departmentEn: 'Department of History',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/3-สาขาวิชาประวัติศาสตร์.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/history/',
    accentColor: '#EA6D24',
    summaryTh:
      'ศึกษาประวัติศาสตร์ไทย เอเชีย และโลก ฝึกการวิเคราะห์หลักฐานชั้นต้น การคิดเชิงวิพากษ์ และการเข้าใจพลวัตสังคมการเมืองร่วมสมัย',
    summaryEn:
      'Explores Thai, Asian, and world history, training students in primary-source analysis, critical inquiry, and socio-political context.',
    careers: [
      {
        titleTh: 'นักวิจัย นโยบายสาธารณะ และนักวิเคราะห์สังคมการเมือง',
        titleEn: 'Policy Researcher & Socio-Political Analyst',
        descTh: 'วิเคราะห์ข้อมูลเชิงลึกและจัดทำรายงานวิจัยให้สถาบันวิชาการ หน่วยงานรัฐ และองค์กรระหว่างประเทศ',
        descEn: 'Conduct policy research and analytical briefings for think tanks, ministries, and NGOs.',
      },
      {
        titleTh: 'ภัณฑารักษ์ นักจดหมายเหตุ และผู้เชี่ยวชาญด้านพิพิธภัณฑ์',
        titleEn: 'Curator, Archivist & Heritage Specialist',
        descTh: 'ดูแลนิทรรศการ พิพิธภัณฑ์ หอจดหมายเหตุ และโครงการอนุรักษ์มรดกทางวัฒนธรรม',
        descEn: 'Curate museum exhibitions, manage historical archives, and lead cultural heritage initiatives.',
      },
      {
        titleTh: 'นักข่าว สารคดี และผู้ผลิตสื่อเชิงความรู้',
        titleEn: 'Journalist, Documentary Researcher & Content Producer',
        descTh: 'ค้นคว้าข้อมูลและเล่าเรื่องเชิงลึกในสื่อสิ่งพิมพ์ สารคดี พอดแคสต์ และสื่อออนไลน์',
        descEn: 'Produce in-depth journalism, historical documentaries, and educational media.',
      },
    ],
  },
  {
    id: 'geography',
    initials: 'GE',
    departmentTh: 'ภาควิชาภูมิศาสตร์',
    departmentEn: 'Department of Geography',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/4-สาขาวิชาภูมิศาสตร์และภูมิสารสนเทศ.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/geography/',
    accentColor: '#64A93C',
    summaryTh:
      'บูรณาการความรู้ภูมิศาสตร์กายภาพ ภูมิศาสตร์มนุษย์ และเทคโนโลยีภูมิสารสนเทศ (GIS & Remote Sensing) เพื่อการวางแผนเมืองและสิ่งแวดล้อม',
    summaryEn:
      'Integrates physical/human geography with GIS and Remote Sensing for urban planning, sustainability, and spatial analytics.',
    careers: [
      {
        titleTh: 'นักวิเคราะห์ระบบสารสนเทศภูมิศาสตร์ (GIS Analyst / Spatial Data)',
        titleEn: 'GIS & Spatial Data Analyst',
        descTh: 'วิเคราะห์ข้อมูลเชิงพื้นที่ ทำแผนที่ดิจิทัล และสนับสนุนการตัดสินใจด้านโลจิสติกส์ อสังหาริมทรัพย์ และธุรกิจค้าปลีก',
        descEn: 'Build spatial models and digital maps for logistics, real estate, and retail location intelligence.',
      },
      {
        titleTh: 'นักวางผังเมืองและที่ปรึกษาด้านสิ่งแวดล้อมและความยั่งยืน',
        titleEn: 'Urban Planner & Environmental / ESG Consultant',
        descTh: 'ประเมินผลกระทบสิ่งแวดล้อม วางแผนพัฒนาเมืองอัจฉริยะ และการจัดการภัยพิบัติในภาครัฐและเอกชน',
        descEn: 'Support urban development, climate resilience, and ESG/environmental impact projects.',
      },
      {
        titleTh: 'นักวิจัยภูมิสารสนเทศและการสำรวจระยะไกล (Remote Sensing)',
        titleEn: 'Remote Sensing & Geospatial Researcher',
        descTh: 'วิเคราะห์ภาพถ่ายดาวเทียมเพื่อการเกษตร ป่าไม้ และการจัดการทรัพยากรธรรมชาติ',
        descEn: 'Analyze satellite imagery for agriculture, forestry, and resource management.',
      },
    ],
  },
  {
    id: 'information_studies',
    initials: 'IS',
    departmentTh: 'ภาควิชาบรรณารักษศาสตร์',
    departmentEn: 'Department of Library Science',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/5-สาขาวิชาสารสนเทศศึกษา.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/libsci/',
    accentColor: '#3484F9',
    summaryTh:
      'มุ่งพัฒนาผู้เชี่ยวชาญด้านการจัดการสารสนเทศ การออกแบบประสบการณ์ผู้ใช้ (UX) การจัดการความรู้ (KM) และระบบข้อมูลดิจิทัลในองค์กร',
    summaryEn:
      'Prepares specialists in information architecture, UX design, knowledge management (KM), digital curation, and organizational data systems.',
    careers: [
      {
        titleTh: 'UX Designer / UX Researcher และ Information Architect',
        titleEn: 'UX Designer, UX Researcher & Information Architect',
        descTh: 'ออกแบบโครงสร้างข้อมูลและประสบการณ์ใช้งานเว็บไซต์ แอปพลิเคชัน และบริการดิจิทัลในบริษัทเทคโนโลยี',
        descEn: 'Design information architecture and user experiences for digital products and tech companies.',
      },
      {
        titleTh: 'นักจัดการความรู้ (KM) และนักวิเคราะห์ข้อมูลองค์กร',
        titleEn: 'Knowledge Management & Data Governance Specialist',
        descTh: 'วางระบบจัดเก็บ ค้นคืน และบริหารจัดการองค์ความรู้และเอกสารดิจิทัลในองค์กรขนาดใหญ่',
        descEn: 'Build enterprise knowledge bases, taxonomies, and digital asset governance frameworks.',
      },
      {
        titleTh: 'บรรณารักษ์ดิจิทัลและนักจดหมายเหตุมืออาชีพ',
        titleEn: 'Digital Librarian & Corporate Archivist',
        descTh: 'บริหารห้องสมุดดิจิทัล ศูนย์สารสนเทศ และคลังข้อมูลวิชาการในมหาวิทยาลัยและสถาบันวิจัย',
        descEn: 'Manage digital libraries, research repositories, and institutional archives.',
      },
    ],
  },
  {
    id: 'philosophy',
    initials: 'PH',
    departmentTh: 'ภาควิชาปรัชญา',
    departmentEn: 'Department of Philosophy',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/6-สาขาวิชาปรัชญา.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/philosophy/',
    accentColor: '#7A334F',
    summaryTh:
      'ฝึกฝนการคิดเชิงตรรกะ การตั้งคำถามเชิงจริยศาสตร์ ปรัชญาตะวันตกและตะวันออก รวมถึงปรัชญาการเมือง วิทยาศาสตร์ และเทคโนโลยีสมัยใหม่',
    summaryEn:
      'Trains rigorous logical reasoning, ethics, Eastern & Western philosophy, and philosophical inquiry into politics, science, and AI.',
    careers: [
      {
        titleTh: 'นักวิเคราะห์นโยบาย ที่ปรึกษาด้านจริยธรรม (AI / Corporate Ethics)',
        titleEn: 'Policy Analyst & AI / Corporate Ethics Advisor',
        descTh: 'วางกรอบจริยธรรมข้อมูล เทคโนโลยี และนโยบายธรรมาภิบาลในองค์กรเทคโนโลยีและสถาบันนโยบาย',
        descEn: 'Shape AI governance, tech ethics frameworks, and public policy recommendations.',
      },
      {
        titleTh: 'นักเขียน นักวิจารณ์ และผู้ผลิตสื่อเชิงความคิด',
        titleEn: 'Essayist, Cultural Critic & Editorial Strategist',
        descTh: 'สร้างสรรค์บทความวิเคราะห์ หนังสือ พอดแคสต์ และคอนเทนต์เชิงลึกด้านสังคมและวัฒนธรรม',
        descEn: 'Author analytical essays, books, podcasts, and thought-leadership media.',
      },
      {
        titleTh: 'นักวิชาการ อาจารย์ หรือศึกษาต่อด้านกฎหมายและรัฐศาสตร์',
        titleEn: 'Academic, Lecturer & Pre-Law / Governance Track',
        descTh: 'ต่อยอดความรู้ด้านเหตุผลและจริยศาสตร์สู่งานวิชาการ กฎหมาย และที่ปรึกษากลยุทธ์',
        descEn: 'Apply analytical rigor in academia, legal studies, and strategic consulting.',
      },
    ],
  },
  {
    id: 'dramatic_arts',
    initials: 'DA',
    departmentTh: 'ภาควิชาศิลปการละคร',
    departmentEn: 'Department of Dramatic Arts',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/7-สาขาวิชาศิลปการละคร.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/dramatic/',
    accentColor: '#E992B4',
    summaryTh:
      'เรียนรู้ศิลปะการแสดง การกำกับการแสดง การเขียนบท การออกแบบฉาก-แสง-เสียง-เครื่องแต่งกาย และการจัดการโปรดักชันละครเวทีและสื่อร่วมสมัย',
    summaryEn:
      'Covers acting, directing, playwriting, scenography (set, lighting, sound, costume), and live/screen production management.',
    careers: [
      {
        titleTh: 'นักแสดง ผู้กำกับ และนักเขียนบทละคร/ภาพยนตร์',
        titleEn: 'Actor, Director & Playwright / Screenwriter',
        descTh: 'ทำงานสร้างสรรค์ในวงการละครเวที ซีรีส์ ภาพยนตร์ โฆษณา และแพลตฟอร์มสตรีมมิง',
        descEn: 'Create and perform across theatre, film, television series, and streaming productions.',
      },
      {
        titleTh: 'ผู้ออกแบบงานสร้าง (Production / Lighting / Costume Designer)',
        titleEn: 'Production, Scenography & Lighting Designer',
        descTh: 'ออกแบบฉาก แสง เสียง เครื่องแต่งกาย และประสบการณ์นิทรรศการ/คอนเสิร์ตระดับมืออาชีพ',
        descEn: 'Design sets, lighting, soundscapes, and costumes for theatre, concerts, and exhibitions.',
      },
      {
        titleTh: 'ผู้จัดการเวที โปรดิวเซอร์ และผู้จัดงานอีเวนต์สร้างสรรค์',
        titleEn: 'Stage Manager, Producer & Creative Event Director',
        descTh: 'บริหารจัดการงานแสดงสด เฟสติวัลศิลปะ และโปรเจกต์สื่อสร้างสรรค์ครบวงจร',
        descEn: 'Lead live show operations, arts festivals, and end-to-end creative productions.',
      },
    ],
  },
  {
    id: 'south_asian_languages',
    initials: 'SA',
    departmentTh: 'ภาควิชาภาษาตะวันออก',
    departmentEn: 'Department of Eastern Languages',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/8-สาขาวิชาภาษาเอเชียใต้.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/eastern/',
    accentColor: '#F8C135',
    summaryTh:
      'ศึกษาภาษาและวัฒนธรรมภูมิภาคเอเชียใต้ (บาลี สันสกฤต ฮินดี) วรรณกรรม คัมภีร์โบราณ และความเชื่อมโยงทางวัฒนธรรมกับเอเชียตะวันออกเฉียงใต้',
    summaryEn:
      'Studies South Asian languages (Pali, Sanskrit, Hindi), classical texts, regional cultures, and historical ties with Southeast Asia.',
    careers: [
      {
        titleTh: 'นักภาษาและผู้ประสานงานธุรกิจไทย-อินเดีย/เอเชียใต้',
        titleEn: 'South Asia Business & Trade Coordinator',
        descTh: 'ประสานงานการค้า การลงทุน การท่องเที่ยว และความร่วมมือระหว่างองค์กรไทยกับอินเดีย',
        descEn: 'Facilitate trade, investment, hospitality, and cross-border partnerships with India and South Asia.',
      },
      {
        titleTh: 'นักวิชาการด้านศาสนา ปรัชญา และมรดกวัฒนธรรม',
        titleEn: 'Cultural Heritage & Indology Researcher',
        descTh: 'ทำงานวิจัย แปลคัมภีร์และเอกสารโบราณ ในสถาบันวิชาการ พิพิธภัณฑ์ และหน่วยงานวัฒนธรรม',
        descEn: 'Conduct philological and cultural research in universities, museums, and heritage agencies.',
      },
      {
        titleTh: 'เจ้าหน้าที่องค์กรระหว่างประเทศและการทูตวัฒนธรรม',
        titleEn: 'Cultural Diplomacy & International Relations Officer',
        descTh: 'ปฏิบัติงานด้านวิเทศสัมพันธ์ สถานทูต และโครงการแลกเปลี่ยนทางวัฒนธรรมระดับภูมิภาค',
        descEn: 'Work in embassies, international relations offices, and regional cultural exchange programs.',
      },
    ],
  },
  {
    id: 'chinese',
    initials: 'ZH',
    departmentTh: 'ภาควิชาภาษาตะวันออก',
    departmentEn: 'Department of Eastern Languages',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/9-สาขาวิชาภาษาจีน.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/eastern/',
    accentColor: '#EA234F',
    summaryTh:
      'เสริมสร้างความเชี่ยวชาญภาษาจีนกลางครบทุกทักษะ ควบคู่ความเข้าใจวรรณคดี ประวัติศาสตร์ เศรษฐกิจ และสังคมจีนร่วมสมัย',
    summaryEn:
      'Builds comprehensive Mandarin fluency alongside Chinese literature, history, business communication, and contemporary Chinese society.',
    careers: [
      {
        titleTh: 'นักแปล ล่าม และผู้ประสานงานธุรกิจจีน-ไทย',
        titleEn: 'Chinese-Thai Translator, Interpreter & Business Coordinator',
        descTh: 'ทำงานในบริษัทข้ามชาติ อีคอมเมิร์ซ โลจิสติกส์ และการเจรจาการค้าระหว่างไทย-จีน',
        descEn: 'Support multinational trade, e-commerce, logistics, and executive interpretation.',
      },
      {
        titleTh: 'นักการตลาดดิจิทัลและผู้ดูแลลูกค้าตลาดจีน',
        titleEn: 'China Market Digital Strategist & Key Account Manager',
        descTh: 'วางกลยุทธ์การตลาดบนแพลตฟอร์มจีน ดูแลพาร์ตเนอร์ และพัฒนาแบรนด์สู่ตลาดเอเชียตะวันออก',
        descEn: 'Lead campaigns for Chinese platforms, cross-border branding, and key account management.',
      },
      {
        titleTh: 'อาจารย์ภาษาจีน นักการทูต และผู้ผลิตสื่อสองภาษา',
        titleEn: 'Chinese Educator, Diplomat & Bilingual Media Producer',
        descTh: 'สอนภาษาจีน ทำงานสถานทูต/องค์กรระหว่างประเทศ หรือแปลและผลิตสื่อบันเทิงจีน',
        descEn: 'Teach Mandarin, work in diplomatic missions, or localize Chinese media and publishing.',
      },
    ],
  },
  {
    id: 'japanese',
    initials: 'JP',
    departmentTh: 'ภาควิชาภาษาตะวันออก',
    departmentEn: 'Department of Eastern Languages',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/10-สาขาวิชาภาษาญี่ปุ่น.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/eastern/',
    accentColor: '#DE5D8F',
    summaryTh:
      'มุ่งพัฒนาความสามารถภาษาญี่ปุ่นระดับสูง การแปล-ล่าม วรรณคดี วัฒนธรรม และความเข้าใจบริบทการทำงานขององค์กรญี่ปุ่น',
    summaryEn:
      'Develops advanced Japanese proficiency, translation/interpreting, Japanese literature, culture, and corporate communication.',
    careers: [
      {
        titleTh: 'ล่ามและนักแปลภาษาญี่ปุ่นระดับมืออาชีพ',
        titleEn: 'Professional Japanese Interpreter & Translator',
        descTh: 'ปฏิบัติงานในบริษัทญี่ปุ่น อุตสาหกรรมยานยนต์ เทคโนโลยี สำนักพิมพ์ และสื่อบันเทิง',
        descEn: 'Work in Japanese corporations, tech/automotive sectors, publishing, and media localization.',
      },
      {
        titleTh: 'ผู้ประสานงานธุรกิจและบริหารโครงการไทย-ญี่ปุ่น',
        titleEn: 'Japan-Thailand Project Coordinator & Account Executive',
        descTh: 'เชื่อมโยงทีมบริหารญี่ปุ่นกับทีมไทยในธุรกิจการค้า ท่องเที่ยว การเงิน และเอเจนซี่โฆษณา',
        descEn: 'Bridge Japanese management and Thai teams in trade, tourism, finance, and agencies.',
      },
      {
        titleTh: 'นักวิชาการ อาจารย์ และเจ้าหน้าที่องค์กรความร่วมมือญี่ปุ่น',
        titleEn: 'Japanese Studies Educator & Cultural Exchange Officer',
        descTh: 'สอนภาษาญี่ปุ่น หรือทำงานกับหน่วยงานแลกเปลี่ยนวัฒนธรรมและการศึกษาไทย-ญี่ปุ่น',
        descEn: 'Teach Japanese or coordinate educational and cultural exchange programs.',
      },
    ],
  },
  {
    id: 'korean',
    initials: 'KR',
    departmentTh: 'ภาควิชาภาษาตะวันออก',
    departmentEn: 'Department of Eastern Languages',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/11-สาขาวิชาภาษาเกาหลี.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/eastern/',
    accentColor: '#BC58FD',
    summaryTh:
      'ศึกษาภาษาเกาหลีอย่างเข้มข้น ทั้งการฟัง พูด อ่าน เขียน การแปล รวมถึงสังคม วัฒนธรรม และอุตสาหกรรมสร้างสรรค์ของเกาหลีร่วมสมัย',
    summaryEn:
      'Intensive Korean language training paired with Korean literature, society, translation, and contemporary creative industries.',
    careers: [
      {
        titleTh: 'นักแปลซับไตเติล สื่อบันเทิง และคอนเทนต์เกาหลี',
        titleEn: 'Korean Media Subtitler, Translator & Content Specialist',
        descTh: 'แปลซีรีส์ เว็บตูน เพลง และดูแลคอนเทนต์ในบริษัทสื่อบันเทิงและแพลตฟอร์มสตรีมมิง',
        descEn: 'Localize K-dramas, webtoons, music, and digital content for streaming platforms.',
      },
      {
        titleTh: 'ผู้ประสานงานธุรกิจและตลาดไทย-เกาหลี',
        titleEn: 'Korea-Thailand Business & Brand Coordinator',
        descTh: 'ทำงานกับแบรนด์ความงาม แฟชั่น เทคโนโลยี อีเวนต์ และการค้าระหว่างประเทศของเกาหลี',
        descEn: 'Work with Korean beauty, fashion, tech, and entertainment event companies.',
      },
      {
        titleTh: 'ล่าม อาจารย์ และเจ้าหน้าที่วิเทศสัมพันธ์',
        titleEn: 'Interpreter, Korean Instructor & International Liaison',
        descTh: 'ปฏิบัติงานล่ามธุรกิจ การท่องเที่ยว สอนภาษาเกาหลี หรือประสานงานโครงการแลกเปลี่ยน',
        descEn: 'Provide business interpretation, teach Korean, or manage international partnerships.',
      },
    ],
  },
  {
    id: 'french',
    initials: 'FR',
    departmentTh: 'ภาควิชาภาษาตะวันตก',
    departmentEn: 'Department of Western Languages',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/12-สาขาวิชาภาษาฝรั่งเศส.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/western/',
    accentColor: '#0165F8',
    summaryTh:
      'พัฒนาทักษะภาษาฝรั่งเศสระดับมาตรฐานยุโรป (CEFR) ควบคู่การศึกษาอารยธรรม วรรณคดี การแปล และการใช้ภาษาฝรั่งเศสในบริบทธุรกิจและการทูต',
    summaryEn:
      'Builds CEFR-aligned French fluency alongside Francophone civilization, literature, translation, and diplomatic/business communication.',
    careers: [
      {
        titleTh: 'นักการทูต เจ้าหน้าที่องค์กรระหว่างประเทศ และสถานทูต',
        titleEn: 'Diplomat & International Organization Officer',
        descTh: 'ใช้ภาษาฝรั่งเศสในองค์การสหประชาชาติ สถานทูต หอการค้าฝรั่งเศส-ไทย และงานวิเทศสัมพันธ์',
        descEn: 'Leverage French in UN agencies, embassies, chambers of commerce, and diplomacy.',
      },
      {
        titleTh: 'ผู้เชี่ยวชาญธุรกิจแบรนด์หรู การโรงแรม และการท่องเที่ยว',
        titleEn: 'Luxury Brand, Hospitality & Tourism Specialist',
        descTh: 'ดูแลลูกค้า การตลาด และประชาสัมพันธ์ในกลุ่มธุรกิจลักชัวรี แฟชั่น อาหาร และการบินระหว่างประเทศ',
        descEn: 'Work in luxury retail, hospitality, aviation, and Franco-Thai brand communications.',
      },
      {
        titleTh: 'นักแปล ล่าม และผู้สอนภาษาฝรั่งเศส',
        titleEn: 'French Translator, Interpreter & Educator',
        descTh: 'แปลวรรณกรรม ภาพยนตร์ เอกสารธุรกิจ หรือสอนภาษาฝรั่งเศสในสถาบันการศึกษา',
        descEn: 'Translate literature, cinema, and corporate documents or teach French.',
      },
    ],
  },
  {
    id: 'german',
    initials: 'DE',
    departmentTh: 'ภาควิชาภาษาตะวันตก',
    departmentEn: 'Department of Western Languages',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/13-สาขาวิชาภาษาเยอรมัน.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/western/',
    accentColor: '#B08926',
    summaryTh:
      'เรียนรู้ภาษาเยอรมันเชิงลึก วรรณกรรม สังคมและเศรษฐกิจประเทศผู้ใช้ภาษาเยอรมัน พร้อมทักษะการแปลและการสื่อสารเพื่อการทำงานระดับสากล',
    summaryEn:
      'In-depth German language, literature, and DACH-region culture/economy with practical translation and international communication skills.',
    careers: [
      {
        titleTh: 'ผู้ประสานงานธุรกิจและองค์กรยุโรป-เยอรมัน',
        titleEn: 'German-Thai Corporate & Trade Coordinator',
        descTh: 'ทำงานในบริษัทอุตสาหกรรม ยานยนต์ วิศวกรรม โลจิสติกส์ และหอการค้าเยอรมัน-ไทย',
        descEn: 'Join German automotive, engineering, logistics firms, or the German-Thai Chamber of Commerce.',
      },
      {
        titleTh: 'เจ้าหน้าที่การทูต วัฒนธรรม และการศึกษาระหว่างประเทศ',
        titleEn: 'Cultural, Academic Exchange & Diplomatic Officer',
        descTh: 'ร่วมงานกับสถาบันวัฒนธรรมเยอรมัน ทุนแลกเปลี่ยนการศึกษา และหน่วยงานความร่วมมือระหว่างประเทศ',
        descEn: 'Work with cultural institutes, academic exchange offices, and diplomatic missions.',
      },
      {
        titleTh: 'นักแปล ล่าม และผู้เชี่ยวชาญการสอนภาษาเยอรมัน',
        titleEn: 'German Translator, Interpreter & Instructor',
        descTh: 'แปลเอกสารเฉพาะทาง สื่อสิ่งพิมพ์ หรือสอนภาษาเยอรมันในโรงเรียนและสถาบันภาษา',
        descEn: 'Translate technical/editorial works or teach German in schools and language centers.',
      },
    ],
  },
  {
    id: 'spanish',
    initials: 'ES',
    departmentTh: 'ภาควิชาภาษาตะวันตก',
    departmentEn: 'Department of Western Languages',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/14-สาขาวิชาภาษาสเปน.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/western/',
    accentColor: '#EA6D24',
    summaryTh:
      'สร้างความเชี่ยวชาญภาษาสเปน (หนึ่งในภาษาที่มีผู้ใช้มากที่สุดในโลก) ควบคู่วัฒนธรรม วรรณคดี และบริบทสังคมของสเปนและลาตินอเมริกา',
    summaryEn:
      'Builds fluency in Spanish—one of the world’s most spoken languages—alongside Spanish and Latin American literature and cultures.',
    careers: [
      {
        titleTh: 'เจ้าหน้าที่การทูตและวิเทศสัมพันธ์ (สเปน-ลาตินอเมริกา)',
        titleEn: 'Diplomatic & Latin America / Spain Liaison',
        descTh: 'ปฏิบัติงานในสถานทูต กระทรวงการต่างประเทศ และองค์กรความร่วมมือระหว่างภูมิภาค',
        descEn: 'Work with Spanish-speaking embassies, ministries, and international organizations.',
      },
      {
        titleTh: 'นักธุรกิจระหว่างประเทศ การส่งออก และการท่องเที่ยว',
        titleEn: 'International Trade, Export & Hospitality Specialist',
        descTh: 'ขยายตลาดและประสานงานคู่ค้าในสเปนและประเทศแถบลาตินอเมริกา รวมถึงธุรกิจสายการบินและการท่องเที่ยว',
        descEn: 'Manage export partnerships across Spain and Latin America, aviation, and global tourism.',
      },
      {
        titleTh: 'นักแปล สื่อบันเทิงสเปน และผู้สอนภาษาสเปน',
        titleEn: 'Spanish Translator, Media Localizer & Educator',
        descTh: 'แปลซีรีส์ ภาพยนตร์ วรรณกรรมสเปน หรือสอนภาษาสเปนในระดับมัธยมและอุดมศึกษา',
        descEn: 'Localize Spanish-language films/series, translate books, or teach Spanish.',
      },
    ],
  },
  {
    id: 'italian',
    initials: 'IT',
    departmentTh: 'ภาควิชาภาษาตะวันตก',
    departmentEn: 'Department of Western Languages',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/15-สาขาวิชาภาษาอิตาเลียน.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/western/',
    accentColor: '#38870A',
    summaryTh:
      'ศึกษาภาษาอิตาเลียน ศิลปวัฒนธรรม วรรณคดี ภาพยนตร์ การออกแบบ และวัฒนธรรมอาหารอิตาเลียน เพื่อต่อยอดสู่งานสร้างสรรค์และธุรกิจสากล',
    summaryEn:
      'Studies Italian language, art history, literature, cinema, design, and culinary heritage for creative and international careers.',
    careers: [
      {
        titleTh: 'ผู้เชี่ยวชาญธุรกิจแฟชั่น ดีไซน์ และแบรนด์อิตาเลียน',
        titleEn: 'Italian Fashion, Design & Luxury Brand Specialist',
        descTh: 'ทำงานกับแบรนด์แฟชั่น เฟอร์นิเจอร์ สถาปัตยกรรม และบริษัทนำเข้าสินค้าดีไซน์จากอิตาลี',
        descEn: 'Collaborate with Italian luxury fashion, interior design, and lifestyle brands.',
      },
      {
        titleTh: 'ผู้ประสานงานด้านศิลปวัฒนธรรม การท่องเที่ยว และการโรงแรม',
        titleEn: 'Arts, Cultural Events & Hospitality Coordinator',
        descTh: 'จัดนิทรรศการ งานเทศกาลภาพยนตร์ อีเวนต์วัฒนธรรม และงานบริการระดับพรีเมียม',
        descEn: 'Curate cultural festivals, film showcases, and premium hospitality experiences.',
      },
      {
        titleTh: 'นักแปล ล่าม และเจ้าหน้าที่การค้าระหว่างประเทศ',
        titleEn: 'Italian Translator, Interpreter & Trade Officer',
        descTh: 'ประสานงานหอการค้าไทย-อิตาเลียน สถานทูต และงานแปลเอกสารเฉพาะทาง',
        descEn: 'Support Thai-Italian Chamber of Commerce, embassies, and specialized translation.',
      },
    ],
  },
  {
    id: 'russian',
    initials: 'RU',
    departmentTh: 'ภาควิชาภาษาตะวันตก',
    departmentEn: 'Department of Western Languages',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/16-สาขาวิชาภาษารัสเซีย.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/western/',
    accentColor: '#3484F9',
    summaryTh:
      'ฝึกฝนทักษะภาษารัสเซียอย่างเป็นระบบ ควบคู่การศึกษาวรรณกรรม ประวัติศาสตร์ ศิลปะ และสังคมของรัสเซียและกลุ่มประเทศยูเรเชีย',
    summaryEn:
      'Systematic Russian language mastery paired with Russian literature, history, arts, and Eurasian socio-political studies.',
    careers: [
      {
        titleTh: 'เจ้าหน้าที่วิเทศสัมพันธ์ การทูต และวิเคราะห์ภูมิรัฐศาสตร์',
        titleEn: 'Diplomacy, Foreign Affairs & Geopolitical Analyst',
        descTh: 'วิเคราะห์ข่าวสารต่างประเทศ ปฏิบัติงานในหน่วยงานความมั่นคง สถานทูต และองค์กรระหว่างประเทศ',
        descEn: 'Work in foreign affairs, embassies, international news analysis, and policy agencies.',
      },
      {
        titleTh: 'ผู้เชี่ยวชาญด้านการท่องเที่ยว การบิน และการโรงแรมระดับสากล',
        titleEn: 'International Tourism, Aviation & Hospitality Specialist',
        descTh: 'ดูแลนักท่องเที่ยวและลูกค้ากลุ่มผู้ใช้ภาษารัสเซียในโรงแรมชั้นนำและธุรกิจบริการ',
        descEn: 'Serve Russian-speaking markets in international aviation, luxury hotels, and tourism.',
      },
      {
        titleTh: 'นักแปล ล่าม และผู้ประสานงานการค้าระหว่างประเทศ',
        titleEn: 'Russian Translator, Interpreter & Trade Coordinator',
        descTh: 'แปลเอกสารธุรกิจ วรรณกรรม และประสานงานการค้าระหว่างไทยกับกลุ่มประเทศยุโรปตะวันออก',
        descEn: 'Translate commercial/literary works and facilitate cross-border business.',
      },
    ],
  },
  {
    id: 'world_literature',
    initials: 'WL',
    departmentTh: 'ภาควิชาวรรณคดีเปรียบเทียบ',
    departmentEn: 'Department of Comparative Literature',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/17-สาขาวิชาวรรณกรรมโลกและการเขียนเชิงสร้างสรรค์.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/complit/',
    accentColor: '#9E4266',
    summaryTh:
      'ศึกษาเปรียบเทียบวรรณกรรมโลก ภาพยนตร์ และสื่อร่วมสมัย ควบคู่การฝึกปฏิบัติการเขียนเชิงสร้างสรรค์ การวิจารณ์ และการเล่าเรื่องหลายแพลตฟอร์ม',
    summaryEn:
      'Combines comparative world literature, cinema, and contemporary media with creative writing workshops, criticism, and multi-platform storytelling.',
    careers: [
      {
        titleTh: 'นักเขียน นวนิยาย บทภาพยนตร์ และ Narrative Designer',
        titleEn: 'Author, Screenwriter & Narrative Designer',
        descTh: 'สร้างสรรค์วรรณกรรม บทซีรีส์ บทภาพยนตร์ และเนื้อเรื่องในอุตสาหกรรมเกมและสื่ออินเทอร์แอ็กทีฟ',
        descEn: 'Write novels, screenplays, and interactive narratives for film, TV, and gaming studios.',
      },
      {
        titleTh: 'บรรณาธิการสำนักพิมพ์และนักวิจารณ์ศิลปะ-วรรณกรรม',
        titleEn: 'Literary Editor, Publisher & Cultural Critic',
        descTh: 'คัดสรรต้นฉบับ ดูแลงานแปลวรรณกรรมต่างประเทศ และเขียนบทวิจารณ์วัฒนธรรมร่วมสมัย',
        descEn: 'Acquire and edit manuscripts, oversee literary translations, and publish criticism.',
      },
      {
        titleTh: 'ครีเอทีฟคอนเทนต์และนักกลยุทธ์การเล่าเรื่องแบรนด์ (Brand Storytelling)',
        titleEn: 'Creative Director & Brand Storytelling Strategist',
        descTh: 'ออกแบบคอนเซปต์แคมเปญและเรื่องเล่าแบรนด์ในเอเจนซี่โฆษณาและสื่อสร้างสรรค์',
        descEn: 'Craft brand narratives and editorial concepts for creative agencies and media houses.',
      },
    ],
  },
  {
    id: 'language_technology',
    initials: 'LT',
    departmentTh: 'ภาควิชาภาษาศาสตร์',
    departmentEn: 'Department of Linguistics',
    pdfUrl:
      'https://www.arts.chula.ac.th/th/wp-content/uploads/2023/06/18-สาขาวิชาเทคโนโลยีภาษาและสารสนเทศ.pdf',
    websiteUrl: 'https://www.arts.chula.ac.th/linguistics/',
    accentColor: '#0156D2',
    summaryTh:
      'ผสานความรู้ภาษาศาสตร์เชิงคำนวณ (Computational Linguistics) การประมวลผลภาษาธรรมชาติ (NLP) ปัญญาประดิษฐ์ และวิทยาการข้อมูลทางภาษา',
    summaryEn:
      'Bridges computational linguistics, Natural Language Processing (NLP), AI language models, and linguistic data science.',
    careers: [
      {
        titleTh: 'นักภาษาศาสตร์เชิงคำนวณและวิศวกร NLP / AI Language Specialist',
        titleEn: 'Computational Linguist & NLP / AI Language Specialist',
        descTh: 'พัฒนาและประเมินระบบ AI ภาษาไทย Chatbot, Speech Recognition และโมเดลภาษาขนาดใหญ่ (LLM)',
        descEn: 'Build and evaluate Thai NLP systems, voice assistants, chatbots, and LLM pipelines.',
      },
      {
        titleTh: 'Data Analyst / Conversational UX Designer',
        titleEn: 'Linguistic Data Analyst & Conversational UX Designer',
        descTh: 'วิเคราะห์ข้อมูลข้อความ (Text Analytics) ออกแบบบทสนทนา AI และสร้างคลังข้อมูลภาษาในบริษัทเทค',
        descEn: 'Run text analytics, design conversational interfaces, and curate linguistic datasets.',
      },
      {
        titleTh: 'นักวิจัยเทคโนโลยีภาษาและที่ปรึกษาระบบสืบค้นข้อมูล',
        titleEn: 'Language Technology Researcher & Search Specialist',
        descTh: 'วิจัยด้านการแปลด้วยเครื่อง (MT) ระบบค้นคืนข้อมูล และต่อยอดศึกษาต่อด้าน AI/ภาษาศาสตร์',
        descEn: 'Research machine translation, semantic search, or pursue graduate studies in AI & linguistics.',
      },
    ],
  },
  {
    id: 'balac',
    initials: 'BC',
    departmentTh: 'หลักสูตรอักษรศาสตรบัณฑิต (หลักสูตรนานาชาติ)',
    departmentEn: 'Bachelor of Arts in Language and Culture (International Program)',
    pdfUrl: 'http://www.balac.arts.chula.ac.th/',
    websiteUrl: 'https://www.arts.chula.ac.th/balac/',
    accentColor: '#DE5D8F',
    fallbackNameTh: 'สาขาวิชาภาษาและวัฒนธรรม (BALAC นานาชาติ)',
    fallbackNameEn: 'Language and Culture (BALAC International)',
    fallbackTotalCredits: '135',
    fallbackMajorCredits: 54,
    fallbackMinorCredits: 18,
    summaryTh:
      'หลักสูตรนานาชาติที่มุ่งบูรณาการความเข้าใจด้านวัฒนธรรมโลก สื่อร่วมสมัย การสื่อสารข้ามวัฒนธรรม และมนุษยศาสตร์เชิงวิพากษ์เป็นภาษาอังกฤษตลอดหลักสูตร',
    summaryEn:
      'An international English-taught program integrating global cultural studies, contemporary media, intercultural communication, and critical humanities.',
    careers: [
      {
        titleTh: 'นักกลยุทธ์การสื่อสารและสื่อสร้างสรรค์ระดับนานาชาติ',
        titleEn: 'Global Communications & Creative Media Strategist',
        descTh: 'ทำงานในเอเจนซี่ระดับโลก สื่อระหว่างประเทศ และทีมแบรนด์ระดับภูมิภาค',
        descEn: 'Lead international campaigns in global agencies, media networks, and regional brand teams.',
      },
      {
        titleTh: 'นักวิเคราะห์วัฒนธรรม ที่ปรึกษาธุรกิจ และองค์กรระหว่างประเทศ',
        titleEn: 'Cultural Consultant & International Organization Officer',
        descTh: 'ทำงานในองค์กรพัฒนาเอกชนระหว่างประเทศ สถานทูต และบริษัทที่ปรึกษาระดับโลก',
        descEn: 'Work across international NGOs, diplomatic missions, and multinational consultancies.',
      },
      {
        titleTh: 'ภัณฑารักษ์ ผู้ผลิตสื่อศิลปะ และนักวิจัยด้านวัฒนธรรมศึกษา',
        titleEn: 'Curator, Cultural Producer & Humanities Researcher',
        descTh: 'พัฒนาโครงการศิลปะ นิทรรศการนานาชาติ หรือศึกษาต่อในมหาวิทยาลัยชั้นนำทั่วโลก',
        descEn: 'Produce international exhibitions, cultural programming, or pursue global graduate degrees.',
      },
    ],
  },
];

export const CURRICULUM_MAJORS: CurriculumMajorProfile[] = MAJOR_SEEDS.map(
  (seed) => {
    const info = MAJOR_CURRICULUMS[seed.id];
    const majorCredits =
      info?.breakdown.major ?? seed.fallbackMajorCredits ?? 48;
    const minorCredits =
      info?.breakdown.minor ?? seed.fallbackMinorCredits ?? 18;
    const compulsoryCredits = info?.breakdown.majorCompulsory ?? 18;
    const specifiedCredits = info?.breakdown.majorSpecified ?? 12;
    const specializedCredits = info?.breakdown.majorSpecialized ?? 18;

    return {
      id: seed.id,
      initials: seed.initials,
      nameTh: info?.nameTh ?? seed.fallbackNameTh ?? seed.id,
      nameEn: info?.nameEn ?? seed.fallbackNameEn ?? seed.id,
      departmentTh: seed.departmentTh,
      departmentEn: seed.departmentEn,
      revisionTh: info?.revision || 'หลักสูตรปรับปรุง พ.ศ. 2566',
      revisionEn: 'Curriculum 2023 (B.A.)',
      totalCredits: info?.totalCredits ?? seed.fallbackTotalCredits ?? '129',
      studyFormatTh:
        seed.id === 'balac'
          ? 'หลักสูตรนานาชาติ (International Program)'
          : 'วิชาเอก-โท (Major-Minor)',
      studyFormatEn:
        seed.id === 'balac'
          ? 'International Program'
          : 'Major-Minor Track',
      majorCredits,
      minorCredits,
      compulsoryCredits,
      specifiedCredits,
      specializedCredits,
      summaryTh: seed.summaryTh,
      summaryEn: seed.summaryEn,
      pdfUrl: seed.pdfUrl,
      websiteUrl: seed.websiteUrl,
      facebookUrl: DEFAULT_ARTS_FB,
      instagramUrl: DEFAULT_ARTS_IG,
      accentColor: seed.accentColor,
      careers: seed.careers,
      courses: info?.courses ?? [],
    };
  },
);

export function getCurriculumMajorById(
  id?: string,
): CurriculumMajorProfile | undefined {
  if (!id) return undefined;
  return CURRICULUM_MAJORS.find((m) => m.id === id);
}
