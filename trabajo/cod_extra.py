B = "/tmp/claude-0/s/413735087507/scratchpad/wt/h94c/"


def cam(p, prs):
    s = open(B + p, encoding="utf8").read()
    for a, b in prs:
        assert s.count(a) == 1, (p, s.count(a), a[:90])
        s = s.replace(a, b)
    open(B + p, "w", encoding="utf8").write(s)


cam("index.html", [('''  .btn{min-height:54px''', '''  /* la pagina sin su codigo (faltaCodigo, al final): tapa la app, que no responderia */
  .sincod{position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;justify-content:center;gap:var(--s4);padding:var(--s4);background:var(--bg);color:var(--tx);font-size:var(--t-md);text-align:center}
  .sincod p{max-width:34ch;margin:0 auto} .sincod .btn{width:auto;margin:0 auto}
  .btn{min-height:54px''')])
a = '''    test("con la caché vacía, la primera apertura con red vuelve a guardar todo ASSETS, y la siguiente sin red lo tiene",async()=>{
'''
cam("tests/pruebas_sw.js", [(a, '''    /* HU-94: el codigo va en app-<version>.js. El nombre cambia en cada version: asi una
       pagina nueva no arranca nunca con el codigo de la anterior guardado en el telefono */
    test("la página pide su código por el nombre de su versión, y ese archivo se guarda al instalar",async app=>{
      const s=await montar({sinCopia:true}),h=await (await fetch("../index.html",{cache:"no-store"})).text(),l=[...h.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
      expect(l).toEqual(["app-"+app.ev("VERSION").split(" ")[0]+".js"]);expect(s.assets).toContain(l[0]);expect(s.assets.filter(a=>/^app-/.test(a))).toEqual(l);});
    test("si el código no llega, la página lo dice y deja reintentar, en vez de quedarse muda",app=>{
      const g=app.doc.querySelector('script[src^="app-"]');expect(g.getAttribute("onerror")).toBe("faltaCodigo()");
      app.w.faltaCodigo();const d=app.$(".sincod"),r=d.getBoundingClientRect();
      try{expect(d.getAttribute("role")).toBe("alert");expect(d.textContent).toContain("Tus datos siguen guardados");
        expect(d.querySelector("button").textContent).toBe("Reintentar");expect(d.querySelector("button").getBoundingClientRect().height>=44).toBe(true);
        expect([r.top,r.left,r.width,r.height]).toEqual([0,0,app.doc.documentElement.clientWidth,app.w.innerHeight]);}finally{d.remove();}});
''' + a)])
cam("tests/pruebas_asistente.js", [('''"tests/referencia_records_v36.js"];
      for(const a of archivos){''', '''"tests/referencia_records_v36.js"].concat(app.$$('script[src^="app-"]').map(x=>x.getAttribute("src")));
      for(const a of archivos){'''), ('''con forma de clave de Anthropic",async()=>{''', '''con forma de clave de Anthropic",async app=>{''')])
