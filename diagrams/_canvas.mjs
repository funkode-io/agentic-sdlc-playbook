// The Playbook's diagrams are drawn by the scripts in this folder, one per picture,
// and saved in `public/images/` under the script's name. `make diagrams` redraws
// them all; commit the result, and never edit an SVG by hand.
//
// Each is a static, hand-drawn SVG: rough shapes from roughjs with a fixed seed, so
// a redraw changes nothing it was not told to; the Latin part of Excalifont
// embedded (Excalidraw's font, SIL Open Font License 1.1), so it looks the same
// everywhere; and a white card behind, so it reads in the light and the dark theme.
import rough from 'roughjs';
import { readFileSync, writeFileSync } from 'node:fs';

export const ink = '#1e1e1e', grey = '#868e96';
export const fills = { blue: '#a5d8ff', violet: '#d0bfff', green: '#b2f2bb', orange: '#ffd8a8', red: '#ffc9c9', white: '#ffffff' };

const font = readFileSync(new URL('Excalifont-Regular-latin.woff2', import.meta.url)).toString('base64');
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

/**
 * Draws one diagram and saves it as `public/images/<name>.svg`. `title` and `desc`
 * are what a screen reader gets; `draw` receives the pen.
 */
export function diagram(name, { W, H, title, desc, seed = 7 }, draw) {
	const gen = rough.generator();
	const body = [];
	const opts = (extra = {}) => ({ seed: seed++, stroke: ink, strokeWidth: 1.6, roughness: 1.1, bowing: 1, ...extra });
	const shape = (drawable) => body.push(gen.toPaths(drawable).map((p) =>
		`<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill ?? 'none'}"${drawable.options.strokeLineDash ? ` stroke-dasharray="${drawable.options.strokeLineDash.join(' ')}"` : ''} stroke-linecap="round" stroke-linejoin="round"/>`).join('\n'));
	const shoulders = (x, y, h, o) => { const w = h * 0.36; return gen.path(`M ${x - w} ${y} C ${x - w} ${y - h * 0.72}, ${x + w} ${y - h * 0.72}, ${x + w} ${y} Z`, opts({ fillStyle: 'solid', ...o })); };
	draw({
		/** A box; give `fill` for a coloured one. */
		rect: (x, y, w, h, o = {}) => shape(gen.rectangle(x, y, w, h, opts(o.fill ? { fillStyle: 'solid', ...o } : o))),
		/** A grey dashed box: something that is not there. */
		dashed: (x, y, w, h, o = {}) => shape(gen.rectangle(x, y, w, h, opts({ stroke: grey, strokeLineDash: [8, 8], roughness: 0.8, ...o }))),
		/** An arrow; `head` is the length of its head. */
		arrow(x1, y1, x2, y2, { head = 17, ...o } = {}) {
			const a = Math.atan2(y2 - y1, x2 - x1), line = { strokeWidth: 2, ...o };
			shape(gen.line(x1, y1, x2, y2, opts(line)));
			for (const d of [-0.5, 0.5])
				shape(gen.line(x2, y2, x2 - head * Math.cos(a + d), y2 - head * Math.sin(a + d), opts(line)));
		},
		/** A person, `h` tall, standing on `y` and centred on `x`. */
		person(x, y, h = 64, o = {}) {
			const r = h * 0.21;
			shape(shoulders(x, y, h, { fill: fills.red, ...o }));
			shape(gen.circle(x, y - h + r, 2 * r, opts({ fill: fills.red, fillStyle: 'solid', ...o })));
		},
		/** An agent, drawn like the person beside it but with a square head, two eyes and an antenna. */
		agent(x, y, h = 64, o = {}) {
			const r = h * 0.21, top = y - h;
			shape(shoulders(x, y, h, { fill: fills.violet, ...o }));
			shape(gen.rectangle(x - r, top, 2 * r, 2 * r, opts({ fill: fills.violet, fillStyle: 'solid', ...o })));
			shape(gen.line(x, top, x, top - r * 0.6, opts()));
			for (const eye of [-0.42, 0.42])
				shape(gen.circle(x + eye * r, top + r * 0.9, r * 0.28, opts({ fill: ink, fillStyle: 'solid', roughness: 0.4 })));
		},
		/**
		 * An agent session, drawn as its context, top to bottom: two thin bands for what the Harness loads,
		 * a green box for what the session starts from, and the session itself. The agent stands on top; give
		 * `person` for one talking to it. Returns the middle of the green box and the top of the session, as `y`.
		 */
		session(x, y, w, h, { person = false } = {}) {
			const band = 12, start = 46, feet = y - 8, agentX = x + w - 34;
			[fills.blue, fills.violet].forEach((fill, i) => this.rect(x, y + i * band, w, band, { fill }));
			this.rect(x, y + 2 * band, w, start, { fill: fills.green });
			this.rect(x, y + 2 * band + start, w, h - 2 * band - start, { fill: fills.orange });
			this.agent(agentX, feet, 52);
			if (person) {
				this.person(agentX - 56, feet, 52);
				this.arrow(agentX - 40, feet - 40, agentX - 16, feet - 40, { head: 7, strokeWidth: 1.6 });
			}
			return { startsFrom: y + 2 * band + start / 2, session: y + 2 * band + start };
		},
		/** A file: a sheet with a folded corner. */
		file(x, y, w, h, o = {}) {
			const f = Math.min(w, h) * 0.3;
			shape(gen.polygon([[x, y], [x + w - f, y], [x + w, y + f], [x + w, y + h], [x, y + h]], opts({ fill: fills.green, fillStyle: 'solid', ...o })));
			shape(gen.linearPath([[x + w - f, y], [x + w - f, y + f], [x + w, y + f]], opts()));
		},
		text: (x, y, s, { size = 19, anchor = 'start', fill = ink } = {}) =>
			body.push(`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}">${escape(s)}</text>`),
	});
	writeFileSync(new URL(`../public/images/${name}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">${escape(title)}</title>
<desc id="d">${escape(desc)}</desc>
<style>
@font-face { font-family: "Excalifont"; src: url(data:font/woff2;base64,${font}) format("woff2"); }
text { font-family: "Excalifont", "Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", cursive; }
</style>
<rect width="${W}" height="${H}" rx="14" fill="#ffffff"/>
${body.join('\n')}
</svg>
`);
}
