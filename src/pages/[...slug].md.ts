// Every published page as plain Markdown, at its own address with `.md` in place of
// the trailing slash: `/rules/context/foo/` → `/rules/context/foo.md`, `/` → `/index.md`.
import type { APIRoute, GetStaticPaths } from 'astro';
import { plainText, publishedPages } from '../plain-text';

export const getStaticPaths = (async () =>
	(await publishedPages()).map((page) => ({ params: { slug: page.id }, props: { page } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
	new Response(await plainText(props.page), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
