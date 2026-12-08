#!/bin/sh
# Independent review of one grape, run by the implement loop between "grape done" and "grape closed".
#   grape-review.sh <story-id> <task-id> review|confirm
# The reviewer is a separate `claude -p` process on the model the `@verifier` alias names in
# .archon/config.yaml (the same alias verify and confirm use, so it is never the model that wrote the
# code: tests/test_reviewer_independence.py enforces that). TR_VERIFIER_MODEL overrides it for tests.
set -eu

[ "$#" -eq 3 ] || { echo "usage: grape-review.sh <story-id> <task-id> review|confirm" >&2; exit 2; }
story=$1 task=$2 mode=$3
case "$mode" in review | confirm) ;; *) echo "mode must be review or confirm" >&2; exit 2 ;; esac

cfg=.archon/config.yaml
cmd=.archon/commands/team-rocket-grape-review.md
[ -f "$cmd" ] || { echo "missing $cmd: run from the project root" >&2; exit 1; }

alias_field() { # alias_field <field>: a field of the @verifier alias in config.yaml
    awk -v want="$1" '
        /^  "@verifier":/ { inside = 1; next }
        inside && /^  "/ { exit }
        inside && $1 == want ":" { print $2; exit }
    ' "$cfg"
}

model=${TR_VERIFIER_MODEL:-$(alias_field model)}
provider=${TR_VERIFIER_PROVIDER:-$(alias_field provider)}
[ -n "$model" ] || { echo "no @verifier model in $cfg" >&2; exit 1; }
[ "${provider:-claude}" = "claude" ] || { echo "@verifier provider $provider is not supported by grape-review.sh (claude only)" >&2; exit 1; }

body=$(awk 'BEGIN { n = 0 } /^---$/ { n++; next } n >= 2 && !/^<!-- GENERATED/' "$cmd")
prompt=$(printf '%s\n' "$body" | sed "s|\$ARGUMENTS|$story $task $mode|g")

# The reviewer may write only its own review file. It runs with Bash and edit rights so it can run the
# gates and try mutations, so we check afterwards: any change outside a planning/ directory is refused.
snapshot() { git status --porcelain --untracked-files=all 2>/dev/null | sort || true; }
before=$(snapshot)

# The prompt goes on stdin: --allowedTools takes a variable number of values and would swallow a trailing prompt.
printf '%s\n' "$prompt" | "${CLAUDE_BIN_PATH:-claude}" -p --model "$model" --no-session-persistence \
    --permission-mode acceptEdits --allowedTools "Read,Grep,Glob,Bash,Write,Edit"

after=$(snapshot)
changed=$(printf '%s\n%s\n' "$before" "$after" | sort | uniq -u | sed 's/^...//' | grep -v '^$' | grep -v '/planning/\|^planning/' || true)
if [ -n "$changed" ]; then
    echo "grape-review: the reviewer changed files outside planning/ (it must never edit code):" >&2
    printf '%s\n' "$changed" >&2
    exit 1
fi
