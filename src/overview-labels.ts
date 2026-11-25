// Section intros are labelled "Overview" in the sidebar, under their section's
// name. In the previous and next links that word stands alone and says nothing,
// so those links show the section's name instead.
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

type Entry = { type: string; label: string; href?: string; entries?: Entry[] };

/** The label of the innermost sidebar group holding the link to `href`. */
const sectionOf = (href: string, entries: Entry[], section?: string): string | undefined => {
	for (const entry of entries) {
		const found = entry.entries ? sectionOf(href, entry.entries, entry.label) : undefined;
		if (found) return found;
		if (entry.href === href) return section;
	}
};

export const onRequest = defineRouteMiddleware(({ locals }) => {
	const { sidebar, pagination } = locals.starlightRoute;
	for (const side of ['prev', 'next'] as const) {
		const link = pagination[side];
		if (link?.label !== 'Overview') continue;
		// A copy, because the same link object is also the sidebar's entry.
		pagination[side] = { ...link, label: sectionOf(link.href, sidebar as Entry[]) ?? link.label };
	}
});
