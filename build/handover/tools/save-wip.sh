#!/usr/bin/env bash
# Save unfinished agent work (committed AND uncommitted, new files included) as patches inside the repo, because only
# ccr-91b3ed11-fx445c may be pushed and the scratch folder dies with the container.
#   SCRATCH=$S tools/save-wip.sh <task>:<worktree-folder-name>:<api|web> [...]
# Writes build/handover/wip/<task>-<api|web>.patch (binary-safe). Does not touch the agent's index or files.
# Apply in a new chat:  git checkout -b <task> <base sha printed in the patch's first line> && git apply --index --binary <patch>
set -u
HERE="$(cd "$(dirname "$0")/.." && pwd)"; OUT="$HERE/wip"; mkdir -p "$OUT"
MAIN=ccr-91b3ed11-fx445c
for spec in "$@"; do
  IFS=: read -r task wt repo <<<"$spec"
  W="${SCRATCH:?set SCRATCH}/build/wt/$wt"
  [ -d "$W" ] || { echo "MISSING worktree $W"; continue; }
  base=$(git -C "$W" merge-base HEAD "$MAIN")
  tmp=$(mktemp); rm -f "$tmp"
  GIT_INDEX_FILE="$tmp" git -C "$W" read-tree HEAD
  GIT_INDEX_FILE="$tmp" git -C "$W" add -A . >/dev/null 2>&1
  f="$OUT/$task-$repo.patch"
  { echo "# base $base ($repo, branch of $MAIN) task $task saved $(date -u +%FT%TZ) head $(git -C "$W" rev-parse --short HEAD)"; \
    GIT_INDEX_FILE="$tmp" git -C "$W" diff --cached --binary "$base"; } > "$f"
  rm -f "$tmp"
  n=$(grep -c '^diff --git' "$f"); sz=$(du -k "$f" | cut -f1)
  if [ "$n" = 0 ]; then rm -f "$f"; echo "$task-$repo: nothing yet"; else echo "$task-$repo: $n files, ${sz}K, base ${base:0:7}"; fi
done
