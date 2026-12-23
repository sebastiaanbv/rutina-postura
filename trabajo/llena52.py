"""llena52.py <linea de suite>: escribe pr_v52f.md con la verificacion final de la v52."""
import sys
S="/tmp/claude-0/s/413735087507/scratchpad/"
t=open(S+"pr_v52.md",encoding="utf8").read()
rev=("Revisión independiente: la primera la rechazó, porque quedaban caminos que proponían sumar series a una zona con molestia. "
 "Arreglado, la segunda aprobó 6106878. Después, 640ffb0 añade una línea a `sinDolor`: la que esa misma revisión propuso y probó en una copia "
 "(51 pares de ejercicios pasan a 0, sin cambios cuando no hay molestias). 203e492 solo cambia dos pruebas que esperaban lo de antes. Esos dos commits no pasaron por otra revisión; sí por la suite completa.")
assert "@@SUITE@@" in t and "@@REVISION@@" in t
open(S+"pr_v52f.md","w",encoding="utf8").write(t.replace("@@SUITE@@",sys.argv[1]).replace("@@REVISION@@",rev))
