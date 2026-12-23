# lo que encontro la revision de la v51. endurece52.py <carpeta>  (con el codigo ya en app-v52.js)
import shutil,sys
S="/tmp/claude-0/s/413735087507/scratchpad/";B=sys.argv[1].rstrip("/")+"/"
def cam(p,L):
    s=open(B+p,encoding="utf8").read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:110]); s=s.replace(a,b)
    open(B+p,"w",encoding="utf8").write(s)
shutil.copy(S+"publicado.py",B+"tests/publicado.py")
cam(".github/workflows/pruebas.yml",[('''      - name: Pruebas automáticas
''','''      # HU-94: el telefono no vuelve a pedir lo que ya guardo. Un arreglo con el mismo nombre no le llega
      - name: Lo ya publicado cambia de nombre
        if: github.event_name == 'pull_request'
        run: git fetch --depth=1 origin main && python tests/publicado.py FETCH_HEAD
      - name: Pruebas automáticas
''')])
cam("tests/pruebas_run.py",[("import run  # noqa: E402\n","import publicado  # noqa: E402\nimport run  # noqa: E402\n"),('''

if __name__ == "__main__":
    unittest.main(verbosity=2)''','''

class Publicado(unittest.TestCase):
    """tests/publicado.py: lo que un telefono ya guardo cambia de nombre o de caja."""

    def sw(self, cache="c-1", app="app-v1.js", figuras="f-1"):
        return 'const CACHE = "%s";\\nconst FIGURAS = "%s";\\nconst ASSETS = ["./", "index.html", "%s",\\n  "anatomia.js", "entrenador.js", "m.webmanifest"];' % (cache, figuras, app)

    def test_el_codigo_ya_publicado_no_cambia_con_el_mismo_nombre_ni_subiendo_la_caja(self):
        for c in ("c-1", "c-2"):
            l = publicado.problemas(self.sw(), self.sw(cache=c), ["app-v1.js", "index.html"])
            self.assertEqual(len(l), 1)
            self.assertIn("app-v1.js cambió", l[0])

    def test_una_version_nueva_lleva_otro_nombre_y_otra_caja(self):
        self.assertEqual(publicado.problemas(self.sw(), self.sw("c-2", "app-v2.js"), ["index.html", "sw.js", "anatomia.js"]), [])
        l = publicado.problemas(self.sw(), self.sw("c-1", "app-v2.js"), ["index.html", "sw.js"])
        self.assertEqual(len(l), 1)
        self.assertIn("CACHE sigue en c-1", l[0])

    def test_lo_que_va_primero_por_la_copia_pide_caja_nueva_y_lo_que_va_por_red_no(self):
        self.assertEqual(publicado.problemas(self.sw(), self.sw(), ["index.html", "entrenador.js", "m.webmanifest", "DISENO.md"]), [])
        for a in ("anatomia.js", "vendor/sdk.js"):
            self.assertIn(a, publicado.problemas(self.sw(), self.sw(), [a])[0])
        self.assertIn("FIGURAS", publicado.problemas(self.sw(), self.sw("c-2", "app-v2.js"), ["figs/remo.js"])[0])
        self.assertEqual(publicado.problemas(self.sw(), self.sw("c-2", "app-v2.js", "f-2"), ["figs/remo.js"]), [])

    def test_lee_el_sw_de_verdad(self):
        sw = (Path(__file__).resolve().parent.parent / "sw.js").read_text(encoding="utf-8")
        self.assertTrue(publicado.caja(sw, "CACHE") and publicado.caja(sw, "FIGURAS"))
        self.assertEqual(len([a for a in publicado.guardados(sw) if publicado.CODIGO.match(a)]), 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)''')])
s=open(B+"index.html",encoding="utf8").read()
i=s.index("<script>/* sin su codigo la pagina no hace nada");j=s.index('<script src="app-');k=s.index("</script>",j)+len("</script>")
nom=s[j:k].split('"')[1]
s=s[:i]+'''<script>/* sin su codigo la pagina no hace nada: se dice, y se deja reintentar. Pasa si la descarga se
   corto a la mitad de una actualizacion, o si no termina; los datos no se tocan. Reintentar pide antes
   el archivo sin la cache del navegador: si guardo un error, recargar solo lo repetia */
var sinCod=null,esperaCod=setTimeout(function(){faltaCodigo(true);},15000);
function faltaCodigo(tarda){clearTimeout(esperaCod);var d=sinCod;if(!d){d=sinCod=document.createElement("div");d.className="sincod";d.setAttribute("role","alert");
    d.innerHTML='<p></p><button type="button" class="btn">Reintentar</button>';
    d.lastChild.onclick=function(){var r=function(){location.reload();};setTimeout(r,8000);fetch(document.querySelector('script[src^="app-"]').src,{cache:"reload"}).then(r,r);};
    document.body.appendChild(d);}
  d.firstChild.innerHTML=(tarda?'<b>La app está tardando en descargarse.</b> Si la conexión es lenta, espera un poco. Si no, vuelve a intentarlo.':'<b>La app no terminó de descargarse.</b> Revisa la conexión y vuelve a intentarlo.')+' Tus datos siguen guardados.';}
function hayCodigo(){clearTimeout(esperaCod);if(sinCod)document.body.removeChild(sinCod);sinCod=null;}</script>
<script src="'''+nom+'''" onload="hayCodigo()" onerror="faltaCodigo()"></script>'''+s[k:]
open(B+"index.html","w",encoding="utf8").write(s)
cam("index.html",[('''.sincod{position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;justify-content:center;gap:var(--s4);padding:var(--s4);''','''.sincod{position:fixed;top:0;right:0;bottom:0;left:0;z-index:999;overflow:auto;display:flex;flex-direction:column;padding:var(--s4);'''),
 ('''.sincod p{max-width:34ch;margin:0 auto} .sincod .btn{width:auto;margin:0 auto}''','''.sincod p{max-width:34ch;margin:auto auto 0} .sincod .btn{flex:none;width:auto;margin:var(--s4) auto auto}''')])
cam("tests/pruebas_sw.js",[('''      app.w.faltaCodigo();const d=app.$(".sincod"),r=d.getBoundingClientRect();
      try{expect(d.getAttribute("role")''','''      expect(g.getAttribute("onload")).toBe("hayCodigo()");
      app.w.faltaCodigo();const d=app.$(".sincod"),r=d.getBoundingClientRect(),pide=app.w.fetch,st=app.w.setTimeout,p=[];
      try{expect(d.getAttribute("role")'''),
 ('''        expect([r.top,r.left,r.width,r.height]).toEqual([0,0,app.doc.documentElement.clientWidth,app.w.innerHeight]);}finally{d.remove();}});''',
 '''        expect([r.top,r.left,r.width,r.height]).toEqual([0,0,app.doc.documentElement.clientWidth,app.w.innerHeight]);
        /* recargar no basta: si el navegador guardo el error, lo repite. Antes, el archivo sin su cache */
        app.w.setTimeout=()=>0;app.w.fetch=(u,o)=>{p.push([u,o]);return new Promise(()=>{});};d.querySelector("button").click();
        expect(p).toEqual([[g.src,{cache:"reload"}]]);}finally{app.w.fetch=pide;app.w.setTimeout=st;app.w.hayCodigo();}
      expect(!!app.$(".sincod")).toBe(false);});
    test("si el código tarda, lo dice sin dar nada por perdido; si luego falla, lo cambia; y si llega, el aviso se va",async app=>{
      app.ev("esperaCod=setTimeout(()=>{window.__tarde=1;},30)");app.w.faltaCodigo();await app.espera(60);expect(app.w.__tarde).toBe(undefined);
      app.w.faltaCodigo(true);expect(app.texto(".sincod")).toContain("está tardando en descargarse");expect(app.texto(".sincod")).toContain("Tus datos siguen guardados");
      app.w.faltaCodigo();expect(app.$$(".sincod").length).toBe(1);expect(app.texto(".sincod")).toContain("no terminó de descargarse");
      app.w.hayCodigo();expect(app.$$(".sincod").length).toBe(0);app.w.hayCodigo();});''')])
cam("sw.js",[('''/* HU-94: el codigo de la app va a pasar a su archivo, app-<version>.js, y una pagina sin
   el suyo no abre.''','''/* HU-94: el codigo de la app va en su archivo, app-<version>.js, y una pagina sin el suyo
   no abre. Ese archivo sale siempre de la copia: el que ya se publico no cambia nunca con el
   mismo nombre (tests/publicado.py).'''),('''senal mala tambien se atasca el cuerpo, y la app es un solo archivo que
     no pinta nada util hasta tenerlo completo.''','''senal mala tambien se atasca el cuerpo, y la pagina no pinta nada util
     hasta tenerlo completo.'''),("(figurasSinRed en index.html)","(figurasSinRed, en app-<version>.js)")])
cam("entrenador.js",[("(entCarga, en index.html)","(entCarga, en app-<version>.js)")])
cam("biblioteca.js",[("bibCarga() de index.html","bibCarga() de app-<version>.js")])
cam("DISENO.md",[("El mapa vive en la constante `MAPA` dentro de `index.html`","El mapa vive en la constante `MAPA` de `app-<versión>.js`"),
 ('''Al publicar otra versión se renombra y se cambia en la página y en `ASSETS`.''','''Al publicar otra versión se renombra y se cambia en la página y en `ASSETS`.
- **Lo ya publicado no cambia con el mismo nombre.** El código sale siempre de la copia del teléfono: un arreglo en
  `app-v51.js` no llegaría nunca a quien ya tiene la v51. Cualquier cambio, por pequeño que sea, lleva versión nueva
  («v51.1 · …», `app-v51.1.js`) y otra `CACHE`. Lo comprueba `tests/publicado.py` en cada PR, contra `main`.''')])
cam("docs/ia-claude.md",[("en `index.html` solo quedan el botón, la hoja y la descarga","en `index.html` y `app-<versión>.js` solo quedan el botón, la hoja y la descarga")])
print("ok")
