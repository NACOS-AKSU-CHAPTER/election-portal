import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, KeyRound, Mail, ShieldCheck } from "lucide-react";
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
    toast.success("Verification code issued!");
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

    toast.success("Accreditation verified! Welcome to the voting booth.");
    navigate("/vote");
  };

  const getDeptCode = (deptId: string) =>
    departments.find((d) => d.id === deptId)?.code || "";

  return (
    <div className="max-w-xl mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
          Accredited Voter Verification
        </h1>
        <p className="text-sm text-muted-foreground">
          Confirm your matriculation number and 6-digit OTP to unlock your Departmental &amp;
          Faculty ballots.
        </p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 card-shadow">
        {step === "matric" ? (
          <form onSubmit={handleRequestOtp} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-foreground">
                Matriculation Number
              </label>
              <input
                type="text"
                required
                value={matric}
                onChange={(e) => setMatric(e.target.value)}
                placeholder="e.g. AK23/PAS/CSC/001"
                className="w-full px-4 py-3 rounded-xl border border-input bg-background font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <p className="text-xs text-muted-foreground">
                Must match your official student record on the ELCOM accredited voter register.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? "Checking Voter Register..." : "Send 6-Digit Verification Code"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="bg-secondary/80 border border-primary/20 rounded-xl p-4 space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {studentName}
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Mail className="h-3.5 w-3.5" />
                OTP sent to <span className="font-mono font-medium">{maskedEmail}</span>
              </div>
              {demoOtp && (
                <div className="mt-2 pt-2 border-t border-primary/15 text-xs text-primary flex items-center justify-between">
                  <span>Demo Mode OTP:</span>
                  <button
                    type="button"
                    onClick={() => setOtp(demoOtp)}
                    className="font-mono font-bold text-sm bg-white px-2.5 py-0.5 rounded border border-primary/30 hover:bg-primary/5"
                  >
                    {demoOtp} (Click to fill)
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-foreground">
                Enter 6-Digit OTP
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
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-background font-mono text-lg tracking-[0.35em] focus:outline-none focus:ring-2 focus:ring-primary"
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
                className="px-4 py-3 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:bg-muted"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Unlock Voting Booth"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Quick demo voter helper */}
      {!isSupabaseMode && (
        <div className="bg-white border border-dashed border-primary/30 rounded-2xl p-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">
            Quick-Test Sample Accredited Voters (Demo Mode)
          </div>
          <p className="text-xs text-muted-foreground">
            Click any student below to test how Departmental ballots automatically adapt to the
            voter&apos;s department while everyone gets the Faculty ballot:
          </p>
          <div className="grid sm:grid-cols-2 gap-2">
            {voters.slice(0, 4).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setMatric(v.matric_number);
                  setStep("matric");
                }}
                className="text-left p-2.5 rounded-xl border border-border hover:border-primary/50 hover:bg-secondary/50 transition-colors"
              >
                <div className="text-xs font-bold text-foreground">{v.full_name}</div>
                <div className="text-[11px] font-mono text-primary">
                  {v.matric_number} • {getDeptCode(v.department_id)}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
