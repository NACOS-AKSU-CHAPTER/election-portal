import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Bell,
  ChevronLeft,
  ChevronRight,
  LogOut,
  LucideIcon,
  Menu,
  Search,
  X,
} from "lucide-react";
import { useElection } from "@/context/ElectionContext";

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
}

interface DashboardShellProps {
  portalTitle: string;
  portalSubtitle: string;
  portalIcon: LucideIcon;
  variant: "elcom" | "candidate" | "admin";
  navItems: DashboardNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  userName: string;
  userRole: string;
  userAvatarUrl?: string;
  onSignOut: () => void;
  topBarStatus?: React.ReactNode;
  topBarActions?: React.ReactNode;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  portalTitle,
  portalSubtitle,
  portalIcon: PortalIcon,
  variant,
  navItems,
  activeTab,
  onSelectTab,
  userName,
  userRole,
  userAvatarUrl,
  onSignOut,
  topBarStatus,
  topBarActions,
  children,
}) => {
  const { auditLogs } = useElection();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");

  const activeNav = navItems.find((i) => i.id === activeTab);

  // Ctrl+K / Cmd+K quick navigation palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setCmdOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isDarkSidebar = variant === "elcom" || variant === "admin";
  const sidebarBg =
    variant === "admin"
      ? "bg-[#072614] text-white border-r border-emerald-950"
      : variant === "elcom"
      ? "bg-primary text-white border-r border-primary/80"
      : "bg-white text-foreground border-r border-border";

  const initials = userName
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const filteredCmdItems = navItems.filter((item) =>
    item.label.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  const renderSidebarContent = (isCompact: boolean) => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div
        className={`h-16 px-4 flex items-center justify-between border-b ${
          isDarkSidebar ? "border-white/10" : "border-border"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
              isDarkSidebar
                ? "bg-white/15 text-white border border-white/20"
                : "bg-primary text-white"
            }`}
          >
            <PortalIcon className="h-5 w-5" />
          </div>
          {!isCompact && (
            <div className="leading-tight min-w-0">
              <div className="font-extrabold text-sm truncate">{portalTitle}</div>
              <div
                className={`text-[11px] truncate ${
                  isDarkSidebar ? "text-white/70" : "text-muted-foreground"
                }`}
              >
                {portalSubtitle}
              </div>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className={`lg:hidden p-1.5 rounded-lg ${
            isDarkSidebar ? "hover:bg-white/10 text-white" : "hover:bg-muted text-foreground"
          }`}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-2.5 py-5 space-y-1">
        {!isCompact && (
          <div
            className={`px-3 pb-2 text-[10px] font-bold uppercase tracking-wider ${
              isDarkSidebar ? "text-white/55" : "text-muted-foreground"
            }`}
          >
            Workspace
          </div>
        )}
        {navItems.map(({ id, label, icon: Icon, badge }) => {
          const active = id === activeTab;
          return (
            <button
              key={id}
              type="button"
              title={isCompact ? label : undefined}
              onClick={() => {
                onSelectTab(id);
                setMobileOpen(false);
              }}
              className={`relative w-full flex items-center ${
                isCompact ? "justify-center px-2" : "justify-between px-3"
              } gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                active
                  ? isDarkSidebar
                    ? "bg-white text-primary shadow-sm"
                    : "bg-primary text-white shadow-sm"
                  : isDarkSidebar
                  ? "text-white/80 hover:bg-white/10 hover:text-white"
                  : "text-foreground/80 hover:bg-secondary hover:text-primary"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                {!isCompact && <span className="truncate">{label}</span>}
              </span>
              {!isCompact && badge !== undefined && (
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                    active
                      ? isDarkSidebar
                        ? "bg-primary/10 text-primary"
                        : "bg-white/20 text-white"
                      : isDarkSidebar
                      ? "bg-white/15 text-white"
                      : "bg-secondary text-primary"
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Quick Link */}
        <div className="pt-6 space-y-1">
          {!isCompact && (
            <div
              className={`px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider ${
                isDarkSidebar ? "text-white/55" : "text-muted-foreground"
              }`}
            >
              Public Site
            </div>
          )}
          <Link
            to="/"
            title={isCompact ? "Back to Voting Portal" : undefined}
            className={`flex items-center ${
              isCompact ? "justify-center px-2" : "px-3"
            } gap-2.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              isDarkSidebar
                ? "text-white/75 hover:bg-white/10 hover:text-white"
                : "text-muted-foreground hover:bg-secondary hover:text-primary"
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            {!isCompact && <span>Back to Voting Portal</span>}
          </Link>
        </div>
      </div>

      {/* Collapse Toggle (Desktop) */}
      <div className="hidden lg:flex justify-end px-3 pb-2">
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={`p-1.5 rounded-lg transition-colors ${
            isDarkSidebar
              ? "hover:bg-white/10 text-white/70 hover:text-white"
              : "hover:bg-secondary text-muted-foreground hover:text-primary"
          }`}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Signed-in User Footer */}
      <div className={`p-3 border-t ${isDarkSidebar ? "border-white/10" : "border-border"}`}>
        <div
          className={`p-2 rounded-xl flex items-center ${
            isCompact ? "justify-center flex-col gap-2" : "justify-between gap-2"
          } ${isDarkSidebar ? "bg-white/10" : "bg-secondary/70"}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {userAvatarUrl ? (
              <img
                src={userAvatarUrl}
                alt={userName}
                className="h-8 w-8 rounded-lg object-cover shrink-0"
              />
            ) : (
              <div
                className={`h-8 w-8 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 ${
                  isDarkSidebar ? "bg-white text-primary" : "bg-primary text-white"
                }`}
              >
                {initials}
              </div>
            )}
            {!isCompact && (
              <div className="leading-tight min-w-0">
                <div className="text-xs font-bold truncate">{userName}</div>
                <div
                  className={`text-[10px] truncate ${
                    isDarkSidebar ? "text-white/70" : "text-muted-foreground"
                  }`}
                >
                  {userRole}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onSignOut}
            title="Sign Out"
            className={`p-1.5 rounded-lg transition-colors shrink-0 ${
              isDarkSidebar
                ? "hover:bg-white/15 text-white/80 hover:text-white"
                : "hover:bg-white text-muted-foreground hover:text-destructive"
            }`}
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#fafafa]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col shrink-0 sticky top-0 h-screen transition-all duration-300 ${
          collapsed ? "w-20" : "w-64"
        } ${sidebarBg}`}
      >
        {renderSidebarContent(collapsed)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-sm flex"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className={`w-72 max-w-[85vw] h-full ${sidebarBg}`}
              onClick={(e) => e.stopPropagation()}
            >
              {renderSidebarContent(false)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area with Dedicated Top Bar */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-border px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-border text-primary hover:bg-secondary"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="leading-tight min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-primary">
                {portalTitle}
              </div>
              <h1 className="text-base sm:text-lg font-extrabold text-foreground truncate">
                {activeNav?.label || portalTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Quick Search / Command Trigger */}
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-muted/40 hover:border-primary/40 text-xs text-muted-foreground transition-colors"
            >
              <Search className="h-3.5 w-3.5 text-primary" />
              <span>Jump to...</span>
              <kbd className="font-mono text-[10px] bg-white px-1.5 py-0.5 rounded border border-border">
                Ctrl K
              </kbd>
            </button>

            {topBarStatus && <div className="hidden xl:flex items-center">{topBarStatus}</div>}

            {/* Live Activity Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-xl border border-border bg-white hover:border-primary/40 text-foreground hover:text-primary transition-colors"
                title="Recent Activity"
              >
                <Bell className="h-4 w-4" />
                {auditLogs.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary" />
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    className="absolute right-0 mt-2 w-80 bg-white border border-border rounded-2xl shadow-xl p-4 z-50 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-foreground">
                        Recent Electoral Activity
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-[11px] text-muted-foreground hover:text-primary"
                      >
                        Close
                      </button>
                    </div>
                    <div className="divide-y divide-border max-h-64 overflow-y-auto">
                      {auditLogs.slice(0, 6).map((log) => (
                        <div key={log.id} className="py-2.5 text-xs space-y-0.5">
                          <div className="font-mono text-[10px] font-bold text-primary">
                            {log.action}
                          </div>
                          <div className="text-foreground leading-snug">{log.details}</div>
                          <div className="text-[10px] text-muted-foreground">
                            {log.actor} • {new Date(log.created_at).toLocaleTimeString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {topBarActions}
          </div>
        </header>

        {/* Animated Workspace Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="space-y-6"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Ctrl+K Command Palette Modal */}
      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-start justify-center pt-24 p-4"
            onClick={() => setCmdOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              className="w-full max-w-md bg-white border border-border rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border">
                <Search className="h-4 w-4 text-primary" />
                <input
                  autoFocus
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder="Jump to workspace section..."
                  className="flex-1 text-sm focus:outline-none bg-transparent"
                />
                <button
                  onClick={() => setCmdOpen(false)}
                  className="text-[11px] font-mono text-muted-foreground px-1.5 py-0.5 rounded bg-muted"
                >
                  ESC
                </button>
              </div>
              <div className="p-2 space-y-1 max-h-72 overflow-y-auto">
                {filteredCmdItems.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onSelectTab(id);
                      setCmdOpen(false);
                      setCmdQuery("");
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                      id === activeTab
                        ? "bg-primary text-white"
                        : "hover:bg-secondary text-foreground hover:text-primary"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                ))}
                <div className="pt-2 mt-2 border-t border-border">
                  <Link
                    to="/"
                    onClick={() => setCmdOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:bg-secondary hover:text-primary"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Return to Public Voting Portal
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
