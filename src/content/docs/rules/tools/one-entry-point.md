---
type: rule
pillar: tools
title: "One entry point: AGENTS.md"
applyWhen: When setting up the project's instruction files.
lastReviewed: 2026-12-04
selfAssessment: Is AGENTS.md the project's only entry point for instructions, with at most symlinks to it?
related:
  - rules/context/stay-out-of-the-dumb-zone
---

Give the project's instructions one entry point, `AGENTS.md`: every Harness we use reads it, and a second entry point only costs context.

- One entry point: `AGENTS.md`.
- No separate entry file per Harness.
- Some Harnesses load every entry file.
- Others skip `AGENTS.md` beside theirs.
- Need another name? Symlink, never copy.
- Check what your Harness loads.

## Why

![With two entry points, a Harness's own entry file that imports AGENTS.md beside AGENTS.md itself, one Harness loaded AGENTS.md twice: about 6,000 tokens repeated in every session. With AGENTS.md as the only entry point, and at most a symlink to it under another name, it loads once.](/images/one-entry-point.svg)

The entry point is where a Harness starts reading, not where every instruction lives: this Rule is about having one of them, not about putting everything in one file.

On one of our projects we kept a Harness-specific entry file that imported `AGENTS.md`, for fear that Harness would miss `AGENTS.md`. When we checked, every Harness we use read `AGENTS.md` on its own, and one of them loaded it twice through the import: about 6,000 tokens repeated in every session.

## Harness notes

Checked first-hand on 2026-11-30.

- **Claude Code** (first-hand, 2.1.332): reads `AGENTS.md` only when there is no `CLAUDE.md`; beside a separate `CLAUDE.md`, it ignores `AGENTS.md`. A `CLAUDE.md` symlink to `AGENTS.md` loads the instructions once. `/context` lists what it loaded.
- **GitHub Copilot CLI** (first-hand, 1.0.117): loads every entry file it finds, `AGENTS.md`, `CLAUDE.md` and `.github/copilot-instructions.md` alike, and expands an `@AGENTS.md` import inside `CLAUDE.md`, so `AGENTS.md` loads twice. A symlink loads once. `copilot instruction list` lists what it loads.

## Read more

- [AGENTS.md](https://agents.md/): read this for the convention and the Harnesses that support it.
- [How Claude remembers your project](https://code.claude.com/docs/en/memory#agents-md): read this if you use Claude Code and need its other instruction files.
- [Adding custom instructions for GitHub Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/add-custom-instructions): read this if you use Copilot and need its path-specific instructions.
