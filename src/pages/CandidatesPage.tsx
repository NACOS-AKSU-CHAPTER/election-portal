import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  Check,
  FileText,
  GitCompareArrows,
  GraduationCap,
  Search,
  User,
  Vote,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useElection } from "@/context/ElectionContext";
import { Candidate } from "@/types/election";

export const CandidatesPage: React.FC = () => {
  const { elections, positions, candidates, departments } = useElection();
  const [selectedElectionId, setSelectedElectionId] = useState<string>(elections[0]?.id || "");
  const [query, setQuery] = useState("");
  const [activeManifesto, setActiveManifesto] = useState<Candidate | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const selectedElection =
    elections.find((e) => e.id === selectedElectionId) || elections[0] || null;

  const electionPositions = useMemo(() => {
    if (!selectedElection) return [];
    return positions
      .filter((p) => p.election_id === selectedElection.id)
      .sort((a, b) => a.display_order - b.display_order);
  }, [positions, selectedElection]);

  const compareCandidates = useMemo(
    () => candidates.filter((c) => compareIds.includes(c.id)),
    [candidates, compareIds]
  );

  const toggleCompare = (cand: Candidate) => {
    setCompareIds((prev) => {
      if (prev.includes(cand.id)) {
        return prev.filter((id) => id !== cand.id);
      }
      if (prev.length >= 3) {
        toast.info("You can compare up to 3 candidates side by side.");
        return prev;
      }
      return [...prev, cand.id];
    });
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            ELCOM Cleared Aspirants
          </span>
          <h1 className="text-3xl font-extrabold text-foreground mt-0.5">
            Candidates &amp; Manifestos
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Inspect manifestos or select up to 3 candidates to compare their agendas side by side.
          </p>
        </div>
        <Link
          to="/vote"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors self-start shadow-sm"
        >
          <Vote className="h-4 w-4" />
          Proceed to Voting Booth
        </Link>
      </div>

      {/* Election switcher tabs + search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search candidate or slogan..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Positions & Candidate cards */}
      <div className="space-y-10">
        {electionPositions.map((pos) => {
          const posCands = candidates
            .filter((c) => c.position_id === pos.id && c.is_approved)
            .filter(
              (c) =>
                !query.trim() ||
                c.full_name.toLowerCase().includes(query.toLowerCase()) ||
                c.slogan.toLowerCase().includes(query.toLowerCase())
            );

          if (query.trim() && posCands.length === 0) return null;

          return (
            <section key={pos.id} className="space-y-4">
              <div className="border-b border-border pb-2.5 flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-foreground">{pos.title}</h2>
                  <p className="text-xs text-muted-foreground">{pos.description}</p>
                </div>
                <span className="text-xs font-bold text-primary bg-secondary px-3 py-1 rounded-full shrink-0">
                  {posCands.length} Candidate{posCands.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {posCands.map((cand) => {
                  const dept = getDept(cand.department_id);
                  const isCompared = compareIds.includes(cand.id);
                  return (
                    <motion.div
                      key={cand.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`bg-white border-2 rounded-2xl p-5 card-shadow card-interactive flex flex-col justify-between gap-4 ${
                        isCompared ? "border-primary ring-2 ring-primary/15" : "border-border"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center gap-3.5">
                          {cand.photo_url ? (
                            <img
                              src={cand.photo_url}
                              alt={cand.full_name}
                              className="h-14 w-14 rounded-2xl object-cover border border-border"
                            />
                          ) : (
                            <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary font-extrabold text-lg flex items-center justify-center border border-primary/20 shrink-0">
                              {getInitials(cand.full_name)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h3 className="font-bold text-base text-foreground truncate">
                              {cand.full_name}
                            </h3>
                            <div className="text-xs font-mono text-muted-foreground">
                              {dept?.code} • {cand.level}
                            </div>
                            <div className="text-[11px] font-mono text-primary/80">
                              {cand.matric_number}
                            </div>
                          </div>
                        </div>

                        {cand.slogan && (
                          <div className="text-xs italic text-primary font-semibold bg-secondary/75 px-3 py-2 rounded-xl">
                            &ldquo;{cand.slogan}&rdquo;
                          </div>
                        )}

                        <p className="text-xs text-muted-foreground line-clamp-3 whitespace-pre-line leading-relaxed">
                          {cand.manifesto}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => setActiveManifesto(cand)}
                          className="flex-1 py-2 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-secondary hover:border-primary/30 transition-colors flex items-center justify-center gap-1.5"
                        >
                          <FileText className="h-3.5 w-3.5 text-primary" />
                          Manifesto
                        </button>
                        <button
                          onClick={() => toggleCompare(cand)}
                          className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1 ${
                            isCompared
                              ? "bg-primary text-white border-primary"
                              : "bg-white text-primary border-primary/25 hover:bg-secondary"
                          }`}
                        >
                          {isCompared ? (
                            <>
                              <Check className="h-3.5 w-3.5" /> Added
                            </>
                          ) : (
                            <>
                              <GitCompareArrows className="h-3.5 w-3.5" /> Compare
                            </>
                          )}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Floating Compare Tray */}
      <AnimatePresence>
        {compareIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-2xl bg-primary text-white rounded-2xl px-4 py-3 shadow-2xl flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 flex-wrap">
              <GitCompareArrows className="h-4 w-4 shrink-0" />
              <span className="text-xs font-bold">Comparing ({compareIds.length}/3):</span>
              {compareCandidates.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1 text-[11px] bg-white/15 px-2.5 py-1 rounded-full font-semibold"
                >
                  {c.full_name.split(" ")[0]}
                  <button onClick={() => toggleCompare(c)} className="hover:text-emerald-200">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCompareIds([])}
                className="text-xs font-semibold text-white/80 hover:text-white px-2"
              >
                Clear
              </button>
              <button
                disabled={compareIds.length < 2}
                onClick={() => setShowCompareModal(true)}
                className="px-4 py-1.5 rounded-xl bg-white text-primary text-xs font-extrabold hover:bg-emerald-50 disabled:opacity-50"
              >
                Compare Side-by-Side
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {showCompareModal && compareCandidates.length >= 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowCompareModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="bg-white rounded-3xl max-w-5xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-border max-h-[88vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <h3 className="text-xl font-extrabold text-foreground">
                    Side-by-Side Candidate Comparison
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Compare slogans, academic levels, and manifestos directly.
                  </p>
                </div>
                <button
                  onClick={() => setShowCompareModal(false)}
                  className="p-2 rounded-xl bg-muted hover:bg-secondary text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div
                className={`grid gap-4 ${
                  compareCandidates.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
                }`}
              >
                {compareCandidates.map((c) => {
                  const dept = getDept(c.department_id);
                  return (
                    <div
                      key={c.id}
                      className="border border-border rounded-2xl p-5 space-y-4 bg-[#f9fcfa]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-xl bg-primary text-white font-extrabold flex items-center justify-center shrink-0">
                          {getInitials(c.full_name)}
                        </div>
                        <div>
                          <div className="font-bold text-foreground">{c.full_name}</div>
                          <div className="text-xs font-semibold text-primary">
                            {getPosTitle(c.position_id)}
                          </div>
                          <div className="text-[11px] font-mono text-muted-foreground">
                            {dept?.code} • {c.level}
                          </div>
                        </div>
                      </div>
                      {c.slogan && (
                        <div className="text-xs italic font-semibold text-primary bg-white border border-primary/15 px-3 py-2 rounded-xl">
                          &ldquo;{c.slogan}&rdquo;
                        </div>
                      )}
                      <div className="text-xs text-foreground whitespace-pre-line leading-relaxed bg-white p-4 rounded-xl border border-border">
                        {c.manifesto}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manifesto Modal */}
      <AnimatePresence>
        {activeManifesto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveManifesto(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-border"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-primary text-white flex items-center justify-center font-bold">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground">
                      {activeManifesto.full_name}
                    </h3>
                    <p className="text-xs font-mono text-muted-foreground">
                      {activeManifesto.matric_number} • {activeManifesto.level}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveManifesto(null)}
                  className="p-1.5 rounded-lg bg-muted hover:bg-secondary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {activeManifesto.slogan && (
                <div className="text-sm font-semibold text-primary bg-secondary px-3.5 py-2.5 rounded-xl">
                  &ldquo;{activeManifesto.slogan}&rdquo;
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Official Manifesto &amp; Agenda
                </div>
                <div className="text-sm text-foreground whitespace-pre-line leading-relaxed bg-muted/40 p-4 rounded-xl border border-border max-h-72 overflow-y-auto">
                  {activeManifesto.manifesto}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
