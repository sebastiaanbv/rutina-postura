import sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v53/"
def cam(p,prs):
    s=open(B+p,encoding="utf8").read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]);s=s.replace(a,b)
    open(B+p,"w",encoding="utf8").write(s)
if sys.argv[1]=="p":
    cam("tests/pruebas_biblioteca.js",[('''      /* y al reves: toda figura de EX esta marcada, menos la de los buenos dias, que con
         barra es otro ejercicio que la bisagra sin peso */''','''      /* y al reves: toda figura de EX esta marcada. La bisagra sin peso va sin figura: la de los buenos dias
         lleva una barra cargada a la espalda, y es otro ejercicio */
      expect(FS.bisagra_cadera_pie).toBe(undefined);'''),
      ('.filter(s=>marca.indexOf(s)<0)).toEqual(["good-morning"]);','.filter(s=>marca.indexOf(s)<0)).toEqual([]);')])
else:
    cam("app-v53.js",[('bird_dog:"bird-dog",bisagra_cadera_pie:"good-morning",','bird_dog:"bird-dog",'),
      ('''   que hay va adelante y atras: enseñarian otra cosa.
''','''   que hay va adelante y atras, ni bisagra_cadera_pie, que va sin peso y el que hay
   lleva una barra cargada a la espalda: enseñarian otra cosa.
''')])
