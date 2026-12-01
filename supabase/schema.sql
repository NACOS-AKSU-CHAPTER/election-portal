-- ============================================================================
-- AKSU ELCOM: Departmental & Faculty E-Voting Platform — Supabase Schema
-- ============================================================================
-- Features:
--   1. Scoped Departmental & Faculty Elections
--   2. Accredited Voter Register with Matric Number + OTP Verification
--   3. Secret-Ballot Separation (voter_turnout vs anonymous ballots)
--   4. Cryptographic SHA-256 Voting Receipts (publicly verifiable, anonymous)
--   5. Row-Level Security (RLS) + ELCOM Admin Role + Audit Trail
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Departments
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  faculty_name text not null default 'Faculty of Physical Sciences',
  created_at timestamptz not null default now()
);

-- 2. ELCOM Admins (linked to Supabase Auth users)
create table if not exists public.elcom_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'commissioner' check (role in ('chairman', 'secretary', 'commissioner')),
  created_at timestamptz not null default now()
);

create or replace function public.is_elcom_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.elcom_admins where user_id = auth.uid()
  );
$$;

-- 3. Elections (Departmental or Faculty)
create table if not exists public.elections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  scope text not null check (scope in ('departmental', 'faculty')),
  department_id uuid references public.departments(id) on delete set null,
  description text not null default '',
  academic_session text not null default '2025/2026',
  status text not null default 'draft' check (status in ('draft', 'accreditation', 'voting', 'closed')),
  starts_at timestamptz,
  ends_at timestamptz,
  results_published boolean not null default false,
  created_at timestamptz not null default now(),
  constraint departmental_requires_dept check (
    (scope = 'faculty' and department_id is null) or
    (scope = 'departmental' and department_id is not null)
  )
);

-- 4. Positions
create table if not exists public.positions (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete cascade,
  title text not null,
  description text not null default '',
  display_order int not null default 1,
  max_selections int not null default 1 check (max_selections >= 1),
  created_at timestamptz not null default now()
);

-- 5. Candidates
create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  position_id uuid not null references public.positions(id) on delete cascade,
  full_name text not null,
  matric_number text not null,
  department_id uuid references public.departments(id) on delete set null,
  level text not null default '300L',
  slogan text not null default '',
  manifesto text not null default '',
  photo_url text,
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. Voter Register
create table if not exists public.voters (
  id uuid primary key default gen_random_uuid(),
  matric_number text unique not null,
  full_name text not null,
  email text not null,
  department_id uuid not null references public.departments(id) on delete restrict,
  level text not null default '200L',
  is_accredited boolean not null default true,
  otp_hash text,
  otp_expires_at timestamptz,
  accredited_at timestamptz default now(),
  created_at timestamptz not null default now()
);

-- 7. Voter Turnout (Tracks WHO voted in WHICH election — never linked to choices)
create table if not exists public.voter_turnout (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete cascade,
  voter_id uuid not null references public.voters(id) on delete cascade,
  voted_at timestamptz not null default now(),
  unique (election_id, voter_id)
);

-- 8. Anonymous Ballot Receipts (Publicly verifiable proof of inclusion)
create table if not exists public.ballot_receipts (
  receipt_hash text primary key,
  election_id uuid not null references public.elections(id) on delete cascade,
  department_code text not null,
  positions_count int not null,
  cast_at timestamptz not null default now()
);

-- 9. Anonymous Ballots (NO voter_id — strict secret ballot)
create table if not exists public.ballots (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete cascade,
  position_id uuid not null references public.positions(id) on delete cascade,
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  receipt_hash text not null references public.ballot_receipts(receipt_hash) on delete cascade,
  cast_at timestamptz not null default now()
);

-- 10. ELCOM Audit Logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor text not null,
  action text not null,
  details text not null default '',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Row-Level Security (RLS)
-- ============================================================================
alter table public.departments enable row level security;
alter table public.elcom_admins enable row level security;
alter table public.elections enable row level security;
alter table public.positions enable row level security;
alter table public.candidates enable row level security;
alter table public.voters enable row level security;
alter table public.voter_turnout enable row level security;
alter table public.ballot_receipts enable row level security;
alter table public.ballots enable row level security;
alter table public.audit_logs enable row level security;

-- Public read access for non-sensitive election metadata
create policy "Public read departments" on public.departments for select using (true);
create policy "Public read elections" on public.elections for select using (true);
create policy "Public read positions" on public.positions for select using (true);
create policy "Public read approved candidates" on public.candidates for select using (is_approved = true or public.is_elcom_admin());
create policy "Public read receipts" on public.ballot_receipts for select using (true);

-- Ballots only readable when results are published or by ELCOM admin
create policy "Read ballots when published or admin" on public.ballots for select using (
  public.is_elcom_admin() or exists (
    select 1 from public.elections e where e.id = ballots.election_id and e.results_published = true
  )
);

-- Voters & Turnout & Audit Logs: ELCOM admin only (voters interact via SECURITY DEFINER RPCs)
create policy "Admin manage departments" on public.departments for all using (public.is_elcom_admin());
create policy "Admin manage elections" on public.elections for all using (public.is_elcom_admin());
create policy "Admin manage positions" on public.positions for all using (public.is_elcom_admin());
create policy "Admin manage candidates" on public.candidates for all using (public.is_elcom_admin());
create policy "Admin manage voters" on public.voters for all using (public.is_elcom_admin());
create policy "Admin read turnout" on public.voter_turnout for select using (public.is_elcom_admin());
create policy "Admin read audit logs" on public.audit_logs for all using (public.is_elcom_admin());

-- ============================================================================
-- Atomic RPC Functions
-- ============================================================================

-- A. Issue OTP for an accredited voter (returns masked email; integrate with Edge Function/SMTP to deliver)
create or replace function public.request_voter_otp(p_matric text)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_voter public.voters%rowtype;
  v_otp text;
begin
  select * into v_voter
  from public.voters
  where upper(trim(matric_number)) = upper(trim(p_matric));

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Matric number not found in the accredited voter register.');
  end if;

  if not v_voter.is_accredited then
    return jsonb_build_object('ok', false, 'error', 'Your voter record is pending ELCOM accreditation.');
  end if;

  v_otp := lpad((floor(random() * 900000) + 100000)::int::text, 6, '0');

  update public.voters
  set otp_hash = encode(digest(v_otp, 'sha256'), 'hex'),
      otp_expires_at = now() + interval '15 minutes'
  where id = v_voter.id;

  return jsonb_build_object(
    'ok', true,
    'masked_email', regexp_replace(v_voter.email, '(^.{2}).*(@.*$)', '\1***\2'),
    'full_name', v_voter.full_name
  );
end;
$$;

-- B. Verify Voter OTP and return voter profile + voted election IDs
create or replace function public.verify_voter_otp(p_matric text, p_otp text)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_voter record;
  v_voted_ids uuid[];
begin
  select v.*, d.code as department_code, d.name as department_name
  into v_voter
  from public.voters v
  join public.departments d on d.id = v.department_id
  where upper(trim(v.matric_number)) = upper(trim(p_matric));

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Invalid matric number.');
  end if;

  if v_voter.otp_hash is null or v_voter.otp_expires_at < now() then
    return jsonb_build_object('ok', false, 'error', 'OTP has expired. Please request a new code.');
  end if;

  if v_voter.otp_hash <> encode(digest(trim(p_otp), 'sha256'), 'hex') then
    return jsonb_build_object('ok', false, 'error', 'Incorrect verification code.');
  end if;

  select coalesce(array_agg(election_id), '{}') into v_voted_ids
  from public.voter_turnout
  where voter_id = v_voter.id;

  return jsonb_build_object(
    'ok', true,
    'voter', jsonb_build_object(
      'id', v_voter.id,
      'matric_number', v_voter.matric_number,
      'full_name', v_voter.full_name,
      'email', v_voter.email,
      'department_id', v_voter.department_id,
      'department_code', v_voter.department_code,
      'department_name', v_voter.department_name,
      'level', v_voter.level,
      'is_accredited', v_voter.is_accredited
    ),
    'voted_election_ids', v_voted_ids
  );
end;
$$;

-- C. Cast Secret Ballot Atomically
create or replace function public.cast_election_ballot(
  p_election_id uuid,
  p_voter_id uuid,
  p_selections jsonb -- array of { position_id, candidate_id }
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_election public.elections%rowtype;
  v_voter record;
  v_item jsonb;
  v_receipt_hash text;
  v_count int := 0;
begin
  select * into v_election from public.elections where id = p_election_id;
  if not found or v_election.status <> 'voting' then
    return jsonb_build_object('ok', false, 'error', 'This election is not currently open for voting.');
  end if;

  select v.*, d.code as department_code
  into v_voter
  from public.voters v
  join public.departments d on d.id = v.department_id
  where v.id = p_voter_id and v.is_accredited = true;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Voter is not accredited.');
  end if;

  if v_election.scope = 'departmental' and v_election.department_id <> v_voter.department_id then
    return jsonb_build_object('ok', false, 'error', 'You are not eligible to vote in this departmental election.');
  end if;

  -- Enforce 1 student = 1 vote via unique constraint on voter_turnout
  begin
    insert into public.voter_turnout (election_id, voter_id)
    values (p_election_id, p_voter_id);
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'You have already cast your ballot in this election.');
  end;

  v_count := jsonb_array_length(p_selections);
  v_receipt_hash := upper(substring(encode(digest(gen_random_uuid()::text || now()::text || p_election_id::text, 'sha256'), 'hex') from 1 for 16));

  insert into public.ballot_receipts (receipt_hash, election_id, department_code, positions_count)
  values (v_receipt_hash, p_election_id, v_voter.department_code, v_count);

  for v_item in select * from jsonb_array_elements(p_selections)
  loop
    insert into public.ballots (election_id, position_id, candidate_id, receipt_hash)
    values (
      p_election_id,
      (v_item->>'position_id')::uuid,
      (v_item->>'candidate_id')::uuid,
      v_receipt_hash
    );
  end loop;

  return jsonb_build_object(
    'ok', true,
    'receipt_hash', v_receipt_hash,
    'cast_at', now()
  );
end;
$$;

-- Enable Realtime on ballots and elections for live results dashboard
alter publication supabase_realtime add table public.elections;
alter publication supabase_realtime add table public.ballots;
alter publication supabase_realtime add table public.ballot_receipts;
