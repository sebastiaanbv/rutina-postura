import os
os.chdir("/tmp/claude-0/s/413735087507/scratchpad/wt/h82")
s=open("DISENO.md",encoding="utf8").read()
def tr(ini,fin,nuevo):
    global s
    assert s.count(ini)==1,(ini,s.count(ini));i=s.index(ini);j=s.index(fin,i);s=s[:i]+nuevo+s[j:]
tr("### Cómo está construido el mapa","### Las regiones",'''### Cómo está construido el mapa

Desde v48 (HU-82) el cuerpo va **músculo a músculo**, de hombre o de mujer (Ajustes → Apariencia). El de antes
eran elipses y rectángulos, y el usuario lo dijo sin rodeos: «ese muñequito es feísimo».

- **Tampoco lo dibujamos nosotros.** Los dos cuerpos, de frente y de espalda, son de
  [react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter) (MIT, crédito en Ajustes
  y en `LICENSE`). Solo se agruparon los trazos por zona de la app, se partió el hombro en frontal y lateral y se
  redondeó a entero arrastrando el resto (redondear cada tramo por su cuenta deforma el contorno).
- **Los trazos viven en `anatomia.js`** (59 KB, 23 comprimidos), que se pide después de pintar Inicio y va en
  `ASSETS`. Cada músculo es una ruta con su `id`, una sola vez en la página, y cada mapa la trae con `<use>`: un mapa
  pintado antes de que lleguen aparece solo al llegar, sin repintar nada. Si cambia una ruta, cambia el nombre del archivo.
- **`MAPA` solo decide qué se enciende**, con una clase; el color es del CSS.
- **De cerca en la lista.** A 46 px el cuerpo entero deja el músculo en 3 px: se recorta al torso, al muslo, a la
  pierna, a la cara o al cuello, si todo lo encendido cabe en el mismo recorte. Si no, cuerpo entero.
- **`cuerpoCalor({musculo: 0..1})`** pinta frente y espalda con cuatro tonos, para Progreso.

''')
s=s.replace("22 en el cuerpo y 9 en el busto. El vocabulario","25 en el cuerpo (contando las que se ven por los dos lados) y 9 en el busto. El vocabulario") if "22 en el cuerpo y 9 en el busto. El vocabulario" in s else s
tr("- *Frente:* `cuello","- *Busto:*",'''- *Frente:* `cuello trapecio_cuello delt_lateral delt_anterior pecho biceps triceps antebrazo core
  flexor_cadera cuadriceps aductores gemelo`
- *Espalda:* `cuello trapecio_cuello delt_posterior espalda triceps antebrazo lumbar gluteo
  aductores isquios gemelo`
''')
tr("### El busto, de perfil","Esto resuelve además",'''### El busto, de perfil

Los 12 ejercicios de cuello y cara usan una cabeza **de perfil**. Es la única vista donde se leen a la vez la nuca,
la garganta, la mandíbula y —para `mewing_lengua`— la lengua contra el paladar, que de frente no existe. Esta sí es
dibujo propio, porque ningún paquete la trae; en v48 se rehízo con el mismo estilo que el cuerpo: esternocleidomastoideo,
esplenio, elevador, trapecio, masetero y temporal, y los de la cara, cada uno con su forma. El platisma y la lengua
están encima o dentro de otros, así que solo se dibujan cuando son lo que se trabaja.

''')
tr("Tres tonos y ni uno más, en cuatro reglas de CSS:","### Los tres tamaños",'''| | Color |
|---|---|
| Piel (la silueta) | `--map-piel` |
| Músculo en reposo | `--map-musculo` |
| Zona **primaria** | `--diagram-hi`, a 3:1 o más del reposo |
| Zona **secundaria** | `--map-ayuda` |
| Intensidad, de menos a más | `--map-c1` … `--map-c4` |

**Qué región se enciende lo decide el JS**; el CSS solo pone color. Por eso cambiar de tema no toca una línea de
JavaScript.

''')
tr("Las dos vistas solo caben a 172 px","La vista se **deduce**","Las dos vistas solo caben a 172 px. ") if False else None
s=s.replace("| **46 px**, filas | Una sola vista, sin secundarias:","| **46 px**, filas | Una sola vista, de cerca, sin secundarias:").replace("| **76 px**, fila «siguiente» | Una sola vista, con secundarias |","| **76 px**, fila «siguiente» | Una sola vista, de cerca si todo cabe, con secundarias |")
a="1. **Cobertura del mapa**, por consola:";assert s.count(a)==1
s=s.replace(a,"0. **Desde v48, en `tests/pruebas_cuerpo.js`:** midiendo lo que pinta el navegador, que cada zona exista y sea simétrica en\n   los dos cuerpos y que cada ejercicio enseñe su músculo dentro del encuadre en los cuatro tamaños.\n"+a)
open("DISENO.md","w",encoding="utf8").write(s)
