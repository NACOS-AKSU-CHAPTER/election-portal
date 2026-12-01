import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Copy,
  EyeOff,
  FileText,
  LayoutDashboard,
  Save,
  Trophy,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useElection } from "@/context/ElectionContext";
import { DashboardShell } from "@/components/DashboardShell";

type CandidateTab = "overview" | "manifesto" | "contenders";

export const CandidateDashboardPage: React.FC = () => {
  const {
    candidateSession,
    loginCandidate,
    logoutCandidate,
    updateCandidateProfile,
    candidates,
    positions,
    elections,
    departments,
    ballots,
    isSupabaseMode,
  } = useElection();

  const [tab, setTab] = useState<CandidateTab>("overview");
  const [matricInput, setMatricInput] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [slogan, setSlogan] = useState("");
  const [manifesto, setManifesto] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (candidateSession) {
      setSlogan(candidateSession.slogan || "");
      setManifesto(candidateSession.manifesto || "");
      setPhotoUrl(candidateSession.photo_url || "");
    }
  }, [candidateSession]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    const res = await loginCandidate(matricInput);
    setLoggingIn(false);
    if (!res.ok) {
      toast.error(res.error || "Candidate not found.");
      return;
    }
    toast.success("Signed into Candidate Portal.");
  };

  if (!candidateSession) {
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
            <Link to="/admin" className="px-3 py-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-primary">
              System Admin
            </Link>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="max-w-lg w-full space-y-6">
            <div className="text-center space-y-2">
              <div className="h-12 w-12 rounded-2xl bg-primary text-white mx-auto flex items-center justify-center shadow-sm">
                <Award className="h-6 w-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                Candidate Portal Dashboard
              </h1>
              <p className="text-sm text-muted-foreground">
                Sign in with your matriculation number to check your ELCOM clearance status, edit
                your manifesto &amp; slogan, and track your race.
              </p>
            </div>

            <form
              onSubmit={handleLogin}
              className="bg-white border border-border rounded-2xl p-6 card-shadow space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">
                  Candidate Matriculation Number
                </label>
                <input
                  type="text"
                  required
                  value={matricInput}
                  onChange={(e) => setMatricInput(e.target.value)}
                  placeholder="e.g. AK22/PAS/CSC/014"
                  className="w-full px-4 py-3 rounded-xl border border-input font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 disabled:opacity-60"
              >
                {loggingIn ? "Verifying Aspirant..." : "Open Candidate Dashboard"}
              </button>
            </form>

            {!isSupabaseMode && (
              <div className="bg-white border border-dashed border-primary/30 rounded-2xl p-5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-primary">
                  Quick-Test Sample Candidates (Demo Mode)
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {candidates.slice(0, 4).map((c) => {
                    const pos = positions.find((p) => p.id === c.position_id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setMatricInput(c.matric_number)}
                        className="text-left p-2.5 rounded-xl border border-border hover:border-primary/50 hover:bg-secondary/50 transition-colors"
                      >
                        <div className="text-xs font-bold text-foreground">{c.full_name}</div>
                        <div className="text-[11px] font-mono text-primary">{c.matric_number}</div>
                        <div className="text-[10px] text-muted-foreground truncate">
                          {pos?.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const position = positions.find((p) => p.id === candidateSession.position_id);
  const election = position ? elections.find((e) => e.id === position.election_id) : null;
  const dept = departments.find((d) => d.id === candidateSession.department_id);

  const raceContenders = candidates.filter((c) => c.position_id === candidateSession.position_id);
  const posBallots = ballots.filter((b) => b.position_id === candidateSession.position_id);
  const myVotes = posBallots.filter((b) => b.candidate_id === candidateSession.id).length;
  const voteShare =
    posBallots.length > 0 ? Math.round((myVotes / posBallots.length) * 1000) / 10 : 0;

  const rankedContenders = [...raceContenders]
    .map((c) => ({
      ...c,
      votes: posBallots.filter((b) => b.candidate_id === c.id).length,
    }))
    .sort((a, b) => b.votes - a.votes);
  const myRank = rankedContenders.findIndex((c) => c.id === candidateSession.id) + 1;

  const screeningStatus =
    candidateSession.screening_status || (candidateSession.is_approved ? "approved" : "pending");

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateCandidateProfile(candidateSession.id, {
      slogan,
      manifesto,
      photo_url: photoUrl.trim() || undefined,
    });
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error || "Could not update profile.");
      return;
    }
    toast.success("Campaign profile & manifesto updated live!");
  };

  const copyCampaignLink = () => {
    const url = `${window.location.origin}/candidates`;
    navigator.clipboard.writeText(url);
    toast.success("Public Candidates page link copied!");
  };

  return (
    <DashboardShell
      portalTitle="Candidate Portal"
      portalSubtitle={position?.title || "Aspirant Workspace"}
      portalIcon={Award}
      variant="candidate"
      navItems={[
        { id: "overview", label: "Campaign Overview", icon: LayoutDashboard },
        { id: "manifesto", label: "Manifesto & Profile", icon: FileText },
        { id: "contenders", label: "Race & Contenders", icon: Users, badge: raceContenders.length },
      ]}
      activeTab={tab}
      onSelectTab={(id) => setTab(id as CandidateTab)}
      userName={candidateSession.full_name}
      userRole={`${dept?.code || ""} • ${candidateSession.level}`}
      userAvatarUrl={photoUrl || undefined}
      onSignOut={logoutCandidate}
      topBarStatus={
        screeningStatus === "approved" ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-primary text-xs font-bold">
            <CheckCircle2 className="h-3.5 w-3.5" /> Cleared by ELCOM
          </span>
        ) : screeningStatus === "disqualified" ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">
            <XCircle className="h-3.5 w-3.5" /> Disqualified
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted text-muted-foreground text-xs font-bold">
            <Clock className="h-3.5 w-3.5" /> Pending Screening
          </span>
        )
      }
      topBarActions={
        <div className="flex items-center gap-2">
          <button
            onClick={copyCampaignLink}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-primary/25 text-primary text-xs font-bold hover:bg-secondary"
          >
            <Copy className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Share Profile</span>
          </button>
          <Link
            to="/candidates"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90"
          >
            Public Page
          </Link>
        </div>
      }
    >
      {/* TAB 1: CAMPAIGN OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="bg-white border border-border rounded-2xl p-5 card-shadow space-y-2">
              <div className="text-xs font-semibold text-muted-foreground">ELCOM Clearance</div>
              <div className="font-extrabold text-lg text-primary capitalize">
                {screeningStatus}
              </div>
              {candidateSession.screening_note && (
                <p className="text-[11px] text-muted-foreground">
                  {candidateSession.screening_note}
                </p>
              )}
            </div>

            <div className="bg-white border border-border rounded-2xl p-5 card-shadow space-y-1">
              <div className="text-xs font-semibold text-muted-foreground">Election &amp; Race</div>
              <div className="font-bold text-sm text-foreground">{election?.title}</div>
              <div className="text-xs text-primary font-semibold capitalize">
                Status: {election?.status} • {raceContenders.length} contenders
              </div>
            </div>

            <div className="bg-white border border-border rounded-2xl p-5 card-shadow space-y-1">
              <div className="text-xs font-semibold text-muted-foreground">Live Race Standing</div>
              {election?.results_published ? (
                <>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-primary">{myVotes} votes</span>
                    <span className="text-xs font-mono font-bold text-muted-foreground">
                      ({voteShare}%)
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-primary inline-flex items-center gap-1">
                    <Trophy className="h-3.5 w-3.5" /> Rank #{myRank} of {raceContenders.length}
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                  <EyeOff className="h-4 w-4 text-primary shrink-0" />
                  Results embargoed by ELCOM.
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-border rounded-2xl p-6 card-shadow space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-bold text-foreground">Published Slogan &amp; Manifesto Preview</div>
              <button
                onClick={() => setTab("manifesto")}
                className="text-xs font-bold text-primary hover:underline"
              >
                Edit Manifesto →
              </button>
            </div>
            {candidateSession.slogan && (
              <div className="text-sm italic font-semibold text-primary bg-secondary px-4 py-2.5 rounded-xl">
                &ldquo;{candidateSession.slogan}&rdquo;
              </div>
            )}
            <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
              {candidateSession.manifesto}
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: MANIFESTO & PROFILE EDITOR WITH LIVE BALLOT CARD PREVIEW */}
      {tab === "manifesto" && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 bg-white border border-border rounded-2xl p-6 card-shadow space-y-5"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">Campaign Slogan</label>
              <input
                type="text"
                value={slogan}
                onChange={(e) => setSlogan(e.target.value)}
                placeholder="e.g. Code, Community & Continuity"
                className="w-full px-3.5 py-2.5 rounded-xl border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">
                Profile Photo URL (optional)
              </label>
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://example.com/my-portrait.jpg"
                className="w-full px-3.5 py-2.5 rounded-xl border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">
                Official Manifesto &amp; Agenda
              </label>
              <textarea
                rows={8}
                value={manifesto}
                onChange={(e) => setManifesto(e.target.value)}
                placeholder="Outline your key policies and deliverables for students..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-input text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Publish Profile Updates"}
            </button>
          </form>

          {/* Live Public Ballot Card Preview */}
          <div className="lg:col-span-5 space-y-3 sticky top-24">
            <div className="text-xs font-bold uppercase tracking-wider text-primary">
              Live Voter Preview
            </div>
            <div className="bg-white border-2 border-primary/25 rounded-2xl p-5 card-shadow space-y-4">
              <div className="flex items-center gap-3.5">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={candidateSession.full_name}
                    className="h-14 w-14 rounded-2xl object-cover border border-border"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary font-extrabold text-lg flex items-center justify-center border border-primary/20 shrink-0">
                    {candidateSession.full_name
                      .split(" ")
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join("")}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="font-bold text-base text-foreground truncate">
                    {candidateSession.full_name}
                  </div>
                  <div className="text-xs font-semibold text-primary">{position?.title}</div>
                  <div className="text-[11px] font-mono text-muted-foreground">
                    {dept?.code} • {candidateSession.level}
                  </div>
                </div>
              </div>

              {slogan && (
                <div className="text-xs italic text-primary font-semibold bg-secondary/75 px-3 py-2 rounded-xl">
                  &ldquo;{slogan}&rdquo;
                </div>
              )}

              <div className="text-xs text-muted-foreground whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto">
                {manifesto || "Your manifesto preview will appear here as you type..."}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RACE & CONTENDERS */}
      {tab === "contenders" && (
        <div className="bg-white border border-border rounded-2xl p-6 card-shadow space-y-4 max-w-3xl">
          <div className="font-bold text-foreground">
            Contenders for {position?.title} ({raceContenders.length})
          </div>
          <div className="space-y-2.5">
            {rankedContenders.map((c) => {
              const isMe = c.id === candidateSession.id;
              return (
                <div
                  key={c.id}
                  className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                    isMe ? "border-primary bg-secondary/60" : "border-border bg-white"
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      {c.full_name}
                      {isMe && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary text-white">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-mono text-muted-foreground">
                      {c.matric_number} • {c.level}
                    </div>
                  </div>
                  <div className="text-right">
                    {election?.results_published ? (
                      <div className="text-sm font-mono font-extrabold text-primary">
                        {c.votes} votes
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-primary font-semibold">
                        <UserCheck className="h-3.5 w-3.5" />
                        {c.is_approved ? "Cleared" : "Pending"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
