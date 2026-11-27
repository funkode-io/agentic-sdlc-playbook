#!/bin/sh
# Compares `main` on the two remotes the Playbook is published from: the two named,
# else those in `git config playbook.remotes`, else the clone's only remote. A clone
# with several remotes and no playbook.remotes stops, since one may be a personal fork.
# With --sync, fast-forwards a lagging main to the other. It never forces, merges or
# seeds an empty remote.
#
# Prints one line. Exit status:
#   0  level <commit>      both mains are that commit (or the clone has one remote)
#   1  diverged: …         neither main contains the other
#   2  stop: …             a remote is unreachable, has no main or refused the push,
#                          the mains cannot be compared, or not two remotes to compare
#   3  lagging: …          one main is behind the other (without --sync)
set -eu

sync=no
if [ "${1-}" = --sync ]; then sync=yes; shift; fi
if [ $# -eq 0 ]; then
	if remotes=$(git config playbook.remotes); then set -- $remotes
	elif [ "$(git remote | wc -l)" -le 1 ]; then set -- $(git remote)
	else echo "stop: several remotes and no playbook.remotes; name the two the Playbook is published from: git config playbook.remotes \"<remote> <remote>\""; exit 2
	fi
fi

main_of() {
	out=$(git ls-remote "$1" refs/heads/main) || { echo "stop: cannot reach $1"; exit 2; }
	# ls-remote matches by suffix, so wip/refs/heads/main would match too.
	out=$(echo "$out" | awk -F '\t' '$2 == "refs/heads/main" { print $1 }')
	[ -n "$out" ] || { echo "stop: $1 has no main branch; push one to it yourself, then run this again"; exit 2; }
	git fetch --quiet "$1" refs/heads/main || { echo "stop: cannot fetch main from $1"; exit 2; }
	echo "$out"
}

# main_of runs in a subshell: pass its stop line and status on.
if [ $# -eq 1 ]; then
	a=$(main_of "$1") || { s=$?; echo "$a"; exit "$s"; }
	echo "level $a (one remote, nothing to compare)"; exit 0
fi
[ $# -eq 2 ] || { echo "stop: expected two remotes, got: $*; name the two to compare"; exit 2; }

a=$(main_of "$1") || { s=$?; echo "$a"; exit "$s"; }
b=$(main_of "$2") || { s=$?; echo "$b"; exit "$s"; }
if [ "$a" = "$b" ]; then echo "level $a"; exit 0; fi

# A shallow clone misses the history that shows one main contains the other.
[ "$(git rev-parse --is-shallow-repository)" = false ] ||
	{ echo "stop: cannot compare $a and $b in a shallow clone; run git fetch --unshallow"; exit 2; }
# merge-base exits 1 for "no" and another status when it cannot tell.
contains() {
	git merge-base --is-ancestor "$1" "$2" && return 0 || s=$?
	[ "$s" -eq 1 ] || { echo "stop: cannot compare $a and $b"; exit 2; }
	return 1
}
if contains "$a" "$b"; then behind=$1 ahead=$2 commit=$b
elif contains "$b" "$a"; then behind=$2 ahead=$1 commit=$a
else echo "diverged: $1 main is $a, $2 main is $b, and neither contains the other"; exit 1
fi

if [ "$sync" = no ]; then echo "lagging: $behind main is behind $ahead main ($commit)"; exit 3; fi
git push --quiet "$behind" "$commit:refs/heads/main" ||
	{ echo "stop: $behind refused the fast-forward of main to $commit; it may need a pull request"; exit 2; }
echo "level $commit (fast-forwarded $behind main)"
