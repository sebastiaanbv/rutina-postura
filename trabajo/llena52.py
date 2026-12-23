import sys
S="/tmp/claude-0/s/413735087507/scratchpad/"
t=open(S+"pr_v52.md",encoding="utf8").read()
suite="Suite completa en GitHub sobre 6106878: 2162 pruebas, 2161 bien, 0 fallos y 1 omitida, en las dos pasadas."
rev="Revisión independiente: la primera la rechazó, porque quedaban caminos que proponían sumar series a una zona con molestia. Arreglado, la segunda aprobó e8115cb. Los tres hallazgos no bloqueantes que dejó van en 6106878"
rev+={"p":"; su confirmación está en curso.","a":", ya confirmado."}[sys.argv[1]]
assert "@@SUITE@@" in t and "@@REVISION@@" in t
open(S+"pr_v52f.md","w",encoding="utf8").write(t.replace("@@SUITE@@",suite).replace("@@REVISION@@",rev))
