import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { OWN_PAPERS } from '../src/data/papers';

/** Runs against dist/ after `npm run build`. Skipped if there is no build. */
const DIST = join(__dirname, '../dist');
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
// Base64 so this file does not itself contain the terms.
const BANNED = ['Zmxvcmlhbg==', 'bmFlZg==', 'dGh1cnNkYXk=', 'MTcgZGVj', 'ZG9yc2V0', 'Ynli', 'aG91cmdsYXNz', 'Zm91bmRlcm9z', 'Y2xhdWRlLmFp'].map((b) =>
  Buffer.from(b, 'base64').toString('utf8'),
);

describe.skipIf(!existsSync(DIST))('built site', () => {
  const files = walk(DIST).filter((f) => /\.(html|js|mjs|css|json|xml|txt|svg|jpg|png|woff2|woff|ttf)$/.test(f));
  it.each(BANNED)('no "%s" anywhere in the build (case-insensitive)', (w) => {
    const hits = files.filter((f) => !f.includes('/papers/') && readFileSync(f, "latin1").toLowerCase().includes(w));
    expect(hits.map((f) => relative(DIST, f))).toEqual([]);
  });
  it('public/papers holds only approved own PDFs', () => {
    const dir = join(__dirname, '../public/papers');
    const allowed = new Set(OWN_PAPERS.filter((p) => p.status === 'published' || p.status === 'draft').map((p) => p.file));
    const present = existsSync(dir) ? readdirSync(dir) : [];
    expect(present.filter((f) => !allowed.has(f))).toEqual([]);
  });
  it('no contact email address is published', () => {
    const hits = files.filter((f) => f.endsWith('.html') && /mailto:|[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(readFileSync(f, 'utf8').replace(/@(font-face|media|supports|keyframes|import|layer|property|theme)/g, '')));
    expect(hits.map((f) => relative(DIST, f))).toEqual([]);
  });
});
