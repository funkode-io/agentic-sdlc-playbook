---
type: rule
pillar: context
title: Avoid the dumb zone
applyWhen: When sessions run long or outputs drift.
lastReviewed: 2026-12-07
selfAssessment: Do you compact or start a fresh session before the agent's work degrades?
---

As the agent's context fills, its work degrades: keep each session small enough to stay out of the dumb zone.

- Quality drops quietly as context fills.
- Forgotten rules mean the dumb zone.
- Compact the session before it degrades.
- Split the problem before starting.
- Give small tasks a clean context.
- Watch the context usage indicator.

## Why

![A window of 1,000,000 tokens: the agent works well in the first 100,000 or so, and the other nine tenths are the dumb zone, where it does things you did not ask for and forgets rules it followed earlier, while nothing fails.](/images/dumb-zone.svg)

The drop is subtle. The agent starts doing things you did not ask for, or forgets a rule it followed earlier in the session. Nothing fails, so most developers never notice the cause.

A bigger window does not move the zone: on a model with a million tokens, a hundred thousand is a tenth of it. In practice the dumb zone starts around 100,000 tokens. Take the figure as a reference, not a limit: it moves with every model.

What the Harness loads when a session opens counts against it too: [Install only what you need](/rules/tools/install-only-what-you-need/).

## Harness notes

A colour warns you before you read a number: green, yellow, red. Each Harness we use shows the context usage, or takes a display of your own.

- **Claude Code** (first-hand, 2.1.337): a status line script of ours draws the context as a bar that turns yellow at 100,000 tokens. From its documentation: `CLAUDE_CODE_AUTO_COMPACT_WINDOW` sets how full the context gets before automatic compaction.
- **pi** (first-hand, 1.7.0): an extension of ours draws a gauge in the footer, yellow from 40% of the window and red from 60%. From its documentation: `compaction.reserveTokens` makes automatic compaction start earlier.
- **GitHub Copilot in VS Code** (first-hand): a circle at the bottom right of the chat shows the context usage.
- **GitHub Copilot CLI** (from its command help, 1.0.117): `footer.showContextWindow` shows the context usage in the footer, and `statusLine` takes a script of your own.

## Read more

- [Context engineering with Dex Horthy](https://newsletter.pragmaticengineer.com/p/context-engineering-with-dex-horthy): read this for current thresholds and how to compact on purpose.
- [No Vibes Allowed: Solving Hard Problems in Complex Codebases](https://www.youtube.com/watch?v=rmvDxxNubIg): watch this to see where the term "dumb zone" comes from.
- [Context Rot](https://www.trychroma.com/research/context-rot): read this if you want the evidence that a longer input alone degrades a model.
- [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents): read this for how compaction and sub-agents keep context clean.
- [Customize your status line](https://code.claude.com/docs/en/statusline): read this if you use Claude Code and want a coloured context bar to copy.
- [Extensions](https://docs.pi.dev/latest/extensions): read this if you use pi and want a status of your own in its footer.
