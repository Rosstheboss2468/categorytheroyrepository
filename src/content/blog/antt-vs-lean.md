---
title: Antt vs Lean
description: One or two sentences saying what this article argues. This is the text shown in the article list and in link previews.
date: 2026-12-22
draft: true
tags: [lean, proof assistants]
---

Write the article here. While `draft: true` is set, it shows up only when you run the site locally and is never published. Change it to `draft: false` to publish.

Everything below is a formatting example. Delete it when you start.

## A section heading

Ordinary paragraphs are plain text. *Italics*, **bold**, and [links](https://lean-lang.org).

Inline maths goes in single dollars, such as $F \dashv G$, and displayed maths in double dollars:

$$
\mathrm{Hom}_{\mathcal{D}}(F A, B) \cong \mathrm{Hom}_{\mathcal{C}}(A, G B)
$$

Lean code gets syntax colours:

```lean4
theorem add_comm' (a b : Nat) : a + b = b + a := by
  omega
```

> A quotation, starting each line with a greater-than sign.

- A bulleted list
- with two items
