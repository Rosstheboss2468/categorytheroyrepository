export type PostStatus = 'visible' | 'held' | 'hidden' | 'removed';

export interface Post {
  id: number;
  topic: string;
  body: string;
  name: string | null;
  status: PostStatus;
  reply_to: number | null;
  report_count: number;
  is_author: boolean;
  hold_reason: string | null;
  created_at: string;
}

export type NewPost = Pick<Post, 'topic' | 'body' | 'name' | 'status' | 'reply_to' | 'is_author' | 'hold_reason'>;

export interface Report {
  post_id: number;
  reason: string | null;
  created_at: string;
}

export interface TopicActivity {
  count: number;
  last: string;
}

/**
 * Everything the forum stores. No IP address is ever passed in: only a salted
 * hash, which lives in rate_events and reports and is purged after 24 hours.
 */
export interface ForumStore {
  getPaused(): Promise<boolean>;
  setPaused(paused: boolean): Promise<void>;
  insertPost(p: NewPost): Promise<Post>;
  getPost(id: number): Promise<Post | null>;
  listTopic(topic: string): Promise<Post[]>;
  activity(): Promise<Map<string, TopicActivity>>;
  recent(limit: number): Promise<Post[]>;
  listForAdmin(): Promise<Post[]>;
  setStatus(id: number, status: PostStatus): Promise<void>;
  deletePost(id: number): Promise<void>;
  addRateEvent(ipHash: string, kind: string): Promise<void>;
  countRate(ipHash: string | null, kind: string, sinceIso: string): Promise<number>;
  /** False when this hash already reported this post. */
  addReport(postId: number, ipHash: string, reason: string | null): Promise<boolean>;
  setReportCount(postId: number, n: number): Promise<void>;
  countReports(postId: number): Promise<number>;
  reportsFor(postIds: number[]): Promise<Report[]>;
  /** Delete rate events and blank report hashes older than the cut-off. */
  purge(beforeIso: string): Promise<void>;
}

/* ------------------------------------------------------------------ */
/* In-memory store: local development and tests only.                  */
/* ------------------------------------------------------------------ */

export class MemoryStore implements ForumStore {
  private posts: Post[] = [];
  private reports: (Report & { ip_hash: string | null })[] = [];
  private events: { ip_hash: string; kind: string; created_at: string }[] = [];
  private paused = false;
  private seq = 0;
  constructor(private now: () => Date = () => new Date()) {}

  async getPaused() { return this.paused; }
  async setPaused(p: boolean) { this.paused = p; }
  async insertPost(p: NewPost) {
    const post: Post = { ...p, id: ++this.seq, report_count: 0, created_at: this.now().toISOString() };
    this.posts.push(post);
    return { ...post };
  }
  async getPost(id: number) { const p = this.posts.find((x) => x.id === id); return p ? { ...p } : null; }
  async listTopic(topic: string) { return this.posts.filter((p) => p.topic === topic && p.status === 'visible').map((p) => ({ ...p })); }
  async activity() {
    const m = new Map<string, TopicActivity>();
    for (const p of this.posts) {
      if (p.status !== 'visible') continue;
      const a = m.get(p.topic) ?? { count: 0, last: p.created_at };
      a.count++;
      if (p.created_at > a.last) a.last = p.created_at;
      m.set(p.topic, a);
    }
    return m;
  }
  async recent(limit: number) { return this.posts.filter((p) => p.status === 'visible').slice(-limit).reverse().map((p) => ({ ...p })); }
  async listForAdmin() {
    const flagged = this.posts.filter((p) => p.status !== 'visible' || p.report_count > 0);
    const latest = this.posts.slice(-50);
    return [...new Map([...flagged, ...latest].map((p) => [p.id, { ...p }])).values()].sort((a, b) => b.id - a.id);
  }
  async setStatus(id: number, status: PostStatus) { const p = this.posts.find((x) => x.id === id); if (p) p.status = status; }
  async deletePost(id: number) {
    this.posts = this.posts.filter((p) => p.id !== id);
    this.reports = this.reports.filter((r) => r.post_id !== id);
    for (const p of this.posts) if (p.reply_to === id) p.reply_to = null;
  }
  async addRateEvent(ip_hash: string, kind: string) { this.events.push({ ip_hash, kind, created_at: this.now().toISOString() }); }
  async countRate(ipHash: string | null, kind: string, since: string) {
    return this.events.filter((e) => e.kind === kind && e.created_at >= since && (ipHash === null || e.ip_hash === ipHash)).length;
  }
  async addReport(post_id: number, ip_hash: string, reason: string | null) {
    if (this.reports.some((r) => r.post_id === post_id && r.ip_hash === ip_hash)) return false;
    this.reports.push({ post_id, ip_hash, reason, created_at: this.now().toISOString() });
    return true;
  }
  async setReportCount(postId: number, n: number) { const p = this.posts.find((x) => x.id === postId); if (p) p.report_count = n; }
  async countReports(postId: number) { return this.reports.filter((r) => r.post_id === postId).length; }
  async reportsFor(ids: number[]) { return this.reports.filter((r) => ids.includes(r.post_id)).map(({ post_id, reason, created_at }) => ({ post_id, reason, created_at })); }
  async purge(before: string) {
    this.events = this.events.filter((e) => e.created_at >= before);
    for (const r of this.reports) if (r.created_at < before) r.ip_hash = null;
  }
  /** Test helper: what hashes are still held. */
  heldHashes() { return [...this.events.map((e) => e.ip_hash), ...this.reports.map((r) => r.ip_hash).filter(Boolean)]; }
}

/* ------------------------------------------------------------------ */
/* Supabase store: PostgREST over fetch, with the server-only key.     */
/* ------------------------------------------------------------------ */

export class SupabaseStore implements ForumStore {
  private base: string;
  constructor(url: string, private key: string, private f: typeof fetch = fetch) {
    this.base = url.replace(/\/$/, '') + '/rest/v1';
  }

  private headers(extra: Record<string, string> = {}): Record<string, string> {
    const h: Record<string, string> = { apikey: this.key, 'Content-Type': 'application/json', ...extra };
    // Legacy service_role keys are JWTs and go in Authorization too; new sb_secret_ keys go in apikey only.
    if (!this.key.startsWith('sb_')) h.Authorization = `Bearer ${this.key}`;
    return h;
  }

  private async req(path: string, init: RequestInit & { headers?: Record<string, string> } = {}): Promise<Response> {
    const r = await this.f(this.base + path, { ...init, headers: this.headers(init.headers) });
    if (!r.ok) throw new Error(`Supabase ${init.method ?? 'GET'} ${path.split('?')[0]} failed: ${r.status} ${(await r.text()).slice(0, 200)}`);
    return r;
  }
  private async rows<T>(path: string): Promise<T[]> { return (await this.req(path)).json() as Promise<T[]>; }
  private async count(path: string): Promise<number> {
    const r = await this.req(path, { method: 'HEAD', headers: { Prefer: 'count=exact' } });
    const range = r.headers.get('content-range') ?? '*/0';
    return Number(range.split('/')[1]) || 0;
  }
  private static q = encodeURIComponent;

  async getPaused() {
    const r = await this.rows<{ value: unknown }>('/settings?key=eq.paused&select=value');
    return r[0]?.value === true;
  }
  async setPaused(paused: boolean) {
    await this.req('/settings?on_conflict=key', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ key: 'paused', value: paused }),
    });
  }
  async insertPost(p: NewPost) {
    const r = await this.req('/posts', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(p) });
    return ((await r.json()) as Post[])[0];
  }
  async getPost(id: number) { return (await this.rows<Post>(`/posts?id=eq.${id}`))[0] ?? null; }
  async listTopic(topic: string) {
    return this.rows<Post>(`/posts?topic=eq.${SupabaseStore.q(topic)}&status=eq.visible&order=id.asc&limit=1000`);
  }
  async activity() {
    const r = await this.rows<{ topic: string; created_at: string }>('/posts?status=eq.visible&select=topic,created_at&order=id.desc&limit=5000');
    const m = new Map<string, TopicActivity>();
    for (const p of r) {
      const a = m.get(p.topic);
      if (a) a.count++;
      else m.set(p.topic, { count: 1, last: p.created_at });
    }
    return m;
  }
  async recent(limit: number) { return this.rows<Post>(`/posts?status=eq.visible&order=id.desc&limit=${limit}`); }
  async listForAdmin() {
    const [flagged, latest] = await Promise.all([
      this.rows<Post>('/posts?or=(status.neq.visible,report_count.gt.0)&order=id.desc&limit=200'),
      this.rows<Post>('/posts?order=id.desc&limit=50'),
    ]);
    return [...new Map([...flagged, ...latest].map((p) => [p.id, p])).values()].sort((a, b) => b.id - a.id);
  }
  async setStatus(id: number, status: PostStatus) {
    await this.req(`/posts?id=eq.${id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ status }) });
  }
  async deletePost(id: number) { await this.req(`/posts?id=eq.${id}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } }); }
  async addRateEvent(ip_hash: string, kind: string) {
    await this.req('/rate_events', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ ip_hash, kind }) });
  }
  async countRate(ipHash: string | null, kind: string, since: string) {
    const who = ipHash ? `&ip_hash=eq.${SupabaseStore.q(ipHash)}` : '';
    return this.count(`/rate_events?select=id&kind=eq.${SupabaseStore.q(kind)}&created_at=gte.${SupabaseStore.q(since)}${who}`);
  }
  async addReport(post_id: number, ip_hash: string, reason: string | null) {
    const r = await this.req('/reports?on_conflict=post_id,ip_hash', {
      method: 'POST',
      headers: { Prefer: 'resolution=ignore-duplicates,return=representation' },
      body: JSON.stringify({ post_id, ip_hash, reason }),
    });
    return ((await r.json()) as unknown[]).length > 0;
  }
  async setReportCount(postId: number, n: number) {
    await this.req(`/posts?id=eq.${postId}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ report_count: n }) });
  }
  async countReports(postId: number) { return this.count(`/reports?select=id&post_id=eq.${postId}`); }
  async reportsFor(ids: number[]) {
    if (!ids.length) return [];
    return this.rows<Report>(`/reports?post_id=in.(${ids.join(',')})&select=post_id,reason,created_at&order=id.desc`);
  }
  async purge(before: string) {
    const b = SupabaseStore.q(before);
    await this.req(`/rate_events?created_at=lt.${b}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
    await this.req(`/reports?created_at=lt.${b}&ip_hash=not.is.null`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ ip_hash: null }),
    });
  }
}
