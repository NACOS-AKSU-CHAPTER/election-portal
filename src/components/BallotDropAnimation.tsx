import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Lock, ShieldCheck } from "lucide-react";

interface BallotDropOverlayProps {
  open: boolean;
  electionTitle: string;
  positionsCount: number;
  onComplete: () => void;
}

const CONFETTI_PARTICLES = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2;
  const distance = 90 + (i % 4) * 32;
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 30,
    rotate: (i * 47) % 360,
    color: i % 3 === 0 ? "#095d29" : i % 3 === 1 ? "#22c55e" : "#bbf7d0",
    size: i % 2 === 0 ? 8 : 6,
  };
});

export const BallotDropOverlay: React.FC<BallotDropOverlayProps> = ({
  open,
  electionTitle,
  positionsCount,
  onComplete,
}) => {
  const [phase, setPhase] = useState<"ready" | "dropping" | "sealed">("ready");

  useEffect(() => {
    if (!open) {
      setPhase("ready");
      return;
    }

    setPhase("ready");
    const t1 = setTimeout(() => setPhase("dropping"), 450);
    const t2 = setTimeout(() => setPhase("sealed"), 1550);
    const t3 = setTimeout(() => onComplete(), 2750);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [open, onComplete]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#052011]/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            className="relative w-full max-w-md bg-white rounded-3xl p-8 text-center shadow-2xl border border-primary/20 overflow-hidden"
          >
            {/* Subtle radial studio glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle at 50% 45%, hsl(148 76% 42% / 0.14) 0%, transparent 65%)",
              }}
            />

            <div className="relative z-10 flex flex-col items-center">
              {/* Stage Visual: Ballot Slip + 3D NACOS Ballot Box */}
              <div className="relative h-64 w-64 flex items-end justify-center">
                {/* Particle burst when sealed */}
                {phase === "sealed" &&
                  CONFETTI_PARTICLES.map((p) => (
                    <motion.span
                      key={p.id}
                      initial={{ x: 0, y: -110, scale: 0, opacity: 1 }}
                      animate={{
                        x: p.x,
                        y: p.y - 110,
                        rotate: p.rotate,
                        scale: [0, 1.2, 0.7],
                        opacity: [1, 1, 0],
                      }}
                      transition={{ duration: 0.95, ease: "easeOut" }}
                      style={{
                        width: p.size,
                        height: p.size,
                        backgroundColor: p.color,
                      }}
                      className="absolute rounded-sm pointer-events-none"
                    />
                  ))}

                {/* Animated Ballot Card Sliding into Slot */}
                <motion.div
                  initial={{ y: -150, scale: 1, rotateX: 0, opacity: 0 }}
                  animate={
                    phase === "ready"
                      ? { y: -135, scale: 1, rotateX: 0, opacity: 1 }
                      : phase === "dropping"
                      ? { y: -42, scale: 0.92, rotateX: 28, opacity: 1 }
                      : { y: 12, scale: 0.76, rotateX: 45, opacity: 0 }
                  }
                  transition={{
                    duration: phase === "dropping" ? 0.95 : 0.45,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute bottom-[88px] z-10 w-36 bg-white border-2 border-primary rounded-xl p-3 shadow-xl flex flex-col items-center gap-1.5"
                >
                  <div className="flex items-center justify-between w-full border-b border-border pb-1">
                    <span className="text-[8px] font-mono font-bold text-primary uppercase">
                      Official Ballot
                    </span>
                    <Lock className="h-2.5 w-2.5 text-primary" />
                  </div>
                  <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center my-0.5 shadow-sm">
                    <Check className="h-5 w-5 stroke-[3]" />
                  </div>
                  <div className="w-full space-y-1">
                    <div className="h-1.5 w-4/5 mx-auto rounded-full bg-primary/25" />
                    <div className="h-1.5 w-3/5 mx-auto rounded-full bg-primary/15" />
                  </div>
                  <span className="text-[8px] font-mono font-semibold text-muted-foreground">
                    {positionsCount} POSITIONS SEALED
                  </span>
                </motion.div>

                {/* 3D NACOS Emerald Ballot Box */}
                <motion.div
                  animate={
                    phase === "sealed"
                      ? { scale: [1, 1.06, 0.97, 1], y: [0, 4, -2, 0] }
                      : { scale: 1, y: 0 }
                  }
                  transition={{ duration: 0.55 }}
                  className="relative z-20 w-52"
                >
                  {/* Top Lid & Glowing Slot */}
                  <div className="relative h-9 w-full bg-gradient-to-b from-[#168742] to-[#0b682f] rounded-t-2xl border-t-2 border-x-2 border-emerald-300/60 flex items-center justify-center shadow-inner">
                    {/* Illuminated Ballot Slot */}
                    <motion.div
                      animate={
                        phase === "dropping" || phase === "sealed"
                          ? {
                              boxShadow: [
                                "0 0 0px rgba(110,231,183,0.4)",
                                "0 0 22px rgba(110,231,183,1)",
                                "0 0 8px rgba(110,231,183,0.5)",
                              ],
                            }
                          : {}
                      }
                      transition={{ duration: 0.7 }}
                      className="h-2.5 w-28 rounded-full bg-[#041d0e] border border-emerald-300/80"
                    />
                  </div>

                  {/* Front Body with Official NACOS Logo */}
                  <div className="h-32 w-full bg-gradient-to-br from-[#0e6b32] via-[#095325] to-[#063819] rounded-b-2xl border-x-2 border-b-2 border-emerald-900 shadow-2xl flex flex-col items-center justify-center gap-1.5 relative overflow-hidden">
                    {/* Glass sheen */}
                    <div className="absolute -left-6 -top-6 h-32 w-20 bg-white/10 rotate-12 pointer-events-none" />

                    {/* Circular NACOS Seal */}
                    <div className="h-16 w-16 rounded-full bg-white p-1.5 shadow-lg border-2 border-emerald-300/70 flex items-center justify-center">
                      <img
                        src="/logo.png"
                        alt="NACOS Seal"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <span className="text-[9px] font-mono font-bold tracking-[0.2em] text-emerald-200 uppercase">
                      ELCOM BALLOT BOX
                    </span>
                  </div>

                  {/* Base Shadow */}
                  <div className="h-2.5 w-44 mx-auto bg-primary/15 blur-md rounded-full mt-1" />
                </motion.div>
              </div>

              {/* Dynamic Status Text */}
              <div className="mt-6 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-primary text-[11px] font-bold">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {phase === "ready" && "Preparing Secret Ballot..."}
                  {phase === "dropping" && "Dropping Ballot into ELCOM Box..."}
                  {phase === "sealed" && "Ballot Sealed & SHA-256 Verified!"}
                </div>
                <h3 className="text-lg font-extrabold text-foreground">
                  {phase === "sealed" ? "Vote Successfully Cast!" : electionTitle}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {phase === "sealed"
                    ? "Generating your anonymous cryptographic voting receipt..."
                    : "Encrypting selections and detaching voter identity..."}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface MiniBallotBoxDockProps {
  selectedCount: number;
  totalPositions: number;
  lastPickKey: number;
  lastCandidateName: string | null;
  onReviewClick: () => void;
}

export const MiniBallotBoxDock: React.FC<MiniBallotBoxDockProps> = ({
  selectedCount,
  totalPositions,
  lastPickKey,
  lastCandidateName,
  onReviewClick,
}) => {
  return (
    <div className="fixed bottom-5 right-5 z-30 flex items-end gap-3">
      {/* Live Mini Ballot Box with Animated Dropping Slip on Every Selection */}
      <motion.button
        type="button"
        onClick={onReviewClick}
        disabled={selectedCount === 0}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="relative flex items-center gap-3 bg-white border-2 border-primary/30 rounded-2xl pl-3 pr-4 py-2.5 shadow-2xl shadow-primary/20 disabled:opacity-75"
      >
        {/* Mini 3D Ballot Box Icon with animated slip */}
        <div className="relative h-12 w-12 flex items-end justify-center shrink-0">
          <AnimatePresence mode="popLayout">
            {lastPickKey > 0 && (
              <motion.div
                key={lastPickKey}
                initial={{ y: -28, opacity: 1, scale: 0.9 }}
                animate={{ y: 2, opacity: 0, scale: 0.6 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-0 z-10 h-6 w-6 rounded bg-white border-2 border-primary flex items-center justify-center shadow"
              >
                <Check className="h-3.5 w-3.5 text-primary stroke-[3]" />
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            key={`box-${lastPickKey}`}
            animate={lastPickKey > 0 ? { scale: [1, 1.12, 0.96, 1] } : {}}
            transition={{ duration: 0.35 }}
            className="relative z-20 w-11 h-9 rounded-lg bg-gradient-to-br from-[#0e6b32] to-[#063819] border border-emerald-300/60 flex flex-col items-center justify-center shadow-md"
          >
            <div className="h-1 w-6 rounded-full bg-[#041d0e] border border-emerald-300/70 mb-1" />
            <div className="h-4 w-4 rounded-full bg-white p-0.5 flex items-center justify-center">
              <img src="/logo.png" alt="NACOS" className="h-full w-full object-contain" />
            </div>
          </motion.div>
        </div>

        <div className="text-left leading-tight">
          <div className="text-[10px] font-bold uppercase tracking-wider text-primary">
            My Ballot Box
          </div>
          <div className="text-xs font-extrabold text-foreground">
            {selectedCount} / {totalPositions} Selected
          </div>
          {lastCandidateName && (
            <div className="text-[10px] text-muted-foreground max-w-[140px] truncate">
              + {lastCandidateName}
            </div>
          )}
        </div>
      </motion.button>
    </div>
  );
};
