import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import pg, { type Pool as PgPool, type PoolConfig } from 'pg';

dotenv.config();

const { Pool } = pg;

const PORT = Number(process.env.PORT) || 3000;
const QIZA_PORTAL_URL = (process.env.QIZA_PORTAL_URL || 'https://qiza.my.id').replace(/\/$/, '');
const QIZA_PORTAL_VALIDATE_URL = `${QIZA_PORTAL_URL}/api/sso/validate`;
const QIZA_PORTAL_PROGRESS_URL = `${QIZA_PORTAL_URL}/api/sso/progress`;
const SSO_ISS = 'portal.qiza.my.id';
const SSO_AUD = 'coding.qiza.my.id';
const APP_SLUG = 'coding-blok';
const SESSION_COOKIE_NAME = 'qiza_coding_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), 'data');
const PROGRESS_FILE = path.resolve(DATA_DIR, 'progress.json');

interface StudentProfile {
  user_id: string;
  name: string;
  jenjang: 'SD' | 'SMP';
  kelas: string | number;
  email_verified: boolean;
  plan: 'FREE_TRIAL' | 'PRO_AKTIF';
  credits: number;
}

interface SessionPayload {
  student: StudentProfile;
  ssoToken?: string;
  isDemo: boolean;
  levelFromSso?: number;
  issuedAt: number;
  exp: number;
}

interface StoredProgress {
  user_id: string;
  lastLevel: number;
  lastMission?: number;
  completedLevels: number[];
  completedMissionsByLevel?: Record<number, number[]>;
  starsByLevel: Record<number, number>;
  blocksByLevel: Record<string, unknown[]>;
  fase1BadgeEarned?: boolean;
  fase1BadgeEarnedAt?: string;
  updatedAt: string;
}

interface AuthenticatedRequest extends Request {
  qizaSession?: SessionPayload;
}

const DATABASE_URL = process.env.DATABASE_URL?.trim() || '';

function buildSslConfig(databaseUrl: string): PoolConfig['ssl'] {
  try {
    const parsed = new URL(databaseUrl);
    const sslMode = parsed.searchParams.get('sslmode')?.toLowerCase();
    if (sslMode === 'disable') return false;
    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
      return sslMode === 'require' || sslMode === 'verify-full' ? { rejectUnauthorized: false } : false;
    }
    return { rejectUnauthorized: false };
  } catch {
    return { rejectUnauthorized: false };
  }
}

const pgPool: PgPool | null = DATABASE_URL
  ? new Pool({
      connectionString: DATABASE_URL,
      ssl: buildSslConfig(DATABASE_URL),
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    })
  : null;

let pgSchemaPromise: Promise<void> | null = null;

async function ensurePgSchema(): Promise<void> {
  if (!pgPool) return;
  if (!pgSchemaPromise) {
    pgSchemaPromise = pgPool
      .query(`
        CREATE TABLE IF NOT EXISTS qiza_coding_progress (
          user_id TEXT PRIMARY KEY,
          last_level INTEGER NOT NULL DEFAULT 1,
          last_mission INTEGER NOT NULL DEFAULT 1,
          completed_levels JSONB NOT NULL DEFAULT '[]'::jsonb,
          completed_missions_by_level JSONB NOT NULL DEFAULT '{}'::jsonb,
          stars_by_level JSONB NOT NULL DEFAULT '{}'::jsonb,
          blocks_by_level JSONB NOT NULL DEFAULT '{}'::jsonb,
          fase1_badge_earned BOOLEAN NOT NULL DEFAULT FALSE,
          fase1_badge_earned_at TEXT,
          updated_at TEXT NOT NULL
        );
        ALTER TABLE qiza_coding_progress
          ADD COLUMN IF NOT EXISTS last_mission INTEGER NOT NULL DEFAULT 1;
        ALTER TABLE qiza_coding_progress
          ADD COLUMN IF NOT EXISTS completed_missions_by_level JSONB NOT NULL DEFAULT '{}'::jsonb;
      `)
      .then(() => undefined)
      .catch((err) => {
        pgSchemaPromise = null;
        throw err;
      });
  }
  await pgSchemaPromise;
}

function ensureSafeProgressFilePath(): string {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const resolved = path.resolve(DATA_DIR, 'progress.json');
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid progress storage path');
  }
  return resolved;
}

function readAllProgress(): Record<string, StoredProgress> {
  try {
    const filePath = ensureSafeProgressFilePath();
    if (!fs.existsSync(filePath)) {
      return {};
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeAllProgress(data: Record<string, StoredProgress>): void {
  const filePath = ensureSafeProgressFilePath();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function createDefaultProgress(safeId: string): StoredProgress {
  return {
    user_id: safeId,
    lastLevel: 1,
    lastMission: 1,
    completedLevels: [],
    completedMissionsByLevel: {},
    starsByLevel: {},
    blocksByLevel: {},
    fase1BadgeEarned: false,
    updatedAt: new Date().toISOString(),
  };
}

function mapPgRowToProgress(row: Record<string, unknown>, fallbackUserId: string): StoredProgress {
  const completedRaw = Array.isArray(row.completed_levels) ? row.completed_levels : [];
  const completedLevels = completedRaw
    .map((n) => Number(n))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 20)
    .sort((a, b) => a - b);

  return {
    user_id: String(row.user_id ?? fallbackUserId),
    lastLevel:
      typeof row.last_level === 'number' && row.last_level >= 1 && row.last_level <= 20
        ? row.last_level
        : 1,
    lastMission:
      typeof row.last_mission === 'number' && row.last_mission >= 1 && row.last_mission <= 3
        ? row.last_mission
        : 1,
    completedLevels,
    completedMissionsByLevel: sanitizeMissionsMap(row.completed_missions_by_level),
    starsByLevel: sanitizeStarsMap(row.stars_by_level),
    blocksByLevel: sanitizeBlocksMap(row.blocks_by_level),
    fase1BadgeEarned: Boolean(row.fase1_badge_earned),
    fase1BadgeEarnedAt:
      typeof row.fase1_badge_earned_at === 'string' && row.fase1_badge_earned_at
        ? row.fase1_badge_earned_at
        : undefined,
    updatedAt:
      typeof row.updated_at === 'string' && row.updated_at
        ? row.updated_at
        : new Date().toISOString(),
  };
}

async function getStudentProgress(userId: string): Promise<StoredProgress> {
  const safeId = sanitizeUserId(userId);
  if (pgPool) {
    await ensurePgSchema();
    const result = await pgPool.query(
      `SELECT user_id, last_level, last_mission, completed_levels, completed_missions_by_level,
              stars_by_level, blocks_by_level, fase1_badge_earned, fase1_badge_earned_at, updated_at
       FROM qiza_coding_progress
       WHERE user_id = $1`,
      [safeId]
    );
    if (result.rows.length > 0) {
      return mapPgRowToProgress(result.rows[0] as Record<string, unknown>, safeId);
    }
    return createDefaultProgress(safeId);
  }

  const all = readAllProgress();
  if (all[safeId]) {
    return {
      ...createDefaultProgress(safeId),
      ...all[safeId],
    };
  }
  return createDefaultProgress(safeId);
}

async function saveStudentProgress(progress: StoredProgress): Promise<StoredProgress> {
  const safeId = sanitizeUserId(progress.user_id);
  const existing = await getStudentProgress(safeId);
  const completedLevels = Array.isArray(progress.completedLevels)
    ? Array.from(new Set(progress.completedLevels.filter((n) => Number.isInteger(n) && n >= 1 && n <= 20))).sort((a, b) => a - b)
    : [];
  const badgeEarned = Boolean(
    existing.fase1BadgeEarned || progress.fase1BadgeEarned || completedLevels.includes(10)
  );
  const badgeAt = badgeEarned
    ? existing.fase1BadgeEarnedAt || progress.fase1BadgeEarnedAt || new Date().toISOString()
    : undefined;

  const next: StoredProgress = {
    user_id: safeId,
    lastLevel: Number.isInteger(progress.lastLevel) && progress.lastLevel >= 1 && progress.lastLevel <= 20 ? progress.lastLevel : 1,
    lastMission:
      Number.isInteger(progress.lastMission) && Number(progress.lastMission) >= 1 && Number(progress.lastMission) <= 3
        ? Number(progress.lastMission)
        : 1,
    completedLevels,
    completedMissionsByLevel: sanitizeMissionsMap(progress.completedMissionsByLevel),
    starsByLevel: sanitizeStarsMap(progress.starsByLevel),
    blocksByLevel: sanitizeBlocksMap(progress.blocksByLevel),
    fase1BadgeEarned: badgeEarned,
    fase1BadgeEarnedAt: badgeAt,
    updatedAt: new Date().toISOString(),
  };

  if (pgPool) {
    await ensurePgSchema();
    await pgPool.query(
      `INSERT INTO qiza_coding_progress (
         user_id, last_level, last_mission, completed_levels, completed_missions_by_level,
         stars_by_level, blocks_by_level, fase1_badge_earned, fase1_badge_earned_at, updated_at
       )
       VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6::jsonb, $7::jsonb, $8, $9, $10)
       ON CONFLICT (user_id) DO UPDATE SET
         last_level = EXCLUDED.last_level,
         last_mission = EXCLUDED.last_mission,
         completed_levels = EXCLUDED.completed_levels,
         completed_missions_by_level = EXCLUDED.completed_missions_by_level,
         stars_by_level = EXCLUDED.stars_by_level,
         blocks_by_level = EXCLUDED.blocks_by_level,
         fase1_badge_earned = EXCLUDED.fase1_badge_earned,
         fase1_badge_earned_at = EXCLUDED.fase1_badge_earned_at,
         updated_at = EXCLUDED.updated_at`,
      [
        next.user_id,
        next.lastLevel,
        next.lastMission ?? 1,
        JSON.stringify(next.completedLevels),
        JSON.stringify(next.completedMissionsByLevel ?? {}),
        JSON.stringify(next.starsByLevel),
        JSON.stringify(next.blocksByLevel),
        next.fase1BadgeEarned ?? false,
        next.fase1BadgeEarnedAt ?? null,
        next.updatedAt,
      ]
    );
    return next;
  }

  const all = readAllProgress();
  all[safeId] = next;
  writeAllProgress(all);
  return next;
}

function sanitizeMissionsMap(input: unknown): Record<number, number[]> {
  const out: Record<number, number[]> = {};
  if (!input || typeof input !== 'object') return out;
  for (const [k, v] of Object.entries(input)) {
    const lvl = Number(k);
    if (Number.isInteger(lvl) && lvl >= 1 && lvl <= 20 && Array.isArray(v)) {
      const cleaned = Array.from(
        new Set(v.map((m) => Number(m)).filter((m) => Number.isInteger(m) && m >= 1 && m <= 3))
      ).sort((a, b) => a - b);
      if (cleaned.length > 0) {
        out[lvl] = cleaned;
      }
    }
  }
  return out;
}

function sanitizeStarsMap(input: unknown): Record<number, number> {
  const out: Record<number, number> = {};
  if (!input || typeof input !== 'object') return out;
  for (const [k, v] of Object.entries(input)) {
    const lvl = Number(k);
    const stars = Number(v);
    if (Number.isInteger(lvl) && lvl >= 1 && lvl <= 20 && Number.isInteger(stars) && stars >= 1 && stars <= 3) {
      out[lvl] = stars;
    }
  }
  return out;
}

function sanitizeBlocksMap(input: unknown): Record<string, unknown[]> {
  const out: Record<string, unknown[]> = {};
  if (!input || typeof input !== 'object') return out;
  for (const [k, v] of Object.entries(input)) {
    if (/^([1-9]|1[0-9]|20)(:[1-3])?$/.test(k) && Array.isArray(v)) {
      out[k] = v.slice(0, 80);
    }
  }
  return out;
}

function sanitizeUserId(raw: unknown): string {
  const str = String(raw ?? '').trim();
  if (!str || str.length > 64 || !/^[A-Za-z0-9_.-]+$/.test(str)) {
    throw new Error('Format user_id siswa tidak valid');
  }
  return str;
}

function normalizeStudent(raw: Record<string, unknown>): StudentProfile {
  const userId = sanitizeUserId(raw.user_id ?? raw.id);
  const name = String(raw.name ?? 'Siswa QIZA').trim().slice(0, 80) || 'Siswa QIZA';
  const rawJenjang = String(raw.jenjang ?? 'SD').toUpperCase();
  const jenjang: 'SD' | 'SMP' = rawJenjang === 'SMP' ? 'SMP' : 'SD';
  const kelas = raw.kelas !== undefined && raw.kelas !== null ? String(raw.kelas).slice(0, 48) : jenjang === 'SD' ? '5' : '7';
  const email_verified = Boolean(raw.email_verified ?? true);
  const rawPlan = String(raw.plan ?? 'FREE_TRIAL').toUpperCase();
  const plan: 'FREE_TRIAL' | 'PRO_AKTIF' = rawPlan === 'PRO_AKTIF' ? 'PRO_AKTIF' : 'FREE_TRIAL';
  const creditsNum = Number(raw.credits ?? 0);
  const credits = Number.isFinite(creditsNum) && creditsNum >= 0 ? Math.floor(creditsNum) : 0;

  return {
    user_id: userId,
    name,
    jenjang,
    kelas,
    email_verified,
    plan,
    credits,
  };
}

function signSession(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySession(token: string | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed || typeof parsed !== 'object' || !parsed.student?.user_id) {
      return null;
    }
    if (typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    result[key] = decodeURIComponent(val);
  }
  return result;
}

function extractSession(req: Request): SessionPayload | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    const verified = verifySession(bearer);
    if (verified) return verified;
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  return verifySession(cookieToken);
}

function setSessionCookie(res: Response, signedToken: string): void {
  res.cookie(SESSION_COOKIE_NAME, signedToken, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: SESSION_TTL_MS,
    path: '/',
  });
}

function verifyMutationOrigin(req: Request, res: Response, next: NextFunction): void {
  const customHeader = req.headers['x-requested-with'];
  const origin = req.headers.origin;
  const forwardedHostRaw = req.headers['x-forwarded-host'] as string | undefined;
  const hostCandidates = new Set<string>([SSO_AUD]);
  if (forwardedHostRaw) {
    for (const part of forwardedHostRaw.split(',')) {
      const trimmed = part.trim().toLowerCase();
      if (trimmed) hostCandidates.add(trimmed);
    }
  }
  if (req.headers.host) {
    hostCandidates.add(req.headers.host.trim().toLowerCase());
  }

  if (customHeader === 'QizaCodingClient') {
    next();
    return;
  }

  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (hostCandidates.has(originHost)) {
        next();
        return;
      }
    } catch {
      // fall through to 403
    }
  }

  res.status(403).json({
    ok: false,
    message: 'Permintaan tidak diizinkan (verifikasi origin gagal).',
  });
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const session = extractSession(req);
  if (!session) {
    res.status(401).json({
      ok: false,
      code: 'SESSION_EXPIRED',
      portalUrl: QIZA_PORTAL_URL,
      message: 'Sesi atau tiket SSO telah berakhir. Silakan kembali ke Portal QIZA untuk masuk ulang.',
    });
    return;
  }
  req.qizaSession = session;
  next();
}

type SsoErrorCode = 'LOCKED_NEEDS_UPGRADE' | 'SSO_TOKEN_EXPIRED' | 'SSO_INVALID' | 'PORTAL_UNREACHABLE';

interface PortalValidationOutcome {
  ok: boolean;
  allowed: boolean;
  code?: SsoErrorCode;
  student?: StudentProfile;
  message?: string;
  requiredPlan?: 'PRO_AKTIF';
  statusCode: number;
}

async function callPortalValidate(ssoToken: string, levelNumber: number): Promise<PortalValidationOutcome> {
  try {
    const response = await fetch(QIZA_PORTAL_VALIDATE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${ssoToken}`,
      },
      body: JSON.stringify({
        ssoToken,
        requestedAppSlug: APP_SLUG,
        requestedLevel: levelNumber,
      }),
      signal: AbortSignal.timeout(8000),
    });

    const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    const rawCode = String(data.code ?? data.reason ?? data.error ?? '').toUpperCase();
    const portalReason =
      (typeof data.reason === 'string' && data.reason.trim()) ||
      (typeof data.error === 'string' && data.error.trim()) ||
      (typeof data.message === 'string' && data.message.trim()) ||
      '';

    if (!response.ok) {
      const isLocked = response.status === 403 || rawCode.includes('LOCKED') || rawCode.includes('UPGRADE');
      const isExpired = response.status === 401 || rawCode.includes('EXPIRED');
      return {
        ok: false,
        allowed: false,
        code: isLocked ? 'LOCKED_NEEDS_UPGRADE' : isExpired ? 'SSO_TOKEN_EXPIRED' : 'SSO_INVALID',
        statusCode: response.status,
        message:
          portalReason ||
          (isLocked
            ? 'Level ini terkunci (LOCKED_NEEDS_UPGRADE). Tingkatkan ke paket PRO_AKTIF atau tambah kredit di Portal QIZA.'
            : 'Tiket SSO tidak valid atau sudah kedaluwarsa. Silakan masuk ulang dari Portal QIZA.'),
        requiredPlan: isLocked ? 'PRO_AKTIF' : undefined,
      };
    }

    if (data.valid === false || data.allowed === false) {
      const isExpired = rawCode.includes('EXPIRED');
      return {
        ok: false,
        allowed: false,
        code: isExpired ? 'SSO_TOKEN_EXPIRED' : 'LOCKED_NEEDS_UPGRADE',
        statusCode: isExpired ? 401 : 403,
        message:
          portalReason ||
          (isExpired
            ? 'Tiket SSO Anda sudah kedaluwarsa. Silakan kembali ke Portal QIZA.'
            : 'Level ini terkunci (LOCKED_NEEDS_UPGRADE) dan memerlukan paket PRO_AKTIF di Portal QIZA.'),
        requiredPlan: isExpired ? undefined : 'PRO_AKTIF',
      };
    }

    const target =
      data.target && typeof data.target === 'object'
        ? (data.target as Record<string, unknown>)
        : undefined;

    // Verify claims when provided at top-level or under data.target
    if (data.iss && data.iss !== SSO_ISS) {
      return { ok: false, allowed: false, code: 'SSO_INVALID', statusCode: 401, message: 'Issuer SSO tidak sesuai.' };
    }
    if (data.aud && data.aud !== SSO_AUD) {
      return { ok: false, allowed: false, code: 'SSO_INVALID', statusCode: 401, message: 'Audience SSO tidak sesuai.' };
    }
    const resolvedAppSlug = target?.app_slug ?? data.app_slug;
    if (resolvedAppSlug && resolvedAppSlug !== APP_SLUG) {
      return { ok: false, allowed: false, code: 'SSO_INVALID', statusCode: 401, message: 'App slug SSO tidak sesuai.' };
    }
    if (target?.subdomain) {
      const normalizedSubdomain = String(target.subdomain)
        .trim()
        .replace(/^https?:\/\//i, '')
        .replace(/\/+$/, '');
      if (normalizedSubdomain !== SSO_AUD && normalizedSubdomain !== 'coding') {
        return { ok: false, allowed: false, code: 'SSO_INVALID', statusCode: 401, message: 'Subdomain target SSO tidak sesuai.' };
      }
    }

    const rawStudent =
      (data.student as Record<string, unknown> | undefined) ||
      (data.user as Record<string, unknown> | undefined) ||
      ((data.data as Record<string, unknown> | undefined)?.student as Record<string, unknown> | undefined);

    if (!rawStudent || (!rawStudent.user_id && !rawStudent.id)) {
      return {
        ok: false,
        allowed: false,
        statusCode: 502,
        message: 'Respon Portal QIZA tidak menyertakan profil siswa.',
      };
    }

    return {
      ok: true,
      allowed: true,
      statusCode: 200,
      student: normalizeStudent(rawStudent),
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Gagal menghubungi Portal QIZA';
    return {
      ok: false,
      allowed: false,
      statusCode: 502,
      message: `Tidak dapat menghubungi server validasi Portal QIZA (qiza.my.id): ${errMsg}`,
    };
  }
}

async function syncProgressToPortal(ssoToken: string, completedLevels: number[]): Promise<void> {
  try {
    await fetch(QIZA_PORTAL_PROGRESS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${ssoToken}`,
      },
      body: JSON.stringify({
        token: ssoToken,
        app_slug: APP_SLUG,
        completedLevels,
      }),
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    console.warn('Non-blocking portal progress sync failed:', err instanceof Error ? err.message : err);
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '512kb' }));

  // Initialize storage on boot (PostgreSQL schema when DATABASE_URL is set, else local JSON directory)
  if (pgPool) {
    await ensurePgSchema();
  } else {
    ensureSafeProgressFilePath();
  }

  // Health check endpoint for Render + uptime monitoring
  app.get('/api/health', async (_req: Request, res: Response) => {
    if (pgPool) {
      try {
        await pgPool.query('SELECT 1');
        res.json({
          status: 'ok',
          service: 'coding-blok-visual',
          storage: 'postgresql',
          domain: SSO_AUD,
        });
      } catch (err) {
        res.status(503).json({
          status: 'error',
          service: 'coding-blok-visual',
          storage: 'postgresql',
          domain: SSO_AUD,
          message: err instanceof Error ? err.message : 'Database connection check failed',
        });
      }
      return;
    }

    res.json({
      status: 'ok',
      service: 'coding-blok-visual',
      storage: 'file',
      domain: SSO_AUD,
    });
  });

  // 1. Validate SSO token from /sso-callback?token=<ssoToken>&level=<levelNumber>
  app.post('/api/sso/validate', verifyMutationOrigin, async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const token = typeof body.token === 'string' ? body.token.trim() : '';
    const rawLevel = Number(body.level ?? 1);
    const levelNumber = Number.isInteger(rawLevel) && rawLevel >= 1 && rawLevel <= 10 ? rawLevel : 1;

    if (!token || token.length < 8 || token.length > 4096) {
      res.status(400).json({
        ok: false,
        message: 'Parameter token SSO wajib disertakan dan valid.',
      });
      return;
    }

    const outcome = await callPortalValidate(token, levelNumber);
    if (!outcome.ok || !outcome.allowed || !outcome.student) {
      res.status(outcome.statusCode).json({
        ok: false,
        allowed: false,
        code: outcome.code ?? 'SSO_INVALID',
        message: outcome.message ?? 'Validasi SSO gagal.',
        requiredPlan: outcome.requiredPlan,
        portalUrl: QIZA_PORTAL_URL,
      });
      return;
    }

    const now = Date.now();
    const sessionPayload: SessionPayload = {
      student: outcome.student,
      ssoToken: token,
      isDemo: false,
      levelFromSso: levelNumber,
      issuedAt: now,
      exp: now + SESSION_TTL_MS,
    };

    const signedToken = signSession(sessionPayload);
    setSessionCookie(res, signedToken);
    const progress = await getStudentProgress(outcome.student.user_id);

    res.json({
      ok: true,
      allowed: true,
      isDemo: false,
      student: outcome.student,
      level: levelNumber,
      sessionToken: signedToken,
      progress,
    });
  });

  // 2. Sandbox Demo Portal Launcher (disabled by default; enable only in local dev via ALLOW_DEMO_LOGIN=true)
  app.post('/api/sso/demo-login', verifyMutationOrigin, async (req: Request, res: Response) => {
    if (process.env.ALLOW_DEMO_LOGIN !== 'true') {
      res.status(403).json({
        ok: false,
        code: 'DEMO_LOGIN_DISABLED',
        portalUrl: QIZA_PORTAL_URL,
        message: 'Mode latihan demo dinonaktifkan. Silakan masuk melalui Portal Utama QIZA (qiza.my.id).',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const preset = typeof body.preset === 'string' ? body.preset : 'sd_pro';

    const presets: Record<string, StudentProfile> = {
      sd_pro: {
        user_id: 'QZ-SD-2026-105',
        name: 'Alya Putri',
        jenjang: 'SD',
        kelas: '5',
        email_verified: true,
        plan: 'PRO_AKTIF',
        credits: 25,
      },
      smp_pro: {
        user_id: 'QZ-SMP-2026-208',
        name: 'Raka Pratama',
        jenjang: 'SMP',
        kelas: '8',
        email_verified: true,
        plan: 'PRO_AKTIF',
        credits: 40,
      },
      sd_trial: {
        user_id: 'QZ-SD-2026-312',
        name: 'Bima Santoso',
        jenjang: 'SD',
        kelas: '4',
        email_verified: true,
        plan: 'FREE_TRIAL',
        credits: 3,
      },
    };

    const student = presets[preset] ?? presets.sd_pro;
    const now = Date.now();
    const sessionPayload: SessionPayload = {
      student,
      isDemo: true,
      levelFromSso: 1,
      issuedAt: now,
      exp: now + SESSION_TTL_MS,
    };

    const signedToken = signSession(sessionPayload);
    setSessionCookie(res, signedToken);
    const progress = await getStudentProgress(student.user_id);

    res.json({
      ok: true,
      allowed: true,
      isDemo: true,
      student,
      level: progress.lastLevel || 1,
      sessionToken: signedToken,
      progress,
    });
  });

  // 3. Get current authenticated session & student progress
  app.get('/api/session', async (req: Request, res: Response) => {
    const session = extractSession(req);
    if (!session) {
      res.status(200).json({
        ok: true,
        authenticated: false,
        portalUrl: QIZA_PORTAL_URL,
      });
      return;
    }
    const progress = await getStudentProgress(session.student.user_id);
    const refreshedToken = signSession(session);
    res.json({
      ok: true,
      authenticated: true,
      isDemo: session.isDemo,
      student: session.student,
      levelFromSso: session.levelFromSso ?? progress.lastLevel ?? 1,
      sessionToken: refreshedToken,
      portalUrl: QIZA_PORTAL_URL,
      progress,
    });
  });

  // 4. Validate level switch (calls POST ${QIZA_PORTAL_URL}/api/sso/validate for real SSO sessions)
  app.post('/api/levels/validate', verifyMutationOrigin, requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const session = req.qizaSession!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const levelNumber = Number(body.level);

    if (!Number.isInteger(levelNumber) || levelNumber < 1 || levelNumber > 10) {
      res.status(400).json({
        ok: false,
        allowed: false,
        message: 'Nomor level harus antara 1 sampai 10.',
      });
      return;
    }

    if (!session.isDemo && session.ssoToken) {
      const outcome = await callPortalValidate(session.ssoToken, levelNumber);
      if (!outcome.ok || !outcome.allowed) {
        const httpStatus = outcome.statusCode === 502 ? 502 : outcome.statusCode === 401 ? 401 : 403;
        res.status(httpStatus).json({
          ok: false,
          allowed: false,
          code: outcome.code ?? (httpStatus === 401 ? 'SSO_TOKEN_EXPIRED' : 'LOCKED_NEEDS_UPGRADE'),
          message: outcome.message ?? `Level ${levelNumber} belum dapat diakses.`,
          requiredPlan: outcome.requiredPlan,
          portalUrl: QIZA_PORTAL_URL,
        });
        return;
      }

      const updatedSession: SessionPayload = {
        ...session,
        student: outcome.student ?? session.student,
        levelFromSso: levelNumber,
      };
      const signedToken = signSession(updatedSession);
      setSessionCookie(res, signedToken);

      res.json({
        ok: true,
        allowed: true,
        level: levelNumber,
        student: updatedSession.student,
        sessionToken: signedToken,
      });
      return;
    }

    // Demo mode level gating policy: FREE_TRIAL unlocks Level 1-3, PRO_AKTIF unlocks Level 1-10
    if (session.student.plan === 'FREE_TRIAL' && levelNumber > 3) {
      res.status(403).json({
        ok: false,
        allowed: false,
        code: 'LOCKED_NEEDS_UPGRADE',
        level: levelNumber,
        requiredPlan: 'PRO_AKTIF',
        portalUrl: QIZA_PORTAL_URL,
        message: `Level ${levelNumber} terkunci (LOCKED_NEEDS_UPGRADE). Akun FREE_TRIAL hanya dapat mengakses Level 1–3. Tingkatkan ke PRO_AKTIF di Portal QIZA untuk membuka seluruh level.`,
      });
      return;
    }

    res.json({
      ok: true,
      allowed: true,
      level: levelNumber,
      student: session.student,
    });
  });

  // 5. Get & Save progress strictly scoped to authenticated student.user_id
  app.get('/api/progress', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const progress = await getStudentProgress(req.qizaSession!.student.user_id);
    res.json({ ok: true, progress });
  });

  app.post('/api/progress', verifyMutationOrigin, requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const session = req.qizaSession!;
    const student = session.student;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const existing = await getStudentProgress(student.user_id);

    const saved = await saveStudentProgress({
      user_id: student.user_id,
      lastLevel: typeof body.lastLevel === 'number' ? body.lastLevel : existing.lastLevel,
      lastMission: typeof body.lastMission === 'number' ? body.lastMission : existing.lastMission,
      completedLevels: Array.isArray(body.completedLevels) ? (body.completedLevels as number[]) : existing.completedLevels,
      completedMissionsByLevel:
        body.completedMissionsByLevel && typeof body.completedMissionsByLevel === 'object'
          ? (body.completedMissionsByLevel as Record<number, number[]>)
          : existing.completedMissionsByLevel,
      starsByLevel:
        body.starsByLevel && typeof body.starsByLevel === 'object'
          ? (body.starsByLevel as Record<number, number>)
          : existing.starsByLevel,
      blocksByLevel:
        body.blocksByLevel && typeof body.blocksByLevel === 'object'
          ? (body.blocksByLevel as Record<string, unknown[]>)
          : existing.blocksByLevel,
      fase1BadgeEarned:
        typeof body.fase1BadgeEarned === 'boolean' ? body.fase1BadgeEarned : existing.fase1BadgeEarned,
      fase1BadgeEarnedAt:
        typeof body.fase1BadgeEarnedAt === 'string' ? body.fase1BadgeEarnedAt : existing.fase1BadgeEarnedAt,
      updatedAt: new Date().toISOString(),
    });

    if (!session.isDemo && session.ssoToken && saved.completedLevels.length > 0) {
      void syncProgressToPortal(session.ssoToken, saved.completedLevels);
    }

    res.json({ ok: true, progress: saved });
  });

  // 6. Logout
  app.post('/api/logout', verifyMutationOrigin, (_req: Request, res: Response) => {
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      partitioned: true,
      path: '/',
    });
    res.json({ ok: true });
  });

  // Vite dev middleware (non-production) or static production SPA with /sso-callback fallback
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `QIZA Coding Blok Visual server running on http://0.0.0.0:${PORT} (storage: ${pgPool ? 'postgresql' : 'file'})`
    );
  });

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      if (pgPool) {
        await pgPool.end().catch((err) => {
          console.error('Error closing PostgreSQL pool:', err);
        });
      }
      process.exit(0);
    });
    const forceTimer = setTimeout(() => {
      process.exit(1);
    }, 10000);
    forceTimer.unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
