import katex from 'katex';

/** Sites a post may link to without review. Subdomains count. */
export const LINK_ALLOW = [
  'cromorph.com',
  'arxiv.org',
  'doi.org',
  'ncatlab.org',
  'mathoverflow.net',
  'math.stackexchange.com',
  'wikipedia.org',
  'github.com',
  'gitlab.com',
  'tac.mta.ca',
  'golem.ph.utexas.edu',
  'topos.institute',
  'topos.site',
  'categorytheory.zulipchat.com',
  'lean-lang.org',
  'openreview.net',
  'dl.acm.org',
  'link.springer.com',
  'ieeexplore.ieee.org',
  'sciencedirect.com',
  'youtube.com',
  'youtu.be',
] as const;

export const LIMITS = { bodyMin: 10, bodyMax: 6000, nameMax: 40, reasonMax: 300, lines: 200 } as const;

const URL_RE = /\bhttps?:\/\/[^\s<>"'`]+/gi;
const BARE_RE = /\b(?:www\.)[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
// Control characters except tab and newline, plus bidi overrides and zero-width joiners used to disguise text.
const CONTROL_RE = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;

export function clean(s: unknown, max: number): string {
  if (typeof s !== 'string') return '';
  return s.normalize('NFC').replace(/\r\n?/g, '\n').replace(CONTROL_RE, '').trim().slice(0, max + 1);
}

const count = (s: string, c: string) => s.split(c).length - 1;
/** Drop trailing punctuation, but keep a ')' that closes a '(' inside the URL (Wikipedia-style). */
function trimUrl(u: string): string {
  let s = u;
  while (/[.,;:!?'"\]}]$/.test(s) || (s.endsWith(')') && count(s, '(') < count(s, ')'))) s = s.slice(0, -1);
  return s;
}

export function hostsIn(text: string): string[] {
  const hosts = new Set<string>();
  for (const m of text.matchAll(URL_RE)) {
    try { hosts.add(new URL(trimUrl(m[0])).hostname.toLowerCase()); } catch { hosts.add('invalid'); }
  }
  for (const m of text.matchAll(BARE_RE)) hosts.add(m[0].toLowerCase());
  return [...hosts];
}

export const isAllowedHost = (h: string) => LINK_ALLOW.some((d) => h === d || h.endsWith('.' + d));

/** Hosts in the text that are not on the allow-list. Non-empty means the post is held for review. */
export const unlistedHosts = (text: string) => hostsIn(text).filter((h) => !isAllowedHost(h));

const RESERVED = /\b(admin|administrator|moderator|mod|cromorph|ross\s*beatty|official|staff)\b/i;
export const isReservedName = (name: string) => RESERVED.test(name);

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function textToHtml(s: string): string {
  let out = '';
  let last = 0;
  for (const m of s.matchAll(URL_RE)) {
    const url = trimUrl(m[0]);
    const i = m.index!;
    out += esc(s.slice(last, i));
    let ok = false;
    try { ok = ['http:', 'https:'].includes(new URL(url).protocol); } catch {}
    out += ok ? `<a href="${esc(url)}" rel="nofollow ugc noopener noreferrer">${esc(url)}</a>` : esc(url);
    last = i + url.length;
  }
  out += esc(s.slice(last));
  return out.replace(/\n/g, '<br>');
}

const KATEX_OPTS = { throwOnError: false, trust: false, strict: 'ignore', maxSize: 8, maxExpand: 200, output: 'htmlAndMathml' } as const;

function inline(s: string): string {
  // $$display$$ first, then $inline$. A backslash-escaped \$ is a literal dollar.
  const parts = s.split(/(\$\$[\s\S]+?\$\$|(?<!\\)\$[^$\n]+?(?<!\\)\$)/g);
  return parts
    .map((p) => {
      if (p.startsWith('$$') && p.endsWith('$$') && p.length > 4) {
        return `<span class="mathblock">${katex.renderToString(p.slice(2, -2), { ...KATEX_OPTS, displayMode: true })}</span>`;
      }
      if (p.length > 2 && p.startsWith('$') && p.endsWith('$')) {
        return katex.renderToString(p.slice(1, -1), { ...KATEX_OPTS, displayMode: false });
      }
      return textToHtml(p.replace(/\\\$/g, '$'));
    })
    .join('');
}

/**
 * Render a post body. Every character of user text is escaped; the only markup
 * that can appear is our own: paragraphs, line breaks, quotes, nofollow links,
 * and KaTeX output (trust: false, so \href, \url and \html* commands are refused).
 */
export function renderBody(body: string): string {
  return body
    .split(/\n{2,}/)
    .map((para) => {
      const lines = para.split('\n');
      if (lines.every((l) => /^\s*>/.test(l))) {
        return `<blockquote>${inline(lines.map((l) => l.replace(/^\s*>\s?/, '')).join('\n'))}</blockquote>`;
      }
      return `<p>${inline(para)}</p>`;
    })
    .join('');
}
