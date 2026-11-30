// The Index, in the `llms.txt` convention: what an agent does first, then every
// published Concept, Journey and Rule once, with its apply-when line and the address
// of its plain text, grouped by type and a Rule by pillar. Section intros introduce
// the site to people, so the Index leaves them out; their plain text is published.
// A generated page, such as the self-assessment, is a task line, not a group entry.
import type { APIRoute } from 'astro';
import { generatedPages, indexLine, pillarName, plainTextAddress, publishedPages, questions, type IndexTask } from '../plain-text';

type Page = Awaited<ReturnType<typeof publishedPages>>[number];

/** A page's group in the Index, in order: a heading for each. */
const groupOf = (page: Page) => (page.data.type === 'rule' ? `Rules: ${pillarName(page)}` : page.data.type === 'journey' ? 'Journeys' : 'Basics');
const groupOrder = ['Basics', 'Journeys', 'Rules: Context', 'Rules: Workflows', 'Rules: Tools'];

/** What an agent does first, each shown only when there is a page to fetch for it. */
const tasks: IndexTask[] = [
	{
		task: '- Setting up a project for agentic coding? Find the Journey for its starting point, fetch it and follow its steps.',
		shown: ({ groups }) => groups.includes('Journeys'),
	},
	{
		task: '- Need advice for one situation? Find the Rule whose apply-when line matches it, and fetch it.',
		shown: ({ groups }) => groups.some((group) => group.startsWith('Rules')),
	},
	{ task: '- Need an idea a Rule or Journey relies on? Fetch it from Basics.', shown: ({ groups }) => groups.includes('Basics') },
	...Object.entries(generatedPages).map(([id, { task, shown }]) => ({ task: task(plainTextAddress(`/${id}/`)), shown })),
];

export const GET: APIRoute = async () => {
	const pages = await publishedPages();
	// Section intros and generated pages set no type, so no group lists them.
	const content = pages
		.filter((page) => page.data.type)
		.sort((a, b) =>
			(a.data.sidebar.order ?? Infinity) - (b.data.sidebar.order ?? Infinity) || a.id.localeCompare(b.id));
	const groups = groupOrder.filter((group) => content.some((page) => groupOf(page) === group));
	const sections = groups
		.map((group) => `## ${group}\n\n${content.filter((page) => groupOf(page) === group).map(indexLine).join('\n')}`);

	const site = { groups, questions: (await questions()).length };
	const home = pages.find((page) => page.id === 'index');
	const text = [
		`# ${home?.data.title ?? 'Index'}`,
		home?.data.description && `> ${home.data.description}`,
		'Fetch only the pages your task needs. Each line below links to a page as plain Markdown and says when to load it.',
		tasks.filter(({ shown }) => shown(site)).map(({ task }) => task).join('\n'),
		...sections,
	].filter(Boolean).join('\n\n');
	return new Response(`${text}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
