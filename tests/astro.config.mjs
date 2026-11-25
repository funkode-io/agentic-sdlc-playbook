// The site's own configuration, building a copy of `src/` that the tests filled with
// fixture pages. TEST_BUILD is the folder holding that copy; the build and Astro's
// caches go there too, so the real `src/` and `dist/` are never touched.
import { join } from 'node:path';
import config from '../astro.config.mjs';

const dir = process.env.TEST_BUILD;
if (!dir) throw new Error('TEST_BUILD is not set; run the tests with `pnpm test`.');

export default {
	...config,
	srcDir: join(dir, 'src'),
	outDir: join(dir, 'dist'),
	cacheDir: join(dir, 'cache'),
};
