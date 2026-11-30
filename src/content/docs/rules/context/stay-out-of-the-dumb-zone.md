---
type: rule
pillar: context
title: Stay out of the dumb zone
applyWhen: When an agent session runs long, or the agent starts ignoring its instructions.
lastReviewed: 2026-11-30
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

The drop is subtle. The agent starts doing things you did not ask for, or forgets a rule it followed earlier in the session. Nothing fails, so most developers never notice the cause.

A bigger window does not move the zone: on a model with a million tokens, a hundred thousand is a tenth of it. In practice the dumb zone starts around 100,000 tokens. Take the figure as a reference, not a limit: it moves with every model.

## Read more

- [Context engineering with Dex Horthy](https://newsletter.pragmaticengineer.com/p/context-engineering-with-dex-horthy): read this for current thresholds and how to compact on purpose.
- [No Vibes Allowed: Solving Hard Problems in Complex Codebases](https://www.youtube.com/watch?v=rmvDxxNubIg): watch this to see where the term "dumb zone" comes from.
- [Context Rot](https://www.trychroma.com/research/context-rot): read this if you want the evidence that a longer input alone degrades a model.
- [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents): read this for how compaction and sub-agents keep context clean.
