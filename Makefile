.PHONY: dev build check preview clean

node_modules: package.json pnpm-lock.yaml
	pnpm install --frozen-lockfile
	@touch node_modules

dev: node_modules
	pnpm dev

build: node_modules
	pnpm build

# Builds under a base path, as a Pages project site is served, so a link that
# misses the base path fails here and not first on a deploy. CI passes the real one.
check: node_modules
	BASE_PATH=$${BASE_PATH-/base-path-check} pnpm build

preview: build
	pnpm preview

clean:
	rm -rf dist .astro node_modules
