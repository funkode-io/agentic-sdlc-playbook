---
type: rule
pillar: tools
title: Keep one instruction file
applyWhen: When setting up the project's instruction files.
lastReviewed: 2026-11-30
selfAssessment: Does the project keep its instructions in AGENTS.md alone, with at most symlinks to it?
related:
  - rules/context/stay-out-of-the-dumb-zone
---

Write the project's instructions once, in `AGENTS.md`: every Harness we use reads it, and a second instruction file only costs context.

- One instruction file: `AGENTS.md`.
- Some Harnesses load every file found.
- Others skip `AGENTS.md` beside their own.
- Need another name? Symlink, never copy.
- Check what your Harness loads.

## Why

On one of our projects we kept a Harness-specific instruction file that imported `AGENTS.md`, for fear that Harness would miss `AGENTS.md`. When we checked, every Harness we use read `AGENTS.md` on its own, and one of them loaded it twice through the import: about 6,000 tokens repeated in every session.

## Harness notes

Checked first-hand on 2026-11-30.

- **Claude Code** (first-hand, 2.1.332): reads `AGENTS.md` only when there is no `CLAUDE.md`; beside a separate `CLAUDE.md`, it ignores `AGENTS.md`. A `CLAUDE.md` symlink to `AGENTS.md` loads the instructions once. `/context` lists what it loaded.
- **GitHub Copilot CLI** (first-hand, 1.0.117): loads every instruction file it finds, `AGENTS.md`, `CLAUDE.md` and `.github/copilot-instructions.md` alike, and expands an `@AGENTS.md` import inside `CLAUDE.md`, so `AGENTS.md` loads twice. A symlink loads once. `copilot instruction list` lists what it loads.

## Read more

- [AGENTS.md](https://agents.md/): read this for the convention and the Harnesses that support it.
- [How Claude remembers your project](https://code.claude.com/docs/en/memory#agents-md): read this if you use Claude Code and need its other instruction files.
- [Adding custom instructions for GitHub Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/add-custom-instructions): read this if you use Copilot and need its path-specific instructions.
