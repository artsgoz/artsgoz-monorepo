import { backendRequest } from '@base-components';
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ChevronDown,
  Check,
  MessageSquareText,
  X,
  AlertCircle,
  Star,
} from 'lucide-react';
import { Pagination } from '@artsgoz/design-system';
import { GozAdminLayout } from './GozAdminLayout';

interface InternshipReview {
  id: string;
  tag: 'รีวิว' | 'รอตรวจสอบ' | 'ปฏิเสธแล้ว';
  status: 'approved' | 'pending' | 'rejected';
  company: string;
  role: string;
  rating?: number;
  description: string;
  responsibilities?: string;
  pros?: string;
  cons?: string;
  interviewReview?: string;
  reviewerName: string;
  createdAtMs: number;
  timestamp: string;
}

const ITEMS_PER_PAGE = 6;

function formatShortTimestamp(iso?: string, fallbackDate?: string): string {
  if (iso) {
    const d = new Date(iso);
    if (!Number.isNaN(d.getTime()) && d.getFullYear() >= 1971) {
      const day = d.getDate();
      const month = d.getMonth() + 1;
      const year = String(d.getFullYear()).slice(-2);
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      return `${day}/${month}/${year} ${hh}:${mm}`;
    }
  }
  if (fallbackDate && fallbackDate.trim()) {
    const trimmed = fallbackDate.trim();
    const d = new Date(trimmed);
    if (!Number.isNaN(d.getTime()) && d.getFullYear() >= 1971) {
      const day = d.getDate();
      const month = d.getMonth() + 1;
      const year = String(d.getFullYear()).slice(-2);
      return `${day}/${month}/${year}`;
    }
    return trimmed;
  }
  return '—';
}

export function AdminReviewsPage({
  embedded = false,
}: { embedded?: boolean } = {}) {
  const [reviews, setReviews] = useState<InternshipReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'pending' | 'approved' | 'rejected'
  >('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [detailReview, setDetailReview] = useState<InternshipReview | null>(
    null,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    void backendRequest<{
      data: {
        id: string;
        company: string;
        role: string;
        content: string;
        rating?: number;
        responsibilities?: string;
        pros?: string;
        cons?: string;
        interview_review?: string;
        author: string;
        date?: string;
        status: string;
        created_at: string;
      }[];
    }>('/admin/reviews', {}, true)
      .then((response) => {
        if (!active) return;
        const list = Array.isArray(response?.data) ? response.data : [];
        setReviews(
          list.map((review) => {
            const status: InternshipReview['status'] =
              review.status === 'approved'
                ? 'approved'
                : review.status === 'rejected'
                  ? 'rejected'
                  : 'pending';
            const tag: InternshipReview['tag'] =
              status === 'approved'
                ? 'รีวิว'
                : status === 'rejected'
                  ? 'ปฏิเสธแล้ว'
                  : 'รอตรวจสอบ';
            const primaryDate = review.created_at
              ? new Date(review.created_at)
              : null;
            const fallbackDate = review.date ? new Date(review.date) : null;
            const validDate =
              primaryDate &&
              !Number.isNaN(primaryDate.getTime()) &&
              primaryDate.getFullYear() >= 1971
                ? primaryDate
                : fallbackDate &&
                    !Number.isNaN(fallbackDate.getTime()) &&
                    fallbackDate.getFullYear() >= 1971
                  ? fallbackDate
                  : null;
            return {
              id: review.id,
              company: review.company,
              role: review.role,
              rating: review.rating,
              description: review.content,
              responsibilities: review.responsibilities,
              pros: review.pros,
              cons: review.cons,
              interviewReview: review.interview_review,
              reviewerName: review.author,
              createdAtMs: validDate ? validDate.getTime() : 0,
              timestamp: formatShortTimestamp(review.created_at, review.date),
              status,
              tag,
            };
          }),
        );
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'ไม่สามารถโหลดรายการรีวิวฝึกงานได้',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredReviews = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = reviews.filter((rev) => {
      const matchSearch =
        !q ||
        rev.company.toLowerCase().includes(q) ||
        rev.role.toLowerCase().includes(q) ||
        rev.description.toLowerCase().includes(q) ||
        rev.reviewerName.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'all' || rev.status === statusFilter;
      return matchSearch && matchStatus;
    });

    return [...list].sort((a, b) =>
      sortOrder === 'latest'
        ? b.createdAtMs - a.createdAtMs
        : a.createdAtMs - b.createdAtMs,
    );
  }, [reviews, searchTerm, statusFilter, sortOrder]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredReviews.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedReviews = filteredReviews.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE,
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const approveIds = async (ids: string[]) => {
    if (saving || ids.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      await Promise.all(
        ids.map((id) =>
          backendRequest(`/admin/reviews/${id}/approve`, { method: 'PUT' }, true),
        ),
      );
      setReviews((prev) =>
        prev.map((r) =>
          ids.includes(r.id) ? { ...r, status: 'approved', tag: 'รีวิว' } : r,
        ),
      );
      setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
      setDetailReview((prev) =>
        prev && ids.includes(prev.id)
          ? { ...prev, status: 'approved', tag: 'รีวิว' }
          : prev,
      );
      showToast(`อนุมัติรีวิวเรียบร้อยแล้ว (${ids.length} รายการ)`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'ไม่สามารถอนุมัติรีวิวได้',
      );
    } finally {
      setSaving(false);
    }
  };

  const rejectIds = async (ids: string[]) => {
    if (saving || ids.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      await Promise.all(
        ids.map((id) =>
          backendRequest(
            `/admin/reviews/${id}/reject`,
            {
              method: 'PUT',
              body: JSON.stringify({ reason: 'ไม่ผ่านเกณฑ์การตรวจสอบ' }),
            },
            true,
          ),
        ),
      );
      setReviews((prev) =>
        prev.map((r) =>
          ids.includes(r.id)
            ? { ...r, status: 'rejected', tag: 'ปฏิเสธแล้ว' }
            : r,
        ),
      );
      setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
      setDetailReview((prev) =>
        prev && ids.includes(prev.id)
          ? { ...prev, status: 'rejected', tag: 'ปฏิเสธแล้ว' }
          : prev,
      );
      showToast(`ปฏิเสธรีวิวเรียบร้อยแล้ว (${ids.length} รายการ)`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'ไม่สามารถปฏิเสธรีวิวได้',
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteIds = async (ids: string[]) => {
    if (saving || ids.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      await Promise.all(
        ids.map((id) =>
          backendRequest(`/admin/reviews/${id}`, { method: 'DELETE' }, true),
        ),
      );
      setReviews((prev) => prev.filter((r) => !ids.includes(r.id)));
      setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
      setDetailReview((prev) => (prev && ids.includes(prev.id) ? null : prev));
      showToast(`ลบรายการเรียบร้อยแล้ว (${ids.length} รายการ)`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'ไม่สามารถลบรีวิวได้');
    } finally {
      setSaving(false);
    }
  };

  const content = (
    <>
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#1A1C1C] text-white px-5 py-3 rounded-[12px] shadow-xl flex items-center gap-2 text-[15px]">
          <Check size={17} color="#64A93C" strokeWidth={3} />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="w-full max-w-[1120px] mx-auto flex flex-col gap-5 pb-10">
        <h1 className="text-[#1A1C1C] font-bold text-[32px] leading-tight m-0">
          รีวิวฝึกงาน
        </h1>

        <div className="flex flex-col gap-4">
          <div className="relative w-full">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="ค้นหา"
              className="w-full h-11 pl-5 pr-11 rounded-full border border-[#8B8B8C] bg-white text-[#1A1C1C] placeholder:text-[#8B8B8C] text-[15px] outline-none transition-colors focus:border-[#DE5D8F]"
            />
            <Search
              size={18}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1A1C1C] pointer-events-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <select
                  value={sortOrder}
                  onChange={(e) => {
                    setSortOrder(e.target.value as 'latest' | 'oldest');
                    setCurrentPage(1);
                  }}
                  aria-label="เรียงตามวันที่"
                  className="appearance-none bg-white border border-[#D4D4D8] rounded-[10px] px-4 py-2 pr-9 text-[14px] text-[#1A1C1C] font-medium cursor-pointer outline-none focus:border-[#DE5D8F]"
                >
                  <option value="latest">ล่าสุด</option>
                  <option value="oldest">เก่าที่สุด</option>
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545455] pointer-events-none"
                />
              </div>

              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(
                      e.target.value as
                        | 'all'
                        | 'pending'
                        | 'approved'
                        | 'rejected',
                    );
                    setCurrentPage(1);
                  }}
                  aria-label="กรองตามสถานะ"
                  className="appearance-none bg-white border border-[#D4D4D8] rounded-[10px] px-4 py-2 pr-9 text-[14px] text-[#1A1C1C] font-medium cursor-pointer outline-none focus:border-[#DE5D8F]"
                >
                  <option value="all">โดยทุกคน / ทั้งหมด</option>
                  <option value="pending">รอตรวจสอบ</option>
                  <option value="approved">อนุมัติแล้ว</option>
                  <option value="rejected">ปฏิเสธแล้ว</option>
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545455] pointer-events-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                id="btn-delete-reviews"
                disabled={saving}
                onClick={() => {
                  if (selectedIds.length === 0) {
                    showToast('กรุณาเลือกรายการที่ต้องการลบ');
                    return;
                  }
                  void deleteIds(selectedIds);
                }}
                className="min-w-[96px] px-5 py-2 rounded-full bg-[#F2C3D4] hover:bg-[#EBB0C6] disabled:opacity-50 text-white font-bold text-[14px] border-none cursor-pointer transition-colors"
              >
                ลบ{selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
              </button>
              <button
                type="button"
                id="btn-reject-reviews"
                disabled={saving}
                onClick={() => {
                  if (selectedIds.length === 0) {
                    showToast('กรุณาเลือกรายการที่ต้องการปฏิเสธ');
                    return;
                  }
                  void rejectIds(selectedIds);
                }}
                className="min-w-[96px] px-5 py-2 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] disabled:opacity-50 text-[#404041] font-bold text-[14px] cursor-pointer transition-colors"
              >
                ปฏิเสธ{selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
              </button>
              <button
                type="button"
                id="btn-approve-reviews"
                disabled={saving}
                onClick={() => {
                  if (selectedIds.length === 0) {
                    showToast('กรุณาเลือกรายการที่ต้องการอนุมัติ');
                    return;
                  }
                  void approveIds(selectedIds);
                }}
                className="min-w-[96px] px-5 py-2 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] disabled:opacity-50 text-white font-bold text-[14px] border-none cursor-pointer transition-colors"
              >
                อนุมัติ{selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
              </button>
            </div>
          </div>
        </div>

        <hr className="border-0 border-t border-[#E5E5E7] my-1" />

        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 px-4 py-3 rounded-[12px] bg-[#F7F7F8] border border-[#E5E5E7] text-[#545455] text-[14px]"
          >
            <AlertCircle size={18} className="text-[#DE5D8F] shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-end">
          <span className="text-[#6D6D6D] text-[13px]">
            แสดงทั้งหมด {paginatedReviews.length} จาก {filteredReviews.length}{' '}
            รายการ
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-[#8B8B8C] text-[15px]">
            กำลังโหลดรายการรีวิวฝึกงาน...
          </div>
        ) : paginatedReviews.length === 0 ? (
          <div className="py-16 rounded-[16px] border border-[#EBEBED] bg-[#FAFAFB] text-center text-[#8B8B8C] text-[15px]">
            ยังไม่มีรายการรีวิวฝึกงานที่ตรงกับเงื่อนไข
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {paginatedReviews.map((rev) => {
              const isSelected = selectedIds.includes(rev.id);
              return (
                <div
                  key={rev.id}
                  onClick={() => toggleSelect(rev.id)}
                  className={`rounded-[14px] p-5 border border-[#EBEBED] border-l-[5px] border-l-[#DE5D8F] cursor-pointer transition-colors shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col justify-between min-h-[210px] ${
                    isSelected
                      ? 'bg-[#F5F5F6] ring-1 ring-[#DE5D8F]'
                      : 'bg-white hover:bg-[#FAFAFB]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {rev.status === 'approved' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] text-[12px] font-bold text-[#2563EB] bg-[#EFF6FF] border border-[#93C5FD]">
                            <MessageSquareText size={13} />
                            รีวิว
                          </span>
                        ) : rev.status === 'rejected' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] text-[12px] font-bold text-[#C5221F] bg-[#FCE8E6]">
                            <MessageSquareText size={13} />
                            ปฏิเสธแล้ว
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] text-[12px] font-bold text-white bg-[#E57DA5]">
                            <MessageSquareText size={13} />
                            รอตรวจสอบ
                          </span>
                        )}

                        {typeof rev.rating === 'number' && rev.rating > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[12px] font-bold text-[#9A6700] bg-[#FEF9E7]">
                            <Star
                              size={12}
                              className="fill-[#F8C135] text-[#F8C135]"
                            />
                            {rev.rating.toFixed(1)}/5
                          </span>
                        )}
                      </div>

                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(rev.id)}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`เลือก ${rev.company}`}
                        className="w-5 h-5 rounded-[4px] accent-[#DE5D8F] cursor-pointer"
                      />
                    </div>

                    <h2 className="font-bold text-[#1A1C1C] text-[18px] leading-snug m-0">
                      {rev.company}
                    </h2>
                    <p className="text-[#404041] text-[15px] m-0 mt-0.5">
                      {rev.role}
                    </p>

                    <p className="text-[#2B2B2B] text-[14px] mt-3 mb-4 leading-relaxed">
                      <span className="line-clamp-2">{rev.description}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDetailReview(rev);
                        }}
                        className="text-[#8B8B8C] hover:text-[#1A1C1C] text-[13px] font-medium bg-transparent border-none p-0 mt-1 cursor-pointer underline-offset-2 hover:underline"
                      >
                        ดูเพิ่มเติม
                      </button>
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 text-[14px]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[#D9D9D9] shrink-0" />
                      <span className="text-[#2B2B2B] font-medium truncate">
                        {rev.reviewerName}
                      </span>
                    </div>

                    <span className="text-[#8B8B8C] text-[12px] shrink-0 ml-2">
                      {rev.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            className="w-full pt-4"
          />
        )}
      </div>

      {detailReview && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setDetailReview(null)}
        >
          <div
            className="w-full max-w-[640px] max-h-[90vh] bg-white rounded-[16px] p-6 shadow-2xl border border-[#EBEBED] flex flex-col gap-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] text-[12px] font-bold ${
                      detailReview.status === 'approved'
                        ? 'text-[#2563EB] bg-[#EFF6FF] border border-[#93C5FD]'
                        : detailReview.status === 'rejected'
                          ? 'text-[#C5221F] bg-[#FCE8E6]'
                          : 'text-white bg-[#E57DA5]'
                    }`}
                  >
                    <MessageSquareText size={13} />
                    {detailReview.tag}
                  </span>

                  {typeof detailReview.rating === 'number' &&
                    detailReview.rating > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[6px] text-[12px] font-bold text-[#9A6700] bg-[#FEF9E7]">
                        <Star
                          size={12}
                          className="fill-[#F8C135] text-[#F8C135]"
                        />
                        {detailReview.rating.toFixed(1)}/5
                      </span>
                    )}
                </div>
                <h3 className="text-[20px] font-bold text-[#1A1C1C] m-0">
                  {detailReview.company}
                </h3>
                <p className="text-[15px] text-[#6D6D6D] m-0 mt-0.5">
                  {detailReview.role}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailReview(null)}
                aria-label="ปิดหน้าต่าง"
                className="p-1.5 rounded-full text-[#545455] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex flex-col gap-3 overflow-y-auto pr-1 text-[14.5px] text-[#2B2B2B] leading-relaxed">
              <div className="p-4 rounded-[12px] bg-[#FAFAFB] border border-[#EFEFF1]">
                <p className="font-bold text-[#DE5D8F] text-[13px] m-0 mb-1">
                  รีวิวภาพรวม
                </p>
                <p className="m-0 whitespace-pre-line">
                  {detailReview.description}
                </p>
              </div>

              {detailReview.responsibilities && (
                <div className="p-4 rounded-[12px] bg-[#FAFAFB] border border-[#EFEFF1]">
                  <p className="font-bold text-[#DE5D8F] text-[13px] m-0 mb-1">
                    หน้าที่ความรับผิดชอบ
                  </p>
                  <p className="m-0 whitespace-pre-line">
                    {detailReview.responsibilities}
                  </p>
                </div>
              )}

              {detailReview.pros && (
                <div className="p-4 rounded-[12px] bg-[#FAFAFB] border border-[#EFEFF1]">
                  <p className="font-bold text-[#15803D] text-[13px] m-0 mb-1">
                    ข้อดี
                  </p>
                  <p className="m-0 whitespace-pre-line">{detailReview.pros}</p>
                </div>
              )}

              {detailReview.cons && (
                <div className="p-4 rounded-[12px] bg-[#FAFAFB] border border-[#EFEFF1]">
                  <p className="font-bold text-[#B45309] text-[13px] m-0 mb-1">
                    ข้อเสีย / ข้อควรระวัง
                  </p>
                  <p className="m-0 whitespace-pre-line">{detailReview.cons}</p>
                </div>
              )}

              {detailReview.interviewReview && (
                <div className="p-4 rounded-[12px] bg-[#FAFAFB] border border-[#EFEFF1]">
                  <p className="font-bold text-[#DE5D8F] text-[13px] m-0 mb-1">
                    รีวิวการสัมภาษณ์
                  </p>
                  <p className="m-0 whitespace-pre-line">
                    {detailReview.interviewReview}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-[13px] text-[#6D6D6D] pt-1">
              <span>ผู้เขียนรีวิว: {detailReview.reviewerName}</span>
              <span>{detailReview.timestamp}</span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#EFEFF1]">
              <button
                type="button"
                disabled={saving}
                onClick={() => void deleteIds([detailReview.id])}
                className="px-4 py-2 rounded-full bg-[#F2C3D4] hover:bg-[#EBB0C6] text-white font-bold text-[14px] border-none cursor-pointer transition-colors"
              >
                ลบ
              </button>
              {detailReview.status !== 'rejected' && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void rejectIds([detailReview.id])}
                  className="px-4 py-2 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[#404041] font-bold text-[14px] cursor-pointer transition-colors"
                >
                  ปฏิเสธ
                </button>
              )}
              {detailReview.status !== 'approved' && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void approveIds([detailReview.id])}
                  className="px-5 py-2 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white font-bold text-[14px] border-none cursor-pointer transition-colors"
                >
                  อนุมัติรีวิวนี้
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );

  if (embedded) return content;
  return <GozAdminLayout showTopSearch={false}>{content}</GozAdminLayout>;
}

export default AdminReviewsPage;
