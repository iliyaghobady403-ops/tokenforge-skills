#!/bin/sh
# TokenForge installer - by @qyyur (https://t.me/qyyur)
# usage: curl -fsSL https://raw.githubusercontent.com/iliyaghobady403-ops/tokenforge-skills/main/install.sh | sh -s -- [--agent claude|codex|cursor|windsurf] [skill ...]
set -eu
REPO="iliyaghobady403-ops/tokenforge-skills"
RAW="https://raw.githubusercontent.com/$REPO/main/skills"
AGENT="claude"
SKILLS=""
while [ $# -gt 0 ]; do
  case "$1" in
    --agent) AGENT="$2"; shift 2 ;;
    *) SKILLS="$SKILLS $1"; shift ;;
  esac
done
[ -n "$SKILLS" ] || SKILLS="context-router repo-navigator delta-coding debug-surgeon log-distiller context-checkpoint test-targeter architecture-slicer unity-lean godot-lean unreal-lean sql-surgeon devops-delta docs-on-demand review-delta"
for s in $SKILLS; do
  case "$AGENT" in
    claude) dest=".claude/skills/$s/SKILL.md" ;;
    codex) dest=".codex/skills/$s/SKILL.md" ;;
    cursor) dest=".cursor/rules/$s.mdc" ;;
    windsurf) dest=".windsurf/rules/$s.md" ;;
    *) echo "unknown agent: $AGENT" >&2; exit 2 ;;
  esac
  mkdir -p "$(dirname "$dest")"
  curl -fsSL "$RAW/$s/SKILL.md" -o "$dest"
  echo "installed $dest"
done
echo "TokenForge: done. Less context. More code."
