---
type: rule
pillar: tools
title: Install only what you need
applyWhen: When the Harness loads skills, tools or MCP servers the project's work never uses.
lastReviewed: 2026-12-07
selfAssessment: Does a new session load only the skills, tools and MCP servers your work needs?
related:
  - rules/context/stay-out-of-the-dumb-zone
---

Install only the skills, tools and MCP servers your work needs: what is installed takes context in every new session, before any task.

- What is installed loads every session.
- Unused skills and tools waste context.
- Measure a new session's context.
- Remove or turn off the rest.
- More room before the dumb zone.

## Why

![Before, a new session held 40,000 tokens: 25,000 we needed and 15,000 of skills and tools we never used. After removing them it holds 25,000, which leaves 15,000 tokens more for the session before the dumb zone, around 100,000 tokens.](/images/install-only-what-you-need.svg)

On one of our setups the Harness was loading skills for office documents, spreadsheets among them, while we worked on a virtual machine. All of that context is spent just by opening a new session. After removing what we did not need from the session start, a new session went from 40,000 tokens to 25,000.

With [the dumb zone](/rules/context/stay-out-of-the-dumb-zone/) starting around 100,000 tokens, that is a great win: 15,000 tokens back in every session. [Where context comes from](/basics/where-context-comes-from/) says what is in a session before the first message, and how each Harness shows it.

## Harness notes

Each Harness turns off what is installed in its own way.

- **Claude Code** (first-hand, 2.1.337): `skillOverrides` in the settings turned off the skills we did not use. From its documentation: `name-only` keeps a skill's name and drops its description, the `/skills` menu writes the setting, and a plugin's skills are out of its reach: `claude plugin disable` turns off the plugin. MCP tools load by name only until one is needed.
- **pi** (from its command help, 1.8.0): `pi config` turns on or off what each installed package brings. `--no-skills`, `--no-extensions` and `--no-mcp` start a session without them, and `--exclude-tools` drops single tools.
- **GitHub Copilot CLI** (from its command help, 1.0.117): `copilot skill disable` and `copilot mcp disable` turn one off without removing it, and `--disable-builtin-mcps` drops the MCP servers it ships with. `/context` counts MCP tools on a line of their own.

## Read more

- [Extend Claude with skills](https://code.claude.com/docs/en/skills): read this if you use Claude Code and need what each `skillOverrides` value does.
