#!/bin/bash
# rehace la v51 sobre la v50 final: monta51.sh "<frase de medidas>" (en wt/h94c, sin cometer)
set -e
S=/tmp/claude-0/s/413735087507/scratchpad; cd $S/wt/h94c
git checkout -q -- . ; rm -f app-v51.js; git checkout -q -B hu/94-codigo "${2:-sprint/v50}"
python3 $S/cod_pruebas.py; python3 $S/cod_extra.py; python3 $S/textos51.py . "$1"; python3 $S/codigo51.py . v51
git status --short
