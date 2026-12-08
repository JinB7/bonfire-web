#!/usr/bin/env bash
# Bonfire 금지 클래스 점검. 기준은 .claude/skills/bonfire/SKILL.md
# 사용: scripts/check-bonfire.sh [파일...]  (파일을 안 주면 src의 모든 .tsx, 테스트 파일 제외)
# 걸린 줄이 있으면 출력하고 1로 끝난다.

if [ $# -eq 0 ]; then
  set -- $(find src -name '*.tsx' ! -name '*.test.tsx')
fi

grep -nHE \
  -e '\[#[0-9a-fA-F]{3,8}\]|rgba?\(|style=\{\{|\[var\(--' \
  -e '\b(bg|text|border|ring|outline|fill|stroke|divide)-(white|black|(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]+)\b' \
  -e '\b(bg|text|border|ring|outline)-[a-z-]+/[0-9]+' \
  -e '\b(drop-)?shadow(-[a-z0-9]+)?\b' \
  -e '\brounded(-[a-z]{1,2})?-(2xl|3xl|4xl|\[)|\brounded([^a-z-]|$)' \
  -e '\bfont-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)\b|\b(leading|tracking)-|\btext-(xs|sm|base|lg|[2-9]?xl)\b' \
  -e '\b(sm|xl|2xl):[^[:space:]]' \
  -e '\boutline-none\b|\bfocus(-visible)?:ring' \
  -e '\bopacity-[0-9]' \
  -e '\btext-primary([^a-z-]|$)' \
  -e '\b(bg|text|border|ring|outline|fill|stroke)-(background|foreground|card|popover|muted|accent|secondary|destructive|border|input|ring)(-foreground)?\b|\b(text|bg|border)-primary-foreground\b|\bring-offset-' \
  -e '(^|[[:space:]"'"'"'`:])-?(p[xytrblse]?|m[xytrblse]?|gap(-[xy])?|space-[xy])-(5|7|9|10|11|1[3-5]|1[7-9]|[2-9][0-9]|[1-9]\.5)\b' \
  "$@"

[ $? -eq 1 ]
