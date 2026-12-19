import hero1 from '../../assets/internships/internship_hero_1.png';
import hero2 from '../../assets/internships/internship_hero_2.png';
import hero3 from '../../assets/internships/internship_hero_3.png';

export interface InternshipCardItem {
  id: string;
  positionKey: string;
  companyKey: string;
  detailKey: string;
  categoryKey: string;
  categoryTagKey: string;
  thumbnail: string;
  postedAt: string;
}

export interface InternshipReviewItem {
  id: string;
  positionKey: string;
  companyKey: string;
  excerptKey: string;
  categoryKey: string;
  categoryTagKey: string;
  rating: number;
  thumbnail: string;
  authorKey: string;
  dateKey: string;
  reviewerDisplayTh: string;
  reviewerDisplayEn: string;
  reviewDateTh: string;
  reviewDateEn: string;
  fullReviewTh: string;
  fullReviewEn: string;
  responsibilitiesTh: string;
  responsibilitiesEn: string;
  prosTh: string;
  prosEn: string;
  consTh: string;
  consEn: string;
  interviewReviewTh: string;
  interviewReviewEn: string;
  helpfulCount: number;
  isRaw?: boolean;
}

export const MOCK_OPEN_INTERNSHIPS: InternshipCardItem[] = [
  {
    id: 'open-1',
    positionKey: 'open.pos1',
    companyKey: 'open.co1',
    detailKey: 'open.detail1',
    categoryKey: 'japanese',
    categoryTagKey: 'tags.japanese',
    thumbnail: hero1,
    postedAt: '2026-06-12',
  },
  {
    id: 'open-2',
    positionKey: 'open.pos2',
    companyKey: 'open.co2',
    detailKey: 'open.detail2',
    categoryKey: 'spanish',
    categoryTagKey: 'tags.spanish',
    thumbnail: hero2,
    postedAt: '2026-06-10',
  },
  {
    id: 'open-3',
    positionKey: 'open.pos3',
    companyKey: 'open.co3',
    detailKey: 'open.detail3',
    categoryKey: 'chinese',
    categoryTagKey: 'tags.chinese',
    thumbnail: hero3,
    postedAt: '2026-06-08',
  },
  {
    id: 'open-4',
    positionKey: 'open.pos4',
    companyKey: 'open.co4',
    detailKey: 'open.detail4',
    categoryKey: 'french',
    categoryTagKey: 'tags.french',
    thumbnail: hero1,
    postedAt: '2026-06-05',
  },
  {
    id: 'open-5',
    positionKey: 'open.pos5',
    companyKey: 'open.co5',
    detailKey: 'open.detail5',
    categoryKey: 'korean',
    categoryTagKey: 'tags.korean',
    thumbnail: hero2,
    postedAt: '2026-06-02',
  },
  {
    id: 'open-6',
    positionKey: 'open.pos6',
    companyKey: 'open.co6',
    detailKey: 'open.detail6',
    categoryKey: 'german',
    categoryTagKey: 'tags.german',
    thumbnail: hero3,
    postedAt: '2026-05-28',
  },
  {
    id: 'open-7',
    positionKey: 'open.pos7',
    companyKey: 'open.co7',
    detailKey: 'open.detail7',
    categoryKey: 'drama',
    categoryTagKey: 'tags.drama',
    thumbnail: hero2,
    postedAt: '2026-05-24',
  },
];

export const MOCK_INTERNSHIP_REVIEWS: InternshipReviewItem[] = [
  {
    id: 'rev-1',
    positionKey: 'reviews.pos1',
    companyKey: 'reviews.co1',
    excerptKey: 'reviews.excerpt1',
    categoryKey: 'japanese',
    categoryTagKey: 'tags.japanese',
    rating: 5,
    thumbnail: hero1,
    authorKey: 'reviews.author1',
    dateKey: 'reviews.date1',
    reviewerDisplayTh: 'นิสิตปีที่ 3 ภาษาญี่ปุ่น',
    reviewerDisplayEn: '3rd-Year Japanese Major',
    reviewDateTh: '30 มิ.ย. 2569',
    reviewDateEn: '30 Jun 2026',
    fullReviewTh:
      'ได้เรียนรู้การทำงานจริงในสภาพแวดล้อมที่เป็นมืออาชีพ หัวหน้างานใจดีมากและให้คำแนะนำอย่างละเอียด ภาษาญี่ปุ่นที่เรียนมาได้ใช้จริงทุกวัน ทั้งการแปลเอกสาร การสื่อสารในทีม และการเข้าใจวัฒนธรรมการทำงานแบบญี่ปุ่นอย่างลึกซึ้ง เหมาะมากสำหรับนิสิตที่อยากฝึกประสบการณ์ด้านการแปลและธุรกิจญี่ปุ่น',
    fullReviewEn:
      'A genuinely professional environment with supportive mentors who give detailed feedback. I used Japanese every day across translation, team communication, and business etiquette. Highly recommended for Arts students interested in Japanese translation and corporate culture.',
    responsibilitiesTh:
      'ได้แปลเอกสารประชาสัมพันธ์ บทความท่องเที่ยว และช่วยตรวจทานคำบรรยายวิดีโอ (Subtitle) จากภาษาญี่ปุ่นเป็นไทย โดยมีพี่ล่ามและนักแปลอาวุโสคอยตรวจแก้และให้ฟีดแบ็กอย่างละเอียดทุกชิ้นงาน',
    responsibilitiesEn:
      'Translated PR materials, travel articles, and assisted with Japanese-to-Thai video subtitle proofreading, receiving line-by-line feedback from senior translators and interpreters.',
    prosTh:
      'พี่เลี้ยงใจดีมาก ไม่หวงความรู้ สอนเทคนิคการเกลาสำนวนภาษาไทยให้เป็นธรรมชาติ บรรยากาศออฟฟิศอบอุ่น เข้าออฟฟิศสัปดาห์ละ 2 วัน ที่เหลือ WFH ได้ตามสะดวก',
    prosEn:
      'Warm and generous mentors who actively teach natural Thai phrasing techniques. Friendly office culture with flexible hybrid work (2 days onsite, 3 days WFH).',
    consTh:
      'บางช่วงที่มีโปรเจกต์ด่วนจากฝั่งญี่ปุ่น งานอาจจะค่อนข้างเร่ง ต้องจัดสรรเวลาให้ดีและต้องแม่นคำศัพท์เฉพาะทางพอสมควร',
    consEn:
      'Deadlines can get tight during urgent campaigns from the Japanese HQ, requiring solid time management and domain-specific vocabulary.',
    interviewReviewTh:
      'มีรอบทดสอบแปลสั้นๆ 2 ย่อหน้า (ญี่ปุ่น-ไทย) ก่อนนัดสัมภาษณ์ออนไลน์ 30 นาที เน้นคุยเรื่องความสนใจในงานแปลและลองให้แนะนำตัวเป็นภาษาญี่ปุ่น ควรเตรียมพอร์ตงานแปลที่เคยทำในคลาสมาด้วยจะช่วยได้มาก',
    interviewReviewEn:
      'Started with a short 2-paragraph Japanese-to-Thai translation test followed by a 30-minute online interview covering translation interest and a Japanese self-introduction. Bringing class translation samples helps a lot.',
    helpfulCount: 23,
  },
  {
    id: 'rev-2',
    positionKey: 'reviews.pos2',
    companyKey: 'reviews.co2',
    excerptKey: 'reviews.excerpt2',
    categoryKey: 'chinese',
    categoryTagKey: 'tags.chinese',
    rating: 4,
    thumbnail: hero3,
    authorKey: 'reviews.author2',
    dateKey: 'reviews.date2',
    reviewerDisplayTh: 'นิสิตปีที่ 4 ภาษาจีน',
    reviewerDisplayEn: '4th-Year Chinese Major',
    reviewDateTh: '22 พ.ค. 2569',
    reviewDateEn: '22 May 2026',
    fullReviewTh:
      'ประสบการณ์ที่ดีมาก ได้ฝึกทักษะการพูดและเขียนภาษาจีนในสถานการณ์จริง โดยเฉพาะคำศัพท์ด้านโลจิสติกส์และการนำเข้า-ส่งออกที่ไม่ค่อยได้เจอในห้องเรียน ได้เห็นภาพรวมการประสานงานระหว่างไทยกับคู่ค้าในจีนตั้งแต่ต้นจนจบ',
    fullReviewEn:
      'Great hands-on experience applying spoken and written Mandarin in real business settings, especially logistics and import-export terminology rarely covered in class.',
    responsibilitiesTh:
      'ช่วยแปลเอกสารใบเสนอราคา อีเมลประสานงานกับซัพพลายเออร์ในจีน จัดทำสรุปรายงานประจำสัปดาห์ และร่วมฟังประชุมออนไลน์เพื่อจดบันทึกประเด็นสำคัญให้ทีมการตลาด',
    responsibilitiesEn:
      'Translated quotation documents and supplier emails, prepared weekly status summaries, and joined online vendor calls to capture meeting minutes for the marketing team.',
    prosTh:
      'ได้ใช้ภาษาจีนจริงทุกวันจนความมั่นใจเพิ่มขึ้นมาก ทีมงานเป็นกันเอง มีเบี้ยเลี้ยงตรงเวลาและอยู่ใกล้ BTS เดินทางสะดวก',
    prosEn:
      'Daily real-world Mandarin practice rapidly boosted confidence. Friendly colleagues, punctual stipend, and convenient BTS access.',
    consTh:
      'ช่วงต้นเดือนและปลายเดือนเอกสารค่อนข้างเยอะ และบางครั้งต้องรอคำตอบจากคู่ค้าต่างประเทศทำให้ต้องตามงานต่อเนื่อง',
    consEn:
      'Heavy document volume at month-start and month-end, plus occasional waiting on overseas replies that requires diligent follow-up.',
    interviewReviewTh:
      'สัมภาษณ์กับหัวหน้าแผนก 1 รอบ ประมาณ 25 นาที มีถาม-ตอบภาษาจีนกลางเรื่องการแก้ปัญหาเฉพาะหน้าและการทำงานเป็นทีม ไม่มีข้อสอบข้อเขียน',
    interviewReviewEn:
      'Single 25-minute interview with the department manager including Mandarin Q&A on problem-solving and teamwork; no written exam.',
    helpfulCount: 17,
  },
  {
    id: 'rev-3',
    positionKey: 'reviews.pos3',
    companyKey: 'reviews.co3',
    excerptKey: 'reviews.excerpt3',
    categoryKey: 'spanish',
    categoryTagKey: 'tags.spanish',
    rating: 5,
    thumbnail: hero2,
    authorKey: 'reviews.author3',
    dateKey: 'reviews.date3',
    reviewerDisplayTh: 'นิสิตปีที่ 3 ภาษาสเปน',
    reviewerDisplayEn: '3rd-Year Spanish Major',
    reviewDateTh: '15 เม.ย. 2569',
    reviewDateEn: '15 Apr 2026',
    fullReviewTh:
      'ได้สัมผัสบรรยากาศการทำงานด้านการทูตและวัฒนธรรมจริง ๆ ทำให้เข้าใจโครงสร้างงานสถานทูต พิธีการทูต และวัฒนธรรมสเปนมากขึ้น ทักษะการฟัง-พูดภาษาสเปนพัฒนาขึ้นแบบก้าวกระโดดเพราะได้สื่อสารกับเจ้าของภาษาทุกวัน',
    fullReviewEn:
      'An unforgettable glimpse into diplomatic and cultural affairs. Working alongside native speakers daily significantly improved my Spanish fluency and cross-cultural awareness.',
    responsibilitiesTh:
      'ช่วยประสานงานจัดนิทรรศการและเทศกาลภาพยนตร์สเปน แปลข่าวประชาสัมพันธ์ภาษาสเปน-ไทย-อังกฤษ และช่วยต้อนรับแขกในงานรับรองของสถานทูต',
    responsibilitiesEn:
      'Assisted in coordinating Spanish cultural exhibitions and film festivals, translated trilingual press releases, and supported guest hospitality at embassy events.',
    prosTh:
      'ได้คอนเนกชันที่ดีมาก ทั้งเจ้าหน้าที่การทูตและศิลปินจากสเปน งานหลากหลายไม่จำเจ และได้ฝึกความละเอียดรอบคอบระดับมืออาชีพ',
    prosEn:
      'Valuable diplomatic and cultural networking, diverse non-repetitive tasks, and high standards of professionalism.',
    consTh:
      'มีวันจัดกิจกรรมช่วงเย็นหรือวันเสาร์บ้างในเดือนที่มีงานเทศกาล (แต่สามารถขอวันหยุดชดเชยได้)',
    consEn:
      'Occasional evening or Saturday events during cultural festival months (with compensatory days off provided).',
    interviewReviewTh:
      'ยื่น Resume และ Cover Letter เป็นภาษาสเปนกับอังกฤษ รอบสัมภาษณ์คุยเป็นภาษาสเปนเกือบทั้งหมด เน้นทัศนคติ ความรับผิดชอบ และความสนใจด้านวัฒนธรรมสเปน-ลาตินอเมริกา',
    interviewReviewEn:
      'Submit CV and cover letter in both Spanish and English. Interview is mostly in Spanish, focusing on cultural curiosity, responsibility, and communication poise.',
    helpfulCount: 31,
  },
  {
    id: 'rev-4',
    positionKey: 'reviews.pos4',
    companyKey: 'reviews.co4',
    excerptKey: 'reviews.excerpt4',
    categoryKey: 'french',
    categoryTagKey: 'tags.french',
    rating: 4,
    thumbnail: hero1,
    authorKey: 'reviews.author4',
    dateKey: 'reviews.date4',
    reviewerDisplayTh: 'นิสิตปีที่ 4 ภาษาฝรั่งเศส',
    reviewerDisplayEn: '4th-Year French Major',
    reviewDateTh: '10 มี.ค. 2569',
    reviewDateEn: '10 Mar 2026',
    fullReviewTh:
      'บรรยากาศการทำงานทันสมัยและเป็นกันเองมาก ได้เรียนรู้ทั้งงานเขียนคอนเทนต์ งานวิเคราะห์เทรนด์สื่อฝรั่งเศส และการใช้เครื่องมือการตลาดดิจิทัลควบคู่กับทักษะภาษาที่เรียนมา',
    fullReviewEn:
      'Modern, collaborative agency culture combining French media research, editorial writing, and hands-on digital marketing analytics.',
    responsibilitiesTh:
      'สรุปข่าวและเทรนด์ไลฟ์สไตล์จากสื่อฝรั่งเศส เขียนแคปชันและบทความสองภาษา ตรวจทานความถูกต้องของภาษาฝรั่งเศสบนแคมเปญลูกค้า และช่วยทำสไลด์พรีเซนต์รายเดือน',
    responsibilitiesEn:
      'Tracked French lifestyle media trends, drafted bilingual captions and articles, proofread French campaign assets, and contributed to monthly client decks.',
    prosTh:
      'ทีมเปิดกว้างรับฟังไอเดียเด็กฝึกงานมาก ได้มีผลงานจริงลงเพจลูกค้าและเก็บใส่พอร์ตได้เต็มที่',
    prosEn:
      'Team genuinely welcomes intern ideas; you leave with real published campaign pieces for your portfolio.',
    consTh:
      'จังหวะงานเอเจนซี่ค่อนข้างไว ต้องปรับตัวกับการแก้บรีฟเร็วและสลับทำหลายแบรนด์พร้อมกัน',
    consEn:
      'Fast-paced agency rhythm requiring quick adaptation to brief revisions across multiple client accounts.',
    interviewReviewTh:
      'สัมภาษณ์ออนไลน์ 1 รอบ มีโจทย์เล็กๆ ให้ลองเขียนสรุปบทความสั้นภาษาฝรั่งเศสเป็นไทยและเสนอไอเดียโพสต์โซเชียล 1 ชิ้น',
    interviewReviewEn:
      'One online interview plus a brief creative task summarizing a French article into Thai and pitching one social post concept.',
    helpfulCount: 14,
  },
  {
    id: 'rev-5',
    positionKey: 'reviews.pos5',
    companyKey: 'reviews.co5',
    excerptKey: 'reviews.excerpt5',
    categoryKey: 'korean',
    categoryTagKey: 'tags.korean',
    rating: 5,
    thumbnail: hero2,
    authorKey: 'reviews.author5',
    dateKey: 'reviews.date5',
    reviewerDisplayTh: 'นิสิตปีที่ 3 ภาษาเกาหลี',
    reviewerDisplayEn: '3rd-Year Korean Major',
    reviewDateTh: '18 ก.พ. 2569',
    reviewDateEn: '18 Feb 2026',
    fullReviewTh:
      'สนุกมากและได้ลงมือทำจริงทุกขั้นตอน ตั้งแต่การแปลซับไตเติลรายการวาไรตี้เกาหลี การจับจังหวะคำให้เข้ากับบริบทไทย ไปจนถึงการเรียนรู้ระบบ QC ของอุตสาหกรรมสื่อบันเทิงเกาหลี',
    fullReviewEn:
      'Super fun and deeply hands-on—from subtitling Korean variety content and localizing humor for Thai audiences to learning professional media QC workflows.',
    responsibilitiesTh:
      'แปลและเกลาซับไตเติลคลิปสั้นและรายการบันเทิงเกาหลี เช็กไทม์โค้ดเบื้องต้น และช่วยรวบรวมคำศัพท์แสลง/วัฒนธรรมป๊อปเกาหลีสำหรับทีมคอนเทนต์',
    responsibilitiesEn:
      'Translated and localized Korean entertainment subtitles, checked basic timecodes, and maintained a Korean slang and pop-culture glossary for the content team.',
    prosTh:
      'เข้าออฟฟิศแค่สัปดาห์ละ 1-2 วัน พี่ในทีมวัยใกล้เคียงกันคุยง่าย สอนใช้โปรแกรมทำซับระดับมืออาชีพให้ด้วย',
    prosEn:
      'Flexible 1–2 days onsite per week, approachable young team, and hands-on training with industry-standard subtitling software.',
    consTh:
      'งานแปลซับต้องใช้สมาธิสูงและต้องระวังเรื่องความถูกต้องของสำนวนและข้อจำกัดจำนวนตัวอักษรต่อบรรทัด',
    consEn:
      'Subtitling demands high focus, accurate cultural nuance, and strict character-per-line constraints.',
    interviewReviewTh:
      'มีแบบทดสอบแปลคลิปสั้น 3 นาทีจากเกาหลีเป็นไทย จากนั้นสัมภาษณ์คุยเรื่องรสนิยมการดูสื่อเกาหลีและวิธีจัดการกับมุกตลกที่แปลตรงตัวไม่ได้',
    interviewReviewEn:
      'Included a 3-minute Korean-to-Thai clip subtitling test followed by a conversation on Korean media familiarity and localizing untranslatable jokes.',
    helpfulCount: 29,
  },
  {
    id: 'rev-6',
    positionKey: 'reviews.pos6',
    companyKey: 'reviews.co6',
    excerptKey: 'reviews.excerpt6',
    categoryKey: 'german',
    categoryTagKey: 'tags.german',
    rating: 4,
    thumbnail: hero3,
    authorKey: 'reviews.author6',
    dateKey: 'reviews.date6',
    reviewerDisplayTh: 'นิสิตปีที่ 4 ภาษาเยอรมัน',
    reviewerDisplayEn: '4th-Year German Major',
    reviewDateTh: '25 ม.ค. 2569',
    reviewDateEn: '25 Jan 2026',
    fullReviewTh:
      'ได้เรียนรู้เบื้องหลังการจัดการเรียนการสอนภาษาเยอรมันและกิจกรรมทางวัฒนธรรมอย่างเป็นระบบ ทำให้ชัดเจนขึ้นมากว่าชอบงานด้านการศึกษาและการออกแบบสื่อการเรียนรู้',
    fullReviewEn:
      'Structured insight into German language education and cultural programming—really clarified my passion for education and instructional design.',
    responsibilitiesTh:
      'ช่วยเตรียมสื่อการสอนและใบงานระดับ A1-A2 ดูแลกิจกรรมเวิร์กช็อปสำหรับนักเรียนมัธยม และช่วยจัดการข้อมูลห้องสมุดและงานประชาสัมพันธ์คอร์สเรียน',
    responsibilitiesEn:
      'Prepared A1–A2 learning materials and worksheets, assisted high-school cultural workshops, and supported library cataloging and course outreach.',
    prosTh:
      'บรรยากาศสงบ ร่มรื่น มีพื้นที่ห้องสมุดให้ค้นคว้าเยอะมาก และได้ฝึกสื่อสารภาษาเยอรมันกับอาจารย์เจ้าของภาษาตลอด',
    prosEn:
      'Peaceful campus-like atmosphere, rich library access, and continuous German practice with native instructors.',
    consTh:
      'งานเน้นความเป๊ะและเป็นระบบตามมาตรฐานเยอรมัน ต้องเตรียมตัวล่วงหน้าก่อนวันสอนจริงเสมอ',
    consEn:
      'High emphasis on punctuality and structured preparation well ahead of every class or workshop.',
    interviewReviewTh:
      'สัมภาษณ์เป็นภาษาเยอรมันและไทยสลับกัน เน้นถามแรงบันดาลใจด้านการสอนและประสบการณ์กิจกรรมในคณะ หากมีผลสอบระดับ B1 ขึ้นไปจะได้รับการพิจารณาเป็นพิเศษ',
    interviewReviewEn:
      'Bilingual German-Thai interview focusing on teaching motivation and student activities; B1+ proficiency is a strong plus.',
    helpfulCount: 12,
  },
  {
    id: 'rev-7',
    positionKey: 'reviews.pos7',
    companyKey: 'reviews.co7',
    excerptKey: 'reviews.excerpt7',
    categoryKey: 'drama',
    categoryTagKey: 'tags.drama',
    rating: 5,
    thumbnail: hero2,
    authorKey: 'reviews.author7',
    dateKey: 'reviews.date7',
    reviewerDisplayTh: 'นิสิตปีที่ 4 ศิลปการละคร',
    reviewerDisplayEn: '4th-Year Dramatic Arts Major',
    reviewDateTh: '12 ธ.ค. 2568',
    reviewDateEn: '12 Dec 2025',
    fullReviewTh:
      'ได้ลงมือช่วยงานหลังเวทีจริงตั้งแต่ช่วงซ้อมใหญ่จนถึงรอบการแสดงจริง ทีมงานเปิดโอกาสให้เสนอไอเดียและสอนเรื่องการประสานงานแสง-เสียง และคิวเวทีอย่างเป็นระบบ เป็นประสบการณ์ที่หาไม่ได้จากห้องเรียน',
    fullReviewEn:
      'Full backstage immersion from tech rehearsals through live show nights. The production crew generously mentored me in cue calling, lighting/sound coordination, and live problem-solving.',
    responsibilitiesTh:
      'จัดทำเอกสาร Prompt Book ประสานงานคิวนักแสดงและอุปกรณ์ประกอบฉาก ดูแลความเรียบร้อยหลังเวทีระหว่างรอบซ้อมและรอบแสดงจริง',
    responsibilitiesEn:
      'Maintained the prompt book, coordinated actor and prop cues, and managed backstage readiness throughout rehearsals and live performances.',
    prosTh:
      'ได้ทำงานร่วมกับมืออาชีพในวงการละครเวทีไทยจริงๆ ได้เห็นขั้นตอนโปรดักชันครบทุกมิติและได้เครดิตชื่อในสูจิบัตรการแสดง',
    prosEn:
      'Worked alongside seasoned Thai theatre professionals, learned end-to-end stage production, and earned an official showbill credit.',
    consTh:
      'ช่วงสัปดาห์ก่อนเปิดรอบแสดง (Tech Week) เลิกค่อนข้างดึก ต้องบริหารพลังและเวลาพักผ่อนให้ดี',
    consEn:
      'Tech week runs late into the evening, so pacing your energy and rest is essential.',
    interviewReviewTh:
      'สัมภาษณ์แบบเป็นกันเอง พูดคุยจากผลงานละครคณะที่เคยทำ เน้นความละเอียดรอบคอบ การสื่อสารภายใต้ความกดดัน และความพร้อมเรื่องตารางเวลาช่วงซ้อม',
    interviewReviewEn:
      'Friendly portfolio-based conversation centered on campus theatre credits, calm communication under pressure, and rehearsal availability.',
    helpfulCount: 26,
  },
];

export const INTERNSHIP_CATEGORIES = [
  { key: 'all', labelKey: 'filter.all', defaultTh: 'ทุกหมวดหมู่', defaultEn: 'All Categories' },
  { key: 'japanese', labelKey: 'tags.japanese', defaultTh: 'ภาษาญี่ปุ่น', defaultEn: 'Japanese' },
  { key: 'chinese', labelKey: 'tags.chinese', defaultTh: 'ภาษาจีน', defaultEn: 'Chinese' },
  { key: 'spanish', labelKey: 'tags.spanish', defaultTh: 'ภาษาสเปน', defaultEn: 'Spanish' },
  { key: 'french', labelKey: 'tags.french', defaultTh: 'ภาษาฝรั่งเศส', defaultEn: 'French' },
  { key: 'korean', labelKey: 'tags.korean', defaultTh: 'ภาษาเกาหลี', defaultEn: 'Korean' },
  { key: 'german', labelKey: 'tags.german', defaultTh: 'ภาษาเยอรมัน', defaultEn: 'German' },
  { key: 'english', labelKey: 'tags.english', defaultTh: 'ภาษาอังกฤษ', defaultEn: 'English' },
  { key: 'drama', labelKey: 'tags.drama', defaultTh: 'ศิลปการละคร', defaultEn: 'Dramatic Arts' },
] as const;

export const SORT_OPTIONS = [
  { key: 'newest', labelKey: 'sort.newest', defaultTh: 'เพิ่มล่าสุด', defaultEn: 'Newest' },
  { key: 'oldest', labelKey: 'sort.oldest', defaultTh: 'เพิ่มเก่าสุด', defaultEn: 'Oldest' },
] as const;

export const INTERNSHIPS_PER_PAGE = 6;
