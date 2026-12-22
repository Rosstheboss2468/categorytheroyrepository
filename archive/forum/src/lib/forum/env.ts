import { createHash, timingSafeEqual } from 'node:crypto';
import { MemoryStore, SupabaseStore, type ForumStore } from './store';
import type { ForumDeps } from './service';

/** Read at request time on the server (Railway variables), never baked into client code. */
const env = (k: string) => (typeof process !== 'undefined' ? process.env[k] : undefined);

export const forumOpen = () => env('PUBLIC_FORUM_OPEN') === 'true';
export const turnstileSiteKey = () => env('PUBLIC_TURNSTILE_SITE_KEY') ?? '';

/** Local development and e2e tests only. Refused on Railway. */
const memoryMode = () => env('FORUM_MEMORY') === '1' && !env('RAILWAY_ENVIRONMENT');

let memory: MemoryStore | undefined;
let cached: ForumDeps | null | undefined;

export function forumDeps(): ForumDeps | null {
  if (cached !== undefined) return cached;
  if (memoryMode()) {
    memory ??= new MemoryStore();
    cached = { store: memory, salt: 'dev-only-salt', verifyHuman: async (t) => t === 'dev-pass' };
    return cached;
  }
  const url = env('SUPABASE_URL');
  const key = env('SUPABASE_SECRET_KEY');
  const salt = env('IP_HASH_SALT');
  const secret = env('TURNSTILE_SECRET_KEY');
  if (!url || !key || !salt || salt.length < 32 || !secret) {
    cached = null;
    return null;
  }
  const store: ForumStore = new SupabaseStore(url, key);
  cached = { store, salt, verifyHuman: (token, action) => verifyTurnstile(secret, token, action) };
  return cached;
}

export async function verifyTurnstile(secret: string, token: string, action: string): Promise<boolean> {
  if (!token || token.length > 2048) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const j = (await r.json()) as { success?: boolean; action?: string };
    return j.success === true && (!j.action || j.action === action);
  } catch {
    return false;
  }
}

const digest = (s: string) => createHash('sha256').update(s).digest();

/** HTTP Basic auth against ADMIN_PASSWORD (16+ characters). No cookies, no sessions. */
export function isAdmin(request: Request): boolean {
  const pw = memoryMode() ? env('ADMIN_PASSWORD') ?? 'dev-admin-password' : env('ADMIN_PASSWORD');
  if (!pw || pw.length < 16) return false;
  const h = request.headers.get('authorization') ?? '';
  if (!h.startsWith('Basic ')) return false;
  let given = '';
  try { given = Buffer.from(h.slice(6), 'base64').toString('utf8').split(':').slice(1).join(':'); } catch { return false; }
  return timingSafeEqual(digest(given), digest(pw));
}

export const ADMIN_CHALLENGE = { 'WWW-Authenticate': 'Basic realm="cromorph forum", charset="UTF-8"' };

/** Client IP for hashing. Cloudflare sets cf-connecting-ip; Railway sets x-forwarded-for. */
export function clientIp(request: Request, fallback: string): string {
  return (
    request.headers.get('cf-connecting-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    fallback ??
    'unknown'
  );
}

/** Same-origin check for every POST: blocks cross-site form posts riding on cached Basic credentials. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    const o = new URL(origin).host;
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
    return o === host || o === 'cromorph.com' || o === 'www.cromorph.com';
  } catch {
    return false;
  }
}

/** Forum visible to this request: open to all, or a preview for the signed-in admin. */
export function forumState(request: Request): 'open' | 'preview' | 'closed' {
  if (forumOpen()) return 'open';
  return isAdmin(request) ? 'preview' : 'closed';
}
