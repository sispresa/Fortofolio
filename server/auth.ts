import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { readStore, writeStore } from './store.ts';

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const revokedTokens = new Set<string>();

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : FALLBACK_SESSION_SECRET;
}

export function isEnvPasscodeConfigured(): boolean {
  const envCode = process.env.ADMIN_PASSCODE?.trim();
  return Boolean(envCode && envCode.length > 0);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyScryptPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function verifyTimingSafeString(input: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

interface TokenPayload {
  sub: string;
  jti: string;
  exp: number;
}

export function signAdminToken(): string {
  const payload: TokenPayload = {
    sub: 'admin',
    jti: crypto.randomUUID(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (!payload || payload.sub !== 'admin' || typeof payload.exp !== 'number') {
      return null;
    }
    if (Date.now() > payload.exp) return null;
    if (revokedTokens.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function revokeToken(token: string): void {
  const verified = verifyAdminToken(token);
  if (verified?.jti) {
    revokedTokens.add(verified.jti);
  }
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifyAdminToken(token)) {
    res.status(401).json({ error: 'Sesi admin tidak valid atau telah berakhir. Silakan login kembali.' });
    return;
  }
  next();
}

export function getAuthStatus(req: Request) {
  const store = readStore();
  const envConfigured = isEnvPasscodeConfigured();
  const needsSetup = !envConfigured && !store.adminCredentialHash;
  const token = extractBearerToken(req);
  const authenticated = Boolean(token && verifyAdminToken(token));
  return {
    authenticated,
    needsSetup,
    envPasscodeConfigured: envConfigured,
  };
}

export function claimInitialAdminPassword(password: string): { ok: true; token: string } | { ok: false; error: string } {
  if (isEnvPasscodeConfigured()) {
    return { ok: false, error: 'Passcode admin sudah dikonfigurasi melalui environment.' };
  }
  const store = readStore();
  if (store.adminCredentialHash) {
    return { ok: false, error: 'Akun admin sudah pernah dibuat. Silakan login dengan password Anda.' };
  }
  const trimmed = password.trim();
  if (trimmed.length < 6 || trimmed.length > 128) {
    return { ok: false, error: 'Password minimal 6 karakter dan maksimal 128 karakter.' };
  }
  store.adminCredentialHash = hashPassword(trimmed);
  writeStore(store);
  return { ok: true, token: signAdminToken() };
}

export function authenticateAdmin(password: string): { ok: true; token: string } | { ok: false; error: string } {
  const trimmed = password.trim();
  if (!trimmed) {
    return { ok: false, error: 'Masukkan password admin.' };
  }
  const envCode = process.env.ADMIN_PASSCODE?.trim();
  if (envCode && envCode.length > 0) {
    if (!verifyTimingSafeString(trimmed, envCode)) {
      return { ok: false, error: 'Passcode admin salah.' };
    }
    return { ok: true, token: signAdminToken() };
  }

  const store = readStore();
  if (!store.adminCredentialHash) {
    return { ok: false, error: 'Password admin belum dibuat.' };
  }
  if (!verifyScryptPassword(trimmed, store.adminCredentialHash)) {
    return { ok: false, error: 'Password admin salah.' };
  }
  return { ok: true, token: signAdminToken() };
}
