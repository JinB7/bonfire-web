#!/usr/bin/env bash
# PostToolUse(Edit|Write): 고친 파일을 기록하고, src의 .tsx면 바로 bonfire 점검을 돌린다.
# 기록은 stop-check.sh가 끝내기 전 점검에 쓴다. 메인 세션과 에이전트는 따로 기록한다.

input=$(cat)
file=$(jq -r '.tool_input.file_path // empty' <<<"$input")
key=$(jq -r '.agent_id // ("main-" + .session_id)' <<<"$input")

case "$file" in
  "$CLAUDE_PROJECT_DIR"/*.ts | "$CLAUDE_PROJECT_DIR"/*.tsx | "$CLAUDE_PROJECT_DIR"/*.js | "$CLAUDE_PROJECT_DIR"/*.jsx | "$CLAUDE_PROJECT_DIR"/*.mjs) ;;
  *) exit 0 ;;
esac

dir="${TMPDIR:-/tmp}/claude-bonfire-hooks"
mkdir -p "$dir"
echo "$file" >>"$dir/$key.edited"

[[ $file == "$CLAUDE_PROJECT_DIR"/src/*.tsx && $file != *.test.tsx ]] || exit 0

if ! out=$("$CLAUDE_PROJECT_DIR/scripts/check-bonfire.sh" "$file"); then
  {
    echo "Bonfire 점검에 걸렸습니다. .claude/skills/bonfire/SKILL.md 기준으로 고치세요."
    echo "$out"
  } >&2
  exit 2
fi
