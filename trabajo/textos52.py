# textos y version de la v52: textos52.py <carpeta>
import sys
B=sys.argv[1]+"/"
def cam(p,prs):
    s=open(B+p,encoding="utf8").read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
    open(B+p,"w",encoding="utf8").write(s)
cam("app-v52.js",[('const VERSION="v51 · más rápida";','const VERSION="v52 · a tu ritmo";')])
cam("sw.js",[('const CACHE = "mi-rutina-v39";','const CACHE = "mi-rutina-v40";')])
cam("RESUMEN-NOCHE.md",[("| v51 · Más rápida |","| v52 · A tu ritmo | publicada | Inicio y Calendario → «Pasar a otro día» · el entrenador · Progreso → Músculos |\n| v51 · Más rápida |"),
("## v51 en palabras simples","""## v52 en palabras simples

**Qué cambia**

- **¿Hoy no puedes? Pásalo a otro día.** Desde Inicio, el Calendario o diciéndoselo al entrenador. Vale solo esa vez: tu semana de siempre no cambia, y tu racha y tu meta tampoco. Si el otro día ya tenía entreno, se cambian.
- **El entrenador arregla rutinas enteras:** les cambia el nombre, las ordena, las deja como venían o borra las que creaste. También edita o borra tus ejercicios, y elige con cuáles se turna cada uno.
- **Progreso no pide lo que tu rutina no da.** Antes parecía que te faltaba entrenar. Ahora distingue: «con tu plan completo llegas» o «tu plan da 4 de 6 · Completar», y ese botón te enseña qué agregar y en qué rutina.
- **La duración se acerca más a la real.** Ya cuenta las series de aproximación y el paso de una máquina a otra: tus rutinas de gimnasio marcan unos 8 minutos más, pero son las mismas. Las filas no entran en la cuenta.
- Un ejercicio de la biblioteca ya no se puede agregar dos veces por tener su nombre de antes.
- **Donde duele, no se suma.** Si anotaste una molestia, la app y el entrenador ya no te proponen más series en lo que cargue esa zona, aunque la molestia fuera con otro ejercicio. A mano puedes hacerlo.
- **La postura de la mañana ya no tapa el gimnasio:** Inicio lo sigue mostrando y el recordatorio de la tarde suena igual.
- Los estiramientos y el cardio que agregues de la biblioteca ya no cuentan como series de fuerza.

**Tus datos** no cambian de forma. Se añade una nota con los días que muevas, que también va en la copia de seguridad.

**Sin comprobar:** el entrenador con una clave de verdad. La duración es un cálculo, no una medida con reloj: si te sale distinta, dilo y la ajusto.

## v51 en palabras simples""")])
cam("DISENO.md",[("### Publicar v51\n","""### Publicar v52

`VERSION` pasa a «v52 · a tu ritmo», el código a `app-v52.js` y **`CACHE` sube a `mi-rutina-v40`**. Entra `rp_semana`
(HU-96): en la copia, en la validación al importar y en «Deshacer». Una copia anterior entra igual.

- **`tests/publicado.py`** corre en cada PR y falla si cambia algo que los teléfonos ya guardaron sin cambiar de nombre o de caja.
- **Si el código tarda más de 15 s** la página lo dice (`faltaCodigo(true)`), y si al final llega, el aviso se va
  (`hayCodigo`). «Reintentar» pide antes el archivo sin la caché del navegador: con un error guardado, recargar lo repetía.
- **Lo que gasta el texto fijo del entrenador** está a unas 500 letras de su tope (60.000, `pruebas_entrenador.js`). Otro
  tipo de cambio pide antes recortar.

### Publicar v51
""")])
print("ok")
