#!/bin/bash
# monta53.sh: une las tres ramas de la v53 sobre sprint/v52 en wt/v53 (rama sprint/v53). Para al primer choque.
set -e
S=/tmp/claude-0/s/413735087507/scratchpad; cd /home/user/rutina-postura; git fetch -q origin sprint/v52 hu/98-letra hu/99-buscar hu/100-orden
[ -d $S/wt/v53 ] || git worktree add -q -b sprint/v53 $S/wt/v53 origin/sprint/v52
cd $S/wt/v53
F=$'\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01FFXe88qd9vuwzSLkc1rDQA'
for r in "$@"; do git merge -q --no-ff origin/$r -m "Une $r$F" || { echo "CHOQUE en $r"; git diff --name-only --diff-filter=U; exit 1; }; echo "unida $r"; done
