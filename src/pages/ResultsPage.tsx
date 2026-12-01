import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useSpring, useTransform } from "framer-motion";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  TrendingUp,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { useElection } from "@/context/ElectionContext";
import { CountdownTimer } from "@/components/CountdownTimer";

const BAR_COLORS = ["#0a5c28", "#15803d", "#22a055", "#52b788", "#95d5b2"];

const RollingNumber: React.FC<{ value: number; suffix?: string }> = ({ value, suffix = "" }) => {
  const spring = useSpring(value, { stiffness: 120, damping: 22, mass: 0.6 });
  const display = useTransform(spring, (latest) => `${Math.round(latest).toLocaleString()}${suffix}`);

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span>{display}</motion.span>;
};

export const ResultsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    elections,
    positions,
    candidates,
    ballots,
    receipts,
    departments,
    isAdmin,
    isSupabaseMode,
  } = useElection();

  const initialId =
    searchParams.get("election") && elections.some((e) => e.id === searchParams.get("election"))
      ? searchParams.get("election")!
      : elections[0]?.id || "";

  const [selectedElectionId, setSelectedElectionId] = useState<string>(initialId);
  const [spotlightPosId, setSpotlightPosId] = useState<string>("");
  const [broadcastMode, setBroadcastMode] = useState(false);
  const [autoCycle, setAutoCycle] = useState(false);

  // Demo live simulation state
  const [simRunning, setSimRunning] = useState(false);
  const [simVotes, setSimVotes] = useState<Record<string, number>>({});
  const [simDeptCounts, setSimDeptCounts] = useState<Record<string, number>>({});
  const [simBallotExtra, setSimBallotExtra] = useState<Record<string, number>>({});
  const [recentPopIds, setRecentPopIds] = useState<Record<string, number>>({});
  const [liveFeed, setLiveFeed] = useState<
    Array<{ id: string; dept: string; label: string; time: string }>
  >([]);
  const [velocityPoints, setVelocityPoints] = useState<Array<{ label: string; votes: number }>>([
    { label: "-5m", votes: 12 },
    { label: "-4m", votes: 19 },
    { label: "-3m", votes: 15 },
    { label: "-2m", votes: 24 },
    { label: "-1m", votes: 21 },
    { label: "Now", votes: 27 },
  ]);
  const popCounterRef = useRef(0);

  const selectedElection =
    elections.find((e) => e.id === selectedElectionId) || elections[0] || null;

  const electionPositions = useMemo(() => {
    if (!selectedElection) return [];
    return positions
      .filter((p) => p.election_id === selectedElection.id)
      .sort((a, b) => a.display_order - b.display_order);
  }, [positions, selectedElection]);

  const activeSpotlightPos =
    electionPositions.find((p) => p.id === spotlightPosId) || electionPositions[0] || null;

  // Reset spotlight when election changes
  useEffect(() => {
    if (electionPositions.length > 0 && !electionPositions.some((p) => p.id === spotlightPosId)) {
      setSpotlightPosId(electionPositions[0].id);
    }
  }, [electionPositions, spotlightPosId]);

  // Auto-cycle races in Broadcast Mode
  useEffect(() => {
    if (!autoCycle || electionPositions.length <= 1) return;
    const t = setInterval(() => {
      setSpotlightPosId((cur) => {
        const idx = electionPositions.findIndex((p) => p.id === cur);
        const next = (idx + 1) % electionPositions.length;
        return electionPositions[next].id;
      });
    }, 7000);
    return () => clearInterval(t);
  }, [autoCycle, electionPositions]);

  // Escape exits broadcast mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBroadcastMode(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Demo live vote pulse
  useEffect(() => {
    if (!simRunning || isSupabaseMode || !selectedElection) return;

    const timer = setInterval(() => {
      const elecPos = positions.filter((p) => p.election_id === selectedElection.id);
      if (elecPos.length === 0) return;

      const pickedUpdates: Record<string, number> = {};
      const nextPops: Record<string, number> = {};
      popCounterRef.current += 1;

      for (const pos of elecPos) {
        const posCands = candidates.filter((c) => c.position_id === pos.id && c.is_approved);
        if (posCands.length === 0) continue;
        const chosen = posCands[Math.floor(Math.random() * posCands.length)];
        pickedUpdates[chosen.id] = (pickedUpdates[chosen.id] || 0) + 1;
        nextPops[chosen.id] = popCounterRef.current;
      }

      const deptPool =
        selectedElection.scope === "faculty"
          ? departments.map((d) => d.code)
          : [departments.find((d) => d.id === selectedElection.department_id)?.code || "CSC"];
      const deptCode = deptPool[Math.floor(Math.random() * deptPool.length)];

      setSimVotes((prev) => {
        const next = { ...prev };
        for (const [cid, delta] of Object.entries(pickedUpdates)) {
          next[cid] = (next[cid] || 0) + delta;
        }
        return next;
      });
      setRecentPopIds((prev) => ({ ...prev, ...nextPops }));
      setSimDeptCounts((prev) => ({
        ...prev,
        [`${selectedElection.id}:${deptCode}`]:
          (prev[`${selectedElection.id}:${deptCode}`] || 0) + 1,
      }));
      setSimBallotExtra((prev) => ({
        ...prev,
        [selectedElection.id]: (prev[selectedElection.id] || 0) + 1,
      }));
      setLiveFeed((prev) => [
        {
          id: `sim-${Date.now()}`,
          dept: deptCode,
          label: `${elecPos.length} positions sealed`,
          time: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 5),
      ]);
      setVelocityPoints((prev) => {
        const nextVal = Math.max(10, Math.min(48, prev[prev.length - 1].votes + Math.floor(Math.random() * 9 - 3)));
        const nowLabel = new Date().toLocaleTimeString([], { minute: "2-digit", second: "2-digit" });
        return [...prev.slice(1), { label: nowLabel, votes: nextVal }];
      });
    }, 1700);

    return () => clearInterval(timer);
  }, [simRunning, isSupabaseMode, selectedElection, positions, candidates, departments]);

  const baseElectionReceipts = useMemo(
    () => receipts.filter((r) => r.election_id === selectedElection?.id),
    [receipts, selectedElection]
  );

  const totalBallotsCast =
    baseElectionReceipts.length + (selectedElection ? simBallotExtra[selectedElection.id] || 0 : 0);

  const deptBreakdown = useMemo(() => {
    if (!selectedElection) return [];
    const counts: Record<string, number> = {};
    for (const r of baseElectionReceipts) {
      counts[r.department_code] = (counts[r.department_code] || 0) + 1;
    }
    for (const d of departments) {
      const extra = simDeptCounts[`${selectedElection.id}:${d.code}`] || 0;
      if (extra > 0) counts[d.code] = (counts[d.code] || 0) + extra;
    }
    return Object.entries(counts)
      .map(([dept, count]) => ({ dept, count }))
      .sort((a, b) => b.count - a.count);
  }, [baseElectionReceipts, departments, selectedElection, simDeptCounts]);

  const canViewResults = selectedElection
    ? selectedElection.results_published || isAdmin
    : false;

  const getDeptCode = (id: string) => departments.find((d) => d.id === id)?.code || "";
  const getInitials = (name: string) =>
    name
      .split(" ")
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase();

  const buildRaceData = (posId: string) => {
    const posCands = candidates.filter((c) => c.position_id === posId);
    const posBallots = ballots.filter((b) => b.position_id === posId);

    const rows = posCands
      .map((c) => {
        const baseCount = posBallots.filter((b) => b.candidate_id === c.id).length;
        const votes = baseCount + (simVotes[c.id] || 0);
        return {
          id: c.id,
          name: c.full_name,
          shortName: c.full_name.split(" ")[0],
          dept: getDeptCode(c.department_id),
          level: c.level,
          photo_url: c.photo_url,
          votes,
        };
      })
      .sort((a, b) => b.votes - a.votes);

    const totalVotes = rows.reduce((sum, r) => sum + r.votes, 0);
    const maxVotes = Math.max(1, rows[0]?.votes || 1);
    const enriched = rows.map((r) => ({
      ...r,
      pct: totalVotes > 0 ? Math.round((r.votes / totalVotes) * 1000) / 10 : 0,
      relHeight: Math.max(18, Math.round((r.votes / maxVotes) * 100)),
    }));
    const leadMargin =
      enriched.length >= 2 ? enriched[0].votes - enriched[1].votes : enriched[0]?.votes || 0;

    return { rows: enriched, totalVotes, leadMargin };
  };

  const spotlightData = activeSpotlightPos ? buildRaceData(activeSpotlightPos.id) : null;

  const stepSpotlight = (dir: -1 | 1) => {
    if (!activeSpotlightPos || electionPositions.length <= 1) return;
    const idx = electionPositions.findIndex((p) => p.id === activeSpotlightPos.id);
    const next = (idx + dir + electionPositions.length) % electionPositions.length;
    setSpotlightPosId(electionPositions[next].id);
  };

  const recentFeedItems = useMemo(() => {
    const base = baseElectionReceipts.slice(0, 5).map((r) => ({
      id: r.receipt_hash,
      dept: r.department_code,
      label: `${r.positions_count} positions`,
      time: new Date(r.cast_at).toLocaleTimeString(),
    }));
    return [...liveFeed, ...base].slice(0, 5);
  }, [liveFeed, baseElectionReceipts]);

  const renderSpotlightStage = (isFullscreen: boolean) => {
    if (!activeSpotlightPos || !spotlightData) return null;
    const leader = spotlightData.rows[0];

    return (
      <div
        className={`bg-white border border-border rounded-3xl overflow-hidden card-shadow ${
          isFullscreen ? "w-full max-w-6xl mx-auto" : ""
        }`}
      >
        {/* Spotlight Top Control Bar */}
        <div className="px-6 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
                Spotlight Race · {selectedElection?.title}
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
                {activeSpotlightPos.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {electionPositions.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => stepSpotlight(-1)}
                  className="p-2 rounded-lg border border-border hover:border-foreground/30 text-foreground"
                  title="Previous race"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepSpotlight(1)}
                  className="p-2 rounded-lg border border-border hover:border-foreground/30 text-foreground"
                  title="Next race"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoCycle((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    autoCycle
                      ? "bg-foreground text-white border-foreground"
                      : "bg-white text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {autoCycle ? "Auto-Cycle: On" : "Auto-Cycle"}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setBroadcastMode((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90"
              title={isFullscreen ? "Exit hall display" : "Open hall broadcast display"}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" /> Exit Screen
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" /> Hall Screen
                </>
              )}
            </button>
          </div>
        </div>

        {/* Animated Vertical Podium Columns + Momentum Panel */}
        <div className="grid lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border">
          {/* Left: Live Rising Podium Stage */}
          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-mono text-muted-foreground">
                <strong className="text-foreground text-base">
                  <RollingNumber value={spotlightData.totalVotes} />
                </strong>{" "}
                total votes counted
              </div>
              {leader && leader.votes > 0 && (
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary bg-secondary px-3 py-1 rounded-full">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {spotlightData.leadMargin === 0
                    ? "Tied for 1st"
                    : `${leader.shortName} leads by +${spotlightData.leadMargin}`}
                </div>
              )}
            </div>

            {/* Rising Vertical Podium Columns */}
            <div className="h-64 sm:h-72 flex items-end justify-around gap-4 sm:gap-8 pt-10 px-2 border-b border-border">
              {spotlightData.rows.map((cand, idx) => {
                const isFirst = idx === 0 && cand.votes > 0;
                const popKey = recentPopIds[cand.id] || 0;

                return (
                  <motion.div
                    key={cand.id}
                    layout
                    transition={{ type: "spring", stiffness: 220, damping: 26 }}
                    className="flex-1 max-w-[180px] h-full flex flex-col items-center justify-end gap-2"
                  >
                    {/* Candidate Head + Live +1 Pop Burst */}
                    <div className="relative flex flex-col items-center text-center">
                      <AnimatePresence>
                        {popKey > 0 && (
                          <motion.span
                            key={`${cand.id}-${popKey}`}
                            initial={{ opacity: 1, y: 4, scale: 0.7 }}
                            animate={{ opacity: 0, y: -26, scale: 1.1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.85, ease: "easeOut" }}
                            className="absolute -top-6 font-mono text-xs font-extrabold text-primary pointer-events-none"
                          >
                            +1
                          </motion.span>
                        )}
                      </AnimatePresence>

                      <div className="font-mono text-lg sm:text-xl font-extrabold text-foreground">
                        <RollingNumber value={cand.votes} />
                      </div>
                      <div className="text-[11px] font-mono font-bold text-primary">
                        {cand.pct}%
                      </div>
                    </div>

                    {/* Rising Column */}
                    <motion.div
                      animate={{ height: `${cand.relHeight}%` }}
                      transition={{ type: "spring", stiffness: 120, damping: 20 }}
                      style={{
                        backgroundColor: isFirst
                          ? "#0a5c28"
                          : BAR_COLORS[Math.min(idx, BAR_COLORS.length - 1)],
                      }}
                      className="w-full rounded-t-2xl relative flex flex-col items-center justify-start pt-3 min-h-[44px] shadow-sm"
                    >
                      <span className="font-mono text-xs font-extrabold text-white/90">
                        #{idx + 1}
                      </span>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>

            {/* Candidate Labels Under Podium */}
            <div className="flex items-start justify-around gap-4 sm:gap-8 px-2">
              {spotlightData.rows.map((cand) => (
                <div
                  key={cand.id}
                  className="flex-1 max-w-[180px] flex flex-col items-center text-center gap-1.5"
                >
                  {cand.photo_url ? (
                    <img
                      src={cand.photo_url}
                      alt={cand.name}
                      className="h-9 w-9 rounded-full object-cover border border-border"
                    />
                  ) : (
                    <div className="h-9 w-9 rounded-full bg-neutral-100 border border-border text-xs font-bold text-foreground flex items-center justify-center">
                      {getInitials(cand.name)}
                    </div>
                  )}
                  <div className="text-xs sm:text-sm font-bold text-foreground leading-tight">
                    {cand.name}
                  </div>
                  <div className="text-[10px] font-mono text-muted-foreground">
                    {cand.dept} · {cand.level}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Live Turnout Velocity Sparkline & Ballot Stream */}
          <div className="lg:col-span-4 p-6 bg-[#fafafa] flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">Ballot Pace</span>
                <span className="text-[10px] font-mono uppercase text-primary font-semibold">
                  Live Pulse
                </span>
              </div>
              <div className="h-28 w-full bg-white border border-border rounded-xl p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={velocityPoints} margin={{ top: 6, right: 4, left: 4, bottom: 0 }}>
                    <defs>
                      <linearGradient id="nacosPace" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0a5c28" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#0a5c28" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="label" hide />
                    <Tooltip
                      formatter={(v: number) => [`${v} ballots`, "Pace"]}
                      contentStyle={{ borderRadius: 8, fontSize: 11 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="votes"
                      stroke="#0a5c28"
                      strokeWidth={2}
                      fill="url(#nacosPace)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 text-primary" />
                  Incoming Sealed Ballots
                </span>
                <span className="font-mono text-[10px] text-muted-foreground">Anonymous</span>
              </div>
              <div className="space-y-1.5">
                <AnimatePresence initial={false}>
                  {recentFeedItems.slice(0, 4).map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-white border border-border"
                    >
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                        <span className="font-mono font-bold text-foreground">{item.dept}</span>
                        <span className="text-muted-foreground">{item.label}</span>
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {item.time}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#fafafa] pb-16">
      {/* Header */}
      <div className="bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-2 font-mono uppercase tracking-widest text-primary font-semibold">
                  <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  Live Election Board
                </span>
                {selectedElection?.status === "voting" && (
                  <>
                    <span className="text-border">|</span>
                    <CountdownTimer endsAt={selectedElection.ends_at} compact />
                  </>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Live Turnout &amp; Results
              </h1>
              <p className="text-sm text-muted-foreground">
                Watch live rising standings, department turnout, or launch full-screen Hall Mode.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!isSupabaseMode && (
                <button
                  type="button"
                  onClick={() => setSimRunning((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                    simRunning
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-foreground border-border hover:border-primary/40 hover:text-primary"
                  }`}
                >
                  {simRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {simRunning ? "Pause Live Sim" : "Simulate Live Votes"}
                </button>
              )}

              <div className="border border-border rounded-xl px-4 py-2 bg-[#fafafa] text-right">
                <div className="text-lg font-extrabold text-foreground leading-none font-mono">
                  <RollingNumber value={totalBallotsCast} />
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mt-0.5">
                  Total Ballots
                </div>
              </div>
            </div>
          </div>

          {/* Election Tabs */}
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
            {elections.map((elec) => {
              const active = elec.id === selectedElection?.id;
              return (
                <button
                  key={elec.id}
                  onClick={() => setSelectedElectionId(elec.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? "bg-foreground text-white"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {elec.title}
                  {!elec.results_published && <Lock className="h-3.5 w-3.5 opacity-70" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Department Turnout Hairline Strip */}
        {deptBreakdown.length > 0 && (
          <div className="bg-white border border-border rounded-2xl overflow-hidden card-shadow">
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border">
              {deptBreakdown.map((item, idx) => {
                const pct =
                  totalBallotsCast > 0 ? Math.round((item.count / totalBallotsCast) * 100) : 0;
                return (
                  <div key={item.dept} className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-primary">{item.dept}</span>
                      <span className="text-muted-foreground">{pct}%</span>
                    </div>
                    <div className="text-2xl font-extrabold font-mono text-foreground">
                      <RollingNumber value={item.count} />
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                      <motion.div
                        animate={{ width: `${pct}%` }}
                        transition={{ type: "spring", stiffness: 120, damping: 20 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: BAR_COLORS[idx % BAR_COLORS.length] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Embargo Guard OR Live Spotlight + All Races */}
        {selectedElection && !canViewResults ? (
          <div className="bg-white border border-border rounded-2xl p-12 text-center space-y-3 card-shadow max-w-xl mx-auto">
            <div className="h-12 w-12 rounded-xl bg-muted text-foreground mx-auto flex items-center justify-center">
              <EyeOff className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Results Currently Embargoed</h2>
            <p className="text-sm text-muted-foreground">
              Candidate standings for <strong>{selectedElection.title}</strong> are hidden until
              ELCOM publishes them. Department turnout above updates live.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {selectedElection && !selectedElection.results_published && isAdmin && (
              <div className="bg-white border border-primary/30 text-foreground rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary shrink-0" />
                ELCOM / Admin Preview — results are still hidden from public voters.
              </div>
            )}

            {/* 1. Spotlight Rising Podium Stage */}
            {renderSpotlightStage(false)}

            {/* 2. All Races Quick-Select Leaderboard Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-foreground">
                  All Positions ({electionPositions.length})
                </h2>
                <span className="text-xs text-muted-foreground">
                  Click any race to feature it on the Spotlight Podium
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                {electionPositions.map((pos, pIdx) => {
                  const data = buildRaceData(pos.id);
                  const isSpotlit = activeSpotlightPos?.id === pos.id;

                  return (
                    <div
                      key={pos.id}
                      onClick={() => setSpotlightPosId(pos.id)}
                      className={`bg-white rounded-2xl p-5 border cursor-pointer transition-all card-shadow space-y-4 ${
                        isSpotlit
                          ? "border-primary ring-1 ring-primary"
                          : "border-border hover:border-foreground/30"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-mono text-muted-foreground">
                            RACE 0{pIdx + 1} · <RollingNumber value={data.totalVotes} /> VOTES
                          </div>
                          <h3 className="font-bold text-base text-foreground">{pos.title}</h3>
                        </div>
                        {isSpotlit ? (
                          <span className="text-[11px] font-bold text-primary bg-secondary px-2.5 py-0.5 rounded-full">
                            On Stage
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-muted-foreground">
                            Spotlight →
                          </span>
                        )}
                      </div>

                      {/* Segmented tug-of-war bar */}
                      {data.totalVotes > 0 && (
                        <div className="h-2 w-full rounded-full overflow-hidden flex bg-neutral-100">
                          {data.rows.map((r, idx) => (
                            <motion.div
                              key={r.id}
                              animate={{ width: `${r.pct}%` }}
                              transition={{ type: "spring", stiffness: 120, damping: 20 }}
                              style={{ backgroundColor: BAR_COLORS[idx % BAR_COLORS.length] }}
                              className="h-full border-r border-white last:border-r-0"
                            />
                          ))}
                        </div>
                      )}

                      {/* Compact reordering rows */}
                      <div className="space-y-2">
                        {data.rows.map((row, idx) => (
                          <motion.div
                            key={row.id}
                            layout
                            transition={{ type: "spring", stiffness: 280, damping: 28 }}
                            className="flex items-center justify-between text-xs"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <span
                                className={`h-5 w-5 rounded font-mono text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                  idx === 0 && row.votes > 0
                                    ? "bg-primary text-white"
                                    : "bg-muted text-muted-foreground"
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <span className="font-semibold text-foreground truncate">
                                {row.name}
                              </span>
                            </span>
                            <span className="font-mono font-bold text-foreground shrink-0">
                              <RollingNumber value={row.votes} />{" "}
                              <span className="text-muted-foreground font-normal">
                                ({row.pct}%)
                              </span>
                            </span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Full-Screen Hall Broadcast Mode Modal */}
      <AnimatePresence>
        {broadcastMode && canViewResults && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#072614] p-4 sm:p-8 flex flex-col justify-center overflow-y-auto"
          >
            <div className="max-w-6xl w-full mx-auto space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-white p-1.5 flex items-center justify-center">
                    <img src="/logo.png" alt="NACOS" className="h-full w-full object-contain" />
                  </div>
                  <div>
                    <div className="text-xs font-mono uppercase tracking-widest text-emerald-300">
                      Official Hall Broadcast Display
                    </div>
                    <div className="font-extrabold text-lg">{selectedElection?.title}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {!isSupabaseMode && (
                    <button
                      type="button"
                      onClick={() => setSimRunning((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20"
                    >
                      {simRunning ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                      {simRunning ? "Pause Sim" : "Live Sim"}
                    </button>
                  )}
                  <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 font-mono text-sm font-extrabold">
                    <RollingNumber value={totalBallotsCast} /> Ballots
                  </div>
                </div>
              </div>

              {renderSpotlightStage(true)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
