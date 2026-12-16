import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BRANCHES, CROSS_LINKS, NODES } from '../src/data/map';
import { DIRECTIONS, LEAD_QUESTION } from '../src/data/directions';
import { GLOSSARY } from '../src/data/glossary';
import { LESSONS } from '../src/data/lessons';
import { DIAGRAM_KEYS, diagramFor } from '../src/data/diagrams';
import { LIBRARY } from '../src/data/library';
import { CLAIMS } from '../src/data/claims';
import { OWN_PAPERS } from '../src/data/papers';
import { NO_SOURCE, type SourceRef } from '../src/data/types';

describe('counts never drop', () => {
  it('map', () => {
    expect(NODES).toHaveLength(32);
    expect(Object.keys(BRANCHES)).toHaveLength(7);
    expect(CROSS_LINKS).toHaveLength(13);
  });
  it('directions', () => expect(DIRECTIONS).toHaveLength(7));
  it('glossary, lessons, diagrams', () => {
    expect(GLOSSARY).toHaveLength(51);
    expect(LESSONS).toHaveLength(51);
    expect(DIAGRAM_KEYS).toHaveLength(51);
  });
  it('library: 36 arXiv + 11 other', () => {
    expect(LIBRARY).toHaveLength(47);
    expect(LIBRARY.filter((l) => l.arxiv)).toHaveLength(36);
    expect(LIBRARY.filter((l) => !l.arxiv)).toHaveLength(11);
  });
});

describe('integrity', () => {
  const libSlugs = new Set(LIBRARY.map((l) => l.slug));
  const nodeIds = new Set(NODES.map((n) => n.id));
  const claimSlugs = new Set(CLAIMS.map((c) => c.slug));
  const paperSlugs = new Set(OWN_PAPERS.map((p) => p.slug));
  const checkRef = (r: SourceRef) => {
    if ('lib' in r) expect(libSlugs, r.lib).toContain(r.lib);
    if ('paper' in r) expect(paperSlugs, r.paper).toContain(r.paper);
  };

  it('unique slugs', () => {
    for (const xs of [LIBRARY, GLOSSARY, CLAIMS, DIRECTIONS].map((a) => a.map((x) => x.slug))) {
      expect(new Set(xs).size).toBe(xs.length);
    }
    expect(nodeIds.size).toBe(NODES.length);
  });
  it('lessons and diagrams match glossary terms', () => {
    const g = GLOSSARY.map((t) => t.slug).sort();
    expect(LESSONS.map((l) => l.slug).sort()).toEqual(g);
    for (const s of g) expect(diagramFor(s), s).toBeTruthy();
  });
  it('cross-links and node references resolve', () => {
    for (const x of CROSS_LINKS) {
      expect(nodeIds).toContain(x.from);
      expect(nodeIds).toContain(x.to);
    }
    for (const n of NODES) {
      if (n.lib) expect(libSlugs, n.id).toContain(n.lib);
      if (n.claim) expect(claimSlugs, n.id).toContain(n.claim);
      expect(n.url || n.claim, n.id).toBeTruthy();
    }
    for (const d of DIRECTIONS) {
      for (const id of d.nodes) expect(nodeIds, d.slug).toContain(id);
      d.sources.forEach(checkRef);
    }
  });
  it('every claim has a status and a source or "no source, my claim"', () => {
    for (const c of CLAIMS) {
      expect(['established', 'claim', 'open', 'analogy']).toContain(c.status);
      if (c.sources === NO_SOURCE) continue;
      expect(c.sources.length, c.slug).toBeGreaterThan(0);
      c.sources.forEach(checkRef);
      for (const id of c.nodes) expect(nodeIds, c.slug).toContain(id);
    }
  });
  it('every direction and agent reading has a status', () => {
    for (const d of DIRECTIONS) expect(d.status).toBeTruthy();
    for (const t of GLOSSARY) expect(t.agentStatus, t.slug).toBeTruthy();
    expect(LEAD_QUESTION.status).toBe('open');
  });
  it('no title says "theorem" for a claim without a linked proof', () => {
    for (const c of CLAIMS) expect(c.title.toLowerCase(), c.slug).not.toContain('theorem');
  });
  it('the NL harnesses node links to arXiv', () => {
    expect(NODES.find((n) => n.id === 'nlah')!.url).toBe('https://arxiv.org/abs/2603.25723');
  });
});

describe('wording', () => {
  const dir = join(__dirname, '../src/data');
  const text = readdirSync(dir).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
  // Banned terms are base64-encoded so the test file does not itself contain them.
  const decode = (b: string) => Buffer.from(b, 'base64').toString('utf8');
  it.each(['Zmxvcmlhbg==', 'bmFlZg==', 'dGh1cnNkYXk=', 'MTcgZGVj', 'ZG9yc2V0', 'Ynli', 'aG91cmdsYXNz', 'Zm91bmRlcm9z', 'Y2xhdWRl'].map(decode))(
    'no "%s" in data',
    (w) => expect(text.toLowerCase()).not.toContain(w),
  );
  it.each([
    'Use it for', 'in the room', 'Core: sent', 'Core eight', 'Your claims', 'your claim',
    'In your agents', "'must'", "'should'", "'bonus'", 'his sense', 'His result',
    'graded it', 'content hook', 'home turf', 'Masters', 'PhD direction', '✉', 'before he does', 'Banu caveats',
    'awesomepapers',
  ].concat(['QXNrIEZsb3JpYW4=', 'RmxvcmlhbidzIHdvcmxk'].map((b) => Buffer.from(b, 'base64').toString('utf8'))))('no "%s"', (w) => expect(text).not.toContain(w));
});
