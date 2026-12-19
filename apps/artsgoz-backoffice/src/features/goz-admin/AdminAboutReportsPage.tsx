import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  AlertCircle,
  Search,
  ChevronDown,
  Save,
  X,
} from 'lucide-react';
import { GozAdminLayout } from './GozAdminLayout';
import {
  gozAdminApi,
  type AdminAboutConfig,
  type AdminContactTicket,
  type AdminFaqItem,
} from './services/gozAdminApi';

const EMPTY_ABOUT: AdminAboutConfig = {
  academicYear: '2569',
  title: 'คณะกรรมการนิสิตคณะอักษรศาสตร์ (ก.อศ.)',
  description: '',
  visionPoints: [''],
  policyPoints: [''],
  disbursementImageUrl: '',
  downloads: [],
};

const CONTACT_STATUS_LABEL: Record<string, string> = {
  pending: 'รอดำเนินการ',
  open: 'รอดำเนินการ',
  in_progress: 'กำลังตรวจสอบ',
  resolved: 'แก้ไขแล้ว',
  closed: 'ปิดเรื่อง',
};

const FAQ_TAG_LABELS: Record<string, string> = {
  general: 'ทั่วไป',
  registration: 'การลงทะเบียน',
  tracker: 'ติดตามหน่วยกิต',
  website: 'การใช้งานเว็บไซต์',
};

export function AdminAboutReportsPage() {
  const [searchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const activeTab: 'about' | 'reports' | 'faq' =
    rawTab === 'reports' ? 'reports' : rawTab === 'faq' ? 'faq' : 'about';

  const [loadedTab, setLoadedTab] = useState<'about' | 'reports' | 'faq' | null>(null);
  const loading = loadedTab !== activeTab;
  const [saving, setSaving] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [about, setAbout] = useState<AdminAboutConfig>(EMPTY_ABOUT);
  const [contacts, setContacts] = useState<AdminContactTicket[]>([]);
  const [faqs, setFaqs] = useState<AdminFaqItem[]>([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedContact, setSelectedContact] =
    useState<AdminContactTicket | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState('pending');

  // FAQ create/edit modal
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [faqCategory, setFaqCategory] = useState('general');
  const [faqOrder, setFaqOrder] = useState(1);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let active = true;

    const loadCurrent = async () => {
      try {
        if (activeTab === 'about') {
          const res = await gozAdminApi.getAboutConfig();
          if (active && res?.data) setAbout(res.data);
        } else if (activeTab === 'reports') {
          const res = await gozAdminApi.listContacts();
          if (active) setContacts(Array.isArray(res?.data) ? res.data : []);
        } else {
          const res = await gozAdminApi.listFaqs();
          if (active) setFaqs(Array.isArray(res?.data) ? res.data : []);
        }
        if (active) setApiNotice(null);
      } catch (err) {
        if (active) {
          setApiNotice(
            err instanceof Error
              ? err.message
              : 'ไม่สามารถโหลดข้อมูลจากเซิร์ฟเวอร์ได้',
          );
        }
      } finally {
        if (active) setLoadedTab(activeTab);
      }
    };

    void loadCurrent();
    return () => {
      active = false;
    };
  }, [activeTab]);

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      const matchQ =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.message.toLowerCase().includes(q) ||
        (c.studentId ?? '').toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'all' ||
        c.status.toLowerCase() === statusFilter.toLowerCase();
      return matchQ && matchStatus;
    });
  }, [contacts, search, statusFilter]);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter(
      (f) =>
        !q ||
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q),
    );
  }, [faqs, search]);

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleaned: AdminAboutConfig = {
        ...about,
        visionPoints: about.visionPoints.map((s) => s.trim()).filter(Boolean),
        policyPoints: about.policyPoints.map((s) => s.trim()).filter(Boolean),
      };
      await gozAdminApi.saveAboutConfig(cleaned);
      setAbout(cleaned);
      showToast('บันทึกข้อมูลหน้าเกี่ยวกับ ก.อศ. เรียบร้อย');
    } catch (err) {
      setApiNotice(
        err instanceof Error
          ? err.message
          : 'บันทึกไม่สำเร็จ — ตรวจสอบ PUT /admin/about',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContact) return;
    setSaving(true);
    try {
      await gozAdminApi.replyContact(selectedContact.id, {
        status: statusDraft,
        reply: replyDraft,
      });
      setContacts((prev) =>
        prev.map((c) =>
          c.id === selectedContact.id
            ? { ...c, status: statusDraft, reply: replyDraft }
            : c,
        ),
      );
      setSelectedContact(null);
      showToast('บันทึกคำตอบและสถานะคำร้องเรียบร้อย');
    } catch (err) {
      setApiNotice(
        err instanceof Error
          ? err.message
          : 'อัปเดตคำร้องไม่สำเร็จ — ตรวจสอบ PUT /admin/contacts/:id',
      );
    } finally {
      setSaving(false);
    }
  };

  const openCreateFaqModal = () => {
    setEditingFaqId(null);
    setFaqQuestion('');
    setFaqAnswer('');
    setFaqCategory('general');
    setFaqOrder(faqs.length + 1);
    setFaqModalOpen(true);
  };

  const openEditFaqModal = (faq: AdminFaqItem) => {
    setEditingFaqId(faq.id);
    setFaqQuestion(faq.question);
    setFaqAnswer(faq.answer);
    setFaqCategory(faq.tags?.[0] || 'general');
    setFaqOrder(faq.sortOrder ?? 1);
    setFaqModalOpen(true);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQuestion.trim() || !faqAnswer.trim()) {
      showToast('กรุณากรอกคำถามและคำตอบ');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        question: faqQuestion.trim(),
        answer: faqAnswer.trim(),
        tags: [faqCategory],
        sortOrder: faqOrder,
      };
      if (editingFaqId) {
        const res = await gozAdminApi.updateFaq(editingFaqId, payload);
        const updated: AdminFaqItem = res?.data ?? {
          id: editingFaqId,
          ...payload,
          isActive: true,
        };
        setFaqs((prev) =>
          prev.map((f) => (f.id === editingFaqId ? updated : f)),
        );
        showToast('บันทึกการแก้ไข FAQ เรียบร้อย');
      } else {
        const res = await gozAdminApi.createFaq(payload);
        const created: AdminFaqItem = {
          id: res?.data?.id ?? `faq-${Date.now()}`,
          ...payload,
          isActive: true,
        };
        setFaqs((prev) => [...prev, created]);
        showToast('เพิ่มคำถามที่พบบ่อย (FAQ) เรียบร้อย');
      }
      setFaqModalOpen(false);
      setEditingFaqId(null);
      setFaqQuestion('');
      setFaqAnswer('');
    } catch (err) {
      setApiNotice(
        err instanceof Error
          ? err.message
          : 'บันทึก FAQ ไม่สำเร็จ — ตรวจสอบ /admin/faqs',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFaq = async (faq: AdminFaqItem) => {
    if (!window.confirm(`ต้องการลบคำถาม "${faq.question}" ใช่หรือไม่?`)) return;
    setSaving(true);
    try {
      await gozAdminApi.deleteFaq(faq.id);
      setFaqs((prev) => prev.filter((f) => f.id !== faq.id));
      showToast('ลบคำถามที่พบบ่อยเรียบร้อย');
    } catch (err) {
      setApiNotice(
        err instanceof Error ? err.message : 'ลบ FAQ ไม่สำเร็จ',
      );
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
              {activeTab === 'about'
                ? 'จัดการเนื้อหาหน้าเกี่ยวกับ ก.อศ.'
                : activeTab === 'reports'
                  ? 'คำร้องและแจ้งปัญหาจากนิสิต'
                  : 'จัดการคำถามที่พบบ่อย (FAQ)'}
            </h1>
            <p className="text-[#6D6D6D] text-[14px] m-0 mt-1">
              {activeTab === 'about' ? (
                <>
                  อัปเดตวิสัยทัศน์ นโยบาย แผนผังเบิกจ่าย และไฟล์ดาวน์โหลดประจำปี (
                  <code className="font-mono text-[13px]">/about</code>)
                </>
              ) : activeTab === 'reports' ? (
                <>
                  รับเรื่องและตอบกลับคำร้องจากหน้า <code className="font-mono text-[13px]">/help</code>{' '}
                  และปุ่มรายงานปัญหา (เชื่อม <code className="font-mono text-[13px]">GET/PUT /admin/contacts</code>)
                </>
              ) : (
                <>
                  จัดการคำถามที่พบบ่อยบนหน้า <code className="font-mono text-[13px]">/help</code>{' '}
                  (เชื่อม <code className="font-mono text-[13px]">GET/POST/PUT/DELETE /admin/faqs</code>)
                </>
              )}
            </p>
          </div>

          {activeTab === 'faq' && (
            <button
              type="button"
              onClick={openCreateFaqModal}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white font-bold text-[14px] border-none cursor-pointer shadow-xs"
            >
              <Plus size={17} strokeWidth={2.4} />
              <span>เพิ่ม FAQ ใหม่</span>
            </button>
          )}
        </div>

        <hr className="border-0 border-t border-[#E5E5E7] my-1" />

        {apiNotice && (
          <div
            role="status"
            className="flex items-center gap-3 px-4 py-3 rounded-[12px] bg-[#F7F7F8] border border-[#E5E5E7] text-[#545455] text-[14px]"
          >
            <AlertCircle size={18} className="text-[#DE5D8F] shrink-0" />
            <span>{apiNotice}</span>
          </div>
        )}

        {/* VIEW 1: ABOUT GOZ EDITOR */}
        {activeTab === 'about' && (
          <form
            onSubmit={handleSaveAbout}
            className="bg-white rounded-[16px] border border-[#EBEBED] p-6 flex flex-col gap-6 text-[14px] shadow-[0_4px_14px_rgba(0,0,0,0.04)]"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-bold text-[#1A1C1C]">หัวข้อองค์กร</span>
                <input
                  value={about.title}
                  onChange={(e) => setAbout({ ...about, title: e.target.value })}
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">ปีการศึกษา</span>
                <input
                  value={about.academicYear}
                  onChange={(e) =>
                    setAbout({ ...about, academicYear: e.target.value })
                  }
                  placeholder="2569"
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-bold text-[#1A1C1C]">คำอธิบายแนะนำองค์กร</span>
              <textarea
                rows={3}
                value={about.description}
                onChange={(e) =>
                  setAbout({ ...about, description: e.target.value })
                }
                placeholder="เราคือองค์การนิสิตที่ทำหน้าที่สนับสนุนการเรียน สวัสดิการ และกิจกรรมสำหรับนิสิตอักษรฯ..."
                className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
              />
            </label>

            {/* Vision Points */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#1A1C1C]">วิสัยทัศน์ (Vision)</span>
                <button
                  type="button"
                  onClick={() =>
                    setAbout({ ...about, visionPoints: [...about.visionPoints, ''] })
                  }
                  className="flex items-center gap-1 px-3 py-1 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[13px] font-bold cursor-pointer"
                >
                  <Plus size={14} /> เพิ่มข้อ
                </button>
              </div>
              {about.visionPoints.map((pt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    value={pt}
                    onChange={(e) =>
                      setAbout({
                        ...about,
                        visionPoints: about.visionPoints.map((v, i) =>
                          i === idx ? e.target.value : v,
                        ),
                      })
                    }
                    placeholder={`วิสัยทัศน์ข้อที่ ${idx + 1}`}
                    className="flex-1 h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAbout({
                        ...about,
                        visionPoints: about.visionPoints.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 rounded-lg text-[#C81E3A] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            {/* Policy Points */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#1A1C1C]">นโยบาย (Policy)</span>
                <button
                  type="button"
                  onClick={() =>
                    setAbout({ ...about, policyPoints: [...about.policyPoints, ''] })
                  }
                  className="flex items-center gap-1 px-3 py-1 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[13px] font-bold cursor-pointer"
                >
                  <Plus size={14} /> เพิ่มข้อ
                </button>
              </div>
              {about.policyPoints.map((pt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    value={pt}
                    onChange={(e) =>
                      setAbout({
                        ...about,
                        policyPoints: about.policyPoints.map((v, i) =>
                          i === idx ? e.target.value : v,
                        ),
                      })
                    }
                    placeholder={`นโยบายข้อที่ ${idx + 1}`}
                    className="flex-1 h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAbout({
                        ...about,
                        policyPoints: about.policyPoints.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 rounded-lg text-[#C81E3A] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-bold text-[#1A1C1C]">
                URL รูปแผนผังระเบียบการเบิกจ่าย ก.อศ.
              </span>
              <input
                value={about.disbursementImageUrl}
                onChange={(e) =>
                  setAbout({ ...about, disbursementImageUrl: e.target.value })
                }
                placeholder="https://.../goz_disbursement.png"
                className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
              />
            </label>

            {/* Downloadable Forms */}
            <div className="flex flex-col gap-2.5 pt-2 border-t border-[#EFEFF1]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#1A1C1C]">
                  เอกสารดาวน์โหลด ก.อศ. ({about.downloads.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setAbout({
                      ...about,
                      downloads: [
                        ...about.downloads,
                        {
                          id: `dl-${Date.now()}`,
                          name: '',
                          desc: '',
                          format: 'PDF',
                          url: '',
                        },
                      ],
                    })
                  }
                  className="flex items-center gap-1 px-3 py-1 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[13px] font-bold cursor-pointer"
                >
                  <Plus size={14} /> เพิ่มไฟล์เอกสาร
                </button>
              </div>

              {about.downloads.map((dl, idx) => (
                <div
                  key={dl.id}
                  className="p-3.5 rounded-[12px] bg-[#FAFAFB] border border-[#E5E5E7] grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                >
                  <input
                    value={dl.name}
                    onChange={(e) =>
                      setAbout({
                        ...about,
                        downloads: about.downloads.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item,
                        ),
                      })
                    }
                    placeholder="ชื่อแบบฟอร์ม"
                    className="sm:col-span-4 h-9 px-3 rounded-[8px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                  />
                  <input
                    value={dl.url}
                    onChange={(e) =>
                      setAbout({
                        ...about,
                        downloads: about.downloads.map((item, i) =>
                          i === idx ? { ...item, url: e.target.value } : item,
                        ),
                      })
                    }
                    placeholder="URL ดาวน์โหลด (PDF/DOCX)"
                    className="sm:col-span-5 h-9 px-3 rounded-[8px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                  />
                  <input
                    value={dl.format}
                    onChange={(e) =>
                      setAbout({
                        ...about,
                        downloads: about.downloads.map((item, i) =>
                          i === idx ? { ...item, format: e.target.value } : item,
                        ),
                      })
                    }
                    placeholder="PDF"
                    className="sm:col-span-2 h-9 px-3 rounded-[8px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAbout({
                        ...about,
                        downloads: about.downloads.filter((_, i) => i !== idx),
                      })
                    }
                    className="sm:col-span-1 p-2 rounded-lg text-[#C81E3A] hover:bg-[#EAEAEB] bg-transparent border-none cursor-pointer justify-self-end"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-3 border-t border-[#EFEFF1]">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] disabled:opacity-50 text-white font-bold text-[14px] border-none cursor-pointer shadow-xs"
              >
                <Save size={16} />
                <span>{saving ? 'กำลังบันทึก...' : 'บันทึกเนื้อหาหน้าเกี่ยวกับ ก.อศ.'}</span>
              </button>
            </div>
          </form>
        )}

        {/* VIEW 2: CONTACTS / REPORTS INBOX (REAL GET/PUT /admin/contacts) */}
        {activeTab === 'reports' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ค้นหาชื่อผู้แจ้ง, อีเมล, หมวดหมู่ หรือข้อความ..."
                  className="w-full h-11 pl-5 pr-11 rounded-full border border-[#8B8B8C] bg-white text-[#1A1C1C] placeholder:text-[#8B8B8C] text-[15px] outline-none focus:border-[#DE5D8F]"
                />
                <Search
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1A1C1C] pointer-events-none"
                />
              </div>

              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="กรองตามสถานะคำร้อง"
                  className="appearance-none bg-white border border-[#D4D4D8] rounded-[10px] px-4 py-2.5 pr-9 text-[14px] text-[#1A1C1C] font-medium cursor-pointer outline-none focus:border-[#DE5D8F]"
                >
                  <option value="all">ทุกสถานะ</option>
                  <option value="pending">รอดำเนินการ</option>
                  <option value="in_progress">กำลังตรวจสอบ</option>
                  <option value="resolved">แก้ไขแล้ว</option>
                  <option value="closed">ปิดเรื่อง</option>
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545455] pointer-events-none"
                />
              </div>
            </div>

            <div className="bg-white rounded-[14px] border border-[#C4C4C8] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead>
                    <tr className="border-b border-[#8B8B8C] text-[#1A1C1C] text-[15px] font-bold">
                      <th className="py-3.5 px-5">หมวดหมู่</th>
                      <th className="py-3.5 px-4">รายละเอียด / ข้อความ</th>
                      <th className="py-3.5 px-4">ผู้แจ้ง / รหัสนิสิต</th>
                      <th className="py-3.5 px-4">วันที่ส่ง</th>
                      <th className="py-3.5 px-5 text-center">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4D4D8]">
                    {loading ? (
                      <tr>
                        <td colSpan={5} className="py-14 text-center text-[#8B8B8C]">
                          กำลังโหลดคำร้องจาก /admin/contacts...
                        </td>
                      </tr>
                    ) : filteredContacts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-14 text-center text-[#8B8B8C]">
                          ยังไม่มีคำร้องหรือรายงานปัญหาจากนิสิต
                        </td>
                      </tr>
                    ) : (
                      filteredContacts.map((c) => (
                        <tr
                          key={c.id}
                          onClick={() => {
                            setSelectedContact(c);
                            setStatusDraft(c.status || 'pending');
                            setReplyDraft(c.reply || '');
                          }}
                          className="hover:bg-[#F5F5F6] cursor-pointer text-[14px]"
                        >
                          <td className="py-3 px-5 whitespace-nowrap">
                            <span className="px-2.5 py-0.5 rounded-full text-[12px] font-bold bg-[#FCEFF4] text-[#DE5D8F]">
                              {c.category || 'ทั่วไป'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-[#1A1C1C] line-clamp-2 m-0">
                              {c.message}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-bold text-[#1A1C1C] m-0">{c.name}</p>
                            <p className="text-[12px] text-[#6D6D6D] m-0">
                              {c.email}
                              {c.studentId ? ` · ${c.studentId}` : ''}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-[#6D6D6D] whitespace-nowrap">
                            {c.createdAt
                              ? new Date(c.createdAt).toLocaleDateString('th-TH')
                              : '—'}
                          </td>
                          <td className="py-3 px-5 text-center">
                            <span className="px-3 py-0.5 rounded-full text-[12px] font-bold bg-[#F2F2F4] text-[#404041]">
                              {CONTACT_STATUS_LABEL[c.status?.toLowerCase()] ||
                                c.status ||
                                'รอดำเนินการ'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: FAQ MANAGEMENT (REAL GET/POST /faqs) */}
        {activeTab === 'faq' && (
          <div className="flex flex-col gap-4">
            <div className="relative w-full">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาคำถามหรือคำตอบ FAQ..."
                className="w-full h-11 pl-5 pr-11 rounded-full border border-[#8B8B8C] bg-white text-[#1A1C1C] placeholder:text-[#8B8B8C] text-[15px] outline-none focus:border-[#DE5D8F]"
              />
              <Search
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1A1C1C] pointer-events-none"
              />
            </div>

            {loading ? (
              <div className="py-14 text-center text-[#8B8B8C]">
                กำลังโหลดคำถามที่พบบ่อย...
              </div>
            ) : filteredFaqs.length === 0 ? (
              <div className="py-14 rounded-[16px] border border-[#EBEBED] bg-[#FAFAFB] text-center text-[#8B8B8C]">
                ยังไม่มีรายการ FAQ — กดปุ่ม &quot;เพิ่ม FAQ ใหม่&quot; เพื่อเพิ่มคำถามลงหน้า /help
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredFaqs.map((faq, idx) => (
                  <div
                    key={faq.id}
                    className="rounded-[14px] border border-[#EBEBED] bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.04)] flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F5F5F6] text-[#404041]">
                          #{faq.sortOrder ?? idx + 1}
                        </span>
                        {(faq.tags ?? ['general']).map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FCEFF4] text-[#DE5D8F]"
                          >
                            {FAQ_TAG_LABELS[tag] ?? tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditFaqModal(faq)}
                          aria-label="แก้ไข FAQ"
                          className="p-1.5 rounded-[8px] border border-[#E5E5E7] bg-white hover:bg-[#F5F5F6] text-[#404041] cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleDeleteFaq(faq)}
                          aria-label="ลบ FAQ"
                          className="p-1.5 rounded-[8px] border border-[#FECACA] bg-white hover:bg-[#FEF2F2] text-[#DC2626] disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-[17px] font-bold text-[#1A1C1C] m-0">
                      {faq.question}
                    </h3>
                    <p className="text-[14px] text-[#545455] m-0 leading-relaxed whitespace-pre-line">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Contact Reply Modal */}
      {selectedContact && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedContact(null)}
        >
          <form
            onSubmit={handleUpdateContact}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[560px] bg-white rounded-[18px] shadow-2xl border border-[#EBEBED] overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFF1]">
              <h2 className="text-[19px] font-bold text-[#1A1C1C] m-0">
                รายละเอียดคำร้อง / ตอบกลับ
              </h2>
              <button
                type="button"
                onClick={() => setSelectedContact(null)}
                className="p-1.5 rounded-full text-[#545455] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4 text-[14px]">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[12px] font-bold bg-[#FCEFF4] text-[#DE5D8F]">
                  {selectedContact.category || 'ทั่วไป'}
                </span>
                <p className="font-bold text-[#1A1C1C] m-0 mt-2">
                  {selectedContact.name} ({selectedContact.email})
                  {selectedContact.studentId
                    ? ` · รหัสนิสิต ${selectedContact.studentId}`
                    : ''}
                </p>
                <p className="text-[#404041] mt-2 whitespace-pre-line bg-[#FAFAFB] p-3.5 rounded-[10px] border border-[#EFEFF1]">
                  {selectedContact.message}
                </p>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">สถานะการดำเนินการ</span>
                <select
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value)}
                  className="h-10 px-3 rounded-[10px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                >
                  <option value="pending">รอดำเนินการ (pending)</option>
                  <option value="in_progress">กำลังตรวจสอบ (in_progress)</option>
                  <option value="resolved">แก้ไขแล้ว (resolved)</option>
                  <option value="closed">ปิดเรื่อง (closed)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">ข้อความตอบกลับ / บันทึกแอดมิน</span>
                <textarea
                  rows={3}
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder="ระบุคำตอบหรือผลการตรวจสอบ..."
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#EFEFF1]">
              <button
                type="button"
                onClick={() => setSelectedContact(null)}
                className="px-5 py-2 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[#404041] font-bold text-[14px] cursor-pointer"
              >
                ปิด
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] disabled:opacity-50 text-white font-bold text-[14px] border-none cursor-pointer"
              >
                {saving ? 'กำลังบันทึก...' : 'บันทึกสถานะและคำตอบ'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create / Edit FAQ Modal */}
      {faqModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setFaqModalOpen(false)}
        >
          <form
            onSubmit={handleSaveFaq}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[560px] bg-white rounded-[18px] shadow-2xl border border-[#EBEBED] overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFF1]">
              <h2 className="text-[19px] font-bold text-[#1A1C1C] m-0">
                {editingFaqId
                  ? 'แก้ไขคำถามที่พบบ่อย (FAQ)'
                  : 'เพิ่มคำถามที่พบบ่อย (FAQ)'}
              </h2>
              <button
                type="button"
                onClick={() => setFaqModalOpen(false)}
                className="p-1.5 rounded-full text-[#545455] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4 text-[14px]">
              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">คำถาม *</span>
                <input
                  required
                  value={faqQuestion}
                  onChange={(e) => setFaqQuestion(e.target.value)}
                  placeholder="เช่น จะตรวจสอบหน่วยกิตสะสมได้อย่างไร?"
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">คำตอบ *</span>
                <textarea
                  required
                  rows={4}
                  value={faqAnswer}
                  onChange={(e) => setFaqAnswer(e.target.value)}
                  placeholder="อธิบายขั้นตอนหรือคำตอบอย่างชัดเจน..."
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">หมวดหมู่</span>
                  <select
                    value={faqCategory}
                    onChange={(e) => setFaqCategory(e.target.value)}
                    className="h-10 px-3 rounded-[10px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                  >
                    <option value="general">ทั่วไป (general)</option>
                    <option value="registration">การลงทะเบียน (registration)</option>
                    <option value="tracker">ติดตามหน่วยกิต (tracker)</option>
                    <option value="website">การใช้งานเว็บไซต์ (website)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ลำดับการแสดงผล</span>
                  <input
                    type="number"
                    min={1}
                    value={faqOrder}
                    onChange={(e) => setFaqOrder(Number(e.target.value) || 1)}
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#EFEFF1]">
              <button
                type="button"
                onClick={() => setFaqModalOpen(false)}
                className="px-5 py-2 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[#404041] font-bold text-[14px] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] disabled:opacity-50 text-white font-bold text-[14px] border-none cursor-pointer"
              >
                {saving
                  ? 'กำลังบันทึก...'
                  : editingFaqId
                    ? 'บันทึกการแก้ไข'
                    : 'เพิ่ม FAQ'}
              </button>
            </div>
          </form>
        </div>
      )}
    </GozAdminLayout>
  );
}

export default AdminAboutReportsPage;
