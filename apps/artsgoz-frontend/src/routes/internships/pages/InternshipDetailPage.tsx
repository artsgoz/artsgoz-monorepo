import { useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { Footer } from '../../../components/Footer/index.js';
import { PATHS } from '../../paths.js';
import {
  InternshipDetailPanel,
  getCompanyById,
  getPositionById,
  useBookmarkedInternships,
} from '../../../features/internships/index.js';

export default function InternshipDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { i18n } = useTranslation('internships');
  const isEn = i18n.language?.startsWith('en');
  const fromSaved = Boolean((location.state as { fromSaved?: boolean } | null)?.fromSaved);

  const { toggleBookmark, isBookmarked } = useBookmarkedInternships();
  const position = id ? getPositionById(decodeURIComponent(id)) : undefined;
  const company = position ? getCompanyById(position.companyId) : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [id]);

  if (!position) {
    return (
      <>
        <main className="w-full bg-white min-h-[70vh] flex items-center justify-center px-4 py-16 font-[ChulaCharasNew]">
          <div className="max-w-[460px] text-center flex flex-col items-center gap-4">
            <h1 className="text-[24px] font-bold text-[#000000] m-0">
              {isEn ? 'Internship position not found' : 'ไม่พบตำแหน่งฝึกงานที่ต้องการ'}
            </h1>
            <Link
              to={PATHS.INTERNSHIPS_OPEN}
              className="min-h-[42px] px-5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white text-[15px] font-bold no-underline inline-flex items-center gap-2 transition-colors"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{isEn ? 'Back to all internships' : 'กลับไปหน้ารวมฝึกงาน'}</span>
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <main className="w-full bg-white min-h-screen font-[ChulaCharasNew]">
        <div className="w-full max-w-[920px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
          <InternshipDetailPanel
            position={position}
            company={company}
            isEn={isEn}
            isBookmarked={isBookmarked(position.id)}
            isPositionBookmarked={isBookmarked}
            onToggleBookmark={toggleBookmark}
            onBack={() =>
              fromSaved ? navigate(-1) : navigate(PATHS.INTERNSHIPS_OPEN)
            }
            onSelectPosition={(nextPos) =>
              navigate(`/internships/${encodeURIComponent(nextPos.id)}`)
            }
            onViewCompanyJobs={(companyId) =>
              navigate(
                `${PATHS.INTERNSHIPS_OPEN}?company=${encodeURIComponent(companyId)}`,
              )
            }
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
