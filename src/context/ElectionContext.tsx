import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AuditLog,
  BallotReceipt,
  BallotRecord,
  BallotSelection,
  Candidate,
  Department,
  ElcomOfficer,
  Election,
  ElectionStatus,
  Position,
  ScreeningStatus,
  Voter,
  VoterSession,
} from "@/types/election";
import {
  SEED_AUDIT_LOGS,
  SEED_CANDIDATES,
  SEED_DEPARTMENTS,
  SEED_ELCOM_OFFICERS,
  SEED_ELECTIONS,
  SEED_POSITIONS,
  SEED_VOTERS,
  SEED_VOTES,
} from "@/lib/seedData";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const STORAGE_KEY = "aksu_elcom_state_v2";
const VOTER_SESSION_KEY = "aksu_elcom_voter_session";
const ELCOM_SESSION_KEY = "aksu_elcom_board_session";
const SYSADMIN_SESSION_KEY = "aksu_sysadmin_session";
const CANDIDATE_SESSION_KEY = "aksu_candidate_session";

interface PersistedState {
  departments: Department[];
  elcomOfficers: ElcomOfficer[];
  elections: Election[];
  positions: Position[];
  candidates: Candidate[];
  voters: Voter[];
  ballots: BallotRecord[];
  receipts: BallotReceipt[];
  turnoutMap: Record<string, string[]>;
  auditLogs: AuditLog[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PersistedState;
    }
  } catch {
    // fallback to seed
  }
  return {
    departments: SEED_DEPARTMENTS,
    elcomOfficers: SEED_ELCOM_OFFICERS,
    elections: SEED_ELECTIONS,
    positions: SEED_POSITIONS,
    candidates: SEED_CANDIDATES.map((c) => ({
      ...c,
      screening_status: c.is_approved ? "approved" : "pending",
      screening_note: c.is_approved ? "Cleared by ELCOM Screening Committee." : "",
    })),
    voters: SEED_VOTERS,
    ballots: SEED_VOTES.ballots,
    receipts: SEED_VOTES.receipts,
    turnoutMap: {},
    auditLogs: SEED_AUDIT_LOGS,
  };
}

async function generateReceiptHash(seed: string): Promise<string> {
  const data = new TextEncoder().encode(seed + "-" + crypto.randomUUID());
  const buf = await crypto.subtle.digest("SHA-256", data);
  const hex = Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `ELC-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

interface PendingOtp {
  matric: string;
  code: string;
  maskedEmail: string;
  fullName: string;
  expiresAt: number;
}

interface ElectionContextValue {
  isSupabaseMode: boolean;
  departments: Department[];
  elcomOfficers: ElcomOfficer[];
  elections: Election[];
  positions: Position[];
  candidates: Candidate[];
  voters: Voter[];
  ballots: BallotRecord[];
  receipts: BallotReceipt[];
  auditLogs: AuditLog[];

  // Sessions
  voterSession: VoterSession | null;
  isElcom: boolean;
  elcomName: string | null;
  isSystemAdmin: boolean;
  systemAdminName: string | null;
  isAdmin: boolean; // true if either ELCOM or System Admin (used for results preview)
  candidateSession: Candidate | null;

  // Voter auth & voting
  requestOtp: (
    matric: string
  ) => Promise<{ ok: boolean; error?: string; maskedEmail?: string; fullName?: string; demoOtp?: string }>;
  verifyOtp: (matric: string, code: string) => Promise<{ ok: boolean; error?: string }>;
  logoutVoter: () => void;
  castBallot: (
    electionId: string,
    selections: BallotSelection[]
  ) => Promise<{ ok: boolean; error?: string; receipt?: BallotReceipt }>;
  lookupReceipt: (hash: string) => BallotReceipt | null;

  // ELCOM Board auth & operations
  loginElcom: (credential: string, password?: string) => Promise<{ ok: boolean; error?: string }>;
  logoutElcom: () => void;
  toggleResultsPublished: (electionId: string) => Promise<void>;
  updateElectionStatus: (electionId: string, status: ElectionStatus) => Promise<void>;
  createElection: (input: Omit<Election, "id">) => Promise<void>;
  createPosition: (input: Omit<Position, "id">) => Promise<void>;
  createCandidate: (input: Omit<Candidate, "id">) => Promise<void>;
  deleteCandidate: (candidateId: string) => Promise<void>;
  updateCandidateScreening: (
    candidateId: string,
    status: ScreeningStatus,
    note?: string
  ) => Promise<void>;
  addVoter: (input: Omit<Voter, "id">) => Promise<{ ok: boolean; error?: string }>;
  importVotersCsv: (csvText: string) => Promise<{ added: number; skipped: number }>;
  toggleVoterAccreditation: (voterId: string) => Promise<void>;

  // System Admin auth & governance
  loginSystemAdmin: (credential: string, password?: string) => Promise<{ ok: boolean; error?: string }>;
  logoutSystemAdmin: () => void;
  addDepartment: (input: Omit<Department, "id">) => Promise<{ ok: boolean; error?: string }>;
  deleteDepartment: (deptId: string) => Promise<void>;
  addElcomOfficer: (input: Omit<ElcomOfficer, "id">) => Promise<{ ok: boolean; error?: string }>;
  toggleElcomOfficer: (officerId: string) => Promise<void>;
  resetDemoData: () => void;

  // Candidate Portal auth & profile editing
  loginCandidate: (matric: string) => Promise<{ ok: boolean; error?: string }>;
  logoutCandidate: () => void;
  updateCandidateProfile: (
    candidateId: string,
    updates: { slogan: string; manifesto: string; photo_url?: string }
  ) => Promise<{ ok: boolean; error?: string }>;
}

const ElectionContext = createContext<ElectionContextValue | undefined>(undefined);

export const ElectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [pendingOtp, setPendingOtp] = useState<PendingOtp | null>(null);

  const [voterSession, setVoterSession] = useState<VoterSession | null>(() => {
    try {
      const raw = sessionStorage.getItem(VOTER_SESSION_KEY);
      return raw ? (JSON.parse(raw) as VoterSession) : null;
    } catch {
      return null;
    }
  });

  const [elcomName, setElcomName] = useState<string | null>(() =>
    sessionStorage.getItem(ELCOM_SESSION_KEY)
  );
  const [systemAdminName, setSystemAdminName] = useState<string | null>(() =>
    sessionStorage.getItem(SYSADMIN_SESSION_KEY)
  );
  const [candidateIdSession, setCandidateIdSession] = useState<string | null>(() =>
    sessionStorage.getItem(CANDIDATE_SESSION_KEY)
  );

  const candidateSession = candidateIdSession
    ? state.candidates.find((c) => c.id === candidateIdSession) || null
    : null;

  useEffect(() => {
    if (!isSupabaseConfigured) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const loadSupabaseData = async () => {
      const [deptsRes, elecsRes, posRes, candsRes, receiptsRes, ballotsRes] = await Promise.all([
        supabase!.from("departments").select("*").order("name"),
        supabase!.from("elections").select("*").order("created_at", { ascending: false }),
        supabase!.from("positions").select("*").order("display_order"),
        supabase!.from("candidates").select("*").order("full_name"),
        supabase!.from("ballot_receipts").select("*").order("cast_at", { ascending: false }),
        supabase!.from("ballots").select("*"),
      ]);

      setState((prev) => ({
        ...prev,
        departments: (deptsRes.data as Department[]) || prev.departments,
        elections: (elecsRes.data as Election[]) || prev.elections,
        positions: (posRes.data as Position[]) || prev.positions,
        candidates: (candsRes.data as Candidate[]) || prev.candidates,
        receipts: (receiptsRes.data as BallotReceipt[]) || prev.receipts,
        ballots: (ballotsRes.data as BallotRecord[]) || prev.ballots,
      }));
    };

    loadSupabaseData();

    const channel = supabase
      .channel("elcom-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "elections" }, loadSupabaseData)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "ballots" }, loadSupabaseData)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "ballot_receipts" }, loadSupabaseData)
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, []);

  const appendAuditLog = (actor: string, action: string, details: string) => {
    const entry: AuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actor,
      action,
      details,
      created_at: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, auditLogs: [entry, ...prev.auditLogs] }));
  };

  // ---------------- VOTER AUTH & BALLOT ----------------
  const requestOtp: ElectionContextValue["requestOtp"] = async (matric) => {
    const normalized = matric.trim().toUpperCase();
    if (!normalized) return { ok: false, error: "Please enter your matriculation number." };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.rpc("request_voter_otp", { p_matric: normalized });
      if (error) return { ok: false, error: error.message };
      if (!data?.ok) return { ok: false, error: data?.error || "Unable to verify matric number." };
      return { ok: true, maskedEmail: data.masked_email, fullName: data.full_name };
    }

    const voter = state.voters.find((v) => v.matric_number.toUpperCase() === normalized);
    if (!voter) {
      return { ok: false, error: "Matric number not found in the accredited voter register." };
    }
    if (!voter.is_accredited) {
      return { ok: false, error: "Your voter record is pending ELCOM accreditation." };
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const maskedEmail = voter.email.replace(/(^.{2}).*(@.*$)/, "$1***$2");
    setPendingOtp({
      matric: normalized,
      code,
      maskedEmail,
      fullName: voter.full_name,
      expiresAt: Date.now() + 15 * 60 * 1000,
    });
    return { ok: true, maskedEmail, fullName: voter.full_name, demoOtp: code };
  };

  const verifyOtp: ElectionContextValue["verifyOtp"] = async (matric, code) => {
    const normalized = matric.trim().toUpperCase();
    const trimmedCode = code.trim();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.rpc("verify_voter_otp", {
        p_matric: normalized,
        p_otp: trimmedCode,
      });
      if (error) return { ok: false, error: error.message };
      if (!data?.ok) return { ok: false, error: data?.error || "Invalid verification code." };
      const session: VoterSession = {
        voter: data.voter,
        voted_election_ids: data.voted_election_ids || [],
      };
      setVoterSession(session);
      sessionStorage.setItem(VOTER_SESSION_KEY, JSON.stringify(session));
      return { ok: true };
    }

    if (!pendingOtp || pendingOtp.matric !== normalized) {
      return { ok: false, error: "Please request a verification code first." };
    }
    if (Date.now() > pendingOtp.expiresAt) {
      return { ok: false, error: "Verification code expired. Request a new code." };
    }
    if (pendingOtp.code !== trimmedCode) {
      return { ok: false, error: "Incorrect 6-digit OTP code." };
    }

    const voter = state.voters.find((v) => v.matric_number.toUpperCase() === normalized)!;
    const dept = state.departments.find((d) => d.id === voter.department_id)!;
    const session: VoterSession = {
      voter: { ...voter, department_code: dept.code, department_name: dept.name },
      voted_election_ids: state.turnoutMap[voter.id] || [],
    };
    setVoterSession(session);
    sessionStorage.setItem(VOTER_SESSION_KEY, JSON.stringify(session));
    setPendingOtp(null);
    return { ok: true };
  };

  const logoutVoter = () => {
    setVoterSession(null);
    sessionStorage.removeItem(VOTER_SESSION_KEY);
  };

  const castBallot: ElectionContextValue["castBallot"] = async (electionId, selections) => {
    if (!voterSession) return { ok: false, error: "You must be verified to vote." };
    const election = state.elections.find((e) => e.id === electionId);
    if (!election || election.status !== "voting") {
      return { ok: false, error: "Voting is currently closed for this election." };
    }
    if (
      election.scope === "departmental" &&
      election.department_id !== voterSession.voter.department_id
    ) {
      return { ok: false, error: "You are not eligible to vote in this departmental election." };
    }
    if (voterSession.voted_election_ids.includes(electionId)) {
      return { ok: false, error: "You have already cast your ballot in this election." };
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.rpc("cast_election_ballot", {
        p_election_id: electionId,
        p_voter_id: voterSession.voter.id,
        p_selections: selections,
      });
      if (error) return { ok: false, error: error.message };
      if (!data?.ok) return { ok: false, error: data?.error || "Failed to submit ballot." };

      const receipt: BallotReceipt = {
        receipt_hash: data.receipt_hash,
        election_id: electionId,
        department_code: voterSession.voter.department_code,
        positions_count: selections.length,
        cast_at: data.cast_at,
      };
      const updatedSession: VoterSession = {
        ...voterSession,
        voted_election_ids: [...voterSession.voted_election_ids, electionId],
      };
      setVoterSession(updatedSession);
      sessionStorage.setItem(VOTER_SESSION_KEY, JSON.stringify(updatedSession));
      return { ok: true, receipt };
    }

    const castAt = new Date().toISOString();
    const receiptHash = await generateReceiptHash(`${electionId}:${castAt}:${selections.length}`);
    const receipt: BallotReceipt = {
      receipt_hash: receiptHash,
      election_id: electionId,
      department_code: voterSession.voter.department_code,
      positions_count: selections.length,
      cast_at: castAt,
    };

    const newBallots: BallotRecord[] = selections.map((sel, i) => ({
      id: `ballot-${Date.now()}-${i}`,
      election_id: electionId,
      position_id: sel.position_id,
      candidate_id: sel.candidate_id,
      receipt_hash: receiptHash,
      cast_at: castAt,
    }));

    setState((prev) => ({
      ...prev,
      ballots: [...prev.ballots, ...newBallots],
      receipts: [receipt, ...prev.receipts],
      turnoutMap: {
        ...prev.turnoutMap,
        [voterSession.voter.id]: [
          ...(prev.turnoutMap[voterSession.voter.id] || []),
          electionId,
        ],
      },
    }));

    const updatedSession: VoterSession = {
      ...voterSession,
      voted_election_ids: [...voterSession.voted_election_ids, electionId],
    };
    setVoterSession(updatedSession);
    sessionStorage.setItem(VOTER_SESSION_KEY, JSON.stringify(updatedSession));
    return { ok: true, receipt };
  };

  const lookupReceipt = (hash: string) => {
    const clean = hash.trim().toUpperCase();
    return state.receipts.find((r) => r.receipt_hash.toUpperCase() === clean) || null;
  };

  // ---------------- ELCOM BOARD ----------------
  const loginElcom: ElectionContextValue["loginElcom"] = async (credential, password) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credential.trim(),
        password: password || "",
      });
      if (error) return { ok: false, error: error.message };
      const name = data.user?.email || "ELCOM Commissioner";
      setElcomName(name);
      sessionStorage.setItem(ELCOM_SESSION_KEY, name);
      return { ok: true };
    }

    const expectedPin = import.meta.env.VITE_DEMO_ADMIN_PIN || "ELCOM2026";
    if (credential.trim().toUpperCase() !== expectedPin.toUpperCase()) {
      return { ok: false, error: `Invalid ELCOM passcode. (Demo passcode: ${expectedPin})` };
    }
    const name = "ELCOM Board Officer";
    setElcomName(name);
    sessionStorage.setItem(ELCOM_SESSION_KEY, name);
    appendAuditLog(name, "ELCOM_SIGN_IN", "Signed into the ELCOM Board Operations Dashboard.");
    return { ok: true };
  };

  const logoutElcom = () => {
    setElcomName(null);
    sessionStorage.removeItem(ELCOM_SESSION_KEY);
  };

  const actorLabel = elcomName || systemAdminName || "ELCOM Officer";

  const toggleResultsPublished = async (electionId: string) => {
    const target = state.elections.find((e) => e.id === electionId);
    if (!target) return;
    const nextVal = !target.results_published;
    if (isSupabaseConfigured && supabase) {
      await supabase.from("elections").update({ results_published: nextVal }).eq("id", electionId);
    }
    setState((prev) => ({
      ...prev,
      elections: prev.elections.map((e) =>
        e.id === electionId ? { ...e, results_published: nextVal } : e
      ),
    }));
    appendAuditLog(
      actorLabel,
      nextVal ? "RESULTS_PUBLISHED" : "RESULTS_EMBARGOED",
      `${nextVal ? "Published" : "Embargoed"} live results for ${target.title}.`
    );
  };

  const updateElectionStatus = async (electionId: string, status: ElectionStatus) => {
    const target = state.elections.find((e) => e.id === electionId);
    if (!target) return;
    if (isSupabaseConfigured && supabase) {
      await supabase.from("elections").update({ status }).eq("id", electionId);
    }
    setState((prev) => ({
      ...prev,
      elections: prev.elections.map((e) => (e.id === electionId ? { ...e, status } : e)),
    }));
    appendAuditLog(
      actorLabel,
      "ELECTION_STATUS_CHANGED",
      `Set ${target.title} status to ${status.toUpperCase()}.`
    );
  };

  const createElection = async (input: Omit<Election, "id">) => {
    const newElec: Election = { ...input, id: `elec-${Date.now()}` };
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.from("elections").insert(input).select().single();
      if (data) newElec.id = data.id;
    }
    setState((prev) => ({ ...prev, elections: [newElec, ...prev.elections] }));
    appendAuditLog(actorLabel, "ELECTION_CREATED", `Created election: ${input.title}`);
  };

  const createPosition = async (input: Omit<Position, "id">) => {
    const newPos: Position = { ...input, id: `pos-${Date.now()}` };
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.from("positions").insert(input).select().single();
      if (data) newPos.id = data.id;
    }
    setState((prev) => ({ ...prev, positions: [...prev.positions, newPos] }));
    appendAuditLog(actorLabel, "POSITION_CREATED", `Added position: ${input.title}`);
  };

  const createCandidate = async (input: Omit<Candidate, "id">) => {
    const newCand: Candidate = {
      ...input,
      id: `cand-${Date.now()}`,
      screening_status: input.is_approved ? "approved" : "pending",
      screening_note: input.screening_note || (input.is_approved ? "Cleared by ELCOM." : "Pending screening."),
    };
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.from("candidates").insert(input).select().single();
      if (data) newCand.id = data.id;
    }
    setState((prev) => ({ ...prev, candidates: [...prev.candidates, newCand] }));
    appendAuditLog(
      actorLabel,
      "CANDIDATE_REGISTERED",
      `Registered candidate ${input.full_name} (${input.matric_number}).`
    );
  };

  const deleteCandidate = async (candidateId: string) => {
    const target = state.candidates.find((c) => c.id === candidateId);
    if (isSupabaseConfigured && supabase) {
      await supabase.from("candidates").delete().eq("id", candidateId);
    }
    setState((prev) => ({
      ...prev,
      candidates: prev.candidates.filter((c) => c.id !== candidateId),
    }));
    if (target) {
      appendAuditLog(actorLabel, "CANDIDATE_REMOVED", `Removed candidate ${target.full_name}.`);
    }
  };

  const updateCandidateScreening = async (
    candidateId: string,
    status: ScreeningStatus,
    note?: string
  ) => {
    const target = state.candidates.find((c) => c.id === candidateId);
    if (!target) return;
    const isApproved = status === "approved";
    if (isSupabaseConfigured && supabase) {
      await supabase.from("candidates").update({ is_approved: isApproved }).eq("id", candidateId);
    }
    setState((prev) => ({
      ...prev,
      candidates: prev.candidates.map((c) =>
        c.id === candidateId
          ? {
              ...c,
              is_approved: isApproved,
              screening_status: status,
              screening_note: note ?? c.screening_note,
            }
          : c
      ),
    }));
    appendAuditLog(
      actorLabel,
      "CANDIDATE_SCREENING_UPDATED",
      `Marked ${target.full_name} as ${status.toUpperCase()}${note ? ` — ${note}` : ""}.`
    );
  };

  const addVoter = async (input: Omit<Voter, "id">) => {
    const normalized = input.matric_number.trim().toUpperCase();
    if (state.voters.some((v) => v.matric_number.toUpperCase() === normalized)) {
      return { ok: false, error: "A voter with this matric number already exists." };
    }
    const newVoter: Voter = {
      ...input,
      id: `voter-${Date.now()}`,
      matric_number: normalized,
      accredited_at: input.is_accredited ? new Date().toISOString() : undefined,
    };
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("voters").insert({
        matric_number: newVoter.matric_number,
        full_name: newVoter.full_name,
        email: newVoter.email,
        department_id: newVoter.department_id,
        level: newVoter.level,
        is_accredited: newVoter.is_accredited,
      });
      if (error) return { ok: false, error: error.message };
    }
    setState((prev) => ({ ...prev, voters: [newVoter, ...prev.voters] }));
    appendAuditLog(
      actorLabel,
      "VOTER_REGISTERED",
      `Added ${newVoter.full_name} (${newVoter.matric_number}) to voter register.`
    );
    return { ok: true };
  };

  const importVotersCsv = async (csvText: string) => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    let added = 0;
    let skipped = 0;
    const newVoters: Voter[] = [];
    const existingMatrics = new Set(state.voters.map((v) => v.matric_number.toUpperCase()));

    for (const line of lines) {
      const parts = line.split(",").map((p) => p.trim());
      if (parts.length < 4) {
        skipped++;
        continue;
      }
      const [matricRaw, fullName, email, deptCode, level = "200L"] = parts;
      if (matricRaw.toLowerCase().includes("matric")) continue;
      const matric = matricRaw.toUpperCase();
      const dept = state.departments.find((d) => d.code.toUpperCase() === deptCode.toUpperCase());
      if (!dept || existingMatrics.has(matric)) {
        skipped++;
        continue;
      }
      existingMatrics.add(matric);
      newVoters.push({
        id: `voter-csv-${Date.now()}-${added}`,
        matric_number: matric,
        full_name: fullName,
        email,
        department_id: dept.id,
        level,
        is_accredited: true,
        accredited_at: new Date().toISOString(),
      });
      added++;
    }

    if (newVoters.length > 0) {
      setState((prev) => ({ ...prev, voters: [...newVoters, ...prev.voters] }));
      appendAuditLog(
        actorLabel,
        "VOTERS_CSV_IMPORT",
        `Imported ${added} accredited voters (${skipped} skipped).`
      );
    }
    return { added, skipped };
  };

  const toggleVoterAccreditation = async (voterId: string) => {
    const target = state.voters.find((v) => v.id === voterId);
    if (!target) return;
    const nextVal = !target.is_accredited;
    if (isSupabaseConfigured && supabase) {
      await supabase.from("voters").update({ is_accredited: nextVal }).eq("id", voterId);
    }
    setState((prev) => ({
      ...prev,
      voters: prev.voters.map((v) =>
        v.id === voterId
          ? {
              ...v,
              is_accredited: nextVal,
              accredited_at: nextVal ? new Date().toISOString() : undefined,
            }
          : v
      ),
    }));
    appendAuditLog(
      actorLabel,
      nextVal ? "VOTER_ACCREDITED" : "VOTER_SUSPENDED",
      `${nextVal ? "Accredited" : "Suspended"} voter ${target.matric_number}.`
    );
  };

  // ---------------- SYSTEM ADMIN ----------------
  const loginSystemAdmin: ElectionContextValue["loginSystemAdmin"] = async (
    credential,
    password
  ) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credential.trim(),
        password: password || "",
      });
      if (error) return { ok: false, error: error.message };
      const name = data.user?.email || "System Administrator";
      setSystemAdminName(name);
      sessionStorage.setItem(SYSADMIN_SESSION_KEY, name);
      return { ok: true };
    }

    const expected = "ADMIN2026";
    if (credential.trim().toUpperCase() !== expected) {
      return { ok: false, error: `Invalid Admin passcode. (Demo passcode: ${expected})` };
    }
    const name = "Platform Super-Admin";
    setSystemAdminName(name);
    sessionStorage.setItem(SYSADMIN_SESSION_KEY, name);
    appendAuditLog(name, "SYSADMIN_SIGN_IN", "Signed into the System Administration Dashboard.");
    return { ok: true };
  };

  const logoutSystemAdmin = () => {
    setSystemAdminName(null);
    sessionStorage.removeItem(SYSADMIN_SESSION_KEY);
  };

  const addDepartment = async (input: Omit<Department, "id">) => {
    const code = input.code.trim().toUpperCase();
    if (state.departments.some((d) => d.code.toUpperCase() === code)) {
      return { ok: false, error: "Department code already exists." };
    }
    const newDept: Department = { ...input, code, id: `dept-${Date.now()}` };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from("departments").insert({ code, name: input.name, faculty_name: input.faculty_name }).select().single();
      if (error) return { ok: false, error: error.message };
      if (data) newDept.id = data.id;
    }
    setState((prev) => ({ ...prev, departments: [...prev.departments, newDept] }));
    appendAuditLog(systemAdminName || "System Admin", "DEPARTMENT_ADDED", `Added department ${code} (${input.name}).`);
    return { ok: true };
  };

  const deleteDepartment = async (deptId: string) => {
    const target = state.departments.find((d) => d.id === deptId);
    if (isSupabaseConfigured && supabase) {
      await supabase.from("departments").delete().eq("id", deptId);
    }
    setState((prev) => ({
      ...prev,
      departments: prev.departments.filter((d) => d.id !== deptId),
    }));
    if (target) {
      appendAuditLog(systemAdminName || "System Admin", "DEPARTMENT_REMOVED", `Removed department ${target.code}.`);
    }
  };

  const addElcomOfficer = async (input: Omit<ElcomOfficer, "id">) => {
    if (state.elcomOfficers.some((o) => o.email.toLowerCase() === input.email.toLowerCase())) {
      return { ok: false, error: "An ELCOM officer with this email already exists." };
    }
    const officer: ElcomOfficer = { ...input, id: `elcom-${Date.now()}` };
    setState((prev) => ({ ...prev, elcomOfficers: [officer, ...prev.elcomOfficers] }));
    appendAuditLog(
      systemAdminName || "System Admin",
      "ELCOM_OFFICER_APPOINTED",
      `Appointed ${input.full_name} as ELCOM ${input.role.toUpperCase()}.`
    );
    return { ok: true };
  };

  const toggleElcomOfficer = async (officerId: string) => {
    const target = state.elcomOfficers.find((o) => o.id === officerId);
    if (!target) return;
    const nextVal = !target.is_active;
    setState((prev) => ({
      ...prev,
      elcomOfficers: prev.elcomOfficers.map((o) =>
        o.id === officerId ? { ...o, is_active: nextVal } : o
      ),
    }));
    appendAuditLog(
      systemAdminName || "System Admin",
      nextVal ? "ELCOM_OFFICER_ACTIVATED" : "ELCOM_OFFICER_REVOKED",
      `${nextVal ? "Activated" : "Revoked"} ELCOM access for ${target.full_name}.`
    );
  };

  // ---------------- CANDIDATE PORTAL ----------------
  const loginCandidate: ElectionContextValue["loginCandidate"] = async (matric) => {
    const normalized = matric.trim().toUpperCase();
    const found = state.candidates.find((c) => c.matric_number.toUpperCase() === normalized);
    if (!found) {
      return {
        ok: false,
        error: "Matric number not found among registered election aspirants.",
      };
    }
    setCandidateIdSession(found.id);
    sessionStorage.setItem(CANDIDATE_SESSION_KEY, found.id);
    return { ok: true };
  };

  const logoutCandidate = () => {
    setCandidateIdSession(null);
    sessionStorage.removeItem(CANDIDATE_SESSION_KEY);
  };

  const updateCandidateProfile: ElectionContextValue["updateCandidateProfile"] = async (
    candidateId,
    updates
  ) => {
    const target = state.candidates.find((c) => c.id === candidateId);
    if (!target) return { ok: false, error: "Candidate profile not found." };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("candidates")
        .update({
          slogan: updates.slogan,
          manifesto: updates.manifesto,
          photo_url: updates.photo_url || null,
        })
        .eq("id", candidateId);
      if (error) return { ok: false, error: error.message };
    }

    setState((prev) => ({
      ...prev,
      candidates: prev.candidates.map((c) =>
        c.id === candidateId
          ? {
              ...c,
              slogan: updates.slogan,
              manifesto: updates.manifesto,
              photo_url: updates.photo_url,
            }
          : c
      ),
    }));
    appendAuditLog(
      target.full_name,
      "CANDIDATE_PROFILE_UPDATED",
      `Updated campaign slogan and manifesto for ${target.full_name}.`
    );
    return { ok: true };
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(VOTER_SESSION_KEY);
    sessionStorage.removeItem(CANDIDATE_SESSION_KEY);
    setVoterSession(null);
    setCandidateIdSession(null);
    setState({
      departments: SEED_DEPARTMENTS,
      elcomOfficers: SEED_ELCOM_OFFICERS,
      elections: SEED_ELECTIONS,
      positions: SEED_POSITIONS,
      candidates: SEED_CANDIDATES.map((c) => ({
        ...c,
        screening_status: c.is_approved ? "approved" : "pending",
        screening_note: c.is_approved ? "Cleared by ELCOM Screening Committee." : "",
      })),
      voters: SEED_VOTERS,
      ballots: SEED_VOTES.ballots,
      receipts: SEED_VOTES.receipts,
      turnoutMap: {},
      auditLogs: SEED_AUDIT_LOGS,
    });
  };

  return (
    <ElectionContext.Provider
      value={{
        isSupabaseMode: isSupabaseConfigured,
        departments: state.departments,
        elcomOfficers: state.elcomOfficers,
        elections: state.elections,
        positions: state.positions,
        candidates: state.candidates,
        voters: state.voters,
        ballots: state.ballots,
        receipts: state.receipts,
        auditLogs: state.auditLogs,
        voterSession,
        isElcom: Boolean(elcomName),
        elcomName,
        isSystemAdmin: Boolean(systemAdminName),
        systemAdminName,
        isAdmin: Boolean(elcomName || systemAdminName),
        candidateSession,
        requestOtp,
        verifyOtp,
        logoutVoter,
        castBallot,
        lookupReceipt,
        loginElcom,
        logoutElcom,
        toggleResultsPublished,
        updateElectionStatus,
        createElection,
        createPosition,
        createCandidate,
        deleteCandidate,
        updateCandidateScreening,
        addVoter,
        importVotersCsv,
        toggleVoterAccreditation,
        loginSystemAdmin,
        logoutSystemAdmin,
        addDepartment,
        deleteDepartment,
        addElcomOfficer,
        toggleElcomOfficer,
        resetDemoData,
        loginCandidate,
        logoutCandidate,
        updateCandidateProfile,
      }}
    >
      {children}
    </ElectionContext.Provider>
  );
};

export function useElection() {
  const ctx = useContext(ElectionContext);
  if (!ctx) throw new Error("useElection must be used inside ElectionProvider");
  return ctx;
}
