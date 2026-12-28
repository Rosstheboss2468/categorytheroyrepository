/** Every claim, direction and agent reading carries exactly one of these. */
export type Status = 'established' | 'claim' | 'open' | 'analogy';

export const STATUS_LABEL: Record<Status, string> = {
  established: 'Established',
  claim: 'Claim',
  open: 'Open',
  analogy: 'Analogy',
};

export const STATUS_MEANING: Record<Status, string> = {
  established: 'In the literature, with a citation.',
  claim: 'Mine, unreviewed.',
  open: 'A question I cannot answer.',
  analogy: 'Suggestive, with no theorem behind it.',
};

/** Reading priority (was Must / Should / Bonus). */
export type Tier = 'core' | 'useful' | 'further';
export const TIER_LABEL: Record<Tier, string> = { core: 'Core', useful: 'Useful', further: 'Further' };

export type BranchKey = 'ss' | 'cd' | 'rs' | 'hn' | 'po' | 'lp' | 'yo';

export interface Branch {
  key: BranchKey;
  name: string;
  /** CSS custom property holding the branch colour. */
  colorVar: string;
}

/**
 * A pointer to evidence. `lib` points at a library entry slug;
 * `paper` at one of my own papers; `text` is a free citation
 * (for sources outside the library, such as a textbook theorem).
 */
export type SourceRef =
  | { lib: string; loc?: string }
  | { paper: string; loc?: string }
  | { text: string };

/** Literal used where a claim has no supporting source. */
export const NO_SOURCE = 'no source, my claim' as const;

export interface MapNode {
  id: string;
  branch: BranchKey;
  /** Short label drawn on the map. */
  label: string;
  title: string;
  /** External link; absent for claim nodes, which link to their claim page. */
  url?: string;
  /** "Why it matters here". */
  why: string;
  /** "Open question", if any. */
  openQuestion?: string;
  /** In the "Start here" set. */
  start?: boolean;
  /** Library entry this node points to. */
  lib?: string;
  /** Claim this node points to (branch "yo"). */
  claim?: string;
}

export interface CrossLink {
  from: string;
  to: string;
  label: string;
}

export interface Direction {
  letter: string;
  slug: string;
  title: string;
  branch: BranchKey;
  status: Status;
  summary: string;
  openQuestion: string;
  /** Map node ids or library slugs the direction leans on. */
  nodes: string[];
  sources: SourceRef[];
  objections: string[];
}

export interface Claim {
  slug: string;
  title: string;
  statement: string;
  status: Status;
  sources: SourceRef[] | typeof NO_SOURCE;
  objections: string[];
  openQuestion?: string;
  /** Map node ids this claim is drawn from. */
  nodes: string[];
}

export interface GlossaryTerm {
  slug: string;
  term: string;
  level: string;
  definition: string;
  /** Shown as "In agent design". */
  agentReading: string;
  agentStatus: Status;
  where: string;
  tier: Tier;
}

export interface Lesson {
  /** Glossary slug. */
  slug: string;
  intuition: string;
  question: string;
  answer: string;
}

export type LibraryGroup = 'start' | 'cd' | 'rs' | 'pr' | 'hn' | 'po' | 'lp' | 'db' | 'bk' | 'pu' | 'tl';

export interface LibraryEntry {
  slug: string;
  group: LibraryGroup;
  /** In the "Start here" set (shown first, filterable). */
  start?: boolean;
  title: string;
  authors: string;
  year?: string;
  arxiv?: string;
  /** Primary link: arXiv abstract, publisher DOI or the author's page. */
  url: string;
  /** Secondary link, e.g. the arXiv PDF. */
  pdf?: string;
  doi?: string;
  venue?: string;
  note: string;
  kind: 'article' | 'book' | 'thesis' | 'software' | 'video' | 'web';
}

export type OwnPaperStatus = 'published' | 'draft' | 'awaiting-file' | 'awaiting-approval' | 'hold';

export interface OwnPaper {
  slug: string;
  title: string;
  authors: string;
  date: string;
  /** Path under public/papers/, once the file is approved. */
  file?: string;
  status: OwnPaperStatus;
  /** What must happen before the file goes live. */
  gate: string;
  summary: string;
}
