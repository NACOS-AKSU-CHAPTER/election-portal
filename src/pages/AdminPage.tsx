import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ArrowLeft,
  Building2,
  ClipboardList,
  Database,
  Download,
  Gavel,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useElection } from "@/context/ElectionContext";
import { ElcomOfficer } from "@/types/election";
import { DashboardShell } from "@/components/DashboardShell";

type SysAdminTab = "overview" | "elcom" | "departments" | "audit";

export const AdminPage: React.FC = () => {
  const {
    isSystemAdmin,
    systemAdminName,
    isSupabaseMode,
    loginSystemAdmin,
    logoutSystemAdmin,
    departments,
    elcomOfficers,
    elections,
    candidates,
    voters,
    receipts,
    auditLogs,
    addDepartment,
    deleteDepartment,
    addElcomOfficer,
    toggleElcomOfficer,
    resetDemoData,
  } = useElection();

  const [tab, setTab] = useState<SysAdminTab>("overview");
  const [credential, setCredential] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [deptCode, setDeptCode] = useState("");
  const [deptName, setDeptName] = useState("");
  const [facultyName, setFacultyName] = useState("Faculty of Physical Sciences");

  const [offName, setOffName] = useState("");
  const [offEmail, setOffEmail] = useState("");
  const [offRole, setOffRole] = useState<ElcomOfficer["role"]>("commissioner");
  const [offDept, setOffDept] = useState(departments[0]?.code || "CSC");
  const [auditQuery, setAuditQuery] = useState("");

  const turnoutByDept = useMemo(() => {
    const map: Record<string, number> = {};
    for (const d of departments) map[d.code] = 0;
    for (const r of receipts) {
      map[r.department_code] = (map[r.department_code] || 0) + 1;
    }
    return Object.entries(map).map(([dept, ballots]) => ({ dept, ballots }));
  }, [departments, receipts]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    const res = await loginSystemAdmin(credential, password);
    setLoggingIn(false);
    if (!res.ok) {
      toast.error(res.error || "Sign in failed.");
      return;
    }
    toast.success("Signed into System Administration Dashboard.");
  };

  const handleExportBackup = () => {
    const payload = {
      exported_at: new Date().toISOString(),
      departments,
      elcomOfficers,
      elections,
      candidatesCount: candidates.length,
      votersCount: voters.length,
      receiptsCount: receipts.length,
      auditLogs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nacos-election-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("System backup JSON exported.");
  };

  if (!isSystemAdmin) {
    return (
      <div className="min-h-screen bg-[#f6faf7] flex flex-col">
        <header className="h-16 bg-white border-b border-border px-4 sm:px-8 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Voting Portal
          </Link>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Link to="/elcom" className="px-3 py-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-primary">
              ELCOM Board
            </Link>
            <Link to="/candidate" className="px-3 py-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-primary">
              Candidate Portal
            </Link>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="max-w-md w-full space-y-6">
            <div className="text-center space-y-2">
              <div className="h-12 w-12 rounded-2xl bg-[#072614] text-white mx-auto flex items-center justify-center shadow-sm">
                <Lock className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-foreground">System Admin Dashboard</h1>
              <p className="text-sm text-muted-foreground">
                Platform super-admin console for managing departments, appointing ELCOM board
                officers, and overseeing system security.
              </p>
            </div>

            <form
              onSubmit={handleLogin}
              className="bg-white border border-border rounded-2xl p-6 card-shadow space-y-4"
            >
              {isSupabaseMode ? (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">System Admin Email</label>
                    <input
                      type="email"
                      required
                      value={credential}
                      onChange={(e) => setCredential(e.target.value)}
                      placeholder="admin@aksu.edu.ng"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-input text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Password</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-input text-sm"
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">System Admin Passcode</label>
                  <input
                    type="password"
                    required
                    value={credential}
                    onChange={(e) => setCredential(e.target.value)}
                    placeholder="Enter ADMIN2026"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-input font-mono text-sm"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Demo passcode:{" "}
                    <code className="font-mono font-bold text-primary">ADMIN2026</code>
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3 rounded-xl bg-[#072614] text-white font-bold text-sm hover:bg-primary disabled:opacity-60 transition-colors"
              >
                {loggingIn ? "Authenticating..." : "Sign In to System Admin"}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const handleAddDept = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await addDepartment({
      code: deptCode,
      name: deptName,
      faculty_name: facultyName,
    });
    if (!res.ok) {
      toast.error(res.error || "Could not add department.");
      return;
    }
    setDeptCode("");
    setDeptName("");
    toast.success("Department added!");
  };

  const handleAddOfficer = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await addElcomOfficer({
      full_name: offName,
      email: offEmail,
      role: offRole,
      department_code: offDept,
      is_active: true,
    });
    if (!res.ok) {
      toast.error(res.error || "Could not appoint ELCOM officer.");
      return;
    }
    setOffName("");
    setOffEmail("");
    toast.success("ELCOM Board officer appointed!");
  };

  return (
    <DashboardShell
      portalTitle="System Admin"
      portalSubtitle="Platform Governance"
      portalIcon={ShieldCheck}
      variant="admin"
      navItems={[
        { id: "overview", label: "System Overview", icon: Database },
        { id: "elcom", label: "ELCOM Board Roster", icon: Gavel, badge: elcomOfficers.length },
        { id: "departments", label: "Departments & Faculty", icon: Building2, badge: departments.length },
        { id: "audit", label: "Global Audit Log", icon: ClipboardList, badge: auditLogs.length },
      ]}
      activeTab={tab}
      onSelectTab={(id) => setTab(id as SysAdminTab)}
      userName={systemAdminName || "Super-Admin"}
      userRole="Platform Administrator"
      onSignOut={logoutSystemAdmin}
      topBarStatus={
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-primary text-xs font-bold">
          <span className="h-2 w-2 rounded-full bg-primary" />
          {isSupabaseMode ? "Supabase Live" : "Local Demo Mode"}
        </span>
      }
      topBarActions={
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-primary/25 text-primary text-xs font-bold hover:bg-secondary"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Backup JSON</span>
          </button>
          {!isSupabaseMode && (
            <button
              onClick={() => {
                resetDemoData();
                toast.success("Demo data reset to initial seed.");
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border text-xs font-bold hover:bg-muted"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          )}
        </div>
      }
    >
      {/* TAB 1: OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Departments", value: departments.length, sub: "Active academic units" },
              {
                label: "ELCOM Officers",
                value: elcomOfficers.filter((o) => o.is_active).length,
                sub: `${elcomOfficers.length} total appointed`,
              },
              {
                label: "Registered Elections",
                value: elections.length,
                sub: `${receipts.length} ballots tallied`,
              },
              {
                label: "Backend Mode",
                value: isSupabaseMode ? "Supabase" : "Local Demo",
                sub: isSupabaseMode ? "Live Postgres + RLS" : "localStorage persistence",
              },
            ].map((card) => (
              <div key={card.label} className="bg-white border border-border rounded-2xl p-5 card-shadow">
                <div className="text-xs font-semibold text-muted-foreground">{card.label}</div>
                <div className="text-2xl font-extrabold text-primary mt-1">{card.value}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">{card.sub}</div>
              </div>
            ))}
          </div>

          {/* Live Platform Turnout Analytics Chart */}
          <div className="bg-white border border-border rounded-2xl p-6 card-shadow space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-foreground">Platform Turnout by Department</h2>
                <p className="text-xs text-muted-foreground">
                  Total verified secret ballots cast across all active elections.
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-primary bg-secondary px-2.5 py-1 rounded-full">
                {receipts.length} Total Ballots
              </span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={turnoutByDept} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <XAxis dataKey="dept" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(val: number) => [`${val} ballots`, "Turnout"]}
                    contentStyle={{ borderRadius: 12, fontSize: 12 }}
                  />
                  <Bar dataKey="ballots" fill="#095d29" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-white border border-border rounded-2xl p-6 card-shadow flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-bold text-foreground flex items-center gap-2">
                  <Gavel className="h-4 w-4 text-primary" />
                  ELCOM Board Operations Console
                </div>
                <p className="text-xs text-muted-foreground">
                  Manage polls, candidate screening, voter accreditation, and results certification.
                </p>
              </div>
              <Link
                to="/elcom"
                className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold shrink-0 hover:bg-primary/90"
              >
                Open ELCOM
              </Link>
            </div>

            <div className="bg-white border border-border rounded-2xl p-6 card-shadow flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-bold text-foreground flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Candidate Self-Service Portal
                </div>
                <p className="text-xs text-muted-foreground">
                  Aspirants check screening clearance, update manifestos, and monitor their race.
                </p>
              </div>
              <Link
                to="/candidate"
                className="px-4 py-2 rounded-xl border border-primary/30 text-primary text-xs font-bold shrink-0 hover:bg-secondary"
              >
                Open Portal
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ELCOM BOARD ROSTER */}
      {tab === "elcom" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <div className="bg-white border border-border rounded-2xl divide-y divide-border card-shadow overflow-hidden">
              {elcomOfficers.map((officer) => (
                <div
                  key={officer.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-foreground">{officer.full_name}</span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-secondary text-primary">
                        {officer.role}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-muted-foreground mt-0.5">
                      {officer.email} • Dept: {officer.department_code}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleElcomOfficer(officer.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border shrink-0 ${
                      officer.is_active
                        ? "bg-secondary border-primary/30 text-primary"
                        : "bg-red-50 border-red-200 text-red-700"
                    }`}
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    {officer.is_active ? "Active" : "Revoked"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAddOfficer}
            className="lg:col-span-5 bg-white border border-border rounded-2xl p-5 card-shadow space-y-3 h-fit"
          >
            <div className="flex items-center gap-2 font-bold text-sm text-foreground">
              <UserPlus className="h-4 w-4 text-primary" />
              Appoint ELCOM Board Officer
            </div>
            <input
              required
              value={offName}
              onChange={(e) => setOffName(e.target.value)}
              placeholder="Officer Full Name"
              className="w-full px-3 py-2 rounded-xl border border-input text-sm"
            />
            <input
              type="email"
              required
              value={offEmail}
              onChange={(e) => setOffEmail(e.target.value)}
              placeholder="officer@aksu.edu.ng"
              className="w-full px-3 py-2 rounded-xl border border-input text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={offRole}
                onChange={(e) => setOffRole(e.target.value as ElcomOfficer["role"])}
                className="px-3 py-2 rounded-xl border border-input text-xs bg-white"
              >
                <option value="chairman">Chairman</option>
                <option value="secretary">Secretary</option>
                <option value="commissioner">Commissioner</option>
              </select>
              <select
                value={offDept}
                onChange={(e) => setOffDept(e.target.value)}
                className="px-3 py-2 rounded-xl border border-input text-xs bg-white"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.code}>
                    {d.code}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90"
            >
              Appoint Officer
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: DEPARTMENTS */}
      {tab === "departments" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <div className="bg-white border border-border rounded-2xl divide-y divide-border card-shadow overflow-hidden">
              {departments.map((d) => (
                <div key={d.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded bg-primary text-white">
                        {d.code}
                      </span>
                      <span className="font-bold text-sm text-foreground">{d.name}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">{d.faculty_name}</div>
                  </div>
                  <button
                    onClick={() => deleteDepartment(d.id)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    title="Remove department"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAddDept}
            className="lg:col-span-5 bg-white border border-border rounded-2xl p-5 card-shadow space-y-3 h-fit"
          >
            <div className="flex items-center gap-2 font-bold text-sm text-foreground">
              <Plus className="h-4 w-4 text-primary" />
              Add Department
            </div>
            <input
              required
              maxLength={6}
              value={deptCode}
              onChange={(e) => setDeptCode(e.target.value)}
              placeholder="Code e.g. CYB"
              className="w-full px-3 py-2 rounded-xl border border-input font-mono text-sm uppercase"
            />
            <input
              required
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              placeholder="Department Name e.g. Cyber Security"
              className="w-full px-3 py-2 rounded-xl border border-input text-sm"
            />
            <input
              required
              value={facultyName}
              onChange={(e) => setFacultyName(e.target.value)}
              placeholder="Faculty Name"
              className="w-full px-3 py-2 rounded-xl border border-input text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90"
            >
              Add Department
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: GLOBAL AUDIT LOG */}
      {tab === "audit" && (
        <div className="bg-white border border-border rounded-2xl p-6 card-shadow space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-bold text-base text-foreground">Platform-Wide Security Audit Log</h2>
            <input
              type="text"
              value={auditQuery}
              onChange={(e) => setAuditQuery(e.target.value)}
              placeholder="Filter by action, actor, or detail..."
              className="px-3.5 py-2 rounded-xl border border-input text-xs sm:w-64 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="divide-y divide-border">
            {auditLogs
              .filter(
                (log) =>
                  !auditQuery.trim() ||
                  log.action.toLowerCase().includes(auditQuery.toLowerCase()) ||
                  log.details.toLowerCase().includes(auditQuery.toLowerCase()) ||
                  log.actor.toLowerCase().includes(auditQuery.toLowerCase())
              )
              .map((log) => (
              <div
                key={log.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-primary bg-secondary px-2 py-0.5 rounded mr-2">
                    {log.action}
                  </span>
                  <span className="text-foreground">{log.details}</span>
                </div>
                <div className="text-muted-foreground shrink-0">
                  {log.actor} • {new Date(log.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
