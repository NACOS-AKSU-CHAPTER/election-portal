import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  Building2,
  EyeOff,
  GraduationCap,
  List,
  Lock,
  PieChart as PieChartIcon,
  Trophy,
  Users,
} from "lucide-react";
import { useElection } from "@/context/ElectionContext";

const BAR_COLORS = ["#095d29", "#15803d", "#22a055", "#4ade80", "#86efac"];

type ChartMode = "bar" | "pie" | "list";

export const ResultsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { elections, positions, candidates, ballots, receipts, departments, isAdmin } =
    useElection();

  const initialId =
    searchParams.get("election") && elections.some((e) => e.id === searchParams.get("election"))
      ? searchParams.get("election")!
      : elections[0]?.id || "";

  const [selectedElectionId, setSelectedElectionId] = useState<string>(initialId);
  const [chartMode, setChartMode] = useState<ChartMode>("bar");

  const selectedElection =
    elections.find((e) => e.id === selectedElectionId) || elections[0] || null;

  const electionReceipts = useMemo(
    () => receipts.filter((r) => r.election_id === selectedElection?.id),
    [receipts, selectedElection]
  );

  const electionPositions = useMemo(() => {
    if (!selectedElection) return [];
    return positions
      .filter((p) => p.election_id === selectedElection.id)
      .sort((a, b) => a.display_order - b.display_order);
  }, [positions, selectedElection]);

  const deptBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of electionReceipts) {
      counts[r.department_code] = (counts[r.department_code] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([dept, count]) => ({ dept, count }))
      .sort((a, b) => b.count - a.count);
  }, [electionReceipts]);

  const canViewResults = selectedElection
    ? selectedElection.results_published || isAdmin
    : false;

  const getDeptCode = (id: string) => departments.find((d) => d.id === id)?.code || "";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            Real-Time Electoral Tally
          </div>
          <h1 className="text-3xl font-extrabold text-foreground mt-1">
            Live Turnout &amp; Election Results
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Results update automatically as accredited students cast their secret ballots.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Interactive Chart Mode Switcher */}
          <div className="inline-flex items-center bg-white border border-border rounded-xl p-1 card-shadow">
            {(
              [
                { id: "bar", label: "Bars", icon: BarChart3 },
                { id: "pie", label: "Donut", icon: PieChartIcon },
                { id: "list", label: "Compact", icon: List },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setChartMode(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  chartMode === id
                    ? "bg-primary text-white"
                    : "text-muted-foreground hover:text-primary"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 bg-white border border-border rounded-xl px-4 py-2 card-shadow">
            <Users className="h-5 w-5 text-primary" />
            <div>
              <div className="text-lg font-extrabold text-foreground leading-none">
                {electionReceipts.length}
              </div>
              <div className="text-[11px] text-muted-foreground">Total Ballots</div>
            </div>
          </div>
        </div>
      </div>

      {/* Election selector */}
      <div className="flex flex-wrap gap-2">
        {elections.map((elec) => {
          const active = elec.id === selectedElection?.id;
          const isFaculty = elec.scope === "faculty";
          return (
            <button
              key={elec.id}
              onClick={() => setSelectedElectionId(elec.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                active
                  ? "bg-primary text-white border-primary shadow-sm"
                  : "bg-white text-foreground border-border hover:border-primary/40 hover:text-primary"
              }`}
            >
              {isFaculty ? (
                <GraduationCap className="h-4 w-4" />
              ) : (
                <Building2 className="h-4 w-4" />
              )}
              {elec.title}
              {!elec.results_published && <Lock className="h-3.5 w-3.5 opacity-75" />}
            </button>
          );
        })}
      </div>

      {/* Hidden results guard */}
      {selectedElection && !canViewResults ? (
        <div className="bg-white border border-border rounded-2xl p-12 text-center space-y-3 card-shadow">
          <div className="h-14 w-14 rounded-2xl bg-secondary text-primary mx-auto flex items-center justify-center">
            <EyeOff className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            Results Are Currently Embargoed by ELCOM
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Live vote tallies for <strong>{selectedElection.title}</strong> are hidden until the
            Electoral Committee publishes them. Current verified turnout:{" "}
            <strong className="text-foreground">{electionReceipts.length} ballots</strong>.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {selectedElection && !selectedElection.results_published && isAdmin && (
            <div className="bg-secondary border border-primary/25 text-primary rounded-xl px-4 py-3 text-xs font-bold flex items-center gap-2">
              <Lock className="h-4 w-4 shrink-0" />
              ELCOM / Admin Preview: Results for this election are currently hidden from public
              voters.
            </div>
          )}

          {/* Turnout by Department (for Faculty elections) */}
          {selectedElection?.scope === "faculty" && deptBreakdown.length > 0 && (
            <div className="bg-white border border-border rounded-2xl p-6 card-shadow space-y-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                <h2 className="font-bold text-foreground">Turnout Breakdown by Department</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {deptBreakdown.map((item) => {
                  const pct = electionReceipts.length
                    ? Math.round((item.count / electionReceipts.length) * 100)
                    : 0;
                  return (
                    <div
                      key={item.dept}
                      className="p-4 rounded-xl bg-secondary/60 border border-primary/15 card-interactive"
                    >
                      <div className="text-xs font-mono font-bold text-primary">{item.dept}</div>
                      <div className="text-2xl font-extrabold text-foreground mt-0.5">
                        {item.count}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {pct}% of faculty votes
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Position Results */}
          <div className="grid lg:grid-cols-2 gap-6">
            {electionPositions.map((pos) => {
              const posCands = candidates.filter((c) => c.position_id === pos.id);
              const posBallots = ballots.filter((b) => b.position_id === pos.id);
              const totalVotes = posBallots.length;

              const rows = posCands
                .map((c) => {
                  const votes = posBallots.filter((b) => b.candidate_id === c.id).length;
                  const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 1000) / 10 : 0;
                  return {
                    id: c.id,
                    name: c.full_name,
                    shortName: c.full_name.split(" ")[0],
                    dept: getDeptCode(c.department_id),
                    votes,
                    pct,
                  };
                })
                .sort((a, b) => b.votes - a.votes);

              const leader = rows[0];

              return (
                <motion.div
                  key={pos.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white border border-border rounded-2xl p-6 card-shadow space-y-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-lg text-foreground">{pos.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        {totalVotes} total vote{totalVotes !== 1 ? "s" : ""} cast
                      </p>
                    </div>
                    {leader && leader.votes > 0 && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-secondary text-primary shrink-0">
                        <Trophy className="h-3.5 w-3.5" />
                        Leading: {leader.shortName}
                      </span>
                    )}
                  </div>

                  {/* Dynamic Chart View */}
                  {chartMode === "bar" && (
                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={rows} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                          <XAxis dataKey="shortName" tick={{ fontSize: 12 }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                          <Tooltip
                            formatter={(value: number) => [`${value} votes`, "Tally"]}
                            contentStyle={{ borderRadius: 12, fontSize: 12 }}
                          />
                          <Bar dataKey="votes" radius={[8, 8, 0, 0]}>
                            {rows.map((entry, idx) => (
                              <Cell key={entry.id} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {chartMode === "pie" && (
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={rows}
                            dataKey="votes"
                            nameKey="name"
                            innerRadius={45}
                            outerRadius={76}
                            paddingAngle={3}
                          >
                            {rows.map((entry, idx) => (
                              <Cell key={entry.id} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value: number) => [`${value} votes`, "Tally"]}
                            contentStyle={{ borderRadius: 12, fontSize: 12 }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Detailed candidate rows */}
                  <div className="space-y-3 pt-2 border-t border-border">
                    {rows.map((row, idx) => (
                      <div key={row.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-foreground">
                            {idx === 0 && row.votes > 0 ? "★ " : ""}
                            {row.name}{" "}
                            <span className="font-mono text-muted-foreground font-normal">
                              ({row.dept})
                            </span>
                          </span>
                          <span className="font-mono font-bold text-foreground">
                            {row.votes} ({row.pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${row.pct}%` }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className="h-full rounded-full"
                            style={{
                              backgroundColor: BAR_COLORS[idx % BAR_COLORS.length],
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
