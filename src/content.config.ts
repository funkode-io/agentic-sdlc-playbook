import { defineCollection, reference } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

/** The only three content types. Section intros (a folder's `index.md` or `index.mdx`) and the home page set none. */
const contentTypes = ['concept', 'rule', 'journey'] as const;
const pillars = ['context', 'workflows', 'tools'] as const;

/** Fields that belong to one content type, and whether that type requires them. */
const typeFields = {
	pillar: { type: 'rule', required: true },
	selfAssessment: { type: 'rule', required: false },
	related: { type: 'rule', required: false },
	startingPoint: { type: 'journey', required: true },
} as const;

/** A required string on one line; `why` says what a second line would break. */
const oneLine = (why: string) => z.string().trim().min(1).regex(/^[^\n]*$/, `One line: ${why}`);

const page = z
	.object({
		type: z.enum(contentTypes).optional(),
		/** The one sentence stating when a reader, human or agent, should load this page. */
		applyWhen: oneLine('it is the page\'s entry in the Index.'),
		lastReviewed: z.date(),
		/** Set when the page's advice has not been applied first-hand. */
		untried: z.object({ source: z.string().trim().min(1), url: z.url({ protocol: /^https?$/ }).optional() }).optional(),
		pillar: z.enum(pillars).optional(),
		/** A yes/no question; "yes" means the project already follows the Rule. */
		selfAssessment: oneLine('it is one item in the plain text and the brief.').optional(),
		/** Other Rules, by id: their path under `src/content/docs/` without the extension. */
		related: z.array(reference('docs')).optional(),
		/** The state of the reader's project when they begin the Journey. */
		startingPoint: z.string().trim().min(1).optional(),
	})
	.superRefine((data, ctx) => {
		for (const [field, { type, required }] of Object.entries(typeFields)) {
			const value = data[field as keyof typeof typeFields];
			if (data.type === type && required && value === undefined)
				ctx.addIssue({ code: 'custom', path: [field], message: `Required on a ${type}.` });
			if (data.type !== type && value !== undefined)
				ctx.addIssue({ code: 'custom', path: [field], message: `Only a ${type} may set it.` });
		}
	});

export const collections = {
	docs: defineCollection({ loader: docsLoader(), schema: docsSchema({ extend: page }) }),
};
