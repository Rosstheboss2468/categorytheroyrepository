import { useEffect, useMemo, useState } from 'react';
import { LIBRARY, LIBRARY_GROUPS } from '../data/library';
import type { LibraryEntry, LibraryGroup } from '../data/types';

interface Props {
  bib: Record<string, string>;
}

function CopyBib({ text, title }: { text: string; title: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'fail'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('done');
    } catch {
      setState('fail');
    }
    setTimeout(() => setState('idle'), 1800);
  };
  return (
    <button type="button" className="lk" onClick={copy} aria-label={`Copy BibTeX for ${title}`}>
      {state === 'done' ? 'Copied ✓' : state === 'fail' ? 'Copy blocked' : 'BibTeX'}
    </button>
  );
}

function Row({ e, bib }: { e: LibraryEntry; bib: string }) {
  return (
    <li className="li" id={e.slug}>
      <div>
        <b>{e.title}</b>
        {e.start && <span className="tg">Start here</span>}
        <div className="by">{[e.authors, e.year, e.arxiv ? `arXiv ${e.arxiv}` : '', e.venue].filter(Boolean).join(' · ')}</div>
        {e.note && <div className="nt">{e.note}</div>}
      </div>
      <div className="lks">
        <a className="lk" href={e.url}>
          {e.arxiv ? 'Abstract' : e.doi ? 'Publisher' : 'Open'}
        </a>
        {e.pdf && (
          <a className="lk" href={e.pdf}>
            PDF
          </a>
        )}
        <CopyBib text={bib} title={e.title} />
      </div>
    </li>
  );
}

export default function Library({ bib }: Props) {
  const [q, setQ] = useState('');
  const [g, setG] = useState<LibraryGroup | 'all'>('all');
  useEffect(() => {
    // A hash link to a source should show it, whatever the filters.
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'center' });
  }, []);
  const s = q.trim().toLowerCase();
  const groups = useMemo(
    () =>
      (Object.keys(LIBRARY_GROUPS) as LibraryGroup[])
        .filter((k) => g === 'all' || g === k)
        .map((k) => ({
          k,
          rows: LIBRARY.filter((e) => e.group === k && (!s || [e.title, e.authors, e.arxiv, e.note, e.year].join(' ').toLowerCase().includes(s))),
        }))
        .filter((x) => x.rows.length),
    [g, s],
  );
  const n = groups.reduce((a, x) => a + x.rows.length, 0);
  return (
    <div>
      <div className="ltools">
        <label htmlFor="lq" className="sr-only">
          Search the library
        </label>
        <input id="lq" type="search" placeholder="Search title, author or arXiv ID" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
      </div>
      <div className="filters" role="group" aria-label="Filter by topic" style={{ marginTop: 12 }}>
        <button type="button" aria-pressed={g === 'all'} onClick={() => setG('all')}>
          All
        </button>
        {(Object.entries(LIBRARY_GROUPS) as [LibraryGroup, string][]).map(([k, v]) => (
          <button key={k} type="button" aria-pressed={g === k} onClick={() => setG(k)}>
            {v}
          </button>
        ))}
      </div>
      <p className="mute" aria-live="polite" style={{ fontSize: '.9rem' }}>
        {n} of {LIBRARY.length} sources
      </p>
      {groups.map(({ k, rows }) => (
        <section key={k} className="lgroup">
          <h2>
            {LIBRARY_GROUPS[k]} <small>{rows.length}</small>
          </h2>
          <ul>
            {rows.map((e) => (
              <Row key={e.slug} e={e} bib={bib[e.slug]} />
            ))}
          </ul>
        </section>
      ))}
      {n === 0 && <p className="mute">No match. Try a shorter word.</p>}
    </div>
  );
}
