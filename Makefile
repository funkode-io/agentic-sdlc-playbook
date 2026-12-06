.PHONY: dev build check preview diagrams clean

node_modules: package.json pnpm-lock.yaml
	pnpm install --frozen-lockfile
	@touch node_modules

dev: node_modules
	pnpm dev

build: node_modules
	pnpm build

# Builds under a base path, as a Pages project site is served, so a link that
# misses the base path fails here and not first on a deploy. CI passes the real one.
# Then the tests build fixture sites and check what a reader receives; one drives
# a browser, Chromium's headless shell, whose install is a no-op once it is there.
check: node_modules
	BASE_PATH=$${BASE_PATH-/base-path-check} pnpm build
	pnpm exec playwright-core install --only-shell chromium
	pnpm test

preview: build
	pnpm preview

# Redraws every picture in public/images/ from its script in diagrams/; commit the result.
diagrams: node_modules
	for script in diagrams/[!_]*.mjs; do node $$script || exit 1; done

clean:
	rm -rf dist .astro node_modules
