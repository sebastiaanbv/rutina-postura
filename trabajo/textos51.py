# textos y version de la v51: textos51.py <carpeta> "<fila de medidas en palabras>"
import sys
B=sys.argv[1]+"/";M=sys.argv[2]
def cam(p,prs):
    s=open(B+p,encoding="utf8").read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
    open(B+p,"w",encoding="utf8").write(s)
cam("index.html",[('const VERSION="v50 · tu entrenador";','const VERSION="v51 · más rápida";')])
cam("sw.js",[('const CACHE = "mi-rutina-v38";','const CACHE = "mi-rutina-v39";')])
cam("RESUMEN-NOCHE.md",[("| v50 · Tu entrenador |","| v51 · Más rápida | en revisión | Al abrir la app y al entrar en Progreso |\n| v50 · Tu entrenador |"),
("## v50 en palabras simples","""## v51 en palabras simples

**Qué cambia:** se ve igual y hace lo mismo, pero abre antes. """+M+"""

- El código va en su propio archivo, y el teléfono lo guarda ya preparado en vez de leerlo entero cada vez.
- Si algún día ese archivo no llega (por ejemplo, la conexión se corta justo al actualizar), la app lo dice y deja reintentar, en vez de quedarse en blanco.

**Tus datos** no cambian de forma.

**Sin comprobar:** la medida en tu teléfono; esta se hizo en un computador frenado a propósito.

## v50 en palabras simples""")])
cam("DISENO.md",[("- **El código sigue dentro de `index.html`.** Separarlo (HU-94) va en su propia versión: es el cambio con más riesgo de\n  dejar la app sin abrir, y así se puede volver atrás sin perder el entrenador.","- **El código seguía dentro de `index.html`.** Separarlo (HU-94) fue en la v51, sola: es el cambio con más riesgo de dejar\n  la app sin abrir, y así se puede volver atrás sin perder el entrenador."),
("### Publicar v50\n","""### Publicar v51

`VERSION` pasa a «v51 · más rápida» y **`CACHE` sube a `mi-rutina-v39`**. El código sale de `index.html` a
`app-<versión>.js` (HU-94) sin cambiar una línea: el navegador guarda compilado un archivo aparte, y el de dentro de la
página lo vuelve a leer en cada apertura. """+M+"""

- **El nombre lleva la versión** y la página pide el suyo: nunca se mezclan una página y un código de versiones distintas.
  `sw.js` guarda los dos juntos o ninguno (v49). Al publicar otra versión se renombra y se cambia en la página y en `ASSETS`.
- **Si el código no llega,** `faltaCodigo()`, que sí va dentro de la página, lo dice y deja reintentar.
- **Lo que se queda dentro:** el estilo, el tema antes de pintar y ese aviso.
- **Descartado:** un solo comparador de nombres en vez de `localeCompare` en cada orden. En Progreso, con dos años de datos,
  la mejora no se distinguió del ruido.

### Publicar v50
""")])
print("ok")
