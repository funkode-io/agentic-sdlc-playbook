---
type: concept
title: Where context comes from
applyWhen: When you need to know what fills the agent's context.
lastReviewed: 2026-12-04
---

The agent's context is everything in the model's window, and most developers do not know what is in it: much of it is there before the first message.

- The Harness's own instructions and tools.
- Your instruction files and the project's.
- Tool and MCP server definitions.
- Descriptions of the installed skills.
- The session so far.

## One session, measured

A fresh session of ours, measured in Claude Code on 2026-12-04, before the first message:

| In the context | Tokens |
|---|---|
| The Harness's instructions and built-in tools | 7,500 |
| Skill descriptions | 7,600 |
| Instruction files | 4,500 |
| MCP tool definitions and server instructions | 1,500 |
| **Total** | **about 21,000** |

We wrote the instruction files; the rest came with the Harness and with what we installed in it. From there the session adds to it: every message, and every file the agent reads.

## See your own context

The numbers differ in every setup, and each Harness we use shows its own:

- **Claude Code** (first-hand, 2.1.333): `/context` lists what is in the context and the tokens each part takes.
- **GitHub Copilot CLI** (from its command help, 1.0.117): `/context` shows the same kind of split.
- **GitHub Copilot in VS Code** (first-hand): the chat has a built-in context usage indicator.
- **pi** (from its documentation): the footer shows the context usage.

## Rules that build on this

- [Avoid the dumb zone](/rules/context/stay-out-of-the-dumb-zone/): what happens as the context fills.
- [Index your instructions](/rules/context/index-your-instructions/): keeps instruction files out until a task needs them.
- [One entry point: AGENTS.md](/rules/tools/one-entry-point/): keeps the same instructions from loading twice.

## Read more

- [Explore the context window](https://code.claude.com/docs/en/context-window): read this to watch one Harness's context fill through a session, step by step.
- [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents): read this if you want to know why context is a finite resource.
- [Use Pi in the terminal](https://docs.pi.dev/latest/usage): read this for what pi's footer shows.
