import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Bell,
  BookOpen,
  Bot,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Compass,
  Cpu,
  FileText,
  FlaskConical,
  Globe,
  Kanban,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Map,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Rocket,
  Search,
  Settings,
  Sliders,
  Sun,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import {
  AcademicDocument,
  AppNotificationItem,
  AppView,
  OpportunityApplication,
  StudentProfile,
  ThemeMode,
} from '../../types/elevate';
import { RESEARCH_METHODOLOGY_LESSONS, SAMPLE_OPPORTUNITIES } from '../../data/sampleData';
import {
  HARD_SKILLS_CATALOG,
  LEADERSHIP_CATALOG,
  MANAGEMENT_CATALOG,
  PROBLEM_SOLVING_CHALLENGES,
  SOFT_SKILLS_CATALOG,
} from '../../data/skillsData';
import { getBreadcrumbForPath, VIEW_TO_PATH } from '../../routes';
import { Modal } from '../ui/CommonUI';

interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefixes?: string[];
}

interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'main',
    label: 'MAIN',
    items: [
      { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    id: 'skills',
    label: 'SKILLS & LABS',
    items: [
      {
        id: 'hard-skills',
        label: 'Hard Skills',
        path: '/skills/hard',
        icon: Cpu,
        matchPrefixes: ['/skills/hard'],
      },
      {
        id: 'soft-skills',
        label: 'Soft Skills',
        path: '/skills/soft',
        icon: Users,
        matchPrefixes: ['/skills/soft'],
      },
      {
        id: 'leadership',
        label: 'Leadership',
        path: '/skills/leadership',
        icon: Briefcase,
        matchPrefixes: ['/skills/leadership'],
      },
      {
        id: 'management',
        label: 'Management',
        path: '/skills/management',
        icon: Kanban,
        matchPrefixes: ['/skills/management'],
      },
      {
        id: 'problem-solving',
        label: 'Problem Solving Lab',
        path: '/problem-solving',
        icon: FlaskConical,
        matchPrefixes: ['/problem-solving'],
      },
    ],
  },
  {
    id: 'academic',
    label: 'WRITING & RESEARCH',
    items: [
      {
        id: 'writing-lab',
        label: 'Academic Writing Lab',
        path: '/academic-writing',
        icon: FileText,
        matchPrefixes: ['/academic-writing', '/communication'],
      },
      {
        id: 'research',
        label: 'Research Hub',
        path: '/research',
        icon: BookOpen,
      },
    ],
  },
  {
    id: 'career',
    label: 'CAREER & VENTURE',
    items: [
      {
        id: 'career-dev',
        label: 'Career Development',
        path: '/career',
        icon: Compass,
      },
      {
        id: 'opportunities',
        label: 'Global Opportunities',
        path: '/opportunities',
        icon: Globe,
        matchPrefixes: ['/opportunities', '/tracker'],
      },
      {
        id: 'entrepreneurship',
        label: 'Entrepreneurship',
        path: '/entrepreneurship',
        icon: Rocket,
      },
    ],
  },
  {
    id: 'ai',
    label: 'DRAFT REVIEW',
    items: [{ id: 'ai-mentor', label: 'AI Mentor', path: '/ai-mentor', icon: Bot }],
  },
  {
    id: 'progress',
    label: 'MY PROGRESS',
    items: [
      { id: 'roadmap', label: 'Personal Roadmap', path: '/roadmap', icon: Map },
      { id: 'achievements', label: 'My Achievements', path: '/achievements', icon: Award },
    ],
  },
  {
    id: 'settings',
    label: 'SETTINGS',
    items: [
      { id: 'profile', label: 'My Profile', path: '/profile', icon: UserCircle },
      { id: 'settings', label: 'Preferences', path: '/settings', icon: Sliders },
    ],
  },
];

interface AppShellProps {
  onNavigate: (view: AppView) => void;
  profile: StudentProfile;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSignOut: () => void;
  documents: AcademicDocument[];
  applications: OpportunityApplication[];
  notifications: AppNotificationItem[];
  onMarkAllNotificationsRead: () => void;
  onOpenDocument: (docId: string) => void;
  isGuestMode: boolean;
  emailUnverified: boolean;
  children: React.ReactNode;
}

export function AppShell({
  onNavigate,
  profile,
  theme,
  onToggleTheme,
  onSignOut,
  documents,
  applications,
  notifications,
  onMarkAllNotificationsRead,
  onOpenDocument,
  isGuestMode,
  emailUnverified,
  children,
}: AppShellProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    main: true,
    skills: true,
    academic: true,
    career: true,
    ai: true,
    progress: true,
    settings: true,
  });

  const isItemActive = (item: NavItem) => {
    if (location.pathname === item.path) return true;
    if (item.matchPrefixes) {
      return item.matchPrefixes.some((prefix) => location.pathname.startsWith(prefix));
    }
    return false;
  };

  useEffect(() => {
    const activeGroup = NAV_GROUPS.find((g) => g.items.some(isItemActive));
    if (activeGroup) {
      setExpandedGroups((prev) => ({ ...prev, [activeGroup.id]: true }));
    }
  }, [location.pathname]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const allSkills = [
      ...HARD_SKILLS_CATALOG,
      ...SOFT_SKILLS_CATALOG,
      ...LEADERSHIP_CATALOG,
      ...MANAGEMENT_CATALOG,
    ];
    if (!q) {
      return {
        skills: allSkills.slice(0, 4),
        challenges: PROBLEM_SOLVING_CHALLENGES.slice(0, 2),
        docs: documents.slice(0, 2),
        opps: SAMPLE_OPPORTUNITIES.slice(0, 2),
        apps: applications.slice(0, 2),
        lessons: RESEARCH_METHODOLOGY_LESSONS.slice(0, 2),
      };
    }
    return {
      skills: allSkills.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.dimension.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q)
      ),
      challenges: PROBLEM_SOLVING_CHALLENGES.filter(
        (c) => c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
      ),
      docs: documents.filter(
        (d) => d.title.toLowerCase().includes(q) || d.docType.toLowerCase().includes(q)
      ),
      apps: applications.filter(
        (a) => a.company.toLowerCase().includes(q) || a.position.toLowerCase().includes(q)
      ),
      opps: SAMPLE_OPPORTUNITIES.filter(
        (o) =>
          o.title.toLowerCase().includes(q) ||
          o.organization.toLowerCase().includes(q) ||
          o.category.toLowerCase().includes(q) ||
          o.country.toLowerCase().includes(q)
      ),
      lessons: RESEARCH_METHODOLOGY_LESSONS.filter((l) => l.title.toLowerCase().includes(q)),
    };
  }, [searchQuery, documents, applications]);

  const initials =
    profile.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join('') || 'ES';

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const breadcrumb = getBreadcrumbForPath(location.pathname);

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#D2E2EF] dark:border-[#26425E] shrink-0">
        <Link
          to="/dashboard"
          onClick={() => mobile && setMobileOpen(false)}
          className="font-display text-lg font-extrabold tracking-tight text-[#17324D] dark:text-[#EAF2FA] whitespace-nowrap shrink-0 flex items-center gap-2.5"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#17324D] via-[#285F91] to-[#367FB8] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 shadow-sm">
            ES
          </span>
          {(!collapsed || mobile) && <span>EngiShape</span>}
        </Link>

        {!mobile && (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-[#71869A] hover:text-[#17324D] dark:text-[#98B0C7] dark:hover:text-white hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] transition-colors"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        )}
        {mobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-[#71869A] hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-3.5" aria-label="Workspace Navigation">
        {NAV_GROUPS.map((group) => {
          const isOpen = collapsed && !mobile ? true : Boolean(expandedGroups[group.id]);
          return (
            <div key={group.id}>
              {(!collapsed || mobile) && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-2.5 py-1 mb-1 text-[10px] font-bold tracking-wider text-[#71869A] dark:text-[#98B0C7] hover:text-[#17324D] dark:hover:text-white transition-colors"
                >
                  <span>{group.label}</span>
                  {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              )}

              {isOpen && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isItemActive(item);
                    return (
                      <Link
                        key={item.id}
                        to={item.path}
                        onClick={() => mobile && setMobileOpen(false)}
                        title={collapsed && !mobile ? item.label : undefined}
                        className={`relative w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13px] transition-colors whitespace-nowrap ${
                          active
                            ? 'text-[#17324D] dark:text-white font-semibold'
                            : 'font-medium text-[#243B53] dark:text-[#CBDCEE] hover:text-[#17324D] dark:hover:text-white hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={mobile ? 'sidebar-mobile-active-pill' : 'sidebar-active-pill'}
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-lg bg-[#E6F1FA] dark:bg-[#285F91]/45 border border-[#5BA8E0]/45"
                          />
                        )}
                        <Icon
                          className={`relative z-10 w-4 h-4 shrink-0 transition-colors ${
                            active ? 'text-[#367FB8] dark:text-[#5BA8E0]' : 'text-[#71869A] dark:text-[#98B0C7]'
                          }`}
                        />
                        {(!collapsed || mobile) && (
                          <span className="relative z-10 truncate">{item.label}</span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/70 dark:bg-[#132538]/80 shrink-0 space-y-2">
        <Link
          to="/profile"
          onClick={() => mobile && setMobileOpen(false)}
          title={collapsed && !mobile ? profile.fullName : undefined}
          className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#172C42] transition-colors"
        >
          <span className="w-8 h-8 rounded-lg bg-[#17324D] dark:bg-[#367FB8] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {initials}
          </span>
          {(!collapsed || mobile) && (
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#17324D] dark:text-[#EAF2FA] truncate">
                {profile.fullName}
              </p>
              <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7] truncate">
                {profile.specialization || 'Engineering Student'}
              </p>
            </div>
          )}
        </Link>

        <div className={`flex ${collapsed && !mobile ? 'flex-col items-center gap-1' : 'items-center gap-1.5'}`}>
          <Link
            to="/settings"
            onClick={() => mobile && setMobileOpen(false)}
            title="Account settings"
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-[11px] font-semibold text-[#243B53] dark:text-[#CBDCEE] hover:text-[#367FB8] dark:hover:text-white transition-colors whitespace-nowrap"
          >
            <Settings className="w-3.5 h-3.5 shrink-0" />
            {(!collapsed || mobile) && <span>Account</span>}
          </Link>

          <button
            type="button"
            onClick={() => {
              if (mobile) setMobileOpen(false);
              onSignOut();
            }}
            title={isGuestMode ? 'Exit Preview' : 'Logout'}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-[11px] font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {(!collapsed || mobile) && <span>Logout</span>}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#E6F1FA] dark:bg-[#0D1B2A] text-[#243B53] dark:text-[#EAF2FA]">
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-white dark:bg-[#172C42] border-r border-[#D2E2EF] dark:border-[#26425E] transition-all duration-200 sticky top-0 h-screen ${
          collapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-[#17324D]/60 backdrop-blur-[2px]"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              className="relative w-72 max-w-[84vw] bg-white dark:bg-[#172C42] h-full border-r border-[#D2E2EF] dark:border-[#26425E] z-10 shadow-xl"
            >
              <SidebarContent mobile />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white/95 dark:bg-[#172C42]/95 backdrop-blur border-b border-[#D2E2EF] dark:border-[#26425E] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-[#243B53] dark:text-[#CBDCEE] hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650]"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              <Link
                to="/dashboard"
                className="text-[#71869A] dark:text-[#98B0C7] hover:text-[#17324D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 hidden sm:inline"
              >
                EngiShape
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[#71869A] shrink-0 hidden sm:inline" />
              <span className="text-[#71869A] dark:text-[#98B0C7] whitespace-nowrap shrink-0 hidden md:inline">
                {breadcrumb.category}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-[#71869A] shrink-0 hidden md:inline" />
              {breadcrumb.detailLabel && breadcrumb.parentPath ? (
                <>
                  <Link
                    to={breadcrumb.parentPath}
                    className="text-[#71869A] dark:text-[#98B0C7] hover:text-[#17324D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    {breadcrumb.title}
                  </Link>
                  <ChevronRight className="w-3.5 h-3.5 text-[#71869A] shrink-0" />
                  <span className="font-semibold text-[#17324D] dark:text-white truncate">
                    {breadcrumb.detailLabel}
                  </span>
                </>
              ) : (
                <span className="font-semibold text-[#17324D] dark:text-white truncate">
                  {breadcrumb.title}
                </span>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-xs text-[#71869A] dark:text-[#98B0C7] hover:text-[#17324D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-2 rounded-lg text-[#243B53] dark:text-[#CBDCEE] hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-lg text-[#243B53] dark:text-[#CBDCEE] hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#367FB8]" />
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl shadow-xl overflow-hidden z-40 origin-top-right"
                  >
                    <div className="px-4 py-3 border-b border-[#D2E2EF] dark:border-[#26425E] flex items-center justify-between bg-[#F1F6FC] dark:bg-[#132538]">
                      <span className="text-xs font-semibold text-[#17324D] dark:text-white">
                        Notifications ({unreadCount})
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllNotificationsRead}
                          className="text-[11px] font-medium text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#D2E2EF]/60 dark:divide-[#26425E]">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-[#71869A] text-center">No alerts right now.</p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              if (n.targetView) onNavigate(n.targetView);
                              setNotifOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] transition-colors ${
                              n.read ? 'opacity-70' : ''
                            }`}
                          >
                            <p className="text-xs font-semibold text-[#17324D] dark:text-white">
                              {n.title}
                            </p>
                            <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7] mt-0.5 leading-relaxed">
                              {n.detail}
                            </p>
                            <span className="text-[10px] text-[#71869A] mt-1 block">{n.timeLabel}</span>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {(isGuestMode || emailUnverified) && (
          <div className="bg-[#F1F6FC] dark:bg-[#132538] border-b border-[#D2E2EF] dark:border-[#26425E] px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#17324D] dark:text-[#CBDCEE]">
              {isGuestMode
                ? 'Preview Session: your progress is saved locally in this browser. Sign in with Google to sync across devices.'
                : 'Verify your email address (or sign in with Google) to enable cloud sync across devices.'}
            </span>
            <button
              type="button"
              onClick={() => navigate('/auth')}
              className="font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline whitespace-nowrap shrink-0"
            >
              Connect Account
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>

      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search EngiShape Workspace"
        subtitle="Jump directly to courses, problem-solving challenges, documents, or opportunities"
        maxWidth="xl"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#71869A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Python, Leadership, Management, IEEE, Erasmus+, Writing..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
            />
          </div>

          <div className="space-y-4 max-h-[55vh] overflow-y-auto">
            {searchResults.skills.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#71869A] mb-1.5">Skills &amp; Courses</p>
                <div className="space-y-1">
                  {searchResults.skills.slice(0, 5).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        const base =
                          s.dimension === 'Hard Skills'
                            ? '/skills/hard'
                            : s.dimension === 'Soft Skills'
                            ? '/skills/soft'
                            : s.dimension === 'Management'
                            ? '/skills/management'
                            : '/skills/leadership';
                        navigate(`${base}/${s.id}`);
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] text-sm"
                    >
                      <span className="font-medium text-[#17324D] dark:text-white truncate">{s.name}</span>
                      <span className="text-xs text-[#367FB8] dark:text-[#5BA8E0] ml-3 shrink-0">{s.dimension}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.challenges.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#71869A] mb-1.5">Problem Solving Lab</p>
                <div className="space-y-1">
                  {searchResults.challenges.slice(0, 4).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        navigate(`/problem-solving/${c.id}`);
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] text-sm"
                    >
                      <span className="font-medium text-[#17324D] dark:text-white truncate flex items-center gap-2">
                        <Lightbulb className="w-3.5 h-3.5 text-[#367FB8]" />
                        {c.title}
                      </span>
                      <span className="text-xs text-[#71869A] ml-3 shrink-0">{c.category}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.docs.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#71869A] mb-1.5">Academic Documents</p>
                <div className="space-y-1">
                  {searchResults.docs.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        onOpenDocument(d.id);
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] text-sm"
                    >
                      <span className="font-medium text-[#17324D] dark:text-white truncate">{d.title}</span>
                      <span className="text-xs text-[#71869A] ml-3 shrink-0">{d.docType}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.opps.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#71869A] mb-1.5">Global Opportunities</p>
                <div className="space-y-1">
                  {searchResults.opps.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => {
                        navigate(VIEW_TO_PATH.opportunities);
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] text-sm"
                    >
                      <span className="font-medium text-[#17324D] dark:text-white truncate">{o.title}</span>
                      <span className="text-xs text-[#71869A] ml-3 shrink-0">{o.country}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.apps.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#71869A] mb-1.5">Tracked Applications</p>
                <div className="space-y-1">
                  {searchResults.apps.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        navigate(VIEW_TO_PATH.tracker);
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] text-sm"
                    >
                      <span className="font-medium text-[#17324D] dark:text-white truncate">
                        {a.company} — {a.position}
                      </span>
                      <span className="text-xs text-[#71869A] ml-3 shrink-0">{a.status}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.lessons.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#71869A] mb-1.5">Research Methodology</p>
                <div className="space-y-1">
                  {searchResults.lessons.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => {
                        navigate(VIEW_TO_PATH.research);
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] text-sm"
                    >
                      <span className="font-medium text-[#17324D] dark:text-white truncate">
                        {l.number}. {l.title}
                      </span>
                      <span className="text-xs text-[#71869A] ml-3 shrink-0">Lesson</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
