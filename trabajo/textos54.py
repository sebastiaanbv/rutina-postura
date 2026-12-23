"""textos54.py [estado]: RESUMEN y DISENO de la v54 en wt/v54. Repetible: rehace su bloque."""
import re,sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v54/";E=sys.argv[1] if len(sys.argv)>1 else "en revisión"
p=B+"RESUMEN-NOCHE.md";s=open(p,encoding="utf8").read()
s=re.sub(r"\| v54 · [^\n]*\n","",s);s=re.sub(r"## v54 en palabras simples\n.*?(?=## v53 en palabras simples)","",s,flags=re.S)
a="| v53 · Se ve y se encuentra |";assert s.count(a)==1
s=s.replace(a,"| v54 · Con criterio | "+E+" | «Cambiar ejercicio» con la prensa ocupada · «Crear uno propio» con solo el nombre · Inicio → «Tu semana» |\n"+a,1)
t='''## v54 en palabras simples

**Qué cambia**

- **Si la máquina está ocupada, no pierdes el trabajo.** El ejercicio que la reemplaza hace las mismas series que tenías. Antes, tres series de prensa pasaban a dos de sentadilla copa con 10 kg.
- **La app ya no se inventa un peso.** Si nunca hiciste ese ejercicio en el gimnasio, dice «Elige» y te recuerda lo que mueves en el que reemplaza. No convierte kilos de una máquina a otra: esa cifra sería falsa.
- **En lugar de la prensa, primero lo que carga parecido,** como la Smith, y no una mancuerna que se te cae de las manos antes de cansar la pierna.
- **Crear un ejercicio pide solo el nombre.** Músculo, aparato, series y descanso salen de ahí. Si el nombre no lo aclara, pregunta el músculo con un toque. A los que creaste antes sin músculo les ofrece completarlo al editarlos.
- **Activar el entrenador son tres pasos** con sus enlaces, y el costo se lee por conversación, no por «millón de tokens».
- **«Tu semana» marca los días que ya hiciste,** y con letra grande se sabe qué rutina toca cada día.
- **Primero completar, después sumar.** A quien hace la mitad del plan ya no se le piden más series.
- **Los récords cuentan ejercicios que mejoraron,** no veces: «11 de 14 ejercicios» dice más que «32 récords».
- **Una sola palabra, «entreno»,** y la cuenta dice cuántos quedaron a medias.
- El buscador entiende además «cinta», «puntillas», «agacharse» y «leg press». Al contarle al entrenador lo que hiciste, «57 y medio» ya es 57,5.

**Tus datos** no cambian de forma.

**Sin comprobar:** un teléfono de verdad, el entrenador con una clave de verdad y el costo contra una factura.

'''
a="## v53 en palabras simples";assert s.count(a)==1;s=s.replace(a,t+a);open(p,"w",encoding="utf8").write(s)
p=B+"DISENO.md";s=open(p,encoding="utf8").read()
s=re.sub(r"### Publicar v54\n.*?(?=### Publicar v53)","",s,flags=re.S);a="### Publicar v53\n";assert s.count(a)==1
s=s.replace(a,"### Publicar v54\n\n`VERSION` pasa a «v54 · con criterio», el código a `app-v54.js` y **`CACHE` sube a `mi-rutina-v42`**. Ninguna clave nueva:\nlas copias de antes y las de ahora son iguales.\n\n"+a)
open(p,"w",encoding="utf8").write(s)
