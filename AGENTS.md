# Agentic SDLC Playbook

This repository is the Playbook: a site of advice for developers working with coding agents, built with Astro Starlight. Pages live in `src/content/docs/`, one folder per section (`start-here`, `basics`, `journeys`, `rules`); inside `rules`, one folder per pillar (`rules/context`, `rules/workflows`, `rules/tools`). [README.md](README.md) explains the layout.

## Principles

Hold every change to content against these six:

1. **Honest evidence:** first-hand, or marked Untried.
2. **Most important first.**
3. **Sentence, then 6 by 6, then depth:** at most six bullets, at most six words each.
4. **Any stack, any Harness.**
5. **Link, don't teach.**
6. **No project, product or company named.**

Never invent a Concept, a Rule or a Journey step to fill space.

## Vocabulary and decisions

- Use the terms in [GLOSSARY.md](GLOSSARY.md) and avoid the words it lists under _Avoid_.
- Read the decisions in [docs/adr/](docs/adr/) before changing how content is written or published.

## Build and check

`make check` builds the site under a base path and runs every check, the same target CI runs. `make dev` serves it.

- Link to pages with root-relative addresses (`/rules/context/`), never with the base path; the build adds it.
- Link with Markdown links, or a `LinkCard` or `LinkButton` on its own line with a plain string `href`: the link check sees only those. Raw HTML and frontmatter links get no base path and fail the check.
- Add a page by adding a file to its section folder; do not edit the sidebar in `astro.config.mjs`.
