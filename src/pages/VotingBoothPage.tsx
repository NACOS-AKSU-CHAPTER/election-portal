import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  Lock,
  ShieldCheck,
  Sparkles,
  Vote,
} from "lucide-react";
import { toast } from "sonner";
import { useElection } from "@/context/ElectionContext";
import { BallotReceipt } from "@/types/election";
import { CountdownTimer } from "@/components/CountdownTimer";
import { BallotDropOverlay, MiniBallotBoxDock } from "@/components/BallotDropAnimation";

export const VotingBoothPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { voterSession, elections, positions, candidates, departments, castBallot } = useElection();

  const eligibleElections = useMemo(() => {
    if (!voterSession) return [];
    return elections.filter(
      (e) =>
        e.scope === "faculty" ||
        (e.scope === "departmental" && e.department_id === voterSession.voter.department_id)
    );
  }, [elections, voterSession]);

  // Default to the first UNVOTED eligible election if available
  const defaultElectionId = useMemo(() => {
    const paramId = searchParams.get("election");
    if (paramId && eligibleElections.some((e) => e.id === paramId)) return paramId;
    if (voterSession) {
      const unvoted = eligibleElections.find(
        (e) => !voterSession.voted_election_ids.includes(e.id)
      );
      if (unvoted) return unvoted.id;
    }
    return eligibleElections[0]?.id || "";
  }, [searchParams, eligibleElections, voterSession]);

  const [selectedElectionId, setSelectedElectionId] = useState<string>(defaultElectionId);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [droppingBallot, setDroppingBallot] = useState(false);
  const [pendingReceipt, setPendingReceipt] = useState<BallotReceipt | null>(null);
  const [receipt, setReceipt] = useState<BallotReceipt | null>(null);
  const [lastPickKey, setLastPickKey] = useState(0);
  const [lastPickedName, setLastPickedName] = useState<string | null>(null);

  if (!voterSession) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-[#f6faf7] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-border rounded-3xl p-8 text-center space-y-5 card-shadow">
          <div className="h-14 w-14 rounded-2xl bg-primary text-white mx-auto flex items-center justify-center shadow-md shadow-primary/20">
            <Lock className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-foreground">Accreditation Required</h1>
            <p className="text-sm text-muted-foreground">
              Verify your matriculation number and 6-digit OTP to unlock your scoped Departmental
              and Faculty ballots.
            </p>
          </div>
          <Link
            to="/verify"
            className="inline-flex items-center justify-center gap-2 w-full px-6 py-3.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-colors shadow-sm"
          >
            <ShieldCheck className="h-4 w-4" />
            Verify Matric &amp; Enter Booth
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const activeElection =
    eligibleElections.find((e) => e.id === selectedElectionId) || eligibleElections[0] || null;

  const alreadyVoted = activeElection
    ? voterSession.voted_election_ids.includes(activeElection.id)
    : false;

  const nextUnvotedElection = eligibleElections.find(
    (e) => e.id !== activeElection?.id && !voterSession.voted_election_ids.includes(e.id)
  );

  const electionPositions = activeElection
    ? positions
        .filter((p) => p.election_id === activeElection.id)
        .sort((a, b) => a.display_order - b.display_order)
    : [];

  const selectedCount = electionPositions.filter((p) => Boolean(selections[p.id])).length;

  const handleSelectElection = (id: string) => {
    setSelectedElectionId(id);
    setSelections({});
    setConfirming(false);
    setReceipt(null);
  };

  const handleSubmitBallot = async () => {
    if (!activeElection) return;
    const payload = Object.entries(selections).map(([position_id, candidate_id]) => ({
      position_id,
      candidate_id,
    }));
    if (payload.length === 0) {
      toast.error("Please select at least one candidate before submitting.");
      return;
    }

    setSubmitting(true);
    const res = await castBallot(activeElection.id, payload);
    setSubmitting(false);

    if (!res.ok) {
      toast.error(res.error || "Failed to cast ballot.");
      setConfirming(false);
      return;
    }

    setConfirming(false);
    setPendingReceipt(res.receipt || null);
    setDroppingBallot(true);
    setSelections({});
    setLastPickKey(0);
    setLastPickedName(null);
  };

  const handleBallotDropComplete = () => {
    setDroppingBallot(false);
    setReceipt(pendingReceipt);
    setPendingReceipt(null);
    toast.success("Ballot securely sealed and recorded!");
  };

  const copyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    toast.success("Receipt hash copied to clipboard.");
  };

  const getDeptCode = (id: string) => departments.find((d) => d.id === id)?.code || "";

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-[#f6faf7] py-8 sm:py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* NACOS Emerald Accredited Voter Pass Banner */}
        <div className="nacos-green-band text-white rounded-3xl p-6 sm:p-7 shadow-xl shadow-primary/15 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="h-13 w-13 p-3 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-7 w-7 text-white" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                <Sparkles className="h-3 w-3" />
                Verified Accredited Voter Pass
              </div>
              <div className="text-xl font-extrabold mt-0.5 flex flex-wrap items-baseline gap-2">
                <span>{voterSession.voter.full_name}</span>
                <span className="font-mono text-xs bg-white/15 px-2.5 py-0.5 rounded-full font-semibold">
                  {voterSession.voter.matric_number}
                </span>
              </div>
              <div className="text-xs text-white/80 mt-0.5">
                {voterSession.voter.department_name} • {voterSession.voter.level}
              </div>
            </div>
          </div>

          <div className="bg-white/12 backdrop-blur-sm border border-white/20 rounded-2xl px-4 py-3 flex items-center gap-4 self-start md:self-center">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-white/75 font-bold">
                Ballots Completed
              </div>
              <div className="text-lg font-extrabold">
                {voterSession.voted_election_ids.length} / {eligibleElections.length}
              </div>
            </div>
            <div className="h-9 w-px bg-white/20" />
            <div className="text-xs font-semibold text-emerald-200">
              {voterSession.voted_election_ids.length >= eligibleElections.length
                ? "All Done ✓"
                : `${eligibleElections.length - voterSession.voted_election_ids.length} Remaining`}
            </div>
          </div>
        </div>

        {/* Ballot Selector Cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-extrabold uppercase tracking-wider text-primary">
              Your Eligible Ballots
            </div>
            <span className="text-xs text-muted-foreground">
              Click a ballot to switch between Departmental &amp; Faculty races
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {eligibleElections.map((elec) => {
              const isSelected = elec.id === activeElection?.id;
              const voted = voterSession.voted_election_ids.includes(elec.id);
              const isFaculty = elec.scope === "faculty";
              return (
                <button
                  key={elec.id}
                  onClick={() => handleSelectElection(elec.id)}
                  className={`text-left p-5 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 ${
                    isSelected
                      ? "border-primary bg-white shadow-md shadow-primary/10 ring-4 ring-primary/10"
                      : "border-border bg-white/90 hover:border-primary/40 hover:bg-white card-shadow"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        isFaculty
                          ? "bg-white border border-primary/35 text-primary"
                          : "bg-primary text-white"
                      }`}
                    >
                      {isFaculty ? (
                        <GraduationCap className="h-3.5 w-3.5" />
                      ) : (
                        <Building2 className="h-3.5 w-3.5" />
                      )}
                      {isFaculty ? "Faculty Ballot" : "Departmental Ballot"}
                    </span>

                    {voted ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-secondary text-primary">
                        <Check className="h-3 w-3" /> Cast
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
                        ● Ready to Vote
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="font-bold text-sm sm:text-base text-foreground leading-snug">
                      {elec.title}
                    </div>
                    {elec.status === "voting" && !voted && (
                      <CountdownTimer endsAt={elec.ends_at} compact />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Receipt Confirmation Card */}
        <AnimatePresence mode="wait">
          {receipt && (
            <motion.div
              key="receipt"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="bg-white border-2 border-primary rounded-3xl p-6 sm:p-8 space-y-5 card-shadow"
            >
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-2xl bg-primary text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    Your Secret Ballot Has Been Recorded!
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Save your anonymous SHA-256 verification hash below. It proves your ballot is
                    counted without ever revealing your choices.
                  </p>
                </div>
              </div>

              <div className="bg-secondary/60 border border-primary/20 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
                    Anonymous Digital Voting Receipt
                  </div>
                  <div className="font-mono text-xl font-extrabold text-foreground mt-0.5">
                    {receipt.receipt_hash}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Positions voted: {receipt.positions_count} • Recorded{" "}
                    {new Date(receipt.cast_at).toLocaleString()}
                  </div>
                </div>
                <button
                  onClick={() => copyHash(receipt.receipt_hash)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 self-start sm:self-center"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Hash
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                {nextUnvotedElection && (
                  <button
                    onClick={() => handleSelectElection(nextUnvotedElection.id)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90"
                  >
                    Vote in {nextUnvotedElection.scope === "faculty" ? "Faculty" : "Departmental"}{" "}
                    Ballot
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
                <Link
                  to={`/verify-receipt?hash=${receipt.receipt_hash}`}
                  className="text-xs font-bold px-4 py-2.5 rounded-xl bg-white border border-primary/25 text-primary hover:bg-secondary"
                >
                  Verify on Public Ledger
                </Link>
                <Link
                  to="/results"
                  className="text-xs font-bold px-4 py-2.5 rounded-xl border border-border text-foreground hover:bg-muted"
                >
                  View Live Results
                </Link>
              </div>
            </motion.div>
          )}

          {/* Active Ballot Content */}
          {activeElection && !receipt && (
            <motion.div
              key={activeElection.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
            >
              {alreadyVoted ? (
                <div className="bg-white border border-border rounded-3xl p-8 sm:p-10 text-center space-y-5 card-shadow">
                  <div className="h-14 w-14 rounded-2xl bg-secondary text-primary mx-auto flex items-center justify-center">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
                      Ballot Already Cast for {activeElection.title}
                    </h2>
                    <p className="text-sm text-muted-foreground max-w-lg mx-auto">
                      Your secret vote is safely locked in. Our one-student-one-vote policy prevents
                      duplicate submissions.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    {nextUnvotedElection && (
                      <button
                        onClick={() => handleSelectElection(nextUnvotedElection.id)}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 shadow-md shadow-primary/20"
                      >
                        <Vote className="h-4 w-4" />
                        Proceed to{" "}
                        {nextUnvotedElection.scope === "faculty" ? "Faculty" : "Departmental"}{" "}
                        Ballot
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                    <Link
                      to={`/results?election=${activeElection.id}`}
                      className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-colors ${
                        nextUnvotedElection
                          ? "border border-primary/25 text-primary bg-white hover:bg-secondary"
                          : "bg-primary text-white hover:bg-primary/90"
                      }`}
                    >
                      <BarChart3 className="h-4 w-4" />
                      View Election Results
                    </Link>
                  </div>
                </div>
              ) : activeElection.status !== "voting" ? (
                <div className="bg-white border border-border rounded-2xl p-6 flex items-center gap-3 text-foreground card-shadow">
                  <AlertCircle className="h-5 w-5 text-primary shrink-0" />
                  <div className="text-sm font-medium">
                    Voting for <strong>{activeElection.title}</strong> is currently{" "}
                    <span className="uppercase font-bold text-primary">
                      {activeElection.status}
                    </span>
                    .
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Sticky Progress Stepper */}
                  <div className="bg-white/95 backdrop-blur-md border border-border rounded-2xl p-4 card-shadow space-y-3 sticky top-20 z-20">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-foreground">
                        Ballot Progress ({selectedCount} of {electionPositions.length} positions)
                      </span>
                      <span className="font-mono font-bold text-primary">
                        {electionPositions.length
                          ? Math.round((selectedCount / electionPositions.length) * 100)
                          : 0}
                        % Complete
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-300"
                        style={{
                          width: `${
                            electionPositions.length
                              ? (selectedCount / electionPositions.length) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {electionPositions.map((pos, i) => {
                        const done = Boolean(selections[pos.id]);
                        return (
                          <a
                            key={pos.id}
                            href={`#pos-${pos.id}`}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                              done
                                ? "bg-primary text-white"
                                : "bg-secondary/70 text-primary hover:bg-secondary"
                            }`}
                          >
                            {done ? <Check className="h-3 w-3" /> : <span>{i + 1}.</span>}
                            {pos.title}
                          </a>
                        );
                      })}
                    </div>
                  </div>

                  {electionPositions.map((pos, idx) => {
                    const posCands = candidates.filter(
                      (c) => c.position_id === pos.id && c.is_approved
                    );
                    const chosenId = selections[pos.id];

                    return (
                      <div
                        id={`pos-${pos.id}`}
                        key={pos.id}
                        className="bg-white border border-border rounded-2xl p-6 card-shadow space-y-4 scroll-mt-48"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <span className="text-[11px] font-mono font-bold text-primary uppercase">
                              Position {idx + 1} of {electionPositions.length}
                            </span>
                            <h3 className="text-lg font-extrabold text-foreground">{pos.title}</h3>
                            <p className="text-xs text-muted-foreground">{pos.description}</p>
                          </div>
                          {chosenId ? (
                            <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary text-white shrink-0">
                              Selected ✓
                            </span>
                          ) : (
                            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary text-primary shrink-0">
                              Choose 1
                            </span>
                          )}
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                          {posCands.map((cand) => {
                            const isPicked = chosenId === cand.id;
                            return (
                              <button
                                key={cand.id}
                                type="button"
                                onClick={() => {
                                  setSelections((prev) => ({ ...prev, [pos.id]: cand.id }));
                                  setLastPickKey((k) => k + 1);
                                  setLastPickedName(cand.full_name);
                                }}
                                className={`text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                                  isPicked
                                    ? "border-primary bg-secondary/50 ring-2 ring-primary/15"
                                    : "border-border hover:border-primary/40 bg-white"
                                }`}
                              >
                                <div
                                  className={`h-5 w-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
                                    isPicked
                                      ? "border-primary bg-primary text-white"
                                      : "border-muted-foreground/40"
                                  }`}
                                >
                                  {isPicked && <Check className="h-3 w-3" />}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-sm text-foreground">
                                    {cand.full_name}
                                  </div>
                                  <div className="text-[11px] font-mono text-muted-foreground">
                                    {getDeptCode(cand.department_id)} • {cand.level}
                                  </div>
                                  {cand.slogan && (
                                    <div className="text-xs text-primary italic mt-1 line-clamp-1">
                                      &ldquo;{cand.slogan}&rdquo;
                                    </div>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {/* Submit Bar */}
                  <div className="bg-white border border-border rounded-2xl p-5 card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="text-sm text-muted-foreground">
                      Selected{" "}
                      <span className="font-extrabold text-primary">
                        {selectedCount} of {electionPositions.length}
                      </span>{" "}
                      positions for{" "}
                      <span className="font-bold text-foreground">{activeElection.title}</span>.
                    </div>
                    <button
                      type="button"
                      disabled={selectedCount === 0}
                      onClick={() => setConfirming(true)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-md shadow-primary/20"
                    >
                      <Vote className="h-4 w-4" />
                      Review &amp; Cast Ballot
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Interactive Mini NACOS Ballot Box Dock */}
        {activeElection && !alreadyVoted && !receipt && activeElection.status === "voting" && (
          <MiniBallotBoxDock
            selectedCount={selectedCount}
            totalPositions={electionPositions.length}
            lastPickKey={lastPickKey}
            lastCandidateName={lastPickedName}
            onReviewClick={() => setConfirming(true)}
          />
        )}

        {/* Full-Screen Immersive Ballot Box Drop Motion Graphics */}
        <BallotDropOverlay
          open={droppingBallot}
          electionTitle={activeElection?.title || "NACOS Election"}
          positionsCount={pendingReceipt?.positions_count || selectedCount || 1}
          onComplete={handleBallotDropComplete}
        />

        {/* Confirmation Modal */}
        <AnimatePresence>
          {confirming && activeElection && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-border"
              >
                <div className="space-y-1">
                  <h3 className="text-lg font-extrabold text-foreground">
                    Confirm Your Secret Ballot
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Once submitted, your ballot for <strong>{activeElection.title}</strong> is
                    final and cannot be changed.
                  </p>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {electionPositions.map((pos) => {
                    const picked = candidates.find((c) => c.id === selections[pos.id]);
                    return (
                      <div
                        key={pos.id}
                        className="flex items-center justify-between text-xs p-3 rounded-xl bg-secondary/50 border border-primary/15"
                      >
                        <span className="font-medium text-muted-foreground">{pos.title}</span>
                        <span className="font-bold text-foreground">
                          {picked ? picked.full_name : "Abstained"}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setConfirming(false)}
                    className="flex-1 py-2.5 rounded-xl border border-border text-sm font-bold hover:bg-muted"
                  >
                    Go Back
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitBallot}
                    className="flex-1 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-60"
                  >
                    {submitting ? "Submitting..." : "Cast Ballot Now"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
