// Checks the content model needs a page's place in the tree for, which the schema
// in `content.config.ts` cannot see. A failed check fails the build, naming the
// page and the field.
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { getEntry } from 'astro:content';
import { generatedPages, isIntro as isSectionIntro } from './plain-text';

export const onRequest = defineRouteMiddleware(async ({ locals }) => {
	const { entry } = locals.starlightRoute;
	// The 404 page is Starlight's, not content.
	if (entry.id === '404') return;
	const path = entry.filePath.replace(/^.*?src\/content\/docs\//, '');
	const { type, pillar, related, description, applyWhen } = entry.data;
	const fail = (field: string, message: string) => {
		throw new Error(`${entry.filePath}: ${field}: ${message}`);
	};

	// Without a description of its own, the apply-when line describes the page in
	// search results and link previews, instead of the site's tagline.
	if (!description)
		for (const { attrs } of locals.starlightRoute.head)
			if (attrs?.name === 'description' || attrs?.property === 'og:description') attrs.content = applyWhen;

	// Section intros are the `index.md` or `index.mdx` of the home page and the section
	// and pillar folders, and generated pages are built from other pages' metadata;
	// neither is content. Every other page is a Concept, a Rule or a Journey, in the
	// folder of its type (a Rule in its pillar's folder).
	const noType = isSectionIntro(entry) ? 'A section intro' : Object.hasOwn(generatedPages, entry.id) ? 'A generated page' : undefined;
	if (noType && type) fail('type', `${noType} has no content type.`);
	if (!noType && !type) fail('type', 'Required: concept, rule or journey.');
	const folder = { concept: 'basics', journey: 'journeys', rule: `rules/${pillar}` };
	if (type && !path.startsWith(`${folder[type]}/`)) {
		const field = type === 'rule' ? 'pillar' : 'type';
		fail(field, `A page with this ${field} lives in ${folder[type]}/.`);
	}

	for (const { id } of related ?? []) {
		const rule = await getEntry('docs', id);
		if (rule?.data.type !== 'rule') fail('related', `"${id}" is not a Rule.`);
		// A draft may relate to another draft: neither is published.
		if (rule?.data.draft && !entry.data.draft) fail('related', `"${id}" is a draft, so it is not published.`);
	}

	// Plain Markdown drops an inline Untried mark without a trace; only MDX renders it.
	// Code samples and HTML comments (the Rule template has one) may still show it.
	const prose = (entry.body ?? '').replace(/<!--[\s\S]*?-->|```[\s\S]*?```|`[^`\n]*`/g, '');
	if (!path.endsWith('.mdx') && /<Untried\b/.test(prose)) fail('Untried', 'An inline mark only renders in a page saved as .mdx.');
});
