// "What a workflow is": steps in a row, each a new session that starts from what the step before wrote.
import { diagram, fills, grey } from './_canvas.mjs';

const sessionW = 190, sessionH = 154, fileW = 50, fileH = 64, out = 36, into = 60;
const top = 158, bottom = top + sessionH;
const steps = [
	{ person: true, says: 'a person with the agent', startsFrom: ['what we want', 'to build'] },
	{ says: 'the agent alone', startsFrom: ['the file', 'from step 1'] },
	{ person: true, says: 'a person with the agent', startsFrom: ['the file', 'from step 2'] },
];

diagram('what-a-workflow-is', {
	W: 1010, H: 396, seed: 110,
	title: 'A workflow of three steps',
	desc: 'A workflow of three steps in a row, each a new agent session drawn as its context: what it starts from at the top, the session below. In the first, a person talks to the agent; the session starts from what we want to build and ends by writing a file. That file goes to the top of the second session\'s context, where the agent works alone and writes a file. That file goes to the top of the third, where a person talks to the agent again and it writes a file.',
}, (c) => {
	c.text(505, 46, 'The same steps, in the same order', { size: 24, anchor: 'middle' });
	steps.forEach((step, i) => {
		const x = 30 + i * (sessionW + out + fileW + into), fileX = x + sessionW + out, end = bottom - 36;
		c.text(x, top - 16, `Step ${i + 1}`, { size: 21 });
		const at = c.session(x, top, sessionW, sessionH, step);
		c.text(x + sessionW / 2, bottom + 24, step.says, { size: 16, anchor: 'middle', fill: grey });

		// What the session starts from, at the top of its context: our request, then the file the step before wrote.
		c.file(x + 14, at.startsFrom - 15, 24, 30, { fill: fills.white });
		step.startsFrom.forEach((line, n) => c.text(x + 48, at.startsFrom - 3 + n * 17, line, { size: 14 }));
		if (i) c.arrow(x - into + 4, end - 22, x - 4, at.startsFrom, { head: 11 });

		// The session, and what it leaves written at its end.
		c.text(x + 12, at.session + 24, 'the session', { size: 14 });
		c.arrow(x + sessionW + 5, end, fileX - 5, end, { head: 11 });
		c.file(fileX, end - fileH / 2, fileW, fileH);
	});
	c.text(505, 374, 'each step ends in something written; the next step starts from it', { size: 19, anchor: 'middle' });
});
