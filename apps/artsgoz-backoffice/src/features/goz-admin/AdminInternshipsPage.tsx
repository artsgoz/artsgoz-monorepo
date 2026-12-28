import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  AlertCircle,
  ChevronDown,
  Power,
  ExternalLink,
} from 'lucide-react';
import { GozAdminLayout } from './GozAdminLayout';
import {
  gozAdminApi,
  type AdminInternshipItem,
} from './services/gozAdminApi';

const CATEGORIES = [
  'ภาษาญี่ปุ่น',
  'ภาษาจีน',
  'ภาษาเกาหลี',
  'ภาษาอังกฤษ',
  'ภาษาฝรั่งเศส',
  'ภาษาสเปน',
  'การสื่อสาร / คอนเทนต์',
  'การแปล / ล่าม',
  'สารสนเทศ / ดาต้า',
  'การตลาด / PR',
  'อื่น ๆ',
];

type FormState = Omit<AdminInternshipItem, 'id' | 'updatedAt'>;

const EMPTY_FORM: FormState = {
  position: '',
  company: '',
  category: 'ภาษาอังกฤษ',
  workMode: 'Hybrid',
  stipend: '',
  location: '',
  duration: '2 เดือน (มิ.ย. – ก.ค.)',
  deadline: '',
  applyUrl: '',
  thumbnailUrl: '',
  summary: '',
  responsibilities: '',
  mustHave: '',
  niceToHave: '',
  benefits: '',
  documents: 'Resume, Transcript, หนังสือส่งตัวจากคณะ',
  status: 'open',
};

export function AdminInternshipsPage({ embedded = false }: { embedded?: boolean } = {}) {
  const [items, setItems] = useState<AdminInternshipItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed' | 'draft'>('all');
  const [workModeFilter, setWorkModeFilter] = useState<'all' | 'Onsite' | 'Hybrid' | 'WFH'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let active = true;

    gozAdminApi
      .listInternships()
      .then((res) => {
        if (!active) return;
        setItems(Array.isArray(res?.data) ? res.data : []);
        setApiNotice(null);
      })
      .catch((err) => {
        if (!active) return;
        setApiNotice(
          err instanceof Error
            ? err.message
            : 'ไม่สามารถโหลดข้อมูลจาก /admin/internships ได้',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchQ =
        !q ||
        (item.position || '').toLowerCase().includes(q) ||
        (item.company || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        (item.location || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchMode = workModeFilter === 'all' || item.workMode === workModeFilter;
      return matchQ && matchStatus && matchMode;
    });
  }, [items, search, statusFilter, workModeFilter]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item: AdminInternshipItem) => {
    setEditingId(item.id);
    const { id: _id, updatedAt: _u, ...rest } = item;
    setForm(rest);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.position.trim() || !form.company.trim()) {
      showToast('กรุณากรอกชื่อตำแหน่งและชื่อบริษัท');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        const res = await gozAdminApi.updateInternship(editingId, form);
        const updated = res?.data ?? {
          ...form,
          id: editingId,
          updatedAt: new Date().toISOString(),
        };
        setItems((prev) => prev.map((x) => (x.id === editingId ? updated : x)));
        showToast('บันทึกการแก้ไขประกาศฝึกงานเรียบร้อย');
      } else {
        const res = await gozAdminApi.createInternship(form);
        const created = res?.data ?? {
          ...form,
          id: `local-${Date.now()}`,
          updatedAt: new Date().toISOString(),
        };
        setItems((prev) => [created, ...prev]);
        showToast('เพิ่มประกาศรับสมัครฝึกงานเรียบร้อย');
      }
      setModalOpen(false);
    } catch (err) {
      setApiNotice(
        err instanceof Error
          ? err.message
          : 'บันทึกไม่สำเร็จ — ตรวจสอบ Backend API /admin/internships',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item: AdminInternshipItem) => {
    const nextStatus = item.status === 'open' ? 'closed' : 'open';
    setSaving(true);
    try {
      await gozAdminApi.updateInternship(item.id, { status: nextStatus });
      setItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, status: nextStatus } : x)),
      );
      showToast(
        nextStatus === 'open' ? 'เปิดรับสมัครตำแหน่งนี้แล้ว' : 'ปิดรับสมัครตำแหน่งนี้แล้ว',
      );
    } catch (err) {
      setApiNotice(
        err instanceof Error ? err.message : 'เปลี่ยนสถานะไม่สำเร็จ',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: AdminInternshipItem) => {
    if (!window.confirm(`ต้องการลบประกาศ "${item.position} — ${item.company}" ใช่หรือไม่?`)) {
      return;
    }
    setSaving(true);
    try {
      await gozAdminApi.deleteInternship(item.id);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      showToast('ลบประกาศฝึกงานเรียบร้อย');
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'ลบรายการไม่สำเร็จ');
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
              จัดการงานฝึกงานที่เปิดรับ
            </h1>
            <p className="text-[#6D6D6D] text-[14px] m-0 mt-1">
              เพิ่ม แก้ไข ปิดรับสมัคร และกำหนดรายละเอียดตำแหน่งฝึกงานสำหรับหน้าบ้าน{' '}
              <code className="font-mono text-[13px]">/internships/open</code>
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white font-bold text-[14px] border-none cursor-pointer transition-colors shadow-xs"
          >
            <Plus size={17} strokeWidth={2.4} />
            <span>เพิ่มประกาศฝึกงาน</span>
          </button>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col gap-3.5">
          <div className="relative w-full">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อตำแหน่ง, บริษัท, สายงาน หรือสถานที่..."
              className="w-full h-11 pl-5 pr-11 rounded-full border border-[#8B8B8C] bg-white text-[#1A1C1C] placeholder:text-[#8B8B8C] text-[15px] outline-none focus:border-[#DE5D8F]"
            />
            <Search
              size={18}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1A1C1C] pointer-events-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as typeof statusFilter)
                }
                aria-label="กรองตามสถานะ"
                className="appearance-none bg-white border border-[#D4D4D8] rounded-[10px] px-4 py-2 pr-9 text-[14px] text-[#1A1C1C] font-medium cursor-pointer outline-none focus:border-[#DE5D8F]"
              >
                <option value="all">ทุกสถานะ</option>
                <option value="open">เปิดรับสมัคร</option>
                <option value="closed">ปิดรับแล้ว</option>
                <option value="draft">แบบร่าง</option>
              </select>
              <ChevronDown
                size={15}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545455] pointer-events-none"
              />
            </div>

            <div className="relative">
              <select
                value={workModeFilter}
                onChange={(e) =>
                  setWorkModeFilter(e.target.value as typeof workModeFilter)
                }
                aria-label="กรองตามรูปแบบการทำงาน"
                className="appearance-none bg-white border border-[#D4D4D8] rounded-[10px] px-4 py-2 pr-9 text-[14px] text-[#1A1C1C] font-medium cursor-pointer outline-none focus:border-[#DE5D8F]"
              >
                <option value="all">ทุกรูปแบบการทำงาน</option>
                <option value="Onsite">Onsite</option>
                <option value="Hybrid">Hybrid</option>
                <option value="WFH">WFH</option>
              </select>
              <ChevronDown
                size={15}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545455] pointer-events-none"
              />
            </div>
          </div>
        </div>

        <hr className="border-0 border-t border-[#E5E5E7] my-1" />

        {apiNotice && (
          <div
            role="status"
            className="flex items-center gap-3 px-4 py-3 rounded-[12px] bg-[#F7F7F8] border border-[#E5E5E7] text-[#545455] text-[14px]"
          >
            <AlertCircle size={18} className="text-[#DE5D8F] shrink-0" />
            <span>
              รอเชื่อมต่อ Backend API <code className="font-mono">/admin/internships</code> ({apiNotice})
            </span>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-[14px] border border-[#C4C4C8] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[840px]">
              <thead>
                <tr className="border-b border-[#8B8B8C] text-[#1A1C1C] text-[15px] font-bold">
                  <th className="py-3.5 px-5">ตำแหน่ง / บริษัท</th>
                  <th className="py-3.5 px-4">สายงาน</th>
                  <th className="py-3.5 px-4">รูปแบบ / เบี้ยเลี้ยง</th>
                  <th className="py-3.5 px-4">วันปิดรับ</th>
                  <th className="py-3.5 px-4 text-center">สถานะ</th>
                  <th className="py-3.5 px-5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4D4D8]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center text-[#8B8B8C]">
                      กำลังโหลดประกาศฝึกงาน...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center text-[#8B8B8C]">
                      ยังไม่มีประกาศรับสมัครฝึกงาน — กดปุ่ม &quot;เพิ่มประกาศฝึกงาน&quot; เพื่อสร้างรายการใหม่
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F5F5F6] transition-colors text-[14px]">
                      <td className="py-3.5 px-5">
                        <p className="font-bold text-[#1A1C1C] m-0">{item.position}</p>
                        <p className="text-[#6D6D6D] text-[13px] m-0 mt-0.5">{item.company}</p>
                      </td>
                      <td className="py-3.5 px-4 text-[#404041]">{item.category}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F5F5F6] text-[#404041] text-[12px] font-bold mr-1.5">
                          {item.workMode}
                        </span>
                        <span className="text-[#6D6D6D] text-[13px]">
                          {item.stipend || 'ไม่ระบุเบี้ยเลี้ยง'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#545455] whitespace-nowrap">
                        {item.deadline || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {item.status === 'open' && (
                          <span className="px-3 py-0.5 rounded-full text-[12px] font-bold text-[#15803D] bg-[#DCFCE7] border border-[#86EFAC]">
                            เปิดรับอยู่
                          </span>
                        )}
                        {item.status === 'closed' && (
                          <span className="px-3 py-0.5 rounded-full text-[12px] font-bold text-[#6D6D6D] bg-[#F2F2F4] border border-[#D4D4D8]">
                            ปิดรับแล้ว
                          </span>
                        )}
                        {item.status === 'draft' && (
                          <span className="px-3 py-0.5 rounded-full text-[12px] font-bold text-[#B45309] bg-[#FEF3C7] border border-[#FCD34D]">
                            แบบร่าง
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          {item.applyUrl && (
                            <a
                              href={item.applyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="เปิดลิงก์สมัคร"
                              className="p-2 rounded-lg text-[#545455] hover:bg-[#EAEAEB]"
                            >
                              <ExternalLink size={16} />
                            </a>
                          )}
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void handleToggleStatus(item)}
                            title={item.status === 'open' ? 'ปิดรับสมัคร' : 'เปิดรับสมัคร'}
                            className="p-2 rounded-lg text-[#545455] hover:bg-[#EAEAEB] bg-transparent border-none cursor-pointer"
                          >
                            <Power size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            title="แก้ไข"
                            className="p-2 rounded-lg text-[#545455] hover:bg-[#EAEAEB] bg-transparent border-none cursor-pointer"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void handleDelete(item)}
                            title="ลบ"
                            className="p-2 rounded-lg text-[#C81E3A] hover:bg-[#EAEAEB] bg-transparent border-none cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[740px] max-h-[90vh] bg-white rounded-[18px] shadow-2xl border border-[#EBEBED] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFF1]">
              <h2 className="text-[20px] font-bold text-[#1A1C1C] m-0">
                {editingId ? 'แก้ไขประกาศรับสมัครฝึกงาน' : 'เพิ่มประกาศรับสมัครฝึกงานใหม่'}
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
                  <span className="font-bold text-[#1A1C1C]">ชื่อตำแหน่งงาน *</span>
                  <input
                    required
                    value={form.position}
                    onChange={(e) => setForm({ ...form, position: e.target.value })}
                    placeholder="เช่น ฝ่ายแปลภาษาญี่ปุ่น-ไทย"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ชื่อบริษัท / หน่วยงาน *</span>
                  <input
                    required
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder="เช่น บริษัท โตเกียว อินเตอร์เนชั่นแนล จำกัด"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">หมวดหมู่สายงาน</span>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="h-10 px-3 rounded-[10px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">รูปแบบการทำงาน</span>
                  <select
                    value={form.workMode}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        workMode: e.target.value as FormState['workMode'],
                      })
                    }
                    className="h-10 px-3 rounded-[10px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                  >
                    <option value="Onsite">Onsite</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="WFH">WFH</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">สถานะประกาศ</span>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as FormState['status'],
                      })
                    }
                    className="h-10 px-3 rounded-[10px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                  >
                    <option value="open">เปิดรับสมัคร</option>
                    <option value="closed">ปิดรับแล้ว</option>
                    <option value="draft">แบบร่าง</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">เบี้ยเลี้ยง</span>
                  <input
                    value={form.stipend}
                    onChange={(e) => setForm({ ...form, stipend: e.target.value })}
                    placeholder="เช่น 500 บาท/วัน หรือ ไม่มี"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ระยะเวลาฝึกงาน</span>
                  <input
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    placeholder="เช่น 2 เดือน / 4 เดือน"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">วันปิดรับสมัคร</span>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">สถานที่ตั้ง / สถานี BTS-MRT ใกล้เคียง</span>
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="เช่น สีลม (BTS ศาลาแดง / MRT สีลม)"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ลิงก์สมัครงาน / อีเมลรับสมัคร</span>
                  <input
                    value={form.applyUrl}
                    onChange={(e) => setForm({ ...form, applyUrl: e.target.value })}
                    placeholder="https://... หรือ hr@company.com"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">หน้าที่ความรับผิดชอบ (ขึ้นบรรทัดใหม่ทีละข้อ)</span>
                <textarea
                  rows={3}
                  value={form.responsibilities}
                  onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
                  placeholder="- แปลเอกสารและตรวจทานบทความ&#10;- ประสานงานกับทีมต่างประเทศ"
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F] resize-y"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">คุณสมบัติจำเป็น (Must-have)</span>
                  <textarea
                    rows={3}
                    value={form.mustHave}
                    onChange={(e) => setForm({ ...form, mustHave: e.target.value })}
                    placeholder="- นิสิตชั้นปีที่ 3–4&#10;- JLPT N2 ขึ้นไป"
                    className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F] resize-y"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">คุณสมบัติเพิ่มเติม (Nice-to-have)</span>
                  <textarea
                    rows={3}
                    value={form.niceToHave}
                    onChange={(e) => setForm({ ...form, niceToHave: e.target.value })}
                    placeholder="- เคยทำกิจกรรมชมรมหรือแปลซับไตเติล"
                    className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F] resize-y"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">สวัสดิการ / สิ่งที่จะได้รับ</span>
                  <input
                    value={form.benefits}
                    onChange={(e) => setForm({ ...form, benefits: e.target.value })}
                    placeholder="เช่น ใบรับรองการฝึกงาน, อาหารกลางวัน"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">เอกสารที่ใช้สมัคร</span>
                  <input
                    value={form.documents}
                    onChange={(e) => setForm({ ...form, documents: e.target.value })}
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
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
                {saving ? 'กำลังบันทึก...' : 'บันทึกประกาศ'}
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

export default AdminInternshipsPage;
