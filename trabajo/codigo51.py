"""Saca el codigo de index.html a app-<version>.js. Repetible: codigo51.py <carpeta> <version>
(p. ej. v51). No toca ni una letra del codigo: lo corta y lo pega."""
import re
import subprocess
import sys

B, V = sys.argv[1].rstrip("/") + "/", sys.argv[2]
N = "app-" + V + ".js"
h = open(B + "index.html", encoding="utf8").read()
m = re.search(r'<script src="(app-[\w.-]+\.js)"[^>]*></script>', h)
if m:  # ya separado: solo cambia de nombre
    if m[1] != N:
        subprocess.run(["git", "mv", m[1], N], cwd=B, check=True)
        h = h.replace('src="' + m[1] + '"', 'src="' + N + '"')
        open(B + "index.html", "w", encoding="utf8").write(h)
        s = open(B + "sw.js", encoding="utf8").read()
        assert s.count('"' + m[1] + '"') == 1
        open(B + "sw.js", "w", encoding="utf8").write(s.replace('"' + m[1] + '"', '"' + N + '"'))
    print("renombrado", m[1], "->", N)
    sys.exit()

a = "<script>\n/* ==== DATOS ===="
assert h.count(a) == 1
i = h.index(a)
j = h.rindex("</script>\n</body>")
cod = h[i + len("<script>\n"):j]
assert "</script" not in cod.lower() and "<!--" not in cod, "algo que en un archivo aparte se leeria distinto"
# el aviso va dentro de la pagina: si falta el archivo no hay codigo con que pintarlo
aviso = '''<script>/* sin su codigo la pagina no hace nada: se dice, y se deja reintentar. Pasa solo si
   la descarga se corto a la mitad de una actualizacion; los datos no se tocan */
function faltaCodigo(){var d=document.createElement("div");d.className="sincod";d.setAttribute("role","alert");
  d.innerHTML='<p><b>La app no terminó de descargarse.</b> Revisa la conexión y vuelve a intentarlo. Tus datos siguen guardados.</p><button type="button" class="btn">Reintentar</button>';
  d.lastChild.onclick=function(){location.reload();};document.body.appendChild(d);}</script>
'''
h = h[:i] + aviso + '<script src="' + N + '" onerror="faltaCodigo()"></script>\n' + h[j + len("</script>\n"):]
open(B + N, "w", encoding="utf8").write(cod)
open(B + "index.html", "w", encoding="utf8").write(h)
s = open(B + "sw.js", encoding="utf8").read()
q = 'const ASSETS = ["./", "index.html", "anatomia.js"'
assert s.count(q) == 1
open(B + "sw.js", "w", encoding="utf8").write(s.replace(q, 'const ASSETS = ["./", "index.html", "' + N + '", "anatomia.js"'))
print(N, len(cod), "index.html", len(h))
