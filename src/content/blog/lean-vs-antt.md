---
title: Lean was built for humans. AnTT was built for the robots.
description: Two proof assistants, one big disagreement about what “equal” means, and why it matters when AI writes the code.
date: 2026-12-22
draft: false
tags: [lean, antt, univalence, proof assistants]
---

A proof assistant is a program that checks mathematical proofs and accepts no hand-waving. Lean is the famous one: mathematicians use it to verify theorems, and programmers use it to prove that code does what it should. This month Anthropic released a rival called AnTT, inside its verified programming language [Rattle](https://github.com/anthropics/rattle). Both do the same job, but they disagree about who is writing the proofs and about what “equal” means. I think AnTT has the better answer to both.

## The differences at a glance

|  | AnTT | Lean 4 |
| --- | --- | --- |
| **Foundation** | Predicative Cartesian cubical type theory, influenced by Cubical Agda and cooltt | A dialect of the calculus of inductive constructions, with an impredicative, proof-irrelevant `Prop` |
| **Univalence** | Built in, with computational content | Inconsistent with it: proof irrelevance makes every type a set |
| **Quotients** | Higher inductive types, so you add path constructors directly | Primitive `Quot` plus the `Quot.sound` axiom |
| **Classical logic** | Opt-in for each project | Available everywhere via `Classical.choice`; standard in Mathlib |
| **Tactics** | Rules inside a bidirectional type checker, with no mutable goal state | Scripts that transform a goal state step by step |
| **Unfolding** | Opaque by default; you write `unfolding foo` | Most definitions can be unfolded by default |
| **Designed for** | Large verification projects written mostly by agents | Human mathematicians and programmers, and increasingly AI |
| **Status** | Free and open source, but an unmaintained research preview | Actively developed, with a large community |

Lean’s style suits humans. You poke the goal, see what happens and poke it again. It is also clunky, because the meaning of each line depends on everything the lines above it did. An agent doesn’t need the poking. It needs rules that behave the same way every time.

## The big one: univalence

Mathematicians treat two structures as the same when they match perfectly. If two groups are isomorphic, nobody proves a theorem twice. [They are the same group](https://arxiv.org/pdf/1911.00580) for every purpose that matters.

Univalence turns that habit into a rule: equivalent types are equal. In AnTT the rule also computes, so a result about one can be carried over to the other and still run.

Lean can’t adopt this. It treats any two proofs of the same equation as identical, and [that clashes with univalence](https://leanprover-community.github.io/archive/stream/113488-general/topic/Univalence.20axiom.html). Take true and false. You can match the pair with itself by leaving it alone or by swapping the two. Univalence says those are two different equalities. Lean says there can only be one.

<figure class="figure-bool">
  <figcaption class="fig-title">Two ways to match true and false with themselves</figcaption>
  <svg viewBox="0 0 640 300" role="img" aria-labelledby="bool-t bool-d">
    <title id="bool-t">Two ways to match true and false with themselves</title>
    <desc id="bool-d">Left panel, leave it alone: true matches true and false matches false. Right panel, swap them: true matches false and false matches true. AnTT counts two matches, so two different equalities. Lean says any two proofs of an equality are the same, so only one.</desc>
    <rect x="8" y="8" width="296" height="196" rx="18" fill="rgba(143,178,255,0.10)" stroke="rgba(143,178,255,0.35)"/>
    <rect x="336" y="8" width="296" height="196" rx="18" fill="rgba(232,184,92,0.10)" stroke="rgba(232,184,92,0.35)"/>
    <g font-family="Inter Variable, system-ui, sans-serif" fill="#edeff5">
      <text x="30" y="44" font-size="17" font-weight="700">Leave it alone</text>
      <text x="358" y="44" font-size="17" font-weight="700">Swap them</text>
      <g font-size="17" font-weight="600">
        <text x="60" y="104">true</text><text x="210" y="104">true</text>
        <text x="60" y="164">false</text><text x="210" y="164">false</text>
        <text x="388" y="104">true</text><text x="538" y="104">true</text>
        <text x="388" y="164">false</text><text x="538" y="164">false</text>
      </g>
    </g>
    <g stroke-width="4" stroke-linecap="round" fill="none">
      <path d="M112 98 H198 M118 158 H198" stroke="#8fb2ff"/>
      <path d="M440 98 L526 158 M446 158 L526 98" stroke="#e8b85c"/>
    </g>
    <path d="M8 226 H304" stroke="#8fd9a8" stroke-width="3"/>
    <path d="M336 226 H632" stroke="#c9cbd3" stroke-width="3"/>
    <g font-family="Inter Variable, system-ui, sans-serif" font-size="15" fill="#edeff5">
      <text x="8" y="256"><tspan font-weight="700">AnTT:</tspan> two matches, so two</text>
      <text x="8" y="278">different equalities.</text>
      <text x="336" y="256"><tspan font-weight="700">Lean:</tspan> any two proofs of an</text>
      <text x="336" y="278">equality are the same, so only one.</text>
    </g>
  </svg>
</figure>

Lean still gets there, technically. You build the equivalence, then move each result across it, with tactics to help. It works, in the way that filling in the same form for every department works.

AnTT’s version is cleaner, and closer to how mathematicians already think. I wrote a thesis on homotopy type theory, where this idea comes from, so I am not neutral. I am, however, right.

Not everyone agrees. One [Hacker News commenter](https://news.ycombinator.com/item?id=50953345) doubts that univalence offers much to anyone outside constructive maths, compared with Lean’s practical classical rules. For a person proving one theorem at a time, that may be true. My bet is that it pays off at scale, when agents are carrying thousands of results between versions of the same thing.

## Why this matters for code

Software is full of equivalent things: a simple version that is easy to reason about, and a fast version you actually ship. With univalence you can prove the simple one correct, show the two match, and [carry the proof across](https://arxiv.org/pdf/2009.05547).

Then there is scale. AnTT checks declarations in parallel and caches them. Its makers report [checking a translation of nearly all of Lean’s maths library](https://github.com/anthropics/rattle/blob/main/antt/README.md) in about six minutes on 16 cores, though they call that figure preliminary.

Put those together with agents that never get bored, and you can see the breakthrough: AI that writes large amounts of code and proves it works, at a speed no human team could match. That is a prediction, not a result. But the pieces are on the table.

## And maybe for maths itself

I’d go further. The same machinery could speed up ordinary mathematics: agents trying ideas, a fast checker throwing out the bad ones, and results moving freely between equivalent structures.

Is that even possible? The checking half already is. That translated library covers [all but 88 of 230,940 theorems](https://github.com/anthropics/rattle/blob/main/antt/mathlib/README.md) in scope. The discovery half is the bet, and the awkward detail is that those proofs were written in Lean first.

## The catch

AnTT is free and open source, but it is a research preview that Anthropic isn’t maintaining. Its own [threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md) is sobering. No person has read the kernel, the part that decides what counts as a proof, line by line. And the caching I just praised has accepted false statements from out-of-date files.

A perfect proof can also prove the wrong thing. Two days after release, a developer published [three programs that Rattle’s verified parser wrongly rejects](https://modulovalue.com/blog/bugs-in-a-verified-parser/). The proof held. The specification just didn’t say what its authors meant. A community fork has already fixed two of the three.

So if you need to ship something on Monday, use Lean. It has the library, the community and the years of use.

But Lean is a tool for humans that agents have learned to use. AnTT starts from the agents. If machines are going to write most of the proofs, that looks like the right place to start.

## Sources

- [AnTT README](https://github.com/anthropics/rattle/blob/main/antt/README.md), Anthropic, GitHub
- [Rattle README](https://github.com/anthropics/rattle), Anthropic, GitHub
- [Mathlib in AnTT](https://github.com/anthropics/rattle/blob/main/antt/mathlib/README.md), Anthropic, GitHub
- [Rattle threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md), Anthropic, GitHub
- [Three bugs in Anthropic’s verified Rattle parser](https://modulovalue.com/blog/bugs-in-a-verified-parser/), Modestas Valauskas, 19 December 2026
- [Anthropic’s Rattle Language](https://news.ycombinator.com/item?id=50953345), Hacker News discussion
- [Syntax and models of Cartesian cubical type theory](https://www.cambridge.org/core/journals/mathematical-structures-in-computer-science/article/syntax-and-models-of-cartesian-cubical-type-theory/01B9E98DF997F0861E4BA13A34B72A7D), Angiuli, Brunerie, Coquand, Harper, Hou (Favonia) and Licata, 2021
- [Introduction to Univalent Foundations of Mathematics with Agda](https://arxiv.org/pdf/1911.00580), Martín Escardó
- [Internalizing Representation Independence with Univalence](https://arxiv.org/pdf/2009.05547), arXiv
- [Univalence axiom](https://leanprover-community.github.io/archive/stream/113488-general/topic/Univalence.20axiom.html), Lean Zulip archive, 2019
- [What is Agda?](https://agda.readthedocs.io/en/latest/getting-started/what-is-agda.html), Agda documentation
- [cooltt](https://github.com/RedPRL/cooltt), RedPRL, GitHub
