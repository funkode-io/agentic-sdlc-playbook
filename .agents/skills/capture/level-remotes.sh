#!/bin/sh
# Compares `main` on the two remotes the Playbook is published from: the two named,
# else those in `git config playbook.remotes`, else the clone's remotes. With --sync, fast-forwards a lagging
# main to the other. It never forces, merges or seeds an empty remote.
#
# Prints one line. Exit status:
#   0  level <commit>      both mains are that commit (or the clone has one remote)
#   1  diverged: …         neither main contains the other
#   2  stop: …             a remote is unreachable or has no main, or not two remotes
#   3  lagging: …          one main is behind the other (without --sync)
set -eu

sync=no
if [ "${1-}" = --sync ]; then sync=yes; shift; fi
[ $# -gt 0 ] || set -- $(git config playbook.remotes || git remote)

main_of() {
	out=$(git ls-remote "$1" refs/heads/main) || { echo "stop: cannot reach $1"; exit 2; }
	[ -n "$out" ] || { echo "stop: $1 has no main branch; push one to it yourself, then run this again"; exit 2; }
	git fetch --quiet "$1" refs/heads/main || { echo "stop: cannot fetch main from $1"; exit 2; }
	echo "$out" | cut -f1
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

if git merge-base --is-ancestor "$a" "$b"; then behind=$1 ahead=$2 commit=$b
elif git merge-base --is-ancestor "$b" "$a"; then behind=$2 ahead=$1 commit=$a
else echo "diverged: $1 main is $a, $2 main is $b, and neither contains the other"; exit 1
fi

if [ "$sync" = no ]; then echo "lagging: $behind main is behind $ahead main ($commit)"; exit 3; fi
git push --quiet "$behind" "$commit:refs/heads/main"
echo "level $commit (fast-forwarded $behind main)"
