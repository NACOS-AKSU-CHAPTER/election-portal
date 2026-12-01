# AKSU ELCOM — Departmental & Faculty E-Voting Portal

A secure, transparent electronic voting platform built for **Departmental (NACOS)** and **Faculty** student elections using **React + TypeScript + Tailwind CSS + Supabase**.

## Key Features
- **Scoped Departmental & Faculty Ballots**: Accredited students automatically receive their specific Departmental ballot (e.g., Computer Science / Software Engineering) plus the Faculty-wide ballot.
- **Matric Number + 6-Digit OTP Verification**: Enforces 1 accredited student = 1 vote per election.
- **Secret-Ballot Separation**: Voter turnout (`voter_turnout`) is stored separately from anonymous ballot choices (`ballots`), guaranteeing ballot secrecy.
- **Anonymous SHA-256 Voting Receipts**: Voters receive a cryptographic receipt hash verifiable on the public ledger (`/verify-receipt`) without exposing candidate choices.
- **Live Turnout & Results Dashboard**: Real-time charts and department turnout breakdowns with ELCOM publish/embargo controls.
- **ELCOM Admin Portal (`/admin`)**: Create elections/positions/candidates, import accredited voters via CSV, toggle accreditation, control polling status, and inspect the audit trail.

## Quick Start (Instant Demo Mode)
```bash
npm install
npm run dev
```
Without `.env` keys, the app runs in **Demo Mode** with pre-seeded departments, elections, candidates, and sample accredited voters (`AK23/PAS/CSC/001`, `AK23/PAS/SEN/012`, etc.).
- **Demo ELCOM Admin Passcode**: `ELCOM2026`

## Connecting Live Supabase Backend
1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL Editor.
2. Add an ELCOM admin user in Supabase Auth and insert their `user_id` into `public.elcom_admins`.
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Restart `npm run dev` — the app automatically switches to live Supabase + Realtime mode.
