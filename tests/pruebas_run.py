#!/usr/bin/env python3
"""Pruebas del corredor (tests/run.py), sin navegador.

Uso, desde la raiz del repo:
    python tests/pruebas_run.py

El resumen con el reloj virtual, el aviso al acercarse al presupuesto, la
lista de lo que no llego a correr y que tras un tope real no se pruebe otro
navegador. El navegador y el reloj son de mentira: tarda menos de un segundo.
"""
import contextlib
import io
import re
import subprocess
import sys
import unittest
import warnings
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import run  # noqa: E402


def prueba(esc, nombre, estado="ok"):
    return {"escenario": esc, "nombre": nombre, "estado": estado, "ms": 1}


def resumen(res):
    salida = io.StringIO()
    with contextlib.redirect_stdout(salida):
        verde = run.imprimir(res, "chrome", 1.0)
    return verde, salida.getvalue()


class Resumen(unittest.TestCase):
    def setUp(self):
        run.faltantes.clear()

    def test_dice_cuanto_reloj_virtual_gasto_de_cuanto(self):
        res = {"terminado": True, "reloj_ms": 123400, "plan": ["A › uno"], "pruebas": [prueba("A", "uno")]}
        verde, txt = resumen(res)
        self.assertTrue(verde)
        self.assertIn("reloj virtual 123 de %d s" % (run.PRESUPUESTO_VIRTUAL_MS // 1000), txt)
        self.assertNotIn("aviso", txt)

    def test_avisa_al_pasar_el_70_por_ciento_sin_fallar(self):
        tope = run.PRESUPUESTO_VIRTUAL_MS
        for ms, avisa in ((int(tope * 0.69), False), (int(tope * 0.71), True)):
            res = {"terminado": True, "reloj_ms": ms, "plan": ["A › uno"], "pruebas": [prueba("A", "uno")]}
            verde, txt = resumen(res)
            self.assertTrue(verde, txt)
            self.assertEqual(bool(re.search(r"aviso.*PRESUPUESTO_VIRTUAL_MS", txt)), avisa, txt)

    def test_lista_lo_que_no_llego_a_correr(self):
        plan = ["A › uno", "A › dos", "B › tres", "B › tres"]
        res = {"terminado": False, "reloj_ms": run.PRESUPUESTO_VIRTUAL_MS, "plan": plan,
               "pruebas": [prueba("A", "uno"), prueba("B", "tres")]}
        verde, txt = resumen(res)
        self.assertFalse(verde)
        self.assertIn("no llegaron a correr (2)", txt)
        cola = txt.split("no llegaron a correr (2)")[1]
        self.assertIn("A › dos", cola)
        self.assertIn("B › tres", cola)
        self.assertNotIn("A › uno", cola)

    def test_si_termino_no_lista_nada(self):
        res = {"terminado": True, "reloj_ms": 1000, "plan": ["A › uno"],
               "pruebas": [prueba("A", "(arranque de la app)", "falla"), prueba("A", "uno")]}
        _, txt = resumen(res)
        self.assertNotIn("no llegaron a correr", txt)


class Partes(unittest.TestCase):
    """--partes: varios navegadores de mentira y un solo resumen."""

    def corre(self, sueltas):
        pedidas = []

        def falso(exe, url):
            pedidas.append(url)
            return sueltas[int(re.search(r"parte=(\d+)/", url).group(1)) - 1]

        guarda, run.correr_navegador = run.correr_navegador, falso
        try:
            return run.correr_partes("chrome", "http://x/h?filtro=a", len(sueltas)), pedidas
        finally:
            run.correr_navegador = guarda

    def parte(self, nombre, **mas):
        return dict({"terminado": True, "reloj_ms": 1000, "total": 2, "plan": ["A › " + nombre],
                     "pruebas": [prueba("A", nombre)]}, **mas)

    def test_junta_las_partes_y_cada_una_pide_la_suya(self):
        (res, _, _), pedidas = self.corre([(self.parte("uno"), "", False), (self.parte("dos", reloj_ms=5000), "", False)])
        self.assertEqual(sorted(pedidas), ["http://x/h?filtro=a&parte=1/2", "http://x/h?filtro=a&parte=2/2"])
        verde, txt = resumen(res)
        self.assertTrue(verde, txt)
        self.assertIn("2 pruebas · 2 ok", txt)
        self.assertIn("reloj virtual 5 de", txt)

    def test_un_fallo_o_una_parte_sin_terminar_no_da_verde(self):
        for mala in (self.parte("dos", pruebas=[prueba("A", "dos", "falla")]), self.parte("dos", terminado=False)):
            (res, _, _), _ = self.corre([(self.parte("uno"), "", False), (mala, "", False)])
            self.assertFalse(resumen(res)[0])

    def test_si_el_reparto_pierde_una_prueba_no_da_verde(self):
        (res, _, _), _ = self.corre([(self.parte("uno", total=3), "", False), (self.parte("dos", total=3), "", False)])
        verde, txt = resumen(res)
        self.assertFalse(verde)
        self.assertIn("planeo 2 pruebas de 3", txt)

    def test_si_una_parte_no_responde_no_hay_resultado(self):
        (res, detalle, agoto), _ = self.corre([(self.parte("uno"), "", False), (None, "no respondio", True)])
        self.assertIsNone(res)
        self.assertTrue(agoto)
        self.assertIn("parte 2: no respondio", detalle)


class Navegadores(unittest.TestCase):
    """main() con dos navegadores y subprocess.run de mentira."""

    def setUp(self):
        # main() para su servidor sin cerrar el socket: el proceso acaba ahi
        warnings.simplefilter("ignore", ResourceWarning)

    def corre(self, falla):
        llamadas = []

        def falso(cmd, **kw):
            llamadas.append(cmd[0])
            if falla == "tope":
                raise subprocess.TimeoutExpired(cmd, kw.get("timeout"))
            raise OSError("no existe")

        guarda = (run.subprocess.run, run.navegadores, sys.argv)
        run.subprocess.run, run.navegadores, sys.argv = falso, lambda: ["nav-a", "nav-b"], ["run.py"]
        salida = io.StringIO()
        try:
            with contextlib.redirect_stdout(salida):
                codigo = run.main()
        finally:
            run.subprocess.run, run.navegadores, sys.argv = guarda
        return codigo, llamadas, salida.getvalue()

    def test_tras_un_tope_real_no_prueba_otro_navegador(self):
        codigo, llamadas, txt = self.corre("tope")
        self.assertEqual(codigo, 1)
        self.assertEqual(llamadas, ["nav-a"])
        self.assertIn("no respondio en %d s" % run.TIEMPO_REAL_S, txt)

    def test_si_no_arranca_prueba_el_siguiente(self):
        codigo, llamadas, _ = self.corre("arranque")
        self.assertEqual(codigo, 1)
        self.assertEqual(llamadas, ["nav-a", "nav-b"])

    def test_el_tope_real_cabe_en_el_de_la_ci_de_github(self):
        flujo = (run.RAIZ / ".github" / "workflows" / "pruebas.yml").read_text(encoding="utf-8")
        minutos = int(re.search(r"timeout-minutes:\s*(\d+)", flujo).group(1))
        self.assertLess(run.TIEMPO_REAL_S, minutos * 60)


if __name__ == "__main__":
    unittest.main(verbosity=2)
