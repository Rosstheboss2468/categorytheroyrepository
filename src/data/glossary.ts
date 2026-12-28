import type { GlossaryTerm, Status, Tier } from './types';

export const LEVELS = [
  'Level 0 · Order (ch. 1–2)',
  'Level 1 · Categories',
  'Level 2 · Monoidal & enriched (ch. 2, 4)',
  'Level 3 · Co-design (ch. 4 + Censi)',
  'Level 4 · Fixed points & feedback',
  'Level 5 · Uncertainty',
  'Level 6 · Composition & interaction (ch. 6, Poly)',
  'Level 7 · Consistency and homotopy',
  'Level 8 · AGI architectures & self-improvement',
  'Level 9 · Probability & Markov categories',
] as const;

type Row = [term: string, definition: string, agentReading: string, agentStatus: Status, where: string, tier: Tier];

export const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/Δ \/ Σ \/ Π/, 'delta-sigma-pi')
    .replace(/Σ_F/, 'sigma-f')
    .replace(/F\*/, 'f-star')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const RAW: [level: number, rows: Row[]][] = [
  [0, [
    ['Preorder / poset', 'A set with a reflexive, transitive ≤ (a poset is also antisymmetric).', '“Cheaper than”, “does at least as much as”.', 'analogy', 'SS ch. 1', 'core'],
    ['Monotone map', 'f with x ≤ y ⇒ f(x) ≤ f(y).', 'More resources never give less functionality. This is the assumption LLMs break.', 'analogy', 'SS ch. 1, Censi', 'core'],
    ['Meet / join', 'Greatest lower bound ∧ / least upper bound ∨.', 'Combining requirements / combining options.', 'analogy', 'SS ch. 1', 'useful'],
    ['Galois connection', 'Monotone f ⊣ g with f(x) ≤ y ⟺ x ≤ g(y): an adjunction between preorders.', 'Best cost for a goal ⟷ best goal for a cost.', 'analogy', 'SS ch. 1', 'useful'],
    ['Generative effect', 'f(a ∨ b) ≠ f(a) ∨ f(b): the whole does more than its parts.', 'A permissions checker: composing agents creates new reach.', 'claim', 'SS ch. 1', 'further'],
  ]],
  [1, [
    ['Category', 'Objects, morphisms, associative composition, identities.', 'Objects = data types; agents, code and humans = morphisms.', 'claim', 'SS ch. 3', 'core'],
    ['Functor', 'A structure-preserving map between categories.', 'Compiling a harness from one framework to another (Banu 2026).', 'analogy', 'SS ch. 3', 'core'],
    ['Natural transformation', 'A family of morphisms F(c) → G(c) commuting with every arrow.', 'A reorganisation that preserves behaviour.', 'claim', 'SS ch. 3', 'core'],
    ['Adjunction', 'F ⊣ G with Hom(Fc, d) ≅ Hom(c, Gd).', 'Σ ⊣ Δ ⊣ Π: pushing and pulling memory between schemas.', 'analogy', 'SS ch. 3', 'useful'],
    ['Δ / Σ / Π migration', 'Pullback of instances along a schema functor, and its left and right adjoints.', 'A migration checker; typed memory updates.', 'analogy', 'SS ch. 3', 'further'],
  ]],
  [2, [
    ['Monoidal preorder', 'A preorder with ⊗ and unit I, monotone in both arguments.', 'A resource theory in its simplest form: €, tokens and time add up.', 'analogy', 'SS ch. 2', 'core'],
    ['Symmetric monoidal category (SMC)', 'A category with ⊗, a unit, and a coherent swap.', 'Parallel composition of agents and tools.', 'analogy', 'SS ch. 4', 'core'],
    ['Enriched category (V-category)', 'Hom-sets replaced by objects of a base V. Seven Sketches (Def. 2.46) treats the special case where V is a symmetric monoidal preorder; in general V is a monoidal category (Kelly).', 'Bool = can I get there? Cost = how much does it cost?', 'analogy', 'SS Def. 2.46; Kelly 1982', 'core'],
    ['Lawvere metric space', 'A Cost-enriched category: distances in [0, ∞] with the triangle inequality.', 'Cheapest path through a workflow.', 'analogy', 'SS ch. 2; Lawvere 1973', 'useful'],
    ['Resource theory', 'An SMC whose objects are resources and whose morphisms are conversions (Coecke–Fritz–Spekkens).', 'The proper home of “resource theories”; the term is theirs, not Censi’s.', 'established', 'CFS 2016', 'core'],
    ['Ordered commutative monoid', 'A commutative monoid with a compatible order: convertibility.', 'Can budget A be turned into result B?', 'analogy', 'Fritz', 'further'],
  ]],
  [3, [
    ['Feasibility relation', 'A monotone Φ: Fᵒᵖ × R → Bool, “functionality f is achievable with resource r”.', 'Can this stack do this task with this budget?', 'analogy', 'SS Def. 4.2', 'core'],
    ['Profunctor', 'The V-enriched version: Φ: Xᵒᵖ × Y → V. Feasibility is the Bool case.', 'Graded feasibility (by cost or by probability).', 'analogy', 'SS ch. 4', 'core'],
    ['Design problem (DP)', 'Censi: a monotone, Scott-continuous map h: F → A(R), sending functionality to the antichain of minimal resources.', 'One component of the harness.', 'analogy', 'Censi 2015', 'core'],
    ['Antichain / Pareto front', 'Pairwise incomparable elements: the set of minimal trade-offs.', 'The menu of cheapest model/latency options.', 'analogy', 'Censi 2015', 'core'],
    ['Series · parallel · loop', 'The three ways to compose DPs. Monotone DPs are closed under all three.', 'Pipeline · parallel tools · retry/feedback.', 'analogy', 'Censi 2015, Thm 1', 'core'],
    ['Compact closed category', 'An SMC with duals: every object has a dual with cup and cap.', 'Feas is compact closed (SS §4.5.2), so every loop of feasibility relations has a value. Whether Censi’s Scott-continuous DPs are also compact closed is open.', 'open', 'SS §4.5.2', 'useful'],
    ['MCDP', 'Monotone co-design problem: a diagram of DPs.', 'The whole harness.', 'analogy', 'Censi 2015', 'core'],
  ]],
  [4, [
    ['dcpo', 'A poset in which every directed set has a least upper bound.', 'Where Kleene ascent is allowed to converge.', 'analogy', 'Censi 2015', 'useful'],
    ['Scott continuity', 'Monotone and preserves directed joins. Example of failure: h(u) = (1+u)/2 for u < 1 and h(u) = 2 for u ≥ 1 is monotone but not Scott continuous.', 'The condition that makes iteration from ⊥ reach the least fixed point in ω steps.', 'established', 'Censi 2015, Def. 8', 'useful'],
    ['Kleene fixed point theorem', 'For Scott-continuous f on a pointed dcpo, the least fixed point is ⊔ fⁿ(⊥).', 'How Censi solves loops. Retry cost T = base + p·T → base/(1−p).', 'analogy', 'Censi 2015, Thm 2', 'core'],
    ['Knaster–Tarski', 'Any monotone map on a complete lattice has least and greatest fixed points.', 'Viability as a greatest fixed point.', 'claim', 'Tarski 1955', 'further'],
    ['Traced monoidal category', 'An SMC with Tr: C(A⊗U, B⊗U) → C(A, B) satisfying the trace axioms (sliding, yanking, …).', 'Formal feedback. Censi’s loop operator and the trace are interdefinable, and DPs form a symmetric traced monoidal category.', 'established', 'JSV 1996; Censi 2016, §II', 'core'],
    ['Lawvere fixed point theorem', 'If e: A → Bᴬ is point-surjective, every f: B → B has a fixed point.', 'The diagonal argument; self-reference in agent loops.', 'analogy', 'Lawvere 1969; Yanofsky 2003', 'further'],
  ]],
  [5, [
    ['Uncertain DP', 'A DP bracketed by bounds L ≤ h ≤ U (optimistic/pessimistic).', 'Best-case/worst-case sizing of LLM steps.', 'analogy', 'Censi 2016', 'core'],
    ['Distributional co-design', 'Uncertain design outcomes modelled as distributions over design problems, with adaptive decisions through Markov-kernel re-parameterisations; the standard compositions remain compositional.', 'Stochastic LLM components.', 'analogy', 'Huang & Zardini 2026', 'useful'],
    ['CVaR', 'Conditional value at risk: the mean of the worst α tail.', 'Plan for the bad 5% of runs (codesign-mcdp supports it).', 'analogy', 'codesign-mcdp', 'further'],
  ]],
  [6, [
    ['Operad', 'Operations with many inputs and one output, composed by plugging in.', 'Skills composed into a harness (Banu 2026).', 'analogy', 'SS ch. 6', 'core'],
    ['Wiring diagram', 'Boxes with typed ports, nested; the operad of wiring diagrams composes them.', 'An organisation or harness diagram.', 'analogy', 'Spivak 2013', 'useful'],
    ['Hypergraph category', 'An SMC where wires can split and merge (special commutative Frobenius structure).', 'An alternative to operads for harness wiring.', 'analogy', 'SS ch. 6', 'further'],
    ['Polynomial functor (Poly)', 'p = Σᵢ y^{p[i]}: positions and directions, or interfaces.', 'Agent = “show a reply or tool call, wait for a message or result”.', 'claim', 'Niu & Spivak', 'useful'],
    ['Coalgebra', 'A map S → p(S): a state machine on an interface.', 'An implementation of an agent box.', 'analogy', 'Niu & Spivak; Rutten 2000', 'useful'],
    ['Bisimulation', 'A relation between states that matches step for step.', 'The refactoring test: two harnesses behave the same.', 'claim', 'Rutten 2000', 'useful'],
    ['Monad / Kleisli / T-algebra', 'Monad T = effects; Kleisli arrows X → TY; a T-algebra TA → A collapses the effect.', 'Agents = Kleisli arrows; harness = T-algebra. Known objection: for the exception monad an algebra gives every error a default value.', 'claim', 'Mac Lane ch. VI', 'core'],
  ]],
  [7, [
    ['Sheaf', 'Local data that agrees on overlaps glues uniquely to global data.', 'Local guarantees → a global guarantee.', 'analogy', 'SS ch. 7; Schultz & Spivak 2017', 'useful'],
    ['Homotopy equivalence', 'Maps f, g with gf ≃ id and fg ≃ id: “same up to deformation”.', 'A coarse notion of “same harness”.', 'analogy', 'Topology', 'useful'],
    ['Simple homotopy / Whitehead torsion', 'A finer equivalence, built from elementary expansions and collapses. Whitehead torsion measures the difference between a homotopy equivalence and a simple one.', 'An analogy for coarse versus fine notions of harness equivalence.', 'analogy', 'Milnor 1966; Cohen 1973', 'useful'],
    ['Operad (little disks)', 'The little disks operad: operations are configurations of small disks inside a unit disk, composed by inserting a configuration into one small disk.', 'A geometric operad to compare with the combinatorial operads used for skill composition.', 'analogy', 'Boardman–Vogt 1973; May 1972', 'further'],
  ]],
  [8, [
    ['Fibration (Grothendieck construction)', 'Glue a family of categories indexed by a base into one total category, with a projection to the base.', 'ArchAgents: architectures on the base, each architecture’s agents in the fibre above it.', 'established', 'ArchAgents §4', 'core'],
    ['Reindexing F*', 'Along F: A → B, precompose: a B-agent (I, J) becomes the A-agent (I ∘ F_G, J ∘ F_Know).', 'Backward and forgetful: it gives an A-agent only when you already have a B-agent.', 'established', 'ArchAgents §4.2', 'core'],
    ['Left Kan extension Σ_F', 'The best forward extension along F, left adjoint to reindexing: Σ_F ⊣ F*. A left Kan extension of a strong monoidal functor need not be strong monoidal.', 'One self-improvement step: push an agent into a richer architecture. Freest, not necessarily better, and possibly not an agent.', 'claim', 'Mac Lane ch. X; SS ch. 3', 'core'],
    ['Institution & certificate', 'Signatures, sentences, models and satisfaction (Goguen–Burstall). A certificate = (theorem, instantiation τ, evidence that the model satisfies the hypotheses).', 'The proof lives outside the agent; the agent only shows it meets the hypotheses. Lean proofs count as evidence.', 'established', 'ArchAgents §5.3', 'useful'],
    ['Recursive self-improvement (Kleene)', 'Iterate capability c ↦ base + k·c from 0 on [0, ∞]: the least fixed point is base/(1−k) if k < 1; if k ≥ 1 and base > 0 the ascent reaches ⊤ = ∞.', 'Plateau versus “foom” as one question: does the Kleene climb settle?', 'analogy', 'Kleene; no source, my claim', 'core'],
    ['Bottleneck fixed point', 'When loops are composed, the least fixed point is capped by the tightest loop.', 'A research loop with k > 1 can still plateau under a fixed compute budget.', 'claim', 'no source, my claim', 'useful'],
    ['Löbian obstacle', 'Löb: if ⊢ □P → P then ⊢ P. A consistent system cannot prove “whatever I prove is true” for all P.', 'A self-improver certifying its own successor meets Löb; ArchAgents keeps proofs external (Remark 5.1).', 'analogy', 'Löb 1955; Yudkowsky & Herreshoff 2013', 'useful'],
    ['Censi loop as a trace', 'In Feas, Tr(Φ)(f, r) = ∃u. Φ((f,u),(r,u)): feed u back and ask whether some u works. For DPs, Censi’s loop operator and the trace are interdefinable but not identical.', 'Kleene’s ascent finds the least such u, so it adds computation on top of the trace.', 'established', 'SS ch. 4; Censi 2016, §II', 'core'],
  ]],
  [9, [
    ['Distribution monad', 'D X = finitely supported probability distributions on X. The unit is the point mass δ; multiplication averages a distribution of distributions.', 'A model call returns a distribution over answers, not one answer.', 'analogy', 'Fritz 2019', 'core'],
    ['Markov kernel', 'A map f: X → D Y, written f(y | x): a Kleisli arrow of D. Composition: (f ⨾ g)(z | x) = Σ_y f(y | x) g(z | y).', 'An agent step: for each input, the chance of each output. Chaining steps sums over everything the middle step might say.', 'analogy', 'Fritz 2019, Ex. 2.5', 'core'],
    ['Copy-discard category', 'A symmetric monoidal category where every object has compatible copy X → X ⊗ X and discard X → I maps, forming a commutative comonoid.', 'Wires carrying information, such as a prompt or context, can be duplicated or dropped.', 'analogy', 'Cho & Jacobs 2017', 'useful'],
    ['Markov category', 'A copy-discard category where discarding is natural: f ⨾ discard = discard for every f. Equivalently, the unit I is terminal.', 'Every step returns something. If nobody reads the output, the step may as well not have run, ignoring its cost.', 'analogy', 'Fritz 2019, Def. 2.1', 'core'],
    ['Deterministic morphism', 'f with f ⨾ copy = copy ⨾ (f ⊗ f): running once and copying equals running twice. For finite kernels, exactly the functions.', 'A test for code versus model: does calling twice always give the same pair as calling once and sharing the answer?', 'claim', 'Fritz 2019, Def. 10.1', 'core'],
    ['Conditional independence', 'X and Y are independent given W when p(x, y | w) = p(x | w) p(y | w).', 'Two reviewers built on the same model are not independent just because they run separately.', 'claim', 'Fritz 2019, §12', 'core'],
    ['Bayesian inversion', 'Given a prior p on X and f: X → Y, a map backwards f†: Y → X with p(x) f(y | x) = q(y) f†(x | y), where q = p ⨾ f.', 'From “the check passed” to “how likely is the answer right?”', 'analogy', 'Cho & Jacobs 2017', 'useful'],
    ['Partial Markov category', 'A copy-discard category with conditionals, where maps need not be total. Example: finite subdistributions, whose total mass may be below 1.', 'A step that may fail: the missing mass is the chance of failure. It records that a run failed, not which error it raised.', 'claim', 'Di Lavore, Román & Sobociński 2025, Def. 3.1', 'useful'],
  ]],
];

export const GLOSSARY: GlossaryTerm[] = RAW.flatMap(([lv, rows]) =>
  rows.map(([term, definition, agentReading, agentStatus, where, tier]) => ({
    slug: slugify(term),
    term,
    level: LEVELS[lv],
    definition,
    agentReading,
    agentStatus,
    where,
    tier,
  })),
);
