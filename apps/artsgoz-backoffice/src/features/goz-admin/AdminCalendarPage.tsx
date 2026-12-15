import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  AlertCircle,
  RefreshCw,
  CalendarDays,
  Clock,
  MapPin,
} from 'lucide-react';
import { GozAdminLayout } from './GozAdminLayout';
import {
  gozAdminApi,
  type AdminCalendarEvent,
  type GoogleCalendarSyncConfig,
} from './services/gozAdminApi';

type EventForm = Omit<AdminCalendarEvent, 'id'>;

const EMPTY_EVENT: EventForm = {
  title: '',
  titleEn: '',
  date: new Date().toISOString().slice(0, 10),
  startTime: '09:00',
  endTime: '12:00',
  location: '',
  tag: 'activity',
  source: 'manual',
};

const TAG_LABELS: Record<AdminCalendarEvent['tag'], string> = {
  important: 'วันสำคัญ',
  academic: 'วิชาการ',
  activity: 'กิจกรรมนิสิต',
  meeting: 'ประชุม ก.อศ.',
};

export function AdminCalendarPage({ embedded = false }: { embedded?: boolean } = {}) {
  const [events, setEvents] = useState<AdminCalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('');

  const [googleSync, setGoogleSync] = useState<GoogleCalendarSyncConfig>({
    calendarId: '',
    enabled: false,
    lastSyncedAt: null,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventForm>(EMPTY_EVENT);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setApiNotice(null);

    gozAdminApi
      .listEvents()
      .then((res) => {
        if (!active) return;
        setEvents(Array.isArray(res?.data) ? res.data : []);
        if (res?.googleSync) setGoogleSync(res.googleSync);
      })
      .catch((err) => {
        if (!active) return;
        setApiNotice(
          err instanceof Error
            ? err.message
            : 'ยังไม่พบ Backend API สำหรับ /admin/events',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events
      .filter((ev) => {
        const matchQ =
          !q ||
          ev.title.toLowerCase().includes(q) ||
          ev.titleEn.toLowerCase().includes(q) ||
          ev.location.toLowerCase().includes(q);
        const matchMonth = !monthFilter || ev.date.startsWith(monthFilter);
        return matchQ && matchMonth;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events, search, monthFilter]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_EVENT);
    setModalOpen(true);
  };

  const openEditModal = (ev: AdminCalendarEvent) => {
    setEditingId(ev.id);
    const { id: _id, ...rest } = ev;
    setForm(rest);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.date) {
      showToast('กรุณากรอกชื่อกิจกรรมและวันที่');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        const res = await gozAdminApi.updateEvent(editingId, form);
        const updated = res?.data ?? { ...form, id: editingId };
        setEvents((prev) => prev.map((x) => (x.id === editingId ? updated : x)));
        showToast('บันทึกการแก้ไขกิจกรรมเรียบร้อย');
      } else {
        const res = await gozAdminApi.createEvent(form);
        const created = res?.data ?? { ...form, id: `ev-${Date.now()}` };
        setEvents((prev) => [...prev, created]);
        showToast('เพิ่มกิจกรรมลงปฏิทินเรียบร้อย');
      }
      setModalOpen(false);
    } catch (err) {
      setApiNotice(
        err instanceof Error ? err.message : 'บันทึกกิจกรรมไม่สำเร็จ',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ev: AdminCalendarEvent) => {
    if (!window.confirm(`ต้องการลบกิจกรรม "${ev.title}" ใช่หรือไม่?`)) return;
    setSaving(true);
    try {
      await gozAdminApi.deleteEvent(ev.id);
      setEvents((prev) => prev.filter((x) => x.id !== ev.id));
      showToast('ลบกิจกรรมเรียบร้อย');
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : 'ลบกิจกรรมไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const handleGoogleSync = async () => {
    if (!googleSync.calendarId.trim()) {
      showToast('กรุณากรอก Google Calendar ID ก่อนซิงก์');
      return;
    }
    setSyncing(true);
    try {
      const res = await gozAdminApi.syncGoogleCalendar({
        calendarId: googleSync.calendarId.trim(),
        enabled: googleSync.enabled,
      });
      if (res?.data) setGoogleSync(res.data);
      showToast('ซิงก์ปฏิทินกับ Google Calendar เรียบร้อย');
    } catch (err) {
      setApiNotice(
        err instanceof Error
          ? err.message
          : 'ยังไม่พบ endpoint POST /admin/events/sync-google',
      );
    } finally {
      setSyncing(false);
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
              จัดการปฏิทินกิจกรรมและกำหนดการ
            </h1>
            <p className="text-[#6D6D6D] text-[14px] m-0 mt-1">
              สร้าง แก้ไข ลบกิจกรรมสำหรับปฏิทิน iOS หน้าแรก และตั้งค่าซิงก์ Google Calendar ของ ก.อศ.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white font-bold text-[14px] border-none cursor-pointer transition-colors shadow-xs"
          >
            <Plus size={17} strokeWidth={2.4} />
            <span>เพิ่มกิจกรรมใหม่</span>
          </button>
        </div>

        {/* Google Calendar Sync Card */}
        <div className="rounded-[16px] border border-[#EBEBED] bg-[#FAFAFB] p-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <CalendarDays size={18} className="text-[#DE5D8F]" />
              <h2 className="text-[16px] font-bold text-[#1A1C1C] m-0">
                เชื่อมต่อ Google Calendar (Sync อัตโนมัติ)
              </h2>
            </div>
            <p className="text-[13px] text-[#6D6D6D] m-0">
              ระบุ Calendar ID ของ ก.อศ. เพื่อให้ปฏิทินหน้าแรกดึงกำหนดการล่าสุดอัตโนมัติ
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              <input
                type="text"
                value={googleSync.calendarId}
                onChange={(e) =>
                  setGoogleSync({ ...googleSync, calendarId: e.target.value })
                }
                placeholder="เช่น artsgoz.chula@group.calendar.google.com"
                className="flex-1 min-w-[260px] h-10 px-4 rounded-[10px] border border-[#D4D4D8] bg-white text-[14px] outline-none focus:border-[#DE5D8F]"
              />
              <label className="flex items-center gap-2 text-[14px] text-[#404041] cursor-pointer">
                <input
                  type="checkbox"
                  checked={googleSync.enabled}
                  onChange={(e) =>
                    setGoogleSync({ ...googleSync, enabled: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#DE5D8F]"
                />
                <span>เปิดซิงก์อัตโนมัติ</span>
              </label>
            </div>
          </div>

          <button
            type="button"
            disabled={syncing}
            onClick={() => void handleGoogleSync()}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#D4D4D8] hover:bg-[#F5F5F6] text-[#1A1C1C] font-bold text-[14px] cursor-pointer shrink-0"
          >
            <RefreshCw size={15} className={syncing ? 'animate-spin' : ''} />
            <span>{syncing ? 'กำลังซิงก์...' : 'ซิงก์เดี๋ยวนี้'}</span>
          </button>
        </div>

        {/* Search & Month Filter */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อกิจกรรมหรือสถานที่..."
              className="w-full h-11 pl-5 pr-11 rounded-full border border-[#8B8B8C] bg-white text-[#1A1C1C] placeholder:text-[#8B8B8C] text-[15px] outline-none focus:border-[#DE5D8F]"
            />
            <Search
              size={18}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1A1C1C] pointer-events-none"
            />
          </div>

          <input
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            aria-label="กรองตามเดือน"
            className="h-11 px-4 rounded-full border border-[#D4D4D8] bg-white text-[14px] text-[#1A1C1C] outline-none focus:border-[#DE5D8F]"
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
              รอเชื่อมต่อ Backend API <code className="font-mono">/admin/events</code> ({apiNotice})
            </span>
          </div>
        )}

        {/* Events List */}
        {loading ? (
          <div className="py-14 text-center text-[#8B8B8C]">กำลังโหลดกิจกรรม...</div>
        ) : filteredEvents.length === 0 ? (
          <div className="py-14 rounded-[16px] border border-[#EBEBED] bg-[#FAFAFB] text-center text-[#8B8B8C]">
            ยังไม่มีกิจกรรมในปฏิทิน — กด &quot;เพิ่มกิจกรรมใหม่&quot; หรือเชื่อม Google Calendar ด้านบน
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[14px] border border-[#EBEBED] border-l-[5px] border-l-[#DE5D8F] bg-white hover:bg-[#FAFAFB] p-4 transition-colors shadow-[0_2px_10px_rgba(0,0,0,0.04)]"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-[82px] shrink-0 rounded-[10px] bg-[#FCEFF4] px-2.5 py-2 text-center">
                    <span className="block text-[12px] font-bold text-[#9E4266]">
                      {ev.date.slice(0, 7)}
                    </span>
                    <span className="block text-[22px] font-bold text-[#DE5D8F] leading-tight">
                      {ev.date.slice(8, 10)}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FCEFF4] text-[#DE5D8F]">
                        {TAG_LABELS[ev.tag]}
                      </span>
                      {ev.source === 'google_calendar' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EFF6FF] text-[#2563EB]">
                          Google Calendar
                        </span>
                      )}
                    </div>
                    <h3 className="text-[17px] font-bold text-[#1A1C1C] m-0 mt-1">
                      {ev.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-[13px] text-[#6D6D6D] mt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={13} />
                        {ev.startTime} – {ev.endTime} น.
                      </span>
                      {ev.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} />
                          {ev.location}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => openEditModal(ev)}
                    className="p-2 rounded-lg text-[#545455] hover:bg-[#EAEAEB] bg-transparent border-none cursor-pointer"
                    title="แก้ไข"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleDelete(ev)}
                    className="p-2 rounded-lg text-[#C81E3A] hover:bg-[#EAEAEB] bg-transparent border-none cursor-pointer"
                    title="ลบ"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Event Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[560px] bg-white rounded-[18px] shadow-2xl border border-[#EBEBED] overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFF1]">
              <h2 className="text-[20px] font-bold text-[#1A1C1C] m-0">
                {editingId ? 'แก้ไขกิจกรรมในปฏิทิน' : 'เพิ่มกิจกรรมในปฏิทิน'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full text-[#545455] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4 text-[14px]">
              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">ชื่อกิจกรรม (ภาษาไทย) *</span>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="เช่น ปฐมนิเทศฝึกงานภาคฤดูร้อน"
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[#1A1C1C]">ชื่อกิจกรรม (English)</span>
                <input
                  value={form.titleEn}
                  onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                  placeholder="e.g. Summer Internship Orientation"
                  className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">วันที่ *</span>
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="h-10 px-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">เวลาเริ่ม</span>
                  <input
                    type="time"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="h-10 px-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">เวลาสิ้นสุด</span>
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    className="h-10 px-3 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">สถานที่</span>
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="เช่น ห้อง 708 อาคารมหาจักรีสิรินธร"
                    className="h-10 px-3.5 rounded-[10px] border border-[#D4D4D8] outline-none focus:border-[#DE5D8F]"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-bold text-[#1A1C1C]">ประเภทกิจกรรม</span>
                  <select
                    value={form.tag}
                    onChange={(e) =>
                      setForm({ ...form, tag: e.target.value as EventForm['tag'] })
                    }
                    className="h-10 px-3 rounded-[10px] border border-[#D4D4D8] bg-white outline-none focus:border-[#DE5D8F]"
                  >
                    <option value="important">วันสำคัญ</option>
                    <option value="academic">วิชาการ</option>
                    <option value="activity">กิจกรรมนิสิต</option>
                    <option value="meeting">ประชุม ก.อศ.</option>
                  </select>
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
                {saving ? 'กำลังบันทึก...' : 'บันทึกกิจกรรม'}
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

export default AdminCalendarPage;
