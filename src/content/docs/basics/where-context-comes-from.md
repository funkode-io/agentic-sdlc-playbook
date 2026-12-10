---
type: concept
title: Where context comes from
applyWhen: When you need to know what fills the agent's context.
lastReviewed: 2026-12-07
sidebar:
  order: 1
---

The agent's context is everything in the model's window: what is already there before the first message, and what the session adds.

- The Harness's own instructions and tools.
- Your instruction files and the project's.
- Tool and MCP server definitions.
- Descriptions of the installed skills.
- The session so far.

## One session, measured

![Two stacks of the agent's context. Before the first message: about 20,000 tokens. After three messages: about 38,000 tokens, the difference being the session.](/images/context-before-and-after.svg)

A session of ours in Claude Code, measured on 2026-12-04 before the first message and again after three short ones: a question, a file to read and a command to run.

| In the context | Before | After three messages |
|---|---|---|
| The Harness's instructions and built-in tools | 7,400 | 7,600 |
| Skill descriptions | 7,600 | 7,600 |
| Instruction files | 4,500 | 4,500 |
| The session | 0 | 18,200 |
| **Total** | **about 20,000** | **about 38,000** |

We wrote the instruction files; the rest of the first column came with the Harness and with what we installed in it.

In a longer session, the session takes over. One of ours in pi held about 85,000 tokens. By the agent's own estimate from its session file, command output had added 27,000 of them, the model's thinking 22,000, its tool calls 5,000, our prompts 2,000 and its replies 2,000.

## See your own context

The numbers differ in every setup, and each Harness we use shows its own:

- **Claude Code** (first-hand, 2.1.333): `/context` lists what is in the context and the tokens each part takes.
- **GitHub Copilot CLI** (from its command help, 1.0.117): `/context` shows the same kind of split.
- **GitHub Copilot in VS Code** (first-hand): the chat has a built-in context usage indicator.
- **pi** (from its documentation, 1.7.0): the footer shows the context usage and `/session` the session's token totals. Neither splits them by part; for that we asked the agent to read its own session file.

## Rules that build on this

- [Avoid the dumb zone](/rules/context/avoid-the-dumb-zone/): what happens as the context fills.
- [Index your instructions](/rules/context/index-your-instructions/): keeps instruction files out until a task needs them.
- [One entry point: AGENTS.md](/rules/tools/one-entry-point/): keeps the same instructions from loading twice.
- [Install only what you need](/rules/tools/install-only-what-you-need/): keeps unused skills and tools out of a new session.

## Read more

- [Explore the context window](https://code.claude.com/docs/en/context-window): read this to watch one Harness's context fill through a session, step by step.
- [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents): read this if you want to know why context is a finite resource.
- [Use Pi in the terminal](https://docs.pi.dev/latest/usage): read this for what pi's footer shows.
