# University of Gaibandha (গাইবান্ধা বিশ্ববিদ্যালয়) — Architecture, Supabase & Vercel Deployment Guide

## 1. Supabase PostgreSQL Setup (Immediate Step)
1. Create a Supabase project (PostgreSQL 15+).
2. Open **SQL Editor** in Supabase and run:
   - `database/supabase_schema.sql` (creates all normalized tables, constraints, indexes, and RLS toggles).
   - `database/supabase_seed.sql` (seeds 21 roles, 22 modular feature flags, 13 integration configs, Unit A 17 departments, Unit B 9 departments = 690 seats, UGC 4.00 grading scale, fee heads, and Chart of Accounts).
3. Copy `.env.example` to `.env` (or configure Vercel / AI Studio Environment Variables):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `DATABASE_URL` (Transaction pooler URL for runtime)
   - `DIRECT_URL` (Direct connection URL for migrations)

## 2. Vercel + Next.js + Prisma Portability Path
- This workspace runs React + Vite + Express + TypeScript with live `/api/*` validation and real Supabase PostgreSQL connectivity.
- `prisma/schema.prisma` mirrors the core relational schema 1:1 so you can migrate to Next.js App Router on Vercel with `npx prisma db pull` / `npx prisma migrate deploy`.
- All currency values use integer `BIGINT` paisa (`100 paisa = 1 BDT`) to eliminate floating-point rounding drift.

## 3. External Integrations (Zero Fake Policy)
Every external integration adapter returns `HTTP 503` with required env key names until real provider credentials are supplied:
- **Payments**: SSLCommerz, bKash, Nagad (server-side verification + idempotency key + unique `gateway_trx_id`).
- **Education Board Verification**: Must respect official CAPTCHA and terms of service; anti-bot bypass is prohibited.
- **Storage**: S3 / Cloudflare R2 / GCS compatible object storage (`documents` table stores metadata & checksums).
- **Messaging**: Bangladesh SMS Gateway (OTP & alerts) and SMTP/Resend transactional email.
- **Optional Future Add-ons**: Biometric attendance sync, plagiarism checker, video conferencing, live GPS bus tracking.

## 4. Backup, Recovery & Governance Checklist
- Enable Supabase Point-in-Time Recovery (PITR) and automated daily backups.
- Keep `audit_logs` append-only for RBAC/financial/grade accountability.
- Do not deploy to production until TypeScript checks, build checks, and essential workflow tests pass.
