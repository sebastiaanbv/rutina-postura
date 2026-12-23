#!/usr/bin/env python3
"""Convierte los dibujos de workout-guide en figs/<slug>.js, uno por ejercicio.

Uso, desde la raiz del repo, con una copia de https://github.com/bryllim/workout-guide:
    python tools/figuras.py RUTA/workout-guide            los suyos
    python tools/figuras.py RUTA/workout-guide squat dip  solo esos
Y con una de https://github.com/everkinetic/data, los que workout-guide no trae (HU-143):
    python tools/figuras.py --everkinetic RUTA/data [slug ...]

Los dibujos son de Bryl Lim, derivados de Everkinetic, bajo CC BY-SA 4.0: el credito
y los cambios que se les hacen estan en LICENSE. Lo que hace con cada uno:
 1. Coordenadas enteras. Con viewBox de 512 pintado a 150 px una unidad son 0,3 px.
    Se redondea la POSICION de cada punto y se escribe la diferencia con el anterior
    ya redondeado: redondear cada salto por su cuenta acumula el error a lo largo del
    trazo, y hasta v47 borraba el contorno por un lado y lo empastaba por el otro.
 2. Fuera las motas: subtrazos de menos de MOTA unidades cuadradas, ruido de calcar.
 3. FOTOS elige que fotogramas se animan, en que orden y cual queda quieto (q). Los
    que no se usan no se guardan.
 4. Una sola caja de recorte (c) para todos: con una cada uno, la figura cambiaria de
    tamaño a mitad de ciclo.
 5. El grosor (g) empareja el trazo entre fotogramas: positivo adelgaza (un borde del
    color del fondo), negativo engorda (del color de la tinta). Se mide con el
    navegador de las pruebas.
"""
import json
import math
import re
import subprocess
import sys
import tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
MOTA = 6
AIRE = 6          # unidades de margen alrededor de la figura
GROSOR_MAX = 3.5
GROSOR_DOS = 2.5  # si el del medio pide adelgazar mas que esto, quedaria embarrado: se anima con los otros dos

# Fotogramas que se usan: en orden y, tras «:», cual se ve quieto (sin decirlo, el del
# medio, o el primero si son dos). "" = el dibujo no es de ese ejercicio: sin figura.
FOTOS = {
    # el dibujo es de otro ejercicio: enseñaria mal, y ahi manda el mapa de musculos
    "cable-standing-hip-adduction": "",      # la polea tira hacia adentro: es una abduccion
    "reverse-hyperextension": "",            # boca abajo en un banco que no deja mover la cadera
    "commando-pull-up": "",                  # unas dominadas normales, de frente a la barra
    # un fotograma no encaja con los demas: otra postura, otro dibujante, o a medio borrar
    "ab-wheel": "2", "skater-squat": "1", "towel-row": "1", "prone-y-raise": "1", "hollow-body-hold": "1",
    "cable-crunch": "13", "pallof-press": "13", "dead-bug": "13", "dumbbell-glute-bridge": "13", "banded-frog-pump": "13",
    "heel-tap": "13", "towel-pull-up": "13", "torso-twist-stretch": "13", "deficit-reverse-lunge": "23", "shrimp-squat": "23",
    "inchworm": "23", "v-up": "23", "reverse-snow-angel": "12", "mountain-climber": "12", "bicycle-crunch": "12:2",
    "glute-bridge-march": "12", "lying-hamstring-walkout": "12", "wrist-curl": "12",
    # uno viene a otro tamaño (o en espejo): la figura daba un salto a mitad de ciclo
    "bench-press": "13", "scapular-push-up": "13", "squat-thrust": "13", "sprawl": "13", "swimming": "13", "crab-walk": "12",
    "plank-shoulder-tap": "23:3", "push-up-shoulder-tap": "12",
    # quieta, la postura del medio no dice que ejercicio es
    "bird-dog": "123:1", "cossack-squat": "123:1", "lateral-lunge": "123:1", "leg-swings-stretch": "123:1",
    "banded-dead-bug": "123:1", "skater-hop": "123:1",
    # el primero lleva flechas que en pequeño parecen una barra con discos
    "arm-circles": "123:2",
    # en el orden del recorrido
    "seated-knee-tuck": "231:1", "stability-ball-hamstring-curl": "132:2",
    # sostenes: no se mueven, y basta la postura buena
    "plank": "1", "side-plank": "2", "wall-sit": "1", "dead-hang": "1", "active-hang": "1", "cable-pallof-hold": "1",
    "copenhagen-plank": "1", "l-sit-hold": "1", "bear-plank": "3", "superman-hold": "1", "childs-pose": "1",
    "kneeling-hip-flexor-stretch": "2", "doorway-chest-stretch": "2", "hamstring-stretch": "1", "standing-quad-stretch": "1",
    "seated-forward-fold-stretch": "1", "cross-body-shoulder-stretch": "1", "wall-calf-stretch": "1", "butterfly-stretch": "1",
    "towel-hamstring-curl": "1",
}

# Los de Everkinetic, el origen de los de workout-guide y con su misma licencia: slug nuestro y
# numero suyo. Traen dos dibujos, relajado y en tension. Con «:t», quieto se ve el segundo.
EVERKINETIC = {
    # pecho
    "incline-dumbbell-fly": "0062", "decline-dumbbell-fly": "0053", "neutral-grip-incline-press": "0059",
    "one-arm-dumbbell-bench-press": "0068", "smith-machine-incline-bench-press": "0081",
    "dumbbell-pullover": "0079",
    # hombro
    "seated-military-press": "0004", "cable-shrug": "0009", "cable-upright-row": "0015:t", "dumbbell-upright-row": "0016:t",
    "cable-internal-rotation": "0034", "one-arm-dumbbell-shoulder-press": "0038", "seated-cable-rear-delt-raise": "0035:t",
    # espalda y cadera
    "underhand-lat-pulldown": "0093", "dumbbell-deadlift": "0107", "stability-ball-back-extension": "0104:t",
    "smith-machine-good-morning": "0102:t",
    # pierna
    "barbell-lunge": "0114:t", "standing-leg-curl": "0120:t", "barbell-hack-squat": "0125", "dumbbell-squat": "0130",
    "barbell-box-squat": "0133", "barbell-step-up": "0134:t", "cable-standing-hip-adduction": "0135",
    "overhead-squat": "0151", "wide-stance-squat": "0160", "zercher-squat": "0161",
    "bodyweight-standing-leg-curl": "0111:t",
    # gemelo
    "seated-barbell-calf-raise": "0272", "seated-one-leg-calf-raise": "0276", "band-calf-raise": "0274",
    # triceps
    "lying-cable-tricep-extension": "0165", "jm-press": "0175", "reverse-grip-tricep-pushdown": "0189",
    "seated-barbell-tricep-extension": "0193", "smith-machine-close-grip-bench-press": "0195", "tate-press": "0203",
    "machine-tricep-extension": "0210", "incline-barbell-tricep-extension": "0174",
    # biceps
    "barbell-curl": "0211", "cable-preacher-curl": "0217", "lying-cable-curl": "0232:t", "machine-preacher-curl": "0236",
    "machine-bicep-curl": "0253", "dumbbell-preacher-curl": "0249", "one-arm-dumbbell-preacher-curl": "0237",
    "hammer-preacher-curl": "0240", "seated-dumbbell-curl": "0243:t", "one-arm-cable-curl": "0247:t", "zottman-curl": "0251:t",
    "overhead-cable-curl": "0238", "prone-incline-dumbbell-curl": "0225",
    # abdomen
    "stability-ball-crunch": "0295", "cross-body-crunch": "0289:t", "legs-on-ball-crunch": "0290:t",
    "stability-ball-side-bend": "0208",
    # movilidad
    "ankle-circles": "0270", "knee-circles": "0277",
}
REHECHAS = {"cable-standing-hip-adduction": "cable-standing-hip-adduction-2"}      # FIGNUEVA en la app
ESCALA_EK = 2      # sus lienzos van de 162 a 300 de lado; asi los puntos se redondean igual de fino

NUM = re.compile(r"[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?")
NARG = {"m": 2, "l": 2, "h": 1, "v": 1, "c": 6, "s": 4, "q": 4, "t": 2, "a": 7}


def fichas(d):
    """La ruta en letras y numeros. En notacion compacta «.5.5» son DOS numeros y las
    banderas de un arco van pegadas: una expresion regular suelta los funde."""
    i, orden, k, sale = 0, "", 0, []
    while i < len(d):
        ch = d[i]
        if ch in " ,\t\n":
            i += 1
        elif ch.isalpha():
            orden, k = ch, 0
            sale.append(ch)
            i += 1
        elif orden in "aA" and k % 7 in (3, 4):
            sale.append(int(ch))
            i, k = i + 1, k + 1
        else:
            m = NUM.match(d, i)
            sale.append(float(m.group()))
            i, k = m.end(), k + 1
    return sale


def subtrazos(d):
    """[(inicio, [tramo, ...]), ...] en coordenadas absolutas. Tramos: (x, y) recto o
    (x1, y1, x2, y2, x, y) curvo. Los arcos del original son todos motas: rectos."""
    f, i, sale = fichas(d), 0, []
    x = y = ix = iy = 0.0
    orden, pc, pq = "", None, None      # pc, pq: ultimo punto de control de c/s y q/t
    while i < len(f):
        if isinstance(f[i], str):
            orden, i = f[i], i + 1
            if orden in "zZ":
                x, y, pc, pq = ix, iy, None, None
                continue
        c, n = orden.lower(), NARG[orden.lower()]
        a, i = f[i:i + n], i + n
        ox, oy = (x, y) if orden.islower() else (0, 0)
        if c == "m":
            x, y = ix, iy = ox + a[0], oy + a[1]
            sale.append(((x, y), []))
            orden, pc, pq = "l" if orden == "m" else "L", None, None
            continue
        if sale[-1][0] != (ix, iy):
            sale.append(((ix, iy), []))
        npc = npq = None
        if c == "h":
            t = (ox + a[0], y)
        elif c == "v":
            t = (x, oy + a[0])
        elif c in "la":
            t = (ox + a[-2], oy + a[-1])
        elif c in "cs":
            p = [v + (oy if j % 2 else ox) for j, v in enumerate(a)]
            if c == "s":
                p = [2 * x - pc[0], 2 * y - pc[1]] + p if pc else [x, y] + p
            t, npc = tuple(p), (p[2], p[3])
        else:
            q = (ox + a[0], oy + a[1]) if c == "q" else (2 * x - pq[0], 2 * y - pq[1]) if pq else (x, y)
            X, Y = ox + a[-2], oy + a[-1]
            t, npq = (x + (q[0] - x) * 2 / 3, y + (q[1] - y) * 2 / 3, X + (q[0] - X) * 2 / 3, Y + (q[1] - Y) * 2 / 3, X, Y), q
        sale[-1][1].append(t)
        x, y, pc, pq = t[-2], t[-1], npc, npq
    return sale


def area(s):
    (x, y), tramos = s
    p = [(x, y)]
    for t in tramos:
        if len(t) == 6:
            for u in (0.25, 0.5, 0.75):
                v = 1 - u
                p.append(tuple(v ** 3 * z + 3 * v * v * u * t[j] + 3 * v * u * u * t[2 + j] + u ** 3 * t[4 + j] for j, z in enumerate((x, y))))
        x, y = t[-2:]
        p.append((x, y))
    return abs(sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p)))) / 2


def entero(s):
    """En enteros, sin tramos nulos, cerrado y con las curvas planas hechas rectas."""
    (x, y), tramos = s
    x, y = ini = round(x), round(y)
    sale = []
    for t in tramos + [ini]:
        t = tuple(round(v) for v in t)
        if len(t) == 6 and t[:2] in ((x, y), t[4:]) and t[2:4] in ((x, y), t[4:]):
            t = t[4:]
        if t != (x, y) * (len(t) // 2):
            sale.append(t)
        x, y = t[-2:]
    return ini, sale


def escribe(trazos):
    """La ruta en relativo y lo mas corta posible: h y v donde se puede, y s donde el
    primer control es el reflejo del anterior."""
    sale, implicita, PX, PY = [], "", 0, 0

    def pon(letra, nums):
        nonlocal implicita
        if letra != implicita:
            sale.append(letra)
        for n in nums:
            sale.append((" " if n >= 0 and sale[-1][-1].isdigit() else "") + str(n))
        implicita = "l" if letra == "m" else letra

    for (x, y), tramos in trazos:
        pon("m", (x - PX, y - PY))
        pc = None
        for t in tramos:
            r = [v - (y if j % 2 else x) for j, v in enumerate(t)]
            if len(t) == 6:
                s = t[:2] == ((2 * x - pc[0], 2 * y - pc[1]) if pc else (x, y))
                pon("s" if s else "c", r[2:] if s else r)
                pc = t[2:4]
            else:
                pon(*(("h", r[:1]) if not r[1] else ("v", r[1:]) if not r[0] else ("l", r)))
                pc = None
            x, y = t[-2:]
        PX, PY = x, y
    return "".join(sale)


def convierte(d, k=1):
    t = subtrazos(d)
    if k != 1:
        t = [((x * k, y * k), [tuple(v * k for v in p) for p in tr]) for (x, y), tr in t]
    t = [entero(s) for s in t if area(s) >= MOTA]
    return [s for s in t if s[1]]


def caja(fotos):
    """La que abarca todos los fotogramas, con su aire: la de verdad, no la de los
    puntos de control."""
    xs, ys = [], []
    for trazos in fotos:
        for (x, y), tramos in trazos:
            xs.append(x), ys.append(y)
            for t in tramos:
                for eje, a, L in ((0, x, xs), (1, y, ys)):
                    p = [a] + list(t[eje::2])
                    L.append(p[-1])
                    if len(p) == 4:
                        A, B, C = p[3] - 3 * p[2] + 3 * p[1] - p[0], 2 * (p[2] - 2 * p[1] + p[0]), p[1] - p[0]
                        D = B * B - 4 * A * C
                        us = [-C / B] if not A and B else [(-B + s * math.sqrt(D)) / (2 * A) for s in (1, -1)] if A and D >= 0 else []
                        L += [(1 - u) ** 3 * p[0] + 3 * (1 - u) ** 2 * u * p[1] + 3 * (1 - u) * u * u * p[2] + u ** 3 * p[3] for u in us if 0 < u < 1]
                x, y = t[-2:]
    x, y = min(xs), min(ys)
    return [round(x - AIRE), round(y - AIRE), round(max(xs) - x + 2 * AIRE), round(max(ys) - y + 2 * AIRE)]


# Peso de un fotograma: su tinta por unidad de contorno. El contorno se mide como la
# mancha que deja al engordarlo mucho, y asi una linea doble cuenta como una. Todos
# van al peso medio de los suyos: bajar al mas fino, como hasta v47, dejaba en un hilo
# los que traian un fotograma palido.
PESA = """
const F=%s,MAX=%s,R=4;
function tinta(d,g,c){const cv=new OffscreenCanvas(c[2],c[3]),x=cv.getContext("2d",{willReadFrequently:true}),p=new Path2D(d);
  x.translate(-c[0],-c[1]);x.lineJoin="round";x.fill(p,"evenodd");
  if(g){x.lineWidth=Math.abs(g);if(g>0)x.globalCompositeOperation="destination-out";x.stroke(p);}
  const i=x.getImageData(0,0,c[2],c[3]).data;let n=0;for(let k=3;k<i.length;k+=4)n+=i[k];return n/255;}
const G={};
for(const s in F){const f=F[s],L=f.d.map(d=>tinta(d,-2*R,f.c)/2/R),W=f.d.map((d,i)=>tinta(d,0,f.c)/L[i]),T=W.reduce((a,b)=>a+b,0)/W.length;
  G[s]=f.d.map((d,i)=>{if(Math.abs(W[i]/T-1)<.04)return 0;let a=-MAX,z=MAX;
    for(let k=0;k<9;k++){const m=(a+z)/2;if(tinta(d,m,f.c)/L[i]>T)a=m;else z=m;}return Math.round((a+z)*5)/10;});}
document.body.textContent="@@"+JSON.stringify(G)+"@@";
"""


def grosores(figs):
    sys.path.insert(0, str(RAIZ / "tests"))
    from run import navegadores
    with tempfile.TemporaryDirectory() as t:
        pag = Path(t) / "pesa.html"
        pag.write_text("<body><script>" + PESA % (json.dumps(figs), GROSOR_MAX) + "</script>", "utf-8")
        r = subprocess.run([navegadores()[0], "--headless=new", "--no-sandbox", "--disable-gpu", "--user-data-dir=" + t + "/p",
                            "--timeout=600000", "--dump-dom", pag.as_uri()], capture_output=True, text=True, timeout=900)
    return json.loads(r.stdout.split("@@")[1])


def guarda(figs, g, otro=None):
    total = 0
    for s, f in figs.items():
        total += (RAIZ / "figs" / ((otro or {}).get(s, s) + ".js")).write_text('(window.FIGS=window.FIGS||{})["%s"]=%s;\n' % (s, json.dumps({"g": g[s], **f}, separators=(",", ":"))), "utf-8")
    return total // 1024


def everkinetic(base, pide):
    """La tinta va en el grupo gris (#333); el blanco es el relleno, que aqui no se usa."""
    figs = {}
    for s in pide or EVERKINETIC:
        n, _, q = EVERKINETIC[s].partition(":")
        fotos = []
        for cual in ("relaxation", "tension"):
            t = (base / "dist/svg" / f"{n}-{cual}.svg").read_text("utf-8")
            tinta = " ".join(re.findall(r'<g fill="#333">(.*?)</g>', t, re.S))      # puede venir en varios grupos
            fotos.append(convierte(" ".join(re.findall(r' d="([^"]*)"', tinta)), ESCALA_EK))
        figs[s] = {"c": caja(fotos), "q": int(q == "t"), "d": [escribe(f) for f in fotos]}
    print(len(figs), "figuras de Everkinetic,", guarda(figs, grosores(figs), REHECHAS), "KB")


def main():
    if sys.argv[1] == "--everkinetic":
        return everkinetic(Path(sys.argv[2]), sys.argv[3:])
    base = Path(sys.argv[1])
    base = base / "packages/workout-guide" if (base / "packages").is_dir() else base
    slugs = [e["slug"] for e in json.loads((base / "manifest.json").read_text("utf-8"))]
    pide = [s for s in sys.argv[2:] if s in slugs] if sys.argv[2:] else slugs

    def monta(s, cuales):
        cuales, _, q = cuales.partition(":")
        fotos = [convierte(re.search(r' d="([^"]*)"', (base / "assets" / s / f"frame-{n}.svg").read_text("utf-8")).group(1)) for n in cuales]
        return {"c": caja(fotos) if fotos else [0, 0, 1, 1], "q": cuales.index(q) if q else int(len(cuales) == 3), "d": [escribe(f) for f in fotos]}

    figs = {s: monta(s, FOTOS.get(s, "123")) for s in pide}
    g = grosores(figs)
    dos = {s: monta(s, "13") for s in pide if s not in FOTOS and g[s][1] > GROSOR_DOS}
    if dos:
        figs.update(dos)
        g.update(grosores(dos))
    (RAIZ / "figs").mkdir(exist_ok=True)
    print(len(figs), "figuras,", guarda(figs, g), "KB;", len(dos), "con dos fotogramas por el grosor:", " ".join(dos))


if __name__ == "__main__":
    main()
