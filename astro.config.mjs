// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import { baseLinks } from './src/plugins/base-links.mjs';

// CI sets both from the repository's Pages settings; locally the site is served from `/`.
const site = process.env.SITE || undefined;
const base = process.env.BASE_PATH || '/';

const vision =
	'Everything a developer needs to start working with coding agents, on any stack, and nothing more.';

/** A sidebar group listing every page in one content folder. */
const folder = (/** @type {string} */ label, /** @type {string} */ directory) => ({
	label,
	items: [{ autogenerate: { directory } }],
});

export default defineConfig({
	site,
	base,
	markdown: {
		processor: satteri({ mdastPlugins: [baseLinks(base)] }),
	},
	integrations: [
		starlight({
			title: 'Agentic SDLC Playbook',
			description: vision,
			// An open book on three pillars. One colour reads on light and dark; the
			// same mark is the favicon, public/favicon.svg, Starlight's default path.
			logo: { src: './src/assets/logo.svg' },
			// Sections and Rules groups are fixed here; the pages inside them come from
			// their folders, so adding a page never touches this file. Only a generated
			// page (`generatedPages` in src/plain-text.ts) is listed here by hand.
			sidebar: [
				folder('Start here', 'start-here'),
				folder('Basics', 'basics'),
				folder('Journeys', 'journeys'),
				{
					label: 'Rules',
					items: [
						{ slug: 'rules' },
						// A generated page, built from the Rules' questions; not in a pillar.
						{ slug: 'rules/self-assessment' },
						folder('Context', 'rules/context'),
						folder('Workflows', 'rules/workflows'),
						folder('Tools', 'rules/tools'),
					],
				},
			],
			// The content model: last-reviewed date, Untried mark, starting point and
			// related Rules shown on the page; checks the schema cannot express.
			components: {
				LastUpdated: './src/components/LastUpdated.astro',
				MarkdownContent: './src/components/MarkdownContent.astro',
				PageTitle: './src/components/PageTitle.astro',
			},
			customCss: ['./src/styles/custom.css'],
			routeMiddleware: ['./src/overview-labels.ts', './src/route-middleware.ts'],
			plugins: [starlightLinksValidator({ components: [['Card', 'href']] })],
		}),
	],
});
