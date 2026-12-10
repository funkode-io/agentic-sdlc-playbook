# Agentic SDLC Playbook

Shared language for a curated body of advice that helps developers, and the agents working with them, build software with coding agents on any tech stack.

## Language

**Playbook**:
The curated, opinionated body of advice on agentic software development that this repository publishes.
_Avoid_: Wiki, handbook, guide

**Pillar**:
One of the three areas every piece of advice belongs to: Context, Workflows or Tools.
_Avoid_: Category, topic, section

**Context**:
The pillar about what the agent knows: the right amount of the right information, neither too much nor too little.
_Avoid_: Prompting, knowledge base

**Workflows**:
The pillar about repeatable processes for doing software work with agents, repeatable so they can be measured and improved.
_Avoid_: Process, methodology

**Tools**:
The pillar about what the agent runs in and works with: harnesses, their extensions, and the setup that lets several agents work at once.
_Avoid_: Tooling, stack

**Concept**:
A short explanation of one idea a developer must understand before working with agents.
_Avoid_: Explainer, theory, background

**Rule**:
One piece of advice, belonging to one pillar, that a developer must consider to work effectively with agents.
_Avoid_: Tip, best practice, guideline, lesson

**Journey**:
A step-by-step path from one starting point to a project fully set up for agentic coding.
_Avoid_: Tutorial, course, guide, path

**Section intro**:
The short page that opens a section of the site and says what the section holds; it is navigation, not content, and is never a Concept, a Rule or a Journey.
_Avoid_: Overview page, landing page, index page

**Generated page**:
A page whose body is built from other pages' metadata rather than written, such as the self-assessment; like a section intro it is not content, and is never a Concept, a Rule or a Journey.
_Avoid_: Tool page, app, widget

**Starting point**:
The state of the reader's project when they begin a journey: new, existing without context, or existing with context. The team Journey starts from a project one developer has already set up.
_Avoid_: Scenario, maturity level

**Self-assessment**:
The set of questions that opens the journey for a project that already has context, pointing the reader to the rules that fill their gaps without grading them.
_Avoid_: Audit, maturity score

**Gap**:
A Rule whose self-assessment question the reader answered no or not sure; the brief the self-assessment copies lists only gaps.
_Avoid_: Failure, finding, weakness

**Dumb zone**:
The stretch of a session, once its context has filled past a point, where the agent's work degrades: it does what nobody asked or forgets its rules.
_Avoid_: Context limit, full context

**Workflow**:
The same steps, in the same order, for one kind of work; each step ends in something written that the next step starts from.
_Avoid_: Pipeline, process

**Untried**:
The mark on advice we read or heard but have not yet applied ourselves; unmarked advice is first-hand.
_Avoid_: Reported, unverified, experimental, evidence level

**Apply-when line**:
The one sentence on every page stating the situation in which a reader, human or agent, should load it.
_Avoid_: Description, summary, trigger

**Index**:
The list of every Concept, Journey and Rule with its apply-when line, which an agent reads first to load only what its task needs; Section intros introduce the site to people and are left out.
_Avoid_: Sitemap, table of contents, landing document

**Harness note**:
A remark inside a rule stating the extra step or difference one specific harness needs.
_Avoid_: Vendor guide, tool page

**Agent**:
A model that works in a loop, choosing and running actions on a codebase until a task is done; distinct from the model alone, which only answers.
_Avoid_: AI, bot, assistant, LLM

**Harness**:
The program that turns a model into an agent by giving it a loop, tools and access to a project.
_Avoid_: Agent CLI, coding assistant, IDE plugin
