import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  Gavel,
  Lock,
  Plus,
  ShieldAlert,
  Trash2,
  Upload,
  UserCheck,
  Users,
  Vote,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useElection } from "@/context/ElectionContext";
import { ElectionScope, ElectionStatus, ScreeningStatus } from "@/types/election";
import { DashboardShell } from "@/components/DashboardShell";

type ElcomTab = "elections" | "screening" | "voters" | "audit";

export const ElcomBoardPage: React.FC = () => {
  const {
    isElcom,
    elcomName,
    isSupabaseMode,
    loginElcom,
    logoutElcom,
    departments,
    elections,
    positions,
    candidates,
    voters,
    ballots,
    receipts,
    auditLogs,
    toggleResultsPublished,
    updateElectionStatus,
    createElection,
    createPosition,
    createCandidate,
    deleteCandidate,
    updateCandidateScreening,
    addVoter,
    importVotersCsv,
    toggleVoterAccreditation,
  } = useElection();

  const [tab, setTab] = useState<ElcomTab>("elections");
  const [credential, setCredential] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [elecTitle, setElecTitle] = useState("");
  const [elecScope, setElecScope] = useState<ElectionScope>("departmental");
  const [elecDeptId, setElecDeptId] = useState(departments[0]?.id || "");
  const [elecDesc, setElecDesc] = useState("");

  const [posElectionId, setPosElectionId] = useState(elections[0]?.id || "");
  const [posTitle, setPosTitle] = useState("");
  const [posDesc, setPosDesc] = useState("");

  const [candPositionId, setCandPositionId] = useState(positions[0]?.id || "");
  const [candName, setCandName] = useState("");
  const [candMatric, setCandMatric] = useState("");
  const [candDeptId, setCandDeptId] = useState(departments[0]?.id || "");
  const [candLevel, setCandLevel] = useState("300L");
  const [candSlogan, setCandSlogan] = useState("");
  const [candManifesto, setCandManifesto] = useState("");

  const [vMatric, setVMatric] = useState("");
  const [vName, setVName] = useState("");
  const [vEmail, setVEmail] = useState("");
  const [vDeptId, setVDeptId] = useState(departments[0]?.id || "");
  const [vLevel, setVLevel] = useState("200L");
  const [csvText, setCsvText] = useState("");

  // Interactive dashboard search & filter state
  const [candQuery, setCandQuery] = useState("");
  const [candStatusFilter, setCandStatusFilter] = useState<"all" | ScreeningStatus>("all");
  const [voterQuery, setVoterQuery] = useState("");
  const [voterDeptFilter, setVoterDeptFilter] = useState("all");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    const res = await loginElcom(credential, password);
    setLoggingIn(false);
    if (!res.ok) {
      toast.error(res.error || "Authentication failed.");
      return;
    }
    toast.success("Welcome to the ELCOM Board Operations Dashboard.");
  };

  const exportElectionCsv = (electionId: string) => {
    const elec = elections.find((e) => e.id === electionId);
    if (!elec) return;
    const elecPos = positions.filter((p) => p.election_id === electionId);
    const rows: string[] = ["Election,Position,Candidate,Matric,Votes"];
    for (const pos of elecPos) {
      const posCands = candidates.filter((c) => c.position_id === pos.id);
      for (const c of posCands) {
        const count = ballots.filter((b) => b.position_id === pos.id && b.candidate_id === c.id).length;
        rows.push(`"${elec.title}","${pos.title}","${c.full_name}","${c.matric_number}",${count}`);
      }
    }
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${elec.slug}-results.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Official tally CSV downloaded.");
  };

  if (!isElcom) {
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
            <Link to="/candidate" className="px-3 py-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-primary">
              Candidate Portal
            </Link>
            <Link to="/admin" className="px-3 py-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-primary">
              System Admin
            </Link>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="max-w-md w-full space-y-6">
            <div className="text-center space-y-2">
              <div className="h-12 w-12 rounded-2xl bg-primary text-white mx-auto flex items-center justify-center shadow-sm">
                <Gavel className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-foreground">ELCOM Board Dashboard</h1>
              <p className="text-sm text-muted-foreground">
                Independent Electoral Committee console for poll management, candidate screening,
                voter accreditation, and results certification.
              </p>
            </div>

            <form
              onSubmit={handleLogin}
              className="bg-white border border-border rounded-2xl p-6 card-shadow space-y-4"
            >
              {isSupabaseMode ? (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">ELCOM Officer Email</label>
                    <input
                      type="email"
                      required
                      value={credential}
                      onChange={(e) => setCredential(e.target.value)}
                      placeholder="chairman.elcom@aksu.edu.ng"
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
                  <label className="text-xs font-semibold">ELCOM Board Passcode</label>
                  <input
                    type="password"
                    required
                    value={credential}
                    onChange={(e) => setCredential(e.target.value)}
                    placeholder="Enter ELCOM2026"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-input font-mono text-sm"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Demo passcode: <code className="font-mono font-bold text-primary">ELCOM2026</code>
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 disabled:opacity-60"
              >
                {loggingIn ? "Authenticating..." : "Enter ELCOM Board Console"}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const getDeptCode = (id: string | null) =>
    id ? departments.find((d) => d.id === id)?.code || "" : "ALL";

  const handleCreateElection = async (e: React.FormEvent) => {
    e.preventDefault();
    await createElection({
      title: elecTitle,
      slug: elecTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(),
      scope: elecScope,
      department_id: elecScope === "departmental" ? elecDeptId : null,
      description: elecDesc,
      academic_session: "2025/2026",
      status: "draft",
      starts_at: new Date().toISOString(),
      ends_at: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
      results_published: false,
    });
    setElecTitle("");
    setElecDesc("");
    toast.success("Election created!");
  };

  const handleCreatePosition = async (e: React.FormEvent) => {
    e.preventDefault();
    const order = positions.filter((p) => p.election_id === posElectionId).length + 1;
    await createPosition({
      election_id: posElectionId,
      title: posTitle,
      description: posDesc,
      display_order: order,
      max_selections: 1,
    });
    setPosTitle("");
    setPosDesc("");
    toast.success("Position added!");
  };

  const handleCreateCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createCandidate({
      position_id: candPositionId,
      full_name: candName,
      matric_number: candMatric.toUpperCase(),
      department_id: candDeptId,
      level: candLevel,
      slogan: candSlogan,
      manifesto: candManifesto,
      is_approved: true,
      screening_status: "approved",
      screening_note: "Cleared directly by ELCOM Board.",
    });
    setCandName("");
    setCandMatric("");
    setCandSlogan("");
    setCandManifesto("");
    toast.success("Candidate registered and cleared!");
  };

  const handleAddVoter = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await addVoter({
      matric_number: vMatric,
      full_name: vName,
      email: vEmail,
      department_id: vDeptId,
      level: vLevel,
      is_accredited: true,
    });
    if (!res.ok) {
      toast.error(res.error || "Could not add voter.");
      return;
    }
    setVMatric("");
    setVName("");
    setVEmail("");
    toast.success("Student added & accredited!");
  };

  const handleImportCsv = async () => {
    if (!csvText.trim()) return;
    const { added, skipped } = await importVotersCsv(csvText);
    toast.success(`Imported ${added} accredited voters (${skipped} skipped).`);
    setCsvText("");
  };

  const clearedCount = candidates.filter((c) => c.is_approved).length;
  const accreditedVoters = voters.filter((v) => v.is_accredited).length;
  const activePollsCount = elections.filter((e) => e.status === "voting").length;

  return (
    <DashboardShell
      portalTitle="ELCOM Board"
      portalSubtitle="Electoral Committee"
      portalIcon={Gavel}
      variant="elcom"
      navItems={[
        { id: "elections", label: "Polls & Certification", icon: Vote, badge: elections.length },
        { id: "screening", label: "Candidate Screening", icon: Users, badge: candidates.length },
        { id: "voters", label: "Voter Accreditation", icon: UserCheck, badge: voters.length },
        { id: "audit", label: "ELCOM Audit Log", icon: ClipboardList, badge: auditLogs.length },
      ]}
      activeTab={tab}
      onSelectTab={(id) => setTab(id as ElcomTab)}
      userName={elcomName || "ELCOM Officer"}
      userRole="Electoral Commissioner"
      onSignOut={logoutElcom}
      topBarStatus={
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary text-primary text-xs font-bold">
          <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          {activePollsCount} Live Poll{activePollsCount !== 1 ? "s" : ""} • {receipts.length} Ballots
        </div>
      }
      topBarActions={
        <Link
          to="/results"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90"
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Live Tally</span>
        </Link>
      }
    >
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Elections", value: elections.length, sub: `${activePollsCount} voting open` },
          { label: "Ballots Cast", value: receipts.length, sub: "Verified secret ballots" },
          { label: "Cleared Candidates", value: `${clearedCount}/${candidates.length}`, sub: "Passed ELCOM screening" },
          { label: "Accredited Voters", value: `${accreditedVoters}/${voters.length}`, sub: "Eligible on register" },
        ].map((item) => (
          <div key={item.label} className="bg-white border border-border rounded-2xl p-5 card-shadow">
            <div className="text-xs font-semibold text-muted-foreground">{item.label}</div>
            <div className="text-2xl font-extrabold text-primary mt-1">{item.value}</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">{item.sub}</div>
          </div>
        ))}
      </div>

      {/* TAB 1: POLLS & RESULTS CERTIFICATION */}
      {tab === "elections" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            {elections.map((elec) => {
              const count = receipts.filter((r) => r.election_id === elec.id).length;
              return (
                <div
                  key={elec.id}
                  className="bg-white border border-border rounded-2xl p-5 card-shadow space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-primary text-white">
                          {elec.scope} ({getDeptCode(elec.department_id)})
                        </span>
                        <span className="text-xs font-medium text-muted-foreground">
                          {count} ballots cast
                        </span>
                      </div>
                      <h3 className="font-bold text-foreground mt-1.5">{elec.title}</h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={elec.status}
                        onChange={(e) =>
                          updateElectionStatus(elec.id, e.target.value as ElectionStatus)
                        }
                        className="text-xs font-bold px-3 py-1.5 rounded-lg border border-input bg-white"
                      >
                        <option value="draft">Draft</option>
                        <option value="accreditation">Accreditation</option>
                        <option value="voting">Voting Open</option>
                        <option value="closed">Closed</option>
                      </select>

                      <button
                        onClick={() => toggleResultsPublished(elec.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors ${
                          elec.results_published
                            ? "bg-secondary border-primary/30 text-primary"
                            : "bg-white border-border text-muted-foreground"
                        }`}
                      >
                        {elec.results_published ? (
                          <>
                            <Eye className="h-3.5 w-3.5" /> Results Public
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" /> Embargoed
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => exportElectionCsv(elec.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg border border-border hover:border-primary/40 hover:text-primary"
                      >
                        <Download className="h-3.5 w-3.5" />
                        CSV
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleCreateElection}
            className="lg:col-span-4 bg-white border border-border rounded-2xl p-5 card-shadow space-y-4 h-fit"
          >
            <div className="flex items-center gap-2 font-bold text-foreground">
              <Plus className="h-4 w-4 text-primary" />
              Schedule New Election
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Election Title</label>
              <input
                required
                value={elecTitle}
                onChange={(e) => setElecTitle(e.target.value)}
                placeholder="e.g. Physics Departmental Election"
                className="w-full px-3 py-2 rounded-xl border border-input text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Scope</label>
              <select
                value={elecScope}
                onChange={(e) => setElecScope(e.target.value as ElectionScope)}
                className="w-full px-3 py-2 rounded-xl border border-input text-sm bg-white"
              >
                <option value="departmental">Departmental (Single Department)</option>
                <option value="faculty">Faculty-Wide (All Departments)</option>
              </select>
            </div>
            {elecScope === "departmental" && (
              <div className="space-y-1">
                <label className="text-xs font-semibold">Department</label>
                <select
                  value={elecDeptId}
                  onChange={(e) => setElecDeptId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-input text-sm bg-white"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} — {d.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="space-y-1">
              <label className="text-xs font-semibold">Description</label>
              <textarea
                rows={3}
                value={elecDesc}
                onChange={(e) => setElecDesc(e.target.value)}
                placeholder="Eligibility and electoral guidelines..."
                className="w-full px-3 py-2 rounded-xl border border-input text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90"
            >
              Create Election
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: CANDIDATE SCREENING */}
      {tab === "screening" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={candQuery}
                onChange={(e) => setCandQuery(e.target.value)}
                placeholder="Search candidate name or matric..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-input bg-white text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <div className="flex items-center gap-1 bg-white border border-border rounded-xl p-1">
                {(["all", "approved", "pending", "disqualified"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setCandStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize transition-colors ${
                      candStatusFilter === st
                        ? "bg-primary text-white"
                        : "text-muted-foreground hover:text-primary"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
              {candidates
                .filter((c) => {
                  const st: ScreeningStatus =
                    c.screening_status || (c.is_approved ? "approved" : "pending");
                  if (candStatusFilter !== "all" && st !== candStatusFilter) return false;
                  if (
                    candQuery.trim() &&
                    !c.full_name.toLowerCase().includes(candQuery.toLowerCase()) &&
                    !c.matric_number.toLowerCase().includes(candQuery.toLowerCase())
                  ) {
                    return false;
                  }
                  return true;
                })
                .map((c) => {
              const pos = positions.find((p) => p.id === c.position_id);
              const status: ScreeningStatus =
                c.screening_status || (c.is_approved ? "approved" : "pending");
              return (
                <div
                  key={c.id}
                  className="bg-white border border-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-foreground">{c.full_name}</span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          status === "approved"
                            ? "bg-secondary text-primary"
                            : status === "disqualified"
                            ? "bg-red-100 text-red-700"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {status}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {pos?.title} •{" "}
                      <span className="font-mono">
                        {c.matric_number} ({getDeptCode(c.department_id)} {c.level})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        updateCandidateScreening(c.id, "approved", "Cleared by ELCOM Board.");
                        toast.success(`${c.full_name} cleared for ballot.`);
                      }}
                      className={`p-1.5 rounded-lg border text-xs font-bold ${
                        status === "approved"
                          ? "bg-primary text-white border-primary"
                          : "border-border text-muted-foreground hover:text-primary"
                      }`}
                      title="Approve & Clear"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        updateCandidateScreening(
                          c.id,
                          "disqualified",
                          "Did not meet ELCOM screening criteria."
                        );
                        toast.info(`${c.full_name} marked disqualified.`);
                      }}
                      className={`p-1.5 rounded-lg border text-xs font-bold ${
                        status === "disqualified"
                          ? "bg-destructive text-white border-destructive"
                          : "border-border text-muted-foreground hover:text-destructive"
                      }`}
                      title="Disqualify"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteCandidate(c.id)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      title="Delete candidate"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleCreatePosition}
              className="bg-white border border-border rounded-2xl p-5 card-shadow space-y-3"
            >
              <div className="font-bold text-sm text-foreground">Add Election Position</div>
              <select
                value={posElectionId}
                onChange={(e) => setPosElectionId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-input text-xs bg-white"
              >
                {elections.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.title}
                  </option>
                ))}
              </select>
              <input
                required
                value={posTitle}
                onChange={(e) => setPosTitle(e.target.value)}
                placeholder="Position title e.g. Treasurer"
                className="w-full px-3 py-2 rounded-xl border border-input text-sm"
              />
              <input
                value={posDesc}
                onChange={(e) => setPosDesc(e.target.value)}
                placeholder="Brief role description"
                className="w-full px-3 py-2 rounded-xl border border-input text-sm"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-secondary text-primary font-bold text-xs hover:bg-secondary/80"
              >
                + Add Position
              </button>
            </form>

            <form
              onSubmit={handleCreateCandidate}
              className="bg-white border border-border rounded-2xl p-5 card-shadow space-y-3"
            >
              <div className="font-bold text-sm text-foreground">Register New Candidate</div>
              <select
                value={candPositionId}
                onChange={(e) => setCandPositionId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-input text-xs bg-white"
              >
                {positions.map((p) => {
                  const e = elections.find((el) => el.id === p.election_id);
                  return (
                    <option key={p.id} value={p.id}>
                      {p.title} (
                      {e?.scope === "faculty" ? "Faculty" : getDeptCode(e?.department_id || null)})
                    </option>
                  );
                })}
              </select>
              <input
                required
                value={candName}
                onChange={(e) => setCandName(e.target.value)}
                placeholder="Candidate full name"
                className="w-full px-3 py-2 rounded-xl border border-input text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  value={candMatric}
                  onChange={(e) => setCandMatric(e.target.value)}
                  placeholder="AK23/PAS/CSC/099"
                  className="px-3 py-2 rounded-xl border border-input font-mono text-xs uppercase"
                />
                <select
                  value={candLevel}
                  onChange={(e) => setCandLevel(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-input text-xs bg-white"
                >
                  <option value="200L">200L</option>
                  <option value="300L">300L</option>
                  <option value="400L">400L</option>
                </select>
              </div>
              <select
                value={candDeptId}
                onChange={(e) => setCandDeptId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-input text-xs bg-white"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <input
                value={candSlogan}
                onChange={(e) => setCandSlogan(e.target.value)}
                placeholder="Campaign slogan"
                className="w-full px-3 py-2 rounded-xl border border-input text-sm"
              />
              <textarea
                rows={3}
                value={candManifesto}
                onChange={(e) => setCandManifesto(e.target.value)}
                placeholder="Manifesto points..."
                className="w-full px-3 py-2 rounded-xl border border-input text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90"
              >
                Register &amp; Clear Candidate
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: VOTER ACCREDITATION */}
      {tab === "voters" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={voterQuery}
                onChange={(e) => setVoterQuery(e.target.value)}
                placeholder="Search student name, matric, or email..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-input bg-white text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <select
                value={voterDeptFilter}
                onChange={(e) => setVoterDeptFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-input bg-white text-xs font-semibold"
              >
                <option value="all">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} — {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white border border-border rounded-2xl divide-y divide-border overflow-hidden card-shadow">
              {voters
                .filter((v) => {
                  if (voterDeptFilter !== "all" && v.department_id !== voterDeptFilter) return false;
                  if (
                    voterQuery.trim() &&
                    !v.full_name.toLowerCase().includes(voterQuery.toLowerCase()) &&
                    !v.matric_number.toLowerCase().includes(voterQuery.toLowerCase()) &&
                    !v.email.toLowerCase().includes(voterQuery.toLowerCase())
                  ) {
                    return false;
                  }
                  return true;
                })
                .map((v) => (
                <div
                  key={v.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-sm text-foreground">{v.full_name}</div>
                    <div className="text-xs font-mono text-muted-foreground">
                      {v.matric_number} • {getDeptCode(v.department_id)} {v.level} • {v.email}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleVoterAccreditation(v.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border shrink-0 ${
                      v.is_accredited
                        ? "bg-secondary border-primary/30 text-primary"
                        : "bg-red-50 border-red-200 text-red-700"
                    }`}
                  >
                    {v.is_accredited ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Accredited
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="h-3.5 w-3.5" /> Pending
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleAddVoter}
              className="bg-white border border-border rounded-2xl p-5 card-shadow space-y-3"
            >
              <div className="font-bold text-sm text-foreground">Add Single Voter</div>
              <input
                required
                value={vMatric}
                onChange={(e) => setVMatric(e.target.value)}
                placeholder="Matric Number e.g. AK24/PAS/CSC/120"
                className="w-full px-3 py-2 rounded-xl border border-input font-mono text-xs uppercase"
              />
              <input
                required
                value={vName}
                onChange={(e) => setVName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3 py-2 rounded-xl border border-input text-sm"
              />
              <input
                type="email"
                required
                value={vEmail}
                onChange={(e) => setVEmail(e.target.value)}
                placeholder="student@aksu.edu.ng"
                className="w-full px-3 py-2 rounded-xl border border-input text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={vDeptId}
                  onChange={(e) => setVDeptId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-input text-xs bg-white"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} — {d.name}
                    </option>
                  ))}
                </select>
                <select
                  value={vLevel}
                  onChange={(e) => setVLevel(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-input text-xs bg-white"
                >
                  <option value="100L">100L</option>
                  <option value="200L">200L</option>
                  <option value="300L">300L</option>
                  <option value="400L">400L</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90"
              >
                Add &amp; Accredit Voter
              </button>
            </form>

            <div className="bg-white border border-border rounded-2xl p-5 card-shadow space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm text-foreground">
                <Upload className="h-4 w-4 text-primary" />
                Bulk CSV Import
              </div>
              <p className="text-[11px] text-muted-foreground">
                One student per line:{" "}
                <code className="font-mono">matric,full_name,email,dept_code,level</code>
              </p>
              <textarea
                rows={4}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={
                  "AK24/PAS/CSC/201,Adaeze Obi,adaeze@aksu.edu.ng,CSC,200L\nAK24/PAS/SEN/055,Tunde Bello,tunde@aksu.edu.ng,SEN,200L"
                }
                className="w-full px-3 py-2 rounded-xl border border-input font-mono text-xs"
              />
              <button
                type="button"
                onClick={handleImportCsv}
                className="w-full py-2 rounded-xl bg-secondary text-primary font-bold text-xs hover:bg-secondary/80"
              >
                Import Accredited Voters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ELCOM AUDIT LOG */}
      {tab === "audit" && (
        <div className="bg-white border border-border rounded-2xl p-6 card-shadow space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-foreground">Electoral Committee Activity</h2>
            <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
              <Lock className="h-3.5 w-3.5" /> Append-only log
            </span>
          </div>
          <div className="divide-y divide-border">
            {auditLogs.map((log) => (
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
