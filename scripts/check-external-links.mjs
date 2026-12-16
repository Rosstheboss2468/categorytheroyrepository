// Checks that every external link in the library and map resolves.
// Usage: node scripts/check-external-links.mjs   (needs network access)
import { readFileSync } from 'node:fs';
const src = ['src/data/library.ts', 'src/data/map.ts'].map((f) => readFileSync(f, 'utf8')).join('\n');
const urls = [...new Set([...src.matchAll(/https?:\/\/[^\s"'`]+/g)].map((m) => m[0]).filter((u) => !u.includes('cromorph.com')))];
const UA = 'Mozilla/5.0 (link check)';
let bad = 0;
for (const u of urls) {
  let status = 0;
  let note = '';
  try {
    const r = await fetch(u, { method: 'GET', redirect: 'follow', headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) });
    status = r.status;
    note = r.url !== u ? `→ ${r.url}` : '';
  } catch (e) {
    note = String(e.cause?.code ?? e.message);
  }
  const ok = status >= 200 && status < 400;
  if (!ok) bad++;
  console.log(`${ok ? 'ok ' : 'BAD'} ${status || '---'} ${u} ${note}`);
}
console.log(`\n${urls.length} links, ${bad} failed`);
process.exitCode = bad ? 1 : 0;
