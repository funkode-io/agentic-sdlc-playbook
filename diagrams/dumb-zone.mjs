// "Avoid the dumb zone": the zone in a window of a million tokens, to scale.
import { diagram, fills, grey } from './_canvas.mjs';

const W = 820, H = 398;
const x0 = 50, x1 = 770, y = 124, h = 84;
const edge = x0 + (x1 - x0) / 10; // 100,000 of 1,000,000 tokens

diagram('dumb-zone', {
	W, H, seed: 21,
	title: 'The dumb zone in a window of 1,000,000 tokens',
	desc: 'A bar for a context window of 1,000,000 tokens. The agent works well in the first 100,000 or so; the other nine tenths are the dumb zone, where it does things you did not ask for and forgets rules it followed earlier, while nothing fails. A bigger window does not move the zone.',
}, (c) => {
	c.text(W / 2, 50, 'A window of 1,000,000 tokens', { size: 25, anchor: 'middle' });
	c.rect(x0, y, edge - x0, h, { fill: fills.green });
	c.rect(edge, y, x1 - edge, h, { fill: fills.red });
	c.text((edge + x1) / 2, y + h / 2 + 9, 'The dumb zone', { size: 27, anchor: 'middle' });

	// The scale under the bar.
	c.text(edge, y + h + 28, 'around 100,000', { size: 17, anchor: 'middle' });
	c.text(x1, y + h + 28, '1,000,000', { size: 17, anchor: 'end' });

	// What each side looks like.
	c.text(x0, y - 34, 'works well');
	c.arrow(x0 + 36, y - 26, x0 + 36, y + 22, { strokeWidth: 1.6, roughness: 0.6, head: 10 });
	[
		'does things you did not ask for',
		'forgets a rule it followed earlier',
		'nothing fails, so nobody notices',
	].forEach((s, i) => c.text(250, y + h + 72 + i * 27, `· ${s}`));

	c.text(W / 2, H - 22, 'A bigger window does not move the zone.', { size: 20, anchor: 'middle', fill: grey });
});
