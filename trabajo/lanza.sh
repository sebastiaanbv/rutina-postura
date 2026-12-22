#!/bin/bash
# lanza.sh <PR sprint->desarrollo> <sha cabeza> "<titulo release>" <cuerpo.md>: espera CI, une a desarrollo y publica
S=/tmp/claude-0/s/413735087507/scratchpad; R=repos/sebastiaanbv/rutina-postura
sleep 30
c=$(bash $S/ci_espera.sh $2) || { echo "CI sin terminar: $c"; exit 1; }
echo "sprint: $c"; echo "$c" | grep -q "failure\|cancelled\|timed_out" && { echo ROJO; exit 1; }
m=$(gh api -X PUT $R/pulls/$1/merge -f merge_method=merge -f sha=$2 -q .sha) || exit 1
echo "desarrollo $m"; sleep 25
bash $S/publica.sh $m "$3" $4
