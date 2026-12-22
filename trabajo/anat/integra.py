import os,json
S="/tmp/claude-0/s/413735087507/scratchpad/"
os.chdir(S+"wt/h82")
A=json.load(open(S+"anat/anat.json"))
# --- anatomia.js
L=[]
for sx,vs in A.items():
    for v,o in vs.items():
        b=sx+v;L.append('"%s":"%s"'%(b,o["c"]))
        for k,d in o["r"].items():L.append('"%s-%s":"%s"'%(b,k,d))
        for k,d in o.get("s",{}).items():L.append('"%s-%s":"%s"'%(b,k,d))
open("anatomia.js","w",encoding="utf8").write('''/* ===================== EL CUERPO: LOS TRAZOS =====================
   Una ruta por musculo, de frente (f) y de espalda (e), en cuerpo de hombre (h)
   y de mujer (m); y el busto de perfil (pl). La primera de cada cuerpo es su
   silueta y la "-_" lo que no se entrena: cabeza, manos, rodillas, pies.
   Los cuerpos son de react-native-body-highlighter 3.2.0, (c) 2022 ELABBASSI
   Hicham, licencia MIT (credito en LICENSE y en Ajustes): agrupados por zona de
   la app, con el hombro partido en frontal y lateral, y redondeados a entero.
   El busto es propio.
   Solo datos, y no cambian: index.html los usa por su id (MAPA). Si cambia una
   ruta, cambia el nombre del archivo, como figuras.js. */
(function(){const A={
'''+",\n".join(L)+'''
};
/* cada mapa los trae con <use>: el dibujo esta una sola vez en la pagina */
document.body.insertAdjacentHTML("beforeend",'<svg id="anatomia" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">'
  +Object.keys(A).map(k=>'<path id="an-'+k+'" d="'+A[k]+'"/>').join("")+'</svg>');})();
''')
print(os.path.getsize("anatomia.js"))
s=open("index.html",encoding="utf8").read()
def c(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
i=s.index("var MAPA=(function(){");j=s.index("/* zonaSVG(id, tam) -> el SVG del mapa")
# el comentario que presenta el mapa, justo encima
k=s.rfind("/*",0,i);print(s[k:i])
s=s[:k]+'''/* ===================== EL MAPA CORPORAL: EL DIBUJO =====================
   El cuerpo, musculo a musculo. Los trazos viven en anatomia.js, que llega
   despues de Inicio: aqui solo se dice que se enciende y con que clase. Cada
   musculo es un <use>, asi que un mapa pintado antes de que lleguen aparece
   solo en cuanto llegan. */
var MAPA=(function(){
var DE={f:"pecho core biceps triceps cuello trapecio_cuello delt_anterior delt_lateral flexor_cadera aductores cuadriceps gemelo antebrazo".split(" "),
  e:"cuello trapecio_cuello delt_posterior espalda triceps lumbar antebrazo gluteo aductores isquios gemelo".split(" "),
  l:"rostro mandibula cervical_lat cervical_ant elevador cervical_post trapecio_sup platisma lengua".split(" ")};
/* estan debajo o encima de otros: solo se dibujan si se señalan */
var TAPADOS=["platisma","lengua"];
/* los que se ven por los dos lados se enseñan de frente, menos estos */
var ATRAS=["delt_posterior","espalda","triceps","lumbar","gluteo","isquios"],
  PIERNA=["flexor_cadera","gluteo","isquios","cuadriceps","aductores","gemelo"], CARA=["rostro","mandibula","lengua"];
/* [ancho, alto] de cada cuerpo y su recorte cuadrado de cerca */
var CAJA={h:[650,1275],m:[661,1453],p:[220,262]},
  CERCA={h:{torso:[-20,0,690],pierna:[-40,546,730]},m:{torso:[-65,0,790],pierna:[-85,622,832]},p:{cara:[38,2,158],cuello:[14,102,160]}};
var LETRA={frente:"f",espalda:"e",busto:"l"};
function uno(v,clase){var b=v==="l"?"pl":cuerpoPref()+v,u=function(k,c){return '<use href="#an-'+b+k+'"'+(c?' class="'+c+'"':"")+'/>';};
  return u("","mpiel")+u("-_","")+DE[v].map(function(k){var c=clase(k);return !c&&TAPADOS.indexOf(k)>=0?"":u("-"+k,c);}).join("");}
/* de cerca solo si todo lo encendido cabe en el mismo recorte */
function cerca(q,ks){var l=q==="p"?CARA:PIERNA,n=ks.filter(function(k){return l.indexOf(k)>=0;}).length;
  if(!ks.length||(n&&n<ks.length))return null;
  return CERCA[q][q==="p"?(n?"cara":"cuello"):(n?"pierna":"torso")];}
function marco(vs,q,clase,r){var an=CAJA[q][0],al=CAJA[q][1],hueco=60;
  return '<svg class="mapa" viewBox="'+(r?r[0]+" "+r[1]+" "+r[2]+" "+r[2]:"0 0 "+(an*vs.length+hueco*(vs.length-1))+" "+al)+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
    +vs.map(function(v,i){return i?'<g transform="translate('+i*(an+hueco)+',0)">'+uno(v,clase)+'</g>':uno(v,clase);}).join("")+'</svg>';}
/* vistas: ["frente"], ["espalda"], ["frente","espalda"] o ["busto"]; p principales, s de ayuda */
function dibuja(vistas,p,s,deCerca){p=p||[];s=s||[];
  var vs=vistas.map(function(v){return LETRA[v];}),q=vs[0]==="l"?"p":cuerpoPref();
  return marco(vs,q,function(k){return p.indexOf(k)>=0?"m1":s.indexOf(k)>=0?"m2":"";},deCerca&&vs.length===1?cerca(q,p.concat(s)):null);}
/* {musculo: 0..1} -> frente y espalda, con cuatro tonos; en cero, sin color */
function calor(m){return marco(["f","e"],cuerpoPref(),function(k){var x=+m[k]||0;return x>0?"mc"+Math.min(4,Math.max(1,Math.ceil(x*4))):"";});}
function ladoDe(k){return ATRAS.indexOf(k)>=0?"espalda":"frente";}
return {dibuja:dibuja, calor:calor, ladoDe:ladoDe, DE:DE};
})();
/* el cuerpo del mapa: el que se elija en Ajustes */
function cuerpoPref(){return loadPrefs().cuerpo==="m"?"m":"h";}
function setCuerpo(v){const p=loadPrefs();p.cuerpo=v==="m"?"m":"h";if(!jset("rp_prefs",p))return false;markCuerpo();return true;}
function markCuerpo(){document.querySelectorAll("#cuerpoSeg button").forEach(b=>{const on=b.dataset.c===cuerpoPref();b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false");});}
function cuerpoCalor(m){return MAPA.calor(m||{});}

'''+s[j:]
c('''  /* a 46 px se cae la secundaria: dos tonos en 36 px utiles no se distinguen */
  return MAPA.dibuja(vistas, p, tam==="mini"?[]:(z.s||[]));''','''  /* a 46 px se cae la secundaria: dos tonos en 36 px utiles no se distinguen.
     En la lista, de cerca: el cuerpo entero deja el musculo en 3 px */
  return MAPA.dibuja(vistas, p, tam==="mini"?[]:(z.s||[]), tam==="mini"||tam==="fila");''')
# --- estilos
i=s.index("  /* ======================= el mapa corporal =======================");j=s.index("  .diag .mborde{stroke-width:2}\n",i)
s=s[:i]+'''  /* ======================= el mapa corporal =======================
     Piel, musculo en reposo, el que manda y los que ayudan. Que se enciende lo
     decide el JS (MAPA) con la clase; aqui vive unicamente el color. */
  .mapa use{fill:var(--map-musculo)}
  .mapa .mpiel{fill:var(--map-piel)}
  .mapa .m1{fill:var(--diagram-hi)}
  .mapa .m2{fill:var(--map-ayuda)}
  .mapa .mc1{fill:var(--map-c1)} .mapa .mc2{fill:var(--map-c2)}
  .mapa .mc3{fill:var(--map-c3)} .mapa .mc4{fill:var(--map-c4)}
'''+s[j+len("  .diag .mborde{stroke-width:2}\n"):]
c('''  .diag .mzona g{stroke:var(--diagram-hi);stroke-width:2}
  .diag.big .mzona g{stroke-width:1.4}
  .gdiag .mborde{stroke-width:2}
''','')
i=s.index("  /* el reborde de zona SI hace falta a este tamaño");j=s.index("  .gdiag .gmap .mzona g{",i);j=s.index("\n",j)+1
s=s[:i]+s[j:]
c("    --diagram-ink-far:#66748b; --diagram-shadow:#d3dae4;\n","    --diagram-ink-far:#66748b; --diagram-shadow:#d3dae4;\n    --map-piel:#e0e6ed; --map-musculo:#c2ccd8; --map-ayuda:#8aabf2;\n    --map-c1:#a9c1f5; --map-c2:#7aa0f0; --map-c3:#4377ea; --map-c4:#1c4cc0;\n")
c("    --diagram-ink-far:#8298b0; --diagram-shadow:#1a2436;\n","    --diagram-ink-far:#8298b0; --diagram-shadow:#1a2436;\n    --map-piel:#1b2637; --map-musculo:#33445a; --map-ayuda:#35608f;\n    --map-c1:#2f5079; --map-c2:#3c6ca5; --map-c3:#4f8fda; --map-c4:#86bcff;\n")
# --- ajustes y creditos
c('''aria-label="Tema automático">Auto</button>
      </div></div></div>
''','''aria-label="Tema automático">Auto</button>
      </div></div></div>
    <div class="field"><div class="switch">
      <div><div class="fl">Cuerpo del mapa</div><div class="fh">El que enseña qué músculos trabajas.</div></div>
      <div class="themeseg" id="cuerpoSeg" role="group" aria-label="Cuerpo del mapa">
        <button data-c="h" onclick="setCuerpo('h')">Hombre</button><button data-c="m" onclick="setCuerpo('m')">Mujer</button>
      </div></div></div>
''')
c('CC BY-SA 4.0</a>. El resto de la app','CC BY-SA 4.0</a>. El cuerpo con los músculos es de <a class="ytlink" target="_blank" rel="noopener" href="https://github.com/HichamELBSI/react-native-body-highlighter">react-native-body-highlighter</a>, de Hicham El Abbassi, bajo licencia MIT. El resto de la app')
c('''(function(){const s=document.createElement("script");s.src="figuras.js";''','''(function(){const s=document.createElement("script");s.src="anatomia.js";document.body.appendChild(s);})();
(function(){const s=document.createElement("script");s.src="figuras.js";''')
open("index.html","w",encoding="utf8").write(s)
w=open("sw.js",encoding="utf8").read();a='const ASSETS = ["./", "index.html",\n';assert w.count(a)==1
open("sw.js","w",encoding="utf8").write(w.replace(a,'const ASSETS = ["./", "index.html", "anatomia.js",\n'))
l=open("LICENSE",encoding="utf8").read()
open("LICENSE","w",encoding="utf8").write(l.rstrip("\n")+'''

---

EL CUERPO CON LOS MUSCULOS

Los cuerpos de frente y de espalda de anatomia.js vienen de
react-native-body-highlighter 3.2.0 y van bajo su propia licencia MIT:

  Copyright (c) 2022 ELABBASSI Hicham
  https://github.com/HichamELBSI/react-native-body-highlighter

El texto de la licencia es el mismo MIT de arriba. Se han agrupado los trazos
por zona, partido el hombro en frontal y lateral y redondeado las coordenadas.
La cabeza de perfil es obra propia.
''')
