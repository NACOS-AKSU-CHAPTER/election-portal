import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Gavel,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  Vote,
  X,
} from "lucide-react";
import { useElection } from "@/context/ElectionContext";

export const Navbar: React.FC = () => {
  const location = useLocation();
  const {
    voterSession,
    logoutVoter,
    isElcom,
    isSystemAdmin,
    candidateSession,
    isSupabaseMode,
  } = useElection();
  const [open, setOpen] = useState(false);
  const [portalsOpen, setPortalsOpen] = useState(false);

  const navLinks = [
    { to: "/", label: "Overview", icon: Vote },
    { to: "/candidates", label: "Candidates", icon: Users },
    { to: "/vote", label: "Vote", icon: ShieldCheck },
    { to: "/results", label: "Results", icon: BarChart3 },
    { to: "/verify-receipt", label: "Receipts", icon: CheckCircle2 },
  ];

  const portalLinks = [
    {
      to: "/elcom",
      label: "ELCOM Board",
      desc: "Polls, screening & accreditation",
      icon: Gavel,
      active: isElcom,
    },
    {
      to: "/candidate",
      label: "Candidate Portal",
      desc: "Clearance, manifesto & race stats",
      icon: Award,
      active: Boolean(candidateSession),
    },
    {
      to: "/admin",
      label: "System Admin",
      desc: "Departments, ELCOM board & security",
      icon: Lock,
      active: isSystemAdmin,
    },
  ];

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  const isPortalRoute =
    location.pathname === "/elcom" ||
    location.pathname.startsWith("/elcom/") ||
    location.pathname === "/candidate" ||
    location.pathname.startsWith("/candidate/") ||
    location.pathname === "/admin" ||
    location.pathname.startsWith("/admin/");

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-md">
      {!isSupabaseMode && (
        <div className="bg-primary text-white text-[11px] py-1.5 px-4 text-center">
          <span className="font-bold">NACOS E-Voting Demo Mode</span> — Passcodes: ELCOM{" "}
          <code className="bg-white/15 px-1.5 py-0.5 rounded font-mono">ELCOM2026</code> • Admin{" "}
          <code className="bg-white/15 px-1.5 py-0.5 rounded font-mono">ADMIN2026</code>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand (strictly single-line) */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="h-9 w-9 rounded-xl bg-white border border-primary/25 shadow-sm flex items-center justify-center overflow-hidden shrink-0">
            <img
              src="/logo.png"
              alt="NACOS Logo"
              className="h-7 w-7 object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
          <div className="leading-tight whitespace-nowrap">
            <div className="font-extrabold text-primary tracking-tight text-sm">
              NACOS ELCOM
            </div>
            <div className="text-[10px] text-muted-foreground font-medium">
              Dept &amp; Faculty Voting
            </div>
          </div>
        </Link>

        {/* Desktop nav (clean, single-line, zero wrapping) */}
        <nav className="hidden lg:flex items-center gap-1 bg-secondary/60 p-1 rounded-xl border border-primary/10 shrink-0">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                isActive(to)
                  ? "bg-primary text-white shadow-sm"
                  : "text-foreground/80 hover:text-primary hover:bg-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Right Actions (compact, zero wrapping) */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {voterSession ? (
            <div className="flex items-center gap-2 bg-secondary/80 pl-3 pr-1.5 py-1 rounded-xl border border-primary/20">
              <div className="leading-tight whitespace-nowrap">
                <div className="text-xs font-bold text-foreground max-w-[130px] truncate">
                  {voterSession.voter.full_name}
                </div>
                <div className="text-[10px] font-mono text-primary font-semibold">
                  {voterSession.voter.matric_number}
                </div>
              </div>
              <button
                onClick={logoutVoter}
                title="Sign out voter"
                className="p-1.5 rounded-lg hover:bg-white text-muted-foreground hover:text-destructive transition-colors shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              to="/verify"
              className="px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-bold whitespace-nowrap hover:bg-primary/90 transition-colors shadow-sm"
            >
              Voter Login
            </Link>
          )}

          {/* Role Dashboards Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setPortalsOpen((v) => !v)}
              onBlur={() => setTimeout(() => setPortalsOpen(false), 160)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-colors ${
                isPortalRoute || isElcom || isSystemAdmin || candidateSession
                  ? "border-primary bg-secondary text-primary"
                  : "border-border bg-white text-foreground hover:border-primary/40 hover:text-primary"
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
              Dashboards
              <ChevronDown className="h-3.5 w-3.5 shrink-0" />
            </button>

            {portalsOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-border rounded-2xl shadow-xl p-2 space-y-1 z-50">
                {portalLinks.map(({ to, label, desc, icon: Icon, active }) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setPortalsOpen(false)}
                    className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                      isActive(to) ? "bg-secondary text-primary" : "hover:bg-muted/70"
                    }`}
                  >
                    <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
                        {label}
                        {active && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary text-white">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground">{desc}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden p-2 rounded-xl border border-border text-primary"
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden border-t border-border bg-white px-4 py-4 space-y-2">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                isActive(to) ? "bg-primary text-white" : "text-foreground hover:bg-secondary"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}

          <div className="pt-2 border-t border-border space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-2">
              Role Dashboards
            </div>
            {portalLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold ${
                  isActive(to) ? "bg-secondary text-primary" : "text-foreground hover:bg-muted"
                }`}
              >
                <Icon className="h-4 w-4 text-primary" />
                {label}
              </Link>
            ))}
          </div>

          <div className="pt-2 border-t border-border flex flex-col gap-2">
            {voterSession ? (
              <div className="flex items-center justify-between bg-secondary px-3 py-2 rounded-xl">
                <div>
                  <div className="text-xs font-bold">{voterSession.voter.full_name}</div>
                  <div className="text-[11px] font-mono text-primary">
                    {voterSession.voter.matric_number}
                  </div>
                </div>
                <button
                  onClick={() => {
                    logoutVoter();
                    setOpen(false);
                  }}
                  className="text-xs font-bold text-destructive"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                to="/verify"
                onClick={() => setOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-bold"
              >
                Accredited Voter Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
