import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { backendRequest } from '@base-components';
import {
  Download,
  TrendingUp,
  Eye,
  List,
  FileText,
  MessageSquare,
  Upload,
  MoreHorizontal,
  AlertCircle,
} from 'lucide-react';
import { GozAdminLayout } from './GozAdminLayout';
import {
  aksornsaraApi,
  type DashboardStatsDto,
  type MonthlyTrendDto,
  type TopArticleDto,
} from '../aksornsara/services/apiClient';
import articleThumb from '../../assets/article_thumb.png';

interface RecentActivityItem {
  id: string;
  type: 'publish' | 'comment';
  title: string;
  subtitle: string;
  timestamp: string;
}

interface CategorySummary {
  id: number;
  name: string;
  article_count?: number;
}

function formatCompactCount(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return value.toLocaleString('th-TH');
}

function formatRelativeThaiDate(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) return 'เมื่อสักครู่';
  if (diffHours < 24) return `${diffHours} ชั่วโมงที่แล้ว`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'เมื่อวานนี้';
  if (diffDays < 30) return `${diffDays} วันที่แล้ว`;
  return date.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
  });
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [stats, setStats] = useState<DashboardStatsDto | null>(null);
  const [trends, setTrends] = useState<MonthlyTrendDto[]>([]);
  const [topArticles, setTopArticles] = useState<TopArticleDto[]>([]);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [activities, setActivities] = useState<RecentActivityItem[]>([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMessage(null);

    Promise.allSettled([
      aksornsaraApi.getDashboardStats(),
      aksornsaraApi.getMonthlyTrends(),
      aksornsaraApi.getTopArticles(5),
      aksornsaraApi.getCategories(),
      backendRequest<{
        data: Array<{
          id: string;
          author_name?: string;
          content?: string;
          article_title?: string;
          created_at?: string;
        }>;
      }>('/admin/comments?limit=5', {}, true),
    ])
      .then(
        ([
          statsRes,
          trendsRes,
          topArticlesRes,
          categoriesRes,
          commentsRes,
        ]) => {
          if (!active) return;

          let anySucceeded = false;
          const errors: string[] = [];

          if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
            setStats(statsRes.value.data);
            anySucceeded = true;
          } else if (statsRes.status === 'rejected') {
            errors.push(
              statsRes.reason instanceof Error
                ? statsRes.reason.message
                : 'โหลดสถิติภาพรวมไม่สำเร็จ',
            );
          }

          if (
            trendsRes.status === 'fulfilled' &&
            Array.isArray(trendsRes.value?.data)
          ) {
            setTrends(trendsRes.value.data);
            anySucceeded = true;
          }

          const loadedTopArticles: TopArticleDto[] =
            topArticlesRes.status === 'fulfilled' &&
            Array.isArray(topArticlesRes.value?.data)
              ? topArticlesRes.value.data
              : [];
          if (topArticlesRes.status === 'fulfilled') {
            setTopArticles(loadedTopArticles);
            anySucceeded = true;
          }

          if (
            categoriesRes.status === 'fulfilled' &&
            Array.isArray(categoriesRes.value?.data)
          ) {
            const sortedCats = [...categoriesRes.value.data].sort(
              (a, b) => (b.article_count ?? 0) - (a.article_count ?? 0),
            );
            setCategories(sortedCats);
            anySucceeded = true;
          }

          const recentItems: RecentActivityItem[] = [];
          loadedTopArticles.slice(0, 2).forEach((art) => {
            recentItems.push({
              id: `art-${art.id}`,
              type: 'publish',
              title: `เผยแพร่บทความ: ${art.title}`,
              subtitle: `ยอดเข้าชม ${art.view_count.toLocaleString('th-TH')} ครั้ง`,
              timestamp: formatRelativeThaiDate(art.published_at),
            });
          });

          if (
            commentsRes.status === 'fulfilled' &&
            Array.isArray(commentsRes.value?.data)
          ) {
            anySucceeded = true;
            commentsRes.value.data.slice(0, 3).forEach((c) => {
              recentItems.push({
                id: `cmt-${c.id}`,
                type: 'comment',
                title: c.article_title
                  ? `ความคิดเห็นใหม่ใน "${c.article_title}"`
                  : 'ความคิดเห็นใหม่ในบทความ',
                subtitle: c.author_name
                  ? `โดย ${c.author_name}${c.content ? ` — ${c.content}` : ''}`
                  : (c.content ?? ''),
                timestamp: formatRelativeThaiDate(c.created_at),
              });
            });
          }

          setActivities(recentItems.slice(0, 5));
          setApiConnected(anySucceeded);
          if (!anySucceeded && errors.length > 0) {
            setErrorMessage(errors[0]);
          }
        },
      )
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredTopArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return topArticles;
    return topArticles.filter((a) => a.title.toLowerCase().includes(q));
  }, [topArticles, search]);

  const filteredActivities = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activities;
    return activities.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q),
    );
  }, [activities, search]);

  // Compute SVG points dynamically from real monthly trends
  const chartPoints = useMemo(() => {
    const displayMonths =
      trends.length > 0
        ? trends.slice(-6)
        : [
            { month: '01', label: 'JAN', views: 0 },
            { month: '02', label: 'FEB', views: 0 },
            { month: '03', label: 'MAR', views: 0 },
            { month: '04', label: 'APR', views: 0 },
            { month: '05', label: 'MAY', views: 0 },
            { month: '06', label: 'JUN', views: 0 },
          ];
    const maxViews = Math.max(...displayMonths.map((m) => m.views), 1);
    const count = displayMonths.length;
    return displayMonths.map((item, idx) => {
      const x = count === 1 ? 250 : 40 + (idx * 420) / (count - 1);
      const y =
        item.views === 0 ? 155 : 150 - Math.round((item.views / maxViews) * 120);
      return {
        label: item.label || item.month,
        views: item.views,
        x,
        y,
      };
    });
  }, [trends]);

  const polylineStr = chartPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const polygonStr =
    chartPoints.length > 0
      ? `${polylineStr} ${chartPoints[chartPoints.length - 1].x},165 ${chartPoints[0].x},165`
      : '';

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Views', String(stats?.total_views ?? 0)],
      ['Published Articles', String(stats?.published_articles ?? 0)],
      ['Draft Articles', String(stats?.draft_articles ?? 0)],
      ['Pending Comments', String(stats?.pending_comments ?? 0)],
      ['Total Categories', String(stats?.total_categories ?? 0)],
      [],
      ['Top Articles', 'Views', 'Published At'],
      ...topArticles.map((a) => [
        `"${a.title.replace(/"/g, '""')}"`,
        String(a.view_count),
        a.published_at ?? '',
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `goz-dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const primaryCategory = categories[0]?.name ?? '—';
  const secondaryCategories = categories
    .slice(1, 3)
    .map((c) => c.name)
    .join(' ');

  return (
    <GozAdminLayout
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="ค้นหา..."
    >
      <div className="w-full max-w-[1120px] mx-auto flex flex-col gap-6 pb-8">
        {/* ── Page Header (Figma 7309:24614) ── */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[#1A1C1C] font-bold text-[30px] sm:text-[34px] leading-tight m-0">
            Dashboard Overview
          </h1>

          <button
            type="button"
            id="btn-export-dashboard"
            onClick={handleExportCsv}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] text-white font-bold text-[14px] border-none cursor-pointer transition-colors shadow-xs"
          >
            <Download size={16} strokeWidth={2.2} />
            <span>ส่งออกข้อมูล</span>
          </button>
        </div>

        {/* ── API Status Notice (when unauthenticated or API unreachable) ── */}
        {!loading && errorMessage && (
          <div
            role="status"
            className="flex items-center gap-3 px-4 py-3 rounded-[12px] bg-[#F7F7F8] border border-[#E5E5E7] text-[#545455] text-[14px]"
          >
            <AlertCircle size={18} className="text-[#DE5D8F] shrink-0" />
            <span>
              ยังไม่สามารถดึงข้อมูลสถิติจากเซิร์ฟเวอร์ได้ ({errorMessage}) —
              ข้อมูลจะแสดงอัตโนมัติเมื่อเข้าสู่ระบบและเชื่อมต่อ Backend API
            </span>
          </div>
        )}

        {/* ── 4 Stat Metric Cards (Figma 7309:24614) ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: ยอดเข้าชมทั้งหมด */}
          <div className="bg-white rounded-[16px] p-5 border border-[#EFEFF1] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between min-h-[126px]">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-[10px] bg-[#FCEFF4] flex items-center justify-center">
                <Eye size={18} color="#DE5D8F" />
              </div>
              {stats && stats.total_views > 0 && (
                <span className="flex items-center gap-1 text-[#137333] bg-[#E6F4EA] px-2.5 py-0.5 rounded-full text-[12px] font-bold">
                  <TrendingUp size={12} />
                  LIVE
                </span>
              )}
            </div>
            <div className="mt-4">
              <p className="text-[#6D6D6D] text-[13px] font-medium m-0">
                ยอดเข้าชมทั้งหมด
              </p>
              <p className="text-[#1A1C1C] font-bold text-[28px] leading-tight m-0 mt-1">
                {loading
                  ? '…'
                  : stats
                    ? formatCompactCount(stats.total_views)
                    : '—'}
              </p>
            </div>
          </div>

          {/* Card 2: หมวดหมู่ยอดนิยม */}
          <div className="bg-white rounded-[16px] p-5 border border-[#EFEFF1] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between min-h-[126px]">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-[10px] bg-[#F5F5F6] flex items-center justify-center">
                <List size={18} color="#6D6D6D" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-[#6D6D6D] text-[13px] font-medium m-0">
                หมวดหมู่ยอดนิยม
              </p>
              <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                <span className="text-[#DE5D8F] font-bold text-[22px] leading-tight">
                  {loading ? '…' : primaryCategory}
                </span>
                {secondaryCategories && (
                  <span className="text-[#8B8B8C] text-[13px] truncate">
                    {secondaryCategories}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Card 3: บทความที่เผยแพร่แล้ว */}
          <div className="bg-white rounded-[16px] p-5 border border-[#EFEFF1] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between min-h-[126px]">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-[10px] bg-[#FCEFF4] flex items-center justify-center">
                <FileText size={18} color="#DE5D8F" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-[#6D6D6D] text-[13px] font-medium m-0">
                บทความที่เผยแพร่แล้ว
              </p>
              <p className="text-[#1A1C1C] font-bold text-[28px] leading-tight m-0 mt-1">
                {loading
                  ? '…'
                  : stats
                    ? stats.published_articles.toLocaleString('th-TH')
                    : '—'}
              </p>
            </div>
          </div>

          {/* Card 4: คอมเมนต์ใหม่ */}
          <div className="bg-white rounded-[16px] p-5 border border-[#EFEFF1] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between min-h-[126px]">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-[10px] bg-[#F5F5F6] flex items-center justify-center">
                <MessageSquare size={18} color="#6D6D6D" />
              </div>
              {stats && stats.pending_comments > 0 && (
                <span className="text-[#137333] bg-[#E6F4EA] px-2.5 py-0.5 rounded-full text-[12px] font-bold">
                  รอตรวจ
                </span>
              )}
            </div>
            <div className="mt-4">
              <p className="text-[#6D6D6D] text-[13px] font-medium m-0">
                คอมเมนต์ใหม่
              </p>
              <p className="text-[#1A1C1C] font-bold text-[28px] leading-tight m-0 mt-1">
                {loading
                  ? '…'
                  : stats
                    ? stats.pending_comments.toLocaleString('th-TH')
                    : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* ── Middle Row: ภาพรวมการเข้าชม (8 cols) + กิจกรรมล่าสุด (4 cols) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Monthly Traffic Trend Chart */}
          <div className="lg:col-span-8 bg-white rounded-[16px] p-6 border border-[#EFEFF1] shadow-[0_4px_16px_rgba(0,0,0,0.05)] flex flex-col">
            <div className="mb-4">
              <h2 className="text-[#1A1C1C] font-bold text-[20px] m-0">
                ภาพรวมการเข้าชม
              </h2>
              <p className="text-[#DE5D8F] text-[14px] m-0 mt-0.5">
                แนวโน้มจำนวนผู้เข้าชมรายเดือน
              </p>
            </div>

            <div className="w-full relative h-[230px]">
              <svg
                viewBox="0 0 500 180"
                className="w-full h-full overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient
                    id="gozDashboardChartGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#DE5D8F" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#DE5D8F" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid Lines matching Figma */}
                <line x1="20" y1="30" x2="480" y2="30" stroke="#EFEFF1" />
                <line x1="20" y1="75" x2="480" y2="75" stroke="#EFEFF1" />
                <line x1="20" y1="120" x2="480" y2="120" stroke="#EFEFF1" />
                <line x1="20" y1="165" x2="480" y2="165" stroke="#EFEFF1" />

                {trends.length > 0 && (
                  <>
                    <polygon
                      points={polygonStr}
                      fill="url(#gozDashboardChartGrad)"
                    />
                    <polyline
                      points={polylineStr}
                      fill="none"
                      stroke="#DE5D8F"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {chartPoints.map((pt, i) => (
                      <g
                        key={pt.label}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIndex(i)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={hoveredIndex === i ? 6 : 4}
                          fill="#FFFFFF"
                          stroke="#DE5D8F"
                          strokeWidth="2.5"
                        />
                        {hoveredIndex === i && (
                          <g>
                            <rect
                              x={pt.x - 32}
                              y={pt.y - 32}
                              width="64"
                              height="22"
                              rx="6"
                              fill="#1A1C1C"
                            />
                            <text
                              x={pt.x}
                              y={pt.y - 17}
                              textAnchor="middle"
                              fill="#FFFFFF"
                              fontSize="11"
                              fontWeight="bold"
                            >
                              {formatCompactCount(pt.views)}
                            </text>
                          </g>
                        )}
                      </g>
                    ))}
                  </>
                )}
              </svg>

              {/* Month Labels */}
              <div className="flex justify-between px-4 sm:px-8 pt-2 text-[#9E4266] text-[12px] font-bold tracking-wide">
                {chartPoints.map((pt) => (
                  <span key={pt.label}>{pt.label}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Activity Feed */}
          <div className="lg:col-span-4 bg-white rounded-[16px] p-6 border border-[#EFEFF1] shadow-[0_4px_16px_rgba(0,0,0,0.05)] flex flex-col">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#F2F2F4]">
              <h2 className="text-[#1A1C1C] font-bold text-[18px] m-0">
                กิจกรรมล่าสุด
              </h2>
              <button
                type="button"
                onClick={() => navigate('/admin/audit-log')}
                className="text-[#DE5D8F] text-[13px] font-bold bg-transparent border-none cursor-pointer hover:underline p-0"
              >
                ดูทั้งหมด
              </button>
            </div>

            {filteredActivities.length === 0 ? (
              <div className="py-10 text-center text-[#8B8B8C] text-[14px]">
                {loading ? 'กำลังโหลดกิจกรรมล่าสุด...' : 'ยังไม่มีกิจกรรมล่าสุด'}
              </div>
            ) : (
              <div className="flex flex-col gap-4 pt-2">
                {filteredActivities.map((act) => (
                  <div key={act.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#F2F2F4] flex items-center justify-center shrink-0 mt-0.5">
                      {act.type === 'publish' ? (
                        <Upload size={14} color="#DE5D8F" />
                      ) : (
                        <MessageSquare size={14} color="#DE5D8F" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 border-l border-[#EFEFF1] pl-3">
                      <p className="font-bold text-[#1A1C1C] text-[14px] m-0 leading-snug line-clamp-2">
                        {act.title}
                      </p>
                      {act.subtitle && (
                        <p className="text-[#8B8B8C] text-[12px] m-0 mt-0.5 line-clamp-1">
                          {act.subtitle}
                        </p>
                      )}
                      <span className="text-[#DE5D8F]/80 text-[11px] block mt-0.5">
                        {act.timestamp}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Bottom Row: บทความยอดนิยม (8 cols) + สุขภาพของระบบ (4 cols) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Popular Articles Table */}
          <div className="lg:col-span-8 bg-white rounded-[16px] p-6 border border-[#EFEFF1] shadow-[0_4px_16px_rgba(0,0,0,0.05)] flex flex-col">
            <div className="flex items-center justify-between pb-3 mb-2">
              <h2 className="text-[#1A1C1C] font-bold text-[18px] m-0">
                บทความยอดนิยม
              </h2>
              <button
                type="button"
                onClick={() => navigate('/aksornsara/articles')}
                className="text-[#DE5D8F] text-[13px] font-bold bg-transparent border-none cursor-pointer hover:underline p-0"
              >
                ดูทั้งหมด
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAFAFB] border-y border-[#F0F0F2] text-[#9E4266] text-[13px] font-bold">
                    <th className="py-2.5 px-3">ชื่อบทความ</th>
                    <th className="py-2.5 px-3 text-center">สถานะ</th>
                    <th className="py-2.5 px-3 text-right">ยอดเข้าชม</th>
                    <th className="py-2.5 px-3 text-right w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F4F6]">
                  {filteredTopArticles.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-10 text-center text-[#8B8B8C] text-[14px]"
                      >
                        {loading
                          ? 'กำลังโหลดบทความยอดนิยม...'
                          : 'ยังไม่มีข้อมูลบทความยอดนิยม'}
                      </td>
                    </tr>
                  ) : (
                    filteredTopArticles.map((art) => (
                      <tr
                        key={art.id}
                        className="hover:bg-[#F5F5F6] transition-colors"
                      >
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={articleThumb}
                              alt=""
                              className="w-11 h-11 rounded-[8px] object-cover shrink-0 bg-[#F5F5F6]"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-[#1A1C1C] text-[15px] m-0 leading-snug line-clamp-1">
                                {art.title}
                              </p>
                              <span className="text-[#8B8B8C] text-[12px]">
                                เผยแพร่ {formatRelativeThaiDate(art.published_at)}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                          <span className="text-[13px] font-bold text-[#1A1C1C]">
                            เผยแพร่แล้ว
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right font-bold text-[#1A1C1C] text-[15px] whitespace-nowrap">
                          {art.view_count.toLocaleString('th-TH')}
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/aksornsara/create?edit=${art.id}`)
                            }
                            aria-label={`แก้ไข ${art.title}`}
                            className="border-none bg-transparent cursor-pointer text-[#DE5D8F] hover:text-[#1A1C1C] p-1 rounded-md hover:bg-[#EFEFF1]"
                          >
                            <MoreHorizontal size={18} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* System Health Card (Figma 7309:24614) */}
          <div className="lg:col-span-4 rounded-[16px] p-6 bg-[#E57DA5] shadow-[0_6px_20px_rgba(229,125,165,0.3)] flex flex-col justify-between text-white min-h-[260px]">
            <div>
              <h2 className="font-bold text-[20px] m-0 text-white">
                สุขภาพของระบบ
              </h2>

              {/* Published Ratio / Content Utilization */}
              <div className="mt-6 flex flex-col gap-2">
                <div className="flex justify-between text-[13px] font-bold">
                  <span>บทความที่เผยแพร่</span>
                  <span>
                    {stats
                      ? `${stats.published_articles}/${stats.published_articles + stats.draft_articles}`
                      : '—'}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/30 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-all"
                    style={{
                      width: stats
                        ? `${Math.min(
                            100,
                            Math.round(
                              (stats.published_articles /
                                Math.max(
                                  1,
                                  stats.published_articles +
                                    stats.draft_articles,
                                )) *
                                100,
                            ),
                          )}%`
                        : '0%',
                    }}
                  />
                </div>
              </div>

              {/* API Connectivity Status */}
              <div className="mt-5 flex flex-col gap-2">
                <div className="flex justify-between text-[13px] font-bold">
                  <span>คำขอ API</span>
                  <span>
                    {loading
                      ? 'กำลังตรวจสอบ...'
                      : apiConnected
                        ? 'ปกติ'
                        : 'รอการเชื่อมต่อ'}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/30 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-all"
                    style={{ width: apiConnected ? '100%' : '20%' }}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              id="btn-system-health-history"
              onClick={() => navigate('/admin/audit-log')}
              className="mt-8 w-full py-2.5 rounded-full bg-white text-[#DE5D8F] font-bold text-[15px] border-none cursor-pointer transition-colors hover:bg-[#F5F5F6] shadow-xs"
            >
              ประวัติการทำงาน
            </button>
          </div>
        </div>
      </div>
    </GozAdminLayout>
  );
}

export default AdminDashboardPage;
