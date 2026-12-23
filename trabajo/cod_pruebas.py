"""Las pruebas que leen el codigo fuente pasan por Pruebas.fuente(): la pagina con su
app-<version>.js dentro, si lo tiene. Vale antes y despues de separar el codigo."""
import re
B = "/tmp/claude-0/s/413735087507/scratchpad/wt/h94c/tests/"


def cam(p, prs):
    s = open(B + p, encoding="utf8").read()
    for a, b, *n in prs:
        n = n[0] if n else 1
        assert s.count(a) == n, (p, s.count(a), a[:100])
        s = s.replace(a, b)
    open(B + p, "w", encoding="utf8").write(s)


cam("lib.js", [
    ('''  G.Pruebas={reducido:reducido,''', '''  /* el codigo de la app tal como lo ve quien lo lee: index.html con su app-<version>.js
     puesto en su sitio. Para las pruebas que miran el texto del programa */
  async function fuente(){
    const lee=a=>fetch("../"+a,{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error(a+": "+r.status);return r.text();});
    const h=await lee("index.html"),m=/<script src="(app-[\\w.-]+\\.js)"[^>]*><\\/script>/.exec(h);if(!m)return h;
    const c=await lee(m[1]);return h.replace(m[0],()=>"<script>\\n"+c+"</script>");}

  G.Pruebas={reducido:reducido,fuente:fuente,'''),
])
F = 'await fetch("../index.html",{cache:"no-store"}).then(r=>r.text())'
cam("pruebas_coherencia.js", [('''  const fuente=()=>fetch("../index.html",{cache:"no-store"}).then(r=>r.text());''', '''  const fuente=()=>Pruebas.fuente();''')])
cam("pruebas_hojas.js", [(F, 'await Pruebas.fuente()')])
cam("pruebas_mapa.js", [
    (F, 'await Pruebas.fuente()', 2),
    ('''(await fetch("../"+a,{cache:"no-store"}).then(r=>r.text()))''', '''(await (a==="index.html"?Pruebas.fuente():fetch("../"+a,{cache:"no-store"}).then(r=>r.text())))'''),
    ('''const s=(await lee("index.html"))''', '''const s=(await Pruebas.fuente())'''),
])
cam("pruebas_movimiento.js", [('''(await lee("index.html"))''', '''(await Pruebas.fuente())''')])
cam("pruebas_avisos.js", [('''expect(await (await fetch("../index.html",{cache:"no-store"})).text())''', '''expect(await Pruebas.fuente())''')])
cam("pruebas_sw.js", [('''h=await (await fetch("../index.html",{cache:"no-store"})).text()''', '''h=await Pruebas.fuente()''')])
cam("pruebas_entrenador.js", [
    ('''const h=await app.w.fetch("index.html").then(r=>r.text());["Otra rutina hoy"''', '''const h=await Pruebas.fuente();["Otra rutina hoy"'''),
    ('''h=await lee("index.html"),C={"index.html":''', '''h=await Pruebas.fuente(),C={"index.html":'''),
])
