import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { API_BASE_URL, auth, backendRequest } from '@base-components';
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

interface GozOverviewResponse {
  total_users: number;
  total_professors: number;
  total_documents: number;
  total_clubs: number;
  total_faqs: number;
  total_internships: number;
  pending_reviews: number;
  approved_reviews: number;
  pending_contacts: number;
  published_articles: number;
  total_article_views: number;
  recent_audit_logs?: {
    id: string;
    actor_name: string;
    action: string;
    detail: string;
    entity_type: string;
    created_at: string;
  }[];
  top_articles?: {
    id: string;
    title: string;
    status: string;
    views: number;
    created_at: string;
  }[];
  monthly_activity?: {
    month: string;
    count: number;
  }[];
}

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

function formatCompactCount(value?: number | null): string {
  const safe = Number(value ?? 0);
  if (!Number.isFinite(safe)) return '0';
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(1)}M`;
  if (safe >= 1_000) return `${(safe / 1_000).toFixed(1)}k`;
  return safe.toLocaleString('th-TH');
}

function parseFlexibleDate(raw?: string | null): Date | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Explicitly parse DD/MM/YYYY (including Buddhist Era years > 2400)
  // so dates like "10/12/2026" are never swapped to US MM/DD/YYYY.
  const dmyMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    let year = Number(dmyMatch[3]);
    if (year > 2400) year -= 543;
    const parsed = new Date(year, month - 1, day);
    if (
      parsed.getFullYear() === year &&
      parsed.getMonth() === month - 1 &&
      parsed.getDate() === day &&
      year >= 1971
    ) {
      return parsed;
    }
    return null;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime()) || parsed.getFullYear() < 1971) {
    return null;
  }
  return parsed;
}

function formatRelativeThaiDate(iso?: string | null): string {
  const date = parseFlexibleDate(iso);
  if (!date) return '—';
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours < 0) {
    return date.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: '2-digit',
    });
  }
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
  const [exporting, setExporting] = useState(false);

  const [loading, setLoading] = useState(true);
  const [apiStatus, setApiStatus] = useState<
    'ok' | 'partial' | 'error' | null
  >(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [overview, setOverview] = useState<GozOverviewResponse | null>(null);
  const [stats, setStats] = useState<DashboardStatsDto | null>(null);
  const [trends, setTrends] = useState<MonthlyTrendDto[]>([]);
  const [topArticles, setTopArticles] = useState<TopArticleDto[]>([]);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [activities, setActivities] = useState<RecentActivityItem[]>([]);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      backendRequest<{ success: boolean; data: GozOverviewResponse }>(
        '/admin/goz-overview',
        {},
        true,
      ),
      aksornsaraApi.getDashboardStats(),
      aksornsaraApi.getMonthlyTrends(),
      aksornsaraApi.getTopArticles(5),
      aksornsaraApi.getCategories(),
    ])
      .then(([gozRes, statsRes, trendsRes, topArticlesRes, categoriesRes]) => {
        if (!active) return;

        let anySucceeded = false;
        const errors: string[] = [];

        const pushError = (reason: unknown, fallback: string) => {
          errors.push(reason instanceof Error ? reason.message : fallback);
        };

        let loadedOverview: GozOverviewResponse | null = null;
        if (gozRes.status === 'fulfilled' && gozRes.value?.data) {
          loadedOverview = gozRes.value.data;
          setOverview(loadedOverview);
          anySucceeded = true;
        } else if (gozRes.status === 'rejected') {
          pushError(gozRes.reason, 'โหลดภาพรวมระบบ ก.อศ. ไม่สำเร็จ');
        }

        if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
          setStats(statsRes.value.data);
          anySucceeded = true;
        } else if (statsRes.status === 'rejected') {
          pushError(statsRes.reason, 'โหลดสถิติบทความไม่สำเร็จ');
        }

        if (
          trendsRes.status === 'fulfilled' &&
          Array.isArray(trendsRes.value?.data) &&
          trendsRes.value.data.length > 0
        ) {
          setTrends(
            trendsRes.value.data.map((m) => ({
              month: m.month,
              label: m.label || m.month,
              views: Number(m.views ?? m.visits ?? 0),
            })),
          );
          anySucceeded = true;
        } else {
          if (trendsRes.status === 'rejected') {
            pushError(trendsRes.reason, 'โหลดแนวโน้มรายเดือนไม่สำเร็จ');
          }
          if (loadedOverview?.monthly_activity?.length) {
            setTrends(
              loadedOverview.monthly_activity.map((m) => ({
                month: m.month,
                label: m.month,
                views: Number(m.count ?? 0),
              })),
            );
          }
        }

        if (
          topArticlesRes.status === 'fulfilled' &&
          Array.isArray(topArticlesRes.value?.data) &&
          topArticlesRes.value.data.length > 0
        ) {
          setTopArticles(
            topArticlesRes.value.data.map((a) => ({
              ...a,
              view_count: Number(a.view_count ?? a.views ?? a.views_count ?? 0),
            })),
          );
          anySucceeded = true;
        } else {
          if (topArticlesRes.status === 'rejected') {
            pushError(topArticlesRes.reason, 'โหลดบทความยอดนิยมไม่สำเร็จ');
          }
          if (loadedOverview?.top_articles?.length) {
            setTopArticles(
              loadedOverview.top_articles.map((a, idx) => ({
                id: a.id || idx + 1,
                title: a.title,
                slug: a.id,
                view_count: Number(a.views ?? 0),
                published_at: a.created_at,
              })),
            );
          }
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
        } else if (categoriesRes.status === 'rejected') {
          pushError(categoriesRes.reason, 'โหลดหมวดหมู่บทความไม่สำเร็จ');
        }

        if (loadedOverview?.recent_audit_logs?.length) {
          setActivities(
            loadedOverview.recent_audit_logs.slice(0, 5).map((log) => ({
              id: log.id,
              type: log.entity_type === 'article' ? 'publish' : 'comment',
              title: log.detail ? `${log.action}: ${log.detail}` : log.action,
              subtitle: `โดย ${log.actor_name}`,
              timestamp: formatRelativeThaiDate(log.created_at),
            })),
          );
        }

        if (anySucceeded && errors.length === 0) {
          setApiStatus('ok');
          setErrorMessage(null);
        } else if (anySucceeded && errors.length > 0) {
          setApiStatus('partial');
          setErrorMessage(errors.join(' • '));
        } else {
          setApiStatus('error');
          setErrorMessage(errors[0] ?? 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
        }
      })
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
    return topArticles.filter((a) => (a.title ?? '').toLowerCase().includes(q));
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

  const { chartPoints, yTicks } = useMemo(() => {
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
    const maxViews = Math.max(
      ...displayMonths.map((m) => Number(m.views ?? m.visits ?? 0)),
      1,
    );
    const chartTop = 30;
    const chartBottom = 165;
    const chartHeight = chartBottom - chartTop;
    const count = displayMonths.length;
    const points = displayMonths.map((item, idx) => {
      const views = Number(item.views ?? item.visits ?? 0);
      const x = count === 1 ? 268 : 64 + (idx * 408) / (count - 1);
      const y =
        views === 0
          ? chartBottom
          : chartBottom - Math.round((views / maxViews) * chartHeight);
      return {
        label: item.label || item.month,
        views,
        x,
        y,
      };
    });
    const tickValues =
      maxViews >= 2 ? [maxViews, Math.round(maxViews / 2), 0] : [1, 0];
    const ticks = tickValues.map((value) => ({
      value,
      y:
        value === 0
          ? chartBottom
          : chartBottom - Math.round((value / maxViews) * chartHeight),
    }));
    return { chartPoints: points, yTicks: ticks };
  }, [trends]);

  const polylineStr = chartPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const polygonStr =
    chartPoints.length > 0
      ? `${polylineStr} ${chartPoints[chartPoints.length - 1].x},165 ${chartPoints[0].x},165`
      : '';

  const totalViews =
    overview?.total_article_views ?? stats?.total_views ?? null;
  const publishedArticles =
    overview?.published_articles ?? stats?.published_articles ?? null;
  const pendingCount =
    overview != null
      ? Number(overview.pending_reviews ?? 0) +
        Number(overview.pending_contacts ?? 0)
      : stats?.pending_comments ?? null;

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      if (API_BASE_URL && auth.currentUser) {
        const token = await auth.currentUser.getIdToken();
        const res = await fetch(`${API_BASE_URL}/admin/goz-overview/export`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `goz-dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
          link.click();
          URL.revokeObjectURL(url);
          return;
        }
      }
    } catch {
      // Fallback to client CSV below
    } finally {
      setExporting(false);
    }

    const rows = [
      ['Metric', 'Value'],
      ['Total Views', String(totalViews ?? 0)],
      ['Published Articles', String(publishedArticles ?? 0)],
      ['Pending Reviews', String(overview?.pending_reviews ?? 0)],
      ['Pending Contacts', String(overview?.pending_contacts ?? 0)],
      ['Total Users', String(overview?.total_users ?? 0)],
      ['Total Professors', String(overview?.total_professors ?? 0)],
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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[#1A1C1C] font-bold text-[30px] sm:text-[34px] leading-tight m-0">
            Dashboard Overview
          </h1>

          <button
            type="button"
            id="btn-export-dashboard"
            disabled={exporting}
            onClick={() => void handleExportCsv()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E57DA5] hover:bg-[#DE5D8F] disabled:opacity-50 text-white font-bold text-[14px] border-none cursor-pointer transition-colors shadow-xs"
          >
            <Download size={16} strokeWidth={2.2} />
            <span>{exporting ? 'กำลังส่งออก...' : 'ส่งออกข้อมูล'}</span>
          </button>
        </div>

        {!loading && errorMessage && (
          <div
            role="status"
            className="flex items-center gap-3 px-4 py-3 rounded-[12px] bg-[#FFF8FA] border border-[#F3C6D7] text-[#545455] text-[14px]"
          >
            <AlertCircle size={18} className="text-[#DE5D8F] shrink-0" />
            <span>
              {apiStatus === 'partial'
                ? `ไม่สามารถดึงข้อมูลบางส่วนจากเซิร์ฟเวอร์ได้ (${errorMessage}) — บางรายการอาจแสดงผลไม่ครบถ้วน`
                : `ยังไม่สามารถดึงข้อมูลสถิติจากเซิร์ฟเวอร์ได้ (${errorMessage}) — ข้อมูลจะแสดงอัตโนมัติเมื่อเข้าสู่ระบบและเชื่อมต่อ Backend API`}
            </span>
          </div>
        )}

        {/* 4 Stat Metric Cards (Figma 7309:24614) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white rounded-[16px] p-5 border border-[#EFEFF1] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between min-h-[126px]">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-[10px] bg-[#FCEFF4] flex items-center justify-center">
                <Eye size={18} color="#DE5D8F" />
              </div>
              {totalViews !== null && totalViews > 0 && (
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
                  : totalViews !== null
                    ? formatCompactCount(totalViews)
                    : '—'}
              </p>
            </div>
          </div>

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
                  : publishedArticles !== null
                    ? publishedArticles.toLocaleString('th-TH')
                    : '—'}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-[16px] p-5 border border-[#EFEFF1] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between min-h-[126px]">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-[10px] bg-[#F5F5F6] flex items-center justify-center">
                <MessageSquare size={18} color="#6D6D6D" />
              </div>
              {pendingCount !== null && pendingCount > 0 && (
                <span className="text-[#137333] bg-[#E6F4EA] px-2.5 py-0.5 rounded-full text-[12px] font-bold">
                  รอตรวจ
                </span>
              )}
            </div>
            <div className="mt-4">
              <p className="text-[#6D6D6D] text-[13px] font-medium m-0">
                {overview ? 'รีวิว & คำร้องรอตรวจ' : 'คอมเมนต์ใหม่'}
              </p>
              <p className="text-[#1A1C1C] font-bold text-[28px] leading-tight m-0 mt-1">
                {loading
                  ? '…'
                  : pendingCount !== null
                    ? pendingCount.toLocaleString('th-TH')
                    : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Middle Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white rounded-[16px] p-6 border border-[#EFEFF1] shadow-[0_4px_16px_rgba(0,0,0,0.05)] flex flex-col">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[#1A1C1C] font-bold text-[20px] m-0">
                  ภาพรวมการเข้าชม
                </h2>
                <p className="text-[#DE5D8F] text-[14px] m-0 mt-0.5">
                  แนวโน้มจำนวนผู้เข้าชมและกิจกรรมรายเดือน
                </p>
              </div>
              <span className="text-[#8B8B8C] text-[12px] font-medium whitespace-nowrap pt-1">
                หน่วย: ครั้ง
              </span>
            </div>

            <div className="w-full relative h-[230px]">
              <svg
                viewBox="0 0 500 192"
                className="w-full h-full overflow-visible"
                preserveAspectRatio="xMidYMid meet"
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

                <line x1="52" y1="30" x2="484" y2="30" stroke="#EFEFF1" />
                <line x1="52" y1="75" x2="484" y2="75" stroke="#EFEFF1" />
                <line x1="52" y1="120" x2="484" y2="120" stroke="#EFEFF1" />
                <line x1="52" y1="165" x2="484" y2="165" stroke="#EFEFF1" />

                {yTicks.map((tick) => (
                  <text
                    key={`ytick-${tick.value}`}
                    x="44"
                    y={tick.y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#8B8B8C"
                  >
                    {formatCompactCount(tick.value)}
                  </text>
                ))}

                {chartPoints.map((pt) => (
                  <text
                    key={`xlabel-${pt.label}`}
                    x={pt.x}
                    y="184"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="bold"
                    fill="#9E4266"
                  >
                    {pt.label}
                  </text>
                ))}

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
                    {chartPoints.map((pt, i) => {
                      const colWidth =
                        chartPoints.length > 1
                          ? 408 / (chartPoints.length - 1)
                          : 408;
                      const tooltipWidth = 132;
                      const tooltipX = Math.min(
                        Math.max(pt.x - tooltipWidth / 2, 54),
                        484 - tooltipWidth,
                      );
                      const tooltipY = Math.max(pt.y - 34, 4);
                      return (
                        <g
                          key={pt.label}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredIndex(i)}
                          onMouseLeave={() => setHoveredIndex(null)}
                        >
                          <title>{`${pt.label}: ${formatCompactCount(pt.views)} ครั้ง`}</title>
                          <rect
                            x={pt.x - colWidth / 2}
                            y="20"
                            width={colWidth}
                            height="145"
                            fill="transparent"
                          />
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={hoveredIndex === i ? 6 : 4}
                            fill="#FFFFFF"
                            stroke="#DE5D8F"
                            strokeWidth="2.5"
                          />
                          {hoveredIndex === i && (
                            <g style={{ pointerEvents: 'none' }}>
                              <rect
                                x={tooltipX}
                                y={tooltipY}
                                width={tooltipWidth}
                                height="24"
                                rx="6"
                                fill="#1A1C1C"
                              />
                              <text
                                x={tooltipX + tooltipWidth / 2}
                                y={tooltipY + 16}
                                textAnchor="middle"
                                fill="#FFFFFF"
                                fontSize="11"
                                fontWeight="bold"
                              >
                                {`${pt.label}: ${formatCompactCount(pt.views)} ครั้ง`}
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}
                  </>
                )}
              </svg>
            </div>
          </div>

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

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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
                          {Number(
                            art.view_count ?? art.views ?? art.views_count ?? 0,
                          ).toLocaleString('th-TH')}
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

          <div className="lg:col-span-4 rounded-[16px] p-6 bg-[#E57DA5] shadow-[0_6px_20px_rgba(229,125,165,0.3)] flex flex-col justify-between text-white min-h-[260px]">
            <div>
              <h2 className="font-bold text-[20px] m-0 text-white">
                สุขภาพของระบบ
              </h2>

              <div className="mt-6 flex flex-col gap-2">
                <div className="flex justify-between text-[13px] font-bold">
                  <span>ผู้ใช้ / อาจารย์ / ชมรม</span>
                  <span>
                    {overview
                      ? `${overview.total_users} / ${overview.total_professors} / ${overview.total_clubs}`
                      : '—'}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/30 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-all"
                    style={{ width: overview ? '100%' : '0%' }}
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <div className="flex justify-between text-[13px] font-bold">
                  <span>คำขอ API</span>
                  <span>
                    {loading
                      ? 'กำลังตรวจสอบ...'
                      : apiStatus === 'ok'
                        ? 'ปกติ'
                        : apiStatus === 'partial'
                          ? 'ผิดพลาดบางส่วน'
                          : 'รอการเชื่อมต่อ'}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/30 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-all"
                    style={{
                      width:
                        apiStatus === 'ok'
                          ? '100%'
                          : apiStatus === 'partial'
                            ? '60%'
                            : '20%',
                    }}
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
