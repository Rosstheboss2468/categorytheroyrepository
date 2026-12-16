# Project Hourglass

![Project Hourglass](project-hourglass.svg)

**Thesis:** the money is in the **neck**, the category-theory layer that turns a business spec into agent-harness tests. Sales (the top) and developers (the bottom) are both interchangeable. The test generator is not.

| Part | Who | What they do | Share |
|---|---|---|---|
| Top | Sales | Discover, audit, integrate: run the Hourglass interview, produce the typed spec | 30% |
| **Neck** | **Promptimise** | **Generate the tests: feasibility, contracts, loud failure, termination, budgets, security** | **10%** |
| Bottom | Developers | Bid, build, submit against the tests; paid on pass | 60% |

## How a deal flows
1. The owner is interviewed, and the result is a typed spec (boxes, budgets, open questions as typed holes).
2. The neck generates the harness tests from the spec.
3. Developers build against the tests. Pass → ship and get paid. Fail → a typed hole goes back to the client as a plain-English question.
4. Every answer narrows the spec. Verdicts never flip back (Sound by Construction, Thm 4.6).

## Why the neck is the business
- **Toll gate:** every build, client and developer passes through it.
- **Scales without builds:** generating tests is code, not your hours.
- **Moat:** theorems and checkers, not prompts.
- **Sellable today, on its own:** test suites for any agency shipping agents.
- **Compounds:** every pass or fail sharpens the generator.

## Honest caveats
- A 10% take only pays at volume. Until the marketplace has volume, sell test suites as a standalone service.
- Build the neck first and run both sides by hand (you sell, one developer builds) before building the marketplace.
- The tests prove the harness matches the spec, not that the spec matches the business. Spec fidelity is measured (interventions per build), not proved.

## Files
- `project-hourglass.svg`: the diagram (source)
- `project-hourglass.png`: 2× render for slides and messages
