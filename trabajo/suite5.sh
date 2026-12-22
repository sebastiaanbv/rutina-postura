#!/bin/bash
# suite5.sh <repo>: las dos pasadas completas EN GITHUB sobre el commit ya subido. La maquina local no da para mas.
R=repos/sebastiaanbv/rutina-postura
cd "$1" || exit 2
grep -q 'hu/\*\*' .github/workflows/pruebas.yml || { echo "A tu rama le falta el flujo nuevo: git merge --no-edit sprint/v43, push, y repite."; exit 2; }
[ -z "$(git status --short)" ] || { echo "Hay cambios sin commit: la corrida seria de otra cosa."; exit 2; }
H=$(git rev-parse HEAD); B=$(git branch --show-current)
[ "$(git ls-remote origin refs/heads/$B | cut -f1)" = "$H" ] || { echo "Falta el push de $B."; exit 2; }
echo "== GitHub, $B $H"
for i in $(seq 1 90); do
  r=$(gh api "$R/commits/$H/check-runs" --jq '.check_runs[]|[.id,.name,.status,(.conclusion//"-")]|join(" ")' 2>/dev/null)
  [ "$(echo "$r" | grep -c ' completed ')" -ge 2 ] && ! echo "$r" | grep -q "queued\|in_progress\|pending" && break
  sleep 15
done
echo "$r"; mal=0
while read -r id n st c; do [ -z "$id" ] && continue; gh api "$R/actions/jobs/$id/logs" > "$1.gh.txt" 2>/dev/null
  echo "-- $n: $c"; grep -A8 "FALLA\]" "$1.gh.txt" | cut -c30-400 | head -60; grep "pruebas ·" "$1.gh.txt" | cut -c30-250
  [ "$c" = success ] || mal=1; done <<< "$r"
[ $mal = 0 ] && [ -n "$r" ] && echo VERDE || { echo ROJO; exit 1; }
