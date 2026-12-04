# Agentic SDLC Playbook

This repository is the Playbook: a site of advice for developers working with coding agents, built with Astro Starlight. Pages live in `src/content/docs/`, one folder per section (`start-here`, `basics`, `journeys`, `rules`); inside `rules`, one folder per pillar (`rules/context`, `rules/workflows`, `rules/tools`). [README.md](README.md) explains the layout.

## Principles

Hold every change to content against these six:

1. **Honest evidence:** first-hand, or marked Untried.
2. **Most important first.**
3. **Sentence, then 6 by 6, then depth:** at most six bullets, at most six words each.
4. **Any stack, any Harness.**
5. **Link, don't teach.**
6. **No project or company named; a product only as a mention.**

Never invent a Concept, a Rule or a Journey step to fill space.

## Content model

Only three content types are published: a Concept in `basics/`, a Rule in `rules/<pillar>/` and a Journey in `journeys/`. Start every page from its template, [templates/concept.md](templates/concept.md), [templates/rule.md](templates/rule.md) or [templates/journey.md](templates/journey.md); the comments in each explain its fields and body shape. A section or pillar folder's `index.md` or `index.mdx` (and the home page) is a section intro: it introduces the section, is not content and sets no `type`. The self-assessment, `rules/self-assessment.mdx`, is a generated page: its questions come from the Rules' `selfAssessment`, it is not content and sets no `type`; generated pages are declared by id, with their Index task, in `src/plain-text.ts`.

| Field | On | Value |
|---|---|---|
| `title`, `applyWhen`, `lastReviewed` | every page | required; `lastReviewed` is a date, `2026-11-25` |
| `untried` | every page | `source` and an optional `url`, when the page is not first-hand |
| `type` | every page but section intros and generated pages | `concept`, `rule` or `journey` |
| `pillar` | Rule | required: `context`, `workflows` or `tools`, matching the Rule's folder |
| `selfAssessment` | Rule | optional yes/no question; "yes" means the Rule is followed |
| `related` | Rule | optional list of other Rules by id, `rules/workflows/some-rule` |
| `startingPoint` | Journey | required: the state of the project when the reader begins |

Write `applyWhen` as one sentence naming the project's or task's situation ("When the project has no instruction file"), not the reader's feelings: it is the page's line in the Index, which agents match against their task.

To mark a single claim Untried, make the page MDX and put `<Untried source="…" url="…" />` right after the claim; the Rule template shows how. The build fails on a page that breaks the model, naming the page and the field: the schema is in `src/content.config.ts`, and the checks that need a page's folder are in `src/route-middleware.ts`.

## Index and plain text

The site publishes the Index at `/llms.txt` under its base path, in the `llms.txt` convention: what an agent does first, then every published Concept, Journey and Rule once, grouped by type and a Rule by pillar, with its apply-when line and the address of its plain text. Section intros are left out of the Index; their plain text is published like any page's. The self-assessment is linked from a task line once a Rule declares a question, and never listed in a group. A page's plain text is at its own address with `.md` in place of the trailing slash (`/rules/context/foo/` → `/rules/context/foo.md`; the home page is `/index.md`). Both, and the tables of Concepts on `/basics/` and of Rules on `/rules/` and each pillar's overview, are generated from page metadata by `src/plain-text.ts` and `src/pages/`; never write them by hand.

A page's plain text is its Markdown source under its metadata. A component in an MDX page shows only its `title`, `href` and `description` there, unless `components` in `src/plain-text.ts` gives it a rendering of its own; a component agents need to read gets one.

## Capturing content and skills

- Add or change a Concept, a Rule or a Journey step with the [capture](.agents/skills/capture/SKILL.md) skill; it ends in a pull request.
- A skill lives in `.agents/skills/<name>/`, with a relative symlink from `.claude/skills/<name>` to `../../.agents/skills/<name>`. On Windows, git needs `core.symlinks` enabled.
- Write a skill as ordered steps, each ending on a "Done when" the agent can check. State what to do, and point to this file, a template or the code rather than restating it.

## Vocabulary and decisions

- Use the terms in [GLOSSARY.md](GLOSSARY.md) and avoid the words it lists under _Avoid_.
- Read the decisions in [docs/adr/](docs/adr/) before changing how content is written or published.

## Build and check

`make check` builds the site under a base path, then runs the tests, the same target CI runs. `make dev` serves it. The build fails on a broken internal link or a page that breaks the content model; the tests build fixture sites from `tests/fixtures/` and check what a reader receives, and run the capture skill's remote check against scratch repositories. One test drives the fixture site in Chromium's headless shell, which `make check` installs.

- Fixture pages live in `tests/fixtures/` and never in `src/content/docs/`; a test copies them into a build of its own. A new check of the site asserts on built pages, not on the code that builds them.
- Link to pages with root-relative addresses (`/rules/context/`), never with the base path; the build adds it.
- Link with Markdown links, or a `LinkCard`, `LinkButton` or `Card` (from `src/components/Card.astro`, which adds `href`) on its own line with a plain string `href`: the link check sees only those. Raw HTML and frontmatter links get no base path and fail the check.
- Add a page by adding a file to its section folder; do not edit the sidebar in `astro.config.mjs`. Only a generated page is listed there by hand.
- A picture is drawn by its script in `diagrams/` and saved in `public/images/` under the script's name; a page shows it with `![…](/images/<name>.svg)`. Change the script, run `make diagrams`, and commit the script and the SVG together; never edit an SVG by hand. A picture draws only what its page already says, and its alt text says the same for agents.
