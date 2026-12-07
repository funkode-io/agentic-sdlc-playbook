// What agents read: every published page as plain Markdown, at an address derived
// from the page's own (`/rules/context/foo/` → `/rules/context/foo.md`, the home
// page → `/index.md`), and the Index that lists them (`src/pages/llms.txt.ts`).
//
// The plain text is the page's Markdown source, headed by its metadata, so it
// carries the content and none of the site chrome. A component in an MDX page
// has no Markdown source: it shows as `components` below renders it, or else as
// its title, link and description only (ADR 0001: every component degrades it).
import { getCollection, getEntries, type CollectionEntry } from 'astro:content';

type Page = CollectionEntry<'docs'>;

/** The base path without its trailing slash: `/playbook`, or nothing when the site is at the root. */
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

// Absolute when the site's address is known, so an agent can fetch a link it copied.
const base = `${import.meta.env.SITE ? new URL(import.meta.env.SITE).origin : ''}${basePath}`;

/** The plain-text address of a page, from its root-relative address (`/rules/`). */
export const plainTextAddress = (route: string) =>
	`${base}${route === '/' ? '/index' : route.replace(/\/$/, '')}.md`;

/** A page's root-relative address, as content links to it. */
export const route = (page: Page) => (page.id === 'index' ? '/' : `/${page.id}/`);

/** A page's address in the built site, under the base path, for a link in a component. */
export const pageHref = (page: Page) => `${basePath}${route(page)}`;

/** A section intro is the home page's or a section or pillar folder's `index.md` or `index.mdx`. */
export const isIntro = (page: Page) =>
	/(^|\/)src\/content\/docs\/((start-here|basics|journeys|rules(\/(context|workflows|tools))?)\/)?index\.mdx?$/.test(page.filePath ?? '');

/** Every page the built site publishes, as Starlight decides it (drafts only in dev). */
export const publishedPages = () =>
	getCollection('docs', ({ data }) => import.meta.env.MODE !== 'production' || data.draft === false);

const pillarOrder = ['context', 'workflows', 'tools'];

/** The sidebar's order inside a folder: `sidebar.order`, then the file's name. Every list of pages follows it. */
export const inSidebarOrder = (a: Page, b: Page) =>
	(a.data.sidebar.order ?? Infinity) - (b.data.sidebar.order ?? Infinity) || a.id.localeCompare(b.id);

/** Every published page of one content type, by pillar and then as the sidebar lists them; a pillar's Rules given `pillar`. */
export const content = async (type: string, pillar?: string) =>
	(await publishedPages())
		.filter((page) => page.data.type === type && (!pillar || page.data.pillar === pillar))
		.sort((a, b) =>
			pillarOrder.indexOf(a.data.pillar!) - pillarOrder.indexOf(b.data.pillar!) || inSidebarOrder(a, b));

/** Every published Rule, by pillar and then as the sidebar lists them. */
export const rules = () => content('rule');

/** Every published Rule that declares a self-assessment question, in the order of `rules()`. */
export const questions = async () => (await rules()).filter((rule) => rule.data.selfAssessment);

/** What the self-assessment says while no Rule declares a question. */
export const noQuestions = 'No Rule declares a self-assessment question yet.';

/** What the Index knows when it picks its opening tasks. */
export type IndexSite = { groups: string[]; questions: number };

/** One of the Index's opening tasks, shown only when there is something to fetch for it. */
export type IndexTask = { task: string; shown: (site: IndexSite) => boolean };

/**
 * Pages built from other pages' metadata, by id: not content, so they set no type
 * and no Index group lists them. Each has a task line in the Index, shown when the
 * page has something to show. Adding one is a code change here, and a sidebar entry
 * in `astro.config.mjs`.
 */
export const generatedPages: Record<string, { task: (address: string) => string; shown: IndexTask['shown'] }> = {
	'rules/self-assessment': {
		task: (address) => `- Checking a project against the Rules? Fetch the [self-assessment](${address}), answer each question for the project, then fetch every gap: each Rule whose question you answered no or not sure.`,
		shown: ({ questions }) => questions > 0,
	},
};

/** A Markdown list item linking to a page's plain text, with its apply-when line. */
export const indexLine = (page: Page) =>
	`- [${page.data.title}](${plainTextAddress(route(page))}): ${page.data.applyWhen}`;

/** A content type or a pillar as readers see it: `Rule`, `Context`. */
export const capital = (word: string) => word[0]!.toUpperCase() + word.slice(1);

/** A Rule's pillar as readers see it: `Context`. */
export const pillarName = (rule: Page) => capital(rule.data.pillar!);

/**
 * Components that show as text in a page's plain text, by name, given the
 * component's attributes. A component that agents need to read, such as a
 * generated list of questions, adds its rendering here.
 */
const components: Record<string, (attrs: Record<string, string>) => Promise<string> | string> = {
	Untried: ({ source, url }) => `_(Untried. Source: ${url ? `[${source}](${url})` : source})_`,
	ContentTable: async ({ type, pillar }) => {
		const all = await content(type!, pillar);
		if (all.length === 0) return `No ${capital(type!)}s yet.`;
		const byPillar = type === 'rule' && !pillar;
		const cells = (...values: string[]) => `| ${values.join(' | ')} |`;
		const row = (page: Page) => [
			`[${page.data.title.replaceAll('|', '\\|')}](${plainTextAddress(route(page))})`,
			...(byPillar ? [pillarName(page)] : []),
			page.data.applyWhen.replaceAll('|', '\\|'),
		];
		const head = [capital(type!), ...(byPillar ? ['Pillar'] : []), 'Apply when'];
		return [cells(...head), cells(...head.map(() => '---')), ...all.map((page) => cells(...row(page)))].join('\n');
	},
	SelfAssessment: async () => {
		const all = await questions();
		if (all.length === 0) return noQuestions;
		return all.map((rule) =>
			`- ${rule.data.selfAssessment} Rule: [${rule.data.title}](${plainTextAddress(route(rule))})`).join('\n');
	},
};

/** A root-relative link to a page (`/rules/` or `/rules`) points at its plain text; a file's gets the base. */
const plainTextHref = (href: string) =>
	!href.startsWith('/') || href.startsWith('//') ? href
		: href.replace(/^[^#]*/, (path) =>
			(/\.\w+$/.test(path) ? base + path : plainTextAddress(path.endsWith('/') ? path : `${path}/`)));

/** Inline links and reference definitions; a footnote (`[^1]: /etc/ …`) is not a link. */
const plainTextLinks = (markdown: string) =>
	markdown.replace(/(\]\(|^\[[^\]^][^\]]*\]:\s*)(\/[^)\s]*)/gm, (_, before, href) => before + plainTextHref(href));

/** Any other component shows its title, as a link when it has one, and description. */
const anyComponent = ({ title, href, description }: Record<string, string>) =>
	!title ? '' : (href ? `[${title}](${plainTextHref(href)})` : `**${title}**`) + (description ? `: ${description}` : '');

/** A component's opening or self-closing tag, `<Name a="…" b='…' />`, with its attributes. */
const componentTag = /<([A-Z]\w*)((?:\s+\w+=(?:"[^"]*"|'[^']*'))*)\s*\/?>/g;
const attribute = /(\w+)=(?:"([^"]*)"|'([^']*)')/g;

/** A component's children, one tab in from its tags, which MDX does not keep. */
const componentBlock = /^(\t*)<([A-Z]\w*)(?:\s[^>\n]*)?(?<!\/)>\n([\s\S]*?)\n\1<\/\2>/gm;
const dedentChildren = (markdown: string): string =>
	markdown.replace(componentBlock, (block, indent: string, _name, children: string) =>
		block.replace(children, () => dedentChildren(children.replace(new RegExp(`^${indent}\\t`, 'gm'), indent))));

/** MDX prose shown as text: ESM blocks and comments go, components show as text. */
async function mdxProse(markdown: string) {
	// ESM only starts a block, and runs to the next blank line.
	markdown = dedentChildren(markdown
		.replace(/(^\s*|\n[ \t]*\n)(?:import|export)\s[\s\S]*?(?=\n[ \t]*\n|$)/g, '$1')
		.replace(/\{\/\*[\s\S]*?\*\/\}/g, ''));
	const rendered = await Promise.all(
		[...markdown.matchAll(componentTag)].map(([, name, attrs]) =>
			(components[name!] ?? anyComponent)(Object.fromEntries([...attrs!.matchAll(attribute)].map(([, k, d, s]) => [k, d ?? s!])))));
	let i = 0;
	// Closing tags go before the rendered text goes in, which may name one itself.
	return markdown.replace(/<\/[A-Z]\w*>/g, '').replace(componentTag, () => rendered[i++]!);
}

/** Fenced code (at any indent) and inline code, which the plain text keeps as written. */
const code = /^([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\2[ \t]*$|``[^`]*``|`[^`\n]*`/gm;

/** A page's Markdown source as agents read it; code is left as written. */
async function body(page: Page) {
	const kept: string[] = [];
	const mdx = page.filePath?.endsWith('.mdx');
	// Code is set aside while the prose around it is rewritten. In MDX, a fence that
	// is a component's child sits a tab in, which MDX drops, so the fence drops it too.
	let text = (page.body ?? '').replace(/\r\n?/g, '\n').replace(code, (match, indent?: string) => {
		kept.push(mdx && indent && /^\t+$/.test(indent) ? match.replace(new RegExp(`^${indent}`, 'gm'), '') : match);
		return `\0${kept.length - 1}\0`;
	});
	// HTML comments are notes for authors, which readers never see.
	text = plainTextLinks(text.replace(/<!--[\s\S]*?-->/g, ''));
	if (mdx) text = await mdxProse(text);
	return text.replace(/\n{3,}/g, '\n\n').replace(/\0(\d+)\0/g, (_, i) => kept[Number(i)]!).trim();
}

/** A page as plain Markdown: its title and metadata, then its content. */
export async function plainText(page: Page) {
	const { title, applyWhen, lastReviewed, untried, startingPoint, related } = page.data;
	const meta = [
		`Apply when: ${applyWhen}`,
		`Last reviewed: ${lastReviewed.toISOString().slice(0, 10)}`,
		untried && `Untried. Source: ${untried.url ? `[${untried.source}](${untried.url})` : untried.source}`,
		startingPoint && `Starting point: ${startingPoint}`,
	].filter(Boolean);
	const parts = [`# ${title}`, meta.join('\n'), await body(page)];
	// A missing related Rule fails the build on the page's HTML, naming the field.
	const relatedRules = (await getEntries(related ?? [])).filter((rule) => rule !== undefined);
	if (relatedRules.length > 0) parts.push(`## Related Rules\n\n${relatedRules.map(indexLine).join('\n')}`);
	return `${parts.filter(Boolean).join('\n\n')}\n`;
}
