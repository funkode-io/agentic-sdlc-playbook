# Agentic SDLC Playbook

> Everything a developer needs to start working with coding agents, on any stack, and nothing more.

Read it at the address under **About** on this repository's page: each repository the Playbook is published from shows its own site there.

The Playbook is a small site of curated, opinionated advice for developers who want to work with coding agents, and for the agents working with them. It is built on three pillars:

- **Context**: what the agent knows.
- **Workflows**: repeatable processes for doing software work with agents.
- **Tools**: what the agent runs in and works with.

The words used here have precise meanings; see [GLOSSARY.md](GLOSSARY.md).

## How it is organised

The site has four sections, each a folder under `src/content/docs/`:

| Section | Folder | Holds |
|---|---|---|
| Start here | `start-here/` | How to use the Playbook |
| Basics | `basics/` | Concepts: one idea per page, no advice |
| Journeys | `journeys/` | A step-by-step path per starting point |
| Rules | `rules/context/`, `rules/workflows/`, `rules/tools/` | One piece of advice per page, in the folder of its pillar |

The home page is `src/content/docs/index.mdx`, and each folder's `index.md` (or `index.mdx`, where it needs a component) introduces its section. The sidebar is generated from the folders: a new page appears in its section without touching any configuration.

Every page carries metadata: an apply-when line, a last-reviewed date, and an Untried mark when the advice is not first-hand; a Rule also names its pillar. Start a new page from its template in `templates/`; [AGENTS.md](AGENTS.md) lists the fields. The build refuses a page with missing or wrong metadata.

Pages are Markdown, and MDX only where a page needs a rich component. Why: [ADR 0001](docs/adr/0001-markdown-source-html-for-humans-plain-text-for-agents.md). Decisions live in `docs/adr/`.

Link to another page with its root-relative address, such as `/rules/context/`, never with the site's base path; the build adds the base path.

A page's picture is an SVG in `public/images/`, drawn by its script in `diagrams/`: `make diagrams` redraws them all.

## For agents

An agent reads the Index first: `llms.txt` at the site's root, which says what to do first and lists every Concept, Journey and Rule with its apply-when line and the address of its plain text. Every page is plain Markdown at its own address with `.md` in place of the trailing slash, such as `rules/context.md` for `rules/context/`, and the home page is `index.md`. Both are static files: a plain HTTP request returns them, with no script to run. Both are generated from the pages' metadata, as are the table of Concepts on the Basics page, the tables of Rules on the Rules page and each pillar's, and the self-assessment (`rules/self-assessment/`, one question per Rule that declares one), so adding a page updates them.

## Run it locally

You need Node 24, pnpm (the version is pinned in `package.json`) and make.

```sh
make dev      # install, then serve the site at http://localhost:4321 and reload on change
make check    # install, build the site into dist/, run every check and the tests
              # (installs Chromium's headless shell for the one browser test)
```

`make check` fails when an internal link is broken or a page's metadata is missing or wrong.

## Propose a change

### With the capture skill

Open a coding agent in your clone and ask it to capture your note ("capture: …"). The `capture` skill (`.agents/skills/capture/`, symlinked from `.claude/skills/capture`; on Windows, clone with `-c core.symlinks=true`) looks for a page to extend before creating one, asks you why the advice holds, whether it is Untried and what differs per Harness, writes only from your answers, runs `make check` and opens a pull request on the remote you choose.

The Playbook is published from two repositories whose `main` branches stay the same commit. The skill checks that before opening a pull request, fast-forwards the lagging one after a merge from your machine with your own credentials, and stops if they have diverged or one has no `main`. In a clone with more than one remote, such as one that also has a personal fork, name the two once: `git config playbook.remotes "upstream enterprise"`. No automation holds a secret in one organisation with write access to the other.

### Without it

1. Branch from `main`.
2. Copy the page's template from `templates/` into its section folder and write the page, holding it against the principles in [AGENTS.md](AGENTS.md); prefer extending an existing page to adding one.
3. Run `make check` and make sure it passes.
4. Open a pull request.

Either way, every pull request builds the site and runs the checks, and a change is merged only after review.

Merges to `main` deploy the site to GitHub Pages wherever the repository's Pages settings deploy from GitHub Actions; elsewhere the site is built and checked but not deployed.

## Licence

The content (everything under `src/content/`) is licensed under [CC BY 4.0](LICENSE-CONTENT). The code that builds the site is licensed under the [MIT licence](LICENSE).
