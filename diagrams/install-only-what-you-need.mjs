// "Install only what you need": a new session before and after turning off what we never used, to scale.
import { diagram, fills, grey } from './_canvas.mjs';

const W = 820, H = 392;
const x0 = 50, x1 = 770, h = 64;
const px = (tokens) => (x1 - x0) * tokens / 100_000; // the bar ends where the dumb zone starts
const needed = px(15_000), unused = px(25_000);

diagram('install-only-what-you-need', {
	W, H, seed: 90,
	title: 'A new session before and after turning off what we did not use',
	desc: 'Before, a new session held 40,000 tokens: about 15,000 we needed and 25,000 of skills and plugins we never used. After turning them off it holds about 15,000, which leaves 25,000 tokens more for the session before the dumb zone, around 100,000 tokens.',
}, (c) => {
	/** One new session on a scale of 100,000 tokens. */
	const row = (y, title, extra) => {
		c.text(x0, y - 16, title, { size: 22 });
		c.rect(x0, y, needed, h, { fill: fills.blue });
		c.text(x0 + needed / 2, y + h / 2 + 7, '15,000', { anchor: 'middle' });
		if (extra) {
			c.rect(x0 + needed, y, unused, h, { fill: fills.red });
			c.text(x0 + needed + unused / 2, y + h / 2 + 7, '25,000', { anchor: 'middle' });
			c.text(x0 + needed + unused / 2, y + h + 24, 'loaded, never used', { size: 16, anchor: 'middle', fill: grey });
		}
		const from = x0 + needed + extra + 10;
		c.dashed(from, y, x1 - from, h);
		c.text((from + x1) / 2, y + h / 2 + 7, 'room for the session', { anchor: 'middle', fill: grey });
	};
	row(86, 'Before: a new session holds 40,000 tokens', unused);
	row(232, 'After: about 15,000 tokens', 0);

	c.text(x1, 232 + h + 26, 'the dumb zone starts around 100,000', { size: 17, anchor: 'end' });
	c.text(W / 2, H - 22, '25,000 tokens back in every session.', { size: 20, anchor: 'middle', fill: grey });
});
