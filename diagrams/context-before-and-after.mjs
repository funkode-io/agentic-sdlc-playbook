// "Where context comes from": one session, before the first message and after three.
import { diagram, fills, grey } from './_canvas.mjs';

const scale = 9 / 1000; // pixels per token
const top = 84, colW = 280, leftX = 50, rightX = 490;
const parts = {
	harness: { label: 'Harness and tools', fill: fills.blue },
	skills: { label: 'Skill descriptions', fill: fills.violet },
	files: { label: 'Instruction files', fill: fills.green },
	session: { label: 'The session', fill: fills.orange },
};
const before = [['harness', 7400], ['skills', 7600], ['files', 4500]];
const after = [['harness', 7600], ['skills', 7600], ['files', 4500], ['session', 18200]];

diagram('context-before-and-after', {
	W: 820, H: 494,
	title: 'The agent\'s context before the first message and after three messages',
	desc: 'Before the first message the context already holds about 20,000 tokens: the Harness and its tools 7,400, skill descriptions 7,600, instruction files 4,500. After three messages it holds about 38,000: the same three parts and 18,200 tokens of session.',
}, (c) => {
	/** A stack of parts, to scale; returns where it ends. */
	const column = (x, title, stack) => {
		c.text(x + colW / 2, 52, title, { size: 25, anchor: 'middle' });
		let y = top;
		for (const [key, n] of stack) {
			const h = n * scale;
			c.rect(x, y, colW, h, { fill: parts[key].fill });
			const line = key === 'session' ? y + 34 : y + h / 2 + 7;
			c.text(x + 16, line, parts[key].label);
			c.text(x + colW - 16, line, n.toLocaleString('en-US'), { anchor: 'end' });
			if (key === 'session')
				['your messages', 'the agent\'s replies', 'a file it read', 'a command\'s output'].forEach((s, i) =>
					c.text(x + 30, y + 66 + i * 24, `· ${s}`, { size: 17 }));
			y += h;
		}
		return y;
	};
	const endBefore = column(leftX, 'You open the chat', before);
	const endAfter = column(rightX, 'After three messages', after);

	// Where the session will go: empty for now.
	c.dashed(leftX, endBefore + 10, colW, endAfter - endBefore - 10);
	c.text(leftX + colW / 2, (endBefore + endAfter) / 2 + 2, 'The session: empty', { anchor: 'middle', fill: grey });
	c.text(leftX + colW / 2, (endBefore + endAfter) / 2 + 28, 'all of the above is already there', { size: 16, anchor: 'middle', fill: grey });

	c.text(leftX + colW / 2, endAfter + 44, 'about 20,000 tokens', { size: 22, anchor: 'middle' });
	c.text(rightX + colW / 2, endAfter + 44, 'about 38,000 tokens', { size: 22, anchor: 'middle' });

	const ay = top + 120;
	c.arrow(leftX + colW + 26, ay, rightX - 26, ay);
	c.text((leftX + colW + rightX) / 2, ay - 16, '3 messages', { size: 18, anchor: 'middle' });
});
