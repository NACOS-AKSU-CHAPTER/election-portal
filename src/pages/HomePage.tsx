import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Gavel,
  Lock,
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
    <div className="bg-white">
      {/* Editorial Studio Hero */}
      <section className="bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-2 font-mono uppercase tracking-widest text-primary font-semibold">
                  <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  2025/2026 Polls Open
                </span>
                {primaryActiveElection && (
                  <>
                    <span className="text-border">|</span>
                    <CountdownTimer endsAt={primaryActiveElection.ends_at} compact />
                  </>
                )}
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-foreground leading-[1.06]">
                Departmental &amp; Faculty{" "}
                <span className="text-primary">Student Elections.</span>
              </h1>

              <p className="text-muted-foreground text-base sm:text-lg leading-relaxed max-w-lg">
                Cast your secret ballot for both{" "}
                <span className="text-foreground font-semibold">NACOS</span> and{" "}
                <span className="text-foreground font-semibold">Faculty</span> leadership. One
                accredited student, one verifiable vote—no queues, no tampering.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={voterSession ? "/vote" : "/verify"}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-colors"
                >
                  {voterSession ? "Go to My Ballots" : "Verify Matric & Vote"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/candidates"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white border border-border text-foreground font-semibold text-sm hover:border-foreground/40 transition-colors"
                >
                  Meet the Candidates
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-5 text-xs font-semibold text-muted-foreground">
                <Link
                  to="/results"
                  className="hover:text-primary underline underline-offset-4 transition-colors"
                >
                  View live results
                </Link>
                <Link
                  to="/verify-receipt"
                  className="hover:text-primary underline underline-offset-4 transition-colors"
                >
                  Verify a ballot receipt
                </Link>
              </div>
            </motion.div>

            {/* Right Interactive 3D NACOS Voting Particle Sculpture */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.08 }}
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

      {/* Clean Architectural Hairline Metrics Strip */}
      <section className="border-y border-border bg-[#fafafa]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border">
            {[
              { value: activeElections.length, label: "Active Elections" },
              { value: receipts.length, label: "Verified Ballots Cast" },
              { value: candidates.length, label: "Cleared Candidates" },
              { value: accreditedCount, label: "Accredited Voters" },
            ].map((stat) => (
              <div key={stat.label} className="py-6 lg:py-8 lg:px-8 first:lg:pl-0">
                <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                  {stat.value}
                </div>
                <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Elections Section with Department Eligibility Filter */}
      <section className="bg-[#fafafa] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Active Races
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Departmental &amp; Faculty Ballots
              </h2>
            </div>

            {/* Clean Department Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedDeptFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedDeptFilter === "all"
                    ? "bg-foreground text-white"
                    : "bg-white border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                All ({elections.length})
              </button>
              {departments.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedDeptFilter(d.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    selectedDeptFilter === d.id
                      ? "bg-primary text-white"
                      : "bg-white border border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {d.code}
                </button>
              ))}
            </div>
          </div>

          <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence mode="popLayout">
              {filteredElections.map((elec, idx) => {
                const elecReceipts = receipts.filter((r) => r.election_id === elec.id).length;
                const isFaculty = elec.scope === "faculty";
                return (
                  <motion.div
                    layout
                    key={elec.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white border border-border rounded-2xl p-6 card-shadow card-interactive flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-muted-foreground">
                          0{idx + 1} · {isFaculty ? "Faculty-Wide" : "Departmental"}
                        </span>
                        {elec.status === "voting" ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                            Voting Open
                          </span>
                        ) : (
                          <span className="font-medium text-muted-foreground capitalize">
                            {elec.status}
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="font-bold text-lg text-foreground leading-snug">
                          {elec.title}
                        </h3>
                        <p className="text-xs font-medium text-primary mt-1">
                          {getDeptName(elec.department_id)}
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                        {elec.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
                      <div className="text-xs font-mono text-muted-foreground">
                        <strong className="text-foreground">{elecReceipts}</strong> votes
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/results?election=${elec.id}`}
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-border text-foreground hover:border-foreground/30 transition-colors"
                        >
                          Results
                        </Link>
                        <Link
                          to={voterSession ? `/vote?election=${elec.id}` : "/verify"}
                          className="text-xs font-bold px-3.5 py-1.5 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
                        >
                          Vote
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Clean Numbered Voting Process (No repetitive icon boxes) */}
      <section className="bg-white border-t border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-xl space-y-1">
            <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
              How It Works
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Four simple steps from accreditation to receipt.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                num: "01",
                title: "Verify your matric",
                desc: "Enter your matriculation number to confirm your accredited status and department.",
              },
              {
                num: "02",
                title: "Enter 6-digit OTP",
                desc: "Confirm your identity with a one-time code sent to your registered student email.",
              },
              {
                num: "03",
                title: "Cast your ballots",
                desc: "Vote in your Departmental election and the Faculty-wide election in one session.",
              },
              {
                num: "04",
                title: "Keep your receipt",
                desc: "Receive an anonymous SHA-256 hash to verify your ballot on the public ledger.",
              },
            ].map((item) => (
              <div key={item.num} className="space-y-2.5 border-t-2 border-border pt-5">
                <div className="font-mono text-sm font-bold text-primary">{item.num}</div>
                <h3 className="font-bold text-base text-foreground">{item.title}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Understated Role Portals Access Strip */}
      <section className="bg-[#fafafa] border-t border-border py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
            Dedicated Dashboards
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                to: "/elcom",
                title: "ELCOM Board",
                desc: "Manage polls, candidate screening, voter accreditation, and results certification.",
                icon: Gavel,
              },
              {
                to: "/candidate",
                title: "Candidate Portal",
                desc: "Check ELCOM clearance, edit your campaign manifesto, and track your race.",
                icon: Award,
              },
              {
                to: "/admin",
                title: "System Admin",
                desc: "Configure departments, appoint ELCOM officers, and inspect global audit logs.",
                icon: Lock,
              },
            ].map(({ to, title, desc, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="group bg-white border border-border rounded-2xl p-5 hover:border-primary/50 transition-all flex flex-col justify-between gap-4 card-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 font-bold text-foreground">
                    <Icon className="h-4 w-4 text-primary" />
                    {title}
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
