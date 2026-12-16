import { NO_SOURCE, type Claim } from './types';

/**
 * My claims. None is peer reviewed. "Claim" means mine and unreviewed;
 * nothing here is called a theorem unless a statement and proof are linked.
 */
export const CLAIMS: Claim[] = [
  {
    slug: 'harness-t-algebra', status: 'claim', nodes: ['talg', 'poly'],
    title: 'A harness is a T-algebra; agents are Kleisli arrows',
    statement: 'Model an agent as a Kleisli arrow X → TY for an uncertainty monad T. Validators, type checks, grounding and human sign-off are then one construction: the harness supplies algebra structure TY → Y. “Where do we validate?” becomes “where do we supply algebra structure?”.',
    sources: [{ text: 'Mac Lane, Categories for the Working Mathematician, ch. VI (monads and algebras)' }],
    objections: [
      'For the exception monad TY = E + Y, an algebra α: E + Y → Y must satisfy α ∘ inr = id, and associativity then holds automatically. So α restricted to E is an arbitrary map E → Y: it assigns a default value to every error. That swallows failure, which conflicts with “silent to loud”.',
      'My own paper does not use algebras: it keeps compiled harnesses in the Kleisli category of T X = D(C × (X + E)) and proves they never fail silently (Sound by Construction, Thm 7.6). That suggests the algebra is the wrong construction, or that a harness is only a partial algebra.',
    ],
    openQuestion: 'What is the right formulation? Candidates: a partial algebra defined off the error summand; a handler in the sense of algebraic effects; or no collapse at all. I would welcome a better one.',
  },
  {
    slug: 'silent-to-loud', status: 'claim', nodes: ['stl'],
    title: 'Silent-to-loud (conjecture)',
    statement: 'Sound validation does not reduce the error rate of the component it checks; it turns silent errors into visible failures at the same rate. Corollary: the retry budget, not the validator, sets the end-to-end success rate.',
    sources: NO_SOURCE,
    objections: [
      'As stated this is not a theorem: I have no exact statement and no proof. The related result I can prove is narrower: under stated assumptions, a compiled harness is loud, so every run ends in a contract-satisfying output or a named escalation (Sound by Construction, Thm 7.6). That says nothing about rates.',
      '“At the same rate” needs a probabilistic model of the component and the validator; with an imperfect validator, some errors stay silent and some correct outputs fail.',
    ],
    openQuestion: 'Is there a precise version that is more than a relabelling?',
  },
  {
    slug: 'substrate-typing', status: 'claim', nodes: [],
    title: 'Substrate typing',
    statement: 'Deterministic code is a morphism in a resource category Res; agents and humans are Kleisli arrows for an uncertainty monad, differing in soundness and coverage. Humans add escalation.',
    sources: NO_SOURCE,
    objections: ['“Soundness” and “coverage” are not yet defined as invariants of a Kleisli arrow, so the distinction is informal.'],
  },
  {
    slug: 'hart-moore-residual', status: 'claim', nodes: [],
    title: 'Agents fill the Hart–Moore residual',
    statement: 'Contractual incompleteness and automatability are the same boundary: tasks that cannot be fully specified in a contract are the ones that cannot be compiled to code, and agents sit in that residual.',
    sources: NO_SOURCE,
    objections: ['This is an economic analogy. I have no categorical statement that would make it testable.'],
  },
  {
    slug: 'frobenius-bound', status: 'claim', nodes: [],
    title: 'Frobenius automatability bound',
    statement: 'Software only carries copyable wires (those with a commutative comonoid, or special Frobenius, structure). Any non-copyable resource in a process forces a part of it that is not software.',
    sources: [{ lib: '1806.08304' }],
    objections: ['It needs a precise notion of “software part” before it can be proved or refuted.'],
  },
  {
    slug: 'reorganisation-natural-transformation', status: 'claim', nodes: [],
    title: 'Reorganisation = monoidal natural transformation',
    statement: 'A reorganisation of a process is a monoidal natural transformation between functors out of a presented symmetric monoidal category, so behaviour preservation can be checked on generators alone.',
    sources: [{ lib: '1803.05316', loc: 'ch. 3–4' }],
    objections: ['The generators part is standard: naturality is closed under composition and ⊗, so checking it on generating morphisms suffices. The substantive claim, unproved, is that every behaviour-preserving reorganisation has this form.'],
  },
  {
    slug: 'poly-ruleset', status: 'claim', nodes: ['poly'],
    title: 'Poly for harnesses: rules R1–R4 are closed under wiring',
    statement: 'Write the agent loop as A = Text·y^Msg + Σₜ Argsₜ·y^Resₜ: show a reply and wait for a message, or show a tool call and wait for its result. A harness is a wiring diagram of such polynomials. Rules R1–R4 (every output handled; results return to the caller; loops bounded; permissions only restrict) are machine-checkable, and I conjecture they are closed under wiring. This would prove a harness well-formed, not correct.',
    sources: [{ paper: 'poly-for-harnesses' }, { lib: '2312.00990' }],
    objections: ['Goalhood is not captured by coalgebras; open games or selection functions may be needed (Capucci et al.).'],
  },
  {
    slug: 'harness-mcdp', status: 'claim', nodes: ['hm', 'mcdp'],
    title: 'Harness as an MCDP (worked example)',
    statement: 'Subtasks → ⟨€, latency⟩, with context size as the feedback loop. In the example, the best model and strategy pair shifts as tasks get longer. The numbers are illustrative.',
    sources: [{ lib: '1512.08055' }, { lib: 'codesign-mcdp' }],
    objections: ['Monotonicity fails for LLMs (lost-in-the-middle; more agents can be worse), so only regions where more resource really gives more output can be modelled.'],
    openQuestion: 'Where exactly does monotonicity break?',
  },
  {
    slug: 'rsi-kan-extension', status: 'claim', nodes: ['rsi', 'arch'],
    title: 'Recursive self-improvement = movement along the base (Σ_F)',
    statement: 'In ArchAgents, learning moves an agent within its architecture’s fibre, while recursive self-improvement changes the architecture. One step is the left Kan extension Σ_F along an architecture morphism F, left adjoint to reindexing F*. Iterating capability c ↦ base + k·c plateaus at base/(1−k) if k < 1 and runs away if k ≥ 1; Löb’s theorem bites when an agent certifies its successor.',
    sources: [{ lib: '2603.28906', loc: '§§3–5' }],
    objections: [
      'Agents in ArchAgents are monoidal functors (§3). A left Kan extension of a strong monoidal functor need not be strong monoidal, so Σ_F of an agent may not be an agent at all.',
      'Σ_F is the freest extension, not the best; “improvement” needs an order on capability that the framework does not define.',
    ],
    openQuestion: 'What order on capability makes Σ_F an improvement, and when does Σ_F stay inside the agents?',
  },
  {
    slug: 'censi-ss-dictionary', status: 'claim', nodes: ['dic', 'c15', 'ss4'],
    title: 'A Censi ↔ Seven Sketches dictionary',
    statement: 'Feasibility relation = Bool-profunctor, series = composition, parallel = ⊗, loop ↔ trace. The traced part is established (Censi 2016, §II: loop and trace are interdefinable, not identical). The full dictionary, and the claim that Censi’s Theorem 1 restricts Feas’s compact closed structure, are mine.',
    sources: [{ lib: '1609.03103', loc: '§II' }, { lib: '1803.05316', loc: 'ch. 4' }, { lib: '1512.08055', loc: 'Thm 1' }],
    objections: ['Censi works with Scott-continuous maps between dcpos; Feas works with all monotone relations between preorders. The dictionary may break exactly where compact closure needs duals.'],
  },
];
