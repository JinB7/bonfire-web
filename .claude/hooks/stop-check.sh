#!/usr/bin/env bash
# Stop·SubagentStop: 이번에 고친 파일이 있으면 bonfire 점검, lint, typecheck를 돌린다.
# 걸리면 종료 코드 2로 막아 고치게 한다. 3번 연속 막히면 "확인 필요"로 넘기고 끝내게 한다.
MAX_BLOCKS=3

input=$(cat)
key=$(jq -r '.agent_id // ("main-" + .session_id)' <<<"$input")
dir="${TMPDIR:-/tmp}/claude-bonfire-hooks"
edited="$dir/$key.edited"
count_file="$dir/$key.count"

[ -s "$edited" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0

files=()
tsx=()
while read -r f; do
  [ -f "$f" ] || continue
  files+=("$f")
  [[ $f == "$CLAUDE_PROJECT_DIR"/src/*.tsx && $f != *.test.tsx ]] && tsx+=("$f")
done < <(sort -u "$edited")

errors=""
if [ ${#tsx[@]} -gt 0 ] && ! out=$(scripts/check-bonfire.sh "${tsx[@]}"); then
  errors+="## bonfire 점검 (.claude/skills/bonfire/SKILL.md 기준)"$'\n'"$out"$'\n\n'
fi
if [ ${#files[@]} -gt 0 ] && ! out=$(npm run --silent lint -- "${files[@]}" 2>&1); then
  errors+="## lint"$'\n'"$out"$'\n\n'
fi
if ! out=$(npm run --silent typecheck 2>&1); then
  errors+="## typecheck"$'\n'"$out"$'\n\n'
fi

if [ -z "$errors" ]; then
  rm -f "$edited" "$count_file"
  exit 0
fi

count=$(($(cat "$count_file" 2>/dev/null || echo 0) + 1))
if [ "$count" -gt "$MAX_BLOCKS" ]; then
  rm -f "$edited" "$count_file"
  exit 0
fi
echo "$count" >"$count_file"

{
  echo "끝내기 전 점검에 걸렸습니다 ($count/$MAX_BLOCKS). 아래 오류를 고치세요."
  if [ "$count" -eq "$MAX_BLOCKS" ]; then
    echo "더 고칠 수 없으면 남은 오류를 결과의 '확인 필요'에 적고 끝내세요. 다음에는 막지 않습니다."
  fi
  echo
  echo "$errors"
} >&2
exit 2
