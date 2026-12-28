import { Club } from './types.js';

export const MOCK_CLUBS: Club[] = [
  // หมวดดนตรี ศิลปะ และการแสดง
  {
    id: 'club-01',
    nameKey: 'mock.club01.name',
    categoryKey: 'categories.music_art_drama',
    descriptionKey: 'mock.club01.desc',
    imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-02',
    nameKey: 'mock.club02.name',
    categoryKey: 'categories.music_art_drama',
    descriptionKey: 'mock.club02.desc',
    imageUrl: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-03',
    nameKey: 'mock.club03.name',
    categoryKey: 'categories.music_art_drama',
    descriptionKey: 'mock.club03.desc',
    imageUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-04',
    nameKey: 'mock.club04.name',
    categoryKey: 'categories.music_art_drama',
    descriptionKey: 'mock.club04.desc',
    instagram: 'leelartaksorncu',
    imageUrl: 'https://images.unsplash.com/photo-1547153760-18fc86324498?q=80&w=400&h=600&fit=crop',
    aboutTextKey: 'mock.club04.about',
    activitiesTextKey: 'mock.club04.activities_text',
    facebook: 'https://www.facebook.com/artsgozcu/?locale=th_TH',
    tiktok: 'https://www.tiktok.com/@artsgoz',
    email: 'artgoz@gmail.com',
    galleryImages: [
      'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=800&fit=crop',
      'https://images.unsplash.com/photo-1547153760-18fc86324498?q=80&w=800&fit=crop',
      'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=800&fit=crop',
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800&fit=crop'
    ],
    activities: [
      {
        titleKey: 'mock.club04.act01.title',
        descriptionKey: 'mock.club04.act01.desc',
        imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=600&fit=crop'
      },
      {
        titleKey: 'mock.club04.act02.title',
        descriptionKey: 'mock.club04.act02.desc',
        imageUrl: 'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?q=80&w=600&fit=crop'
      }
    ],
    achievements: [
      {
        titleKey: 'mock.club04.ach01.title',
        subtitleKey: 'mock.club04.ach01.sub',
        descriptionKey: 'mock.club04.ach01.desc',
        imageUrl: 'https://images.unsplash.com/photo-1531058020387-3be344559be6?q=80&w=1100&h=400&fit=crop'
      },
      {
        titleKey: 'mock.club04.ach02.title',
        subtitleKey: 'mock.club04.ach02.sub',
        descriptionKey: 'mock.club04.ach02.desc',
        imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1100&h=400&fit=crop'
      },
      {
        titleKey: 'mock.club04.ach03.title',
        subtitleKey: 'mock.club04.ach03.sub',
        descriptionKey: 'mock.club04.ach03.desc',
        imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1100&h=400&fit=crop'
      },
      {
        titleKey: 'mock.club04.ach04.title',
        subtitleKey: 'mock.club04.ach04.sub',
        descriptionKey: 'mock.club04.ach04.desc',
        imageUrl: 'https://images.unsplash.com/photo-1486591978090-58e619d37fe7?q=80&w=1100&h=400&fit=crop'
      }
    ]
  },
  {
    id: 'club-05',
    nameKey: 'mock.club05.name',
    categoryKey: 'categories.music_art_drama',
    descriptionKey: 'mock.club05.desc',
    imageUrl: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=400&h=600&fit=crop',
  },

  // หมวดกีฬาและการออกกำลังกาย
  {
    id: 'club-06',
    nameKey: 'mock.club06.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club06.desc',
    imageUrl: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-07',
    nameKey: 'mock.club07.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club07.desc',
    instagram: 'artscu.girlfutsal',
    imageUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-08',
    nameKey: 'mock.club08.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club08.desc',
    instagram: 'artscuvolleyball',
    imageUrl: 'https://images.unsplash.com/photo-1592656094267-764a4506857f?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-09',
    nameKey: 'mock.club09.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club09.desc',
    instagram: 'artsbadminton',
    imageUrl: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-10',
    nameKey: 'mock.club10.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club10.desc',
    imageUrl: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-11',
    nameKey: 'mock.club11.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club11.desc',
    imageUrl: 'https://images.unsplash.com/photo-1555597673-b21d5c935865?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-12',
    nameKey: 'mock.club12.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club12.desc',
    imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-13',
    nameKey: 'mock.club13.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club13.desc',
    imageUrl: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-14',
    nameKey: 'mock.club14.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club14.desc',
    imageUrl: 'https://images.unsplash.com/photo-1578762560072-0c694193e91b?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-15',
    nameKey: 'mock.club15.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club15.desc',
    imageUrl: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-16',
    nameKey: 'mock.club16.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club16.desc',
    imageUrl: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-17',
    nameKey: 'mock.club17.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club17.desc',
    imageUrl: 'https://images.unsplash.com/photo-1515523110800-9415d13b84a8?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-18',
    nameKey: 'mock.club18.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club18.desc',
    imageUrl: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-19',
    nameKey: 'mock.club19.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club19.desc',
    imageUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-20',
    nameKey: 'mock.club20.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club20.desc',
    imageUrl: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-21',
    nameKey: 'mock.club21.name',
    categoryKey: 'categories.sports_exercise',
    descriptionKey: 'mock.club21.desc',
    imageUrl: 'https://images.unsplash.com/photo-1534158914592-062992fbe900?q=80&w=400&h=600&fit=crop',
  },

  // หมวดเกมและนันทนาการ
  {
    id: 'club-22',
    nameKey: 'mock.club22.name',
    categoryKey: 'categories.games_recreation',
    descriptionKey: 'mock.club22.desc',
    imageUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-23',
    nameKey: 'mock.club23.name',
    categoryKey: 'categories.games_recreation',
    descriptionKey: 'mock.club23.desc',
    imageUrl: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?q=80&w=400&h=600&fit=crop',
  },

  // หมวดวิชาการและภาษา
  {
    id: 'club-24',
    nameKey: 'mock.club24.name',
    categoryKey: 'categories.academic_languages',
    descriptionKey: 'mock.club24.desc',
    imageUrl: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-25',
    nameKey: 'mock.club25.name',
    categoryKey: 'categories.academic_languages',
    descriptionKey: 'mock.club25.desc',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=400&h=600&fit=crop',
  },
  {
    id: 'club-26',
    nameKey: 'mock.club26.name',
    categoryKey: 'categories.academic_languages',
    descriptionKey: 'mock.club26.desc',
    imageUrl: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=400&h=600&fit=crop',
  },
];
