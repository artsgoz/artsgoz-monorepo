import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { GozAdminLayout } from './GozAdminLayout';
import {
  gozAdminApi,
  type AdminDocumentItem,
  type AdminMajorItem,
} from './services/gozAdminApi';

type DocForm = Omit<AdminDocumentItem, 'id' | 'updatedAt'>;
type MajorForm = Omit<AdminMajorItem, 'id'>;

const EMPTY_DOC: DocForm = {
  titleTh: '',
  titleEn: '',
  departmentTh: '',
  revisionTh: 'หลักสูตรปรับปรุง พ.ศ. 2566',
  totalCredits: '129 หน่วยกิต',
  category: 'curriculum',
  downloadUrl: '',
};

const EMPTY_MAJOR: MajorForm = {
  nameTh: '',
  nameEn: '',
  departmentTh: '',
  revisionTh: 'หลักสูตรปรับปรุง พ.ศ. 2566',
  totalCredits: '129',
  majorCredits: 48,
  minorCredits: 18,
  tuitionPerSemester: '21,000 บาท / ภาคการศึกษา',
  summaryTh: '',
  pdfUrl: '',
  websiteUrl: '',
};

export function AdminFormsCurriculumPage({
  embedded = false,
}: {
  embedded?: boolean;
} = {}) {
  const [searchParams] = useSearchParams();
  const activeTab: 'documents' | 'curriculum' =
    searchParams.get('tab') === 'curriculum' ? 'curriculum' : 'documents';
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [documents, setDocuments] = useState<AdminDocumentItem[]>([]);
  const [majors, setMajors] = useState<AdminMajorItem[]>([]);

  const [docModalOpen, setDocModalOpen] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docForm, setDocForm] = useState<DocForm>(EMPTY_DOC);

  const [majorModalOpen, setMajorModalOpen] = useState(false);
  const [editingMajorId, setEditingMajorId] = useState<string | null>(null);
  const [majorForm, setMajorForm] = useState<MajorForm>(EMPTY_MAJOR);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setApiNotice(null);

    Promise.allSettled([
      gozAdminApi.listDocuments(),
      gozAdminApi.listMajors(),
    ])
      .then(([docsRes, majorsRes]) => {
        if (!active) return;
        const errors: string[] = [];
        if (docsRes.status === 'fulfilled') {
          setDocuments(Array.isArray(docsRes.value?.data) ? docsRes.value.data : []);
        } else {
          errors.push(
            docsRes.reason instanceof Error
              ? docsRes.reason.message
              : '/admin/documents',
          );
        }

        if (majorsRes.status === 'fulfilled') {
          setMajors(Array.isArray(majorsRes.value?.data) ? majorsRes.value.data : []);
        } else {
          errors.push(
            majorsRes.reason instanceof Error
              ? majorsRes.reason.message
              : '/admin/curriculum',
          );
        }

        if (errors.length > 0) setApiNotice(errors[0]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter(
      (d) =>
        !q ||
        d.titleTh.toLowerCase().includes(q) ||
        d.departmentTh.toLowerCase().includes(q),
    );
  }, [documents, search]);

  const filteredMajors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return majors.filter(
      (m) =>
        !q ||
        m.nameTh.toLowerCase().includes(q) ||
        m.nameEn.toLowerCase().includes(q) ||
        m.departmentTh.toLowerCase().includes(q),
    );
  }, [majors, search]);

  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.titleTh.trim() || !docForm.downloadUrl.trim()) {
      showToast('กรุณากรอกชื่อเอกสารและลิงก์ PDF');
      return;
    }
    setSaving(true);
    try {
      if (editingDocId) {
        const res = await gozAdminApi.updateDocument(editingDocId, docForm);
        const updated = res?.data ?? {
          ...docForm,
          id: editingDocId,
          updatedAt: new Date().toISOString(),
        };
        setDocuments((prev) =>
          prev.map((d) => (d.id === editingDocId ? updated : d)),
        );
        showToast('บันทึกการแก้ไขเอกสารเรียบร้อย');
      } else {
        const res = await gozAdminApi.createDocument(docForm);
        const created = res?.data ?? {
          ...docForm,
          id: `doc-${Date.now()}`,
          updatedAt: new Date().toISOString(),
        };
        setDocuments((prev) => [created, ...prev]);
        showToast('เพิ่มเอกสารใหม่เรียบร้อย');
      }
      setDocModalOpen(false);
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'บันทึกเอกสารไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDoc = async (doc: AdminDocumentItem) => {
    if (!window.confirm(`ต้องการลบเอกสาร "${doc.titleTh}" ใช่หรือไม่?`)) return;
    setSaving(true);
    try {
      await gozAdminApi.deleteDocument(doc.id);
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      showToast('ลบเอกสารเรียบร้อย');
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'ลบเอกสารไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMajor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!majorForm.nameTh.trim()) {
      showToast('กรุณากรอกชื่อสาขาวิชา');
      return;
    }
    setSaving(true);
    try {
      if (editingMajorId) {
        const res = await gozAdminApi.saveMajor(editingMajorId, majorForm);
        const updated = res?.data ?? { ...majorForm, id: editingMajorId };
        setMajors((prev) =>
          prev.map((m) => (m.id === editingMajorId ? updated : m)),
        );
        showToast('บันทึกข้อมูลสาขาวิชาเรียบร้อย');
      } else {
        const res = await gozAdminApi.createMajor(majorForm);
        const created = res?.data ?? { ...majorForm, id: `major-${Date.now()}` };
        setMajors((prev) => [created, ...prev]);
        showToast('เพิ่มสาขาวิชาใหม่เรียบร้อย');
      }
      setMajorModalOpen(false);
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'บันทึกหลักสูตรไม่สำเร็จ');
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
              {activeTab === 'documents'
                ? 'จัดการเอกสารและแบบฟอร์ม'
                : 'จัดการหลักสูตรและสาขาวิชา'}
            </h1>
            <p className="text-[#6D6D6D] text-[14px] m-0 mt-1">
              {activeTab === 'documents' ? (
                <>
                  อัปเดตลิงก์ PDF เอกสารหลักสูตรและแบบฟอร์มคำร้องสำหรับหน้า{' '}
                  <code className="font-mono text-[13px]">/forms</code>
                </>
              ) : (
                <>
                  จัดการข้อมูลสาขาวิชา หน่วยกิต และค่าเล่าเรียนสำหรับหน้า{' '}
                  <code className="font-mono text-[13px]">/curriculum</code>
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeTab === 'documents') {
                setEditingDocId(null);
                setDocForm(EMPTY_DOC);
                setDocModalOpen(true);
              } else {
                setEditingMajorId(null);
                setMajorForm(EMPTY_MAJOR);
                setMajorModalOpen(true);
              }
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white font-bold text-[14px] border-none cursor-pointer shadow-xs"
          >
            <Plus size={17} strokeWidth={2.4} />
            <span>
              {activeTab === 'documents' ? 'เพิ่มเอกสาร / PDF' : 'เพิ่มสาขาวิชา'}
            </span>
          </button>
        </div>

        <hr className="border-0 border-t border-[#E5E5E7] my-1" />

        {/* Search */}
        <div className="relative w-full">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              activeTab === 'documents'
                ? 'ค้นหาชื่อเอกสารหรือภาควิชา...'
                : 'ค้นหาชื่อสาขาวิชาหรือภาควิชา...'
            }
            className="w-full h-11 pl-5 pr-11 rounded-full border border-[#8B8B8C] bg-white text-[#1A1C1C] placeholder:text-[#8B8B8C] text-[15px] outline-none focus:border-[#DE5D8F]"
          />
          <Search
            size={18}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1A1C1C] pointer-events-none"
          />
        </div>

        {apiNotice && (
          <div
            role="status"
            className="flex items-center gap-3 px-4 py-3 rounded-[12px] bg-[#F7F7F8] border border-[#E5E5E7] text-[#545455] text-[14px]"
          >
            <AlertCircle size={18} className="text-[#DE5D8F] shrink-0" />
            <span>
              รอเชื่อมต่อ Backend API <code className="font-mono">/admin/documents</code> และ{' '}
              <code className="font-mono">/admin/curriculum</code> ({apiNotice})
            </span>
          </div>
        )}

        {/* Tab 1: Documents Table */}
        {activeTab === 'documents' ? (
          <div className="bg-white rounded-[14px] border border-[#C4C4C8] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-[#8B8B8C] text-[#1A1C1C] text-[15px] font-bold">
                    <th className="py-3.5 px-5">ชื่อเอกสาร</th>
                    <th className="py-3.5 px-4">ภาควิชา / หมวด</th>
                    <th className="py-3.5 px-4">ปีหลักสูตร</th>
                    <th className="py-3.5 px-4">ลิงก์ PDF</th>
                    <th className="py-3.5 px-5 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D4D4D8]">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-14 text-center text-[#8B8B8C]">
                        กำลังโหลดรายการเอกสาร...
                      </td>
                    </tr>
                  ) : filteredDocs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-14 text-center text-[#8B8B8C]">
                        ยังไม่มีเอกสารในระบบ — กดปุ่ม &quot;เพิ่มเอกสาร / PDF&quot;
                      </td>
                    </tr>
                  ) : (
                    filteredDocs.map((doc) => (
                      <tr key={doc.id} className="hover:bg-[#F5F5F6] text-[14px]">
                        <td className="py-3 px-5">
                          <p className="font-bold text-[#1A1C1C] m-0">{doc.titleTh}</p>
                          {doc.titleEn && (
                            <p className="text-[12px] text-[#6D6D6D] m-0">{doc.titleEn}</p>
                          )}
                        </td>
                        <td className="py-3 px-4 text-[#404041]">{doc.departmentTh}</td>
                        <td className="py-3 px-4 text-[#545455]">{doc.revisionTh}</td>
                        <td className="py-3 px-4">
                          <a
                            href={doc.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#DE5D8F] font-bold hover:underline"
                          >
                            <ExternalLink size={14} />
                            <span>เปิด PDF</span>
                          </a>
                        </td>
                        <td className="py-3 px-5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingDocId(doc.id);
                                const { id: _id, updatedAt: _u, ...rest } = doc;
                                setDocForm(rest);
                                setDocModalOpen(true);
                              }}
                              className="p-2 rounded-lg text-[#545455] hover:bg-[#EAEAEB] bg-transparent border-none cursor-pointer"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void handleDeleteDoc(doc)}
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
        ) : (
          /* Tab 2: Curriculum Majors Table */
          <div className="bg-white rounded-[14px] border border-[#C4C4C8] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="border-b border-[#8B8B8C] text-[#1A1C1C] text-[15px] font-bold">
                    <th className="py-3.5 px-5">สาขาวิชา</th>
                    <th className="py-3.5 px-4">ภาควิชา</th>
                    <th className="py-3.5 px-4">หน่วยกิต (รวม / เอก / โท)</th>
                    <th className="py-3.5 px-4">ค่าเล่าเรียน</th>
                    <th className="py-3.5 px-5 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D4D4D8]">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-14 text-center text-[#8B8B8C]">
                        กำลังโหลดข้อมูลหลักสูตร...
                      </td>
                    </tr>
                  ) : filteredMajors.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-14 text-center text-[#8B8B8C]">
                        ยังไม่มีข้อมูลสาขาวิชาในระบบ — กดปุ่ม &quot;เพิ่มสาขาวิชา&quot;
                      </td>
                    </tr>
                  ) : (
                    filteredMajors.map((major) => (
                      <tr key={major.id} className="hover:bg-[#F5F5F6] text-[14px]">
                        <td className="py-3 px-5">
                          <p className="font-bold text-[#1A1C1C] m-0">{major.nameTh}</p>
                          <p className="text-[12px] text-[#6D6D6D] m-0">{major.nameEn}</p>
                        </td>
                        <td className="py-3 px-4 text-[#404041]">{major.departmentTh}</td>
                        <td className="py-3 px-4 text-[#545455]">
                          {major.totalCredits} ({major.majorCredits} / {major.minorCredits})
                        </td>
                        <td className="py-3 px-4 text-[#545455]">
                          {major.tuitionPerSemester}
                        </td>
                        <td className="py-3 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMajorId(major.id);
                              const { id: _id, ...rest } = major;
                              setMajorForm(rest);
                              setMajorModalOpen(true);
                            }}
                            className="p-2 rounded-lg text-[#545455] hover:bg-[#EAEAEB] bg-transparent border-none cursor-pointer"
                          >
                            <Pencil size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Document Modal */}
      {docModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setDocModalOpen(false)}
        >
          <form
            onSubmit={handleSaveDoc}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[560px] bg-white rounded-[18px] shadow-2xl border border-[#EBEBED] overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFF1]">
              <h2 className="text-[20px] font-bold text-[#1A1C1C] m-0">
                {editingDocId ? 'แก้ไขเอกสาร / PDF' : 'เพิ่มเอกสาร / PDF ใหม่'}
              </h2>
              <button
                type="button"
                onClick={() => setDocModalOpen(false)}
                className="p-1.5 rounded-full text-[#545455] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4 text-[14px]">
              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">ชื่อเอกสาร (ไทย) *</span>
                <input
                  required
                  value={docForm.titleTh}
                  onChange={(e) => setDocForm({ ...docForm, titleTh: e.target.value })}
                  placeholder="เช่น หลักสูตรสาขาวิชาภาษาไทย พ.ศ. 2566"
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ภาควิชา / หน่วยงาน</span>
                  <input
                    value={docForm.departmentTh}
                    onChange={(e) =>
                      setDocForm({ ...docForm, departmentTh: e.target.value })
                    }
                    placeholder="เช่น ภาควิชาภาษาไทย"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">หมวดเอกสาร</span>
                  <select
                    value={docForm.category}
                    onChange={(e) =>
                      setDocForm({
                        ...docForm,
                        category: e.target.value as DocForm['category'],
                      })
                    }
                    className="h-10 px-3 rounded-[10px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                  >
                    <option value="curriculum">เอกสารหลักสูตร</option>
                    <option value="petition">คำร้องและแบบฟอร์มนิสิต</option>
                    <option value="general">เอกสารทั่วไป</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">URL ไฟล์ PDF *</span>
                <input
                  required
                  type="url"
                  value={docForm.downloadUrl}
                  onChange={(e) =>
                    setDocForm({ ...docForm, downloadUrl: e.target.value })
                  }
                  placeholder="https://www.arts.chula.ac.th/..."
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#EFEFF1]">
              <button
                type="button"
                onClick={() => setDocModalOpen(false)}
                className="px-5 py-2 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[#404041] font-bold text-[14px] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] disabled:opacity-50 text-white font-bold text-[14px] border-none cursor-pointer"
              >
                {saving ? 'กำลังบันทึก...' : 'บันทึกเอกสาร'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Major Modal */}
      {majorModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setMajorModalOpen(false)}
        >
          <form
            onSubmit={handleSaveMajor}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[620px] max-h-[90vh] bg-white rounded-[18px] shadow-2xl border border-[#EBEBED] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFF1]">
              <h2 className="text-[20px] font-bold text-[#1A1C1C] m-0">
                {editingMajorId ? 'แก้ไขข้อมูลสาขาวิชา' : 'เพิ่มสาขาวิชาใหม่'}
              </h2>
              <button
                type="button"
                onClick={() => setMajorModalOpen(false)}
                className="p-1.5 rounded-full text-[#545455] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex flex-col gap-4 text-[14px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ชื่อสาขาวิชา (ไทย) *</span>
                  <input
                    required
                    value={majorForm.nameTh}
                    onChange={(e) =>
                      setMajorForm({ ...majorForm, nameTh: e.target.value })
                    }
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ชื่อสาขาวิชา (English)</span>
                  <input
                    value={majorForm.nameEn}
                    onChange={(e) =>
                      setMajorForm({ ...majorForm, nameEn: e.target.value })
                    }
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">หน่วยกิตรวม</span>
                  <input
                    value={majorForm.totalCredits}
                    onChange={(e) =>
                      setMajorForm({ ...majorForm, totalCredits: e.target.value })
                    }
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">หน่วยกิตวิชาเอก</span>
                  <input
                    type="number"
                    value={majorForm.majorCredits}
                    onChange={(e) =>
                      setMajorForm({
                        ...majorForm,
                        majorCredits: Number(e.target.value) || 0,
                      })
                    }
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">หน่วยกิตวิชาโท</span>
                  <input
                    type="number"
                    value={majorForm.minorCredits}
                    onChange={(e) =>
                      setMajorForm({
                        ...majorForm,
                        minorCredits: Number(e.target.value) || 0,
                      })
                    }
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ค่าเล่าเรียนต่อภาคการศึกษา</span>
                  <input
                    value={majorForm.tuitionPerSemester}
                    onChange={(e) =>
                      setMajorForm({
                        ...majorForm,
                        tuitionPerSemester: e.target.value,
                      })
                    }
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">เว็บไซต์ภาควิชา</span>
                  <input
                    value={majorForm.websiteUrl}
                    onChange={(e) =>
                      setMajorForm({ ...majorForm, websiteUrl: e.target.value })
                    }
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">ลิงก์ PDF หลักสูตร</span>
                <input
                  value={majorForm.pdfUrl}
                  onChange={(e) =>
                    setMajorForm({ ...majorForm, pdfUrl: e.target.value })
                  }
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">คำอธิบายภาพรวมสาขาวิชา</span>
                <textarea
                  rows={3}
                  value={majorForm.summaryTh}
                  onChange={(e) =>
                    setMajorForm({ ...majorForm, summaryTh: e.target.value })
                  }
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#EFEFF1]">
              <button
                type="button"
                onClick={() => setMajorModalOpen(false)}
                className="px-5 py-2 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[#404041] font-bold text-[14px] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] disabled:opacity-50 text-white font-bold text-[14px] border-none cursor-pointer"
              >
                {saving ? 'กำลังบันทึก...' : 'บันทึกสาขาวิชา'}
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

export default AdminFormsCurriculumPage;
