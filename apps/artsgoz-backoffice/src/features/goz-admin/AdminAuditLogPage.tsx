import { useState, useMemo, useEffect } from 'react';
import { API_BASE_URL, auth, backendRequest } from '@base-components';
import {
  Download,
  ChevronDown,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import { GozAdminLayout } from './GozAdminLayout';

interface AuditLogEntry {
  id: string;
  logId: string;
  user: string;
  role: 'Admin' | 'User';
  action: string;
  entityType?: string;
  timestamp: string;
  ipDevice: string;
  status: 'Approved' | 'Denied' | 'Pending' | 'Failed';
}

interface AuditLogApiItem {
  id: string;
  log_code: string;
  actor_name: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  detail: string;
  ip_device: string;
  status: string;
  created_at: string;
}

interface AuditLogListResponse {
  success: boolean;
  data: AuditLogApiItem[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

const AUDIT_LOG_DATA: AuditLogEntry[] = [
  {
    id: '1',
    logId: 'LOG-20261215-001',
    user: 'Arts GOZ Admin',
    role: 'Admin',
    action: 'อนุมัติรีวิวฝึกงาน: บริษัท โตเกียว คัลเจอร์ มีเดีย จำกัด',
    entityType: 'review',
    timestamp: '15/12/2026, 11:26',
    ipDevice: '127.0.0.1 / Chrome',
    status: 'Approved',
  },
  {
    id: '2',
    logId: 'LOG-20261215-002',
    user: 'Arts GOZ Editor',
    role: 'Admin',
    action: 'เพิ่มคำถามที่พบบ่อย (FAQ) หมวดระบบติดตามหน่วยกิต',
    entityType: 'faq',
    timestamp: '15/12/2026, 08:10',
    ipDevice: '127.0.0.1 / Chrome',
    status: 'Approved',
  },
  {
    id: '3',
    logId: 'LOG-20261214-003',
    user: 'Arts GOZ Admin',
    role: 'Admin',
    action: 'อัปเดตข้อมูลอาจารย์ภาควิชาบรรณารักษศาสตร์',
    entityType: 'professor',
    timestamp: '14/12/2026, 16:40',
    ipDevice: '127.0.0.1 / Edge',
    status: 'Approved',
  },
  {
    id: '4',
    logId: 'LOG-20261214-004',
    user: 'Arts GOZ Admin',
    role: 'Admin',
    action: 'ปฏิเสธรีวิวฝึกงานที่ข้อมูลไม่ครบถ้วน',
    entityType: 'review',
    timestamp: '14/12/2026, 13:15',
    ipDevice: '127.0.0.1 / Chrome',
    status: 'Denied',
  },
  {
    id: '5',
    logId: 'LOG-20261213-005',
    user: 'นิสิตเอกภาษาไทย รุ่น 91',
    role: 'User',
    action: 'ส่งรีวิวฝึกงานใหม่: สำนักพิมพ์อักษรร่วมสมัย',
    entityType: 'review',
    timestamp: '13/12/2026, 19:02',
    ipDevice: '127.0.0.1 / Safari',
    status: 'Pending',
  },
];

const PAGE_LIMIT = 20;

const ACTION_ENTITY_MAP: Record<string, string> = {
  ทุกกิจกรรม: '',
  รีวิวฝึกงาน: 'review',
  อาจารย์: 'professor',
  เอกสารและแบบฟอร์ม: 'document',
  ชมรม: 'club',
  'คำถามที่พบบ่อย (FAQ)': 'faq',
};

function mapApiRole(role: string): 'Admin' | 'User' {
  const lower = (role || '').toLowerCase();
  if (['admin', 'superadmin', 'editor', 'staff'].includes(lower)) {
    return 'Admin';
  }
  return 'User';
}

function mapApiStatus(status: string): AuditLogEntry['status'] {
  switch ((status || '').toLowerCase()) {
    case 'approved':
      return 'Approved';
    case 'denied':
      return 'Denied';
    case 'failed':
      return 'Failed';
    case 'pending':
    default:
      return 'Pending';
  }
}

function formatThaiTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('th-TH', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function mapApiAuditLog(item: AuditLogApiItem): AuditLogEntry {
  return {
    id: item.id,
    logId: item.log_code || item.id.slice(0, 10),
    user: item.actor_name || 'System',
    role: mapApiRole(item.actor_role),
    action: item.action,
    entityType: item.entity_type,
    timestamp: formatThaiTimestamp(item.created_at),
    ipDevice: item.ip_device || '-',
    status: mapApiStatus(item.status),
  };
}

function buildAuditQueryString(params: {
  searchTerm: string;
  dateFilter: string;
  userFilter: string;
  actionFilter: string;
  statusFilter: string;
  page?: number;
  limit?: number;
}): string {
  const qs = new URLSearchParams();
  if (params.searchTerm.trim()) qs.set('q', params.searchTerm.trim());

  if (params.dateFilter === '30 วันล่าสุด') qs.set('days', '30');
  else if (params.dateFilter === '15 วันล่าสุด') qs.set('days', '15');
  else if (params.dateFilter === '7 วันล่าสุด') qs.set('days', '7');

  if (params.dateFilter === 'เก่าที่สุด') qs.set('sort', 'oldest');
  else qs.set('sort', 'newest');

  if (params.userFilter === 'โดยแอดมิน') qs.set('role', 'admin');
  else if (params.userFilter === 'โดยผู้ใช้') qs.set('role', 'user');

  const entityType = ACTION_ENTITY_MAP[params.actionFilter];
  if (entityType) qs.set('entity_type', entityType);

  if (params.statusFilter === 'สำเร็จ') qs.set('status', 'approved');
  else if (params.statusFilter === 'ถูกปฏิเสธ') qs.set('status', 'denied');
  else if (params.statusFilter === 'กำลังดำเนินการ') qs.set('status', 'pending');
  else if (params.statusFilter === 'ล้มเหลว') qs.set('status', 'failed');

  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  return qs.toString();
}

export function AdminAuditLogPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('กิจกรรมล่าสุด');
  const [userFilter, setUserFilter] = useState('โดยทุกคน');
  const [actionFilter, setActionFilter] = useState('ทุกกิจกรรม');
  const [statusFilter, setStatusFilter] = useState('ทุกสถานะ');
  const [currentPage, setCurrentPage] = useState(1);

  const [apiLogs, setApiLogs] = useState<AuditLogEntry[] | null>(null);
  const [totalCount, setTotalCount] = useState<number>(AUDIT_LOG_DATA.length);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const queryString = buildAuditQueryString({
    searchTerm,
    dateFilter,
    userFilter,
    actionFilter,
    statusFilter,
    page: currentPage,
    limit: PAGE_LIMIT,
  });
  const loading = loadedQuery !== queryString;

  const dateOptions = [
    '30 วันล่าสุด',
    '15 วันล่าสุด',
    '7 วันล่าสุด',
    'กิจกรรมล่าสุด',
    'เก่าที่สุด',
  ];
  const userOptions = ['โดยทุกคน', 'โดยแอดมิน', 'โดยผู้ใช้'];
  const actionOptions = Object.keys(ACTION_ENTITY_MAP);
  const statusOptions = [
    'ทุกสถานะ',
    'สำเร็จ',
    'ถูกปฏิเสธ',
    'ล้มเหลว',
    'กำลังดำเนินการ',
  ];

  useEffect(() => {
    let active = true;

    void backendRequest<AuditLogListResponse>(
      `/admin/audit-logs?${queryString}`,
      {},
      true,
    )
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res.data) ? res.data.map(mapApiAuditLog) : [];
        setApiLogs(rows);
        setTotalCount(res.meta?.total ?? rows.length);
        setTotalPages(Math.max(1, res.meta?.total_pages ?? 1));
        setApiError(null);
      })
      .catch((err) => {
        if (!active) return;
        setApiLogs(null);
        setApiError(
          err instanceof Error
            ? err.message
            : 'ไม่สามารถเชื่อมต่อระบบ Audit Log ได้ กำลังแสดงข้อมูลตัวอย่าง',
        );
      })
      .finally(() => {
        if (active) setLoadedQuery(queryString);
      });

    return () => {
      active = false;
    };
  }, [queryString]);

  const fallbackLogs = useMemo(() => {
    return AUDIT_LOG_DATA.filter((log) => {
      const matchSearch =
        !searchTerm ||
        log.logId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action.toLowerCase().includes(searchTerm.toLowerCase());

      let matchUser = true;
      if (userFilter === 'โดยแอดมิน') matchUser = log.role === 'Admin';
      if (userFilter === 'โดยผู้ใช้') matchUser = log.role === 'User';

      let matchAction = true;
      const entityType = ACTION_ENTITY_MAP[actionFilter];
      if (entityType) matchAction = log.entityType === entityType;

      let matchStatus = true;
      if (statusFilter === 'สำเร็จ') matchStatus = log.status === 'Approved';
      if (statusFilter === 'ถูกปฏิเสธ') matchStatus = log.status === 'Denied';
      if (statusFilter === 'กำลังดำเนินการ')
        matchStatus = log.status === 'Pending';
      if (statusFilter === 'ล้มเหลว') matchStatus = log.status === 'Failed';

      return matchSearch && matchUser && matchAction && matchStatus;
    });
  }, [searchTerm, userFilter, actionFilter, statusFilter]);

  const displayedLogs = apiLogs !== null ? apiLogs : fallbackLogs;
  const displayedTotal = apiLogs !== null ? totalCount : fallbackLogs.length;
  const displayedTotalPages = apiLogs !== null ? totalPages : 1;

  const handleExport = async () => {
    setExporting(true);
    try {
      if (!API_BASE_URL || !auth.currentUser) {
        throw new Error('กรุณาเข้าสู่ระบบก่อนส่งออกข้อมูล');
      }
      const token = await auth.currentUser.getIdToken();
      const qs = buildAuditQueryString({
        searchTerm,
        dateFilter,
        userFilter,
        actionFilter,
        statusFilter,
      });
      const response = await fetch(
        `${API_BASE_URL}/admin/audit-logs/export?${qs}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!response.ok) {
        throw new Error(`Export failed (${response.status})`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `artsgoz-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'ไม่สามารถส่งออกไฟล์ CSV ได้',
      );
    } finally {
      setExporting(false);
    }
  };

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const maxButtons = 5;
    let start = Math.max(1, currentPage - 2);
    const end = Math.min(displayedTotalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let p = start; p <= end; p++) pages.push(p);
    return pages;
  }, [currentPage, displayedTotalPages]);

  return (
    <GozAdminLayout showTopSearch={false}>
      <div className="w-full max-w-[1240px] mx-auto flex flex-col gap-5">
        {/* Title */}
        <h1
          className="text-[#1A1C1C] font-bold text-[32px] m-0"
          style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
        >
          Audit Log
        </h1>

        {apiError && (
          <div
            className="flex items-center gap-2 rounded-[12px] border border-[#F5C2C7] bg-[#FFF5F5] px-4 py-2.5 text-[13px] text-[#A61B29]"
            style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
          >
            <AlertTriangle size={16} className="shrink-0" />
            <span>{apiError}</span>
          </div>
        )}

        {/* Filter Toolbar Container */}
        <div className="bg-white rounded-[16px] p-4 border border-[#DFDFE0] shadow-xs flex flex-col gap-3">
          {/* Top Search bar */}
          <div className="relative w-full">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="ค้นหา"
              className="w-full h-11 pl-4 pr-11 rounded-[10px] border border-[#DFDFE0] bg-[#FAFAFA] text-[#1A1C1C] text-[15px] outline-none transition-colors focus:bg-white focus:border-[#DE5D8F]"
              style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
            />
            <Search
              size={18}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8B8B8C] pointer-events-none"
            />
          </div>

          {/* Filters Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Dropdown 1: Date */}
              <div className="relative">
                <select
                  value={dateFilter}
                  onChange={(e) => {
                    setDateFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none bg-white border border-[#DFDFE0] rounded-[8px] px-3.5 py-2 pr-8 text-[14px] text-[#1A1C1C] font-bold cursor-pointer outline-none focus:border-[#DE5D8F]"
                  style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
                >
                  {dateOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8B8B8C] pointer-events-none"
                />
              </div>

              {/* Dropdown 2: User */}
              <div className="relative">
                <select
                  value={userFilter}
                  onChange={(e) => {
                    setUserFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none bg-white border border-[#DFDFE0] rounded-[8px] px-3.5 py-2 pr-8 text-[14px] text-[#1A1C1C] font-bold cursor-pointer outline-none focus:border-[#DE5D8F]"
                  style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
                >
                  {userOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8B8B8C] pointer-events-none"
                />
              </div>

              {/* Dropdown 3: Action */}
              <div className="relative">
                <select
                  value={actionFilter}
                  onChange={(e) => {
                    setActionFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none bg-white border border-[#DFDFE0] rounded-[8px] px-3.5 py-2 pr-8 text-[14px] text-[#1A1C1C] font-bold cursor-pointer outline-none focus:border-[#DE5D8F]"
                  style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
                >
                  {actionOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8B8B8C] pointer-events-none"
                />
              </div>

              {/* Dropdown 4: Status */}
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none bg-white border border-[#DFDFE0] rounded-[8px] px-3.5 py-2 pr-8 text-[14px] text-[#1A1C1C] font-bold cursor-pointer outline-none focus:border-[#DE5D8F]"
                  style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
                >
                  {statusOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8B8B8C] pointer-events-none"
                />
              </div>
            </div>

            {/* Export Button (Figma Node 7294:26328) */}
            <button
              type="button"
              id="btn-export-audit"
              disabled={exporting}
              onClick={() => void handleExport()}
              className="flex items-center gap-2 px-4 py-2 rounded-[8px] bg-[#F5CDDC] hover:bg-[#F0BED2] disabled:opacity-60 text-[#1A1C1C] font-bold text-[14px] border-none cursor-pointer transition-colors shadow-xs active:scale-95"
              style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
            >
              <Download size={15} color="#DE5D8F" strokeWidth={2.5} />
              <span>{exporting ? 'กำลังส่งออก...' : 'ส่งออกข้อมูล'}</span>
            </button>
          </div>
        </div>

        {/* Counter */}
        <div className="flex justify-end">
          <span
            className="text-[#8B8B8C] text-[13px]"
            style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
          >
            {loading
              ? 'กำลังโหลดข้อมูล...'
              : `แสดงทั้งหมด ${displayedLogs.length} จาก ${displayedTotal.toLocaleString()} รายการ`}
          </span>
        </div>

        {/* Audit Log Table */}
        <div className="bg-white rounded-[16px] border border-[#DFDFE0] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" style={{ minWidth: 920 }}>
              <thead>
                <tr className="bg-[#F7F8F9] border-b border-[#DFDFE0] text-[#1A1C1C] text-[15px] font-bold" style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}>
                  <th className="py-3.5 px-5">Log ID</th>
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-5">Action</th>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">IP/Device</th>
                  <th className="py-3.5 px-5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {displayedLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAFAFA] transition-colors text-[14px]">
                    <td className="py-3.5 px-5 font-mono text-[#545455]">
                      {log.logId}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#1A1C1C]">
                      {log.user}
                    </td>
                    <td className="py-3.5 px-4 text-[#545455]">
                      {log.role}
                    </td>
                    <td className="py-3.5 px-5 text-[#1A1C1C]">
                      {log.action}
                    </td>
                    <td className="py-3.5 px-4 text-[#8B8B8C]">
                      {log.timestamp}
                    </td>
                    <td className="py-3.5 px-4 text-[#8B8B8C]">
                      {log.ipDevice}
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      {log.status === 'Approved' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold text-[#137333] bg-[#E6F4EA]">
                          <CheckCircle2 size={13} strokeWidth={2.5} />
                          Approved
                        </span>
                      )}
                      {log.status === 'Denied' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold text-[#C5221F] bg-[#FCE8E6]">
                          <XCircle size={13} strokeWidth={2.5} />
                          Denied
                        </span>
                      )}
                      {log.status === 'Failed' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold text-[#C5221F] bg-[#FCE8E6]">
                          <XCircle size={13} strokeWidth={2.5} />
                          Failed
                        </span>
                      )}
                      {log.status === 'Pending' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold text-[#B06000] bg-[#FEF7E0]">
                          <Clock size={13} strokeWidth={2.5} />
                          Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {!loading && displayedLogs.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-12 text-center text-[#8B8B8C] text-[14px]"
                      style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
                    >
                      ไม่พบรายการ Audit Log ตามเงื่อนไขที่เลือก
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Bottom Summary Bar */}
          <div className="p-4 border-t border-[#DFDFE0] flex items-center justify-between text-[#8B8B8C] text-[13px]" style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}>
            <span>ทั้งหมด {displayedTotal.toLocaleString()} รายการ</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="w-8 h-8 rounded-full border border-[#DFDFE0] bg-white disabled:opacity-40 flex items-center justify-center text-[#545455] hover:bg-[#F9FAFB] cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              {pageNumbers.map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={
                    pageNum === currentPage
                      ? 'w-8 h-8 rounded-full border-none bg-[#DE5D8F] text-white font-bold flex items-center justify-center cursor-pointer shadow-xs'
                      : 'w-8 h-8 rounded-full border border-[#DFDFE0] bg-white flex items-center justify-center text-[#545455] hover:bg-[#F9FAFB] cursor-pointer'
                  }
                >
                  {pageNum}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= displayedTotalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(displayedTotalPages, p + 1))
                }
                className="w-8 h-8 rounded-full border border-[#DFDFE0] bg-white disabled:opacity-40 flex items-center justify-center text-[#545455] hover:bg-[#F9FAFB] cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </GozAdminLayout>
  );
}
export default AdminAuditLogPage;
