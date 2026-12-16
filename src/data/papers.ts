import type { OwnPaper } from './types';

/**
 * PDFs I wrote. Only these are ever hosted, from public/papers/.
 * Entries whose status is not 'published' or 'draft' are hidden from the public build.
 */
export const OWN_PAPERS: OwnPaper[] = [
  {
    slug: 'sound-by-construction',
    title: 'Sound by Construction: Interval Co-Design Semantics, Typed Holes and Loud Failure for Compiled Agent Harnesses',
    authors: 'Ross Beatty',
    date: '2026-12',
    file: 'sound-by-construction.pdf',
    status: 'published',
    gate: 'Preprint, not peer reviewed.',
    summary: 'A typed intermediate representation in which every component is a monotone feasibility relation, with a sandwich theorem for three-valued verdicts, two negative results about common checker implementations, and an operational semantics in which compiled harnesses terminate, never fail silently and stay within a certified budget.',
  },
  {
    slug: 'poly-for-harnesses',
    title: 'Poly for Harnesses: v0 ruleset',
    authors: 'Ross Beatty',
    date: '2026-11',
    file: 'poly-for-harnesses-v0.pdf',
    status: 'draft',
    gate: 'Draft.',
    summary: 'The agent loop as a polynomial functor, a harness as a wiring diagram of them, and four machine-checkable rules (R1–R4) conjectured to be closed under wiring. Draft.',
  },
  {
    slug: 'ct-lecture-notes',
    title: 'Category theory lecture notes and tutorial sheets',
    authors: 'Ross Beatty',
    date: '',
    status: 'awaiting-file',
    gate: 'Not yet available.',
    summary: 'Lecture notes and tutorial sheets following Seven Sketches in Compositionality.',
  },
  {
    slug: 'metamaths-of-identity',
    title: 'Metamaths of Identity',
    authors: 'Ross Beatty',
    date: '',
    status: 'hold',
    gate: 'Not yet available.',
    summary: 'Final-year project on identity in set theory, category theory and homotopy type theory.',
  },
];

export const isPublic = (p: OwnPaper) => p.status === 'published' || p.status === 'draft';
