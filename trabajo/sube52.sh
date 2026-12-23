#!/bin/bash
# sube52.sh "<mensaje>": rehace la v52 desde union/v52 y la sube como un commit mas de sprint/v52
set -e
S=/tmp/claude-0/s/413735087507/scratchpad
bash $S/monta52.sh "Con dos años de datos y en un computador frenado a propósito, abrir pasa de 0,86 a 0,60 segundos (un tercio menos), y entrar en Progreso, de 0,29 a 0,23." > /dev/null
cd $S/wt/v52f; T=$(git write-tree)
C=$(printf '%s\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01FFXe88qd9vuwzSLkc1rDQA\n' "$1" | git commit-tree $T -p sprint/v52 -p union/v52)
git branch -f sprint/v52 $C; git checkout -q sprint/v52; git push -q origin sprint/v52 2>&1 | grep -v ^remote || true
git log --oneline -1 | cat; git status --short | head -3; git diff --stat HEAD~1 HEAD | cat
