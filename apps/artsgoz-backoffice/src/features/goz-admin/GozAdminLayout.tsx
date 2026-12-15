import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { logout } from '@base-components';
import {
  LayoutGrid,
  UserRound,
  FileText,
  LogOut,
  Search,
  Menu,
  X,
  BookOpenText,
  ClipboardList,
  Briefcase,
  Home,
  GraduationCap,
  Users2,
  Info,
  ChevronDown,
  type LucideIcon,
} from 'lucide-react';
import logoGoz from '../../assets/logo_goz.png';

interface GozAdminLayoutProps {
  children: ReactNode;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  showTopSearch?: boolean;
}

interface SidebarSubItem {
  id: string;
  label: string;
  path: string;
  isActive: (pathname: string, search: string) => boolean;
}

interface SidebarContentGroup {
  id: string;
  icon: LucideIcon;
  label: string;
  path?: string;
  isActive?: (pathname: string, search: string) => boolean;
  children?: SidebarSubItem[];
}

export function GozAdminLayout({
  children,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'ค้นหา...',
  showTopSearch = true,
}: GozAdminLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    {
      id: 'dashboard',
      icon: LayoutGrid,
      label: 'Dashboard Overview',
      path: '/admin',
      isActive: (pathname: string) =>
        pathname === '/admin' ||
        pathname === '/admin/dashboard' ||
        pathname === '/dashboard',
    },
    {
      id: 'users',
      icon: UserRound,
      label: 'User Management',
      path: '/admin/users',
      isActive: (pathname: string) => pathname === '/admin/users',
    },
    {
      id: 'audit-log',
      icon: FileText,
      label: 'Audit Log',
      path: '/admin/audit-log',
      isActive: (pathname: string) => pathname === '/admin/audit-log',
    },
  ];

  const contentGroups: SidebarContentGroup[] = [
    {
      id: 'homepage',
      icon: Home,
      label: 'หน้าแรก',
      children: [
        {
          id: 'calendar',
          label: 'ปฏิทินกิจกรรม',
          path: '/admin/calendar',
          isActive: (p) => p === '/admin/calendar',
        },
        {
          id: 'banners',
          label: 'แบนเนอร์หน้าแรก',
          path: '/admin/banners',
          isActive: (p) => p === '/admin/banners',
        },
      ],
    },
    {
      id: 'internships',
      icon: Briefcase,
      label: 'ฝึกงาน',
      children: [
        {
          id: 'internships-open',
          label: 'งานฝึกงานที่เปิดรับ',
          path: '/admin/internships',
          isActive: (p) => p === '/admin/internships',
        },
        {
          id: 'internships-reviews',
          label: 'รีวิวฝึกงาน (Approval)',
          path: '/admin/reviews',
          isActive: (p) => p === '/admin/reviews',
        },
      ],
    },
    {
      id: 'academic',
      icon: GraduationCap,
      label: 'วิชาการ',
      children: [
        {
          id: 'professors',
          label: 'ข้อมูลอาจารย์',
          path: '/admin/professors',
          isActive: (p) => p === '/admin/professors',
        },
        {
          id: 'documents',
          label: 'เอกสารและแบบฟอร์ม',
          path: '/admin/forms-curriculum?tab=documents',
          isActive: (p, s) =>
            p === '/admin/forms-curriculum' && !s.includes('tab=curriculum'),
        },
        {
          id: 'curriculum',
          label: 'หลักสูตรและสาขาวิชา',
          path: '/admin/forms-curriculum?tab=curriculum',
          isActive: (p, s) =>
            p === '/admin/forms-curriculum' && s.includes('tab=curriculum'),
        },
      ],
    },
    {
      id: 'clubs',
      icon: Users2,
      label: 'ชมรม',
      path: '/admin/clubs',
      isActive: (p) => p === '/admin/clubs',
    },
    {
      id: 'about-reports',
      icon: Info,
      label: 'เกี่ยวกับ ก.อศ. & คำร้อง',
      children: [
        {
          id: 'about',
          label: 'เนื้อหาเกี่ยวกับ ก.อศ.',
          path: '/admin/about-reports?tab=about',
          isActive: (p, s) =>
            p === '/admin/about-reports' &&
            !s.includes('tab=reports') &&
            !s.includes('tab=faq'),
        },
        {
          id: 'reports',
          label: 'คำร้องและแจ้งปัญหา',
          path: '/admin/about-reports?tab=reports',
          isActive: (p, s) =>
            p === '/admin/about-reports' && s.includes('tab=reports'),
        },
        {
          id: 'faq',
          label: 'จัดการคำถามที่พบบ่อย (FAQ)',
          path: '/admin/about-reports?tab=faq',
          isActive: (p, s) =>
            p === '/admin/about-reports' && s.includes('tab=faq'),
        },
      ],
    },
  ];

  // Auto-open the dropdown group that contains the active route
  const getInitialOpenGroups = () => {
    const open: Record<string, boolean> = {};
    contentGroups.forEach((group) => {
      if (
        group.children?.some((child) =>
          child.isActive(location.pathname, location.search),
        )
      ) {
        open[group.id] = true;
      }
    });
    return open;
  };

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(
    getInitialOpenGroups,
  );

  useEffect(() => {
    contentGroups.forEach((group) => {
      if (
        group.children?.some((child) =>
          child.isActive(location.pathname, location.search),
        )
      ) {
        setOpenGroups((prev) =>
          prev[group.id] ? prev : { ...prev, [group.id]: true },
        );
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const moduleLinks = [
    {
      id: 'aksornsara',
      icon: BookOpenText,
      label: 'บทความ อักษรสารา',
      path: '/aksornsara',
    },
    {
      id: 'yellow-card',
      icon: ClipboardList,
      label: 'ใบเหลือง-ใบฟ้า',
      path: '/yellow-card/backoffice',
    },
  ];

  const handleSignOut = async () => {
    try {
      await logout();
    } catch {
      // Ignore logout failure in local preview mode
    }
    navigate('/admin');
  };

  const renderSidebarContent = (onItemClick?: () => void) => (
    <div
      className="flex flex-col h-full justify-between"
      style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
    >
      {/* Top Brand Header */}
      <div
        className="flex items-center gap-3 px-5 py-5 cursor-pointer shrink-0 border-b border-[#F2F2F4]"
        onClick={() => {
          navigate('/admin');
          onItemClick?.();
        }}
      >
        <img
          src={logoGoz}
          alt="Arts Student Committee Logo"
          className="w-10 h-10 object-contain shrink-0"
        />
        <div className="flex flex-col">
          <span className="font-bold text-[#1A1C1C] text-[15px] leading-tight">
            คณะกรรมการ
          </span>
          <span className="font-bold text-[#1A1C1C] text-[15px] leading-tight">
            นิสิตอักษรศาสตร์
          </span>
        </div>
      </div>

      {/* Scrollable Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-4">
        {/* Core Admin Items */}
        <nav className="flex flex-col gap-0.5" aria-label="GOZ Admin">
          {navItems.map((item) => {
            const active = item.isActive(location.pathname);
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                id={`sidebar-admin-${item.id}`}
                onClick={() => {
                  navigate(item.path);
                  onItemClick?.();
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-[10px] text-[14px] border-none cursor-pointer transition-colors text-left ${
                  active
                    ? 'bg-[#F5F5F6] text-[#1A1C1C] font-bold'
                    : 'bg-transparent text-[#545455] font-medium hover:bg-[#F5F5F6] hover:text-[#1A1C1C]'
                }`}
              >
                <Icon
                  size={18}
                  color={active ? '#DE5D8F' : '#545455'}
                  strokeWidth={active ? 2.2 : 1.75}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Content Management with Sidebar Dropdown Submenus */}
        <div className="pt-3 border-t border-[#F0F0F0]">
          <p className="px-3.5 mb-1.5 text-[11px] font-bold text-[#8B8B8C] uppercase tracking-wider m-0">
            จัดการเนื้อหาหน้าบ้าน
          </p>
          <nav className="flex flex-col gap-0.5" aria-label="Content Management">
            {contentGroups.map((group) => {
              const Icon = group.icon;
              const hasChildren = Boolean(group.children?.length);
              const isOpen = Boolean(openGroups[group.id]);
              const isGroupActive = hasChildren
                ? Boolean(
                    group.children?.some((c) =>
                      c.isActive(location.pathname, location.search),
                    ),
                  )
                : Boolean(
                    group.isActive?.(location.pathname, location.search),
                  );

              return (
                <div key={group.id} className="flex flex-col">
                  <button
                    type="button"
                    id={`sidebar-admin-${group.id}`}
                    aria-expanded={hasChildren ? isOpen : undefined}
                    onClick={() => {
                      if (hasChildren) {
                        toggleGroup(group.id);
                      } else if (group.path) {
                        navigate(group.path);
                        onItemClick?.();
                      }
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-[10px] text-[14px] border-none cursor-pointer transition-colors text-left ${
                      isGroupActive && !hasChildren
                        ? 'bg-[#F5F5F6] text-[#1A1C1C] font-bold'
                        : isGroupActive
                          ? 'bg-transparent text-[#1A1C1C] font-bold hover:bg-[#F5F5F6]'
                          : 'bg-transparent text-[#545455] font-medium hover:bg-[#F5F5F6] hover:text-[#1A1C1C]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        size={18}
                        color={isGroupActive ? '#DE5D8F' : '#6D6D6D'}
                        strokeWidth={isGroupActive ? 2.2 : 1.75}
                        className="shrink-0"
                      />
                      <span className="truncate">{group.label}</span>
                    </span>

                    {hasChildren && (
                      <ChevronDown
                        size={15}
                        className={`shrink-0 text-[#8B8B8C] transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#1A1C1C]' : ''
                        }`}
                      />
                    )}
                  </button>

                  {/* Nested Dropdown Submenu */}
                  {hasChildren && isOpen && (
                    <div className="ml-6 pl-3 mt-0.5 mb-1 border-l border-[#E5E5E7] flex flex-col gap-0.5">
                      {(group.children ?? []).map((sub) => {
                        const subActive = sub.isActive(
                          location.pathname,
                          location.search,
                        );
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            id={`sidebar-admin-sub-${sub.id}`}
                            onClick={() => {
                              navigate(sub.path);
                              onItemClick?.();
                            }}
                            className={`w-full text-left px-3 py-1.5 rounded-[8px] text-[13.5px] border-none cursor-pointer transition-colors ${
                              subActive
                                ? 'bg-[#F5F5F6] text-[#DE5D8F] font-bold'
                                : 'bg-transparent text-[#545455] font-medium hover:bg-[#F5F5F6] hover:text-[#1A1C1C]'
                            }`}
                          >
                            {sub.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Connected Backoffice Sub-Modules */}
        <div className="pt-3 border-t border-[#F0F0F0]">
          <p className="px-3.5 mb-1.5 text-[11px] font-bold text-[#8B8B8C] uppercase tracking-wider m-0">
            ระบบย่อยอื่น ๆ
          </p>
          <div className="flex flex-col gap-0.5">
            {moduleLinks.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    navigate(mod.path);
                    onItemClick?.();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2 rounded-[10px] text-[14px] font-medium bg-transparent text-[#545455] hover:bg-[#F5F5F6] hover:text-[#1A1C1C] border-none cursor-pointer transition-colors text-left"
                >
                  <Icon size={18} color="#6D6D6D" strokeWidth={1.75} />
                  <span className="truncate">{mod.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom: Sign out */}
      <div className="p-3 border-t border-[#F0F0F0] shrink-0">
        <button
          type="button"
          id="sidebar-admin-signout"
          onClick={() => {
            void handleSignOut();
            onItemClick?.();
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-[14px] font-medium text-[#545455] hover:text-[#1A1C1C] hover:bg-[#F5F5F6] bg-transparent border-none cursor-pointer transition-colors"
        >
          <LogOut size={18} color="#545455" strokeWidth={1.75} />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="flex flex-col md:flex-row min-h-screen bg-[#FAFAFB]"
      style={{ fontFamily: 'ChulaCharasNew, sans-serif' }}
    >
      {/* Desktop Sidebar */}
      <aside
        className="hidden md:flex shrink-0 flex-col h-screen sticky top-0 z-30 bg-white border-r border-[#ECECEC] shadow-[2px_0_12px_rgba(0,0,0,0.03)] select-none"
        style={{ width: 256 }}
      >
        {renderSidebarContent()}
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-30 bg-white border-b border-[#ECECEC] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 rounded-lg text-[#1A1C1C] hover:bg-[#F5F5F6] border-none bg-transparent cursor-pointer"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate('/admin')}
          >
            <img src={logoGoz} alt="Logo" className="w-8 h-8 object-contain" />
            <span className="font-bold text-[#1A1C1C] text-[16px]">
              ก.อศ. Backoffice
            </span>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[276px] h-full bg-white shadow-2xl flex flex-col">
            <div className="flex justify-end px-4 pt-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-full text-[#1A1C1C] hover:bg-[#F5F5F6] border-none bg-transparent cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              {renderSidebarContent(() => setMobileMenuOpen(false))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {showTopSearch && (
          <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm px-4 md:px-10 pt-5 pb-2 flex items-center">
            <div className="w-full max-w-[680px] relative">
              <input
                type="text"
                value={searchValue || ''}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full h-11 pl-5 pr-11 rounded-full border border-[#8B8B8C] bg-white text-[#1A1C1C] placeholder:text-[#8B8B8C] text-[15px] outline-none transition-all focus:border-[#DE5D8F]"
              />
              <Search
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1A1C1C] pointer-events-none"
              />
            </div>
          </header>
        )}

        <main className="flex-1 px-4 md:px-10 py-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default GozAdminLayout;
