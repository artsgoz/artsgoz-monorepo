import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react';
import { GozAdminLayout } from './GozAdminLayout';
import {
  gozAdminApi,
  type AdminBannerSlide,
} from './services/gozAdminApi';

type BannerForm = Omit<AdminBannerSlide, 'id'>;

const EMPTY_BANNER: BannerForm = {
  title: '',
  subtitle: '',
  description: '',
  tag: 'ข่าวสาร',
  ctaLabel: 'สำรวจรายละเอียด',
  desktopImageUrl: '',
  mobileImageUrl: '',
  linkUrl: '',
  order: 1,
  isActive: true,
};

export function AdminBannersPage({ embedded = false }: { embedded?: boolean } = {}) {
  const [banners, setBanners] = useState<AdminBannerSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BannerForm>(EMPTY_BANNER);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setApiNotice(null);

    gozAdminApi
      .listBanners()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setBanners([...list].sort((a, b) => a.order - b.order));
      })
      .catch((err) => {
        if (!active) return;
        setApiNotice(
          err instanceof Error
            ? err.message
            : 'ยังไม่พบ Backend API สำหรับ /admin/banners',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_BANNER, order: banners.length + 1 });
    setModalOpen(true);
  };

  const openEditModal = (banner: AdminBannerSlide) => {
    setEditingId(banner.id);
    const { id: _id, ...rest } = banner;
    setForm(rest);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('กรุณากรอกหัวข้อแบนเนอร์');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        const res = await gozAdminApi.updateBanner(editingId, form);
        const updated = res?.data ?? { ...form, id: editingId };
        setBanners((prev) =>
          prev
            .map((b) => (b.id === editingId ? updated : b))
            .sort((a, b) => a.order - b.order),
        );
        showToast('บันทึกการแก้ไขแบนเนอร์เรียบร้อย');
      } else {
        const res = await gozAdminApi.createBanner(form);
        const created = res?.data ?? { ...form, id: `bn-${Date.now()}` };
        setBanners((prev) =>
          [...prev, created].sort((a, b) => a.order - b.order),
        );
        showToast('เพิ่มสไลด์แบนเนอร์หน้าแรกเรียบร้อย');
      }
      setModalOpen(false);
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'บันทึกไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (banner: AdminBannerSlide) => {
    setSaving(true);
    try {
      await gozAdminApi.updateBanner(banner.id, { isActive: !banner.isActive });
      setBanners((prev) =>
        prev.map((b) =>
          b.id === banner.id ? { ...b, isActive: !b.isActive } : b,
        ),
      );
      showToast(banner.isActive ? 'ซ่อนสไลด์นี้แล้ว' : 'เปิดแสดงสไลด์นี้แล้ว');
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'อัปเดตสถานะไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= banners.length) return;
    const current = banners[index];
    const swap = banners[targetIdx];
    setSaving(true);
    try {
      await Promise.all([
        gozAdminApi.updateBanner(current.id, { order: swap.order }),
        gozAdminApi.updateBanner(swap.id, { order: current.order }),
      ]);
      const next = [...banners];
      next[index] = { ...swap, order: current.order };
      next[targetIdx] = { ...current, order: swap.order };
      setBanners(next.sort((a, b) => a.order - b.order));
      showToast('จัดลำดับสไลด์เรียบร้อย');
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'จัดลำดับไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (banner: AdminBannerSlide) => {
    if (!window.confirm(`ต้องการลบแบนเนอร์ "${banner.title}" ใช่หรือไม่?`)) return;
    setSaving(true);
    try {
      await gozAdminApi.deleteBanner(banner.id);
      setBanners((prev) => prev.filter((b) => b.id !== banner.id));
      showToast('ลบแบนเนอร์เรียบร้อย');
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'ลบไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const content = (
    <>
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-[#1A1C1C] text-white px-5 py-3 rounded-[12px] shadow-xl flex items-center gap-2 text-[15px]">
          <Check size={17} color="#64A93C" strokeWidth={3} />
          <span>{toast}</span>
        </div>
      )}

      <div className="w-full max-w-[1120px] mx-auto flex flex-col gap-5 pb-10">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[#1A1C1C] font-bold text-[32px] leading-tight m-0">
              จัดการแบนเนอร์หน้าแรก
            </h1>
            <p className="text-[#6D6D6D] text-[14px] m-0 mt-1">
              เปลี่ยนรูปสไลด์ประชาสัมพันธ์กิจกรรม ก.อศ. ข้อความ และลิงก์ปลายทางบน{' '}
              <code className="font-mono text-[13px]">HomeBanner</code> โดยไม่ต้องแก้โค้ด
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white font-bold text-[14px] border-none cursor-pointer transition-colors shadow-xs"
          >
            <Plus size={17} strokeWidth={2.4} />
            <span>เพิ่มแบนเนอร์ใหม่</span>
          </button>
        </div>

        <hr className="border-0 border-t border-[#E5E5E7] my-1" />

        {apiNotice && (
          <div
            role="status"
            className="flex items-center gap-3 px-4 py-3 rounded-[12px] bg-[#F7F7F8] border border-[#E5E5E7] text-[#545455] text-[14px]"
          >
            <AlertCircle size={18} className="text-[#DE5D8F] shrink-0" />
            <span>
              รอเชื่อมต่อ Backend API <code className="font-mono">/admin/banners</code> ({apiNotice})
            </span>
          </div>
        )}

        {/* Banner Slide Cards */}
        {loading ? (
          <div className="py-14 text-center text-[#8B8B8C]">กำลังโหลดสไลด์แบนเนอร์...</div>
        ) : banners.length === 0 ? (
          <div className="py-14 rounded-[16px] border border-[#EBEBED] bg-[#FAFAFB] text-center text-[#8B8B8C]">
            ยังไม่มีสไลด์แบนเนอร์ — กด &quot;เพิ่มแบนเนอร์ใหม่&quot; เพื่อสร้างสไลด์ประชาสัมพันธ์
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {banners.map((banner, idx) => (
              <div
                key={banner.id}
                className="flex flex-col md:flex-row items-stretch gap-5 rounded-[16px] border border-[#EBEBED] bg-white p-4 shadow-[0_4px_14px_rgba(0,0,0,0.05)]"
              >
                {/* Preview Image */}
                <div className="w-full md:w-[260px] h-[140px] rounded-[12px] bg-[#F2F2F4] overflow-hidden shrink-0 flex items-center justify-center border border-[#EBEBED]">
                  {banner.desktopImageUrl ? (
                    <img
                      src={banner.desktopImageUrl}
                      alt={banner.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-[#8B8B8C] text-[13px]">
                      <ImageIcon size={24} />
                      <span>ยังไม่มีรูปภาพ</span>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F5F5F6] text-[#404041]">
                        ลำดับ #{idx + 1}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FCEFF4] text-[#DE5D8F]">
                        {banner.tag || 'ข่าวสาร'}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          banner.isActive
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : 'bg-[#F2F2F4] text-[#6D6D6D]'
                        }`}
                      >
                        {banner.isActive ? 'กำลังแสดง' : 'ซ่อนอยู่'}
                      </span>
                    </div>
                    <h3 className="text-[18px] font-bold text-[#1A1C1C] m-0">
                      {banner.title}
                    </h3>
                    {banner.subtitle && (
                      <p className="text-[14px] text-[#545455] m-0 mt-0.5">
                        {banner.subtitle}
                      </p>
                    )}
                    {banner.linkUrl && (
                      <a
                        href={banner.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[13px] text-[#DE5D8F] hover:underline mt-1.5"
                      >
                        <ExternalLink size={13} />
                        <span className="truncate max-w-[360px]">{banner.linkUrl}</span>
                      </a>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-[#F2F2F4]">
                    <button
                      type="button"
                      disabled={saving || idx === 0}
                      onClick={() => void handleReorder(idx, -1)}
                      title="เลื่อนขึ้น"
                      className="p-2 rounded-lg text-[#545455] hover:bg-[#F5F5F6] disabled:opacity-30 bg-transparent border-none cursor-pointer"
                    >
                      <ArrowUp size={16} />
                    </button>
                    <button
                      type="button"
                      disabled={saving || idx === banners.length - 1}
                      onClick={() => void handleReorder(idx, 1)}
                      title="เลื่อนลง"
                      className="p-2 rounded-lg text-[#545455] hover:bg-[#F5F5F6] disabled:opacity-30 bg-transparent border-none cursor-pointer"
                    >
                      <ArrowDown size={16} />
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleToggleActive(banner)}
                      title={banner.isActive ? 'ซ่อนสไลด์' : 'เปิดแสดงสไลด์'}
                      className="p-2 rounded-lg text-[#545455] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
                    >
                      {banner.isActive ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(banner)}
                      title="แก้ไข"
                      className="p-2 rounded-lg text-[#545455] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleDelete(banner)}
                      title="ลบ"
                      className="p-2 rounded-lg text-[#C81E3A] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[620px] max-h-[90vh] bg-white rounded-[18px] shadow-2xl border border-[#EBEBED] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFF1]">
              <h2 className="text-[20px] font-bold text-[#1A1C1C] m-0">
                {editingId ? 'แก้ไขแบนเนอร์หน้าแรก' : 'เพิ่มแบนเนอร์หน้าแรกใหม่'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full text-[#545455] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex flex-col gap-4 text-[14px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">หัวข้อหลัก *</span>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="เช่น Arts Open House 2569"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ป้ายแท็ก</span>
                  <input
                    value={form.tag}
                    onChange={(e) => setForm({ ...form, tag: e.target.value })}
                    placeholder="เช่น กิจกรรม, ประกาศสำคัญ"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">หัวข้อรอง</span>
                <input
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="คำโปรยสั้น ๆ ใต้หัวข้อหลัก"
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">รายละเอียด</span>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F] resize-y"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">URL รูปภาพ Desktop (แนะนำ 1920×720)</span>
                <input
                  value={form.desktopImageUrl}
                  onChange={(e) =>
                    setForm({ ...form, desktopImageUrl: e.target.value })
                  }
                  placeholder="https://..."
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">URL รูปภาพ Mobile (ถ้าแยกจาก Desktop)</span>
                <input
                  value={form.mobileImageUrl}
                  onChange={(e) =>
                    setForm({ ...form, mobileImageUrl: e.target.value })
                  }
                  placeholder="https://..."
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ลิงก์ปลายทางเมื่อคลิก</span>
                  <input
                    value={form.linkUrl}
                    onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
                    placeholder="https://... หรือ /clubs"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ข้อความปุ่ม CTA</span>
                  <input
                    value={form.ctaLabel}
                    onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                    placeholder="เช่น ดูรายละเอียดเพิ่มเติม"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="w-4 h-4 accent-[#DE5D8F]"
                />
                <span className="font-bold text-[#1A1C1C]">เปิดแสดงผลบนหน้าแรกทันที</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#EFEFF1]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-5 py-2 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[#404041] font-bold text-[14px] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] disabled:opacity-50 text-white font-bold text-[14px] border-none cursor-pointer"
              >
                {saving ? 'กำลังบันทึก...' : 'บันทึกแบนเนอร์'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );

  if (embedded) return content;
  return <GozAdminLayout showTopSearch={false}>{content}</GozAdminLayout>;
}

export default AdminBannersPage;
