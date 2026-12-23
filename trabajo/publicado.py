#!/usr/bin/env python3
"""Lo que un telefono ya guardo no lo vuelve a pedir: si cambia, cambia de nombre o de caja.

Uso, desde la raiz del repo:
    python tests/publicado.py [ref de lo publicado, por defecto origin/main]

sw.js entrega primero la copia guardada de casi todo. Un arreglo en app-v51.js publicado con ese
mismo nombre no llegaria nunca a quien ya tiene la v51: abriria la pagina nueva con el codigo de
antes. Ninguna prueba del navegador lo ve, porque depende de lo que ya esta publicado; por eso
esto compara con main, en cada PR.
"""
import re
import subprocess
import sys

RED = re.compile(r"^(\./|index\.html|entrenador\.js|.*\.webmanifest)$")  # red primero en sw.js
CODIGO = re.compile(r"^app-[\w.-]+\.js$")


def caja(sw, nombre):
    m = re.search(r'const ' + nombre + r' = "([^"]+)"', sw)
    return m and m[1]


def guardados(sw):
    m = re.search(r"const ASSETS = \[(.*?)\]", sw, re.S)
    return re.findall(r'"([^"]+)"', m[1]) if m else []


def problemas(antes, ahora, cambiados):
    """antes y ahora: el texto de sw.js. cambiados: los archivos que estan en los dos con otro contenido."""
    l = ["%s cambió y conserva el nombre: ponle el de la versión nueva (VERSION, app-<versión>.js, la página y ASSETS)" % a
         for a in cambiados if CODIGO.match(a)]
    if caja(antes, "CACHE") == caja(ahora, "CACHE"):
        fijos = [a for a in guardados(ahora) if not RED.match(a) and not CODIGO.match(a)]
        q = [a for a in cambiados if a in fijos or a.startswith("vendor/") and a.endswith(".js")]
        q += sorted(set(guardados(antes)) ^ set(guardados(ahora)))
        if q:
            l.append("CACHE sigue en %s y cambió lo que guarda: %s" % (caja(ahora, "CACHE"), ", ".join(q)))
    f = [a for a in cambiados if a.startswith("figs/")]
    if f and caja(antes, "FIGURAS") == caja(ahora, "FIGURAS"):
        l.append("FIGURAS sigue en %s y cambiaron figuras: %s" % (caja(ahora, "FIGURAS"), ", ".join(f[:5])))
    return l


def git(*a):
    return subprocess.run(("git",) + a, check=True, capture_output=True, text=True, encoding="utf-8").stdout


def main():
    ref = sys.argv[1] if len(sys.argv) > 1 else "origin/main"
    with open("sw.js", encoding="utf-8") as f:
        ahora = f.read()
    l = problemas(git("show", ref + ":sw.js"), ahora, git("diff", "--name-only", "--diff-filter=M", ref).split("\n"))
    print("\n".join("- " + x for x in l) or "Lo que los teléfonos ya guardaron no cambia, o cambia de nombre.")
    return 1 if l else 0


if __name__ == "__main__":
    sys.exit(main())
