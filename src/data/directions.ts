import type { Direction } from './types';

/** The lead open question, shown on the home page. */
export const LEAD_QUESTION = {
  slug: 'traced-not-compact-closed',
  title: 'Are Scott-continuous design problems traced but not compact closed?',
  status: 'open' as const,
  body:
    'Censi’s design problems are monotone, Scott-continuous maps between posets with directed joins, and they form a symmetric traced monoidal category (Censi 2016, §II). Feas, the category of Bool-profunctors in Seven Sketches, is compact closed (§4.5.2). The usual dual of an object is its opposite order, but the opposite of a dcpo need not be a dcpo, so the compact closed structure need not restrict to Censi’s setting. I conjecture that it does not, so that co-design is traced but not compact closed. This is unproved.',
};

export const DIRECTIONS: Direction[] = [
  {
    letter: 'A', slug: 'harness-as-co-design', branch: 'cd', status: 'claim',
    title: 'Harness as a co-design problem',
    summary: 'Model the agent stack as an MCDP: functionality = subtasks solved, resources = ⟨€, latency, tokens⟩, context size as the feedback loop. Size stacks before you build them.',
    openQuestion: 'Is this a fair use of Censi, or does it force monotonicity where it fails?',
    nodes: ['c15', 'mcdp', 'hm'],
    sources: [{ lib: '1512.08055' }, { lib: 'codesign-mcdp' }, { paper: 'sound-by-construction', loc: '§§3–5' }],
    objections: [
      'LLM components are not monotone: more context can make answers worse, and more agents can do worse. Modelling each option as a separate implementation is a workaround, not a fix.',
      'The theory gives composition, not measurements; the numbers come from an evaluation harness.',
    ],
  },
  {
    letter: 'B', slug: 'loops-and-traces', branch: 'lp', status: 'open',
    title: 'Loops, traces and what co-design lacks',
    summary: 'Settled: co-design’s loop operator defines a trace. Series, parallel and loop make design problems a symmetric traced monoidal category, and loop and trace are interdefinable but not identical (Censi 2016, §II; also Zardini, Censi & Frazzoli 2020; Huang & Zardini 2026, Remark 1). Open: Feas is compact closed, but Censi’s Scott-continuous design problems may be traced without being compact closed. Scott continuity matters: h(u) = (1+u)/2 for u < 1 and h(u) = 2 for u ≥ 1 is monotone but not Scott continuous; Kleene iteration from 0 tends to 1, but the least fixed point is 2. LLM retry loops need not converge at all.',
    openQuestion: 'Are Scott-continuous design problems traced but not compact closed?',
    nodes: ['jsv', 'ss4', 'c15', 'c16', 'law'],
    sources: [
      { lib: '1609.03103', loc: '§II' },
      { lib: '2011.10758', loc: 'footnote 1' },
      { lib: '2603.14047', loc: 'Remarks 1–2' },
      { lib: 'jsv-1996' },
      { lib: '1803.05316', loc: '§4.5.2' },
      { lib: '1512.08055', loc: 'Def. 8, Thm 2' },
    ],
    objections: [
      'Huang & Zardini (Remark 2) note that with ordinary set products the lifted interval structure is traced symmetric monoidal only up to canonical 2-isomorphism, a bicategory. Any answer has to say which version of the category it means.',
    ],
  },
  {
    letter: 'C', slug: 'uncertainty-for-stochastic-components', branch: 'cd', status: 'open',
    title: 'Uncertainty for stochastic components',
    summary: 'LLM nodes are neither monotone nor deterministic. Compare Censi’s interval bounds L ≤ h ≤ U with Huang & Zardini’s distributions over design problems, which add adaptive decisions through Markov-kernel re-parameterisations. Treat non-monotone options as separate implementations.',
    openQuestion: 'Which uncertainty model is the right one for LLM components?',
    nodes: ['c16', 'hz'],
    sources: [{ lib: '1609.03103' }, { lib: '2603.14047' }],
    objections: [],
  },
  {
    letter: 'D', slug: 'harness-equivalence', branch: 'po', status: 'open',
    title: 'When are two harnesses the same?',
    summary: 'Polynomial interfaces, coalgebra implementations, bisimilarity as the refactoring test. Are “compilers” between frameworks functors, lax maps or 2-cells? Could coarse and fine equivalences differ, as homotopy and simple homotopy do? The comparison with topology is an analogy.',
    openQuestion: 'Is there an invariant that separates harnesses that look equivalent?',
    nodes: ['poly', 'banu', 'wd'],
    sources: [{ lib: '2312.00990' }, { lib: '2605.12239' }, { lib: '1305.0297' }],
    objections: [
      'Bisimulation is checked in practice over finite input sequences only; Banu’s Operon library states this limit itself (Biological Motifs, §10.16).',
    ],
  },
  {
    letter: 'E', slug: 'test-a-claim', branch: 'yo', status: 'claim',
    title: 'Test one claim',
    summary: 'Two candidates: “harness = T-algebra” and “silent-to-loud”. The test for each: does the structure compute a number, a diagram or a decision that the informal version does not? If not, it is a metaphor.',
    openQuestion: 'Theorem, or a relabelling?',
    nodes: ['talg', 'stl'],
    sources: [{ paper: 'sound-by-construction', loc: 'Thm 7.6' }],
    objections: [
      'For the exception monad, a T-algebra gives every error a default value, which swallows failure. See the claim page.',
    ],
  },
  {
    letter: 'F', slug: 'gluing-guarantees', branch: 'ss', status: 'open',
    title: 'Gluing behavioural guarantees',
    summary: 'Local guarantees (per agent, per tool) need to glue into a global one. Sheaves and temporal type theory are the tools. It is the long shot, but it is where a guarantee such as “never hallucinates” would have to live.',
    openQuestion: 'Real direction or dead end?',
    nodes: ['ss7', 'ttt'],
    sources: [{ lib: '1803.05316', loc: 'ch. 7' }, { lib: '1710.10258' }],
    objections: [
      'Banu (§7.2) and ArchAgents both stop at structural certificates; behavioural ones are listed as future work.',
    ],
  },
  {
    letter: 'G', slug: 'self-improvement', branch: 'hn', status: 'claim',
    title: 'Self-improvement as movement along the base',
    summary: 'In ArchAgents, learning moves an agent within its architecture’s fibre; recursive self-improvement changes the architecture. Push agents forward with Σ_F, read the climb as a Kleene ascent (plateau or runaway), and watch for Löb when an agent certifies its successor.',
    openQuestion: 'What order on capability makes Σ_F an improvement?',
    nodes: ['arch', 'rsi', 'c15', 'law'],
    sources: [{ lib: '2603.28906', loc: '§§3–5' }],
    objections: [
      'Agents in ArchAgents are monoidal functors, and a left Kan extension of a strong monoidal functor need not be strong monoidal, so Σ_F of an agent may not be an agent.',
    ],
  },
];
