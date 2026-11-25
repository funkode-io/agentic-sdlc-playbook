# Agentic SDLC Playbook

This repository is the Playbook: a site of advice for developers working with coding agents, built with Astro Starlight. Pages live in `src/content/docs/`, one folder per section (`start-here`, `basics`, `journeys`, `rules/context`, `rules/workflows`, `rules/tools`). [README.md](README.md) explains the layout.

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

```sh
pnpm install --frozen-lockfile
pnpm build
```

`pnpm build` builds the site and runs every check; it fails on a broken internal link. Run it before opening a pull request; CI runs the same command (`.github/workflows/site.yml`).

- Link to pages with root-relative addresses (`/rules/context/`), never with the base path.
- Add a page by adding a file to its section folder; do not edit the sidebar in `astro.config.mjs`.
- Dependencies are pinned to exact versions; keep them that way.
