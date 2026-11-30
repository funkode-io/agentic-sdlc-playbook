---
type: rule
# Exactly one pillar: context, workflows or tools. Tie-break: about what is in the
# agent's window, context; about the order in which work happens, workflows; about
# what is installed, configured or run, tools. Save the file in that pillar's folder,
# src/content/docs/rules/<pillar>/.
pillar: context
title: The advice in a few words
# One sentence naming the project's or task's situation, which an agent can match as
# well as a person: "When the project has no instruction file", not how the reader feels.
applyWhen: When the project or the task is in the situation this Rule is for.
# The day someone last checked that the page still holds.
lastReviewed: 2026-11-25
# Optional. A yes/no question; "yes" means the project already follows this Rule.
# It is asked on the self-assessment, which links it to this Rule.
selfAssessment: Does the project already follow this advice?
# Optional. Rules in any pillar worth following from this one, by path under
# src/content/docs/ without the extension.
# related:
#   - rules/workflows/another-rule
# Only when the advice has not been applied first-hand. The url is optional.
# untried:
#   source: Where the advice comes from
#   url: https://example.com/
---

One sentence stating the advice.

- At most six bullets, six words.
- Most important first.
- Each a consideration to weigh.

## Why

Optional depth: why the advice holds, samples, diagrams, under headings of your choice. A reader who stops before this section still has the advice.

<!--
To mark a single claim Untried rather than the whole page, rename the file to .mdx,
delete this comment (MDX refuses HTML comments), add this line after the frontmatter:
  import Untried from '../../../../components/Untried.astro';
and place the mark right after the claim:
  The claim. <Untried source="Where it comes from" url="https://example.com/" />
-->

## Harness notes

Only where one Harness needs an extra step or behaves differently; drop the section otherwise. Name the Harness and say whether the note is first-hand or taken from its documentation.

- **Harness name** (first-hand): the extra step or difference.
- **Another Harness name** (from its documentation): the extra step or difference.

## Read more

- [Title of the source](https://example.com/): read this if you need the part of it that matters here.
