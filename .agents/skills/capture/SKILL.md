---
name: capture
description: Turn the author's raw note into a Playbook page and a pull request. Use when the author wants to capture what they learned working with agents, or to add or change a Concept, a Rule or a Journey step.
---

# Capture

A raw note goes in; a pull request with a checked page comes out. The content is the author's: every sentence of the draft traces to the note or to an answer the author gave in this session. Where the note leaves a gap, ask; general knowledge, however sure, never fills it.

Read [AGENTS.md](../../../AGENTS.md) first: the principles, the content model and the build. Use the words in [GLOSSARY.md](../../../GLOSSARY.md).

## 1. Take the note

Take the note as written; ask for it if the author gave none. Run the [remote check](#remote-check) and, on `level <commit>`, start a branch from that commit: `git switch -c capture/<short-name> <commit>`.

Done when you are on a new branch from the level `main`.

## 2. Search existing content

Search `src/content/docs/` for the note's subject: its key terms and their synonyms, in titles, apply-when lines and bodies. Read every page that turns up. Then propose one of:

- **Edit** a page the note corrects.
- **Extend** a page the note adds to.
- **New page**, only when no page's advice or idea covers the note.

Done when every page found has been read and the author has chosen.

## 3. Decide the type

- **Concept** (`basics/`): explains one idea and gives no advice.
- **Rule** (`rules/<pillar>/`): one piece of advice. Pick its pillar with the tie-break at the top of [templates/rule.md](../../../templates/rule.md).
- **Journey step**: a line in a Journey, as [templates/journey.md](../../../templates/journey.md) shows. When its Rule is missing, capture the Rule first and add the step after it.

A note that holds several pieces of advice is several Rules; ask which to capture first and take one per pull request.

Done when the author has agreed to the type, the pillar for a Rule, and the file.

## 4. Ask before drafting

Ask the author, in one message, and wait:

1. **Why** does it hold? What happened that taught it?
2. **Untried?** Is it first-hand? If not: the whole page or one claim (which one), and the source, with its address if it has one.
3. **Harness differences?** For each Harness that needs an extra step or behaves differently: the difference, and whether it is first-hand or from that Harness's documentation.

Where the note already answers one, quote that part back and ask the author to confirm it.

Done when the author has answered all three. Drafting starts after this, never before.

## 5. Draft and check

Copy the type's template from `templates/` to the chosen file, or open the page being changed, and write from the note and the answers. Then check the draft against each principle in AGENTS.md, fix it until every check passes, and show the author the six results:

1. **Honest evidence:** each claim is first-hand by the author's answer, or marked Untried with its source, the whole page or one claim, as AGENTS.md's content model says.
2. **Most important first:** the opening sentence states the advice, or the idea for a Concept; bullets run from most to least important.
3. **Sentence, then 6 by 6, then depth:** a Rule keeps the body shape of `templates/rule.md`; count the words of every bullet.
4. **Any stack, any Harness:** the advice holds on any language and stack; what one Harness needs lives only in its Harness note.
5. **Link, don't teach:** what a source already explains is a link with a "read this if…" clause, not a summary of it.
6. **No project or company named; a product only as a mention:** no project, company, client or colleague, including those in the author's note. The advice holds without any one product: the title, the apply-when line, the opening sentence and the bullets name none. A product is named only where the page needs it as evidence or an example: a Harness in its own Harness note, the product a measurement was made on, and the source of an Untried mark or a read-more link.

Done when all six pass and every sentence traces to the note or an answer; cut any sentence that does not.

## 6. Fill the metadata

The template's comments explain each field; remove them from the page.

- `applyWhen`: one sentence, starting "When", naming the reader's situation.
- `lastReviewed`: today's date, on a changed page too.
- For a Rule, propose a `selfAssessment` question and `related` Rules found in step 2's search; the author keeps or drops each.

Run `make check`.

Done when it passes with no metadata edited by the author.

## 7. Open the pull request

1. Run the [remote check](#remote-check) again; go on only on `level`.
2. Commit on the capture branch, with a message naming the page and what changed.
3. Ask the author which remote to open the pull request on, push the branch there and open it against `main`: `gh pr create --repo <host>/<owner>/<repo> --base main`, taking the host, owner and repository from that remote's address (`git remote get-url <remote>`). The body states the note's subject, the type and pillar, the six results and what is Untried.

Done when the author has the pull request's address.

## 8. After the merge

When the author says the pull request is merged, in this session or a later one, run the remote check with `--sync` to fast-forward the other remote's `main` to the merge.

Done when it prints `level`.

## Remote check

`sh .agents/skills/capture/level-remotes.sh [--sync]` compares `main` on the two remotes the Playbook is published from; its header says which remotes it picks. A clone with several remotes needs `git config playbook.remotes "<remote> <remote>"` naming the two publishing ones, never a personal fork: on `stop: several remotes…`, ask the author which two and set it. It prints one line:

| Line | Then |
|---|---|
| `level <commit>` | Go on. |
| `lagging: …` | Run it with `--sync`, which fast-forwards the lagging `main`, and go on when it prints `level`. |
| `diverged: …` | Stop and show the line to the author. Levelling diverged mains is the author's decision. |
| `stop: …` | Stop and show the line to the author. |

Levelling runs here, with the author's own credentials. It stays a local step: no automation holds a secret in one organisation with write access to the other.
