// Prefixes root-relative links in Markdown and MDX with the site's base path.
//
// Content links to other pages as `/rules/context/`, whatever the base path is.
// The base path comes from the repository's Pages settings at build time, so it
// can't be written into the content. This plugin runs before the links validator,
// so the validator checks the links as readers will follow them.

// Our Card (src/components/Card.astro) takes an `href` too.
const linkComponents = new Set(['LinkCard', 'LinkButton', 'Card']);

/** @param {string} base */
export function baseLinks(base) {
	const prefix = `/${base.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');
	/** @param {unknown} url */
	const withBase = (url) =>
		typeof url === 'string' && url.startsWith('/') && !url.startsWith('//')
			? prefix + url.slice(1)
			: undefined;

	/** @type {(node: any, ctx: any) => void} */
	const link = (node, ctx) => {
		const url = withBase(node.url);
		if (url) ctx.setField(node, 'url', url);
	};
	/** @type {(node: any, ctx: any) => void} */
	const jsx = (node, ctx) => {
		if (node.name !== 'a' && !linkComponents.has(node.name)) return;
		const href = node.attributes.find((/** @type {any} */ a) => a.name === 'href');
		// `href={'/rules/'}` holds the address as a quoted string inside an expression.
		const quoted = /^(['"`])([^'"`$\\]*)\1$/.exec(href?.value?.value ?? '')?.[2];
		const url = withBase(quoted ?? href?.value);
		if (url) ctx.setAttribute(node, 'href', url);
	};

	return {
		name: 'base-links',
		link,
		image: link,
		// Reference-style links keep their address on the definition.
		definition: link,
		mdxJsxFlowElement: jsx,
		mdxJsxTextElement: jsx,
	};
}
