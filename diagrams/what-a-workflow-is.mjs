// "What a workflow is": steps in a row, each a new session that starts from what the step before wrote.
import { diagram, fills, grey } from './_canvas.mjs';

const sessionW = 200, sessionH = 146, fileW = 50, fileH = 64, gap = 40;
const top = 158, mid = top + 36 + 68;
const steps = [
	{ person: true, says: 'a person with the agent', reads: ['what we want', 'to build'] },
	{ says: 'the agent alone', reads: ['the file', 'from step 1'] },
	{ person: true, says: 'a person with the agent', reads: ['the file', 'from step 2'] },
];

diagram('what-a-workflow-is', {
	W: 1010, H: 388, seed: 110,
	title: 'A workflow of three steps',
	desc: 'A workflow of three steps in a row, each a new agent session drawn as its context. In the first, a person talks to the agent: the session holds what we want to build, and it writes a file. The second session loads that file into its context; the agent works alone and writes a file. The third loads that file; a person talks to the agent again, and it writes a file.',
}, (c) => {
	c.text(505, 46, 'The same steps, in the same order', { size: 24, anchor: 'middle' });
	steps.forEach((step, i) => {
		const x = 30 + i * (sessionW + fileW + 2 * gap), fileX = x + sessionW + gap;
		c.text(x, top - 16, `Step ${i + 1}`, { size: 21 });
		c.session(x, top, sessionW, sessionH, step);
		c.text(x + 12, top + 58, 'the session', { size: 14 });
		c.text(x + sessionW / 2, top + sessionH + 24, step.says, { size: 16, anchor: 'middle', fill: grey });

		// What the session starts from: our request, then the file the step before wrote, arriving in its context.
		if (i) c.arrow(x - gap + 6, mid, x + 14, mid, { head: 11 });
		c.file(x + 20, mid - 18, 28, 36, i ? {} : { fill: fills.white });
		step.reads.forEach((line, n) => c.text(x + 58, mid - 3 + n * 18, line, { size: 15 }));

		// What it leaves written.
		c.arrow(x + sessionW + 6, mid, fileX - 6, mid, { head: 11 });
		c.file(fileX, mid - fileH / 2, fileW, fileH);
	});
	c.text(505, 366, 'each step ends in something written; the next step loads it into its context', { size: 19, anchor: 'middle' });
});
