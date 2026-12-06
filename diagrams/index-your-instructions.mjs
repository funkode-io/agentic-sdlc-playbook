// "Index your instructions": the context without an index and with one.
import { diagram, fills, grey } from './_canvas.mjs';

const colW = 290, leftX = 50, rightX = 480, top = 84;
const entryH = 62, slab = 20, files = 13;
const bottom = top + entryH + files * slab;

diagram('index-your-instructions', {
	W: 820, H: 500, seed: 40,
	title: 'Instruction files in the context, without and with an index',
	desc: 'Without an index, the entry point and all thirteen instruction files, more than 36,000 tokens, are in the context before any task. With an index in the entry point, the context holds the entry point and the one file the task needs; the other twelve files are not loaded.',
}, (c) => {
	// Without an index: everything is in.
	c.text(leftX + colW / 2, 52, 'Every instruction loaded', { size: 25, anchor: 'middle' });
	c.rect(leftX, top, colW, entryH, { fill: fills.blue });
	c.text(leftX + 16, top + entryH / 2 + 7, 'Entry point');
	for (let i = 0; i < files; i++) c.rect(leftX, top + entryH + i * slab, colW, slab, { fill: fills.green, roughness: 0.9 });
	const mid = top + entryH + (files * slab) / 2;
	c.rect(leftX + 24, mid - 36, colW - 48, 68, { fill: fills.white, roughness: 0.8 });
	c.text(leftX + colW / 2, mid - 8, '13 instruction files', { anchor: 'middle' });
	c.text(leftX + colW / 2, mid + 17, 'more than 36,000 tokens', { size: 17, anchor: 'middle' });
	c.text(leftX + colW / 2, bottom + 44, 'all there before any task', { size: 21, anchor: 'middle' });

	// With an index: the entry point, and the one file the task needs.
	c.text(rightX + colW / 2, 52, 'An index in the entry point', { size: 25, anchor: 'middle' });
	const indexH = 96, one = 44;
	c.rect(rightX, top, colW, indexH, { fill: fills.blue });
	c.text(rightX + 16, top + 30, 'Entry point');
	c.rect(rightX + 16, top + 44, colW - 32, 38, { fill: fills.white, roughness: 0.8 });
	c.text(rightX + 34, top + 69, 'index: task', { size: 18 });
	c.arrow(rightX + 146, top + 63, rightX + 196, top + 63, { strokeWidth: 1.6, roughness: 0.6, head: 9 });
	c.text(rightX + 208, top + 69, 'file', { size: 18 });
	c.rect(rightX, top + indexH, colW, one, { fill: fills.green });
	c.text(rightX + 16, top + indexH + one / 2 + 7, 'the file this task needs');
	const restY = top + indexH + one + 16;
	c.dashed(rightX, restY, colW, bottom - restY);
	c.text(rightX + colW / 2, (restY + bottom) / 2 - 4, 'the other 12 files', { anchor: 'middle', fill: grey });
	c.text(rightX + colW / 2, (restY + bottom) / 2 + 22, 'not loaded', { anchor: 'middle', fill: grey });
	c.text(rightX + colW / 2, bottom + 44, 'only what the task needs', { size: 21, anchor: 'middle' });

	// From one to the other.
	const ay = top + 150;
	c.arrow(leftX + colW + 26, ay, rightX - 26, ay);
	c.text((leftX + colW + rightX) / 2, ay - 16, 'add an index', { size: 18, anchor: 'middle' });
});
