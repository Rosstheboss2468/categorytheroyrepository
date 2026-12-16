import { describe, expect, it } from 'vitest';
import { MemoryStore, SupabaseStore } from '../src/lib/forum/store';
import { adminAct, createPost, hashIp, RATE, reportPost, type ForumDeps } from '../src/lib/forum/service';
import { hostsIn, isReservedName, renderBody, unlistedHosts } from '../src/lib/forum/text';
import { TOPICS } from '../src/lib/forum/topics';

function setup(start = new Date('2026-12-16T12:00:00Z')) {
  let t = start.getTime();
  const now = () => new Date(t);
  const store = new MemoryStore(now);
  const deps: ForumDeps = { store, salt: 'test-salt-test-salt-test-salt-123', verifyHuman: async (tok) => tok === 'ok', now };
  return { store, deps, advance: (ms: number) => { t += ms; } };
}
const post = (body = 'A counterexample: take the empty category.', extra = {}) => ({ topic: 'general', body, token: 'ok', ...extra });

describe('topics', () => {
  it('has a thread for general, every research item and every glossary term', () => {
    expect(TOPICS.has('general')).toBe(true);
    expect([...TOPICS.keys()].filter((k) => k.startsWith('research-')).length).toBeGreaterThanOrEqual(18);
    expect([...TOPICS.keys()].filter((k) => k.startsWith('term-')).length).toBe(51);
  });
});

describe('rendering is safe', () => {
  it('escapes HTML and script', () => {
    const h = renderBody('<script>alert(1)</script> <img src=x onerror=alert(1)> "q" & \'s\'');
    expect(h).not.toMatch(/<script|<img|onerror=alert\(1\)>/);
    expect(h).toContain('&lt;script&gt;');
  });
  it('links only http(s) URLs, with nofollow ugc', () => {
    const h = renderBody('see https://arxiv.org/abs/1609.03103. and javascript:alert(1)');
    expect(h).toContain('<a href="https://arxiv.org/abs/1609.03103" rel="nofollow ugc noopener noreferrer">');
    expect(h).not.toContain('href="javascript');
  });
  it('cannot break out of the href attribute', () => {
    const h = renderBody('https://arxiv.org/"onmouseover="alert(1)');
    expect(h).not.toMatch(/"onmouseover=/);
  });
  it('renders maths with KaTeX and refuses \\href and \\html commands', () => {
    expect(renderBody('Let $f: A \\to B$ be monic.')).toContain('class="katex"');
    const bad = renderBody('$\\href{javascript:alert(1)}{x}$ $\\htmlClass{x}{y}$ $\\url{javascript:alert(1)}$');
    expect(bad).not.toContain('href="javascript');
    expect(bad).not.toContain('class="x"');
  });
  it('quotes and paragraphs', () => {
    expect(renderBody('> quoted\n> more\n\nreply')).toMatch(/^<blockquote>.*<\/blockquote><p>reply<\/p>$/);
  });
});

describe('links', () => {
  it('allow-listed hosts and subdomains pass; others are held', () => {
    expect(unlistedHosts('https://arxiv.org/abs/1 https://en.wikipedia.org/wiki/Monad_(category_theory) https://ncatlab.org/x')).toEqual([]);
    expect(unlistedHosts('https://evil.example/x and www.spam.biz')).toEqual(['evil.example', 'www.spam.biz']);
    expect(unlistedHosts('https://arxiv.org.evil.example/')).toEqual(['arxiv.org.evil.example']);
    expect(hostsIn('(https://arxiv.org/abs/2).')).toEqual(['arxiv.org']);
  });
  it('reserved names', () => {
    expect(isReservedName('Ross Beatty')).toBe(true);
    expect(isReservedName('admin')).toBe(true);
    expect(isReservedName('Emily')).toBe(false);
  });
});

describe('posting', () => {
  it('stores a visible post with no IP anywhere', async () => {
    const { store, deps } = setup();
    const r = await createPost(deps, post(), '203.0.113.7');
    expect(r.ok && r.value.status).toBe('visible');
    const p = await store.getPost(1);
    expect(JSON.stringify(p)).not.toContain('203.0.113.7');
    expect(store.heldHashes().join()).not.toContain('203.0.113.7');
  });
  it('rejects unknown topics, short posts, failed human checks and reserved names', async () => {
    const { deps } = setup();
    expect((await createPost(deps, post('x', {}), '1.1.1.1')).ok).toBe(false);
    expect((await createPost(deps, { ...post(), topic: 'nope' }, '1.1.1.1')).ok).toBe(false);
    expect((await createPost(deps, { ...post(), token: 'bad' }, '1.1.1.1')).ok).toBe(false);
    expect((await createPost(deps, { ...post(), name: 'Ross Beatty' }, '1.1.1.1')).ok).toBe(false);
  });
  it('honeypot: pretends success and stores nothing', async () => {
    const { store, deps } = setup();
    const r = await createPost(deps, { ...post(), website: 'http://spam' }, '1.1.1.1');
    expect(r.ok).toBe(true);
    expect(await store.recent(10)).toHaveLength(0);
  });
  it('holds posts with unlisted links', async () => {
    const { store, deps } = setup();
    const r = await createPost(deps, post('Buy now at https://spam.example/deal please'), '1.1.1.1');
    expect(r.ok && r.value.status).toBe('held');
    expect(await store.listTopic('general')).toHaveLength(0);
  });
  it('rate-limits per IP hash, and the limit lifts', async () => {
    const { deps, advance } = setup();
    for (let i = 0; i < RATE.postPer10Min; i++) expect((await createPost(deps, post(`Post number ${i} here`), '9.9.9.9')).ok).toBe(true);
    const r = await createPost(deps, post(), '9.9.9.9');
    expect(!r.ok && r.status).toBe(429);
    expect((await createPost(deps, post(), '8.8.8.8')).ok).toBe(true);
    advance(11 * 60 * 1000);
    expect((await createPost(deps, post(), '9.9.9.9')).ok).toBe(true);
  });
  it('pause stops posts and reports; resume restores them', async () => {
    const { deps, store } = setup();
    await adminAct(store, 'pause');
    expect((await createPost(deps, post(), '1.1.1.1')).ok).toBe(false);
    await adminAct(store, 'resume');
    expect((await createPost(deps, post(), '1.1.1.1')).ok).toBe(true);
  });
  it('replies must point at a visible post in the same thread', async () => {
    const { deps } = setup();
    await createPost(deps, post(), '1.1.1.1');
    expect((await createPost(deps, { ...post(), replyTo: 1 }, '1.1.1.2')).ok).toBe(true);
    expect((await createPost(deps, { ...post(), replyTo: 99 }, '1.1.1.2')).ok).toBe(false);
    expect((await createPost(deps, { ...post(), topic: 'research-poly-ruleset', replyTo: 1 }, '1.1.1.2')).ok).toBe(false);
  });
});

describe('reports', () => {
  it('three distinct reports hide a post; repeats from one IP count once', async () => {
    const { deps, store } = setup();
    await createPost(deps, post(), '1.1.1.1');
    const rep = (ip: string) => reportPost(deps, { id: 1, token: 'ok', reason: 'spam' }, ip);
    await rep('2.2.2.2');
    await rep('2.2.2.2');
    await rep('2.2.2.2');
    expect((await store.getPost(1))!.status).toBe('visible');
    await rep('3.3.3.3');
    const r = await rep('4.4.4.4');
    expect(r.ok && r.value.hidden).toBe(true);
    expect((await store.getPost(1))!.status).toBe('hidden');
    await adminAct(store, 'approve', 1);
    expect((await store.getPost(1))!.status).toBe('visible');
  });
  it('the author’s posts are never auto-hidden', async () => {
    const { deps, store } = setup();
    await createPost(deps, { topic: 'general', body: 'Author reply with detail.' }, '1.1.1.1', { asAuthor: true });
    for (const ip of ['2.2.2.2', '3.3.3.3', '4.4.4.4']) await reportPost(deps, { id: 1, token: 'ok' }, ip);
    expect((await store.getPost(1))!.status).toBe('visible');
  });
});

describe('IP hashes', () => {
  it('rotate daily and are purged after 24 hours', async () => {
    const { deps, store, advance } = setup();
    const a = hashIp('1.2.3.4', deps.salt, new Date('2026-12-16T01:00:00Z'));
    const b = hashIp('1.2.3.4', deps.salt, new Date('2026-12-17T01:00:00Z'));
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[0-9a-f]{40}$/);
    await createPost(deps, post(), '1.2.3.4');
    await reportPost(deps, { id: 1, token: 'ok' }, '5.6.7.8');
    expect(store.heldHashes().length).toBeGreaterThan(0);
    advance(25 * 3600 * 1000);
    await createPost(deps, post(), '9.9.9.9');
    // Only the fresh event from the new post remains.
    expect(store.heldHashes()).toHaveLength(1);
  });
});

describe('Supabase store requests', () => {
  it('sends only the server key, never to anon, with the expected filters', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const f = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response(init.method === 'HEAD' ? null : '[]', { status: 200, headers: { 'content-range': '*/3' } });
    }) as unknown as typeof fetch;
    const s = new SupabaseStore('https://x.supabase.co/', 'sb_secret_abc', f);
    expect(await s.countRate('h', 'post', '2026-12-16T00:00:00.000Z')).toBe(3);
    await s.listTopic('research-poly-ruleset');
    expect(calls[0].url).toBe('https://x.supabase.co/rest/v1/rate_events?select=id&kind=eq.post&created_at=gte.2026-12-16T00%3A00%3A00.000Z&ip_hash=eq.h');
    expect(calls[1].url).toContain('topic=eq.research-poly-ruleset&status=eq.visible');
    const h = calls[0].init.headers as Record<string, string>;
    expect(h.apikey).toBe('sb_secret_abc');
    expect(h.Authorization).toBeUndefined();
  });
});
