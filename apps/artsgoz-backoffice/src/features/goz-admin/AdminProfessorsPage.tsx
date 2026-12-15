import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Plus,
  Upload,
  Download,
  Pencil,
  Trash2,
  X,
  Check,
  AlertCircle,
  ChevronDown,
} from 'lucide-react';
import { GozAdminLayout } from './GozAdminLayout';
import {
  gozAdminApi,
  type AdminDepartmentItem,
  type AdminProfessorItem,
} from './services/gozAdminApi';

interface ProfessorForm {
  name: string;
  abbreviation: string;
  email: string;
  department_id: string;
  department_name: string;
  status: string;
  location: string;
  qualificationsText: string;
  coursesText: string;
  achievementsText: string;
}

const EMPTY_FORM: ProfessorForm = {
  name: '',
  abbreviation: '',
  email: '',
  department_id: '',
  department_name: '',
  status: 'ปฏิบัติงาน',
  location: '',
  qualificationsText: '',
  coursesText: '',
  achievementsText: '',
};

function splitLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Parse CSV/TSV text (from Excel "Save as CSV") into PR #88 ProfessorItem payloads */
function parseProfessorCsv(text: string): Partial<AdminProfessorItem>[] {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const delimiter = lines[0].includes('\t') ? '\t' : ',';
  const rows: Partial<AdminProfessorItem>[] = [];

  lines.forEach((line, idx) => {
    const cols = line
      .split(delimiter)
      .map((c) => c.trim().replace(/^"(.*)"$/, '$1'));

    if (
      idx === 0 &&
      (cols[0].toLowerCase().includes('abbr') ||
        cols[0].includes('ตัวย่อ') ||
        cols[1]?.includes('ชื่อ'))
    ) {
      return;
    }

    const [
      abbreviation = '',
      name = '',
      department_name = '',
      email = '',
      location = '',
    ] = cols;
    if (!name) return;
    rows.push({
      abbreviation,
      name,
      department_name,
      email,
      location,
      status: 'ปฏิบัติงาน',
    });
  });

  return rows;
}

export function AdminProfessorsPage({
  embedded = false,
}: { embedded?: boolean } = {}) {
  const [professors, setProfessors] = useState<AdminProfessorItem[]>([]);
  const [departments, setDepartments] = useState<AdminDepartmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProfessorForm>(EMPTY_FORM);

  const [importPreview, setImportPreview] = useState<
    Partial<AdminProfessorItem>[] | null
  >(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      gozAdminApi.listProfessors(100),
      gozAdminApi.listDepartments(),
    ])
      .then(([profRes, deptRes]) => {
        if (!active) return;
        if (profRes.status === 'fulfilled') {
          setProfessors(
            Array.isArray(profRes.value?.data) ? profRes.value.data : [],
          );
          setApiNotice(null);
        } else {
          setApiNotice(
            profRes.reason instanceof Error
              ? profRes.reason.message
              : 'ไม่สามารถโหลดข้อมูลจาก GET /admin/professors ได้',
          );
        }
        if (deptRes.status === 'fulfilled') {
          setDepartments(
            Array.isArray(deptRes.value?.data) ? deptRes.value.data : [],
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

  const departmentNames = useMemo(() => {
    const set = new Set<string>();
    departments.forEach((d) => d.name && set.add(d.name));
    professors.forEach((p) => p.department_name && set.add(p.department_name));
    return Array.from(set).sort();
  }, [departments, professors]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return professors.filter((p) => {
      const dept = p.department_name || p.department_code || '';
      const matchQ =
        !q ||
        (p.abbreviation || '').toLowerCase().includes(q) ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.email || '').toLowerCase().includes(q) ||
        dept.toLowerCase().includes(q);
      const matchDept = deptFilter === 'all' || dept === deptFilter;
      return matchQ && matchDept;
    });
  }, [professors, search, deptFilter]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('กรุณากรอกชื่อ-นามสกุลอาจารย์');
      return;
    }

    const matchedDept = departments.find(
      (d) =>
        d.id === form.department_id || d.name === form.department_name.trim(),
    );

    const payload: Partial<AdminProfessorItem> = {
      name: form.name.trim(),
      abbreviation: form.abbreviation.trim(),
      email: form.email.trim(),
      department_id: matchedDept?.id || form.department_id || undefined,
      department_code: matchedDept?.code || '',
      department_name: matchedDept?.name || form.department_name.trim(),
      status: form.status.trim() || 'ปฏิบัติงาน',
      location: form.location.trim(),
      qualifications: splitLines(form.qualificationsText),
      courses: splitLines(form.coursesText),
      achievements: splitLines(form.achievementsText),
      is_active: true,
    };

    setSaving(true);
    try {
      if (editingId) {
        const res = await gozAdminApi.updateProfessor(editingId, payload);
        const updated = res?.data ?? ({
          ...payload,
          id: editingId,
        } as AdminProfessorItem);
        setProfessors((prev) =>
          prev.map((x) => (x.id === editingId ? updated : x)),
        );
        showToast('บันทึกข้อมูลอาจารย์เรียบร้อย');
      } else {
        const res = await gozAdminApi.createProfessor(payload);
        const created = res?.data ?? ({
          ...payload,
          id: `prof-${Date.now()}`,
        } as AdminProfessorItem);
        setProfessors((prev) => [created, ...prev]);
        showToast('เพิ่มรายชื่ออาจารย์เรียบร้อย');
      }
      setModalOpen(false);
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'บันทึกไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (prof: AdminProfessorItem) => {
    if (!window.confirm(`ต้องการลบข้อมูล "${prof.name}" ใช่หรือไม่?`)) return;
    setSaving(true);
    try {
      await gozAdminApi.deleteProfessor(prof.id);
      setProfessors((prev) => prev.filter((x) => x.id !== prof.id));
      showToast('ลบรายชื่ออาจารย์เรียบร้อย');
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'ลบไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseProfessorCsv(text);
    if (parsed.length === 0) {
      showToast(
        'ไม่พบข้อมูลในไฟล์ (รองรับ CSV/TSV คอลัมน์: ตัวย่อ, ชื่อ-นามสกุล, ภาควิชา, อีเมล, ห้องพัก)',
      );
    } else {
      setImportPreview(parsed);
    }
    e.target.value = '';
  };

  const handleConfirmImport = async () => {
    if (!importPreview || importPreview.length === 0) return;
    setSaving(true);
    try {
      const resolveDeptId = (deptName?: string): string | undefined => {
        const needle = (deptName || '').trim().toLowerCase();
        if (!needle) return departments[0]?.id;
        const exact = departments.find(
          (d) =>
            d.name.toLowerCase() === needle || d.code.toLowerCase() === needle,
        );
        if (exact) return exact.id;
        const partial = departments.find((d) =>
          d.name.toLowerCase().includes(needle),
        );
        return partial?.id ?? departments[0]?.id;
      };

      await Promise.all(
        importPreview.map((row) =>
          gozAdminApi.createProfessor({
            ...row,
            department_id: row.department_id || resolveDeptId(row.department_name),
          }),
        ),
      );
      showToast(`นำเข้าข้อมูลอาจารย์สำเร็จ (${importPreview.length} รายชื่อ)`);
      setImportPreview(null);
      const list = await gozAdminApi.listProfessors(100);
      setProfessors(Array.isArray(list?.data) ? list.data : []);
    } catch (err) {
      setApiNotice(
        err instanceof Error
          ? err.message
          : 'นำเข้าข้อมูลไม่สำเร็จ — ตรวจสอบ POST /admin/professors',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['ตัวย่อ', 'ชื่อ-นามสกุล', 'ภาควิชา', 'อีเมล', 'สถานะ', 'ห้องพัก'],
      ...filtered.map((p) => [
        `"${p.abbreviation || ''}"`,
        `"${p.name || ''}"`,
        `"${p.department_name || ''}"`,
        `"${p.email || ''}"`,
        `"${p.status || ''}"`,
        `"${p.location || ''}"`,
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `goz-professors-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const content = (
    <>
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-[#1A1C1C] text-white px-5 py-3 rounded-[12px] shadow-xl flex items-center gap-2 text-[15px]">
          <Check size={17} color="#64A93C" strokeWidth={3} />
          <span>{toast}</span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.tsv,.txt"
        onChange={handleFileSelect}
        className="hidden"
      />

      <div className="w-full max-w-[1120px] mx-auto flex flex-col gap-5 pb-10">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[#1A1C1C] font-bold text-[32px] leading-tight m-0">
              จัดการข้อมูลอาจารย์
            </h1>
            <p className="text-[#6D6D6D] text-[14px] m-0 mt-1">
              เชื่อมตรงกับ <code className="font-mono text-[13px]">GET /professors</code> และ{' '}
              <code className="font-mono text-[13px]">POST /admin/professors</code> (ตรงกับ schema PR #88)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[#1A1C1C] font-bold text-[14px] cursor-pointer"
            >
              <Upload size={16} />
              <span>Import CSV / Excel</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[#1A1C1C] font-bold text-[14px] cursor-pointer"
            >
              <Download size={16} />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
                setModalOpen(true);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white font-bold text-[14px] border-none cursor-pointer shadow-xs"
            >
              <Plus size={17} strokeWidth={2.4} />
              <span>เพิ่มอาจารย์</span>
            </button>
          </div>
        </div>

        {/* Search & Department Filter */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่ออาจารย์, ตัวย่อ, อีเมล หรือภาควิชา..."
              className="w-full h-11 pl-5 pr-11 rounded-full border border-[#8B8B8C] bg-white text-[#1A1C1C] placeholder:text-[#8B8B8C] text-[15px] outline-none focus:border-[#DE5D8F]"
            />
            <Search
              size={18}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1A1C1C] pointer-events-none"
            />
          </div>

          <div className="relative">
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="กรองตามภาควิชา"
              className="appearance-none bg-white border border-[#D4D4D8] rounded-[10px] px-4 py-2.5 pr-9 text-[14px] text-[#1A1C1C] font-medium cursor-pointer outline-none focus:border-[#DE5D8F]"
            >
              <option value="all">ทุกภาควิชา</option>
              {departmentNames.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545455] pointer-events-none"
            />
          </div>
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

        {/* Table */}
        <div className="bg-white rounded-[14px] border border-[#C4C4C8] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-[#8B8B8C] text-[#1A1C1C] text-[15px] font-bold">
                  <th className="py-3.5 px-5 w-24">ตัวย่อ</th>
                  <th className="py-3.5 px-4">ชื่อ-นามสกุล / อีเมล</th>
                  <th className="py-3.5 px-4">ภาควิชา</th>
                  <th className="py-3.5 px-4">สถานะ / ห้องพัก</th>
                  <th className="py-3.5 px-5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4D4D8]">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-14 text-center text-[#8B8B8C]">
                      กำลังโหลดข้อมูลอาจารย์...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-14 text-center text-[#8B8B8C]">
                      ยังไม่มีข้อมูลอาจารย์ในระบบ — กด &quot;เพิ่มอาจารย์&quot; หรือ &quot;Import CSV / Excel&quot;
                    </td>
                  </tr>
                ) : (
                  filtered.map((prof) => (
                    <tr
                      key={prof.id}
                      className="hover:bg-[#F5F5F6] transition-colors text-[14px]"
                    >
                      <td className="py-3 px-5 font-mono font-bold text-[#DE5D8F]">
                        {prof.abbreviation || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-[#1A1C1C] m-0">
                          {prof.name}
                        </p>
                        {prof.email && (
                          <p className="text-[12px] text-[#6D6D6D] m-0">
                            {prof.email}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#404041]">
                        {prof.department_name || prof.department_code || '—'}
                      </td>
                      <td className="py-3 px-4 text-[#545455]">
                        <span>{prof.status || '—'}</span>
                        {prof.location && (
                          <span className="block text-[12px] text-[#8B8B8C]">
                            {prof.location}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(prof.id);
                              setForm({
                                name: prof.name || '',
                                abbreviation: prof.abbreviation || '',
                                email: prof.email || '',
                                department_id: prof.department_id || '',
                                department_name: prof.department_name || '',
                                status: prof.status || 'ปฏิบัติงาน',
                                location: prof.location || '',
                                qualificationsText: (
                                  prof.qualifications ?? []
                                ).join('\n'),
                                coursesText: (prof.courses ?? []).join('\n'),
                                achievementsText: (
                                  prof.achievements ?? []
                                ).join('\n'),
                              });
                              setModalOpen(true);
                            }}
                            className="p-2 rounded-lg text-[#545455] hover:bg-[#EAEAEB] bg-transparent border-none cursor-pointer"
                            title="แก้ไข"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void handleDelete(prof)}
                            className="p-2 rounded-lg text-[#C81E3A] hover:bg-[#EAEAEB] bg-transparent border-none cursor-pointer"
                            title="ลบ"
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

      {/* Add / Edit Professor Modal (Full PR #88 ProfessorItem schema) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[660px] max-h-[90vh] bg-white rounded-[18px] shadow-2xl border border-[#EBEBED] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFF1]">
              <h2 className="text-[20px] font-bold text-[#1A1C1C] m-0">
                {editingId ? 'แก้ไขข้อมูลอาจารย์' : 'เพิ่มข้อมูลอาจารย์ใหม่'}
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1.5 sm:col-span-2">
                  <span className="font-bold text-[#1A1C1C]">ชื่อ-นามสกุล *</span>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="เช่น ผศ. ดร. ..."
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ตัวย่ออาจารย์</span>
                  <input
                    value={form.abbreviation}
                    onChange={(e) =>
                      setForm({ ...form, abbreviation: e.target.value })
                    }
                    placeholder="เช่น กนก"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ภาควิชา / สังกัด</span>
                  {departments.length > 0 ? (
                    <select
                      value={form.department_id}
                      onChange={(e) => {
                        const dept = departments.find(
                          (d) => d.id === e.target.value,
                        );
                        setForm({
                          ...form,
                          department_id: e.target.value,
                          department_name: dept?.name || '',
                        });
                      }}
                      className="h-10 px-3 rounded-[10px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                    >
                      <option value="">เลือกภาควิชา</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={form.department_name}
                      onChange={(e) =>
                        setForm({ ...form, department_name: e.target.value })
                      }
                      placeholder="เช่น ภาควิชาภาษาไทย"
                      className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                    />
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">อีเมล</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@chula.ac.th"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">สถานะ</span>
                  <input
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    placeholder="เช่น ปฏิบัติงาน, ลาศึกษาต่อ"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ห้องพักอาจารย์</span>
                  <input
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="เช่น อาคารบรมราชกุมารี ชั้น 9"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">
                  คุณวุฒิการศึกษา (1 รายการต่อ 1 บรรทัด)
                </span>
                <textarea
                  rows={2}
                  value={form.qualificationsText}
                  onChange={(e) =>
                    setForm({ ...form, qualificationsText: e.target.value })
                  }
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">
                  รายวิชาที่สอน (1 รายวิชาต่อ 1 บรรทัด)
                </span>
                <textarea
                  rows={2}
                  value={form.coursesText}
                  onChange={(e) =>
                    setForm({ ...form, coursesText: e.target.value })
                  }
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">
                  ผลงานทางวิชาการ (1 รายการต่อ 1 บรรทัด)
                </span>
                <textarea
                  rows={2}
                  value={form.achievementsText}
                  onChange={(e) =>
                    setForm({ ...form, achievementsText: e.target.value })
                  }
                  className="p-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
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
                {saving ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CSV Import Preview Modal */}
      {importPreview && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setImportPreview(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[700px] max-h-[85vh] bg-white rounded-[18px] shadow-2xl border border-[#EBEBED] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFF1]">
              <h2 className="text-[19px] font-bold text-[#1A1C1C] m-0">
                ตรวจสอบข้อมูลก่อน Import ({importPreview.length} รายชื่อ)
              </h2>
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="p-1.5 rounded-full text-[#545455] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-[#D4D4D8] text-[#1A1C1C]">
                    <th className="py-2 px-3">ตัวย่อ</th>
                    <th className="py-2 px-3">ชื่อ-นามสกุล</th>
                    <th className="py-2 px-3">ภาควิชา</th>
                    <th className="py-2 px-3">อีเมล</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEFF1]">
                  {importPreview.slice(0, 50).map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-mono">{row.abbreviation}</td>
                      <td className="py-2 px-3 font-bold">{row.name}</td>
                      <td className="py-2 px-3">{row.department_name}</td>
                      <td className="py-2 px-3">{row.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#EFEFF1]">
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="px-5 py-2 rounded-full border border-[#D4D4D8] bg-white hover:bg-[#F5F5F6] text-[#404041] font-bold text-[14px] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleConfirmImport()}
                className="px-6 py-2 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] disabled:opacity-50 text-white font-bold text-[14px] border-none cursor-pointer"
              >
                {saving
                  ? 'กำลังนำเข้า...'
                  : `ยืนยัน Import (${importPreview.length} รายชื่อ)`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  if (embedded) return content;
  return <GozAdminLayout showTopSearch={false}>{content}</GozAdminLayout>;
}

export default AdminProfessorsPage;
