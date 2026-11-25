---
status: accepted
---

# Markdown source, HTML for humans, plain text for agents

The Playbook has two readers: developers, who need rich and scannable pages, and agents, which need the same advice at the lowest token cost. We author every page once in Markdown, render it to HTML for humans, and expose the same page as plain text for agents, alongside an Index that lets an agent load only the pages its task needs. We did this because "HTML first" was proposed for both readers and the evidence only supports it for the human one.

## Considered Options

- **HTML as the source and the agent format.** Rejected. The recommendation it rests on ("The unreasonable effectiveness of HTML", a personal-opinion post from the Claude Code team, May 2026) is about what an agent *produces* for a human to review, and itself concedes that Markdown uses fewer tokens. No primary source recommends HTML as model input or for instruction files. The one benchmark found (TeleTables, arXiv 2601.04202, tables only) gives HTML a 0 to 2 point accuracy edge for about 42% more tokens.
- **Markdown only, no rich rendering.** Rejected. Human attention is as scarce as agent context; diagrams, tabs and comparisons carry more per second of reading than prose does.

## Consequences

- Pages stay plain Markdown wherever possible, and use rich components only where they earn it, because every component degrades the plain-text version.
- Agents must be able to get a page with nothing more than a plain HTTP request, since not every harness can browse.
- The site generator is replaceable: the content is Markdown files with metadata, and nothing in it depends on the generator beyond the optional components.
