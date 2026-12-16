import type { Branch, BranchKey, CrossLink, MapNode } from './types';

export const BRANCHES: Record<BranchKey, Branch> = {
  ss: { key: 'ss', name: 'Seven Sketches', colorVar: '--c-ss' },
  cd: { key: 'cd', name: 'Co-design', colorVar: '--c-cd' },
  rs: { key: 'rs', name: 'Resource theory', colorVar: '--c-rs' },
  hn: { key: 'hn', name: 'Agent harnesses', colorVar: '--c-hn' },
  po: { key: 'po', name: 'Poly & operads', colorVar: '--c-po' },
  lp: { key: 'lp', name: 'Loops & consistency', colorVar: '--c-lp' },
  yo: { key: 'yo', name: 'Claims', colorVar: '--c-yo' },
};

const SS = 'https://arxiv.org/abs/1803.05316';

export const NODES: MapNode[] = [
  // Seven Sketches
  {
    id: 'ss2', branch: 'ss', label: 'Ch 2 Resources', lib: '1803.05316', url: SS, start: true,
    title: 'Seven Sketches ch. 2: resource theories, monoidal preorders, enrichment',
    why: 'Gives the clean definition of a resource theory as a monoidal preorder, and Cost-enrichment (Lawvere metric spaces). This is where token and € budgets live.',
    openQuestion: 'Is a monoidal preorder enough for agent budgets, or is a full symmetric monoidal category needed?',
  },
  {
    id: 'ss3', branch: 'ss', label: 'Ch 3 Databases', lib: '1803.05316', url: SS,
    title: 'Seven Sketches ch. 3: databases, functors, Δ/Σ/Π data migration',
    why: 'The agent memory and knowledge layer. A schema is a category, an instance is a functor to Set, and migration uses adjoints. This is the theory behind a migration checker.',
    openQuestion: 'Can agent memory updates be typed as Σ/Δ migrations?',
  },
  {
    id: 'ss4', branch: 'ss', label: 'Ch 4 Co-design', lib: '1803.05316', url: SS, start: true,
    title: 'Seven Sketches ch. 4: collaborative design, enriched profunctors, compact closed',
    why: 'Censi in categorical form. Feasibility relations are Bool-profunctors, and Feas is compact closed (§4.5.2). It is the bridge between Seven Sketches and Censi.',
    openQuestion: 'How much of Censi’s closure theorem is “Feas is compact closed”, and what does the Scott-continuity assumption add?',
  },
  {
    id: 'ss6', branch: 'ss', label: 'Ch 6 Operads', lib: '1803.05316', url: SS,
    title: 'Seven Sketches ch. 6: circuits, hypergraph categories, operads',
    why: 'Wiring diagrams as the grammar of composition. The skill operad in the harness literature sits here.',
    openQuestion: 'Operad or hypergraph category for harness wiring?',
  },
  {
    id: 'ss7', branch: 'ss', label: 'Ch 7 Sheaves', lib: '1803.05316', url: SS,
    title: 'Seven Sketches ch. 7: sheaves, toposes, behaviour types',
    why: 'Local-to-global consistency. A glue checker asks whether local guarantees agree on overlaps.',
    openQuestion: 'Is the obstruction to gluing guarantees cohomological?',
  },
  // Co-design
  {
    id: 'c15', branch: 'cd', label: 'Censi 2015', lib: '1512.08055', url: 'https://arxiv.org/abs/1512.08055', start: true,
    title: 'Censi, A Mathematical Theory of Co-Design',
    why: 'The central paper here. A design problem is a monotone, Scott-continuous map from functionality to antichains of resources. Monotone DPs are closed under series, parallel and loop (Theorem 1), and loops are solved by Kleene ascent (Theorem 2).',
    openQuestion: 'Are Scott-continuous design problems traced but not compact closed?',
  },
  {
    id: 'c16', branch: 'cd', label: 'Uncertainty 2016', lib: '1609.03103', url: 'https://arxiv.org/abs/1609.03103', start: true,
    title: 'Censi, Uncertainty in Monotone Co-Design Problems',
    why: 'Sandwiches an uncertain DP between an optimistic and a pessimistic bound, L ≤ h ≤ U. It also states (§II) that series, parallel and loop make DPs a symmetric traced monoidal category, with loop and trace interdefinable. The first tool for stochastic LLM components.',
    openQuestion: 'Interval bounds or distributions for LLM nodes?',
  },
  {
    id: 'hz', branch: 'cd', label: 'Huang–Zardini', lib: '2603.14047', url: 'https://arxiv.org/abs/2603.14047', start: true,
    title: 'Huang & Zardini, Distributional Uncertainty and Adaptive Decision-Making in System Co-design (2026)',
    why: 'Models uncertain design outcomes as distributions over design problems, and supports adaptive, multi-stage decisions through Markov-kernel re-parameterisations. Using quasi-measurable and quasi-universal spaces, the standard co-design compositions stay compositional. The closest existing model to stochastic agents.',
    openQuestion: 'Does the adaptive part carry categorical structure of its own, or is it optimisation on top of the composition?',
  },
  {
    id: 'zcf', branch: 'cd', label: 'Zardini AV', lib: '2011.10758', url: 'https://arxiv.org/abs/2011.10758',
    title: 'Zardini, Censi & Frazzoli, Co-Design of Autonomous Systems',
    why: 'The worked case study, from hardware choice down to control. A template for co-designing an agent stack.',
  },
  {
    id: 'lin', branch: 'cd', label: 'Linear DPs', lib: '2603.29083', url: 'https://arxiv.org/abs/2603.29083',
    title: 'Cai, Huang, Alharbi & Zardini, Scalable Co-Design via Linear Design Problems (2026)',
    why: 'Scales the solver. Matters once a harness has many components.',
  },
  {
    id: 'mcdp', branch: 'cd', label: 'codesign-mcdp', lib: 'codesign-mcdp', url: 'https://github.com/cbriat/codesign-mcdp',
    title: 'Briat, codesign-mcdp (Python library and reference manual)',
    why: 'A solver that runs. The harness-as-MCDP worked example sits on top of it.',
  },
  {
    id: 'act', branch: 'cd', label: 'ACT4ED', lib: 'act4ed', url: 'https://zardini.mit.edu/act4ed',
    title: 'Zardini, Applied Category Theory for Engineering Design (MIT)',
    why: 'A textbook route into co-design.',
  },
  // Resource theory
  {
    id: 'cfs', branch: 'rs', label: 'Coecke–Fritz–Spekkens', lib: '1409.5531', url: 'https://arxiv.org/abs/1409.5531',
    title: 'Coecke, Fritz & Spekkens, A Mathematical Theory of Resources',
    why: 'Where “resource theory” properly comes from: resources are objects in a symmetric monoidal category and conversions are morphisms.',
    openQuestion: 'Is co-design a resource theory in their sense?',
  },
  {
    id: 'fr', branch: 'rs', label: 'Fritz OCM', lib: '1504.03661', url: 'https://arxiv.org/abs/1504.03661',
    title: 'Fritz, Resource Convertibility and Ordered Commutative Monoids',
    why: 'Collapses a resource theory to its convertibility preorder, an ordered commutative monoid. This gives rates and catalysis.',
  },
  // Agent harnesses
  {
    id: 'banu', branch: 'hn', label: 'Banu harness', lib: '2605.12239', url: 'https://arxiv.org/abs/2605.12239',
    title: 'Banu, Harness Engineering as Categorical Architecture',
    why: 'The most direct category-theoretic paper on harnesses: an operad of skills, coalgebraic memory and “compiler functors”. The paper lists its own limits in §7.2: a static framework, one reference implementation, certificates for structural rather than behavioural properties, an escalation experiment on two models and one task, and no resolved SWE-bench-lite instances at 8B.',
    openQuestion: 'Are its compilers functors, or lax maps?',
  },
  {
    id: 'bmot', branch: 'hn', label: 'Banu motifs', lib: '2607.04240', url: 'https://arxiv.org/abs/2607.04240',
    title: 'Banu, Biological Motifs for Agentic Control',
    why: 'Biology-named control patterns, implemented in the Operon library. Background. Limits as stated in §10.16 include a bisimulation check over finite input sequences only.',
  },
  {
    id: 'arch', branch: 'hn', label: 'ArchAgents (AGI)', lib: '2603.28906', url: 'https://arxiv.org/abs/2603.28906', start: true,
    title: 'De los Riscos, Corbacho & Arbib, Towards a Category-theoretic Comparative Framework for AGI',
    why: 'An architecture is (syntax, knowledge, constraints) as hypergraph categories with a constraint fibration; agents are monoidal functors into a system category (§3); all agents form a Grothendieck fibration over the architectures (§4); certificates come from institutions (§5.3). Case studies: RL, causal RL, SBL, AIXI. The authors call it a working paper and list open directions in §8, including comparing architectures by expressivity (§8.4).',
    openQuestion: 'Is recursive self-improvement movement along its base?',
  },
  {
    id: 'zhou', branch: 'hn', label: 'Externalization', lib: '2604.08224', url: 'https://arxiv.org/abs/2604.08224',
    title: 'Zhou et al., Externalization in LLM Agents (review)',
    why: 'A wide review: memory, skills and protocols moved out of the model and into the harness. Gives the non-categorical vocabulary.',
  },
  {
    id: 'nlah', branch: 'hn', label: 'NL harnesses', lib: '2603.25723', url: 'https://arxiv.org/abs/2603.25723',
    title: 'Pan, Zou, Guo, Ni & Zheng, Natural-Language Agent Harnesses',
    why: 'Argues that agent performance is strongly shaped by the harness around the model, and that harness logic buried in controller code is hard to inspect, compare and transfer.',
  },
  // Poly & operads
  {
    id: 'poly', branch: 'po', label: 'Poly book', lib: '2312.00990', url: 'https://arxiv.org/abs/2312.00990',
    title: 'Niu & Spivak, Polynomial Functors: A Mathematical Theory of Interaction',
    why: 'The agent loop as a polynomial A = Text·y^Msg + Σ Args·y^Res. A harness is a wiring diagram of these, and the R1–R4 ruleset sits here.',
    openQuestion: 'Is bisimilarity the right refactoring test for harnesses?',
  },
  {
    id: 'cyb', branch: 'po', label: 'Cybernetics', lib: '2105.06332', url: 'https://arxiv.org/abs/2105.06332',
    title: 'Capucci, Gavranović, Hedges & Rischel, Towards Foundations of Categorical Cybernetics',
    why: 'Optics, lenses and open games. This is where goals live, which coalgebras miss. 14 pages.',
    openQuestion: 'How do you add goalhood to a coalgebraic agent?',
  },
  {
    id: 'wd', branch: 'po', label: 'WD operad', lib: '1305.0297', url: 'https://arxiv.org/abs/1305.0297',
    title: 'Spivak, The Operad of Wiring Diagrams',
    why: 'The formal operad behind Seven Sketches ch. 6 and behind skill composition in harnesses.',
  },
  {
    id: 'twd', branch: 'po', label: 'Temporal WD', lib: '1307.6894', url: 'https://arxiv.org/abs/1307.6894',
    title: 'Rupel & Spivak, The Operad of Temporal Wiring Diagrams',
    why: 'Wiring diagrams with time. The closest thing to Poly in this list.',
  },
  {
    id: 'hyp', branch: 'po', label: 'Hypergraph', lib: '1806.08304', url: 'https://arxiv.org/abs/1806.08304',
    title: 'Fong & Spivak, Hypergraph Categories',
    why: 'An alternative to operads when wires can split and merge.',
  },
  // Loops & consistency
  {
    id: 'jsv', branch: 'lp', label: 'Traced monoidal', lib: 'jsv-1996', url: 'https://doi.org/10.1017/S0305004100074338', start: true,
    title: 'Joyal, Street & Verity, Traced Monoidal Categories (1996)',
    why: 'The formal theory of feedback. Co-design’s loop operator is known to define a trace (Censi 2016, §II), so the live question is which extra structure co-design has or lacks.',
    openQuestion: 'Do the trace axioms assume fixed points that non-converging LLM loops lack?',
  },
  {
    id: 'ttt', branch: 'lp', label: 'Temporal TT', lib: '1710.10258', url: 'https://arxiv.org/abs/1710.10258',
    title: 'Schultz & Spivak, Temporal Type Theory',
    why: 'Behaviour contracts over time, built on sheaves. A route to behavioural guarantees rather than only structural ones.',
  },
  {
    id: 'law', branch: 'lp', label: 'Lawvere FPT', lib: 'math-0305282', url: 'https://arxiv.org/abs/math/0305282',
    title: 'Lawvere’s fixed point theorem (via Yanofsky’s survey)',
    why: 'Diagonal arguments (Cantor, Gödel) in one theorem. It links self-reference and agent loops.',
  },
  // Claims
  {
    id: 'talg', branch: 'yo', label: 'Harness = T-algebra', claim: 'harness-t-algebra',
    title: 'Claim: a harness is a T-algebra; agents are Kleisli arrows',
    why: 'Validators, type checks and human sign-off as one construction. Has a known objection for the exception monad.',
    openQuestion: 'A genuine algebra for a monad, or an analogy?',
  },
  {
    id: 'stl', branch: 'yo', label: 'Silent → loud', claim: 'silent-to-loud',
    title: 'Claim: sound validation turns silent error into loud failure',
    why: 'Validation does not lower the error rate; it makes errors visible. A conjecture with a corollary on retry budgets. It needs a proof or a counterexample.',
    openQuestion: 'Theorem or relabelling?',
  },
  {
    id: 'hm', branch: 'yo', label: 'Harness MCDP', claim: 'harness-mcdp',
    title: 'Harness as an MCDP (worked example)',
    why: 'Subtasks → ⟨€, latency⟩, with context size as the feedback loop. The best model changes as tasks get longer (illustrative numbers).',
    openQuestion: 'Where does monotonicity break?',
  },
  {
    id: 'rsi', branch: 'yo', label: 'RSI = Σ_F', claim: 'rsi-kan-extension',
    title: 'Claim: recursive self-improvement = movement along the base of ArchAgents',
    why: 'Learning moves within a fibre; self-improvement changes the architecture, via the left Kan extension Σ_F. Caveat: a left Kan extension of a strong monoidal functor need not be strong monoidal, so Σ_F may leave the class of agents.',
    openQuestion: 'What order on capability makes Σ_F an improvement?',
  },
  {
    id: 'dic', branch: 'yo', label: 'Censi ↔ SS dictionary', claim: 'censi-ss-dictionary',
    title: 'Censi ↔ Seven Sketches dictionary',
    why: 'Feasibility = Bool-profunctor, series = composition, par = ⊗, loop ↔ trace. The traced structure is in the literature; the full dictionary is mine.',
    openQuestion: 'Is the dictionary right?',
  },
];

export const CROSS_LINKS: CrossLink[] = [
  { from: 'rsi', to: 'arch', label: 'fibration' },
  { from: 'rsi', to: 'c15', label: 'Kleene ascent' },
  { from: 'rsi', to: 'law', label: 'Löb' },
  { from: 'c15', to: 'ss4', label: 'same maths' },
  { from: 'c15', to: 'jsv', label: 'loop ↔ trace' },
  { from: 'cfs', to: 'ss2', label: 'resource theory' },
  { from: 'banu', to: 'wd', label: 'skill operad' },
  { from: 'hm', to: 'mcdp', label: 'runs on' },
  { from: 'talg', to: 'poly', label: 'agent loop' },
  { from: 'ttt', to: 'ss7', label: 'sheaves' },
  { from: 'c16', to: 'hz', label: 'uncertainty' },
  { from: 'dic', to: 'c15', label: '' },
  { from: 'law', to: 'jsv', label: 'fixed points' },
];
