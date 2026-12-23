"""version55.py: cambia nombre del codigo, VERSION y CACHE a la v55 en wt/v55. Repetible."""
import re,subprocess
S="/tmp/claude-0/s/413735087507/scratchpad/";B=S+"wt/v55/"
subprocess.run(["python3",S+"codigo51.py",B,"v55"],check=True)
def cam(p,r,n):
    s=open(B+p,encoding="utf8").read();s2,c=re.subn(r,n,s);assert c==1,(p,r,c);open(B+p,"w",encoding="utf8").write(s2)
cam("app-v55.js",r'const VERSION="[^"]*"','const VERSION="v55 · pulido"')
cam("sw.js",r'(const CACHE ?= ?")mi-rutina-v\d+"',r'\1mi-rutina-v43"')
