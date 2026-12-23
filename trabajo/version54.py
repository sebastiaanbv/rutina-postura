"""version54.py: cambia nombre del codigo, VERSION y CACHE a la v54 en wt/v54. Repetible."""
import re,subprocess
S="/tmp/claude-0/s/413735087507/scratchpad/";B=S+"wt/v54/"
subprocess.run(["python3",S+"codigo51.py",B,"v54"],check=True)
def cam(p,r,n):
    s=open(B+p,encoding="utf8").read();s2,c=re.subn(r,n,s);assert c==1,(p,r,c);open(B+p,"w",encoding="utf8").write(s2)
cam("app-v54.js",r'const VERSION="[^"]*"','const VERSION="v54 · con criterio"')
cam("sw.js",r'(const CACHE ?= ?")mi-rutina-v\d+"',r'\1mi-rutina-v42"')
