import type {
  AllowanceType,
  CompanyProfile,
  IntakePeriod,
  InternshipPosition,
  InternshipSortOrder,
  WorkMode,
} from './types.js';

export const COMPANIES_DATA: CompanyProfile[] = [
  {
    id: 'tokyo-international',
    nameTh: 'บริษัท โตเกียว อินเตอร์เนชั่นแนล จำกัด',
    nameEn: 'Tokyo International Co., Ltd.',
    shortCode: 'TI',
    industryTh: 'บริการแปลภาษาและที่ปรึกษาธุรกิจญี่ปุ่น',
    industryEn: 'Japanese Language Services & Business Consulting',
    aboutTh:
      'บริษัทที่ปรึกษาและบริการด้านภาษาไทย-ญี่ปุ่นที่ร่วมงานกับองค์กรชั้นนำในไทยและญี่ปุ่น ให้ความสำคัญกับการพัฒนาทักษะการแปลเชิงธุรกิจและการสื่อสารข้ามวัฒนธรรมสำหรับนิสิตฝึกงาน',
    aboutEn:
      'A Thai-Japanese consulting and language services firm partnering with leading enterprises in Thailand and Japan, mentoring interns in business translation and cross-cultural communication.',
    locationTh: 'อาคารอินเตอร์เชนจ์ 21 BTS ราชเทวี / อโศก',
    locationEn: 'Interchange 21 Tower, BTS Ratchathewi / Asoke',
    shortLocationTh: 'ราชเทวี, กรุงเทพมหานคร',
    shortLocationEn: 'Ratchathewi, Bangkok',
    transitStation: 'BTS ราชเทวี',
    websiteUrl: 'https://example.com/tokyo-international',
  },
  {
    id: 'sakura-global',
    nameTh: 'บริษัท ซากุระ โกลบอล จำกัด',
    nameEn: 'Sakura Global Co., Ltd.',
    shortCode: 'SG',
    industryTh: 'การค้าระหว่างประเทศและประสานงานธุรกิจญี่ปุ่น',
    industryEn: 'International Trade & Japanese Client Relations',
    aboutTh:
      'บริษัทตัวแทนประสานงานและขยายตลาดสำหรับองค์กรญี่ปุ่นในประเทศไทย เปิดโอกาสให้นิสิตฝึกงานได้เรียนรู้การสื่อสารกับลูกค้าชาวญี่ปุ่นและการจัดการโครงการจริง',
    aboutEn:
      'Japanese market liaison and client relations company in Thailand providing interns with real-world bilingual business coordination experience.',
    locationTh: 'อาคารสินธร ทาวเวอร์ ถ.วิทยุ',
    locationEn: 'Sindhorn Tower, Wireless Rd.',
    shortLocationTh: 'ปทุมวัน, กรุงเทพมหานคร',
    shortLocationEn: 'Pathum Wan, Bangkok',
    transitStation: 'BTS ชิดลม',
    websiteUrl: 'https://example.com/sakura-global',
  },
  {
    id: 'nippon-creative',
    nameTh: 'บริษัท นิปปอน ครีเอทีฟ สตูดิโอ จำกัด',
    nameEn: 'Nippon Creative Studio Co., Ltd.',
    shortCode: 'NC',
    industryTh: 'สื่อสร้างสรรค์และคอนเทนต์ดิจิทัล',
    industryEn: 'Creative Media & Digital Content Studio',
    aboutTh:
      'สตูดิโอผลิตคอนเทนต์และแคมเปญสื่อสารแบรนด์ไทย-ญี่ปุ่น เน้นงานเขียนเชิงสร้างสรรค์ การแปลวัฒนธรรมป๊อป และการผลิตสื่อดิจิทัลสำหรับคนรุ่นใหม่',
    aboutEn:
      'Bilingual Thai-Japanese creative studio producing digital campaigns, editorial stories, and pop-culture content.',
    locationTh: 'ทำงานทางไกล (Remote)',
    locationEn: 'Remote',
    shortLocationTh: 'กรุงเทพมหานคร (Remote)',
    shortLocationEn: 'Bangkok (Remote)',
    websiteUrl: 'https://example.com/nippon-creative',
  },
  {
    id: 'embassy-of-spain',
    nameTh: 'สถานเอกอัครราชทูตสเปนประจำประเทศไทย',
    nameEn: 'Embassy of Spain in Thailand',
    shortCode: 'ES',
    industryTh: 'การทูตและวัฒนธรรมระหว่างประเทศ',
    industryEn: 'Diplomacy & International Cultural Affairs',
    aboutTh:
      'หน่วยงานทางการทูตที่ส่งเสริมความร่วมมือด้านวัฒนธรรม การศึกษา และเศรษฐกิจระหว่างราชอาณาจักรสเปนและประเทศไทย เปิดโอกาสให้นิสิตสายภาษาและมนุษยศาสตร์ได้เรียนรู้การทำงานในระดับนานาชาติ',
    aboutEn:
      'Diplomatic mission promoting cultural, educational, and economic cooperation between Spain and Thailand.',
    locationTh: 'อาคารเลครัชดา ออฟฟิศ คอมเพล็กซ์ คลองเตย',
    locationEn: 'Lake Rajada Office Complex, Khlong Toei',
    shortLocationTh: 'คลองเตย, กรุงเทพมหานคร',
    shortLocationEn: 'Khlong Toei, Bangkok',
    transitStation: 'BTS อโศก / MRT ศูนย์ฯ สิริกิติ์',
  },
  {
    id: 'cpm-logistics',
    nameTh: 'บริษัท ซีพีเอ็ม โลจิสติกส์ จำกัด',
    nameEn: 'CPM Logistics Co., Ltd.',
    shortCode: 'CPM',
    industryTh: 'โลจิสติกส์และการค้าระหว่างประเทศ',
    industryEn: 'International Logistics & Supply Chain',
    aboutTh:
      'ผู้ให้บริการขนส่งสินค้าระหว่างประเทศและบริหารซัพพลายเชนระหว่างไทย–จีน–อาเซียน มีทีมประสานงานต่างประเทศรุ่นใหม่ที่พร้อมดูแลและสอนงานอย่างใกล้ชิด',
    aboutEn:
      'Cross-border freight and supply chain operator connecting Thailand, China, and ASEAN.',
    locationTh: 'อาคารสาทร สแควร์ ถ.สาทรเหนือ',
    locationEn: 'Sathorn Square, North Sathorn Rd.',
    shortLocationTh: 'สาทร, กรุงเทพมหานคร',
    shortLocationEn: 'Sathorn, Bangkok',
    transitStation: 'BTS ช่องนนทรี',
    websiteUrl: 'https://example.com/cpm-logistics',
  },
  {
    id: 'digital-media-solution',
    nameTh: 'บริษัท ดิจิทัล มีเดีย โซลูชั่น จำกัด',
    nameEn: 'Digital Media Solution Co., Ltd.',
    shortCode: 'DMS',
    industryTh: 'สื่อดิจิทัล คอนเทนต์ และเอเจนซี่สร้างสรรค์',
    industryEn: 'Digital Media, Content & Creative Agency',
    aboutTh:
      'เอเจนซี่คอนเทนต์และการตลาดดิจิทัลระดับภูมิภาคที่เชี่ยวชาญด้านงานเขียนเชิงกลยุทธ์ การวิเคราะห์ข้อมูลสื่อ และ Localization หลายภาษา',
    aboutEn:
      'Regional digital media and creative agency specializing in editorial strategy and multilingual localization.',
    locationTh: 'สามย่านมิตรทาวน์ ออฟฟิศ ทาวเวอร์',
    locationEn: 'Samyan Mitrtown Office Tower',
    shortLocationTh: 'ปทุมวัน, กรุงเทพมหานคร',
    shortLocationEn: 'Pathum Wan, Bangkok',
    transitStation: 'MRT สามย่าน',
    websiteUrl: 'https://example.com/digital-media-solution',
  },
  {
    id: 'kwave-media',
    nameTh: 'บริษัท เคเวฟ มีเดีย จำกัด',
    nameEn: 'K-Wave Media Co., Ltd.',
    shortCode: 'KW',
    industryTh: 'สื่อบันเทิงและ Localization',
    industryEn: 'Entertainment Media & Localization',
    aboutTh:
      'สตูดิโอผลิตและจัดจำหน่ายคอนเทนต์บันเทิงเกาหลี-เอเชียในประเทศไทย ดูแลงานแปลบทบรรยาย การตัดต่อ และแคมเปญประชาสัมพันธ์บนแพลตฟอร์มสตรีมมิ่ง',
    aboutEn:
      'Media studio localizing and distributing Korean and Asian entertainment content across Thailand.',
    locationTh: 'อารีย์ ฮิลส์ พญาไท',
    locationEn: 'Ari Hills, Phaya Thai',
    shortLocationTh: 'พญาไท, กรุงเทพมหานคร',
    shortLocationEn: 'Phaya Thai, Bangkok',
    transitStation: 'BTS อารีย์',
  },
  {
    id: 'contemporary-arts-center',
    nameTh: 'ศูนย์ศิลปการแสดงร่วมสมัย กรุงเทพฯ',
    nameEn: 'Bangkok Contemporary Performing Arts Center',
    shortCode: 'BCP',
    industryTh: 'ศิลปการแสดง ละครเวที และนิทรรศการ',
    industryEn: 'Performing Arts, Theatre & Exhibitions',
    aboutTh:
      'พื้นที่สร้างสรรค์สำหรับละครเวทีร่วมสมัย เทศกาลศิลปะ และการอบรมเชิงปฏิบัติการด้านการผลิตงานแสดง เปิดรับนิสิตที่หลงใหลงานเบื้องหลังและวัฒนธรรมร่วมสมัย',
    aboutEn:
      'Creative venue hosting contemporary theatre productions, arts festivals, and stage production workshops.',
    locationTh: 'แยกปทุมวัน ถ.พระราม 1',
    locationEn: 'Pathum Wan Intersection, Rama I Rd.',
    shortLocationTh: 'ปทุมวัน, กรุงเทพมหานคร',
    shortLocationEn: 'Pathum Wan, Bangkok',
    transitStation: 'BTS สนามกีฬาแห่งชาติ',
  },
];

export const INTERNSHIP_POSITIONS: InternshipPosition[] = [
  {
    id: 'jp-business-translator',
    companyId: 'tokyo-international',
    titleTh: 'นักศึกษาฝึกงานฝ่ายแปลภาษาญี่ปุ่น-ไทย',
    titleEn: 'Japanese-Thai Translator Intern',
    cardTitleTh: 'ฝ่ายแปลภาษาญี่ปุ่น-ไทย',
    cardTitleEn: 'Japanese-Thai Translation',
    departmentLineTh: 'งานฝ่ายแปลภาษาญี่ปุ่น-ไทย',
    departmentLineEn: 'Japanese-Thai Translation Department',
    category: 'japanese',
    skills: ['JLPT N2', 'Translation', 'Business Japanese', 'Proofreading'],
    workMode: 'hybrid',
    workScheduleTh: 'งาน Hybrid เข้าออฟฟิศ 3 วัน',
    workScheduleEn: 'Hybrid · 3 days onsite/week',
    jobTypeTh: 'ฝึกงาน',
    jobTypeEn: 'Internship',
    allowanceType: 'paid',
    allowanceDetailTh: '500 บาท/วัน',
    allowanceDetailEn: '500 THB/day',
    locationTh: 'อาคารอินเตอร์เชนจ์ 21 BTS ราชเทวี',
    locationEn: 'Interchange 21 Tower, BTS Ratchathewi',
    shortLocationTh: 'ราชเทวี, กรุงเทพมหานคร',
    shortLocationEn: 'Ratchathewi, Bangkok',
    transitStation: 'BTS ราชเทวี',
    durationTh: '2 – 4 เดือน',
    durationEn: '2 – 4 months',
    intakePeriod: 'summer',
    intakeLabelTh: 'ภาคฤดูร้อน (มิ.ย. – ก.ค. 2569)',
    intakeLabelEn: 'Summer Term (Jun – Jul 2026)',
    deadline: '2026-06-25',
    postedAt: '2026-06-14',
    summaryTh:
      'ช่วยแปลเอกสารทางธุรกิจ ข่าวสารองค์กร และร่วมประสานงานกับลูกค้าชาวญี่ปุ่นภายใต้การดูแลของนักแปลอาวุโส',
    summaryEn:
      'Assist in translating corporate documents, newsletters, and coordinating with Japanese clients.',
    responsibilitiesTh: [
      'แปลเอกสารทางธุรกิจ บทความ และเอกสารนำเสนอจากภาษาญี่ปุ่นเป็นภาษาไทย และไทยเป็นญี่ปุ่น',
      'ตรวจทานความถูกต้องของภาษา (Proofreading) และจัดทำคลังคำศัพท์เฉพาะทาง (Glossary)',
      'ช่วยประสานงานและจดบันทึกการประชุมระหว่างทีมไทยและคู่ค้าชาวญี่ปุ่น',
    ],
    responsibilitiesEn: [
      'Translate business documents, articles, and slide decks between Japanese and Thai.',
      'Proofread drafts and maintain project-specific terminology glossaries.',
      'Assist with meeting notes and bilingual coordination with Japanese partners.',
    ],
    mustHaveTh: [
      'กำลังศึกษาชั้นปีที่ 3–4 สาขาภาษาญี่ปุ่น หรือสาขาที่เกี่ยวข้อง',
      'มีผลสอบวัดระดับภาษาญี่ปุ่น JLPT N2 ขึ้นไป (หรือเทียบเท่า)',
      'ใช้ภาษาไทยในการเรียบเรียงและเขียนได้อย่างสละสลวยและแม่นยำ',
    ],
    mustHaveEn: [
      '3rd or 4th year undergraduate in Japanese or a related field.',
      'JLPT N2 or higher proficiency.',
      'Strong Thai writing, editing, and localization accuracy.',
    ],
    niceToHaveTh: [
      'เคยมีประสบการณ์แปลบทความ ซับไตเติล หรือเอกสารองค์กรมาก่อน',
      'ใช้งานเครื่องมือ CAT Tools (เช่น Trados, MemoQ) เบื้องต้นได้',
    ],
    niceToHaveEn: [
      'Prior freelance or club translation/subtitling experience.',
      'Basic familiarity with CAT tools (Trados, MemoQ).',
    ],
    benefitsTh: [
      'เบี้ยเลี้ยง 500 บาท/วัน',
      'ทำงานแบบ Hybrid เข้าออฟฟิศ 3 วัน/สัปดาห์',
      'มีพี่เลี้ยงตรวจงานและหนังสือรับรองการฝึกงาน',
    ],
    benefitsEn: [
      '500 THB/day allowance.',
      'Hybrid schedule (3 days onsite/week).',
      'Dedicated mentorship and official certificate.',
    ],
    documentsRequiredTh: ['Resume', 'Transcript', 'ตัวอย่างงานแปล (ถ้ามี)', 'หนังสือส่งตัวจากคณะ'],
    documentsRequiredEn: ['Resume', 'Transcript', 'Translation samples (optional)', 'Faculty referral letter'],
    applicationStepsTh: [
      'ส่ง Resume และ Transcript ทางอีเมลฝ่ายบุคคล',
      'ทำแบบทดสอบการแปลออนไลน์และสัมภาษณ์กับหัวหน้าทีม',
    ],
    applicationStepsEn: [
      'Send Resume and Transcript to HR via email.',
      'Complete a short online translation test and team interview.',
    ],
    applyEmail: 'hr-intern@tokyo-intl.example.com',
  },
  {
    id: 'jp-client-coordinator',
    companyId: 'sakura-global',
    titleTh: 'ฝ่ายประสานงานลูกค้าภาษาญี่ปุ่น',
    titleEn: 'Japanese Client Coordination Intern',
    cardTitleTh: 'ฝ่ายประสานงานลูกค้าภาษาญี่ปุ่น',
    cardTitleEn: 'Japanese Client Coordination',
    departmentLineTh: 'งานฝ่ายประสานงานลูกค้าภาษาญี่ปุ่น',
    departmentLineEn: 'Japanese Client Relations',
    category: 'japanese',
    skills: ['JLPT N2', 'Client Relations', 'Japanese Business', 'Coordination'],
    workMode: 'onsite',
    workScheduleTh: 'งาน On-site เข้าออฟฟิศ จันทร์–ศุกร์',
    workScheduleEn: 'On-site · Monday to Friday',
    jobTypeTh: 'ฝึกงาน',
    jobTypeEn: 'Internship',
    allowanceType: 'paid',
    allowanceDetailTh: '600 บาท/วัน',
    allowanceDetailEn: '600 THB/day',
    locationTh: 'อาคารสินธร ทาวเวอร์ BTS ชิดลม',
    locationEn: 'Sindhorn Tower, BTS Chit Lom',
    shortLocationTh: 'ปทุมวัน, กรุงเทพมหานคร',
    shortLocationEn: 'Pathum Wan, Bangkok',
    transitStation: 'BTS ชิดลม',
    durationTh: '3 – 4 เดือน',
    durationEn: '3 – 4 months',
    intakePeriod: 'summer',
    intakeLabelTh: 'ภาคฤดูร้อน (มิ.ย. – ก.ย. 2569)',
    intakeLabelEn: 'Summer Term (Jun – Sep 2026)',
    deadline: '2026-06-30',
    postedAt: '2026-06-13',
    summaryTh:
      'ร่วมประสานงานและดูแลลูกค้าองค์กรชาวญี่ปุ่น จัดเตรียมเอกสารประชุม และสนับสนุนทีมบริหารโครงการ',
    summaryEn:
      'Coordinate with Japanese corporate clients, prepare meeting briefs, and support project operations.',
    responsibilitiesTh: [
      'ติดต่อประสานงานและตอบกลับอีเมลลูกค้าองค์กรชาวญี่ปุ่นอย่างสุภาพและแม่นยำ',
      'จัดทำเอกสารสรุปการประชุมและติดตามความคืบหน้าโครงการร่วมกับทีมภายใน',
      'ช่วยดูแลต้อนรับแขกและเตรียมข้อมูลนำเสนอสำหรับคู่ค้าชาวญี่ปุ่น',
    ],
    responsibilitiesEn: [
      'Communicate with Japanese corporate clients via email and meetings.',
      'Prepare meeting minutes and track internal project milestones.',
      'Support client visits and presentation preparation.',
    ],
    mustHaveTh: [
      'นิสิตชั้นปีที่ 3–4 สาขาภาษาญี่ปุ่น หรือสาขาที่เกี่ยวข้อง',
      'สื่อสารภาษาญี่ปุ่นได้ดี (JLPT N2 ขึ้นไป) และใช้ภาษาสุภาพ (Keigo) เบื้องต้นได้',
      'มีมนุษยสัมพันธ์ดี กระตือรือร้น และละเอียดรอบคอบ',
    ],
    mustHaveEn: [
      '3rd–4th year undergraduate in Japanese or related field.',
      'JLPT N2+ with foundational business Japanese (Keigo).',
      'Strong interpersonal skills and attention to detail.',
    ],
    niceToHaveTh: [
      'เคยทำกิจกรรมต้อนรับนักศึกษาแลกเปลี่ยนหรืองานประสานงานอีเวนต์มาก่อน',
    ],
    niceToHaveEn: [
      'Prior student exchange liaison or event coordination experience.',
    ],
    documentsRequiredTh: ['Resume', 'Transcript', 'หนังสือส่งตัวจากคณะ'],
    documentsRequiredEn: ['Resume', 'Transcript', 'Faculty referral letter'],
    applicationStepsTh: [
      'ส่งเอกสารสมัครงานทางอีเมลฝ่ายบุคคล',
      'นัดสัมภาษณ์ภาษาไทย-ญี่ปุ่นกับผู้จัดการฝ่ายประสานงาน',
    ],
    applicationStepsEn: [
      'Email your Resume and Transcript to HR.',
      'Attend a Thai-Japanese interview with the Coordination Manager.',
    ],
    applyEmail: 'careers@sakuraglobal.example.com',
  },
  {
    id: 'jp-content-studio',
    companyId: 'nippon-creative',
    titleTh: 'ฝ่ายคอนเทนต์ภาษาญี่ปุ่น',
    titleEn: 'Japanese Content Intern',
    cardTitleTh: 'ฝ่ายคอนเทนต์ภาษาญี่ปุ่น',
    cardTitleEn: 'Japanese Content',
    departmentLineTh: 'งานฝ่ายคอนเทนต์และสื่อดิจิทัลภาษาญี่ปุ่น',
    departmentLineEn: 'Japanese Content & Digital Media',
    category: 'japanese',
    skills: ['JLPT N3+', 'Content Writing', 'Social Media', 'Creative'],
    workMode: 'wfh',
    workScheduleTh: 'งาน Remote ทำงานจากที่บ้าน 100%',
    workScheduleEn: '100% Remote (Work from anywhere)',
    jobTypeTh: 'ฝึกงาน',
    jobTypeEn: 'Internship',
    allowanceType: 'paid',
    allowanceDetailTh: '550 บาท/วัน',
    allowanceDetailEn: '550 THB/day',
    locationTh: 'ทำงานทางไกล (Remote)',
    locationEn: 'Remote',
    shortLocationTh: 'กรุงเทพมหานคร (Remote)',
    shortLocationEn: 'Bangkok (Remote)',
    durationTh: '2 – 3 เดือน',
    durationEn: '2 – 3 months',
    intakePeriod: 'year_round',
    intakeLabelTh: 'เปิดรับตลอดปี',
    intakeLabelEn: 'Year-round Intake',
    deadline: '2026-07-05',
    postedAt: '2026-06-12',
    summaryTh:
      'สร้างสรรค์บทความ คอนเทนต์โซเชียลมีเดีย และแปลข้อมูลเทรนด์ญี่ปุ่นให้เข้ากับผู้อ่านชาวไทย',
    summaryEn:
      'Create articles, social media posts, and localize Japanese cultural trends for Thai readers.',
    responsibilitiesTh: [
      'ค้นคว้าและเรียบเรียงบทความเกี่ยวกับวัฒนธรรม ท่องเที่ยว และไลฟ์สไตล์ญี่ปุ่น',
      'คิดหัวข้อและเขียนแคปชั่นสำหรับแพลตฟอร์มโซเชียลมีเดียรายสัปดาห์',
      'ทำงานร่วมกับกราฟิกดีไซเนอร์เพื่อวางโครงเรื่องและตรวจทานเนื้อหาก่อนเผยแพร่',
    ],
    responsibilitiesEn: [
      'Research and write articles on Japanese culture, travel, and lifestyle.',
      'Draft weekly social media copy and campaign concepts.',
      'Collaborate with designers on storyboards and final copy review.',
    ],
    mustHaveTh: [
      'กำลังศึกษาชั้นปีที่ 3–4 และมีทักษะภาษาญี่ปุ่นระดับ N3 ขึ้นไป',
      'รักการเขียน เล่าเรื่องได้สนุก และติดตามเทรนด์สื่อออนไลน์สม่ำเสมอ',
    ],
    mustHaveEn: [
      '3rd–4th year undergraduate with JLPT N3+.',
      'Creative writer who stays up to date with digital trends.',
    ],
    niceToHaveTh: [
      'มี Portfolio งานเขียน บล็อก หรือเพจที่เคยดูแลมาก่อน',
    ],
    niceToHaveEn: [
      'Prior blog, publication, or social media portfolio.',
    ],
    documentsRequiredTh: ['Resume', 'Portfolio งานเขียน 2–3 ชิ้น'],
    documentsRequiredEn: ['Resume', '2–3 writing samples'],
    applicationStepsTh: [
      'ส่ง Resume และ Portfolio มาที่อีเมลสตูดิโอ',
      'ทำแบบทดสอบเขียนคอนเทนต์สั้น 1 ชิ้น และสัมภาษณ์ออนไลน์',
    ],
    applicationStepsEn: [
      'Email your Resume and Portfolio.',
      'Complete one short writing exercise and an online interview.',
    ],
    applyEmail: 'hello@nipponcreative.example.com',
  },
  {
    id: 'jp-translator-tokyo-2',
    companyId: 'tokyo-international',
    titleTh: 'นักแปลภาษาญี่ปุ่น-ไทย (ฝ่ายเอกสารวิชาการ)',
    titleEn: 'Japanese-Thai Academic Translator Intern',
    cardTitleTh: 'นักแปลภาษาญี่ปุ่น-ไทย',
    cardTitleEn: 'Japanese-Thai Translator',
    departmentLineTh: 'งานฝ่ายแปลเอกสารและวิจัยภาษาญี่ปุ่น',
    departmentLineEn: 'Japanese Translation & Research',
    category: 'japanese',
    skills: ['JLPT N2', 'Editorial', 'Japanese Research', 'Proofreading'],
    workMode: 'hybrid',
    workScheduleTh: 'งาน Hybrid เข้าออฟฟิศ 2 วัน',
    workScheduleEn: 'Hybrid · 2 days onsite/week',
    jobTypeTh: 'ฝึกงาน',
    jobTypeEn: 'Internship',
    allowanceType: 'paid',
    allowanceDetailTh: '500 บาท/วัน',
    allowanceDetailEn: '500 THB/day',
    locationTh: 'อาคารอินเตอร์เชนจ์ 21 BTS ราชเทวี',
    locationEn: 'Interchange 21 Tower, BTS Ratchathewi',
    shortLocationTh: 'ราชเทวี, กรุงเทพมหานคร',
    shortLocationEn: 'Ratchathewi, Bangkok',
    transitStation: 'BTS ราชเทวี',
    durationTh: '2 – 4 เดือน',
    durationEn: '2 – 4 months',
    intakePeriod: 'semester_1',
    intakeLabelTh: 'ภาคเรียนที่ 1 (ส.ค. – พ.ย. 2569)',
    intakeLabelEn: 'Semester 1 (Aug – Nov 2026)',
    deadline: '2026-07-18',
    postedAt: '2026-06-11',
    summaryTh:
      'ช่วยแปลบทความวิจัย บทคัดย่อ และสื่อเผยแพร่องค์ความรู้ภาษาญี่ปุ่น-ไทย ร่วมกับกองบรรณาธิการ',
    summaryEn:
      'Translate research briefs, abstracts, and educational publications between Japanese and Thai.',
    responsibilitiesTh: [
      'แปลบทความและเอกสารเผยแพร่องค์ความรู้จากภาษาญี่ปุ่นเป็นภาษาไทย',
      'ตรวจสอบความถูกต้องของแหล่งอ้างอิงและคำศัพท์เฉพาะทาง',
    ],
    responsibilitiesEn: [
      'Translate knowledge publications from Japanese into Thai.',
      'Verify citations and domain terminology consistency.',
    ],
    mustHaveTh: [
      'นิสิตชั้นปีที่ 3–4 สาขาภาษาญี่ปุ่น หรือสาขาที่เกี่ยวข้อง (JLPT N2 ขึ้นไป)',
      'มีความละเอียดรอบคอบและรักงานด้านภาษา',
    ],
    mustHaveEn: [
      '3rd–4th year undergraduate in Japanese (JLPT N2+).',
      'Detail-oriented with strong linguistic precision.',
    ],
    applyEmail: 'hr-intern@tokyo-intl.example.com',
  },
  {
    id: 'es-cultural-affairs',
    companyId: 'embassy-of-spain',
    titleTh: 'นักศึกษาฝึกงานฝ่ายวัฒนธรรมและล่ามภาษาสเปน',
    titleEn: 'Cultural Affairs & Spanish Interpreter Intern',
    cardTitleTh: 'ฝ่ายวัฒนธรรมและล่ามภาษาสเปน',
    cardTitleEn: 'Cultural Affairs & Spanish',
    departmentLineTh: 'งานฝ่ายวัฒนธรรมและการสื่อสารภาษาสเปน',
    departmentLineEn: 'Cultural Affairs & Diplomacy',
    category: 'spanish',
    skills: ['Spanish B2', 'Cultural Diplomacy', 'Translation', 'Public Relations'],
    workMode: 'onsite',
    workScheduleTh: 'งาน On-site เข้าสถานทูต จันทร์–ศุกร์',
    workScheduleEn: 'On-site · Monday to Friday',
    jobTypeTh: 'ฝึกงาน',
    jobTypeEn: 'Internship',
    allowanceType: 'unpaid',
    allowanceDetailTh: 'ไม่มีเบี้ยเลี้ยง',
    allowanceDetailEn: 'Unpaid',
    locationTh: 'อาคารเลครัชดา BTS อโศก / MRT ศูนย์ฯ สิริกิติ์',
    locationEn: 'Lake Rajada Office Complex, BTS Asoke',
    shortLocationTh: 'คลองเตย, กรุงเทพมหานคร',
    shortLocationEn: 'Khlong Toei, Bangkok',
    transitStation: 'BTS อโศก / MRT ศูนย์ฯ สิริกิติ์',
    durationTh: '3 เดือน',
    durationEn: '3 months',
    intakePeriod: 'summer',
    intakeLabelTh: 'ภาคฤดูร้อน (มิ.ย. – ส.ค. 2569)',
    intakeLabelEn: 'Summer Term (Jun – Aug 2026)',
    deadline: '2026-06-28',
    postedAt: '2026-06-10',
    summaryTh:
      'ร่วมสนับสนุนงานด้านวัฒนธรรม การแปลข่าวประชาสัมพันธ์ และการต้อนรับแขกในกิจกรรมแลกเปลี่ยนไทย-สเปน',
    summaryEn:
      'Support cultural diplomacy initiatives, bilingual press materials, and guest relations.',
    responsibilitiesTh: [
      'ช่วยแปลข่าวประชาสัมพันธ์และข้อมูลนิทรรศการระหว่างภาษาสเปน-ไทย-อังกฤษ',
      'ช่วยประสานงานจัดกิจกรรมเทศกาลภาพยนตร์และงานวัฒนธรรมของสถานทูต',
      'ดูแลสื่อสังคมออนไลน์และสรุปข่าวสารด้านวัฒนธรรมประจำสัปดาห์',
    ],
    responsibilitiesEn: [
      'Translate press releases and exhibition briefs across Spanish, Thai, and English.',
      'Support embassy film festivals and cultural events.',
      'Assist with social media updates and weekly cultural monitoring.',
    ],
    mustHaveTh: [
      'นิสิตสาขาภาษาสเปน หรือสาขาที่เกี่ยวข้องที่มีทักษะภาษาสเปนระดับ B1–B2 ขึ้นไป',
      'ใช้ภาษาอังกฤษในการสื่อสารและเขียนอีเมลทางการได้เป็นอย่างดี',
    ],
    mustHaveEn: [
      'Undergraduate in Spanish or related humanities major with B1–B2 Spanish.',
      'Strong written and spoken English for formal correspondence.',
    ],
    niceToHaveTh: [
      'สนใจด้านการทูต วัฒนธรรม ศิลปะ หรือการจัดการอีเวนต์นานาชาติ',
    ],
    niceToHaveEn: [
      'Strong interest in cultural diplomacy, film, or international events.',
    ],
    applyEmail: 'cultural.bangkok@emb-spain.example.org',
  },
  {
    id: 'zh-global-marketing',
    companyId: 'cpm-logistics',
    titleTh: 'ผู้ช่วยฝ่ายการตลาดและประสานงานคู่ค้าจีน',
    titleEn: 'Chinese Coordination & Marketing Intern',
    cardTitleTh: 'ฝ่ายการตลาดและประสานงานจีน',
    cardTitleEn: 'Chinese Coordination & Marketing',
    departmentLineTh: 'งานฝ่ายการตลาดและประสานงานต่างประเทศ (จีน)',
    departmentLineEn: 'International Marketing (China)',
    category: 'chinese',
    skills: ['HSK 5', 'Mandarin', 'B2B Communication', 'Excel'],
    workMode: 'onsite',
    workScheduleTh: 'งาน On-site เข้าออฟฟิศ จันทร์–ศุกร์',
    workScheduleEn: 'On-site · Monday to Friday',
    jobTypeTh: 'ฝึกงาน',
    jobTypeEn: 'Internship',
    allowanceType: 'paid',
    allowanceDetailTh: '450 บาท/วัน',
    allowanceDetailEn: '450 THB/day',
    locationTh: 'อาคารสาทร สแควร์ BTS ช่องนนทรี',
    locationEn: 'Sathorn Square, BTS Chong Nonsi',
    shortLocationTh: 'สาทร, กรุงเทพมหานคร',
    shortLocationEn: 'Sathorn, Bangkok',
    transitStation: 'BTS ช่องนนทรี',
    durationTh: '4 เดือน',
    durationEn: '4 months',
    intakePeriod: 'semester_1',
    intakeLabelTh: 'ภาคเรียนที่ 1 (ส.ค. – พ.ย. 2569)',
    intakeLabelEn: 'Semester 1 (Aug – Nov 2026)',
    deadline: '2026-07-10',
    postedAt: '2026-06-08',
    summaryTh:
      'ร่วมงานกับฝ่ายการตลาดและปฏิบัติการต่างประเทศเพื่อสื่อสารกับคู่ค้าในประเทศจีนและแปลเอกสารเสนอราคา',
    summaryEn:
      'Liaise with Chinese partners, translate proposals, and support international marketing.',
    responsibilitiesTh: [
      'ติดต่อประสานงานกับคู่ค้าและตัวแทนขนส่งในประเทศจีนผ่าน WeChat และอีเมล',
      'แปลเอกสารนำเสนอบริการและข้อมูลการตลาดจากไทยเป็นจีนและจีนเป็นไทย',
      'ช่วยอัปเดตฐานข้อมูลลูกค้าและรายงานประจำสัปดาห์ร่วมกับทีมขาย',
    ],
    responsibilitiesEn: [
      'Communicate with logistics partners in China via WeChat and email.',
      'Translate marketing decks and proposals between Thai and Chinese.',
      'Maintain CRM updates and weekly sales coordination reports.',
    ],
    mustHaveTh: [
      'นิสิตชั้นปีที่ 3–4 สาขาภาษาจีน หรือสาขาที่เกี่ยวข้อง',
      'สื่อสารภาษาจีนกลางได้ดีทั้งฟัง พูด อ่าน เขียน (HSK 4–5 ขึ้นไป)',
    ],
    mustHaveEn: [
      '3rd–4th year student in Chinese or related major.',
      'Proficient Mandarin in speaking, reading, and writing (HSK 4–5+).',
    ],
    niceToHaveTh: [
      'สนใจธุรกิจการค้าระหว่างประเทศ อีคอมเมิร์ซ หรือโลจิสติกส์',
    ],
    niceToHaveEn: [
      'Interest in international trade, e-commerce, or supply chain.',
    ],
    applyUrl: 'https://example.com/cpm-logistics/careers/intern-zh',
    applyEmail: 'careers@cpm-logistics.example.com',
  },
  {
    id: 'fr-content-analyst',
    companyId: 'digital-media-solution',
    titleTh: 'นักวิเคราะห์คอนเทนต์และกลยุทธ์ดิจิทัลภาษาฝรั่งเศส',
    titleEn: 'French Content Analyst Intern',
    cardTitleTh: 'ฝ่ายวิเคราะห์คอนเทนต์ภาษาฝรั่งเศส',
    cardTitleEn: 'French Content Analysis',
    departmentLineTh: 'งานฝ่ายวิเคราะห์คอนเทนต์และสื่อดิจิทัล',
    departmentLineEn: 'Digital Content & Strategy',
    category: 'french',
    skills: ['French B2', 'Content Strategy', 'Social Listening', 'Copywriting'],
    workMode: 'hybrid',
    workScheduleTh: 'งาน Hybrid เข้าออฟฟิศ 2 วัน',
    workScheduleEn: 'Hybrid · 2 days onsite/week',
    jobTypeTh: 'ฝึกงาน',
    jobTypeEn: 'Internship',
    allowanceType: 'paid',
    allowanceDetailTh: '450 บาท/วัน',
    allowanceDetailEn: '450 THB/day',
    locationTh: 'สามย่านมิตรทาวน์ MRT สามย่าน',
    locationEn: 'Samyan Mitrtown, MRT Sam Yan',
    shortLocationTh: 'ปทุมวัน, กรุงเทพมหานคร',
    shortLocationEn: 'Pathum Wan, Bangkok',
    transitStation: 'MRT สามย่าน',
    durationTh: '2 – 4 เดือน',
    durationEn: '2 – 4 months',
    intakePeriod: 'year_round',
    intakeLabelTh: 'เปิดรับตลอดปี',
    intakeLabelEn: 'Year-round Intake',
    deadline: '2026-07-30',
    postedAt: '2026-06-06',
    summaryTh:
      'อ่าน วิเคราะห์เทรนด์สื่อจากแหล่งข้อมูลภาษาฝรั่งเศส พร้อมช่วยวางแผนแคมเปญคอนเทนต์ให้แบรนด์ระดับสากล',
    summaryEn:
      'Analyze French-language media trends and consumer insights for international lifestyle campaigns.',
    responsibilitiesTh: [
      'ติดตามและสรุปเทรนด์คอนเทนต์จากสื่อและโซเชียลมีเดียภาษาฝรั่งเศส',
      'ช่วยเรียบเรียงบทความ คอนเทนต์โซเชียล และคำโฆษณาให้เหมาะกับกลุ่มเป้าหมาย',
      'ร่วมระดมความคิดกับทีมครีเอทีฟในการออกแบบแคมเปญรายเดือน',
    ],
    responsibilitiesEn: [
      'Track and synthesize editorial and social trends from Francophone media.',
      'Draft and adapt campaign copy for target audiences.',
      'Collaborate in monthly creative brainstorming sessions.',
    ],
    mustHaveTh: [
      'มีทักษะการอ่านและวิเคราะห์ภาษาฝรั่งเศสระดับดี (DELF B1–B2 ขึ้นไป)',
      'รักการเขียน ชอบติดตามเทรนด์สื่อดิจิทัลและโซเชียลมีเดีย',
    ],
    mustHaveEn: [
      'Strong French reading and analytical ability (DELF B1–B2+).',
      'Passionate about writing, digital media, and social trends.',
    ],
    niceToHaveTh: [
      'มี Portfolio งานเขียน บทความ หรือเพจที่เคยทำ',
    ],
    niceToHaveEn: [
      'Writing portfolio, blog, or student publication clips.',
    ],
    applyUrl: 'https://example.com/dms/apply/french-content',
    applyEmail: 'talent@dms-agency.example.com',
  },
  {
    id: 'ko-subtitle-content',
    companyId: 'kwave-media',
    titleTh: 'ผู้ช่วยฝ่ายเนื้อหาและแปลบทบรรยายภาษาเกาหลี',
    titleEn: 'Korean Content & Subtitling Intern',
    cardTitleTh: 'ฝ่ายเนื้อหาและแปลซับภาษาเกาหลี',
    cardTitleEn: 'Korean Content & Subtitling',
    departmentLineTh: 'งานฝ่ายเนื้อหาและแปลบทบรรยายภาษาเกาหลี',
    departmentLineEn: 'Korean Media Localization',
    category: 'korean',
    skills: ['TOPIK 4+', 'Subtitling', 'Korean Media', 'Storytelling'],
    workMode: 'hybrid',
    workScheduleTh: 'งาน Hybrid เข้าออฟฟิศ 2 วัน',
    workScheduleEn: 'Hybrid · 2 days onsite/week',
    jobTypeTh: 'ฝึกงาน',
    jobTypeEn: 'Internship',
    allowanceType: 'paid',
    allowanceDetailTh: '400 บาท/วัน',
    allowanceDetailEn: '400 THB/day',
    locationTh: 'อารีย์ ฮิลส์ BTS อารีย์',
    locationEn: 'Ari Hills, BTS Ari',
    shortLocationTh: 'พญาไท, กรุงเทพมหานคร',
    shortLocationEn: 'Phaya Thai, Bangkok',
    transitStation: 'BTS อารีย์',
    durationTh: '2 – 4 เดือน',
    durationEn: '2 – 4 months',
    intakePeriod: 'summer',
    intakeLabelTh: 'ภาคฤดูร้อน (มิ.ย. – ก.ค. 2569)',
    intakeLabelEn: 'Summer Term (Jun – Jul 2026)',
    deadline: '2026-07-02',
    postedAt: '2026-06-04',
    summaryTh:
      'ช่วยแปลบทพูด ซับไตเติลรายการวาไรตี้และซีรีส์เกาหลี พร้อมสร้างสรรค์คอนเทนต์โปรโมตสำหรับผู้ชมชาวไทย',
    summaryEn:
      'Translate scripts and subtitles for Korean variety shows and dramas.',
    responsibilitiesTh: [
      'แปลบทพูด คำบรรยายไทย และตรวจสอบความเหมาะสมของสำนวนให้เข้ากับบริบทผู้ชมไทย',
      'ช่วยเขียนแคปชั่นและสรุปไฮไลต์รายการสำหรับช่องทางโซเชียลมีเดีย',
      'ประสานงานกับทีมตัดต่อและตรวจคุณภาพไฟล์ซับไตเติลก่อนเผยแพร่',
    ],
    responsibilitiesEn: [
      'Translate Korean dialogues and refine natural Thai subtitle phrasing.',
      'Write social captions and episode highlight summaries.',
      'Coordinate subtitle QC with post-production editors.',
    ],
    mustHaveTh: [
      'มีทักษะภาษาเกาหลีระดับดี (TOPIK 4 ขึ้นไป หรือเทียบเท่า)',
      'เข้าใจวัฒนธรรมป๊อปและสื่อบันเทิงเกาหลี และใช้ภาษาไทยได้อย่างสร้างสรรค์',
    ],
    mustHaveEn: [
      'Korean proficiency at TOPIK 4 or equivalent.',
      'Strong grasp of Korean entertainment culture and creative Thai writing.',
    ],
    niceToHaveTh: [
      'เคยใช้โปรแกรมทำซับไตเติล (เช่น Aegisub, Subtitle Edit)',
    ],
    niceToHaveEn: ['Experience with Aegisub or Subtitle Edit.'],
    applyEmail: 'intern@kwavemedia.example.com',
  },
  {
    id: 'drama-stage-production',
    companyId: 'contemporary-arts-center',
    titleTh: 'ผู้ช่วยฝ่ายผลิตละครเวทีและกิจกรรมศิลปะ',
    titleEn: 'Stage Production & Arts Event Intern',
    cardTitleTh: 'ฝ่ายผลิตละครเวทีและกิจกรรมศิลปะ',
    cardTitleEn: 'Stage Production & Arts Events',
    departmentLineTh: 'งานฝ่ายผลิตละครเวทีและอีเวนต์ศิลปะ',
    departmentLineEn: 'Stage Production & Performing Arts',
    category: 'drama',
    skills: ['Stage Management', 'Event Production', 'Dramatic Arts', 'PR'],
    workMode: 'onsite',
    workScheduleTh: 'งาน On-site ประจำโรงละคร',
    workScheduleEn: 'On-site at theatre venue',
    jobTypeTh: 'ฝึกงาน',
    jobTypeEn: 'Internship',
    allowanceType: 'paid',
    allowanceDetailTh: '350 บาท/วัน',
    allowanceDetailEn: '350 THB/day',
    locationTh: 'แยกปทุมวัน BTS สนามกีฬาแห่งชาติ',
    locationEn: 'Pathum Wan, BTS National Stadium',
    shortLocationTh: 'ปทุมวัน, กรุงเทพมหานคร',
    shortLocationEn: 'Pathum Wan, Bangkok',
    transitStation: 'BTS สนามกีฬาแห่งชาติ',
    durationTh: '2 – 3 เดือน',
    durationEn: '2 – 3 months',
    intakePeriod: 'summer',
    intakeLabelTh: 'ภาคฤดูร้อน (มิ.ย. – ก.ค. 2569)',
    intakeLabelEn: 'Summer Term (Jun – Jul 2026)',
    deadline: '2026-06-29',
    postedAt: '2026-06-02',
    summaryTh:
      'ร่วมงานเบื้องหลังการผลิตละครเวทีร่วมสมัย ตั้งแต่การประสานงานตารางซ้อม กำกับเวที ไปจนถึงสื่อประชาสัมพันธ์เทศกาลศิลปะ',
    summaryEn:
      'Join backstage production for contemporary theatre and arts festivals.',
    responsibilitiesTh: [
      'ช่วยผู้กำกับเวทีจัดทำตารางซ้อม บันทึกคิวแสง-เสียง และประสานงานนักแสดง',
      'ช่วยดูแลพื้นที่หน้าโรงละคร (Front of House) และต้อนรับผู้ชมในรอบการแสดง',
      'ช่วยผลิตสื่อประชาสัมพันธ์เบื้องหลังการซ้อมสำหรับช่องทางออนไลน์',
    ],
    responsibilitiesEn: [
      'Assist stage managers with rehearsal schedules, cue sheets, and cast coordination.',
      'Support Front-of-House operations during live performances.',
      'Create behind-the-scenes social content for festival promotion.',
    ],
    mustHaveTh: [
      'นิสิตสาขาศิลปการละคร นิเทศศาสตร์ หรือสาขาที่สนใจงานผลิตงานแสดง',
      'พร้อมทำงานยืดหยุ่นในช่วงซ้อมใหญ่และรอบการแสดง',
    ],
    mustHaveEn: [
      'Student in Dramatic Arts, Communications, or live production.',
      'Available for flexible hours during technical rehearsals and shows.',
    ],
    niceToHaveTh: [
      'เคยทำละครคณะ ละครชมรม หรือมีพื้นฐานด้านการจัดการเวที/แสงเสียง',
    ],
    niceToHaveEn: ['Prior student theatre, stage crew, or lighting/sound experience.'],
    applyEmail: 'production@bcp-arts.example.org',
  },
];

export const CATEGORY_OPTIONS = [
  { key: 'all', th: 'ทุกสายงาน / หมวดหมู่', en: 'All Categories' },
  { key: 'japanese', th: 'ภาษาญี่ปุ่น', en: 'Japanese' },
  { key: 'chinese', th: 'ภาษาจีน', en: 'Chinese' },
  { key: 'spanish', th: 'ภาษาสเปน', en: 'Spanish' },
  { key: 'french', th: 'ภาษาฝรั่งเศส', en: 'French' },
  { key: 'korean', th: 'ภาษาเกาหลี', en: 'Korean' },
  { key: 'german', th: 'ภาษาเยอรมัน', en: 'German' },
  { key: 'english', th: 'ภาษาอังกฤษ', en: 'English' },
  { key: 'drama', th: 'ศิลปการละคร', en: 'Dramatic Arts' },
] as const;

export const WORK_MODE_OPTIONS: { key: WorkMode | 'all'; th: string; en: string }[] = [
  { key: 'all', th: 'ทุกรูปแบบ', en: 'All' },
  { key: 'onsite', th: 'On-site', en: 'On-site' },
  { key: 'hybrid', th: 'Hybrid', en: 'Hybrid' },
  { key: 'wfh', th: 'Remote', en: 'Remote' },
];

export const ALLOWANCE_OPTIONS: { key: 'all' | 'paid' | 'unpaid'; th: string; en: string }[] = [
  { key: 'all', th: 'ทั้งหมด', en: 'All' },
  { key: 'paid', th: 'มีเบี้ยเลี้ยง', en: 'Paid' },
  { key: 'unpaid', th: 'ไม่มีเบี้ยเลี้ยง', en: 'Unpaid' },
];

export const INTAKE_OPTIONS: { key: IntakePeriod | 'all'; th: string; en: string }[] = [
  { key: 'all', th: 'ทุกช่วงเวลา', en: 'Any Intake' },
  { key: 'summer', th: 'ภาคฤดูร้อน', en: 'Summer' },
  { key: 'semester_1', th: 'ภาคเรียนที่ 1', en: 'Semester 1' },
  { key: 'semester_2', th: 'ภาคเรียนที่ 2', en: 'Semester 2' },
  { key: 'year_round', th: 'เปิดรับตลอดปี', en: 'Year-round' },
];

export const SORT_OPTIONS: { key: InternshipSortOrder; th: string; en: string }[] = [
  { key: 'newest', th: 'เพิ่มล่าสุด', en: 'Newest' },
  { key: 'deadline', th: 'ใกล้ปิดรับสมัคร', en: 'Closing Soon' },
  { key: 'oldest', th: 'เพิ่มเก่าสุด', en: 'Oldest' },
];

export const POSITIONS_PER_PAGE = 6;

export function getCompanyById(companyId: string): CompanyProfile | undefined {
  return COMPANIES_DATA.find((c) => c.id === companyId);
}

export function getPositionById(positionId: string): InternshipPosition | undefined {
  return INTERNSHIP_POSITIONS.find((p) => p.id === positionId);
}

export function getCategoryLabel(key: string, isEn: boolean): string {
  const found = CATEGORY_OPTIONS.find((c) => c.key === key);
  if (!found) return key;
  return isEn ? found.en : found.th;
}

export function getWorkModeLabel(mode: WorkMode): string {
  switch (mode) {
    case 'onsite':
      return 'On-site';
    case 'hybrid':
      return 'Hybrid';
    case 'wfh':
      return 'Remote';
  }
}

export function getAllowanceShortLabel(
  allowanceType: AllowanceType,
  detailTh: string | undefined,
  detailEn: string | undefined,
  isEn: boolean,
): string {
  if (allowanceType === 'paid') {
    const detail = isEn ? detailEn : detailTh;
    return detail
      ? isEn
        ? `Allowance ${detail}`
        : `เบี้ยเลี้ยง ${detail}`
      : isEn
        ? 'Paid allowance'
        : 'มีเบี้ยเลี้ยง';
  }
  if (allowanceType === 'negotiable') {
    return isEn ? 'Negotiable allowance' : 'เบี้ยเลี้ยงตามตกลง';
  }
  return isEn ? 'Unpaid' : 'ไม่มีเบี้ยเลี้ยง';
}

export function getIntakeLabel(period: IntakePeriod, isEn: boolean): string {
  const found = INTAKE_OPTIONS.find((o) => o.key === period);
  if (!found) return period;
  return isEn ? found.en : found.th;
}

const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

const EN_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatDeadline(deadline: string | undefined, isEn: boolean): string {
  if (!deadline) {
    return isEn ? 'Open until filled' : 'เปิดรับจนกว่าจะได้ผู้เหมาะสม';
  }
  const parsed = new Date(`${deadline}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return deadline;

  const day = parsed.getDate();
  const monthIdx = parsed.getMonth();
  const year = parsed.getFullYear();

  if (isEn) {
    return `${day} ${EN_MONTHS_SHORT[monthIdx]} ${year}`;
  }
  return `${day} ${THAI_MONTHS_SHORT[monthIdx]} ${year + 543}`;
}
