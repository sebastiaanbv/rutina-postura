import sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v55/"
def cam(p,a,b):
    s=open(B+p,encoding="utf8").read();assert s.count(a)==1,(p,s.count(a));open(B+p,"w",encoding="utf8").write(s.replace(a,b))
if sys.argv[1]=="c":
    cam("index.html",'''    border-radius:var(--r-pill);padding:12px 20px;font-size:var(--t-sm);font-weight:var(--w-semi);
    z-index:70;''','''    /* en una linea sigue siendo una pastilla; en cuatro, con --r-pill era un ovalo que se comia las esquinas del texto */
    border-radius:24px;padding:12px 20px;font-size:var(--t-sm);font-weight:var(--w-semi);
    z-index:70;''')
