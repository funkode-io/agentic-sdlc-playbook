---
type: rule
pillar: context
title: Index your instructions
applyWhen: When the project's instructions outgrow one file.
lastReviewed: 2026-12-04
selfAssessment: Does the entry point index the instruction files, so a session loads only what its task needs?
related:
  - rules/tools/one-entry-point
  - rules/context/stay-out-of-the-dumb-zone
---

Keep the entry point small and let it index the rest: a table saying which instruction file to load for which task.

- The entry point holds an index.
- Each task loads its files only.
- Entry point keeps the always-needed rules.
- Every loaded token costs money.
- Test the index on your setup.
- Harness, model and reasoning all matter.

## Why

![Without an index, the entry point and all thirteen instruction files, more than 36,000 tokens, are in the context before any task. With an index in the entry point, the context holds the entry point and the one file the task needs; the other twelve files are not loaded.](/images/index-your-instructions.svg)

On one of our projects every rule went into the context, and the model stopped following them. We added an index to the entry point, so a session reads only what its task needs: thirteen instruction files, more than 36,000 tokens, now stay out of the session start. Context also has a price: a bigger context makes every session cost more.

## What an index looks like

A table in the entry point, one row per kind of task:

```markdown
| Task | Load |
|---|---|
| Changing a database migration | `docs/agents/database.md` |
| Writing or changing a test | `docs/agents/testing.md` |
| Opening a pull request | `docs/agents/pull-requests.md` |
```

## Test it on your setup

An index only works when the model follows it, and whether it does depends on the Harness, the model and its reasoning setting. Test it on the setup your team uses:

1. Give each instruction file a line with its own marker word.
2. Ask the agent to change a file the index covers.
3. Ask which marker words it saw, and how many times each.

A word it never saw is a file that did not load; a word seen twice is a file loaded twice.

## Harness notes

Checked first-hand on 2026-11-30, with that test.

- **Claude Code** (first-hand, 2.1.332): follows the index and reads the file once. It applies nothing from `.github/instructions/` itself.
- **pi** (first-hand, 1.5.2): follows the index and reads the file once. Without an index it read none of the files.
- **GitHub Copilot CLI** (first-hand, 1.0.117): follows the index, and also applies each file in `.github/instructions/` whose `applyTo` pattern matches the file being changed. A file reached both ways was in context twice in every run, and a line in the index telling it not to open the file did not stop that. A file with `applyTo: "**"` loads at every session start.
- **GitHub Copilot in VS Code** (first-hand, two runs): with the index alone, it read the indexed file with a model chosen by hand and skipped it with automatic model selection.

## Read more

- [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents): read this for why loading context just in time beats loading it up front.
- [Adding custom instructions for GitHub Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/add-custom-instructions): read this if you use Copilot and need how `applyTo` works.
