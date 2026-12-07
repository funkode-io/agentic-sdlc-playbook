// Checks the content model on the built site: what a reader receives, and whether
// the build refuses a page. The site is built as it deploys, and again from copies
// of `src/` with fixture pages added to their content, in `.test-builds/`, so
// fixtures never reach `src/content/docs/` or the deployed site. One check drives
// the built fixture site in a browser (Chromium's headless shell, which `make check`
// installs).

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, relative } from 'node:path';
import { after, afterEach, before, beforeEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const repo = fileURLToPath(new URL('..', import.meta.url));
const fixtures = join(repo, 'tests/fixtures');
const docs = 'src/content/docs';
// Inside the project, so that Astro resolves the copies like the real `src/`.
const scratch = join(repo, '.test-builds');
rmSync(scratch, { recursive: true, force: true });
after(() => rmSync(scratch, { recursive: true, force: true }));

/** Every file under `dir`, as paths relative to it. */
const files = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true })
	.filter((entry) => entry.isFile())
	.map((entry) => relative(dir, join(entry.parentPath, entry.name)));

/**
 * Builds the site as it deploys, or, given pages, a copy of `src/` with those pages
 * added to its content folder.
 * @param {string} name
 * @param {Record<string, string>} [pages] content-relative path → source file
 * @param {Record<string, string>} [env]
 */
function build(name, pages, env = {}) {
	const dir = join(scratch, name);
	let args = ['--outDir', join(dir, 'dist')];
	if (pages) {
		cpSync(join(repo, 'src'), join(dir, 'src'), { recursive: true });
		for (const [path, source] of Object.entries(pages)) cpSync(source, join(dir, docs, path));
		args = ['--config', 'tests/astro.config.mjs'];
	}
	const astro = join(repo, 'node_modules/astro/bin/astro.mjs');
	const result = spawnSync(process.execPath, [astro, 'build', ...args], {
		cwd: repo,
		encoding: 'utf8',
		// The tests choose the site address and base path; CI's own must not leak in.
		env: { ...process.env, SITE: '', BASE_PATH: '', ...env, TEST_BUILD: dir, FORCE_COLOR: '0', NO_COLOR: '1' },
	});
	return { ok: result.status === 0, output: result.stdout + result.stderr, out: join(dir, 'dist') };
}

/** HTML text with its entities decoded. */
const decode = (html) => html
	.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** A built page as a reader receives it: its HTML and its visible text. */
function page(out, route) {
	const file = join(out, route, 'index.html');
	assert.ok(existsSync(file), `${route} is not in the built site`);
	const html = readFileSync(file, 'utf8');
	const text = decode(html
		.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
		.replace(/<[^>]+>/g, ' '))
		.replace(/\s+/g, ' ');
	return { html, text };
}

/** The route of every page in a built site, except the 404 page. */
const routes = (out) => files(out)
	.filter((file) => file.endsWith('index.html'))
	.map((file) => `/${file.replace(/index\.html$/, '')}`);

/** Content types a browser needs; plain-HTTP checks read the body whatever its type. */
const contentTypes = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

/**
 * Serves a built site under its base path, as a static host does, on `origin`;
 * a folder serves its `index.html`.
 */
async function serve(out, base) {
	const server = createServer((req, res) => {
		const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname.slice(base.length));
		const file = join(out, path.endsWith('/') ? `${path}index.html` : path);
		const inside = req.url.startsWith(`${base}/`) && file.startsWith(`${out}/`);
		if (!inside || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end();
		const type = contentTypes[file.slice(file.lastIndexOf('.'))];
		res.writeHead(200, type ? { 'Content-Type': type } : {}).end(readFileSync(file));
	});
	await new Promise((resolve) => server.listen(0, 'localhost', resolve));
	return { origin: `http://localhost:${server.address().port}`, close: () => server.close() };
}

/** Fetches `path` (under the base) from a built site with a plain HTTP request: no browser, no script. */
async function get(out, base, path) {
	const server = await serve(out, base);
	try {
		const response = await fetch(`${server.origin}${path}`);
		assert.equal(response.status, 200, `${path} is not served`);
		return await response.text();
	} finally {
		server.close();
	}
}

/** The Index's lines: each page's title, plain-text address and apply-when line. */
const indexEntries = (index) => [...index.matchAll(/^- \[(.+)\]\((\S+)\): (.*)$/gm)]
	.map(([, title, address, applyWhen]) => ({ title, address, applyWhen }));

/** The page route a plain-text address stands for: `/base/rules.md` → `/rules/`. */
const routeOf = (address, base) => {
	const path = address.slice(base.length).replace(/\.md$/, '/');
	return path === '/index/' ? '/' : path;
};

/** The home page and the section and pillar overviews: the Index leaves them out. */
const intros = ['/', '/start-here/', '/basics/', '/journeys/', '/rules/', '/rules/context/', '/rules/workflows/', '/rules/tools/'];

/** The self-assessment, a generated page: an Index task links it, no group lists it. */
const selfAssessmentId = 'rules/self-assessment';
const selfAssessment = { id: selfAssessmentId, route: `/${selfAssessmentId}/`, text: `/${selfAssessmentId}.md` };

/** The link to the self-assessment's plain text, under the base path, which its Index task carries. */
const selfAssessmentLink = (base) => `[self-assessment](${base}${selfAssessment.text})`;

/** The Index's opening tasks, each shown when it has something to fetch: `Setting up a project?`. */
const indexTasks = (index) => [...index.matchAll(/^- ([^[].*?\?)/gm)].map(([, task]) => task);

/** The Index's group headings, in order. */
const indexGroups = (index) => [...index.matchAll(/^## (.+)$/gm)].map(([, heading]) => heading);

/**
 * Checks what an agent receives from a built site: the Index, which lists every
 * Concept, Journey and Rule, and every page's plain text, section intros included.
 */
async function checkAgentOutputs(out, base) {
	const index = await get(out, base, `${base}/llms.txt`);
	assert.match(index, /^# .+\n\n> .+\n\n.+\n\n- .+\?/, 'the Index opens with its title and summary, then what to do first');
	const entries = indexEntries(index);
	const content = routes(out).filter((route) => !intros.includes(route) && route !== selfAssessment.route);
	assert.deepEqual(entries.map(({ address }) => routeOf(address, base)).sort(), content.sort(),
		'the Index lists every Concept, Journey and Rule exactly once, and no section intro');
	const listed = new Map(entries.map((entry) => [routeOf(entry.address, base), entry]));

	for (const route of routes(out)) {
		const address = `${base}${route === '/' ? '/index' : route.slice(0, -1)}.md`;
		const title = decode(page(out, route).html.match(/<h1[^>]*>([^<]*)<\/h1>/)[1]);
		const text = await get(out, base, address);
		assert.ok(text.startsWith(`# ${title}\n`), `${address} does not open with its title`);
		const entry = listed.get(route);
		if (entry) {
			assert.equal(entry.title, title, route);
			assert.ok(entry.address.startsWith(`${base}/`), `${entry.address} does not honour the base path`);
			assert.ok(entry.applyWhen.trim(), `${address} has no apply-when line in the Index`);
			assert.ok(text.includes(`Apply when: ${entry.applyWhen}`), `${address} lacks its apply-when line`);
		}
		// Code may show a tag, such as `Vec<u8>`; prose may not.
		const prose = text.replace(/```[\s\S]*?```|`[^`\n]*`/g, '');
		assert.doesNotMatch(prose, /<\/?[a-z][a-z0-9-]*[\s>/]/, `${address} holds HTML`);
		assert.ok(!text.includes('Skip to content'), `${address} holds site chrome`);
	}
	return { index, entries };
}

describe('the published site', () => {
	let site;
	before(() => {
		site = build('published');
		assert.ok(site.ok, site.output);
	});

	it('publishes no fixture or template', () => {
		assert.deepEqual(routes(site.out).filter((route) => /\/(fixture|template)-/.test(route)), []);
	});

	it('describes a page without a description by its apply-when line', () => {
		const { html } = page(site.out, 'basics');
		const applyWhen = 'When you are new to agents and want the ideas to understand before you start.';
		for (const attr of ['name="description"', 'property="og:description"'])
			assert.ok(html.includes(`<meta ${attr} content="${applyWhen}"`), attr);
	});

	it('shows the last-reviewed date on every page', () => {
		for (const route of routes(site.out))
			assert.match(page(site.out, route).text, /Last reviewed: \w{3} \d{1,2}, \d{4}/, route);
	});

	it('has the four Journeys, each stating its starting point', () => {
		for (const journey of ['new-project', 'existing-project', 'project-with-context', 'team'])
			assert.match(page(site.out, `journeys/${journey}`).text, /Starting point \S/, journey);
	});

	it('shows the team Journey as Untried, with its source', () => {
		assert.match(page(site.out, 'journeys/team').text, /Untried Source: The author's plan, not yet walked with a team\./);
	});

	it('gives an agent the Index and every page as plain text, with no chrome', async () => {
		const { index } = await checkAgentOutputs(site.out, '');
		// Which pages exist is up to the content, so these hold whatever it holds.
		for (const group of index.split(/^## /m).slice(1))
			assert.match(group, /^- \[/m, `a group with no page is left out: ${group.split('\n')[0]}`);
		const groups = indexGroups(index);
		const tasks = indexTasks(index);
		const questions = !(await get(site.out, '', selfAssessment.text)).includes('No Rule declares a self-assessment question yet.');
		assert.equal(tasks.includes('Setting up a project for agentic coding?'), groups.includes('Journeys'), 'a task with no page to fetch is left out');
		assert.equal(tasks.includes('Need advice for one situation?'), groups.some((group) => group.startsWith('Rules')));
		assert.equal(tasks.includes('Need an idea a Rule or Journey relies on?'), groups.includes('Basics'));
		assert.equal(tasks.includes('Checking a project against the Rules?'), questions);
	});

	it('lists every Rule on the Rules page, or says there are none yet', () => {
		const rules = routes(site.out).filter((route) => /^\/rules\/[^/]+\/[^/]+\/$/.test(route));
		const { html, text } = page(site.out, 'rules');
		if (rules.length === 0) {
			assert.match(text, /No Rules yet\./);
			assert.doesNotMatch(html, /<table/);
		} else for (const rule of rules) assert.ok(html.includes(`href="${rule}"`), rule);
	});

	it('lists every Concept on the Basics overview, or says there are none yet', () => {
		const concepts = routes(site.out).filter((route) => /^\/basics\/[^/]+\/$/.test(route));
		const { html, text } = page(site.out, 'basics');
		if (concepts.length === 0) {
			assert.match(text, /No Concepts yet\./);
			assert.doesNotMatch(html, /<table/);
		} else for (const concept of concepts) assert.ok(html.includes(`href="${concept}"`), concept);
	});

	it('asks the questions the Rules declare, or says there are none rather than rendering empty', async () => {
		const { html, text } = page(site.out, selfAssessment.id);
		const plain = await get(site.out, '', selfAssessment.text);
		const asked = [...plain.matchAll(/^- .+ Rule: \[/gm)].length;
		assert.equal((html.match(/<fieldset/g) ?? []).length, asked, 'one question in the page per question in the plain text');
		if (asked > 0) return;
		assert.match(text, /No Rule declares a self-assessment question yet\./);
		assert.doesNotMatch(html, /<fieldset|Copy as Markdown/);
		assert.match(plain, /^No Rule declares a self-assessment question yet\.$/m);
	});

	it('opens the Journey for a project that already has context with the self-assessment', () => {
		const { html } = page(site.out, 'journeys/project-with-context');
		const [firstStep] = html.match(/<ol>\s*<li>.*?<\/li>/s) ?? [];
		assert.ok(firstStep?.includes(`href="${selfAssessment.route}"`), 'the first step links the self-assessment');
	});
});

describe('fixture pages that follow the content model', () => {
	const base = '/playbook';
	let site;
	before(() => {
		const valid = join(fixtures, 'valid');
		site = build('valid', {
			...Object.fromEntries(files(valid).map((file) => [file, join(valid, file)])),
			// The templates must be valid pages themselves.
			'basics/template-concept.md': join(repo, 'templates/concept.md'),
			'rules/context/template-rule.md': join(repo, 'templates/rule.md'),
			'journeys/template-journey.md': join(repo, 'templates/journey.md'),
		}, { BASE_PATH: base });
		assert.ok(site.ok, site.output);
	});

	it('builds a Concept, a Rule and a Journey from the templates', () => {
		for (const route of ['basics/template-concept', 'rules/context/template-rule', 'journeys/template-journey'])
			assert.match(page(site.out, route).text, /Last reviewed: Nov 25, 2026/, route);
	});

	it('shows a Journey its starting point', () => {
		assert.match(page(site.out, 'journeys/template-journey').text, /Starting point The state of the project when the reader begins this Journey\./);
	});

	it('shows a page that is Untried as a whole with a badge and its source', () => {
		const { html, text } = page(site.out, 'rules/workflows/fixture-untried-rule');
		assert.match(text, /Untried Source: Fixture page source/);
		assert.match(html, /href="https:\/\/example\.com\/page-source"/);
	});

	it('marks a single claim Untried with its source', () => {
		const { html, text } = page(site.out, 'rules/context/fixture-rule');
		assert.match(text, /An inline claim\. Untried Source: Fixture inline source/);
		assert.match(html, /href="https:\/\/example\.com\/inline-source"/);
		assert.doesNotMatch(text, /Fixture rule Untried/, 'the page as a whole is not Untried');
	});

	it('makes each pillar card on the home page a link to its Rules, under the base path', () => {
		const { html } = page(site.out, '');
		for (const pillar of ['Context', 'Workflows', 'Tools'])
			assert.ok(html.includes(`<a href="${base}/rules/${pillar.toLowerCase()}/">${pillar}</a>`), pillar);
	});

	it('links a Rule to its related Rules', () => {
		const { html, text } = page(site.out, 'rules/context/fixture-rule');
		assert.match(text, /Related Rules Fixture untried rule When a check needs a Rule that is Untried as a whole\./);
		assert.match(html, new RegExp(`href="${base}/rules/workflows/fixture-untried-rule/"`));
	});

	it('lists added pages in the Index under the base path, each as plain text', async () => {
		const { index, entries } = await checkAgentOutputs(site.out, base);
		assert.deepEqual(indexGroups(index), ['Basics', 'Journeys', 'Rules: Context', 'Rules: Workflows', 'Rules: Tools']);
		assert.equal(indexTasks(index).length, 4, 'a task for each of Journeys, Rules and Basics, and the self-assessment');
		assert.deepEqual(entries.find(({ title }) => title === 'Fixture rule'), {
			title: 'Fixture rule',
			address: `${base}/rules/context/fixture-rule.md`,
			applyWhen: 'When a check needs a Rule with related Rules and an inline Untried claim.',
		});
	});

	it('gives a page as plain text with its content, Untried marks and related Rules', async () => {
		const rule = await get(site.out, base, `${base}/rules/context/fixture-rule.md`);
		assert.match(rule, /^A first-hand claim\.$/m);
		assert.match(rule, /^An inline claim\. _\(Untried\. Source: \[Fixture inline source\]\(https:\/\/example\.com\/inline-source\)\)_$/m);
		assert.doesNotMatch(rule, /import /, 'MDX code is not content');
		assert.ok(rule.includes(`## Related Rules\n\n- [Fixture untried rule](${base}/rules/workflows/fixture-untried-rule.md): When a check needs a Rule that is Untried as a whole.`));
		const untried = await get(site.out, base, `${base}/rules/workflows/fixture-untried-rule.md`);
		assert.match(untried, /^Untried\. Source: \[Fixture page source\]\(https:\/\/example\.com\/page-source\)$/m);
		const journey = await get(site.out, base, `${base}/journeys/template-journey.md`);
		assert.match(journey, /^Starting point: The state of the project when the reader begins this Journey\.$/m);
	});

	it('keeps code as written in the plain text of an MDX page', async () => {
		const text = await get(site.out, base, `${base}/rules/tools/fixture-code-rule.md`);
		assert.ok(text.endsWith([
			'Return `Option<String>` and link with `[Rules](/rules/)`, never',
			`import the base path. See [Rules](${base}/rules.md) too.[^1]`,
			'',
			"[^1]: /etc/ holds the system's files.",
			'',
			'1. Add the type:',
			'',
			'   ```ts',
			'   const x: Map<String> = load();',
			'',
			'',
			'   save(x);',
			'   ```',
			'',
			'- outer',
			'\t- inner',
			'',
			'**Makefile**',
			'```make',
			'build:',
			'\tcc main.c',
			'```',
			'',
		].join('\n')), text);
		assert.ok(!text.includes('A note for authors'), 'an MDX comment is not content');
		const template = await get(site.out, base, `${base}/rules/context/template-rule.md`);
		assert.ok(!template.includes('To mark a single claim Untried'), 'an HTML comment is not content');
	});

	it('shows every Rule with its apply-when line in the Rules table, for humans and agents', async () => {
		const { html, text } = page(site.out, 'rules');
		assert.match(text, /Fixture rule Context When a check needs a Rule with related Rules and an inline Untried claim\./);
		assert.match(text, /Fixture untried rule Workflows When a check needs a Rule that is Untried as a whole\./);
		assert.match(html, new RegExp(`href="${base}/rules/context/fixture-rule/"`));
		const rules = await get(site.out, base, `${base}/rules.md`);
		assert.ok(rules.includes(`| [Fixture rule](${base}/rules/context/fixture-rule.md) | Context | When a check needs a Rule with related Rules and an inline Untried claim. |`));
	});

	it('lists a pillar\'s own Rules on its overview, for humans and agents', async () => {
		const [table] = page(site.out, 'rules/context').html.match(/<table[\s\S]*?<\/table>/);
		assert.ok(table.includes(`<a href="${base}/rules/context/fixture-rule/">Fixture rule</a>`));
		assert.doesNotMatch(table, /Fixture untried rule|<th>Pillar/, 'a Rule of another pillar is not listed, nor the pillar');
		const context = await get(site.out, base, `${base}/rules/context.md`);
		assert.ok(context.includes(`| [Fixture rule](${base}/rules/context/fixture-rule.md) | When a check needs a Rule with related Rules and an inline Untried claim. |`));
		assert.doesNotMatch(context, /fixture-untried-rule/);
	});

	it('lists a pillar\'s Rules in one order: in the sidebar, in its table and in the Index', async () => {
		const { html } = page(site.out, 'rules/tools');
		const rulesIn = (part) => [...part.matchAll(new RegExp(`href="${base}(/rules/tools/[^/"]+/)"`, 'g'))].map(([, route]) => route);
		const sidebar = rulesIn(html.match(/<nav class="sidebar[\s\S]*?<\/nav>/)[0]);
		assert.ok(sidebar.length > 2, 'the fixture has Rules whose titles and file names sort differently');
		assert.deepEqual(rulesIn(html.match(/<table[\s\S]*?<\/table>/)[0]), sidebar, 'the table follows the sidebar');
		const index = indexEntries(await get(site.out, base, `${base}/llms.txt`)).map(({ address }) => routeOf(address, base));
		assert.deepEqual(index.filter((route) => route.startsWith('/rules/tools/')), sidebar, 'the Index follows the sidebar');
	});

	it('lists the Concepts on the Basics overview, for humans and agents', async () => {
		const [table] = page(site.out, 'basics').html.match(/<table[\s\S]*?<\/table>/);
		assert.ok(table.includes(`<a href="${base}/basics/template-concept/">The idea in a few words</a>`));
		assert.match(table, /<th>Concept<\/th><th>Apply when<\/th>/, 'a Concept has no pillar');
		const basics = await get(site.out, base, `${base}/basics.md`);
		assert.ok(basics.includes(`| [The idea in a few words](${base}/basics/template-concept.md) | When a Rule or a Journey relies on this idea. |`));
	});

	/** Every fixture Rule that declares a question, by id. */
	const questions = {
		'rules/context/fixture-rule': { title: 'Fixture rule', question: 'Does the fixture rule build?' },
		'rules/context/template-rule': { title: 'The advice in a few words', question: 'Does the project already follow this advice?' },
		'rules/tools/fixture-tools-rule': { title: 'Fixture tools rule', question: 'Does the fixture tools rule hold?' },
	};

	/** Whether `text` links a fixture Rule with a question; the site's own Rules are asked too, unchecked here. */
	const ofFixture = (text) => Object.keys(questions).some((id) => text.includes(`${base}/${id}/`) || text.includes(`${base}/${id}.md`));

	it('asks one question per Rule that declares one, linked to its Rule, with no score', () => {
		const { html } = page(site.out, selfAssessment.id);
		const asked = [...html.matchAll(/<fieldset[\s\S]*?<\/fieldset>/g)].map(([fieldset]) => fieldset).filter(ofFixture);
		assert.equal(asked.length, Object.keys(questions).length, 'one question per Rule with one');
		for (const [id, { title, question }] of Object.entries(questions)) {
			const [fieldset] = asked.filter((f) => f.includes(`>${question}</legend>`));
			assert.ok(fieldset, `"${question}" is not asked exactly once`);
			assert.ok(fieldset.includes(`href="${base}/${id}/"`) && fieldset.includes(`>${title}</a>`), `"${question}" does not link to ${id}`);
			for (const answer of ['yes', 'no', 'not sure'])
				assert.ok(fieldset.includes(`type="radio"`) && fieldset.includes(`value="${answer}"`), `"${question}" cannot be answered ${answer}`);
		}
		const form = decode(html.match(/<form[\s\S]*?<\/form>/)[0].replace(/<[^>]+>/g, ' '));
		assert.doesNotMatch(form, /Fixture untried rule/, 'a Rule without a question does not appear');
		assert.doesNotMatch(form, /\b(score|grade|maturity|level)\b|\d/i, 'no score or grade');
	});

	it('links the self-assessment from an Index task about gaps, and lists its questions as plain text', async () => {
		const index = await get(site.out, base, `${base}/llms.txt`);
		const [task] = index.split('\n').filter((line) => line.includes(selfAssessmentLink(base)));
		assert.ok(task, 'an Index task links the self-assessment');
		assert.match(task, /no or not sure/, 'the task counts "not sure" as a gap, as "no"');
		const text = await get(site.out, base, `${base}${selfAssessment.text}`);
		const listed = [...text.matchAll(/^- (.+\?) Rule: \[(.+)\]\((\S+)\)$/gm)].map(([, question, title, address]) => ({ question, title, address })).filter(({ address }) => ofFixture(address));
		assert.deepEqual(listed, Object.entries(questions).map(([id, { title, question }]) => ({ question, title, address: `${base}/${id}.md` })));
	});

	describe('in a browser', () => {
		const instruction = 'Work through these gaps in this project, one at a time: read the Rule at each address, check the project against it, and apply it where the project falls short.';
		let server, browser, context, tab, requests;
		before(async () => {
			server = await serve(site.out, base);
			browser = await chromium.launch();
		});
		after(async () => {
			await browser?.close();
			server?.close();
		});
		/** A fresh browser profile per check, so no answer carries over. */
		beforeEach(async () => {
			context = await browser.newContext();
			await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: server.origin });
			tab = await open();
		});
		afterEach(() => context?.close());

		const open = async () => {
			const opened = await context.newPage();
			requests = [];
			opened.on('request', (request) => requests.push(request.url()));
			await opened.goto(`${server.origin}${base}${selfAssessment.route}`, { waitUntil: 'networkidle' });
			return opened;
		};
		const answer = (id, value, on = tab) =>
			on.getByRole('group', { name: questions[id].question }).getByRole('radio', { name: value, exact: true });
		const copy = async () => {
			await tab.getByRole('button', { name: 'Copy as Markdown' }).click();
			await tab.getByRole('status').filter({ hasText: /^Copied/ }).waitFor();
			return tab.evaluate(() => navigator.clipboard.readText());
		};
		const gap = (id, value) => `- [${questions[id].title}](${server.origin}${base}/${id}.md) (${value}): ${questions[id].question}`;

		it('sends nothing anywhere, loading, answering or copying', async () => {
			assert.ok(requests.every((r) => r.startsWith(server.origin)), `a request left the site: ${requests}`);
			requests.length = 0;
			await answer('rules/context/fixture-rule', 'No').check();
			await tab.keyboard.press('Enter');
			// No browser submits a form with no submit button from a radio, so ask for the submit.
			await tab.evaluate(() => document.querySelector('form.self-assessment').requestSubmit());
			await copy();
			assert.deepEqual(requests, [], 'answering, pressing Enter and copying send nothing');
		});

		it('keeps answers across a reload, also one given in another tab', async () => {
			const other = await open();
			await answer('rules/context/fixture-rule', 'No').check();
			await answer('rules/context/template-rule', 'Yes', other).check();
			await tab.reload({ waitUntil: 'networkidle' });
			assert.ok(await answer('rules/context/fixture-rule', 'No').isChecked(), 'an answer survives a reload');
			assert.ok(await answer('rules/context/template-rule', 'Yes').isChecked(), 'an answer from another tab survives');
		});

		it('copies only the gaps, "no" and "not sure", under an instruction', async () => {
			await answer('rules/context/fixture-rule', 'No').check();
			await answer('rules/context/template-rule', 'Yes').check();
			await answer('rules/tools/fixture-tools-rule', 'Not sure').check();
			assert.equal(await copy(), `${instruction}\n\n${gap('rules/context/fixture-rule', 'no')}\n${gap('rules/tools/fixture-tools-rule', 'not sure')}\n`);
		});

		it('works when its storage holds something it did not write', async () => {
			await tab.evaluate(() => localStorage.setItem('playbook-self-assessment', 'null'));
			await tab.reload({ waitUntil: 'networkidle' });
			await answer('rules/context/fixture-rule', 'No').check();
			assert.equal(await copy(), `${instruction}\n\n${gap('rules/context/fixture-rule', 'no')}\n`);
		});
	});
});

describe('the build refuses a page that breaks the content model', () => {
	/** Fixture case → the field its failure must name. */
	const cases = {
		'missing-apply-when': 'applyWhen',
		'apply-when-over-two-lines': 'applyWhen',
		'self-assessment-over-two-lines': 'selfAssessment',
		'missing-last-reviewed': 'lastReviewed',
		'rule-without-pillar': 'pillar',
		'rule-with-unknown-pillar': 'pillar',
		'rule-outside-its-pillar-folder': 'pillar',
		'journey-without-starting-point': 'startingPoint',
		'concept-with-a-pillar': 'pillar',
		'page-without-type': 'type',
		'related-to-a-journey': 'related',
		'related-to-a-missing-page': 'related',
		'related-to-a-draft': 'related',
		'rule-saved-as-a-folder-index': 'type',
		'inline-untried-without-source': 'source',
		'inline-untried-in-markdown': 'Untried',
		'untried-url-not-http': 'url',
	};
	for (const [name, field] of Object.entries(cases)) {
		it(`${name}: names the page and ${field}`, () => {
			const dir = join(fixtures, 'invalid', name);
			// A case may add pages the failing page needs; the failing page is the fixture one.
			const all = files(dir);
			const file = all.find((path) => path.includes('fixture-'));
			const { ok, output } = build(name, Object.fromEntries(all.map((path) => [path, join(dir, path)])));
			assert.equal(ok, false, `the build passed:\n${output}`);
			assert.ok(output.includes(file), `the failure does not name ${file}:\n${output}`);
			assert.ok(output.includes(`${field}: `), `the failure does not name ${field}:\n${output}`);
		});
	}
});
