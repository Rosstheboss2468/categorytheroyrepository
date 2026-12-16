import { LIBRARY } from '../data/library';
import { OWN_PAPERS, isPublic } from '../data/papers';
import type { LibraryEntry, SourceRef } from '../data/types';

export interface ResolvedRef {
  label: string;
  href?: string;
  loc?: string;
}

const short = (e: LibraryEntry) => `${e.authors}${e.year ? ` ${e.year}` : ''}, ${e.title}`;

export function resolveRef(r: SourceRef): ResolvedRef {
  if ('lib' in r) {
    const e = LIBRARY.find((x) => x.slug === r.lib);
    if (!e) throw new Error(`Unknown library slug ${r.lib}`);
    return { label: short(e), href: `/library#${e.slug}`, loc: r.loc };
  }
  if ('paper' in r) {
    const p = OWN_PAPERS.find((x) => x.slug === r.paper);
    if (!p) throw new Error(`Unknown paper ${r.paper}`);
    return {
      label: `${p.authors}, ${p.title}${isPublic(p) ? '' : ' (not yet public)'}`,
      href: isPublic(p) && p.file ? `/papers/${p.file}` : undefined,
      loc: r.loc,
    };
  }
  return { label: r.text };
}

/** BibTeX for a library entry. */
export function bibtex(e: LibraryEntry): string {
  const firstAuthor = e.authors.split(/[ ,&]/)[0].replace(/[^A-Za-z]/g, '').toLowerCase() || 'anon';
  const key = `${firstAuthor}${e.year ?? ''}${e.title.split(/\s+/)[0].replace(/[^A-Za-z]/g, '').toLowerCase()}`;
  const type = e.kind === 'book' ? 'book' : e.kind === 'thesis' ? 'phdthesis' : e.arxiv || e.doi ? 'article' : 'misc';
  const authors = e.authors.replace(/ & /g, ' and ').replace(/, /g, ' and ').replace(/ et al\./, ' and others');
  const f: [string, string | undefined][] = [
    ['title', `{${e.title}}`],
    ['author', authors],
    ['year', e.year],
    ['journal', e.arxiv && !e.venue ? `arXiv preprint arXiv:${e.arxiv}` : undefined],
    ['booktitle', e.venue && type !== 'article' ? e.venue : undefined],
    ['eprint', e.arxiv],
    ['archivePrefix', e.arxiv ? 'arXiv' : undefined],
    ['doi', e.doi],
    ['url', e.url],
  ];
  if (type === 'article' && e.venue) f.splice(3, 1, ['journal', e.venue]);
  const body = f.filter(([, v]) => v).map(([k, v]) => `  ${k} = {${v}}`).join(',\n');
  return `@${type}{${key},\n${body}\n}`;
}
