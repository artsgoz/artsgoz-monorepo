import { backendRequest, type BackendUser } from '@base-components';
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Download,
  ChevronDown,
  CheckCircle2,
  ShieldCheck,
  User,
  AlertCircle,
} from 'lucide-react';
import { Pagination } from '@artsgoz/design-system';
import { GozAdminLayout } from './GozAdminLayout';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: 'Superadmin' | 'Admin' | 'Editor' | 'Writer' | 'Member';
  status: 'Active' | 'Inactive';
  updatedAtMs: number;
  lastActive: string;
}

const ITEMS_PER_PAGE = 10;

function mapRole(rawRole: string): UserRecord['role'] {
  const r = rawRole.toLowerCase();
  if (r === 'superadmin') return 'Superadmin';
  if (r === 'admin') return 'Admin';
  if (r === 'editor') return 'Editor';
  if (r === 'writer') return 'Writer';
  return 'Member';
}

export function AdminUsersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    void backendRequest<{ data: BackendUser[] }>('/admin/users', {}, true)
      .then((response) => {
        if (!active) return;
        const list = Array.isArray(response?.data) ? response.data : [];
        setUsers(
          list.map((user) => {
            const ts = new Date(user.updated_at).getTime();
            return {
              id: user.id,
              name: user.username || '—',
              email: user.email,
              role: mapRole(user.role),
              status: 'Active',
              updatedAtMs: Number.isNaN(ts) ? 0 : ts,
              lastActive: Number.isNaN(ts)
                ? '—'
                : new Date(user.updated_at).toLocaleDateString('th-TH', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                  }),
            };
          }),
        );
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : 'ไม่สามารถโหลดรายชื่อผู้ใช้งานได้',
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

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = users.filter((u) => {
      const matchSearch =
        !q ||
        u.id.toLowerCase().includes(q) ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q);
      const matchRole = roleFilter === 'all' || u.role === roleFilter;
      return matchSearch && matchRole;
    });
    return [...list].sort((a, b) =>
      sortOrder === 'latest'
        ? b.updatedAtMs - a.updatedAtMs
        : a.updatedAtMs - b.updatedAtMs,
    );
  }, [users, searchTerm, roleFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedUsers = filteredUsers.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE,
  );

  const handleExportCsv = () => {
    const rows = [
      ['User ID', 'Username', 'Email', 'Role', 'Status', 'Last Updated'],
      ...filteredUsers.map((u) => [
        u.id,
        `"${u.name.replace(/"/g, '""')}"`,
        u.email,
        u.role,
        u.status,
        u.lastActive,
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `goz-users-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <GozAdminLayout showTopSearch={false}>
      <div className="w-full max-w-[1120px] mx-auto flex flex-col gap-5 pb-10">
        {/* Page Title (Figma 7309:24913) */}
        <h1 className="text-[#1A1C1C] font-bold text-[32px] leading-tight m-0">
          User Management
        </h1>

        {/* Search Pill Bar + Filters + Export */}
        <div className="flex flex-col gap-4">
          <div className="relative w-full">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="ค้นหาชื่อ, อีเมล หรือบทบาท..."
              className="w-full h-11 pl-5 pr-11 rounded-full border border-[#8B8B8C] bg-white text-[#1A1C1C] placeholder:text-[#8B8B8C] text-[15px] outline-none transition-colors focus:border-[#DE5D8F]"
            />
            <Search
              size={18}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1A1C1C] pointer-events-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Sort */}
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
                  <option value="latest">อัปเดตล่าสุด</option>
                  <option value="oldest">เก่าที่สุด</option>
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545455] pointer-events-none"
                />
              </div>

              {/* Role Filter */}
              <div className="relative">
                <select
                  value={roleFilter}
                  onChange={(e) => {
                    setRoleFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="กรองตามบทบาท"
                  className="appearance-none bg-white border border-[#D4D4D8] rounded-[10px] px-4 py-2 pr-9 text-[14px] text-[#1A1C1C] font-medium cursor-pointer outline-none focus:border-[#DE5D8F]"
                >
                  <option value="all">ทุกบทบาท (Role)</option>
                  <option value="Superadmin">Superadmin</option>
                  <option value="Admin">Admin</option>
                  <option value="Editor">Editor</option>
                  <option value="Writer">Writer</option>
                  <option value="Member">Member</option>
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545455] pointer-events-none"
                />
              </div>
            </div>

            {/* Export Button (Figma 7309:24913) */}
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-2 px-6 py-2 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white font-bold text-[14px] border-none cursor-pointer transition-colors shadow-xs"
            >
              <span>Export</span>
              <Download size={15} strokeWidth={2.2} />
            </button>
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

        {/* Counter */}
        <div className="flex justify-end">
          <span className="text-[#6D6D6D] text-[13px]">
            แสดงทั้งหมด {paginatedUsers.length} จาก {filteredUsers.length} รายการ
          </span>
        </div>

        {/* Clean Bordered Users Table (Figma 7309:24913 styling + real /admin/users columns) */}
        <div className="bg-white rounded-[14px] border border-[#C4C4C8] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-[#8B8B8C] text-[#1A1C1C] text-[15px] font-bold">
                  <th className="py-3.5 px-5">ผู้ใช้งาน</th>
                  <th className="py-3.5 px-4">อีเมล</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">อัปเดตล่าสุด</th>
                  <th className="py-3.5 px-5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4D4D8]">
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-14 text-center text-[#8B8B8C] text-[15px]"
                    >
                      กำลังโหลดรายชื่อผู้ใช้งาน...
                    </td>
                  </tr>
                ) : paginatedUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-14 text-center text-[#8B8B8C] text-[15px]"
                    >
                      ไม่พบข้อมูลผู้ใช้งาน
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((u) => (
                    <tr
                      key={u.id}
                      className="hover:bg-[#F5F5F6] transition-colors text-[14px]"
                    >
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#F2F2F4] flex items-center justify-center text-[#545455] shrink-0">
                            <User size={15} />
                          </div>
                          <span className="font-bold text-[#1A1C1C]">
                            {u.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#404041]">{u.email}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#1A1C1C]">
                          {(u.role === 'Admin' || u.role === 'Superadmin') && (
                            <ShieldCheck size={15} color="#DE5D8F" />
                          )}
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#6D6D6D]">
                        {u.lastActive}
                      </td>
                      <td className="py-3 px-5 text-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[12px] font-bold text-[#15803D] bg-[#DCFCE7] border border-[#86EFAC]">
                          <CheckCircle2 size={13} strokeWidth={2.4} />
                          {u.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom Summary & Pagination */}
        <div className="bg-white rounded-[12px] border border-[#EBEBED] shadow-[0_2px_10px_rgba(0,0,0,0.04)] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[14px] text-[#404041]">
          <span>ทั้งหมด {filteredUsers.length} รายการ</span>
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

export default AdminUsersPage;
