#!/bin/bash
# v52 = union/v52 (codigo aun dentro de index.html) + la separacion de la v51 + sus textos. Queda en
# wt/v52f, sin cometer. monta52.sh "<frase de medidas de la v51>"
set -e
S=/tmp/claude-0/s/413735087507/scratchpad; W=$S/wt/v52f; cd $S
[ -d $W ] || git -C $S/wt/v52 worktree add -q --detach $W union/v52
cd $W; git checkout -q -f --detach union/v52; git clean -fdq
for f in cod_pruebas cod_extra; do sed "s#/wt/h94c/#/wt/v52f/#g" $S/$f.py > $S/tmp52_$f.py; done
# HU-96 cambio esa prueba: los nombres salen ahora del texto que se manda
sed -i 's#then(r=>r.text());\["Otra rutina hoy"#then(r=>r.text());[...t.split(#; s#Pruebas.fuente();\["Otra rutina hoy"#Pruebas.fuente();[...t.split(#' $S/tmp52_cod_pruebas.py
python3 $S/tmp52_cod_pruebas.py; python3 $S/tmp52_cod_extra.py
python3 $S/textos51.py . "$1"; sed -i 's/| v51 · Más rápida | en revisión |/| v51 · Más rápida | publicada |/' RESUMEN-NOCHE.md
python3 $S/codigo51.py . v51; git add -A
# aqui el arbol es la v51 + las HU; de aqui en adelante, lo de la v52
python3 $S/codigo51.py . v52; python3 $S/endurece52.py .; python3 $S/textos52.py .; git add -A
git status --short | head -40
