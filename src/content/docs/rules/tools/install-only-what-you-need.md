---
type: rule
pillar: tools
title: Install only what you need
applyWhen: When a new session holds skills, plugins, tools or MCP servers the project's work never uses.
lastReviewed: 2026-12-07
selfAssessment: Does a new session load only the skills, plugins, tools and MCP servers your work needs?
related:
  - rules/context/stay-out-of-the-dumb-zone
---

Keep only the skills, plugins, tools and MCP servers your work needs: what is installed takes context in every new session, before your first message.

- What is installed loads every session.
- It loads before your first message.
- Measure a new session's context.
- Ask what your work uses.
- Turn off or remove the rest.
- Measure again after each change.

## Why

![Before, a new session held about 44,000 tokens: about 20,000 we needed and 24,000 of skills and plugins we never used. After turning them off it holds about 20,000, which leaves 24,000 tokens more for the session before the dumb zone, around 100,000 tokens.](/images/install-only-what-you-need.svg)

A session's context has two parts. What is there when it opens is loaded from files and from what is installed, not from your chat: it is the same whatever you type. The messages are the part that depends on you, and [Avoid the dumb zone](/rules/context/stay-out-of-the-dumb-zone/) is about them. This Rule is about the first part.

A new session of ours held about 44,000 tokens. Among much else it loaded skills for office documents, which our day-to-day work never opens. All of that context is spent just by opening a session. After turning off the skills and plugins we did not use, a new session holds about 20,000. With the dumb zone starting around 100,000 tokens, that is a great win.

## Trim the session start

1. Open a new session and, before the first message, ask the Harness what is in the context.
2. Read it part by part: skills, plugins, tools and MCP servers.
3. For each one, ask whether your day-to-day work uses it.
4. Turn off or remove the ones it does not.
5. Open a new session and measure again.

[Where context comes from](/basics/where-context-comes-from/) names the parts of a new session and how each Harness shows them.

## Harness notes

Each Harness shows what a new session loads, and turns it off, in its own way.

- **Claude Code** (first-hand, 2.1.337): `/context` in a new session lists every skill and instruction file with the tokens it takes. `skillOverrides` in the settings turned off the skills we did not use. From its documentation: the `/skills` menu writes that setting, `/plugin` turns off a plugin and `/mcp` an MCP server, and MCP tools load by name only until one is needed.
- **pi** (from its command help, 1.8.0): `pi list` shows the installed packages and `pi mcp list` the MCP servers with their tools. `pi config` turns on or off what each package brings, and `--no-skills`, `--no-extensions` and `--no-mcp` start a session without them.
- **GitHub Copilot CLI** (from its command help, 1.0.117): `/env` shows the loaded instructions, MCP servers, skills and plugins, and `/context` the tokens by part, MCP tools on a line of their own. `copilot skill disable` and `copilot mcp disable` turn one off without removing it, and `--disable-builtin-mcps` drops the MCP servers it ships with.

## Read more

- [Extend Claude with skills](https://code.claude.com/docs/en/skills): read this if you use Claude Code and need what each `skillOverrides` value does.
