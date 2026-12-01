import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  FileCheck2,
  Filter,
  GraduationCap,
  Lock,
  ShieldCheck,
  Users,
  Vote,
} from "lucide-react";
import { useElection } from "@/context/ElectionContext";
import { VotingParticleHero } from "@/components/VotingParticleHero";
import { CountdownTimer } from "@/components/CountdownTimer";

export const HomePage: React.FC = () => {
  const { elections, departments, candidates, receipts, voters, voterSession } = useElection();
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>("all");

  const activeElections = elections.filter((e) => e.status === "voting");
  const accreditedCount = voters.filter((v) => v.is_accredited).length;
  const primaryActiveElection = activeElections[0] || elections[0];

  const filteredElections = useMemo(() => {
    if (selectedDeptFilter === "all") return elections;
    return elections.filter(
      (e) => e.scope === "faculty" || e.department_id === selectedDeptFilter
    );
  }, [elections, selectedDeptFilter]);

  const getDeptName = (deptId: string | null) => {
    if (!deptId) return "All Faculty Departments";
    return departments.find((d) => d.id === deptId)?.name || "Department";
  };

  return (
    <div className="space-y-16 pb-14">
      {/* Pure NACOS Green & White Studio Hero with 3D Particle Sculpture */}
      <section className="nacos-studio-bg border-b border-border overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-primary/25 text-primary text-xs font-bold tracking-wide shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  NACOS &amp; FACULTY ELCOM • POLLS OPEN
                </div>
                {primaryActiveElection && (
                  <CountdownTimer endsAt={primaryActiveElection.ends_at} />
                )}
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-foreground leading-[1.08]">
                Your Voice.{" "}
                <span className="text-primary">Verified, Secret &amp; Instant.</span>
              </h1>

              <p className="text-muted-foreground text-base sm:text-lg leading-relaxed max-w-xl">
                Official electronic voting portal for{" "}
                <span className="font-semibold text-foreground">Departmental (NACOS)</span> and{" "}
                <span className="font-semibold text-foreground">Faculty</span> student elections.
                Protected by matric accreditation, 6-digit OTP verification, and anonymous SHA-256
                ballot receipts.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={voterSession ? "/vote" : "/verify"}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
                >
                  <Vote className="h-4 w-4" />
                  {voterSession ? "Enter Voting Booth" : "Verify Matric & Vote"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/candidates"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white border border-primary/25 text-primary font-semibold text-sm hover:bg-secondary transition-all"
                >
                  <Users className="h-4 w-4" />
                  Meet Candidates
                </Link>
                <Link
                  to="/results"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white border border-border text-foreground font-semibold text-sm hover:border-primary/40 hover:text-primary transition-all"
                >
                  <BarChart3 className="h-4 w-4" />
                  Live Results
                </Link>
              </div>

              {/* Trust Strip */}
              <div className="pt-4 border-t border-border/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  1 Accredited Student = 1 Vote
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-primary" />
                  Zero-Link Secret Ballot
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Public SHA-256 Receipt Ledger
                </span>
              </div>
            </motion.div>

            {/* Right Interactive 3D NACOS Voting Particle Sculpture */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <VotingParticleHero
                imageSrc="/voting-hero.jpg"
                ballotsCount={receipts.length}
                activeRacesCount={activeElections.length}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* NACOS Signature Green Live Metrics Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="nacos-green-band rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-primary/15"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold">{activeElections.length}</div>
              <div className="text-xs font-medium text-white/80">Active Elections Open</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold">{receipts.length}</div>
              <div className="text-xs font-medium text-white/80">Verified Ballots Cast</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold">{candidates.length}</div>
              <div className="text-xs font-medium text-white/80">ELCOM-Cleared Candidates</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold">{accreditedCount}</div>
              <div className="text-xs font-medium text-white/80">Accredited Sample Register</div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Active Elections Section with Interactive Department Filter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Scoped Ballots
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mt-0.5">
              Departmental &amp; Faculty Elections
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Select your department below to preview the exact ballots you&apos;ll unlock upon
              verification.
            </p>
          </div>
          <Link
            to="/verify-receipt"
            className="text-sm font-bold text-primary hover:underline inline-flex items-center gap-1.5"
          >
            <FileCheck2 className="h-4 w-4" />
            Verify a voting receipt
          </Link>
        </div>

        {/* Interactive Department Eligibility Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 bg-secondary/50 p-2 rounded-2xl border border-primary/10">
          <span className="inline-flex items-center gap-1.5 px-2.5 text-xs font-bold text-primary">
            <Filter className="h-3.5 w-3.5" />
            My Department:
          </span>
          <button
            type="button"
            onClick={() => setSelectedDeptFilter("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedDeptFilter === "all"
                ? "bg-primary text-white shadow-sm"
                : "bg-white text-foreground hover:text-primary border border-border"
            }`}
          >
            All Elections ({elections.length})
          </button>
          {departments.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedDeptFilter(d.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedDeptFilter === d.id
                  ? "bg-primary text-white shadow-sm"
                  : "bg-white text-foreground hover:text-primary border border-border"
              }`}
            >
              {d.code} — {d.name.split(" ")[0]}
            </button>
          ))}
        </div>

        <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredElections.map((elec) => {
              const elecReceipts = receipts.filter((r) => r.election_id === elec.id).length;
              const isFaculty = elec.scope === "faculty";
              return (
                <motion.div
                  layout
                  key={elec.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.22 }}
                  className="bg-white border border-border rounded-2xl p-6 card-shadow card-interactive flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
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
                        {isFaculty ? "Faculty-Wide" : "Departmental"}
                      </span>
                      {elec.status === "voting" ? (
                        <CountdownTimer endsAt={elec.ends_at} compact />
                      ) : (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full capitalize bg-muted text-muted-foreground">
                          {elec.status}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-lg text-foreground leading-snug">
                        {elec.title}
                      </h3>
                      <p className="text-xs font-semibold text-primary mt-1">
                        Eligibility: {getDeptName(elec.department_id)}
                      </p>
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                      {elec.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">
                      <span className="font-extrabold text-foreground">{elecReceipts}</span> ballots
                      cast
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/results?election=${elec.id}`}
                        className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-border text-foreground hover:border-primary/40 hover:text-primary transition-colors"
                      >
                        Results
                      </Link>
                      <Link
                        to={voterSession ? `/vote?election=${elec.id}` : "/verify"}
                        className="text-xs font-bold px-4 py-2 rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors"
                      >
                        Vote Now
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-secondary/45 border border-primary/15 rounded-3xl p-8 sm:p-10">
          <div className="max-w-xl mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Electoral Process
            </span>
            <h2 className="text-2xl font-extrabold text-foreground mt-1">
              How Electronic Accreditation &amp; Voting Works
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: "01",
                title: "Matric Lookup",
                desc: "Enter your university matriculation number to confirm your accredited status and department.",
                icon: ShieldCheck,
              },
              {
                step: "02",
                title: "6-Digit OTP",
                desc: "Verify your identity with a one-time passcode delivered to your registered student email.",
                icon: Lock,
              },
              {
                step: "03",
                title: "Scoped Ballots",
                desc: "Vote in your Departmental election and the Faculty-wide election with one vote per student.",
                icon: Vote,
              },
              {
                step: "04",
                title: "Receipt Hash",
                desc: "Receive an anonymous SHA-256 receipt code to confirm your ballot was tallied in the ledger.",
                icon: CheckCircle2,
              },
            ].map(({ step, title, desc, icon: Icon }) => (
              <div
                key={step}
                className="bg-white border border-border rounded-2xl p-5 space-y-3 card-shadow card-interactive"
              >
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-primary text-white flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-mono font-bold text-primary/70">STEP {step}</span>
                </div>
                <h3 className="font-bold text-foreground">{title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
