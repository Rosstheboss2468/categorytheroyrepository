# Category theory → agent-harness tests

**Goal:** use category theory to generate *tests* for AI agent harnesses, straight from a conversation with a business owner. The tests are the product, and that is where the money is.

![Project Hourglass](hourglass/project-hourglass.svg)

## The idea in one line
Model a business as a monotone co-design diagram (Censi; Fong & Spivak). Then every harness built for it must pass four generated checks:

1. **Feasibility.** PASS / FAIL / DEPENDS, sound even when the owner only gives ranges.
2. **Contracts on every wire.** Each box has a typed input, a typed output and a validator.
3. **Loud failure.** Every run ends in a contracted output or a logged escalation, never a silent error.
4. **Termination, budget caps and security.**

## Contents
- [`hourglass/`](hourglass/): Project Hourglass. Sales, then the neck (the CT test generator), then developers.

## Background
- Beatty (2026), *Sound by Construction: Interval Co-Design Semantics, Typed Holes and Loud Failure for Compiled Agent Harnesses*. Draft; source in the second brain.
- Censi, *A Mathematical Theory of Co-Design*, [arXiv:1512.08055](https://arxiv.org/abs/1512.08055)
- Fong & Spivak, *Seven Sketches in Compositionality*, [arXiv:1803.05316](https://arxiv.org/abs/1803.05316)
