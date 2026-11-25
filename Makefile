.PHONY: dev build check preview clean

node_modules: package.json pnpm-lock.yaml
	pnpm install --frozen-lockfile
	@touch node_modules

dev: node_modules
	pnpm dev

build: node_modules
	pnpm build

check: build

preview: build
	pnpm preview

clean:
	rm -rf dist .astro node_modules
