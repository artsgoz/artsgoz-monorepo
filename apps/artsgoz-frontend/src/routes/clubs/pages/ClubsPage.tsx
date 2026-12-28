import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { SectionHeading } from '@artsgoz/design-system';
import { clubApi } from '../../../api/index.js';
import {
  ClubSelector,
  ClubDetail,
  mapApiClub,
  type Club,
} from '../../../features/clubs/index.js';
import { Footer } from '../../../components/Footer/index.js';

export default function ClubsPage() {
  const { t } = useTranslation('clubs');
  const [searchParams] = useSearchParams();
  const [clubs, setClubs] = useState<Club[] | undefined>(undefined);

  useEffect(() => {
    let active = true;
    void clubApi
      .getClubs({ limit: 50 })
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setClubs(res.data.map(mapApiClub));
        }
      })
      .catch(() => {
        // Fallback to MOCK_CLUBS inside ClubSelector & ClubDetail
      });
    return () => {
      active = false;
    };
  }, []);

  const activeClubId =
    searchParams.get('id') || (clubs && clubs[0]?.id) || 'club-04';

  return (
    <>
      <div className="bg-white min-h-screen">
        <div className="max-w-[1282px] mx-auto px-4 lg:px-6 w-full py-12 md:py-16 flex flex-col gap-10">
          {/* Page Title */}
          <SectionHeading
            title={t('page_title')}
            description={t('page_desc')}
          />

          {/* Club Selector Badge Bar */}
          <ClubSelector clubs={clubs} />

          <hr className="border-gray-100 w-full" />

          {/* Club Detail Panel */}
          <ClubDetail clubId={activeClubId} clubs={clubs} />
        </div>
      </div>
      <Footer />
    </>
  );
}
