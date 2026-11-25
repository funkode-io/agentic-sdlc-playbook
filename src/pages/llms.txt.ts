// The Index, in the `llms.txt` convention: every published page once, with its
// apply-when line and the address of its plain text, one section per folder.
import type { APIRoute } from 'astro';
import { indexLine, isIntro, publishedPages } from '../plain-text';

/** Folders in sidebar order; any other folder follows, alphabetically. */
const folderOrder = ['', 'start-here', 'basics', 'journeys', 'rules', 'rules/context', 'rules/workflows', 'rules/tools'];
const rank = (folder: string) => (folderOrder.indexOf(folder) + 1 || folderOrder.length + 1);

export const GET: APIRoute = async () => {
	const pages = await publishedPages();
	/** The folder a page is listed under: an intro's own, any other page's parent. */
	const folderOf = (page: (typeof pages)[number]) =>
		page.id === 'index' ? '' : isIntro(page) ? page.id : page.id.replace(/\/?[^/]+$/, '');
	const folders = [...new Set(pages.map(folderOf))]
		.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));

	const sections = folders.map((folder) => {
		const listed = pages
			.filter((page) => folderOf(page) === folder)
			.sort((a, b) =>
				Number(isIntro(b)) - Number(isIntro(a)) ||
				(a.data.sidebar.order ?? Infinity) - (b.data.sidebar.order ?? Infinity) ||
				a.id.localeCompare(b.id));
		const intro = listed.find(isIntro);
		const heading = folder === '' ? 'Home' : (intro?.data.title ?? folder);
		return `## ${heading}\n\n${listed.map(indexLine).join('\n')}`;
	});

	const home = pages.find((page) => page.id === 'index');
	const text = [
		`# ${home?.data.title ?? 'Index'}`,
		home?.data.description && `> ${home.data.description}`,
		'Read this Index first, then fetch only the pages your task needs. Each line links to a page as plain Markdown and says when to load it.',
		...sections,
	].filter(Boolean).join('\n\n');
	return new Response(`${text}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
