import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Pool } from 'pg';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import {
  ADMISSION_ELIGIBILITY_RULES,
  ERP_MODULES,
  EXAM_CENTERS,
  INTEGRATION_ADAPTERS,
  PUBLIC_PAGES,
  SCHEMA_DOMAINS,
  SYSTEM_ROLES,
  UNIT_A_DEPARTMENTS,
  UNIT_B_DEPARTMENTS,
  UNIT_B_TOTAL_SEATS,
  calculateGpa,
  calculatePayrollBdt,
  detectRoutineConflicts,
  evaluateAdmissionEligibility,
  validateJournalEntry,
} from './src/shared/erpDomain.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Lazy PostgreSQL Pool for Supabase / Neon (never probes on startup!)
let pgPool: Pool | null = null;
function getPgPool(): Pool | null {
  const dbUrl = process.env.DATABASE_URL?.trim();
  if (!dbUrl) return null;
  if (!pgPool) {
    pgPool = new Pool({
      connectionString: dbUrl,
      max: 10,
      connectionTimeoutMillis: 10000,
      ssl: dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1') ? false : { rejectUnauthorized: false },
    });
    pgPool.on('error', (err) => {
      console.error('Unexpected PostgreSQL idle pool error:', err);
    });
  }
  return pgPool;
}

function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || process.env.SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

function isEnvSet(key: string): boolean {
  const val = process.env[key];
  return typeof val === 'string' && val.trim().length > 0 && !val.startsWith('MY_');
}

function getIntegrationStatuses() {
  return INTEGRATION_ADAPTERS.map((adapter) => {
    const missingKeys = adapter.requiredEnvKeys.filter((k) => !isEnvSet(k));
    const configured = missingKeys.length === 0;
    return {
      ...adapter,
      status: configured ? 'CONFIGURED' : 'AWAITING_CREDENTIALS',
      missingKeys,
    };
  });
}

const app = express();
app.use(express.json({ limit: '1mb' }));

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// 1. Live Health & Integration Readiness Endpoint (Zero fake statuses)
app.get('/api/health', async (_req: Request, res: Response) => {
  const integrations = getIntegrationStatuses();
  const dbConfigured = isEnvSet('DATABASE_URL');
  const supabaseConfigured = isEnvSet('SUPABASE_URL') && isEnvSet('SUPABASE_ANON_KEY');

  let dbReachable = false;
  let dbError: string | null = null;
  if (dbConfigured) {
    const pool = getPgPool();
    if (pool) {
      try {
        await pool.query('SELECT 1');
        dbReachable = true;
      } catch (err) {
        console.error('Supabase PostgreSQL health probe failed:', err);
        dbError = 'Database connection failed. Verify DATABASE_URL and network access.';
      }
    }
  }

  res.json({
    university: 'University of Gaibandha (গাইবান্ধা বিশ্ববিদ্যালয়)',
    runtime: 'Express + TypeScript (Supabase PostgreSQL / Vercel-compatible architecture)',
    timestamp: new Date().toISOString(),
    database: {
      provider: 'Supabase PostgreSQL',
      configured: dbConfigured,
      supabaseClientConfigured: supabaseConfigured,
      reachable: dbReachable,
      error: dbError,
    },
    counts: {
      publicPages: PUBLIC_PAGES.length,
      erpModules: ERP_MODULES.length,
      roles: SYSTEM_ROLES.length,
      unitADepartments: UNIT_A_DEPARTMENTS.length,
      unitBDepartments: UNIT_B_DEPARTMENTS.length,
      unitBTotalSeats: UNIT_B_TOTAL_SEATS,
      integrationsConfigured: integrations.filter((i) => i.status === 'CONFIGURED').length,
      integrationsTotal: integrations.length,
    },
    integrations,
  });
});

// 2. Public & ERP Catalogs
app.get('/api/catalog/public', (_req: Request, res: Response) => {
  res.json({
    pages: PUBLIC_PAGES,
    unitA: UNIT_A_DEPARTMENTS,
    unitB: UNIT_B_DEPARTMENTS,
    unitBTotalSeats: UNIT_B_TOTAL_SEATS,
    examCenters: EXAM_CENTERS,
    eligibilityRules: ADMISSION_ELIGIBILITY_RULES,
    currentYear: new Date().getFullYear(),
  });
});

app.get('/api/catalog/erp', (_req: Request, res: Response) => {
  res.json({
    modules: ERP_MODULES,
    roles: SYSTEM_ROLES,
    schemaDomains: SCHEMA_DOMAINS,
    integrations: getIntegrationStatuses(),
  });
});

// 3. Real Server-Side Admission Eligibility Check (Exact University of Gaibandha Rules)
const eligibilitySchema = z.object({
  sscGroup: z.enum(['SCIENCE', 'HUMANITIES', 'BUSINESS_STUDIES']),
  sscGpa: z.number().min(0).max(5),
  sscYear: z.number().int().min(2000).max(2040),
  hscGroup: z.enum(['SCIENCE', 'HUMANITIES', 'BUSINESS_STUDIES']),
  hscGpa: z.number().min(0).max(5),
  hscYear: z.number().int().min(2000).max(2040),
});

app.post('/api/admission/check-eligibility', (req: Request, res: Response) => {
  const parsed = eligibilitySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid eligibility input.', details: parsed.error.flatten() });
    return;
  }
  const result = evaluateAdmissionEligibility({
    ...parsed.data,
    currentYear: new Date().getFullYear(),
  });
  res.json(result);
});

// 4. Real Stateless Business Logic Tools
const gpaSchema = z.object({
  items: z.array(
    z.object({
      code: z.string().min(1).max(32),
      credits: z.number().min(0.5).max(12),
      marks: z.number().min(0).max(100),
    }),
  ).min(1).max(30),
});

app.post('/api/tools/gpa-calculate', (req: Request, res: Response) => {
  const parsed = gpaSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid course grade list.' });
    return;
  }
  res.json(calculateGpa(parsed.data.items));
});

const routineSchema = z.object({
  slots: z.array(
    z.object({
      id: z.string().min(1),
      courseCode: z.string().min(1),
      room: z.string().min(1),
      instructor: z.string().min(1),
      day: z.string().min(1),
      start: z.string().regex(/^\d{2}:\d{2}$/),
      end: z.string().regex(/^\d{2}:\d{2}$/),
    }),
  ).max(100),
});

app.post('/api/tools/routine-check', (req: Request, res: Response) => {
  const parsed = routineSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid schedule slots.' });
    return;
  }
  const conflicts = detectRoutineConflicts(parsed.data.slots);
  res.json({ conflicts, conflictFree: conflicts.length === 0 });
});

const journalSchema = z.object({
  lines: z.array(
    z.object({
      accountCode: z.string().min(1),
      debitBdt: z.number().min(0),
      creditBdt: z.number().min(0),
    }),
  ).min(1).max(50),
});

app.post('/api/tools/journal-validate', (req: Request, res: Response) => {
  const parsed = journalSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid journal lines.' });
    return;
  }
  res.json(validateJournalEntry(parsed.data.lines));
});

const payrollSchema = z.object({
  basicBdt: z.number().min(0),
  houseRentPct: z.number().min(0).max(100),
  medicalBdt: z.number().min(0),
  transportBdt: z.number().min(0),
  overtimeBdt: z.number().min(0),
  bonusBdt: z.number().min(0),
  pfPct: z.number().min(0).max(50),
  taxBdt: z.number().min(0),
});

app.post('/api/tools/payroll-calculate', (req: Request, res: Response) => {
  const parsed = payrollSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid payroll inputs.' });
    return;
  }
  res.json(calculatePayrollBdt(parsed.data));
});

// 5. Real Supabase PostgreSQL Persistent Endpoints (Strict 503 when unconfigured — ZERO mocks!)
app.get('/api/db/modules', async (_req: Request, res: Response) => {
  const pool = getPgPool();
  if (!pool) {
    res.status(503).json({
      error: 'Awaiting Supabase PostgreSQL configuration',
      code: 'SUPABASE_NOT_CONFIGURED',
      requiredEnvKeys: ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'DATABASE_URL', 'DIRECT_URL'],
      setupSteps: 'Run database/supabase_schema.sql and database/supabase_seed.sql in Supabase SQL Editor, then set DATABASE_URL.',
    });
    return;
  }
  try {
    const result = await pool.query('SELECT code, name_bn, name_en, phase, is_enabled, config_json, updated_at FROM system_modules ORDER BY phase, code');
    res.json({ source: 'supabase_postgresql', modules: result.rows });
  } catch (err) {
    console.error('Failed to query system_modules:', err);
    res.status(500).json({ error: 'Database query failed. Ensure supabase_schema.sql and supabase_seed.sql have been applied.' });
  }
});

app.patch('/api/db/modules/:code', async (req: Request, res: Response) => {
  const pool = getPgPool();
  const supabase = getSupabaseAdmin();
  if (!pool) {
    res.status(503).json({
      error: 'Cannot persist module configuration: Supabase PostgreSQL is not configured.',
      code: 'SUPABASE_NOT_CONFIGURED',
      requiredEnvKeys: ['DATABASE_URL', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'],
    });
    return;
  }
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ') || !supabase) {
    res.status(401).json({ error: 'Authenticated Supabase admin session required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const { data: userData, error: authErr } = await supabase.auth.getUser(token);
  if (authErr || !userData?.user) {
    res.status(401).json({ error: 'Invalid or expired Supabase session token.' });
    return;
  }
  const bodySchema = z.object({ isEnabled: z.boolean() });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'isEnabled boolean is required.' });
    return;
  }
  try {
    const updated = await pool.query(
      'UPDATE system_modules SET is_enabled = $1, updated_at = NOW() WHERE code = $2 RETURNING code, is_enabled, updated_at',
      [parsed.data.isEnabled, req.params.code],
    );
    if (updated.rowCount === 0) {
      res.status(404).json({ error: 'Module not found.' });
      return;
    }
    res.json({ module: updated.rows[0] });
  } catch (err) {
    console.error('Failed to update system_module:', err);
    res.status(500).json({ error: 'Failed to update module status.' });
  }
});

// Real Integration Initiation Guard (Explicit 503 when credentials are missing — zero fake OTP/payment/board checks!)
app.post('/api/integrations/:provider/initiate', (req: Request, res: Response) => {
  const providerCode = String(req.params.provider || '').toUpperCase();
  const adapter = getIntegrationStatuses().find((i) => i.providerCode === providerCode);
  if (!adapter) {
    res.status(404).json({ error: `Unknown integration provider: ${providerCode}` });
    return;
  }
  if (adapter.status !== 'CONFIGURED') {
    res.status(503).json({
      error: `${adapter.displayName} is awaiting real credentials.`,
      code: 'AWAITING_INTEGRATION',
      providerCode: adapter.providerCode,
      missingKeys: adapter.missingKeys,
      noteBn: adapter.setupNoteBn,
      noteEn: adapter.setupNoteEn,
    });
    return;
  }
  res.status(501).json({
    error: `Credentials detected for ${adapter.displayName}. Connect provider SDK callback endpoint in your production deployment before enabling live transactions.`,
    code: 'CALLBACK_HANDLER_REQUIRED',
    providerCode: adapter.providerCode,
  });
});

// Safe Allowlisted Schema / Migration Artifact Downloads
const EXPORT_FILES: Record<string, { filePath: string; downloadName: string; contentType: string }> = {
  'supabase_schema.sql': {
    filePath: path.resolve(__dirname, 'database/supabase_schema.sql'),
    downloadName: 'university_of_gaibandha_supabase_schema.sql',
    contentType: 'application/sql; charset=utf-8',
  },
  'supabase_seed.sql': {
    filePath: path.resolve(__dirname, 'database/supabase_seed.sql'),
    downloadName: 'university_of_gaibandha_supabase_seed.sql',
    contentType: 'application/sql; charset=utf-8',
  },
  'schema.prisma': {
    filePath: path.resolve(__dirname, 'prisma/schema.prisma'),
    downloadName: 'university_of_gaibandha_schema.prisma',
    contentType: 'text/plain; charset=utf-8',
  },
  'env.example': {
    filePath: path.resolve(__dirname, '.env.example'),
    downloadName: 'university_of_gaibandha.env.example',
    contentType: 'text/plain; charset=utf-8',
  },
};

app.get('/api/db/export/:artifact', (req: Request, res: Response) => {
  const entry = EXPORT_FILES[String(req.params.artifact || '')];
  if (!entry || !fs.existsSync(entry.filePath)) {
    res.status(404).json({ error: 'Artifact not found.' });
    return;
  }
  res.setHeader('Content-Type', entry.contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${entry.downloadName}"`);
  fs.createReadStream(entry.filePath).pipe(res);
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`University of Gaibandha ERP running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
