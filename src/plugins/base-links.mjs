// Prefixes root-relative links in Markdown and MDX with the site's base path.
//
// Content links to other pages as `/rules/context/`, whatever the base path is.
// The base path comes from the repository's Pages settings at build time, so it
// can't be written into the content. This plugin runs before the links validator,
// so the validator checks the links as readers will follow them.

const linkComponents = new Set(['LinkCard', 'LinkButton']);

/** @param {string} base */
export function baseLinks(base) {
	const prefix = base.endsWith('/') ? base : `${base}/`;
	/** @param {unknown} url */
	const withBase = (url) =>
		typeof url === 'string' && url.startsWith('/') && !url.startsWith('//')
			? prefix + url.slice(1)
			: undefined;

	return {
		name: 'base-links',
		/** @type {(node: any, ctx: any) => void} */
		link(node, ctx) {
			const url = withBase(node.url);
			if (url) ctx.setField(node, 'url', url);
		},
		/** @type {(node: any, ctx: any) => void} */
		mdxJsxFlowElement(node, ctx) {
			if (!linkComponents.has(node.name)) return;
			const href = node.attributes.find((/** @type {any} */ a) => a.name === 'href');
			const url = withBase(href?.value);
			if (url) ctx.setAttribute(node, 'href', url);
		},
	};
}
