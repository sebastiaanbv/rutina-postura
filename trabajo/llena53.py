import sys
S="/tmp/claude-0/s/413735087507/scratchpad/";t=open(S+"pr_v53.md",encoding="utf8").read()
suite="Suite completa en GitHub sobre 7330a1c: 2198 pruebas, 2197 bien, 0 fallos y 1 omitida, en las dos pasadas. El commit que sigue solo cambia una palabra de `RESUMEN-NOCHE.md`."
rev=("Revisión independiente sobre 7330a1c: APROBADO, sin bloqueantes. Queda para la v54 un hallazgo que no bloquea: en salud, la revisión de la semana con IA "
 "(apagada de fábrica) mide a media semana de otra forma que Progreso y puede proponer una serie de más donde Progreso da la meta por cumplida.")
open(S+"pr_v53f.md","w",encoding="utf8").write(t.replace("@@SUITE@@",suite).replace("@@REVISION@@",rev))
