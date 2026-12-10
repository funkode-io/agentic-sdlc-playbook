// "What a workflow is": steps in a row, each a new session that starts from what the step before wrote.
import { diagram, fills, grey } from './_canvas.mjs';

const sessionW = 180, sessionH = 160, fileW = 50, fileH = 64, gap = 40;
const left = 172, top = 80, mid = top + 34 + (sessionH - 34) / 2, feet = top + sessionH - 14;
const steps = [
	{ person: true, says: 'a person with the agent' },
	{ says: 'the agent alone' },
	{ person: true, says: 'a person with the agent' },
];

diagram('what-a-workflow-is', {
	W: 1090, H: 330, seed: 110,
	title: 'A workflow of three steps',
	desc: 'A workflow of three steps in a row, each a new agent session. In the first, a person and the agent start from what we want to build and write a file. The second session loads that file into its context; the agent works alone and writes a file. The third loads that file; a person works with the agent again, and they write a file.',
}, (c) => {
	c.text(545, 46, 'The same steps, in the same order', { size: 24, anchor: 'middle' });
	c.text(18, mid - 6, 'what we want', { size: 17 });
	c.text(18, mid + 16, 'to build', { size: 17 });
	steps.forEach((step, i) => {
		const x = left + i * (sessionW + fileW + 2 * gap), fileX = x + sessionW + gap;
		c.session(x, top, sessionW, sessionH);
		c.text(x + 14, top + 24, `Step ${i + 1}`);
		c.text(x + sessionW / 2, top + sessionH + 26, step.says, { size: 16, anchor: 'middle', fill: grey });

		// What the session starts from, in its context: our request, then the file the step before wrote.
		c.arrow(x - (i ? gap - 6 : 30), mid, x + 12, mid, { head: 11 });
		c.text(x + 16, mid - 28, 'context', { size: 13 });
		c.file(x + 18, mid - 18, 28, 36, i ? {} : { fill: fills.white });

		if (step.person) c.person(x + 90, feet, 56);
		c.agent(x + (step.person ? 144 : 118), feet, 56);

		// What it leaves written.
		c.arrow(x + sessionW + 6, mid, fileX - 6, mid, { head: 11 });
		c.file(fileX, mid - fileH / 2, fileW, fileH);
	});
	c.text(545, 308, 'each step ends in something written; the next step loads it into its context', { size: 19, anchor: 'middle' });
});
