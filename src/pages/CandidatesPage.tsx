import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  GitCompareArrows,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useElection } from "@/context/ElectionContext";
import { Candidate } from "@/types/election";

const SHORTLIST_KEY = "nacos_voter_shortlist_v1";

function parseManifestoPoints(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(\d+[.)]|[-•*])\s*/, "").trim())
    .filter(Boolean);
}

export const CandidatesPage: React.FC = () => {
  const { elections, positions, candidates, departments } = useElection();
  const [selectedElectionId, setSelectedElectionId] = useState<string>(elections[0]?.id || "");
  const [selectedPositionId, setSelectedPositionId] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [activeCandidate, setActiveCandidate] = useState<Candidate | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const [shortlist, setShortlist] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(SHORTLIST_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(SHORTLIST_KEY, JSON.stringify(shortlist));
  }, [shortlist]);

  const selectedElection =
    elections.find((e) => e.id === selectedElectionId) || elections[0] || null;

  const electionPositions = useMemo(() => {
    if (!selectedElection) return [];
    return positions
      .filter((p) => p.election_id === selectedElection.id)
      .sort((a, b) => a.display_order - b.display_order);
  }, [positions, selectedElection]);

  const visiblePositions = useMemo(() => {
    if (selectedPositionId === "all") return electionPositions;
    return electionPositions.filter((p) => p.id === selectedPositionId);
  }, [electionPositions, selectedPositionId]);

  const shortlistedForElection = useMemo(
    () => electionPositions.filter((p) => Boolean(shortlist[p.id])).length,
    [electionPositions, shortlist]
  );

  const compareCandidates = useMemo(
    () => candidates.filter((c) => compareIds.includes(c.id)),
    [candidates, compareIds]
  );

  const toggleShortlist = (cand: Candidate) => {
    setShortlist((prev) => {
      if (prev[cand.position_id] === cand.id) {
        const next = { ...prev };
        delete next[cand.position_id];
        toast("Removed from your shortlist.");
        return next;
      }
      toast.success(`Saved ${cand.full_name} to your shortlist.`);
      return { ...prev, [cand.position_id]: cand.id };
    });
  };

  const toggleCompare = (cand: Candidate) => {
    setCompareIds((prev) => {
      if (prev.includes(cand.id)) return prev.filter((id) => id !== cand.id);
      if (prev.length >= 3) {
        toast.info("You can compare up to 3 candidates at a time.");
        return prev;
      }
      return [...prev, cand.id];
    });
  };

  const handleSwitchElection = (id: string) => {
    setSelectedElectionId(id);
    setSelectedPositionId("all");
  };

  const getDept = (id: string) => departments.find((d) => d.id === id);
  const getPosTitle = (id: string) => positions.find((p) => p.id === id)?.title || "";

  const getInitials = (name: string) =>
    name
      .split(" ")
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#fafafa] pb-28">
      {/* Crisp Editorial Header */}
      <div className="bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                2025/2026 Voter Guide
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Meet the Candidates
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Read every candidate&apos;s actual plans, compare them head-to-head, and bookmark
                your picks before stepping into the voting booth.
              </p>
            </div>

            {/* Understated Shortlist Summary */}
            <div className="flex items-center gap-4 border border-border rounded-2xl px-4 py-3 bg-[#fafafa] shrink-0">
              <div className="leading-tight">
                <div className="text-[11px] font-medium text-muted-foreground">Your shortlist</div>
                <div className="text-sm font-bold text-foreground mt-0.5">
                  {shortlistedForElection} of {electionPositions.length} positions picked
                </div>
              </div>
              <div className="h-8 w-px bg-border" />
              <Link
                to={selectedElection ? `/vote?election=${selectedElection.id}` : "/vote"}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-colors"
              >
                Go Vote
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Election Tabs + Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2 border-t border-border">
            <div className="flex flex-wrap gap-1.5">
              {elections.map((elec) => {
                const active = elec.id === selectedElection?.id;
                return (
                  <button
                    key={elec.id}
                    onClick={() => handleSwitchElection(elec.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                      active
                        ? "bg-foreground text-white"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`}
                  >
                    {elec.title}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name or manifesto..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
          </div>

          {/* Clean Position Filter Bar */}
          {electionPositions.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedPositionId("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedPositionId === "all"
                    ? "bg-primary text-white"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                All positions
              </button>
              {electionPositions.map((pos) => {
                const hasPick = Boolean(shortlist[pos.id]);
                const active = selectedPositionId === pos.id;
                return (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => setSelectedPositionId(pos.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? "bg-primary text-white"
                        : "bg-white border border-border text-foreground hover:border-foreground/30"
                    }`}
                  >
                    {hasPick && <Check className="h-3 w-3 text-primary" />}
                    {pos.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Candidate Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-14">
        {visiblePositions.map((pos) => {
          const posCands = candidates
            .filter((c) => c.position_id === pos.id && c.is_approved)
            .filter(
              (c) =>
                !query.trim() ||
                c.full_name.toLowerCase().includes(query.toLowerCase()) ||
                c.slogan.toLowerCase().includes(query.toLowerCase()) ||
                c.manifesto.toLowerCase().includes(query.toLowerCase())
            );

          if (query.trim() && posCands.length === 0) return null;

          return (
            <section key={pos.id} className="space-y-5">
              <div className="flex items-baseline justify-between gap-4 border-b border-border pb-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
                    {pos.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                    {pos.description}
                  </p>
                </div>
                <span className="text-xs font-mono text-muted-foreground shrink-0">
                  {String(posCands.length).padStart(2, "0")} running
                </span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {posCands.map((cand, index) => {
                  const dept = getDept(cand.department_id);
                  const isShortlisted = shortlist[pos.id] === cand.id;
                  const isCompared = compareIds.includes(cand.id);
                  const points = parseManifestoPoints(cand.manifesto);

                  return (
                    <motion.article
                      key={cand.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`bg-white rounded-2xl border transition-all flex flex-col justify-between card-shadow card-interactive ${
                        isShortlisted
                          ? "border-primary ring-1 ring-primary"
                          : isCompared
                          ? "border-foreground/40"
                          : "border-border"
                      }`}
                    >
                      <div className="p-6 space-y-5">
                        {/* Top metadata row: ballot number + dept + bookmark */}
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono text-muted-foreground">
                            No. {String(index + 1).padStart(2, "0")} · {dept?.code} {cand.level}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleShortlist(cand)}
                            title={isShortlisted ? "Remove from shortlist" : "Save to shortlist"}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-colors ${
                              isShortlisted
                                ? "bg-primary text-white"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            }`}
                          >
                            {isShortlisted ? (
                              <>
                                <BookmarkCheck className="h-3.5 w-3.5" /> Saved
                              </>
                            ) : (
                              <>
                                <Bookmark className="h-3.5 w-3.5" /> Save
                              </>
                            )}
                          </button>
                        </div>

                        {/* Avatar + Name */}
                        <div className="flex items-center gap-3.5">
                          {cand.photo_url ? (
                            <img
                              src={cand.photo_url}
                              alt={cand.full_name}
                              className="h-14 w-14 rounded-full object-cover border border-border shrink-0"
                            />
                          ) : (
                            <div className="h-14 w-14 rounded-full bg-neutral-100 text-foreground font-bold text-base flex items-center justify-center border border-border shrink-0">
                              {getInitials(cand.full_name)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h3 className="font-bold text-lg text-foreground leading-snug truncate">
                              {cand.full_name}
                            </h3>
                            <div className="text-xs font-mono text-muted-foreground">
                              {cand.matric_number}
                            </div>
                          </div>
                        </div>

                        {/* Understated Editorial Quote */}
                        {cand.slogan && (
                          <blockquote className="border-l-2 border-primary/50 pl-3 text-xs italic text-foreground/80">
                            &ldquo;{cand.slogan}&rdquo;
                          </blockquote>
                        )}

                        {/* Clean Manifesto Highlights */}
                        <ul className="space-y-2 text-xs text-muted-foreground leading-relaxed">
                          {points.slice(0, 2).map((pt, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-primary font-bold mt-0.5">—</span>
                              <span className="line-clamp-2 text-foreground/85">{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Clean Footer Actions */}
                      <div className="px-6 py-3.5 border-t border-border flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveCandidate(cand)}
                          className="text-xs font-semibold text-foreground hover:text-primary underline underline-offset-4 transition-colors"
                        >
                          Read full plan
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleCompare(cand)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            isCompared
                              ? "bg-foreground text-white border-foreground"
                              : "bg-white text-muted-foreground border-border hover:text-foreground hover:border-foreground/30"
                          }`}
                        >
                          <GitCompareArrows className="h-3.5 w-3.5" />
                          {isCompared ? "Comparing" : "Compare"}
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Floating Compare Dock */}
      <AnimatePresence>
        {compareIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 36 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-2xl bg-foreground text-white rounded-2xl px-4 py-3 shadow-2xl flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 flex-wrap">
              <GitCompareArrows className="h-4 w-4 shrink-0" />
              <span className="text-xs font-semibold">Head-to-Head ({compareIds.length}/3):</span>
              {compareCandidates.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1 text-[11px] bg-white/15 px-2.5 py-1 rounded-full font-medium"
                >
                  {c.full_name.split(" ")[0]}
                  <button onClick={() => toggleCompare(c)} className="hover:text-neutral-300">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCompareIds([])}
                className="text-xs font-medium text-white/70 hover:text-white px-2"
              >
                Clear
              </button>
              <button
                disabled={compareIds.length < 2}
                onClick={() => setShowCompareModal(true)}
                className="px-4 py-1.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 disabled:opacity-40"
              >
                Compare Now
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Head-to-Head Comparison Modal */}
      <AnimatePresence>
        {showCompareModal && compareCandidates.length >= 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowCompareModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              className="bg-white rounded-2xl max-w-5xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-border max-h-[88vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <h3 className="text-xl font-extrabold text-foreground">
                    Head-to-Head Comparison
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Compare their campaign plans side by side.
                  </p>
                </div>
                <button
                  onClick={() => setShowCompareModal(false)}
                  className="p-2 rounded-lg hover:bg-muted text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div
                className={`grid gap-5 ${
                  compareCandidates.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
                }`}
              >
                {compareCandidates.map((c) => {
                  const dept = getDept(c.department_id);
                  const pts = parseManifestoPoints(c.manifesto);
                  const isPicked = shortlist[c.position_id] === c.id;
                  return (
                    <div
                      key={c.id}
                      className="border border-border rounded-xl p-5 flex flex-col justify-between gap-5 bg-[#fafafa]"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 rounded-full bg-white border border-border text-foreground font-bold flex items-center justify-center shrink-0">
                            {getInitials(c.full_name)}
                          </div>
                          <div>
                            <div className="font-bold text-foreground">{c.full_name}</div>
                            <div className="text-xs font-medium text-primary">
                              {getPosTitle(c.position_id)}
                            </div>
                            <div className="text-[11px] font-mono text-muted-foreground">
                              {dept?.code} · {c.level}
                            </div>
                          </div>
                        </div>

                        {c.slogan && (
                          <blockquote className="border-l-2 border-primary/50 pl-3 text-xs italic text-foreground/80">
                            &ldquo;{c.slogan}&rdquo;
                          </blockquote>
                        )}

                        <ul className="space-y-2">
                          {pts.map((pt, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs text-foreground leading-relaxed bg-white p-3 rounded-lg border border-border"
                            >
                              <span className="text-primary font-mono font-bold">
                                {i + 1}.
                              </span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleShortlist(c)}
                        className={`w-full py-2.5 rounded-xl text-xs font-bold transition-colors ${
                          isPicked
                            ? "bg-primary text-white"
                            : "bg-white border border-border text-foreground hover:border-primary hover:text-primary"
                        }`}
                      >
                        {isPicked ? "Saved to Shortlist ✓" : "Save to Shortlist"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full Campaign Plan Modal */}
      <AnimatePresence>
        {activeCandidate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveCandidate(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-border"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-border flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="h-12 w-12 rounded-full bg-neutral-100 border border-border text-foreground font-bold text-base flex items-center justify-center shrink-0">
                    {getInitials(activeCandidate.full_name)}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-primary">
                      {getPosTitle(activeCandidate.position_id)}
                    </div>
                    <h3 className="font-extrabold text-lg text-foreground">
                      {activeCandidate.full_name}
                    </h3>
                    <p className="text-xs font-mono text-muted-foreground">
                      {activeCandidate.matric_number} · {activeCandidate.level}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveCandidate(null)}
                  className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {activeCandidate.slogan && (
                  <blockquote className="border-l-2 border-primary pl-3.5 text-sm italic text-foreground/85">
                    &ldquo;{activeCandidate.slogan}&rdquo;
                  </blockquote>
                )}

                <div className="space-y-2.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    Campaign Plan
                  </div>
                  <ul className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {parseManifestoPoints(activeCandidate.manifesto).map((pt, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-foreground leading-relaxed bg-[#fafafa] p-3.5 rounded-xl border border-border"
                      >
                        <span className="font-mono font-bold text-primary text-xs mt-0.5">
                          0{i + 1}
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => toggleShortlist(activeCandidate)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                      shortlist[activeCandidate.position_id] === activeCandidate.id
                        ? "bg-muted text-foreground border border-border"
                        : "bg-primary text-white hover:bg-primary/90"
                    }`}
                  >
                    {shortlist[activeCandidate.position_id] === activeCandidate.id
                      ? "Saved to Shortlist ✓"
                      : "Save to Shortlist"}
                  </button>
                  <Link
                    to="/vote"
                    className="px-4 py-2.5 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-muted"
                  >
                    Go Vote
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
