// The Index, in the `llms.txt` convention: what an agent does first, then every
// published Concept, Journey and Rule once, with its apply-when line and the address
// of its plain text, grouped by type and a Rule by pillar. Section intros introduce
// the site to people, so the Index leaves them out; their plain text is published.
import type { APIRoute } from 'astro';
import { indexLine, isIntro, pillarName, publishedPages } from '../plain-text';

type Page = Awaited<ReturnType<typeof publishedPages>>[number];

/** A page's group in the Index, in order: a heading for each. */
const groupOf = (page: Page) => (page.data.type === 'rule' ? `Rules: ${pillarName(page)}` : page.data.type === 'journey' ? 'Journeys' : 'Basics');
const groupOrder = ['Basics', 'Journeys', 'Rules: Context', 'Rules: Workflows', 'Rules: Tools'];

/** What an agent does first, by the group it starts from; shown only when that group has pages. */
const tasks = [
	['Journeys', '- Setting up a project for agentic coding? Find the Journey for its starting point, fetch it and follow its steps.'],
	['Rules', '- Need advice for one situation? Find the Rule whose apply-when line matches it, and fetch it.'],
	['Basics', '- Need an idea a Rule or Journey relies on? Fetch it from Basics.'],
] as const;

export const GET: APIRoute = async () => {
	const pages = await publishedPages();
	const content = pages
		.filter((page) => !isIntro(page))
		.sort((a, b) =>
			(a.data.sidebar.order ?? Infinity) - (b.data.sidebar.order ?? Infinity) || a.id.localeCompare(b.id));
	const groups = groupOrder.filter((group) => content.some((page) => groupOf(page) === group));
	const sections = groups
		.map((group) => `## ${group}\n\n${content.filter((page) => groupOf(page) === group).map(indexLine).join('\n')}`);

	const home = pages.find((page) => page.id === 'index');
	const text = [
		`# ${home?.data.title ?? 'Index'}`,
		home?.data.description && `> ${home.data.description}`,
		'Fetch only the pages your task needs. Each line below links to a page as plain Markdown and says when to load it.',
		tasks.filter(([start]) => groups.some((group) => group.startsWith(start))).map(([, line]) => line).join('\n'),
		...sections,
	].filter(Boolean).join('\n\n');
	return new Response(`${text}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
