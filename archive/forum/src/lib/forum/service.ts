import { createHmac } from 'node:crypto';
import type { ForumStore, Post, PostStatus } from './store';
import { TOPICS } from './topics';
import { LIMITS, clean, isReservedName, unlistedHosts } from './text';

export interface ForumDeps {
  store: ForumStore;
  /** Secret salt for IP hashing. Rotated daily by mixing in the UTC date. */
  salt: string;
  verifyHuman: (token: string, action: 'post' | 'report') => Promise<boolean>;
  now?: () => Date;
}

export const RATE = {
  postPer10Min: 4,
  postPerDay: 20,
  reportPerDay: 30,
  sitePostsPerHour: 120,
  reportsToHide: 3,
} as const;

const DAY_MS = 24 * 3600 * 1000;

export function hashIp(ip: string, salt: string, now: Date): string {
  const day = now.toISOString().slice(0, 10);
  return createHmac('sha256', salt).update(`${day}|${ip}`).digest('hex').slice(0, 40);
}

export type Result<T> = { ok: true; value: T } | { ok: false; status: number; error: string };
const fail = (status: number, error: string): Result<never> => ({ ok: false, status, error });

export interface PostInput {
  topic?: unknown;
  body?: unknown;
  name?: unknown;
  replyTo?: unknown;
  website?: unknown; // honeypot
  token?: unknown;
}

export async function createPost(
  deps: ForumDeps,
  input: PostInput,
  ip: string,
  opts: { asAuthor?: boolean } = {},
): Promise<Result<{ id: number; status: PostStatus; topic: string }>> {
  const { store } = deps;
  const now = deps.now?.() ?? new Date();

  // Honeypot: pretend success, store nothing.
  if (typeof input.website === 'string' && input.website.trim() !== '') return { ok: true, value: { id: 0, status: 'held', topic: '' } };

  const topic = typeof input.topic === 'string' ? input.topic : '';
  if (!TOPICS.has(topic)) return fail(400, 'Unknown thread.');
  const body = clean(input.body, LIMITS.bodyMax);
  if (body.length < LIMITS.bodyMin) return fail(400, `Please write at least ${LIMITS.bodyMin} characters.`);
  if (body.length > LIMITS.bodyMax) return fail(400, `Please keep posts under ${LIMITS.bodyMax} characters.`);
  if (body.split('\n').length > LIMITS.lines) return fail(400, 'That post has too many lines.');
  const name = clean(input.name, LIMITS.nameMax).replace(/\s+/g, ' ') || null;
  if (name && name.length > LIMITS.nameMax) return fail(400, `Names are at most ${LIMITS.nameMax} characters.`);
  if (name && !opts.asAuthor && (isReservedName(name) || /https?:|www\.|@/i.test(name))) return fail(400, 'Please choose a different name.');

  let replyTo: number | null = null;
  if (input.replyTo !== undefined && input.replyTo !== null && input.replyTo !== '') {
    const n = Number(input.replyTo);
    const parent = Number.isInteger(n) && n > 0 ? await store.getPost(n) : null;
    if (!parent || parent.topic !== topic || parent.status !== 'visible') return fail(400, 'The post you are replying to is not available.');
    replyTo = n;
  }

  if (!opts.asAuthor) {
    if (await store.getPaused()) return fail(503, 'Posting is paused for now. Please try again later.');
    if (!(typeof input.token === 'string' && (await deps.verifyHuman(input.token, 'post')))) return fail(400, 'The human check did not pass. Please try again.');
    const h = hashIp(ip, deps.salt, now);
    const t10 = new Date(now.getTime() - 10 * 60 * 1000).toISOString();
    const tDay = new Date(now.getTime() - DAY_MS).toISOString();
    const tHour = new Date(now.getTime() - 3600 * 1000).toISOString();
    const [n10, nDay, site] = await Promise.all([
      store.countRate(h, 'post', t10),
      store.countRate(h, 'post', tDay),
      store.countRate(null, 'post', tHour),
    ]);
    if (n10 >= RATE.postPer10Min || nDay >= RATE.postPerDay) return fail(429, 'You have posted a lot recently. Please wait a few minutes.');
    if (site >= RATE.sitePostsPerHour) return fail(503, 'The forum is very busy. Please try again in an hour.');
    await store.addRateEvent(h, 'post');
    await store.purge(tDay);
  }

  const unlisted = opts.asAuthor ? [] : unlistedHosts(body);
  const status: PostStatus = unlisted.length ? 'held' : 'visible';
  const post = await store.insertPost({
    topic,
    body,
    name,
    status,
    reply_to: replyTo,
    is_author: !!opts.asAuthor,
    hold_reason: unlisted.length ? `Links to ${unlisted.slice(0, 5).join(', ')}` : null,
  });
  return { ok: true, value: { id: post.id, status: post.status, topic } };
}

export async function reportPost(
  deps: ForumDeps,
  input: { id?: unknown; reason?: unknown; token?: unknown },
  ip: string,
): Promise<Result<{ hidden: boolean }>> {
  const { store } = deps;
  const now = deps.now?.() ?? new Date();
  const id = Number(input.id);
  if (!Number.isInteger(id) || id <= 0) return fail(400, 'Unknown post.');
  if (await store.getPaused()) return fail(503, 'Reporting is paused for now.');
  if (!(typeof input.token === 'string' && (await deps.verifyHuman(input.token, 'report')))) return fail(400, 'The human check did not pass. Please try again.');
  const post = await store.getPost(id);
  if (!post || post.status !== 'visible') return fail(404, 'That post is not available.');
  const h = hashIp(ip, deps.salt, now);
  const tDay = new Date(now.getTime() - DAY_MS).toISOString();
  if ((await store.countRate(h, 'report', tDay)) >= RATE.reportPerDay) return fail(429, 'You have sent a lot of reports today.');
  await store.addRateEvent(h, 'report');
  const reason = clean(input.reason, LIMITS.reasonMax).slice(0, LIMITS.reasonMax) || null;
  const added = await store.addReport(id, h, reason);
  const n = await store.countReports(id);
  await store.setReportCount(id, n);
  let hidden = false;
  // Reports on the author's own posts are recorded for review but never auto-hide.
  if (added && n >= RATE.reportsToHide && !post.is_author) {
    await store.setStatus(id, 'hidden');
    hidden = true;
  }
  await store.purge(tDay);
  return { ok: true, value: { hidden } };
}

export type AdminAction = 'approve' | 'hide' | 'remove' | 'delete' | 'pause' | 'resume';

export async function adminAct(store: ForumStore, action: AdminAction, id?: number): Promise<Result<null>> {
  switch (action) {
    case 'pause': await store.setPaused(true); return { ok: true, value: null };
    case 'resume': await store.setPaused(false); return { ok: true, value: null };
  }
  if (!id || !Number.isInteger(id)) return fail(400, 'Missing post id.');
  const map: Record<string, PostStatus> = { approve: 'visible', hide: 'hidden', remove: 'removed' };
  if (action === 'delete') await store.deletePost(id);
  else if (map[action]) {
    await store.setStatus(id, map[action]);
    if (action === 'approve') await store.setReportCount(id, await store.countReports(id));
  } else return fail(400, 'Unknown action.');
  return { ok: true, value: null };
}

export type { Post };
