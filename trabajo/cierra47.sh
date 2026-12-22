#!/bin/bash
# cierra los issues y el hito de la v47. Correr solo con la v47 ya en main y Pages en verde.
R=repos/sebastiaanbv/rutina-postura
for n in 71 72 73; do
  gh api -X PATCH $R/issues/$n -f state=closed -f state_reason=completed --jq '[.number,.state]|@tsv'
  gh api -X DELETE "$R/issues/$n/labels/en%20curso" >/dev/null 2>&1
done
gh api "$R/milestones?state=open" --jq '.[]|[.number,.title,.open_issues]|@tsv'
