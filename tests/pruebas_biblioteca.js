/* La biblioteca de ejercicios (HU-85): los datos de biblioteca.js, sus figuras y las
   dos busquedas, buscaBib y figuraPara. */
(function(){
  const F=Fixtures;
  const PAT="empuje_h empuje_v traccion_h traccion_v rodilla cadera zancada aisla_pecho aisla_espalda aisla_hombro aisla_biceps aisla_triceps aisla_cuadriceps aisla_isquios aisla_gluteo aductores gemelo core lumbar cuello antebrazo cardio movilidad estiramiento postura equilibrio".split(" ");
  const ESTIRA=/^(hold|hold_side)$/;
  /* sin dibujo a proposito: la ilustracion que traian era de otro ejercicio */
  const VACIAS=["reverse-hyperextension","commando-pull-up"];

  escenario("Biblioteca · los datos",F.dueno,()=>{
    test("no se carga al abrir la app; al pedirla llega una vez, y si falla se puede volver a pedir",async app=>{
      const w=app.w,h=app.doc.head,pedidos=[];expect(w.BIB).toBe(undefined);expect(typeof w.buscaBib).toBe("undefined");
      h.appendChild=x=>{pedidos.push(x);return x;};
      try{const a=w.bibCarga();pedidos[0].onerror();expect(await a).toEqual([]);const b=w.bibCarga(),c=w.bibCarga();
        expect(pedidos.map(x=>x.getAttribute("src"))).toEqual(["biblioteca.js","biblioteca.js"]);expect(b===c).toBe(true);pedidos[1].onerror();await b;}
      finally{delete h.appendChild;}
      const B=await w.bibCarga();expect(B).toHaveLength(383);expect(await w.bibCarga()===B).toBe(true);});
    test("claves de la app, sin huecos ni repetidos",async app=>{
      const B=await app.w.bibCarga(),Z=app.ev("CXZONAS"),ZN=app.ev("ZNAME"),EQ=app.ev("EQ"),mal=[],vis={},nom={};
      B.forEach(b=>{const no=t=>mal.push(b.s+": "+t);
        if(vis[b.s])no("slug repetido");vis[b.s]=1;
        const n=b.n.toLowerCase();if(nom[n]&&!(b.yaEs&&nom[n]===b.yaEs))no("nombre repetido");nom[n]=b.yaEs||b.s;
        if(!/^[a-z][a-z0-9-]*$/.test(b.s))no("slug");if(!b.n||b.n.length>60)no("nombre");
        if(PAT.indexOf(b.pat)<0)no("patron "+b.pat);if(b.eq!==""&&!EQ[b.eq])no("aparato "+b.eq);
        if(["reps","reps_side","hold","hold_side","cardio"].indexOf(b.t)<0)no("tipo "+b.t);
        /* las de EX pueden ser mas finas (flexor de cadera, gemelo y cuadriceps de la caminadora) */
        /* y las de cara y cuello, que no se eligen a mano */
        if(!b.p.length||b.p.concat(b.s2).some(m=>b.yaEs?!ZN[m]:Z.indexOf(m)<0&&m!=="flexor_cadera")||b.s2.some(m=>b.p.indexOf(m)>=0))no("musculos "+b.p+">"+b.s2);
        if(typeof b.load!=="boolean"||!(b.sets>=1&&b.sets<=5)||!(b.rest>=0&&b.rest<=180)||[1,2,3].indexOf(b.dif)<0)no("dosis");
        if(ESTIRA.test(b.t)||b.t==="cardio"?!(b.holdSec>=(b.yaEs?8:10)&&b.holdSec<=900)||b.reps!=null:!(b.reps>=1&&b.reps<=30)||b.holdSec!=null)no("cuanto: "+b.t+" "+b.reps+" "+b.holdSec);
        if(b.t==="cardio"&&b.holdSec<60)no("cardio de menos de un minuto");
        if(new Set(b.al).size!==b.al.length||b.al.some(a=>!a||a.toLowerCase()===n))no("otros nombres");});
      expect(mal).toEqual([]);});
    test("los pasos: de 2 a 4 frases enteras, sin copiar las de otro",async app=>{
      const B=(await app.w.bibCarga()).filter(b=>!b.yaEs),mal=[],de={};expect(B.length).toBeGreaterThan(230);
      B.forEach(b=>{if(b.pasos.length<2||b.pasos.length>4)mal.push([b.s,b.pasos.length]);
        const todo=b.pasos.join(" ");if(de[todo])mal.push([b.s,"igual que",de[todo]]);de[todo]=b.s;
        b.pasos.forEach(p=>{if(!/^[A-ZÁÉÍÓÚÑ].*\.$/.test(p)||p.length<12||p.length>170||/ {2}| [,.]/.test(p))mal.push([b.s,p]);});});
      expect(mal).toEqual([]);});
    test("los que la app ya trae salen de EX, y su figura es la del ejercicio",async app=>{
      const B=await app.w.bibCarga(),EX=app.ev("EX"),FS=app.ev("FIGSLUG"),Z=app.ev("ZONAS"),ya=B.filter(b=>b.yaEs);
      ya.forEach(b=>{const e=EX[b.yaEs];expect([b.s,!!e]).toEqual([b.s,true]);
        expect([b.s,b.n,b.t,b.load,b.p,b.pasos]).toEqual([b.s,e.name,e.type,!!e.load,Z[b.yaEs].p,e.steps]);
        expect([b.s,ya.some(x=>x.yaEs===b.yaEs&&x.s===FS[b.yaEs])]).toEqual([b.s,true]);});
      /* y al reves: toda figura de EX esta marcada. La bisagra sin peso lleva la suya: la de los buenos dias
         carga una barra a la espalda, y es otro ejercicio */
      expect(FS.bisagra_cadera_pie).toBe("standing-hip-hinge");
      const marca=ya.map(b=>b.s);expect([...new Set(Object.values(FS))].filter(s=>marca.indexOf(s)<0)).toEqual([]);
      const nom={};Object.keys(EX).filter(id=>!EX[id].custom).forEach(id=>{nom[EX[id].name.toLowerCase()]=id;});expect(B.filter(b=>!b.yaEs&&nom[b.n.toLowerCase()]).map(b=>b.s)).toEqual([]);});
    test("cada uno tiene su figura, y todas se pintan dentro de su recuadro",async app=>{
      const B=await app.w.bibCarga(),w=app.w,l=B.map(b=>b.s),mal=[],caja=app.doc.createElement("div");
      caja.style.cssText="position:absolute;left:0;top:0;width:200px;height:200px";app.doc.body.appendChild(caja);
      try{for(let i=0;i<l.length;i+=30){const t=l.slice(i,i+30),ok=await Promise.all(t.map(s=>w.figuraLista(s)));
          t.forEach((s,j)=>{if(!ok[j])return mal.push([s,"no llega"]);
            caja.innerHTML=w.figuraSVG(s,true);const svg=caja.firstElementChild;
            if(VACIAS.indexOf(s)>=0){if(svg)mal.push([s,"deberia ir vacia"]);return;}
            if(!svg)return mal.push([s,"vacia"]);
            const v=svg.viewBox.baseVal,f=w.FIGS[s];if(f.d.length!==f.g.length||!(f.q>=0&&f.q<f.d.length))mal.push([s,"fotogramas"]);
            svg.querySelectorAll("path").forEach((p,k)=>{const b=p.getBBox();
              if(!(b.width>60&&b.height>60)||b.x<v.x-3||b.y<v.y-3||b.x+b.width>v.x+v.width+3||b.y+b.height>v.y+v.height+3)mal.push([s,k,[b.x,b.y,b.width,b.height].map(Math.round).join()]);});});}
      }finally{caja.remove();}
      expect(mal).toEqual([]);});
  });

  escenario("Reparto de músculos · todo suma (HU-97)",F.vacio,()=>{
    /* uno nuevo sin su reparto no contaria para nada, y nadie lo veria: la barra solo saldria corta */
    test("todo ejercicio de la app dice qué trabaja, y el que registra series suma a su músculo",app=>{
      app.sembrar({});app.w.mergeCustom();const EX=app.ev("EX"),Z=app.ev("ZONAS"),M=app.ev("MUSC"),G=app.ev("MUSCGOAL"),N=app.ev("ZNAME"),mal=[],mudo=[];
      const ids=Object.keys(EX);expect(ids.length).toBeGreaterThan(90);
      ids.forEach(id=>{const z=Z[id]||{},f=M[id]||{},p=(z.p||[])[0],carga=EX[id].load!=null;
        if(!p||!N[p]||(z.p.concat(z.s||[])).some(x=>!N[x]))mal.push(id+": sin músculo que la app conozca");
        Object.keys(f).forEach(m=>{if(G[m]==null||!(f[m]===1||f[m]===.5))mal.push(id+": "+m+" "+f[m]);});
        if(carga&&G[p]!=null&&!(f[p]>0))mal.push(id+": registra series y no suma a "+p);
        if(!carga&&Object.keys(f).length)mudo.push(id);});
      expect(mal).toEqual([]);
      Object.keys(M).forEach(id=>expect([id,!!EX[id]]).toEqual([id,true]));
      /* tiene reparto y nunca registra series: es de postura. Si aparece otro, hay que mirarlo */
      expect(mudo).toEqual(["reverse_fly"]);});
    test("los 383 de la biblioteca traen músculo, y al agregarlos suman a su barra los de fuerza: estirar, moverse, el equilibrio y el cardio no",async app=>{
      app.sembrar({});app.w.mergeCustom();const w=app.w,B=await w.bibCarga(),Z=app.ev("ZONAS"),M=app.ev("MUSC"),EX=app.ev("EX"),G=app.ev("MUSCGOAL"),mal=[],NO=["estiramiento","movilidad","cardio","equilibrio"];expect(B).toHaveLength(383);let n=0,no=0;
      B.forEach(b=>{if(!app.ev("ZNAME")[(b.p||[])[0]])mal.push(b.s+": sin músculo");if(b.yaEs){if(!EX[b.yaEs])mal.push(b.s+": no es "+b.yaEs);return;}
        const id=w.creaEjercicio({fig:b.s,de:"gym_tiron"});if(typeof id!=="string"){mal.push(b.s+": "+id.motivo);return;}
        const p=(Z[id].p||[])[0];n++;if(!p)mal.push(b.s+": creado sin músculo");else if(NO.indexOf(b.pat)>=0){no++;if(M[id])mal.push(b.s+": suma, y no es de fuerza");}else if(G[p]!=null&&(M[id]||{})[p]!==1)mal.push(b.s+": no suma a "+p);});
      expect(mal).toEqual([]);expect(n).toBeGreaterThan(230);expect(no).toBeGreaterThan(10);app.sembrar({});w.mergeCustom();});
  });

  escenario("Biblioteca · buscar",F.dueno,()=>{
    const busca=async(app,t,f)=>{await app.w.bibCarga();return app.w.buscaBib(t,f).map(b=>b.s);};
    test("encuentra por palabras sueltas, sin tildes ni mayúsculas, por otros nombres y en inglés",async app=>{
      const PRIMERO={"press inclinado mancuerna":"incline-dumbbell-press","JALON AL PECHO":"lat-pulldown","jalón al pecho":"lat-pulldown","bulgara":"bulgarian-split-squat",
        "rompecraneos":"skull-crusher","peso muerto":"deadlift","dominadas":"pull-up","pull up":"pull-up","face pull":"face-pull","jumping jacks":"jumping-jack","saltar cuerda":"jump-rope",
        "copa triceps":"dumbbell-overhead-tricep-extension","triceps cuerda":"rope-tricep-pushdown","hip thrust":"hip-thrust","kettlebell swing":"kettlebell-swing","mariposa":"pec-deck",
        "lagartijas":"push-up","sentadilla":"squat","incline dumbbell press":"incline-dumbbell-press","trx":"lying-hamstring-walkout","sentadila bulgra":"bulgarian-split-squat"};
      const mal=[];for(const t in PRIMERO){const l=await busca(app,t);if(l[0]!==PRIMERO[t])mal.push([t,l.slice(0,3)]);}
      expect(mal).toEqual([]);
      expect((await busca(app,"gemelos")).sort()).toEqual((await busca(app,"pantorrillas")).sort());expect(await busca(app,"xyzw")).toEqual([]);});
    test("tienen que casar todas las palabras: «polea espalda» son los de espalda en polea",async app=>{
      const B=await app.w.bibCarga(),de=s=>B.find(b=>b.s===s);const l=await busca(app,"polea espalda");
      expect(l.length).toBeGreaterThan(3);["straight-arm-pulldown","seated-row","single-arm-cable-row"].forEach(s=>expect(l).toContain(s));
      l.forEach(s=>expect([s,de(s).p.indexOf("espalda")>=0]).toEqual([s,true]));
      (await busca(app,"gluteo banda")).forEach(s=>expect([s,de(s).p.indexOf("gluteo")>=0&&de(s).eq==="banda"]).toEqual([s,true]));
      /* un musculo solo: primero los que lo trabajan, no los que lo llevan en el nombre */
      (await busca(app,"pecho")).slice(0,15).forEach(s=>expect([s,de(s).p.indexOf("pecho")>=0]).toEqual([s,true]));});
    test("los filtros: aparato, músculo principal y patrón, uno o varios; sin equipo es sin nada",async app=>{
      const B=await app.w.bibCarga(),w=app.w,q=(t,f)=>w.buscaBib(t,f);
      const a=q("",{p:"biceps"});expect(a.length).toBeGreaterThan(8);a.forEach(b=>expect(b.p).toContain("biceps"));
      const n=q("",{eq:""});expect(n.length).toBeGreaterThan(60);n.forEach(b=>expect([b.s,b.eq,b.mat]).toEqual([b.s,"",undefined]));
      const v=q("press",{eq:["mancuerna","barra"],p:"pecho",pat:"empuje_h"});expect(v.length).toBeGreaterThan(4);v.forEach(b=>expect([/^(mancuerna|barra)$/.test(b.eq),b.pat]).toEqual([true,"empuje_h"]));
      expect(q("curl",{eq:"polea"}).map(b=>b.s).sort()).toEqual(["cable-curl","cable-preacher-curl","lying-cable-curl","one-arm-cable-curl","overhead-cable-curl","rope-hammer-curl"]);
      /* sin texto, todos una vez: los dos dibujos del curl femoral son el mismo */
      const t=q("");expect(t).toHaveLength(B.length-1);const ya=t.map(b=>b.yaEs).filter(Boolean);expect(new Set(ya).size).toBe(ya.length);});
    test("cada uno sale el primero al buscarlo por su nombre",async app=>{
      const B=await app.w.bibCarga(),mal=[];
      B.forEach(b=>{const l=app.w.buscaBib(b.n);if(!l[0]||(l[0].s!==b.s&&!(b.yaEs&&l[0].yaEs===b.yaEs)))mal.push([b.n,l[0]&&l[0].n]);});
      expect(mal).toEqual([]);});
  });

  escenario("Biblioteca · la figura para un ejercicio nuevo",F.dueno,()=>{
    const para=async(app,l)=>{await app.w.bibCarga();return l.map(([n,x])=>[n,app.w.figuraPara(Object.assign({nombre:n},x))]);};
    test("acierta con el nombre dicho de otra forma, y el aparato decide entre dos iguales",async app=>{
      const l=[["Press inclinado con mancuernas en banco",{},"incline-dumbbell-press"],["Jalón al pecho",{eq:"polea"},"lat-pulldown"],["Press de banca",{eq:"barra"},"bench-press"],["Press de banca",{eq:"mancuerna"},"dumbbell-bench-press"],
        ["Elevaciones laterales",{eq:"polea"},"cable-lateral-raise"],["Elevaciones laterales",{eq:"maquina"},"machine-lateral-raise"],["Hip thrust con barra",{eq:"barra",p:["gluteo"],pat:"cadera"},"hip-thrust"],
        ["Remo con barra T",{},"t-bar-row"],["Remo",{eq:"polea"},"seated-row"],["Curl de bíceps",{eq:"barra"},"ez-bar-curl"],["Prensa de piernas",{},"leg-press"],["Lat pulldown",{},"lat-pulldown"],["Sentadilla",{eq:"barra"},"squat"],["Sentadilla",{eq:""},"bodyweight-squat"],["Aductores",{},"hip-adduction-machine"],
        ["Pec deck inverso",{},"reverse-machine-fly"],["Rotación externa de hombro con mancuerna",{},"dumbbell-external-rotation"],["Aperturas inclinadas con mancuernas",{},"incline-dumbbell-fly"],["Peso muerto con mancuernas",{},"dumbbell-deadlift"],
        ["Curl predicador con mancuerna",{},"dumbbell-preacher-curl"],["Pullover con mancuerna",{},"dumbbell-pullover"],["Aducción de cadera en polea",{eq:"polea"},"cable-standing-hip-adduction"],["Press inclinado en Smith",{},"smith-machine-incline-bench-press"],
        ["Cruce de poleas de abajo hacia arriba",{},"low-to-high-cable-fly"],["Retracción cervical",{},"chin-tuck"],["Overhead squat",{},"overhead-squat"],["Aperturas de pecho",{eq:"mancuerna"},"dumbbell-fly"]];
      expect(await para(app,l)).toEqual(l.map(x=>[x[0],x[2]]));});
    test("null si nada es de verdad ese ejercicio: otro sentido, otro aparato, otro músculo o solo se parece",async app=>{
      const l=[["Zancadas caminando con barra"],["Dominadas con banda"],["Prensa a una pierna"],
        ["Thruster con barra"],["Estiramiento de cuello"],["Saltos al cajón"],["Sentadilla al banco"],["Yoga"],["Pecho"],["Glúteo en máquina"],[""],[null],
        ["Press de banca",{eq:"banda"}],["Plancha",{p:["biceps"]}],["Remo con barra",{pat:"cardio"}]];
      expect(await para(app,l)).toEqual(l.map(x=>[x[0],null]));expect(app.w.figuraPara()).toBe(null);});
    test("los de la app: la suya o ninguna, nunca la de otro",async app=>{
      await app.w.bibCarga();const EX=app.ev("EX"),FS=app.ev("FIGSLUG"),Z=app.ev("ZONAS"),B=app.w.BIB,mal=[],igual=(a,b)=>a===b||B.some(x=>x.s===a&&x.yaEs&&B.some(y=>y.s===b&&y.yaEs===x.yaEs));let n=0;
      Object.keys(EX).filter(id=>!EX[id].custom).forEach(id=>{const s=app.w.figuraPara({nombre:EX[id].name,p:Z[id].p,eq:Z[id].eq});if(s)n++;
        /* «Remo con banda» a secas es el de pie; el de la app se hace sentado */
        if(s&&id!=="remo_banda"&&!igual(s,FS[id]))mal.push([id,s]);});
      expect(mal).toEqual([]);expect(n).toBeGreaterThan(55);});
    test("todo lo que traen las rutinas del gimnasio se ve en movimiento: el dibujo de cada uno llega y se pinta, y los nuevos traen tres cuadros distintos (HU-142)",async app=>{
      const w=app.w,R=app.ev("ROUTINES"),FS=app.ev("FIGSLUG"),mal=[],ids=[...new Set([].concat(...["gym_empuje","gym_tiron","gym_pierna"].map(k=>R[k].list.concat(R[k].extras||[],...Object.values(R[k].swaps||{})))))];
      const NUEVOS=["apertura_toracica_rack","balanceo_pierna_lateral","bisagra_cadera_pie","cruce_poleas","gato_camello_pie","pec_deck_inverso","rotacion_externa_db","wall_angels"];
      expect(NUEVOS.filter(id=>!ids.includes(id))).toEqual([]);expect(ids.filter(id=>!FS[id])).toEqual([]);
      await Promise.all(ids.map(id=>w.figuraLista(FS[id])));
      ids.forEach(id=>{if(!w.figuraSVG(FS[id],true))mal.push(id+": no se pinta");});
      NUEVOS.forEach(id=>{const f=w.FIGS[FS[id]];if(f.d.length!==3||new Set(f.d).size!==3)mal.push(id+": "+f.d.length+" cuadros");
        if(!/ corre/.test(w.figuraAnim(id)))mal.push(id+": no se mueve");});
      expect(mal).toEqual([]);});
    test("cada dibujo nuevo es el de su ejercicio y no se le presta a otro parecido (HU-142)",async app=>{
      await app.w.bibCarga();const w=app.w,FS=app.ev("FIGSLUG"),va=n=>w.figuraPara({nombre:n});
      expect([va("Cruce de poleas de arriba hacia abajo"),va("Contractora de pecho"),va("Balanceo de pierna al frente"),va("Buenos días con barra"),va("Press de pecho en máquina")].filter(s=>[FS.cruce_poleas,FS.pec_deck_inverso,FS.balanceo_pierna_lateral,FS.bisagra_cadera_pie].includes(s))).toEqual([]);
      expect([w.mismaEstacion("pec_deck_inverso","pec_deck"),w.mismaEstacion("cruce_poleas","extension_triceps_polea")]).toEqual([true,true]);
      const q=t=>(w.buscaTodo(t)[0]||{}).id;expect(["cruce de poleas bajas","pájaros en máquina","manguito rotador con mancuerna","bisagra sin peso","gato vaca de pie","wall slides"].map(q)).toEqual(["cruce_poleas","pec_deck_inverso","rotacion_externa_db","bisagra_cadera_pie","gato_camello_pie","wall_angels"]);});
  });

  /* hoy los 91 tienen dibujo; la regla sigue para uno que llegue sin el */
  escenario("Biblioteca · sin dibujo, el mapa",F.sinDibujo(F.dueno),()=>{
    test("el que no tiene dibujo enseña el mapa: antes eso que enseñarlo mal",async app=>{
      await app.w.bibCarga();const FS=app.ev("FIGSLUG");
      ["chin_tuck","open_book","equilibrio_unipodal"].forEach(id=>expect([id,FS[id],/<svg/.test(app.w.zonaSVG(id,"mini")),app.w.figuraFila(id)===app.w.zonaSVG(id,"mini")]).toEqual([id,undefined,true,true]));});
  });

  escenario("Biblioteca · nombres en español (HU-95)",F.dueno,()=>{
    /* como se llamaban: lo que alguien puede recordar, o tener apuntado */
    const ANTES={wall_angels:"Wall angels",dead_bug:"Dead bug",bird_dog:"Bird dog",open_book:"Open book (rotación torácica)",reverse_fly:"Reverse fly con mancuernas",face_yoga:"Face yoga (facial)",tmj_mandibula:"Movilidad de mandíbula (TMJ)",
      pec_deck_inverso:"Pec deck inverso",hip_thrust_db:"Hip thrust con mancuerna",sentadilla_goblet:"Sentadilla goblet",apertura_toracica_rack:"Apertura torácica en rack"};
    const INGLES=/\b(wall|angels?|dead|bug|bird|dog|open|book|reverse|fly|face|hip|thrust|goblet|deck|rack|tmj|hold|raise|row|step|bridge|squat|push|pull|sprawl)\b/i;
    test("ningún nombre se queda en inglés: como mucho, entre paréntesis",async app=>{
      const EX=app.ev("EX"),sin=t=>t.replace(/\(.*?\)/g,""),B=await app.w.bibCarga();
      expect(Object.keys(EX).filter(id=>!EX[id].custom&&INGLES.test(sin(EX[id].name))).map(id=>EX[id].name)).toEqual([]);
      expect(B.filter(b=>INGLES.test(sin(b.n))).map(b=>b.n)).toEqual([]);
      /* el corto, que va en botones y avisos, tampoco pierde letras */
      ["wall_angels","dead_bug","bird_dog","open_book","reverse_fly","face_yoga","pec_deck_inverso","sentadilla_goblet"].forEach(id=>expect(app.w.shortName(id)).not.toContain("…"));});
    test("por el nombre de antes se siguen encontrando: al agregar, en las alternativas, en Progreso, en la biblioteca y con el entrenador; y crear uno así no lo repite",async app=>{
      const w=app.w,mal=[];await w.bibCarga();await w.entCarga();const halla=app.ev("entHalla"),mismo=t=>[t,t.toLowerCase(),t.replace(/\s*\(.*?\)/g,"")];
      app.sembrar({rp_logs:Object.fromEntries(Object.keys(ANTES).map(id=>[id,[{date:F.fecha(2),sets:[{w:2,reps:8}],k:"salud_fuerza_a",t:1}]]))});
      const logs=w.loadLogs(),L=app.ev("ejLista")(logs);
      w.openRoutine("postura_movilidad");
      for(const id in ANTES)for(const t of mismo(ANTES[id])){
        w.openAddEx("cuello_rostro");w.addVer("cuello_rostro",false);app.$("#addq").value=t;w.addExList("cuello_rostro");
        if(!w.listaEntera("cuello_rostro").includes(id)&&!app.$('#addList [data-ex="'+id+'"]'))mal.push("agregar: "+t);
        app.w.__q=t;app.ev("ejQ=window.__q;ejZ=null");if(w.ejFilas(L,logs).indexOf('data-ex="'+id+'"')<0)mal.push("progreso: "+t);
        if(halla(t).slice(0,3).indexOf(id)<0)mal.push("entrenador: "+t+" → "+halla(t).slice(0,3));}
      app.ev("ejQ=''");
      const H="press_hombro_db";w.openRoutine("gym_empuje");w.openEditor("gym_empuje",H);w.openAlt(H);
      for(const id in ANTES)for(const t of mismo(ANTES[id])){app.$("#altq").value=t;w.pintaAlt();if(!app.$('#altList [data-ex="'+id+'"]')&&app.ev("sePropone")("gym_empuje",H)(id)&&w.altDe("gym_empuje",H).indexOf(id)<0)mal.push("alternativas: "+t);}
      for(const id in ANTES){const r=w.creaEjercicio({name:ANTES[id],zona:"core"});if(!r||r.ok!==false||r.id!==id)mal.push("crear: "+ANTES[id]);
        if(app.ev("FIGSLUG")[id]&&!w.buscaBib(ANTES[id].replace(/\s*\(.*?\)/g,"")).slice(0,3).some(b=>b.yaEs===id))mal.push("biblioteca: "+ANTES[id]);}
      expect(mal).toEqual([]);app.reiniciarMemoria();});
    test("uno de la biblioteca no se repite: ni con su nombre de antes ni con el de ahora, se agregara cuando se agregara",async app=>{
      const w=app.w,B=await w.bibCarga(),b=B.find(x=>x.s==="banded-dead-bug");expect(!!b.antes&&b.antes!==b.n).toBe(true);
      for(const puesto of [b.antes,b.n]){
        app.sembrar({rp_custom:{u_a:{name:puesto,type:"reps",sets:3,reps:10,rest:60,zona:"core",fig:b.s}}});w.mergeCustom();
        for(const def of [{fig:b.s},{name:b.antes,zona:"core"},{name:b.n,zona:"core"}]){const r=w.creaEjercicio(def);expect([puesto,JSON.stringify(def),r.ok,r.id]).toEqual([puesto,JSON.stringify(def),false,"u_a"]);}
        [b.antes,b.n].forEach(t=>expect(app.ev("nombresEj")("u_a")).toContain(t));}
      app.sembrar({});w.mergeCustom();app.reiniciarMemoria();});
    test("el que ya se agregó de la biblioteca con su nombre de antes no se vuelve a ofrecer con el nuevo",async app=>{
      const w=app.w;await w.bibCarga();const ofrece=()=>{w.openAddEx("cuello_rostro");w.addVer("cuello_rostro",false);app.$("#addq").value="dead bug con banda";w.addExList("cuello_rostro");return !!app.$('#addList [data-bib="banded-dead-bug"]');};
      app.sembrar({});w.openRoutine("cuello_rostro");expect(ofrece()).toBe(true);
      app.sembrar({rp_custom:{u_a:{name:"Dead bug con banda",type:"reps",sets:3,reps:10,rest:60,zona:"core",fig:"banded-dead-bug"}}});w.mergeCustom();expect(ofrece()).toBe(false);
      app.reiniciarMemoria();});
  });

  escenario("Biblioteca · en la app",F.dueno,()=>{
    test("un ejercicio propio enseña la figura que se le puso, y editarlo no la quita",async app=>{
      const w=app.w,D=F.dueno();D.rp_custom={u_a:{name:"Mi balanceo",type:"reps",sets:3,reps:10,rest:60,zona:"gluteo",fig:"kettlebell-swing"},u_b:{name:"Raro",type:"reps",sets:3,reps:10,rest:60,fig:"../sw"}};
      app.sembrar(D);w.mergeCustom();
      try{expect([w.figuraDe("u_a"),w.figuraDe("u_b")]).toEqual(["kettlebell-swing",null]);
        expect(await w.figuraLista("kettlebell-swing")).toBe(true);expect(w.figuraFila("u_a")).toContain("figmov");
        w.openRoutine("gym_empuje");w.openCustomForm("gym_empuje","u_a");app.$("#cx_name").value="Mi balanceo ruso";w.saveCustom("gym_empuje","u_a");
        /* la hoja se cierra con history.back: irse antes deja el navegador esperando */
        await app.espera(60);
        const c=app.leer("rp_custom").u_a;expect([c.name,c.fig]).toEqual(["Mi balanceo ruso","kettlebell-swing"]);expect(w.figuraDe("u_a")).toBe("kettlebell-swing");}
      finally{app.ev("['u_a','u_b'].forEach(id=>{delete EX[id];delete ZONAS[id];})");app.sembrar(F.dueno);}});
    test("ningún panel se sale de lado a 320 px, tampoco con la letra al 200 % y la figura ya puesta",async app=>{
      const w=app.w,fr=app.frame,an=fr.style.width,ids=Object.keys(app.ev("EX")),mal=[],d=app.doc.createElement("div"),raiz=app.doc.documentElement;
      await Promise.all(ids.map(id=>w.figuraDe(id)).filter(Boolean).map(s=>w.figuraLista(s)));
      try{fr.style.width="320px";d.style.cssText="position:absolute;left:16px;top:0;width:288px";app.doc.body.appendChild(d);
        for(const z of ["","130%","200%"]){raiz.style.fontSize=z;d.innerHTML=ids.map(id=>w.panelZona(id)).join("");await app.espera(30);
          [...d.children].forEach(g=>{const r=g.getBoundingClientRect().right;g.querySelectorAll(".ginfo,.gfig,.gmap,.gmlab").forEach(x=>{const f=Math.round(x.getBoundingClientRect().right-r);
            if(f>0)mal.push([z,g.dataset.ex,x.className,f]);});});}
      }finally{d.remove();raiz.style.fontSize="";fr.style.width=an;}
      expect(mal).toEqual([]);});
    test.pintado("en una lista larga cada figura se pide al acercarse, no todas de golpe",async app=>{
      const w=app.w,B=await w.bibCarga(),FIG=w.FIGS||{};w.FIGS={};const d=app.doc.createElement("div");
      d.style.cssText="position:fixed;left:0;top:0;width:100px;height:300px;overflow:auto;z-index:99";
      const l=B.filter(b=>!b.yaEs).slice(0,60).map(b=>b.s);
      try{d.innerHTML=l.map(s=>'<div style="height:100px">'+w.figuraBib(s)+"</div>").join("");app.doc.body.appendChild(d);
        await app.hasta(()=>d.querySelectorAll(".figmov").length>=3,8000,"las primeras figuras");await app.espera(300);
        expect(d.querySelectorAll(".fighueco").length).toBeGreaterThan(40);
        const ult=d.lastElementChild;d.scrollTop=d.scrollHeight;await app.hasta(()=>ult.querySelector(".figmov"),8000,"la última figura al llegar a ella");}
      finally{d.remove();Object.assign(FIG,w.FIGS);w.FIGS=FIG;}});
  });
})();
