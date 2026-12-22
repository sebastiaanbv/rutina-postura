#!/bin/bash
# publica desarrollo en main: publica.sh <sha de desarrollo> "<titulo>" <cuerpo.md>
S=/tmp/claude-0/s/413735087507/scratchpad; R=repos/sebastiaanbv/rutina-postura
c=$(bash $S/ci_espera.sh $1) || { echo "CI desarrollo sin terminar: $c"; exit 1; }
echo "desarrollo: $c"; echo "$c" | grep -q "failure\|cancelled\|timed_out" && { echo ROJO; exit 1; }
n=$(gh api $R/pulls -f title="$2" -f head=desarrollo -f base=main -F body=@$3 -q .number) || exit 1
echo "PR $n"; sleep 25
h=$(gh api $R/pulls/$n -q .head.sha); [ "$h" = "$1" ] || { echo "la cabeza cambio: $h"; exit 1; }
c=$(bash $S/ci_espera.sh $1) || exit 1; echo "PR: $c"; echo "$c" | grep -q "failure\|cancelled\|timed_out" && { echo ROJO; exit 1; }
m=$(gh api -X PUT $R/pulls/$n/merge -f merge_method=merge -f sha=$1 -q .sha) || exit 1
echo "main $m"; bash $S/pages_espera.sh $m
