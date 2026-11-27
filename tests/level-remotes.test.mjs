// Checks the capture skill's remote check against scratch bare repositories: what it
// prints and exits with when the two mains are level, lagging, diverged or missing,
// and that --sync fast-forwards only.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../.agents/skills/capture/level-remotes.sh', import.meta.url));
// Ignore the developer's git configuration, such as commit signing, and the repository
// a git hook runs in, which git names in these variables.
const env = {
	...process.env,
	GIT_CONFIG_GLOBAL: '/dev/null',
	GIT_CONFIG_NOSYSTEM: '1',
	GIT_AUTHOR_NAME: 'Test',
	GIT_AUTHOR_EMAIL: 'test@example.com',
	GIT_COMMITTER_NAME: 'Test',
	GIT_COMMITTER_EMAIL: 'test@example.com',
};
for (const name of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY', 'GIT_COMMON_DIR']) delete env[name];

let dir;
const run = (cmd, args, cwd = join(dir, 'clone')) => spawnSync(cmd, args, { cwd, env, encoding: 'utf8' });
const git = (...args) => {
	const result = run('git', args);
	assert.equal(result.status, 0, result.stderr);
	return result.stdout.trim();
};
const level = (...args) => {
	const result = run('sh', [script, ...args]);
	return { status: result.status, line: result.stdout.trim() };
};
const commit = (message) => {
	git('commit', '--quiet', '--allow-empty', '-m', message);
	return git('rev-parse', 'HEAD');
};
const mainOf = (remote) => git('ls-remote', remote, 'refs/heads/main').split('\t')[0];

beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), 'level-remotes-'));
	for (const remote of ['one', 'two']) run('git', ['init', '--quiet', '--bare', remote], dir);
	run('git', ['init', '--quiet', '-b', 'main', 'clone'], dir);
	for (const remote of ['one', 'two']) git('remote', 'add', remote, join(dir, remote));
	git('config', 'playbook.remotes', 'one two');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('the remote check', () => {
	it('is level when both mains are the same commit', () => {
		const head = commit('first');
		git('push', '--quiet', 'one', 'main');
		git('push', '--quiet', 'two', 'main');
		assert.deepEqual(level(), { status: 0, line: `level ${head}` });
	});

	it('reports the lagging remote, and --sync fast-forwards it', () => {
		commit('first');
		git('push', '--quiet', 'two', 'main');
		const head = commit('merged');
		git('push', '--quiet', 'one', 'main');
		assert.deepEqual(level(), { status: 3, line: `lagging: two main is behind one main (${head})` });
		assert.deepEqual(level('--sync'), { status: 0, line: `level ${head} (fast-forwarded two main)` });
		assert.equal(mainOf('two'), head);
	});

	it('stops on diverged mains, and --sync changes neither', () => {
		const base = commit('first');
		const a = commit('only on one');
		git('push', '--quiet', 'one', 'main');
		git('reset', '--quiet', '--hard', base);
		const b = commit('only on two');
		git('push', '--quiet', 'two', 'main');
		const expected = `diverged: one main is ${a}, two main is ${b}, and neither contains the other`;
		assert.deepEqual(level(), { status: 1, line: expected });
		assert.deepEqual(level('--sync'), { status: 1, line: expected });
		assert.deepEqual([mainOf('one'), mainOf('two')], [a, b]);
	});

	it('stops when a remote has no main, and --sync does not create it', () => {
		commit('first');
		git('push', '--quiet', 'one', 'main');
		const expected = 'stop: two has no main branch; push one to it yourself, then run this again';
		assert.deepEqual(level(), { status: 2, line: expected });
		assert.deepEqual(level('--sync'), { status: 2, line: expected });
		assert.equal(mainOf('two'), '');
	});

	it('stops unless it has exactly two remotes to compare, or one', () => {
		const head = commit('first');
		git('push', '--quiet', 'one', 'main');
		git('config', 'playbook.remotes', 'one two three');
		assert.equal(level().status, 2);
		assert.deepEqual(level('one'), { status: 0, line: `level ${head} (one remote, nothing to compare)` });
	});

	it('compares the two remotes named in playbook.remotes when the clone has more', () => {
		const head = commit('first');
		git('push', '--quiet', 'one', 'main');
		git('push', '--quiet', 'two', 'main');
		git('remote', 'add', 'origin', join(dir, 'one'));
		assert.deepEqual(level(), { status: 0, line: `level ${head}` });
	});

	it('stops on several remotes and no playbook.remotes, since one may be a personal fork', () => {
		commit('first');
		git('push', '--quiet', 'one', 'main');
		git('push', '--quiet', 'two', 'main');
		git('config', '--unset', 'playbook.remotes');
		const { status, line } = level();
		assert.equal(status, 2);
		assert.match(line, /^stop: several remotes and no playbook\.remotes/);
	});

	it('compares main only, not a branch whose name ends in refs/heads/main', () => {
		const head = commit('first');
		git('push', '--quiet', 'one', 'main', 'main:wip/refs/heads/main');
		git('push', '--quiet', 'two', 'main');
		commit('wip');
		git('push', '--quiet', 'one', 'HEAD:wip/refs/heads/main');
		assert.deepEqual(level(), { status: 0, line: `level ${head}` });
	});

	it('stops in a shallow clone, which cannot tell lagging from diverged', () => {
		commit('first');
		git('push', '--quiet', 'two', 'main');
		commit('second');
		commit('third');
		git('push', '--quiet', 'one', 'main');
		run('git', ['clone', '--quiet', '--depth', '1', '--branch', 'main', `file://${join(dir, 'one')}`, 'shallow'], dir);
		const shallow = join(dir, 'shallow');
		run('git', ['remote', 'add', 'two', `file://${join(dir, 'two')}`], shallow);
		run('git', ['config', 'playbook.remotes', 'origin two'], shallow);
		const result = run('sh', [script], shallow);
		assert.equal(result.status, 2, result.stdout);
		assert.match(result.stdout, /^stop: cannot compare .* in a shallow clone/);
	});

	it('stops when --sync is refused, and prints why', () => {
		commit('first');
		git('push', '--quiet', 'two', 'main');
		const head = commit('merged');
		git('push', '--quiet', 'one', 'main');
		const hook = join(dir, 'two', 'hooks', 'pre-receive');
		writeFileSync(hook, '#!/bin/sh\nexit 1\n');
		chmodSync(hook, 0o755);
		assert.deepEqual(level('--sync'), { status: 2, line: `stop: two refused the fast-forward of main to ${head}; it may need a pull request` });
	});
});
