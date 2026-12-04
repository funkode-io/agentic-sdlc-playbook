// "One entry point: AGENTS.md": what a second entry file that imports the first costs.
import { diagram, fills, grey } from './_canvas.mjs';

const colW = 290, leftX = 50, rightX = 480;
const filesY = 108, contextY = 292, row = 54;

diagram('one-entry-point', {
	W: 820, H: 470, seed: 60,
	title: 'The context with two entry points and with one',
	desc: 'With two entry points, a Harness\'s own entry file that imports AGENTS.md beside AGENTS.md itself, one Harness loaded AGENTS.md twice: about 6,000 tokens repeated in every session. With AGENTS.md as the only entry point, and at most a symlink to it under another name, it loads once.',
}, (c) => {
	for (const x of [leftX, rightX]) {
		c.text(x, filesY - 12, 'in the project', { size: 16, fill: grey });
		c.text(x, contextY - 12, 'in the context', { size: 16, fill: grey });
	}

	// Two entry points: the second imports the first.
	c.text(leftX + colW / 2, 52, 'Two entry points', { size: 25, anchor: 'middle' });
	c.rect(leftX, filesY, colW, 66, { fill: fills.violet });
	c.text(leftX + 16, filesY + 28, 'A Harness\'s own entry file');
	c.text(leftX + 16, filesY + 52, 'imports AGENTS.md', { size: 17 });
	c.rect(leftX, filesY + 78, colW, 46, { fill: fills.blue });
	c.text(leftX + 16, filesY + 108, 'AGENTS.md');
	c.rect(leftX, contextY, colW, row, { fill: fills.blue });
	c.text(leftX + 16, contextY + 34, 'AGENTS.md');
	c.text(leftX + colW - 16, contextY + 34, 'about 6,000', { anchor: 'end' });
	c.rect(leftX, contextY + row, colW, row, { fill: fills.red });
	c.text(leftX + 16, contextY + row + 34, 'again');
	c.text(leftX + colW - 16, contextY + row + 34, 'about 6,000 more', { anchor: 'end' });
	c.text(leftX + colW / 2, contextY + 2 * row + 40, 'one Harness loaded it twice', { size: 21, anchor: 'middle' });

	// One entry point: another name is a symlink.
	c.text(rightX + colW / 2, 52, 'One entry point', { size: 25, anchor: 'middle' });
	c.rect(rightX, filesY, colW, 46, { fill: fills.blue });
	c.text(rightX + 16, filesY + 30, 'AGENTS.md');
	c.dashed(rightX, filesY + 78, colW, 46);
	c.text(rightX + colW / 2, filesY + 108, 'another name? a symlink', { anchor: 'middle', fill: grey });
	c.arrow(rightX + colW / 2, filesY + 74, rightX + colW / 2, filesY + 50, { stroke: grey, strokeWidth: 1.6, roughness: 0.6, head: 9 });
	c.rect(rightX, contextY, colW, row, { fill: fills.blue });
	c.text(rightX + 16, contextY + 34, 'AGENTS.md');
	c.text(rightX + colW - 16, contextY + 34, 'about 6,000', { anchor: 'end' });
	c.dashed(rightX, contextY + row + 10, colW, row - 10);
	c.text(rightX + colW / 2, contextY + row + 40, 'nothing repeated', { anchor: 'middle', fill: grey });
	c.text(rightX + colW / 2, contextY + 2 * row + 40, 'loaded once', { size: 21, anchor: 'middle' });

	// From one to the other.
	const ay = contextY + row;
	c.arrow(leftX + colW + 26, ay, rightX - 26, ay);
	c.text((leftX + colW + rightX) / 2, ay - 16, 'keep one', { size: 18, anchor: 'middle' });
});
