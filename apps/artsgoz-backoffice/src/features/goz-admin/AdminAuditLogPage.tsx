import { API_BASE_URL, auth, backendRequest } from '@base-components';
import { useEffect, useMemo, useState } from 'react';
import {
  Download,
  ChevronDown,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { Pagination } from '@artsgoz/design-system';
import { GozAdminLayout } from './GozAdminLayout';

interface AuditLogEntry {
  id: string;
  logId: string;
  user: string;
  role: string;
  action: string;
  timestamp: string;
  createdAtMs: number;
  ipDevice: string;
  status: 'Approved' | 'Denied' | 'Pending';
}

interface AuditLogApiItem {
  id: string;
  log_code?: string;
  log_id?: string;
  actor_name?: string;
  user_name?: string;
  user?: string;
  actor_role?: string;
  role?: string;
  action?: string;
  detail?: string;
  ip_device?: string;
  ip_address?: string;
  device?: string;
  status?: string;
  created_at?: string;
  timestamp?: string;
}

const ITEMS_PER_PAGE = 12;

function normalizeStatus(raw?: string): AuditLogEntry['status'] {
  const s = (raw || '').toLowerCase();
  if (s === 'denied' || s === 'rejected' || s === 'failed') return 'Denied';
  if (s === 'pending' || s === 'in_progress') return 'Pending';
  return 'Approved';
}

export function AdminAuditLogPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [fetchedAtMs, setFetchedAtMs] = useState<number>(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('กิจกรรมล่าสุด');
  const [userFilter, setUserFilter] = useState('โดยทุกคน');
  const [actionFilter, setActionFilter] = useState('ทุกกิจกรรม');
  const [statusFilter, setStatusFilter] = useState('ทุกสถานะ');
  const [currentPage, setCurrentPage] = useState(1);

  const dateOptions = [
    'กิจกรรมล่าสุด',
    '7 วันล่าสุด',
    '15 วันล่าสุด',
    '30 วันล่าสุด',
    'เก่าที่สุด',
  ];
  const userOptions = ['โดยทุกคน', 'โดยแอดมิน', 'โดยผู้ใช้'];
  const statusOptions = ['ทุกสถานะ', 'Approved', 'Denied', 'Pending'];

  useEffect(() => {
    let active = true;

    void backendRequest<{ data: AuditLogApiItem[] }>(
      '/admin/audit-logs?limit=200',
      {},
      true,
    )
      .then((response) => {
        if (!active) return;
        setError(null);
        setFetchedAtMs(Date.now());
        const list = Array.isArray(response?.data) ? response.data : [];
        setLogs(
          list.map((row) => {
            const rawDate = row.created_at || row.timestamp;
            const ts = rawDate ? new Date(rawDate).getTime() : 0;
            const actionText = row.detail
              ? `${row.action || ''}: ${row.detail}`.replace(/^:\s*/, '')
              : row.action || '—';
            return {
              id: row.id,
              logId: row.log_code || row.log_id || row.id,
              user: row.actor_name || row.user_name || row.user || '—',
              role: row.actor_role || row.role || 'User',
              action: actionText,
              createdAtMs: Number.isNaN(ts) ? 0 : ts,
              timestamp:
                rawDate && !Number.isNaN(ts)
                  ? new Date(rawDate).toLocaleString('th-TH', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : (rawDate ?? '—'),
              ipDevice:
                row.ip_device ||
                [row.ip_address, row.device].filter(Boolean).join(' / ') ||
                '—',
              status: normalizeStatus(row.status),
            };
          }),
        );
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'ไม่สามารถโหลดข้อมูล Audit Log จากเซิร์ฟเวอร์ได้',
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

  const actionOptions = useMemo(() => {
    const unique = Array.from(
      new Set(logs.map((l) => l.action).filter(Boolean)),
    );
    return ['ทุกกิจกรรม', ...unique];
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const nowMs = fetchedAtMs;

    const list = logs.filter((log) => {
      const matchSearch =
        !q ||
        log.logId.toLowerCase().includes(q) ||
        log.user.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.ipDevice.toLowerCase().includes(q);

      const roleLower = log.role.toLowerCase();
      let matchUser = true;
      if (userFilter === 'โดยแอดมิน') {
        matchUser = roleLower.includes('admin');
      } else if (userFilter === 'โดยผู้ใช้') {
        matchUser = !roleLower.includes('admin');
      }

      const matchAction =
        actionFilter === 'ทุกกิจกรรม' || log.action === actionFilter;
      const matchStatus =
        statusFilter === 'ทุกสถานะ' || log.status === statusFilter;

      let matchDate = true;
      if (dateFilter === '7 วันล่าสุด') {
        matchDate = nowMs - log.createdAtMs <= 7 * 86_400_000;
      } else if (dateFilter === '15 วันล่าสุด') {
        matchDate = nowMs - log.createdAtMs <= 15 * 86_400_000;
      } else if (dateFilter === '30 วันล่าสุด') {
        matchDate = nowMs - log.createdAtMs <= 30 * 86_400_000;
      }

      return matchSearch && matchUser && matchAction && matchStatus && matchDate;
    });

    return [...list].sort((a, b) =>
      dateFilter === 'เก่าที่สุด'
        ? a.createdAtMs - b.createdAtMs
        : b.createdAtMs - a.createdAtMs,
    );
  }, [logs, searchTerm, userFilter, actionFilter, statusFilter, dateFilter, fetchedAtMs]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredLogs.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedLogs = filteredLogs.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE,
  );

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      // Try live backend CSV export endpoint first (from PR #90)
      if (API_BASE_URL && auth.currentUser) {
        const token = await auth.currentUser.getIdToken();
        const res = await fetch(`${API_BASE_URL}/admin/audit-logs/export`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `goz-audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
          link.click();
          URL.revokeObjectURL(url);
          return;
        }
      }
    } catch {
      // Fallback to client-side CSV from loaded rows
    } finally {
      setExporting(false);
    }

    const rows = [
      ['Log ID', 'User', 'Role', 'Action', 'Timestamp', 'IP/Device', 'Status'],
      ...filteredLogs.map((l) => [
        l.logId,
        `"${l.user.replace(/"/g, '""')}"`,
        l.role,
        `"${l.action.replace(/"/g, '""')}"`,
        `"${l.timestamp}"`,
        `"${l.ipDevice.replace(/"/g, '""')}"`,
        l.status,
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `goz-audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <GozAdminLayout showTopSearch={false}>
      <div className="w-full max-w-[1120px] mx-auto flex flex-col gap-5 pb-10">
        <h1 className="text-[#1A1C1C] font-bold text-[32px] leading-tight m-0">
          Audit Log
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
                  value={dateFilter}
                  onChange={(e) => {
                    setDateFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="กรองตามช่วงเวลา"
                  className="appearance-none bg-white border border-[#D4D4D8] rounded-[10px] px-4 py-2 pr-9 text-[14px] text-[#1A1C1C] font-medium cursor-pointer outline-none focus:border-[#DE5D8F]"
                >
                  {dateOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545455] pointer-events-none"
                />
              </div>

              <div className="relative">
                <select
                  value={userFilter}
                  onChange={(e) => {
                    setUserFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="กรองตามผู้ใช้งาน"
                  className="appearance-none bg-white border border-[#D4D4D8] rounded-[10px] px-4 py-2 pr-9 text-[14px] text-[#1A1C1C] font-medium cursor-pointer outline-none focus:border-[#DE5D8F]"
                >
                  {userOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545455] pointer-events-none"
                />
              </div>

              <div className="relative">
                <select
                  value={actionFilter}
                  onChange={(e) => {
                    setActionFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="กรองตามกิจกรรม"
                  className="appearance-none bg-white border border-[#D4D4D8] rounded-[10px] px-4 py-2 pr-9 text-[14px] text-[#1A1C1C] font-medium cursor-pointer outline-none focus:border-[#DE5D8F]"
                >
                  {actionOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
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
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="กรองตามสถานะ"
                  className="appearance-none bg-white border border-[#D4D4D8] rounded-[10px] px-4 py-2 pr-9 text-[14px] text-[#1A1C1C] font-medium cursor-pointer outline-none focus:border-[#DE5D8F]"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545455] pointer-events-none"
                />
              </div>
            </div>

            <button
              type="button"
              id="btn-export-audit"
              disabled={exporting}
              onClick={() => void handleExportCsv()}
              className="flex items-center gap-2 px-5 py-2 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] disabled:opacity-50 text-white font-bold text-[14px] border-none cursor-pointer transition-colors shadow-xs"
            >
              <Download size={15} strokeWidth={2.2} />
              <span>{exporting ? 'กำลังส่งออก...' : 'ส่งออกข้อมูล'}</span>
            </button>
          </div>
        </div>

        <hr className="border-0 border-t border-[#E5E5E7] my-1" />

        {error && (
          <div
            role="status"
            className="flex items-center gap-3 px-4 py-3 rounded-[12px] bg-[#F7F7F8] border border-[#E5E5E7] text-[#545455] text-[14px]"
          >
            <AlertCircle size={18} className="text-[#DE5D8F] shrink-0" />
            <span>ไม่สามารถดึงข้อมูล Audit Log ได้ ({error})</span>
          </div>
        )}

        <div className="flex justify-end">
          <span className="text-[#6D6D6D] text-[13px]">
            แสดงทั้งหมด {paginatedLogs.length} จาก {filteredLogs.length} รายการ
          </span>
        </div>

        <div className="bg-white rounded-[14px] border border-[#C4C4C8] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-[#8B8B8C] text-[#1A1C1C] text-[15px] font-bold">
                  <th className="py-3.5 px-5">Log ID</th>
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-5">Action</th>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">IP/Device</th>
                  <th className="py-3.5 px-5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4D4D8]">
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-14 text-center text-[#8B8B8C] text-[15px]"
                    >
                      กำลังโหลดข้อมูล Audit Log...
                    </td>
                  </tr>
                ) : paginatedLogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-14 text-center text-[#8B8B8C] text-[15px]"
                    >
                      ยังไม่มีบันทึกกิจกรรมในระบบ
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="hover:bg-[#F5F5F6] transition-colors text-[14px]"
                    >
                      <td className="py-3 px-5 font-mono text-[#404041]">
                        {log.logId}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#1A1C1C]">
                        {log.user}
                      </td>
                      <td className="py-3 px-4 text-[#404041]">{log.role}</td>
                      <td className="py-3 px-5 text-[#1A1C1C]">{log.action}</td>
                      <td className="py-3 px-4 text-[#545455] whitespace-nowrap">
                        {log.timestamp}
                      </td>
                      <td className="py-3 px-4 text-[#545455]">{log.ipDevice}</td>
                      <td className="py-3 px-5 text-center">
                        {log.status === 'Approved' && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[12px] font-bold text-[#15803D] bg-[#DCFCE7] border border-[#86EFAC]">
                            <CheckCircle2 size={13} strokeWidth={2.4} />
                            Approved
                          </span>
                        )}
                        {log.status === 'Denied' && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[12px] font-bold text-white bg-[#C81E3A]">
                            <XCircle size={13} strokeWidth={2.4} />
                            Denied
                          </span>
                        )}
                        {log.status === 'Pending' && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[12px] font-bold text-[#B45309] bg-[#FEF3C7] border border-[#FCD34D]">
                            <Clock size={13} strokeWidth={2.4} />
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-[12px] border border-[#EBEBED] shadow-[0_2px_10px_rgba(0,0,0,0.04)] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[14px] text-[#404041]">
          <span>ทั้งหมด {filteredLogs.length} รายการ</span>
          {totalPages > 1 && (
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              className="mt-0"
            />
          )}
        </div>
      </div>
    </GozAdminLayout>
  );
}

export default AdminAuditLogPage;
