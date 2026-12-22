#!/usr/bin/env python3
"""Pruebas automaticas de Mi Rutina.

Uso, desde la raiz del repo:
    python tests/run.py                 corre todo; sale con 0 si pasa, 1 si algo falla
    python tests/run.py --filtro texto  solo las pruebas cuyo nombre contiene "texto"
    python tests/run.py --partes 4      reparte los escenarios entre 4 navegadores a la vez
    python tests/run.py --solo-reducido solo la pasada con menos movimiento (--solo-normal, la otra)
    python tests/run.py --servir        deja el servidor arriba para abrir el arnes a mano
    python tests/run.py --navegador X   usa ese ejecutable en vez de Edge/Chrome

Sin dependencias: levanta http.server en un hilo, abre tests/harness.html en
Edge (o Chrome) sin interfaz con un perfil temporal NUEVO en cada corrida, y lee
el resultado del DOM volcado (<script type="application/json" id="results">).

Todo corre dos veces (HU-70): tal cual y con --force-prefers-reduced-motion,
como en un telefono con «Quitar animaciones» activado.
"""
import argparse
import json
import os
import re
import select
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
NAVEGADORES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
]
# en Linux (la integracion continua de GitHub) los navegadores estan en el PATH
NAVEGADORES_PATH = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"]


def navegadores():
    rutas = [x for x in NAVEGADORES if os.path.exists(x)]
    rutas += [r for r in (shutil.which(n) for n in NAVEGADORES_PATH) if r and r not in rutas]
    return rutas
# Con ?__pruebas en la URL, el servidor mete tests/prelude.js como PRIMER
# script de index.html: asi los errores de arranque, los dialogos, las
# descargas y el service worker quedan bajo control antes de que corra la app.
# El archivo en disco no se toca.
MARCA = "__pruebas"
PRELUDIO = b'<script src="tests/prelude.js"></script>'
# El arnes lee las const de la app con eval, que la politica del archivo (CSP)
# no deja: se permite solo en la copia que se sirve a las pruebas.
SCRIPT_SRC = re.compile(rb'(<meta http-equiv="Content-Security-Policy" content="[^"]*script-src )')
# Las dos pasadas. La reducida va marcada en la URL: el arnes sabe que esperar
# (Pruebas.reducido) y correr_navegador saca de ahi la opcion del navegador, asi
# que no se puede pedir una sin la otra.
REDUCIDO = "reducido=1"
PASADAS = [("normal", ""), ("con menos movimiento", REDUCIDO)]
RETENER = "/__retener"            # ver Manejador.retener
RETENER_MAX_S = 30                # tope real de una retencion, por si nadie la suelta
PRESUPUESTO_VIRTUAL_MS = 900000   # tiempo virtual del navegador para todo el arnes
TIEMPO_REAL_S = 600               # tope real por navegador antes de rendirse (la CI da 15 min)
TIEMPO_PINTADO_S = 120            # el de las test.pintado, que corren despues: los dos caben en la CI
AVISO_PRESUPUESTO = 0.7           # avisa al pasar esta parte del presupuesto virtual

faltantes = []   # rutas que el servidor no encontro (404): una app rota por un archivo


class Manejador(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_error(self, code, message=None, explain=None):
        if code == 404:
            faltantes.append(self.path)
        super().send_error(code, message, explain)

    def retener(self):
        """Peticion que no contesta hasta que el navegador la cancela.

        Con --virtual-time-budget el reloj de Chrome solo se detiene mientras
        hay peticiones de red pendientes; lo que corre fuera del hilo principal
        sin red (FileReader leyendo un archivo) no lo frena, y el reloj salta
        al siguiente temporizador: un tope de 3 o 20 s "vence" antes de que la
        lectura termine. prelude.js abre esta peticion al empezar cada lectura
        y la cancela al terminar, asi el reloj espera a FileReader."""
        fin = time.time() + RETENER_MAX_S
        while time.time() < fin:
            # el navegador ya mando la peticion entera: lo unico que puede
            # llegar ahora es el cierre (lectura terminada, fetch cancelado)
            listo, _, _ = select.select([self.connection], [], [], 0.05)
            if listo:
                return
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        ruta, _, consulta = self.path.partition("?")
        if ruta == RETENER:
            self.close_connection = True
            self.retener()
            return
        if ruta == "/index.html" and MARCA in consulta:
            cuerpo = (RAIZ / "index.html").read_bytes()
            m = re.search(rb"<head[^>]*>", cuerpo)
            if not m:
                self.send_error(500, "index.html sin <head>")
                return
            cuerpo = cuerpo[:m.end()] + PRELUDIO + SCRIPT_SRC.sub(rb"\1'unsafe-eval' ", cuerpo[m.end():], count=1)
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(cuerpo)))
            self.end_headers()
            self.wfile.write(cuerpo)
            return
        super().do_GET()


def levantar_servidor():
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Manejador, directory=str(RAIZ)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


def correr_navegador(exe, url, virtual=True):
    """Devuelve (resultados | None, detalle, agoto_el_tope). Perfil temporal
    nuevo: sin service worker ni localStorage de corridas anteriores.
    virtual=False: con el reloj de verdad (ver correr_todo)."""
    tope = TIEMPO_REAL_S if virtual else TIEMPO_PINTADO_S
    perfil = tempfile.mkdtemp(prefix="mirutina-pruebas-")
    cmd = [exe, "--headless=new", "--disable-gpu", "--no-first-run",
           "--no-default-browser-check", "--disable-extensions", "--disable-sync",
           "--disable-background-networking", "--disable-component-update",
           "--mute-audio", "--window-size=420,900",
           "--user-data-dir=" + perfil,
           "--dump-dom", url]
    if REDUCIDO in url:
        cmd.insert(1, "--force-prefers-reduced-motion")
    if virtual:
        cmd.insert(-2, "--virtual-time-budget=%d" % PRESUPUESTO_VIRTUAL_MS)
    if sys.platform.startswith("linux") and os.environ.get("CI"):
        # los contenedores de CI no traen el sandbox de Chrome; en un equipo propio no se quita
        cmd.insert(1, "--no-sandbox")
    try:
        p = subprocess.run(cmd, capture_output=True, timeout=tope)
        salida = p.stdout.decode("utf-8", "replace")
    except subprocess.TimeoutExpired:
        return None, "no respondio en %d s" % tope, True
    except OSError as e:
        return None, "no arranco: %s" % e, False
    finally:
        for _ in range(5):   # el navegador suelta el perfil con un poco de retraso
            shutil.rmtree(perfil, ignore_errors=True)
            if not os.path.exists(perfil):
                break
            time.sleep(0.5)
    m = re.search(r'<script type="application/json" id="results">(.*?)</script>', salida, re.S)
    if not m:
        return None, "el DOM volcado no trae resultados (%d bytes de salida)" % len(salida), False
    # el contenido de un <script> se vuelca crudo, sin entidades: el arnes ya
    # escapa "<" como < para que nada cierre la etiqueta antes de tiempo
    try:
        return json.loads(m.group(1)), "", False
    except ValueError as e:
        return None, "resultados ilegibles: %s" % e, False


def con_param(url, param):
    return url + ("&" if "?" in url else "?") + param


def correr_partes(exe, url, partes):
    """Como correr_navegador, con los escenarios repartidos entre varios
    navegadores a la vez. Si una parte no responde, no responde el conjunto."""
    if partes < 2:
        return correr_navegador(exe, url)
    with ThreadPoolExecutor(partes) as grupo:
        sueltas = list(grupo.map(
            lambda i: correr_navegador(exe, con_param(url, "parte=%d/%d" % (i, partes))), range(1, partes + 1)))
    malas = ["parte %d: %s" % (i, d) for i, (r, d, _) in enumerate(sueltas, 1) if r is None]
    if malas:
        return None, "; ".join(malas), any(agoto for r, _, agoto in sueltas if r is None)
    return juntar([r for r, _, _ in sueltas]), "", False


def correr_todo(exe, url, partes):
    """Las pruebas con el reloj virtual y, despues, las test.pintado en un
    navegador con el de verdad: con el virtual Chrome puede no pintar un solo
    fotograma (en GitHub, 28 s seguidos), y ninguna espera lo arregla. Si las
    de pintado no responden sale rojo, con lo que dieron las demas."""
    res, detalle, agoto = correr_partes(exe, con_param(url, "pintado=no"), partes)
    if res is None:
        return None, detalle, agoto
    pintado, detalle, _ = correr_navegador(exe, con_param(url, "pintado=solo"), virtual=False)
    if pintado is None:
        res.setdefault("errores_arnes", []).append("las de pintado: " + detalle)
        return res, "", False
    reloj = res["reloj_ms"]
    todo = juntar([res, pintado])
    todo["reloj_ms"] = reloj
    if res.get("total") is not None:
        todo["total"] = res["total"] + (pintado.get("total") or 0)
    return todo, "", False


def juntar(partes):
    """Un solo resultado con el de todas las partes."""
    res = {"terminado": all(r.get("terminado") for r in partes),
           "reloj_ms": max(r.get("reloj_ms") or 0 for r in partes),
           "total": partes[0].get("total")}
    for campo in ("pruebas", "plan", "errores_arnes", "errores_sueltos"):
        res[campo] = [x for r in partes for x in r.get(campo, [])]
    return res


def imprimir(res, exe, segundos):
    pruebas = res.get("pruebas", [])
    ok = [p for p in pruebas if p["estado"] == "ok"]
    fallas = [p for p in pruebas if p["estado"] == "falla"]
    omit = [p for p in pruebas if p["estado"] == "omitida"]
    marca = {"ok": "  ok ", "falla": "FALLA", "omitida": "omit "}
    esc = None
    for p in pruebas:
        if p["escenario"] != esc:
            esc = p["escenario"]
            print("\n== %s" % esc)
        print("  [%s] %s  (%d ms)" % (marca[p["estado"]], p["nombre"], p.get("ms", 0)))
        if p["estado"] == "falla":
            for linea in str(p.get("error", "")).splitlines()[:12]:
                print("          " + linea)
        if p["estado"] == "omitida":
            print("          motivo: " + p.get("motivo", ""))
            for linea in str(p.get("evidencia", "")).splitlines()[:4]:
                print("          hoy:    " + linea)
    extra = []
    if not res.get("terminado"):
        extra.append("el arnes no termino (subir PRESUPUESTO_VIRTUAL_MS o buscar una prueba colgada)")
        # lo planeado que no aparece; la primera es la que estaba corriendo
        hechas = Counter("%s › %s" % (p["escenario"], p["nombre"]) for p in pruebas)
        faltan = []
        for x in res.get("plan", []):
            if hechas[x]:
                hechas[x] -= 1
            else:
                faltan.append(x)
        if faltan:
            extra.append("no llegaron a correr (%d), la primera es la que corria:\n   %s" % (
                len(faltan), "\n   ".join(faltan)))
    if res.get("total") is not None and len(res.get("plan", [])) != res["total"]:
        extra.append("el reparto en partes planeo %d pruebas de %d" % (len(res.get("plan", [])), res["total"]))
    for e in res.get("errores_arnes", []):
        extra.append("error del arnes: " + e)
    for e in res.get("errores_sueltos", []):
        extra.append("error de la app fuera de una prueba: " + e)
    if faltantes:
        extra.append("archivos no encontrados (404): " + ", ".join(sorted(set(faltantes))))
    for e in extra:
        print("\n!! " + e)
    # el reloj virtual que gasto el arnes: si se acerca al presupuesto, la
    # siguiente prueba que se anada puede dejarlo sin terminar
    reloj = ""
    if res.get("reloj_ms") is not None:
        reloj = " · reloj virtual %d de %d s" % (res["reloj_ms"] // 1000, PRESUPUESTO_VIRTUAL_MS // 1000)
        if res["reloj_ms"] > AVISO_PRESUPUESTO * PRESUPUESTO_VIRTUAL_MS:
            print("\n!! aviso: el arnes gasto el %d %% del reloj virtual; sube PRESUPUESTO_VIRTUAL_MS en tests/run.py" % (
                100 * res["reloj_ms"] // PRESUPUESTO_VIRTUAL_MS))
    print("\n%d pruebas · %d ok · %d fallan · %d omitidas · %.1f s%s · %s" % (
        len(pruebas), len(ok), len(fallas), len(omit), segundos, reloj, Path(exe).name))
    return not fallas and not extra and len(pruebas) > 0


def pasada(candidatos, url, partes):
    """Corre el arnes con el primer navegador que responda: (resultados, exe),
    o (None, None) si ninguno devuelve nada."""
    for exe in candidatos:
        faltantes.clear()
        res, detalle, agoto = correr_todo(exe, url, partes)
        if res is not None:
            return res, exe
        if agoto:
            # ese navegador ya gasto el tiempo: otro mas no cabe en el de la CI
            print("%s: %s; no pruebo otro navegador." % (Path(exe).name, detalle))
            break
        print("%s: %s; pruebo con el siguiente navegador." % (Path(exe).name, detalle))
    return None, None


def main():
    ap = argparse.ArgumentParser(description="Pruebas automaticas de Mi Rutina")
    ap.add_argument("--filtro", default="", help="solo pruebas cuyo 'escenario › nombre' contenga este texto")
    ap.add_argument("--partes", type=int, default=1, help="navegadores a la vez entre los que repartir los escenarios")
    ap.add_argument("--navegador", default="", help="ruta a msedge.exe o chrome.exe")
    ap.add_argument("--servir", action="store_true", help="solo servir el arnes para abrirlo a mano")
    ap.add_argument("--json", default="", help="guardar los resultados crudos en este archivo (los de menos "
                    "movimiento, en otro con .reducido antes de la extension)")
    solo = ap.add_mutually_exclusive_group()
    solo.add_argument("--solo-normal", action="store_true", help="solo la pasada normal")
    solo.add_argument("--solo-reducido", action="store_true", help="solo la pasada con menos movimiento")
    a = ap.parse_args()
    # los nombres de las pruebas llevan tildes y simbolos: la consola de
    # Windows usa cp1252 por defecto y se cae con un "≤"
    for flujo in (sys.stdout, sys.stderr):
        try:
            flujo.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass

    srv, puerto = levantar_servidor()
    url = "http://127.0.0.1:%d/tests/harness.html" % puerto
    if a.filtro:
        from urllib.parse import quote
        url = con_param(url, "filtro=" + quote(a.filtro))
    pasadas = PASADAS[1:] if a.solo_reducido else PASADAS[:1] if a.solo_normal else PASADAS
    if a.servir:
        # a mano, el menos movimiento lo pone el navegador (herramientas de
        # desarrollo, Rendering) y --solo-reducido se lo dice al arnes
        print("Arnes en %s  (Ctrl+C para parar)" % (con_param(url, REDUCIDO) if a.solo_reducido else url))
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            return 0

    candidatos = [a.navegador] if a.navegador else navegadores()
    if not candidatos:
        print("No encontre Edge ni Chrome. Pasa la ruta con --navegador.")
        return 1
    verdes, lineas = [], []
    for nombre, param in pasadas:
        print("\n######## pasada %s" % nombre, flush=True)
        t0 = time.time()
        res, exe = pasada(candidatos, con_param(url, param) if param else url, a.partes)
        if res is None:
            # sin navegador o sin tiempo: la otra pasada acabaria igual
            print("Ningun navegador devolvio resultados.")
            srv.shutdown()
            return 1
        candidatos = [exe]
        if a.json:
            ruta = Path(a.json)
            if param:
                ruta = ruta.with_name(ruta.stem + ".reducido" + ruta.suffix)
            ruta.write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
        verdes.append(imprimir(res, exe, time.time() - t0))
        lineas.append("%s: %d pruebas, %d fallan%s" % (
            nombre, len(res["pruebas"]), sum(p["estado"] == "falla" for p in res["pruebas"]),
            "" if verdes[-1] else " (ROJO)"))
    if len(pasadas) > 1:
        print("\nLas dos pasadas · " + " · ".join(lineas))
    srv.shutdown()
    return 0 if all(verdes) else 1


if __name__ == "__main__":
    sys.exit(main())
