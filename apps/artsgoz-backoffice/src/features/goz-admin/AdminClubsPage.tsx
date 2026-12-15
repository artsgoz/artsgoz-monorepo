import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  AlertCircle,
  Trophy,
  AtSign,
  Mail,
} from 'lucide-react';
import { GozAdminLayout } from './GozAdminLayout';
import {
  gozAdminApi,
  type AdminClubItem,
  type ClubAchievementItem,
} from './services/gozAdminApi';

type ClubForm = Omit<AdminClubItem, 'id'>;

const EMPTY_CLUB: ClubForm = {
  nameTh: '',
  category: 'ศิลปะและวัฒนธรรม',
  logoUrl: '',
  galleryUrls: [],
  aboutText: '',
  activitiesText: '',
  instagram: '',
  facebook: '',
  tiktok: '',
  email: '',
  achievements: [],
};

const CLUB_CATEGORIES = [
  'ศิลปะและวัฒนธรรม',
  'ดนตรีและการแสดง',
  'กีฬาและนันทนาการ',
  'วิชาการและภาษา',
  'สื่อและวารสารศาสตร์',
  'จิตอาสาและสังคม',
];

export function AdminClubsPage() {
  const [clubs, setClubs] = useState<AdminClubItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ClubForm>(EMPTY_CLUB);
  const [galleryInput, setGalleryInput] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setApiNotice(null);

    gozAdminApi
      .listClubs()
      .then((res) => {
        if (!active) return;
        setClubs(Array.isArray(res?.data) ? res.data : []);
      })
      .catch((err) => {
        if (!active) return;
        setApiNotice(
          err instanceof Error
            ? err.message
            : 'ยังไม่พบ Backend API สำหรับ /admin/clubs',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredClubs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clubs.filter(
      (c) =>
        !q ||
        c.nameTh.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q),
    );
  }, [clubs, search]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_CLUB);
    setGalleryInput('');
    setModalOpen(true);
  };

  const openEditModal = (club: AdminClubItem) => {
    setEditingId(club.id);
    const { id: _id, ...rest } = club;
    setForm(rest);
    setGalleryInput((club.galleryUrls || []).join('\n'));
    setModalOpen(true);
  };

  const addAchievement = () => {
    const next: ClubAchievementItem = {
      id: `ach-${Date.now()}`,
      title: '',
      venue: '',
      description: '',
    };
    setForm((prev) => ({
      ...prev,
      achievements: [...prev.achievements, next],
    }));
  };

  const updateAchievement = (
    idx: number,
    patch: Partial<ClubAchievementItem>,
  ) => {
    setForm((prev) => ({
      ...prev,
      achievements: prev.achievements.map((a, i) =>
        i === idx ? { ...a, ...patch } : a,
      ),
    }));
  };

  const removeAchievement = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameTh.trim()) {
      showToast('กรุณากรอกชื่อชมรม');
      return;
    }
    const payload: ClubForm = {
      ...form,
      galleryUrls: galleryInput
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    setSaving(true);
    try {
      if (editingId) {
        const res = await gozAdminApi.updateClub(editingId, payload);
        const updated = res?.data ?? { ...payload, id: editingId };
        setClubs((prev) => prev.map((c) => (c.id === editingId ? updated : c)));
        showToast('บันทึกข้อมูลชมรมเรียบร้อย');
      } else {
        const res = await gozAdminApi.createClub(payload);
        const created = res?.data ?? { ...payload, id: `club-${Date.now()}` };
        setClubs((prev) => [created, ...prev]);
        showToast('เพิ่มชมรมใหม่เรียบร้อย');
      }
      setModalOpen(false);
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'บันทึกข้อมูลชมรมไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (club: AdminClubItem) => {
    if (!window.confirm(`ต้องการลบข้อมูลชมรม "${club.nameTh}" ใช่หรือไม่?`)) return;
    setSaving(true);
    try {
      await gozAdminApi.deleteClub(club.id);
      setClubs((prev) => prev.filter((c) => c.id !== club.id));
      showToast('ลบชมรมเรียบร้อย');
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'ลบชมรมไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <GozAdminLayout showTopSearch={false}>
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
              จัดการข้อมูลชมรม
            </h1>
            <p className="text-[#6D6D6D] text-[14px] m-0 mt-1">
              อัปโหลดโลโก้ รูปกิจกรรม ช่องทางติดต่อ และผลงานของชมรมสำหรับหน้า{' '}
              <code className="font-mono text-[13px]">/clubs</code>
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white font-bold text-[14px] border-none cursor-pointer shadow-xs"
          >
            <Plus size={17} strokeWidth={2.4} />
            <span>เพิ่มชมรมใหม่</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อชมรมหรือหมวดหมู่..."
            className="w-full h-11 pl-5 pr-11 rounded-full border border-[#8B8B8C] bg-white text-[#1A1C1C] placeholder:text-[#8B8B8C] text-[15px] outline-none focus:border-[#DE5D8F]"
          />
          <Search
            size={18}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1A1C1C] pointer-events-none"
          />
        </div>

        <hr className="border-0 border-t border-[#E5E5E7] my-1" />

        {apiNotice && (
          <div
            role="status"
            className="flex items-center gap-3 px-4 py-3 rounded-[12px] bg-[#F7F7F8] border border-[#E5E5E7] text-[#545455] text-[14px]"
          >
            <AlertCircle size={18} className="text-[#DE5D8F] shrink-0" />
            <span>
              รอเชื่อมต่อ Backend API <code className="font-mono">/admin/clubs</code> ({apiNotice})
            </span>
          </div>
        )}

        {/* Club Cards Grid */}
        {loading ? (
          <div className="py-14 text-center text-[#8B8B8C]">กำลังโหลดข้อมูลชมรม...</div>
        ) : filteredClubs.length === 0 ? (
          <div className="py-14 rounded-[16px] border border-[#EBEBED] bg-[#FAFAFB] text-center text-[#8B8B8C]">
            ยังไม่มีข้อมูลชมรมในระบบ — กดปุ่ม &quot;เพิ่มชมรมใหม่&quot; เพื่อเพิ่มชมรม โลโก้ และผลงาน
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredClubs.map((club) => (
              <div
                key={club.id}
                className="rounded-[16px] border border-[#EBEBED] bg-white p-5 shadow-[0_4px_14px_rgba(0,0,0,0.05)] flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full bg-[#D9D9D9] border border-[#DFDFE0] overflow-hidden shrink-0 flex items-center justify-center">
                    {club.logoUrl ? (
                      <img
                        src={club.logoUrl}
                        alt={club.nameTh}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[11px] font-bold text-[#6D6D6D]">LOGO</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F5F5F6] text-[#545455] mb-1">
                      {club.category}
                    </span>
                    <h3 className="text-[18px] font-bold text-[#1A1C1C] m-0">
                      {club.nameTh}
                    </h3>
                    <p className="text-[13px] text-[#6D6D6D] line-clamp-2 m-0 mt-1">
                      {club.aboutText || 'ยังไม่มีคำอธิบายชมรม'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#F2F2F4] text-[13px] text-[#545455]">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <Trophy size={14} className="text-[#DE5D8F]" />
                      {club.achievements?.length ?? 0} ผลงาน
                    </span>
                    {club.instagram && (
                      <span className="inline-flex items-center gap-1">
                        <AtSign size={14} />
                        {club.instagram}
                      </span>
                    )}
                    {club.email && (
                      <span className="inline-flex items-center gap-1">
                        <Mail size={14} />
                        {club.email}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(club)}
                      className="p-2 rounded-lg text-[#545455] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
                      title="แก้ไข"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleDelete(club)}
                      className="p-2 rounded-lg text-[#C81E3A] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
                      title="ลบ"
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

      {/* Create / Edit Club Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[700px] max-h-[90vh] bg-white rounded-[18px] shadow-2xl border border-[#EBEBED] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFF1]">
              <h2 className="text-[20px] font-bold text-[#1A1C1C] m-0">
                {editingId ? 'แก้ไขข้อมูลชมรม' : 'เพิ่มชมรมใหม่'}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ชื่อชมรม *</span>
                  <input
                    required
                    value={form.nameTh}
                    onChange={(e) => setForm({ ...form, nameTh: e.target.value })}
                    placeholder="เช่น ชมรมดนตรีสากล (Artsband)"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">หมวดหมู่ชมรม</span>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="h-10 px-3 rounded-[10px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                  >
                    {CLUB_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">URL โลโก้ชมรม (รูปวงกลม)</span>
                <input
                  value={form.logoUrl}
                  onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  placeholder="https://..."
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">
                  URL รูปภาพกิจกรรม / สไลด์ (1 ลิงก์ต่อ 1 บรรทัด)
                </span>
                <textarea
                  rows={2}
                  value={galleryInput}
                  onChange={(e) => setGalleryInput(e.target.value)}
                  placeholder="https://.../photo1.jpg&#10;https://.../photo2.jpg"
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">เกี่ยวกับชมรม</span>
                <textarea
                  rows={2}
                  value={form.aboutText}
                  onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">พวกเราทำอะไรกันบ้าง</span>
                <textarea
                  rows={2}
                  value={form.activitiesText}
                  onChange={(e) =>
                    setForm({ ...form, activitiesText: e.target.value })
                  }
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              {/* Contact Channels */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-bold text-[#1A1C1C]">Instagram</span>
                  <input
                    value={form.instagram}
                    onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                    placeholder="@club_ig"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-bold text-[#1A1C1C]">Facebook</span>
                  <input
                    value={form.facebook}
                    onChange={(e) => setForm({ ...form, facebook: e.target.value })}
                    placeholder="ชื่อเพจหรือ URL"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-bold text-[#1A1C1C]">TikTok</span>
                  <input
                    value={form.tiktok}
                    onChange={(e) => setForm({ ...form, tiktok: e.target.value })}
                    placeholder="@club_tiktok"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-bold text-[#1A1C1C]">Email</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="club@arts.chula.ac.th"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              {/* Club Achievements (ผลงานของชมรม) */}
              <div className="pt-3 border-t border-[#EFEFF1] flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1A1C1C]">
                    ผลงานของชมรม ({form.achievements.length})
                  </span>
                  <button
                    type="button"
                    onClick={addAchievement}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[13px] font-bold text-[#1A1C1C] cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>เพิ่มผลงาน</span>
                  </button>
                </div>

                {form.achievements.map((ach, idx) => (
                  <div
                    key={ach.id}
                    className="p-3.5 rounded-[12px] bg-[#FAFAFB] border border-[#E5E5E7] flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        value={ach.title}
                        onChange={(e) =>
                          updateAchievement(idx, { title: e.target.value })
                        }
                        placeholder="ชื่อผลงาน / รางวัล / งานแสดง"
                        className="flex-1 h-9 px-3 rounded-[8px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                      />
                      <button
                        type="button"
                        onClick={() => removeAchievement(idx)}
                        className="p-1.5 rounded-lg text-[#C81E3A] hover:bg-[#EAEAEB] bg-transparent border-none cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <input
                      value={ach.venue}
                      onChange={(e) =>
                        updateAchievement(idx, { venue: e.target.value })
                      }
                      placeholder="สถานที่ / เวที / ปีการศึกษา"
                      className="h-9 px-3 rounded-[8px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                    />
                    <textarea
                      rows={2}
                      value={ach.description}
                      onChange={(e) =>
                        updateAchievement(idx, { description: e.target.value })
                      }
                      placeholder="รายละเอียดผลงาน"
                      className="p-2.5 rounded-[8px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                    />
                  </div>
                ))}
              </div>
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
                {saving ? 'กำลังบันทึก...' : 'บันทึกข้อมูลชมรม'}
              </button>
            </div>
          </form>
        </div>
      )}
    </GozAdminLayout>
  );
}

export default AdminClubsPage;
