import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Bookmark,
  Star,
  ChevronDown,
  Quote,
  PenLine,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@artsgoz/design-system';
import { auth } from '@base-components';
import { internshipApi, type Review } from '../../../api/index.js';
import { Footer } from '../../../components/Footer/index.js';
import {
  MOCK_INTERNSHIP_REVIEWS,
  LANGUAGE_FILTER_TAGS,
  type InternshipReview,
} from '../internshipsData.js';

// Hero images
import hero1 from '../../../assets/internships/internship_hero_1.png';
import hero2 from '../../../assets/internships/internship_hero_2.png';
import hero3 from '../../../assets/internships/internship_hero_3.png';

const HERO_IMAGES = [hero1, hero2, hero3];

const SORT_OPTIONS = [
  { key: 'newest', labelKey: 'sort.newest' },
  { key: 'oldest', labelKey: 'sort.oldest' },
];

interface DisplayReview extends InternshipReview {
  isRaw?: boolean;
}

function mapApiReview(rev: Review): DisplayReview {
  const tagKey = LANGUAGE_FILTER_TAGS.some((tg) => tg.key === rev.language_tag)
    ? `tags.${rev.language_tag}`
    : rev.language_tag || 'tags.english';
  return {
    id: rev.id,
    positionKey: rev.role,
    companyKey: rev.company,
    excerptKey: rev.content,
    languageTagKey: tagKey,
    rating: rev.rating || 5,
    logoPlaceholder: rev.logo_placeholder || 'CU',
    authorKey: rev.author || 'นิสิตคณะอักษรศาสตร์',
    dateKey: rev.date || new Date(rev.created_at).toLocaleDateString('th-TH'),
    isRaw: true,
  };
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={14}
          className={star <= rating ? 'text-[#F8C135]' : 'text-gray-300'}
          fill={star <= rating ? '#F8C135' : 'none'}
        />
      ))}
    </div>
  );
}

export default function InternshipReviewPage() {
  const { t } = useTranslation('internships');
  const [searchParams, setSearchParams] = useSearchParams();
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [apiReviews, setApiReviews] = useState<DisplayReview[] | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  // Submit review modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);
  const [languageTag, setLanguageTag] = useState('english');
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const searchQuery = searchParams.get('q') ?? '';
  const selectedTag = searchParams.get('language_tag') ?? 'all';
  const sortOrder = searchParams.get('sort') ?? 'newest';
  const requestKey = `${searchQuery}|${selectedTag}|${sortOrder}`;
  const loading = loadedKey !== requestKey;

  const updateParam = (updates: Record<string, string | null>) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(updates)) {
          if (v === null || v === '' || v === 'all') {
            next.delete(k);
          } else {
            next.set(k, v);
          }
        }
        return next;
      },
      { replace: true },
    );
  };

  useEffect(() => {
    let active = true;
    void internshipApi
      .getPublicReviews({
        q: searchQuery || undefined,
        language_tag: selectedTag !== 'all' ? selectedTag : undefined,
        sort: sortOrder,
      })
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res.data)) {
          setApiReviews(res.data.map(mapApiReview));
        }
      })
      .catch(() => {
        if (!active) return;
        setApiReviews(null);
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [searchQuery, selectedTag, sortOrder, requestKey]);

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitMessage(null);

    if (!auth.currentUser) {
      setSubmitError('กรุณาเข้าสู่ระบบด้วยบัญชีนิสิตก่อนส่งรีวิวฝึกงาน');
      return;
    }
    if (!company.trim() || !role.trim() || !content.trim()) {
      setSubmitError('กรุณากรอกข้อมูลบริษัท ตำแหน่ง และเนื้อหารีวิวให้ครบถ้วน');
      return;
    }

    setSubmitting(true);
    try {
      await internshipApi.createReview({
        company: company.trim(),
        role: role.trim(),
        content: content.trim(),
        rating,
        language_tag: languageTag,
      });
      setSubmitMessage(
        'ส่งรีวิวเรียบร้อยแล้ว! รีวิวของคุณจะแสดงบนเว็บไซต์เมื่อทีมงาน ก.อศ. อนุมัติ',
      );
      setCompany('');
      setRole('');
      setContent('');
      setRating(5);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'ไม่สามารถส่งรีวิวได้ กรุณาลองใหม่',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredReviews = useMemo<DisplayReview[]>(() => {
    if (apiReviews !== null) return apiReviews;
    let list: DisplayReview[] = MOCK_INTERNSHIP_REVIEWS.filter((item) => {
      const matchesSearch =
        !searchQuery ||
        t(item.positionKey).toLowerCase().includes(searchQuery.toLowerCase()) ||
        t(item.companyKey).toLowerCase().includes(searchQuery.toLowerCase()) ||
        t(item.excerptKey).toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTag =
        selectedTag === 'all' ||
        t(item.languageTagKey).toLowerCase() ===
          t(`tags.${selectedTag}`).toLowerCase();
      return matchesSearch && matchesTag;
    });
    if (sortOrder === 'oldest') list = [...list].reverse();
    return list;
  }, [apiReviews, searchQuery, selectedTag, sortOrder, t]);

  const resolveField = (item: DisplayReview, val: string) =>
    item.isRaw ? val : t(val);

  const resolveTag = (tagKey: string) =>
    tagKey.startsWith('tags.') ? t(tagKey) : tagKey;

  const selectedSortLabel = t(
    SORT_OPTIONS.find((o) => o.key === sortOrder)?.labelKey ??
      SORT_OPTIONS[0].labelKey,
  );

  return (
    <>
      <div className="w-full bg-white min-h-screen font-[ChulaCharasNew]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-12 pt-8 sm:pt-10 pb-16">
          {/* ── Hero Section ── */}
          <div className="relative flex flex-col lg:flex-row gap-6 sm:gap-8 mb-8 sm:mb-10">
            <div className="lg:w-[38%] flex flex-col justify-end pb-2 sm:pb-4">
              <h1 className="text-[32px] sm:text-[48px] md:text-[56px] lg:text-[64px] font-bold text-[#404041] leading-[1.15] font-serif">
                {t('reviews.title')}
              </h1>
            </div>

            <div className="lg:flex-1 flex flex-row gap-2 sm:gap-3 h-[140px] sm:h-[220px] md:h-[280px]">
              {HERO_IMAGES.map((img, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-[10px] sm:rounded-[12px] overflow-hidden relative"
                >
                  <img
                    src={img}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent from-[66%] to-[#DE5D8F]/80" />
                </div>
              ))}
            </div>
          </div>

          {/* ── Search & Filter Panel ── */}
          <div
            className="rounded-[15px] p-4 sm:p-6 md:p-8 mb-8 shadow-md"
            style={{ backgroundColor: 'rgba(233, 146, 180, 0.2)' }}
          >
            <div className="relative flex items-center bg-white border border-[#8B8B8C] rounded-full px-4 h-[41px] mb-4 sm:mb-5 focus-within:border-[#DE5D8F] focus-within:ring-1 focus-within:ring-[#DE5D8F] transition-all">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => updateParam({ q: e.target.value })}
                placeholder={t('reviews.search_placeholder')}
                className="flex-1 bg-transparent text-[#404041] text-[15px] sm:text-[16px] outline-none placeholder-[#99999A] font-[ChulaCharasNew]"
              />
              <Search size={18} className="text-[#8B8B8C] shrink-0" />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-4 sm:mb-5">
              {LANGUAGE_FILTER_TAGS.map((tag) => (
                <button
                  key={tag.key}
                  type="button"
                  onClick={() => updateParam({ language_tag: tag.key })}
                  className={`px-3 sm:px-4 h-[30px] sm:h-[34px] rounded-full text-[13px] sm:text-[14px] font-bold transition-all cursor-pointer border ${
                    selectedTag === tag.key
                      ? 'bg-[#DE5D8F] text-white border-[#DE5D8F]'
                      : 'bg-white text-[#6D6D6D] border-[#D0D0D1] hover:border-[#DE5D8F] hover:text-[#DE5D8F]'
                  }`}
                >
                  {t(tag.labelKey)}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <span className="text-[14px] md:text-[16px] font-bold text-[#404041]">
                  {t('sort.label')}
                </span>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsSortOpen(!isSortOpen)}
                    className="flex items-center justify-between gap-3 px-4 h-[32px] bg-[#ECECEC] text-[#404041] text-[14px] font-normal rounded-[5px] border-none cursor-pointer shadow-sm min-w-[140px]"
                  >
                    <span>{selectedSortLabel}</span>
                    <ChevronDown
                      size={14}
                      className={`text-[#636363] transition-transform ${isSortOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <AnimatePresence>
                    {isSortOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 top-[36px] z-30 bg-white border border-gray-200 rounded-[8px] shadow-lg overflow-hidden min-w-[140px]"
                      >
                        {SORT_OPTIONS.map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => {
                              updateParam({ sort: opt.key });
                              setIsSortOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2 text-[14px] hover:bg-[#FCEFF4] hover:text-[#DE5D8F] transition-colors cursor-pointer border-none bg-transparent ${sortOrder === opt.key ? 'text-[#DE5D8F] font-bold' : 'text-[#404041]'}`}
                          >
                            {t(opt.labelKey)}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <Button
                variant="primary"
                onClick={() => {
                  setSubmitError(null);
                  setSubmitMessage(null);
                  setIsModalOpen(true);
                }}
              >
                <PenLine size={16} />
                เขียนรีวิวฝึกงาน
              </Button>
            </div>
          </div>

          {/* ── Section Title ── */}
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-[24px] sm:text-[28px] md:text-[36px] font-bold text-[#404041] font-serif">
              {t('reviews.listing_title')}
            </h2>
            <span className="px-3 py-1 rounded-full bg-[#FCEFF4] text-[#DE5D8F] text-[13px] sm:text-[14px] font-bold">
              {filteredReviews.length}
            </span>
          </div>

          {/* ── Review Card List ── */}
          <div className="flex flex-col gap-4">
            {loading && filteredReviews.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center text-[#6D6D6D]">
                กำลังโหลดรีวิวฝึกงาน...
              </div>
            ) : filteredReviews.length > 0 ? (
              filteredReviews.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="w-full bg-white border border-[#E6E6E6] rounded-[15px] shadow-[0_4px_4px_rgba(0,0,0,0.25)] flex flex-col sm:flex-row items-start p-4 md:p-6 gap-3 sm:gap-4 relative hover:border-[#DE5D8F]/30 transition-colors"
                >
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="w-[60px] h-[60px] sm:w-[80px] sm:h-[80px] md:w-[100px] md:h-[100px] shrink-0 rounded-[9px] border border-[#D6D6D6] bg-gradient-to-br from-[#FCEFF4] to-[#F5CDDC] flex items-center justify-center">
                      <span className="text-[#DE5D8F] font-bold text-[16px] sm:text-[18px] md:text-[22px] tracking-wider">
                        {item.logoPlaceholder}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 sm:hidden flex flex-col gap-0.5">
                      <h3 className="text-[16px] font-bold text-[#404041] font-serif leading-tight truncate">
                        {resolveField(item, item.positionKey)}
                      </h3>
                      <p className="text-[14px] font-bold text-[#636363] truncate">
                        {resolveField(item, item.companyKey)}
                      </p>
                    </div>

                    <div className="sm:hidden shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleBookmark(item.id)}
                        className={`w-8 h-8 rounded-[8px] flex items-center justify-center transition-colors cursor-pointer border-none ${
                          bookmarkedIds.has(item.id)
                            ? 'bg-[#E992B4] text-white'
                            : 'bg-[#F7F8F9] text-[#E992B4]'
                        }`}
                        aria-label={
                          bookmarkedIds.has(item.id)
                            ? 'Remove bookmark'
                            : 'Bookmark'
                        }
                      >
                        <Bookmark
                          size={15}
                          fill={
                            bookmarkedIds.has(item.id) ? 'currentColor' : 'none'
                          }
                        />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col gap-2 w-full">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="hidden sm:flex flex-col gap-0.5 min-w-0">
                        <h3 className="text-[18px] md:text-[22px] font-bold text-[#404041] font-serif leading-tight truncate">
                          {resolveField(item, item.positionKey)}
                        </h3>
                        <p className="text-[15px] md:text-[17px] font-bold text-[#636363] truncate">
                          {resolveField(item, item.companyKey)}
                        </p>
                      </div>
                      <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-start w-full sm:w-auto gap-2 shrink-0">
                        <StarRating rating={item.rating} />
                        <span className="px-3 sm:px-4 py-0.5 sm:py-1 rounded-full bg-[#F4FDDF] text-[#404041] text-[12px] sm:text-[13px] font-medium whitespace-nowrap">
                          {resolveTag(item.languageTagKey)}
                        </span>
                      </div>
                    </div>

                    <div className="bg-[#F7F8F9] rounded-[10px] px-3.5 sm:px-4 py-2.5 sm:py-3 relative mt-1">
                      <Quote
                        size={14}
                        className="text-[#DE5D8F] mb-1 opacity-60"
                      />
                      <p className="text-[13px] md:text-[15px] text-[#404041] leading-relaxed line-clamp-3">
                        {resolveField(item, item.excerptKey)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[12px] md:text-[13px] text-[#8B8B8C] mt-1">
                      <span>{resolveField(item, item.authorKey)}</span>
                      <span>{resolveField(item, item.dateKey)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(item.id)}
                    className={`hidden sm:flex w-9 h-9 rounded-[8px] items-center justify-center transition-colors cursor-pointer border-none shrink-0 ${
                      bookmarkedIds.has(item.id)
                        ? 'bg-[#E992B4] text-white'
                        : 'bg-[#F7F8F9] text-[#E992B4]'
                    }`}
                    aria-label={
                      bookmarkedIds.has(item.id)
                        ? 'Remove bookmark'
                        : 'Bookmark'
                    }
                  >
                    <Bookmark
                      size={16}
                      fill={
                        bookmarkedIds.has(item.id) ? 'currentColor' : 'none'
                      }
                    />
                  </button>
                </motion.div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Search size={56} className="text-gray-300 mb-4" />
                <p className="text-[18px] text-gray-500 font-serif">
                  {t('no_results')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Submit Review Modal ── */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl font-[ChulaCharasNew]"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[22px] font-bold text-[#404041] m-0">
                  เขียนรีวิวที่ฝึกงาน
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-transparent border-none cursor-pointer text-[#8B8B8C] hover:text-[#404041] p-1"
                  aria-label="ปิดหน้าต่าง"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="flex flex-col gap-3">
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="ชื่อบริษัท / องค์กร *"
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-[#D0D0D1] outline-none focus:border-[#DE5D8F]"
                />
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="ตำแหน่งฝึกงาน *"
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-[#D0D0D1] outline-none focus:border-[#DE5D8F]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={languageTag}
                    onChange={(e) => setLanguageTag(e.target.value)}
                    className="px-3 py-2.5 rounded-lg border border-[#D0D0D1] outline-none focus:border-[#DE5D8F] bg-white"
                  >
                    {LANGUAGE_FILTER_TAGS.filter((tg) => tg.key !== 'all').map(
                      (tg) => (
                        <option key={tg.key} value={tg.key}>
                          {t(tg.labelKey)}
                        </option>
                      ),
                    )}
                  </select>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="px-3 py-2.5 rounded-lg border border-[#D0D0D1] outline-none focus:border-[#DE5D8F] bg-white"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} ดาว
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="เล่าประสบการณ์การทำงาน บรรยากาศทีม หรือคำแนะนำสำหรับรุ่นน้อง *"
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-[#D0D0D1] outline-none focus:border-[#DE5D8F] resize-none"
                />

                {submitError && (
                  <p role="alert" className="text-red-600 text-sm m-0">
                    {submitError}
                  </p>
                )}
                {submitMessage && (
                  <p className="text-green-700 text-sm m-0">{submitMessage}</p>
                )}

                <div className="flex justify-end gap-2 mt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setIsModalOpen(false)}
                  >
                    ปิด
                  </Button>
                  <Button type="submit" variant="primary" disabled={submitting}>
                    {submitting ? 'กำลังส่ง...' : 'ส่งรีวิว'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </>
  );
}
