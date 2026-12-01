import {
  AuditLog,
  BallotReceipt,
  BallotRecord,
  Candidate,
  Department,
  ElcomOfficer,
  Election,
  Position,
  Voter,
} from "@/types/election";

export const SEED_ELCOM_OFFICERS: ElcomOfficer[] = [
  {
    id: "elcom-1",
    full_name: "Dr. E. U. Akpan",
    email: "chairman.elcom@aksu.edu.ng",
    role: "chairman",
    department_code: "CSC",
    is_active: true,
  },
  {
    id: "elcom-2",
    full_name: "Uduakobong Essien",
    email: "secretary.elcom@aksu.edu.ng",
    role: "secretary",
    department_code: "SEN",
    is_active: true,
  },
  {
    id: "elcom-3",
    full_name: "Idaraobong Nelson",
    email: "commissioner.mth@aksu.edu.ng",
    role: "commissioner",
    department_code: "MTH",
    is_active: true,
  },
];

export const SEED_DEPARTMENTS: Department[] = [
  {
    id: "dept-csc",
    code: "CSC",
    name: "Computer Science (NACOS)",
    faculty_name: "Faculty of Physical Sciences",
  },
  {
    id: "dept-sen",
    code: "SEN",
    name: "Software Engineering",
    faculty_name: "Faculty of Physical Sciences",
  },
  {
    id: "dept-mth",
    code: "MTH",
    name: "Mathematics & Statistics",
    faculty_name: "Faculty of Physical Sciences",
  },
  {
    id: "dept-phy",
    code: "PHY",
    name: "Physics",
    faculty_name: "Faculty of Physical Sciences",
  },
];

export const SEED_ELECTIONS: Election[] = [
  {
    id: "elec-nacos-2026",
    title: "NACOS Departmental Executive Election",
    slug: "nacos-departmental-2026",
    scope: "departmental",
    department_id: "dept-csc",
    description:
      "Annual election for the Nigeria Association of Computing Students (NACOS) AKSU Chapter Executive Council. Restricted strictly to accredited Computer Science students.",
    academic_session: "2025/2026",
    status: "voting",
    starts_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    ends_at: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
    results_published: true,
  },
  {
    id: "elec-faculty-2026",
    title: "Faculty of Physical Sciences Students' Association (FPSSA) Election",
    slug: "fpssa-faculty-2026",
    scope: "faculty",
    department_id: null,
    description:
      "General Faculty-wide election open to all accredited students across Computer Science, Software Engineering, Mathematics & Statistics, and Physics.",
    academic_session: "2025/2026",
    status: "voting",
    starts_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    ends_at: new Date(Date.now() + 10 * 3600 * 1000).toISOString(),
    results_published: true,
  },
  {
    id: "elec-sen-2026",
    title: "Software Engineering Departmental Election",
    slug: "sen-departmental-2026",
    scope: "departmental",
    department_id: "dept-sen",
    description:
      "Departmental executive election exclusively for accredited Software Engineering students.",
    academic_session: "2025/2026",
    status: "voting",
    starts_at: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    ends_at: new Date(Date.now() + 7 * 3600 * 1000).toISOString(),
    results_published: false,
  },
];

export const SEED_POSITIONS: Position[] = [
  // NACOS Departmental
  {
    id: "pos-nacos-pres",
    election_id: "elec-nacos-2026",
    title: "President (NACOS)",
    description: "Chief Executive Officer and official spokesperson of NACOS AKSU.",
    display_order: 1,
    max_selections: 1,
  },
  {
    id: "pos-nacos-vp",
    election_id: "elec-nacos-2026",
    title: "Vice President",
    description: "Assists the President and coordinates academic & welfare committees.",
    display_order: 2,
    max_selections: 1,
  },
  {
    id: "pos-nacos-gensec",
    election_id: "elec-nacos-2026",
    title: "General Secretary",
    description: "Custodian of association records, minutes, and official correspondence.",
    display_order: 3,
    max_selections: 1,
  },
  {
    id: "pos-nacos-dos",
    election_id: "elec-nacos-2026",
    title: "Director of Software & Innovation",
    description: "Leads student hackathons, open-source labs, and departmental tech initiatives.",
    display_order: 4,
    max_selections: 1,
  },

  // Faculty Election
  {
    id: "pos-fac-pres",
    election_id: "elec-faculty-2026",
    title: "Faculty President (FPSSA)",
    description: "Represents all departments in the Faculty of Physical Sciences at the Student Union Senate.",
    display_order: 1,
    max_selections: 1,
  },
  {
    id: "pos-fac-finsec",
    election_id: "elec-faculty-2026",
    title: "Faculty Financial Secretary",
    description: "Oversees transparent budgeting, dues collection, and quarterly audit reports.",
    display_order: 2,
    max_selections: 1,
  },
  {
    id: "pos-fac-pro",
    election_id: "elec-faculty-2026",
    title: "Faculty Public Relations Officer",
    description: "Manages official faculty communications, media, and inter-faculty publicity.",
    display_order: 3,
    max_selections: 1,
  },

  // SEN Departmental
  {
    id: "pos-sen-pres",
    election_id: "elec-sen-2026",
    title: "Departmental President (SEN)",
    description: "Leads the Software Engineering Students' Association.",
    display_order: 1,
    max_selections: 1,
  },
];

export const SEED_CANDIDATES: Candidate[] = [
  // NACOS President
  {
    id: "cand-1",
    position_id: "pos-nacos-pres",
    full_name: "Iniobong Etukudo",
    matric_number: "AK22/PAS/CSC/014",
    department_id: "dept-csc",
    level: "400L",
    slogan: "Code, Community & Continuity",
    manifesto:
      "1. Establish a 24/7 peer-mentorship lab and GitHub Student Pack onboarding for all 100L–400L students.\n2. Partner with 5 Nigerian tech startups for structured SIWES placement pipelines.\n3. Publish monthly financial statements directly on the NACOS portal for 100% transparency.",
    is_approved: true,
  },
  {
    id: "cand-2",
    position_id: "pos-nacos-pres",
    full_name: "Blessing Akpan",
    matric_number: "AK22/PAS/CSC/042",
    department_id: "dept-csc",
    level: "400L",
    slogan: "Elevating Every Computing Student",
    manifesto:
      "1. Launch the AKSU AI & Cybersecurity Study Track with bi-weekly hands-on bootcamps.\n2. Upgrade the departmental resource library with curated past questions and project templates.\n3. Host an annual Inter-University Hackathon attracting industry recruiters to campus.",
    is_approved: true,
  },

  // NACOS VP
  {
    id: "cand-3",
    position_id: "pos-nacos-vp",
    full_name: "Samuel Udoh",
    matric_number: "AK23/PAS/CSC/019",
    department_id: "dept-csc",
    level: "300L",
    slogan: "Service With Precision",
    manifesto:
      "1. Coordinate weekly tutorial clinics for core algorithms and data structures courses.\n2. Strengthen student welfare support and exam-prep study circles.",
    is_approved: true,
  },
  {
    id: "cand-4",
    position_id: "pos-nacos-vp",
    full_name: "Esther Ekpo",
    matric_number: "AK23/PAS/CSC/067",
    department_id: "dept-csc",
    level: "300L",
    slogan: "Inclusive Leadership, Real Impact",
    manifesto:
      "1. Expand Women-in-Tech and first-year mentorship circles.\n2. Introduce transparent committee sign-ups so every student can actively participate in NACOS Week.",
    is_approved: true,
  },

  // NACOS GenSec
  {
    id: "cand-5",
    position_id: "pos-nacos-gensec",
    full_name: "David Ekanem",
    matric_number: "AK23/PAS/CSC/088",
    department_id: "dept-csc",
    level: "300L",
    slogan: "Digital Records, Zero Delays",
    manifesto:
      "1. Digitize all association minutes, certificates, and due receipts.\n2. Guarantee 48-hour turnaround on official student correspondence.",
    is_approved: true,
  },
  {
    id: "cand-6",
    position_id: "pos-nacos-gensec",
    full_name: "Mfoniso Bassey",
    matric_number: "AK23/PAS/CSC/103",
    department_id: "dept-csc",
    level: "300L",
    slogan: "Clarity & Accountability",
    manifesto:
      "1. Publish open executive meeting summaries within 24 hours of every congress.\n2. Maintain a verified digital directory of student project teams.",
    is_approved: true,
  },

  // NACOS Director of Software
  {
    id: "cand-7",
    position_id: "pos-nacos-dos",
    full_name: "Victor Effiong",
    matric_number: "AK23/PAS/CSC/051",
    department_id: "dept-csc",
    level: "300L",
    slogan: "Ship Real Products",
    manifesto:
      "1. Build open-source campus tools maintained by NACOS student engineers.\n2. Run monthly UI/UX, Backend, and Cloud DevOps workshops.",
    is_approved: true,
  },
  {
    id: "cand-8",
    position_id: "pos-nacos-dos",
    full_name: "Peace Umoh",
    matric_number: "AK23/PAS/CSC/112",
    department_id: "dept-csc",
    level: "300L",
    slogan: "Innovate Together",
    manifesto:
      "1. Create a student showcase portal for final-year projects and portfolio apps.\n2. Organize competitive programming leagues every semester.",
    is_approved: true,
  },

  // Faculty President
  {
    id: "cand-9",
    position_id: "pos-fac-pres",
    full_name: "Nsikakabasi Umoren",
    matric_number: "AK22/PAS/CSC/008",
    department_id: "dept-csc",
    level: "400L",
    slogan: "One Faculty, Shared Excellence",
    manifesto:
      "1. Unify all four Physical Sciences departments through a joint Academic & Innovation Week.\n2. Advocate for improved lab power backup, Wi-Fi coverage, and lecture hall maintenance.\n3. Establish a transparent Faculty Bursary & Merit Award scheme.",
    is_approved: true,
  },
  {
    id: "cand-10",
    position_id: "pos-fac-pres",
    full_name: "Grace Ibok",
    matric_number: "AK22/PAS/MTH/015",
    department_id: "dept-mth",
    level: "400L",
    slogan: "Bridging Science & Student Welfare",
    manifesto:
      "1. Launch cross-departmental research symposiums and undergraduate paper competitions.\n2. Create a responsive student grievance desk with weekly faculty management follow-ups.",
    is_approved: true,
  },
  {
    id: "cand-11",
    position_id: "pos-fac-pres",
    full_name: "Emmanuel Okon",
    matric_number: "AK22/PAS/PHY/022",
    department_id: "dept-phy",
    level: "400L",
    slogan: "Action Over Promises",
    manifesto:
      "1. Champion laboratory equipment upgrades and shared study spaces across departments.\n2. Ensure fair representation of every department in faculty committees.",
    is_approved: true,
  },

  // Faculty Financial Secretary
  {
    id: "cand-12",
    position_id: "pos-fac-finsec",
    full_name: "Edidiong Sunday",
    matric_number: "AK23/PAS/SEN/031",
    department_id: "dept-sen",
    level: "300L",
    slogan: "Every Naira Accounted For",
    manifesto:
      "1. Transition faculty dues to verifiable digital receipts.\n2. Publish audited income and expenditure dashboards every semester.",
    is_approved: true,
  },
  {
    id: "cand-13",
    position_id: "pos-fac-finsec",
    full_name: "Abasifreke James",
    matric_number: "AK23/PAS/MTH/044",
    department_id: "dept-mth",
    level: "300L",
    slogan: "Prudent & Transparent",
    manifesto:
      "1. Enforce strict budget compliance and open-book financial reviews prior to faculty events.",
    is_approved: true,
  },

  // Faculty PRO
  {
    id: "cand-14",
    position_id: "pos-fac-pro",
    full_name: "Aniebiet Obot",
    matric_number: "AK24/PAS/CSC/091",
    department_id: "dept-csc",
    level: "200L",
    slogan: "Clear Voice, Modern Media",
    manifesto:
      "1. Build a unified announcement hub for timetables, scholarships, and faculty news.\n2. Produce high-quality coverage of student achievements across all departments.",
    is_approved: true,
  },
  {
    id: "cand-15",
    position_id: "pos-fac-pro",
    full_name: "Kufreabasi Etim",
    matric_number: "AK24/PAS/PHY/017",
    department_id: "dept-phy",
    level: "200L",
    slogan: "Connecting Every Student",
    manifesto:
      "1. Ensure timely dissemination of verified academic notices across every level rep channel.",
    is_approved: true,
  },

  // SEN President
  {
    id: "cand-16",
    position_id: "pos-sen-pres",
    full_name: "Daniel Inyang",
    matric_number: "AK23/PAS/SEN/005",
    department_id: "dept-sen",
    level: "300L",
    slogan: "Engineering the Future",
    manifesto:
      "1. Introduce bi-weekly system design clinics and industry code reviews.\n2. Partner with alumni software engineers for career mentorship.",
    is_approved: true,
  },
  {
    id: "cand-17",
    position_id: "pos-sen-pres",
    full_name: "Precious Udo",
    matric_number: "AK23/PAS/SEN/018",
    department_id: "dept-sen",
    level: "300L",
    slogan: "Build, Ship, Lead",
    manifesto:
      "1. Launch a departmental open-source guild and annual product demo day.",
    is_approved: true,
  },
];

export const SEED_VOTERS: Voter[] = [
  {
    id: "voter-1",
    matric_number: "AK23/PAS/CSC/001",
    full_name: "Chinedu Okafor",
    email: "chinedu.okafor@aksu.edu.ng",
    department_id: "dept-csc",
    level: "300L",
    is_accredited: true,
    accredited_at: new Date(Date.now() - 86400 * 1000).toISOString(),
  },
  {
    id: "voter-2",
    matric_number: "AK24/PAS/CSC/045",
    full_name: "Imaobong Archibong",
    email: "imaobong.archibong@aksu.edu.ng",
    department_id: "dept-csc",
    level: "200L",
    is_accredited: true,
    accredited_at: new Date(Date.now() - 86400 * 1000).toISOString(),
  },
  {
    id: "voter-3",
    matric_number: "AK23/PAS/SEN/012",
    full_name: "Ubongabasi Friday",
    email: "ubong.friday@aksu.edu.ng",
    department_id: "dept-sen",
    level: "300L",
    is_accredited: true,
    accredited_at: new Date(Date.now() - 86400 * 1000).toISOString(),
  },
  {
    id: "voter-4",
    matric_number: "AK22/PAS/MTH/029",
    full_name: "Ekemini Ekpenyong",
    email: "ekemini.ekpenyong@aksu.edu.ng",
    department_id: "dept-mth",
    level: "400L",
    is_accredited: true,
    accredited_at: new Date(Date.now() - 86400 * 1000).toISOString(),
  },
  {
    id: "voter-5",
    matric_number: "AK24/PAS/PHY/009",
    full_name: "Goodluck Peter",
    email: "goodluck.peter@aksu.edu.ng",
    department_id: "dept-phy",
    level: "200L",
    is_accredited: false,
  },
];

// Pre-seeded realistic baseline votes so Live Results looks alive immediately
function makeSeedVotes(): {
  ballots: BallotRecord[];
  receipts: BallotReceipt[];
} {
  const ballots: BallotRecord[] = [];
  const receipts: BallotReceipt[] = [];

  const nacosDist: Array<[string, string, number]> = [
    ["pos-nacos-pres", "cand-1", 42],
    ["pos-nacos-pres", "cand-2", 35],
    ["pos-nacos-vp", "cand-3", 38],
    ["pos-nacos-vp", "cand-4", 39],
    ["pos-nacos-gensec", "cand-5", 45],
    ["pos-nacos-gensec", "cand-6", 32],
    ["pos-nacos-dos", "cand-7", 48],
    ["pos-nacos-dos", "cand-8", 29],
  ];

  for (let i = 0; i < 77; i++) {
    const hash = `AKSU${String(100000 + i * 7919).slice(0, 6)}NACOS${String(i).padStart(2, "0")}`;
    const castAt = new Date(Date.now() - (77 - i) * 90 * 1000).toISOString();
    receipts.push({
      receipt_hash: hash,
      election_id: "elec-nacos-2026",
      department_code: "CSC",
      positions_count: 4,
      cast_at: castAt,
    });
  }

  let idx = 0;
  for (const [posId, candId, count] of nacosDist) {
    for (let i = 0; i < count; i++) {
      const r = receipts[i % receipts.length];
      ballots.push({
        id: `seed-b-nacos-${idx++}`,
        election_id: "elec-nacos-2026",
        position_id: posId,
        candidate_id: candId,
        receipt_hash: r.receipt_hash,
        cast_at: r.cast_at,
      });
    }
  }

  const facReceipts: BallotReceipt[] = [];
  const depts = ["CSC", "SEN", "MTH", "PHY"];
  for (let i = 0; i < 118; i++) {
    const hash = `FPSS${String(200000 + i * 6271).slice(0, 6)}AKSU${String(i).padStart(2, "0")}`;
    const castAt = new Date(Date.now() - (118 - i) * 75 * 1000).toISOString();
    facReceipts.push({
      receipt_hash: hash,
      election_id: "elec-faculty-2026",
      department_code: depts[i % depts.length],
      positions_count: 3,
      cast_at: castAt,
    });
  }
  receipts.push(...facReceipts);

  const facDist: Array<[string, string, number]> = [
    ["pos-fac-pres", "cand-9", 54],
    ["pos-fac-pres", "cand-10", 39],
    ["pos-fac-pres", "cand-11", 25],
    ["pos-fac-finsec", "cand-12", 67],
    ["pos-fac-finsec", "cand-13", 51],
    ["pos-fac-pro", "cand-14", 63],
    ["pos-fac-pro", "cand-15", 55],
  ];

  for (const [posId, candId, count] of facDist) {
    for (let i = 0; i < count; i++) {
      const r = facReceipts[i % facReceipts.length];
      ballots.push({
        id: `seed-b-fac-${idx++}`,
        election_id: "elec-faculty-2026",
        position_id: posId,
        candidate_id: candId,
        receipt_hash: r.receipt_hash,
        cast_at: r.cast_at,
      });
    }
  }

  return { ballots, receipts };
}

export const SEED_VOTES = makeSeedVotes();

export const SEED_AUDIT_LOGS: AuditLog[] = [
  {
    id: "log-1",
    actor: "ELCOM Chairman",
    action: "ELECTION_OPENED",
    details: "Opened voting polls for NACOS Departmental Election & FPSSA Faculty Election.",
    created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    id: "log-2",
    actor: "ELCOM Secretary",
    action: "VOTER_REGISTER_VERIFIED",
    details: "Verified and accredited student voter register across CSC, SEN, MTH, and PHY.",
    created_at: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
  },
];
