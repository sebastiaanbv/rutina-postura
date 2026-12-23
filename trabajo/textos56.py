"""textos56.py [estado]: RESUMEN y DISENO de la v56 en wt/v56. Repetible: rehace su bloque."""
import re,sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v56/";E=sys.argv[1] if len(sys.argv)>1 else "en revisión"
p=B+"RESUMEN-NOCHE.md";s=open(p,encoding="utf8").read()
s=re.sub(r"\| v56 · [^\n]*\n","",s);s=re.sub(r"## v56 en palabras simples\n.*?(?=## v55 en palabras simples)","",s,flags=re.S)
a="| v55 · Pulido |";assert s.count(a)==1
s=s.replace(a,"| v56 · A prueba de todo | "+E+" | Calendario → un entreno a medias · Inicio → «Tu semana» · «Agregar ejercicio» con una molestia anotada |\n"+a,1)
t='''## v56 en palabras simples

**Qué cambia**

- **Una semana que empieza un miércoles no te pide el lunes que ya pasó.** Cuentan los días que quedaban y lo que ya hubieras hecho.
- **Un entreno a medias se puede contar como completo:** en el Calendario, tocando ese día. Se deshace igual.
- **Con una molestia anotada, lo que carga esa zona lo dice** en «Agregar» y en «Cambiar ejercicio», y en «Agregar» va detrás de lo demás.
- **El visto de cada día es el de la fuerza que suma,** también si ese día hiciste postura.
- **En un teléfono pequeño, los días de «Tu semana» van en dos filas** y se tocan sin apuntar.
- **Tocar dos veces «Elige el peso»** ya no cierra el campo recién abierto.
@@MONO@@
**Tus datos** entran igual.

**Sin comprobar:** un teléfono de verdad y el entrenador con una clave de verdad.

'''
MONO=open("/tmp/claude-0/s/413735087507/scratchpad/mono56.txt",encoding="utf8").read()
t=t.replace("@@MONO@@\n",MONO+"\n")
a="## v55 en palabras simples";assert s.count(a)==1;s=s.replace(a,t+a);open(p,"w",encoding="utf8").write(s)
p=B+"DISENO.md";s=open(p,encoding="utf8").read()
# el campo de HU-110 se conto en la v55 mientras se trabajaba sobre ella
s=re.sub(r"### Publicar v56\n.*?(?=### Publicar v55)","",s,flags=re.S)
v55=re.search(r"### Publicar v55\n.*?(?=### Publicar v54)",s,flags=re.S).group(0)
limpio=open("/tmp/claude-0/s/413735087507/scratchpad/wt/v55/DISENO.md",encoding="utf8").read()
s=s.replace(v55,"### Publicar v56\n\n`VERSION` pasa a «v56 · a prueba de todo», el código a `app-v56.js` y **`CACHE` sube a `mi-rutina-v44`**. Ninguna clave nueva, y un\ncampo: `planDesde`, el día en que se puso el plan, en `rp_prefs` (HU-110). Sin él, como antes. Una copia de ahora abierta en la\nv55 no da error y lo conserva.\n\n"+re.search(r"### Publicar v55\n.*?(?=### Publicar v54)",limpio,flags=re.S).group(0))
open(p,"w",encoding="utf8").write(s)
