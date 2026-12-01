import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, KeyRound, Mail } from "lucide-react";
import { toast } from "sonner";
import { useElection } from "@/context/ElectionContext";

export const VerifyVoterPage: React.FC = () => {
  const navigate = useNavigate();
  const { requestOtp, verifyOtp, voters, departments, isSupabaseMode } = useElection();

  const [step, setStep] = useState<"matric" | "otp">("matric");
  const [matric, setMatric] = useState("");
  const [otp, setOtp] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [studentName, setStudentName] = useState("");
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await requestOtp(matric);
    setLoading(false);

    if (!res.ok) {
      toast.error(res.error || "Unable to verify matric number.");
      return;
    }

    setMaskedEmail(res.maskedEmail || "");
    setStudentName(res.fullName || "");
    setDemoOtp(res.demoOtp || null);
    setStep("otp");
    toast.success("Verification code issued.");
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await verifyOtp(matric, otp);
    setLoading(false);

    if (!res.ok) {
      toast.error(res.error || "Invalid verification code.");
      return;
    }

    toast.success("Accreditation verified. Welcome to the voting booth.");
    navigate("/vote");
  };

  const getDeptCode = (deptId: string) =>
    departments.find((d) => d.id === deptId)?.code || "";

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#fafafa] py-12 sm:py-16 px-4">
      <div className="max-w-lg mx-auto space-y-8">
        {/* Editorial Header */}
        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
            Voter Accreditation
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Verify Your Identity
          </h1>
          <p className="text-sm text-muted-foreground">
            Confirm your matriculation number and 6-digit OTP to unlock your Departmental and
            Faculty ballots.
          </p>
        </div>

        {/* Clean 2-Step Indicator */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div
            className={`border-t-2 pt-2.5 transition-colors ${
              step === "matric" ? "border-primary text-foreground" : "border-primary/40 text-muted-foreground"
            }`}
          >
            <span className="font-mono font-bold text-primary mr-1.5">01</span>
            <span className="font-semibold">Matric Number</span>
          </div>
          <div
            className={`border-t-2 pt-2.5 transition-colors ${
              step === "otp" ? "border-primary text-foreground" : "border-border text-muted-foreground"
            }`}
          >
            <span className="font-mono font-bold text-primary mr-1.5">02</span>
            <span className="font-semibold">6-Digit OTP</span>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white border border-border rounded-2xl p-6 sm:p-8 card-shadow">
          {step === "matric" ? (
            <form onSubmit={handleRequestOtp} className="space-y-5">
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Matriculation Number
                </label>
                <input
                  type="text"
                  required
                  value={matric}
                  onChange={(e) => setMatric(e.target.value)}
                  placeholder="AK23/PAS/CSC/001"
                  className="w-full px-4 py-3 rounded-xl border border-input bg-white font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
                <p className="text-xs text-muted-foreground">
                  Must match your accredited student record on the ELCOM voter register.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? "Checking register..." : "Continue & Send OTP"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="bg-[#fafafa] border border-border rounded-xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  {studentName}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" />
                  Code sent to <span className="font-mono text-foreground">{maskedEmail}</span>
                </div>
                {demoOtp && (
                  <div className="mt-2 pt-2 border-t border-border text-xs flex items-center justify-between">
                    <span className="text-muted-foreground">Demo verification code:</span>
                    <button
                      type="button"
                      onClick={() => setOtp(demoOtp)}
                      className="font-mono font-bold text-primary hover:underline"
                    >
                      {demoOtp} (Click to fill)
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Enter 6-Digit Code
                </label>
                <div className="relative">
                  <KeyRound className="h-4 w-4 text-muted-foreground absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="000000"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-white font-mono text-lg tracking-[0.35em] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStep("matric");
                    setOtp("");
                  }}
                  className="px-4 py-3 rounded-xl border border-border text-sm font-semibold text-foreground hover:bg-muted"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="flex-1 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60"
                >
                  {loading ? "Verifying..." : "Enter Voting Booth"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Clean Sample Voters List (Demo Mode) */}
        {!isSupabaseMode && (
          <div className="bg-white border border-border rounded-2xl overflow-hidden card-shadow">
            <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                Sample Accredited Voters (Demo)
              </span>
              <span className="text-[11px] text-muted-foreground">Click to autofill</span>
            </div>
            <div className="divide-y divide-border">
              {voters.slice(0, 4).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setMatric(v.matric_number);
                    setStep("matric");
                  }}
                  className="w-full px-5 py-3 text-left hover:bg-[#fafafa] transition-colors flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-foreground">{v.full_name}</div>
                    <div className="text-[11px] font-mono text-muted-foreground">
                      {v.matric_number}
                    </div>
                  </div>
                  <span className="text-xs font-mono font-semibold text-primary">
                    {getDeptCode(v.department_id)} · {v.level}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
