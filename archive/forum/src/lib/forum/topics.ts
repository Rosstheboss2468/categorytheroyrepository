import { LEAD_QUESTION, DIRECTIONS } from '../../data/directions';
import { CLAIMS } from '../../data/claims';
import { GLOSSARY } from '../../data/glossary';

export interface Topic {
  key: string;
  title: string;
  /** Where the topic lives on the site. */
  href?: string;
  group: 'general' | 'paper' | 'research' | 'term';
}

const list: Topic[] = [
  { key: 'general', title: 'General discussion', group: 'general' },
  { key: 'paper-sound-by-construction', title: 'Review: Sound by Construction', href: '/review', group: 'paper' },
  { key: `research-${LEAD_QUESTION.slug}`, title: LEAD_QUESTION.title, href: `/research/${LEAD_QUESTION.slug}`, group: 'research' },
  ...DIRECTIONS.map((d) => ({ key: `research-${d.slug}`, title: d.title, href: `/research/${d.slug}`, group: 'research' as const })),
  ...CLAIMS.map((c) => ({ key: `research-${c.slug}`, title: c.title, href: `/research/${c.slug}`, group: 'research' as const })),
  ...GLOSSARY.map((t) => ({ key: `term-${t.slug}`, title: t.term, href: `/learn/${t.slug}`, group: 'term' as const })),
];

export const TOPICS: ReadonlyMap<string, Topic> = new Map(list.map((t) => [t.key, t]));
export const TOPIC_LIST: readonly Topic[] = list;
