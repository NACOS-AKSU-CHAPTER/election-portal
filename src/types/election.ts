export type ElectionScope = "departmental" | "faculty";
export type ElectionStatus = "draft" | "accreditation" | "voting" | "closed";

export interface Department {
  id: string;
  code: string;
  name: string;
  faculty_name: string;
}

export interface Election {
  id: string;
  title: string;
  slug: string;
  scope: ElectionScope;
  department_id: string | null;
  description: string;
  academic_session: string;
  status: ElectionStatus;
  starts_at: string;
  ends_at: string;
  results_published: boolean;
}

export interface Position {
  id: string;
  election_id: string;
  title: string;
  description: string;
  display_order: number;
  max_selections: number;
}

export type ScreeningStatus = "pending" | "approved" | "disqualified";

export interface Candidate {
  id: string;
  position_id: string;
  full_name: string;
  matric_number: string;
  department_id: string;
  level: string;
  slogan: string;
  manifesto: string;
  photo_url?: string;
  is_approved: boolean;
  screening_status?: ScreeningStatus;
  screening_note?: string;
}

export interface ElcomOfficer {
  id: string;
  full_name: string;
  email: string;
  role: "chairman" | "secretary" | "commissioner";
  department_code: string;
  is_active: boolean;
}

export interface Voter {
  id: string;
  matric_number: string;
  full_name: string;
  email: string;
  department_id: string;
  level: string;
  is_accredited: boolean;
  accredited_at?: string;
}

export interface VoterSession {
  voter: Voter & {
    department_code: string;
    department_name: string;
  };
  voted_election_ids: string[];
}

export interface BallotSelection {
  position_id: string;
  candidate_id: string;
}

export interface BallotRecord {
  id: string;
  election_id: string;
  position_id: string;
  candidate_id: string;
  receipt_hash: string;
  cast_at: string;
}

export interface BallotReceipt {
  receipt_hash: string;
  election_id: string;
  department_code: string;
  positions_count: number;
  cast_at: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  details: string;
  created_at: string;
}
