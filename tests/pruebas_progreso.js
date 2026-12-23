/* Progreso con un historial largo: rp_logs se lee y se parsea una sola vez por
   pintado, lo que se ve no cambia ni en un numero, y el pintado baja de forma
   medible con dos años de registros (Fixtures.dosAnos).

   Ninguna asercion depende del dia en que corran: dosAnos se cuenta desde hoy
   y trae sesiones el dia 1 de cada mes para que el resumen del mes salga
   siempre. Y la medida que vale en run.py (y en la CI) es la de lecturas y KB
   parseados: run.py usa reloj virtual y ahi un pintado mide 0 ms.

   «Antes» se reproduce sin guardar una copia del codigo viejo, para contar
   lecturas. Los analisis de Progreso aceptan el rp_logs ya leido como ultimo
   argumento y, si no llega, lo leen ellos, como hacian hasta v35. comoAntes()
   los envuelve para que descarten ese argumento, y cada lectura vuelve a su
   sitio (24 de las 25: el resumen del mes ya no pide dos veces la misma lista
   de records). Las dos ramas corren el MISMO calculo de hoy: compararlas solo
   prueba que pasar LOGS equivale a leerlo, no que los numeros sean los de v35.

   Que lo que se ve no cambia respecto a v35 lo prueba la referencia guardada
   (referencia_progreso_v35.js): las cifras que daba el index.html de v35 con
   tres juegos de datos generados con el reloj parado (Pruebas.conReloj y
   app.enZona), que no dependen del dia en que corran las pruebas. Desde
   HU-17 la sobrecarga y el estancado miden en reps lo que va sin peso: la
   referencia se compara midiendo como v35 (todo en e1RM) y, con la medida
   de verdad, en todo lo demas. Desde HU-68 los bloques van en otro orden y
   con otros textos: la referencia se lleva a la forma nueva con esos cambios,
   escritos uno a uno (comoHU68), y se sigue comparando bloque a bloque. */
(function(){
  const F=Fixtures;
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  const VISTAS=["resumen","ejercicios","cuerpo"];
  /* [nombre, cuantos argumentos tenia hasta v35, y el de los puntos ya sacados
     (HU-81)]: el siguiente es el rp_logs ya leido, y es lo que se quita */
  const ANALISIS=[["strengthIdx",1,3],["strengthSpark",0,1],["overloadIndex",1],["stalled",0],["prFeed",1],["muscleSets",2]];
  function comoAntes(app){const w=app.w,orig={};
    ANALISIS.forEach(([n,k,p])=>{const f=w[n];orig[n]=f;w[n]=function(){const a=Array.from(arguments);[k,p].forEach(i=>{if(a.length>i)a[i]=undefined;});return f.apply(this,a);};});
    /* ni recordaba lo leido (HU-60): cada loadLogs() lo analizaba entero */
    const jl=w.jlee;w.jlee=w.jget;
    return ()=>{w.jlee=jl;ANALISIS.forEach(([n])=>{w[n]=orig[n];});};}
  function conAntes(app,fn){const fin=comoAntes(app);try{return fn();}finally{fin();}}
  /* lecturas (getItem) y parseos (JSON.parse) de rp_logs mientras corre fn.
     Se parchea el Storage y el JSON del iframe: los del arnes siguen normales.
     Se empieza sin nada recordado, como tras guardar una serie (HU-60): es el
     peor caso, y sin el no se veria si un analisis vuelve a leer el suyo */
  function contar(app,fn,recordado){if(!recordado)app.ev("delete leido.rp_logs");const w=app.w,S=w.Storage.prototype,og=S.getItem,J=w.JSON,op=J.parse,
      txt=w.localStorage.getItem("rp_logs"),n={lee:0,parsea:0,kb:0};
    S.getItem=function(k){if(String(k)==="rp_logs")n.lee++;return og.apply(this,arguments);};
    J.parse=function(t){if(txt!=null&&t===txt){n.parsea++;n.kb+=t.length/1024;}return op.apply(this,arguments);};
    try{fn();}finally{S.getItem=og;J.parse=op;}
    n.kb=Math.round(n.kb);return n;}
  /* las tres vistas (HU-81) */
  const pintar=app=>app.progresoEntero().innerHTML,cada=(app,fn)=>VISTAS.forEach(v=>{app.progreso(v);fn(v);});
  /* dos pintados identicos; si no, dice donde empiezan a diferir */
  function igual(ahora,antes){if(ahora===antes)return;let i=0;while(i<ahora.length&&ahora[i]===antes[i])i++;
    throw new Error("difieren en el caracter "+i+":\n  ahora "+JSON.stringify(ahora.slice(Math.max(0,i-80),i+80))
      +"\n  antes "+JSON.stringify(antes.slice(Math.max(0,i-80),i+80)));}
  const mediana=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
  /* todo lo que calculan los analisis, no solo lo que llega a la pantalla */
  function calculos(app,logs){const w=app.w,L=logs===undefined?[]:[logs],hoy=w.today();
    return {idx:w.strengthIdx.apply(null,[null].concat(L)),idx28:w.strengthIdx.apply(null,[w.dOffset(28)].concat(L)),
      spark:w.strengthSpark.apply(null,L),ov:w.overloadIndex.apply(null,[9].concat(L)),st:w.stalled.apply(null,L),
      pr30:w.prFeed.apply(null,[30].concat(L)),pr70:w.prFeed.apply(null,[70].concat(L)),
      sem:[0,1,2,3].map(s=>w.muscleSets.apply(null,[w.weekStart(s),hoy].concat(L)))};}

  escenario("Progreso · dos años de historial",F.dosAnos,()=>{
    test("los datos de prueba son dos años y llenan todos los bloques",app=>{
      const logs=app.leer("rp_logs"),h=app.leer("rp_history");
      const fechas=[].concat.apply([],Object.keys(logs).map(id=>logs[id].map(r=>r.date))).sort();
      expect(fechas[0]<=F.fecha(720)).toBe(true);
      expect(h.length).toBeGreaterThan(400);
      expect(localStorage.getItem("rp_logs").length).toBeGreaterThan(300000);
      tab(app,"progress");
      expect(app.activa()).toBe("progress");
      const todo=app.progresoEntero(),t=todo.textContent;
      ["hasta hoy","Índice de fuerza","Subidas de la semana","Estancado","Récords recientes","Peso corporal",
       "Series por músculo","Esta semana","Postura y cuello","Tu historial"].forEach(x=>expect(t).toContain(x));
      expect(todo.querySelector(".hbig").textContent).toMatch(/^\d+$/);
      expect(todo.querySelectorAll(".prrow").length).toBeGreaterThan(3);});

    test("el resumen del mes sale cualquier dia que corran las pruebas, tambien el dia 1",app=>{
      /* monthSummary compara el 1-hoy de este mes con el del anterior y no pinta
         nada si ninguno tiene sesiones: el dia 1, este mes aun no tiene ninguna y
         el anterior solo cuenta su dia 1. dosAnos trae una sesion cada dia 1 */
      const w=app.w,dias={},faltan=[];
      w.histRows().forEach(r=>{dias[r.date]=1;});
      for(let n=1;n<=700;n++){const f=F.fecha(n);if(f.slice(8)==="01"&&!dias[f])faltan.push(f);}
      expect(faltan).toEqual([]);
      /* y con el reloj de la app en el primer dia 1 desde hoy (hoy mismo, o el
         del mes que viene): el historial acaba ayer, asi que el mes nuevo no
         tiene nada y solo cuenta el dia 1 del anterior */
      const RD=w.Date,uno=new RD();if(uno.getDate()>1){uno.setDate(1);uno.setMonth(uno.getMonth()+1);}uno.setHours(10,0,0,0);
      const t=uno.getTime();let html;
      w.Date=class extends RD{constructor(...a){if(a.length)super(...a);else super(t);}static now(){return t;}};
      try{expect(w.today()).toBe(F.ds(uno));html=w.monthSummary(w.histRows(),w.loadLogs());}finally{w.Date=RD;}
      expect(html).toContain("hasta hoy");
      expect(html).toContain("Comparado con el 1 de ");});

    test("abrir Progreso lee y parsea rp_logs una sola vez",app=>{
      tab(app,"home");
      const n=contar(app,()=>tab(app,"progress"));
      expect(app.activa()).toBe("progress");
      expect(n.lee).toBe(1);
      expect(n.parsea).toBe(1);});

    test("redibujar Progreso (al guardar un pesaje o una medida) tambien lo lee una vez, en cualquiera de sus vistas",app=>{
      cada(app,v=>{const n=contar(app,()=>app.w.renderProgress());
        expect([v,n.lee,n.parsea]).toEqual([v,1,1]);
        /* y si rp_logs sigue igual, que es el caso de un pesaje, ni se analiza */
        const otra=contar(app,()=>app.w.renderProgress(),true);
        expect([v,otra.lee,otra.parsea]).toEqual([v,1,0]);});});

    test("solo se pinta la vista elegida: Cuerpo no calcula nada de fuerza, y Resumen no saca la lista de ejercicios",app=>{
      const w=app.w,llama=(v,n)=>{const f=w[n];let k=0;w[n]=function(){k++;return f.apply(this,arguments);};
        try{app.progreso(v);}finally{w[n]=f;}return k;};
      ANALISIS.concat([["histRows"],["musculosHoy"],["ejLista"]]).forEach(([n])=>expect([n,llama("cuerpo",n)]).toEqual([n,0]));
      ["ejLista","overloadIndex"].forEach(n=>{expect([n,llama("resumen",n)]).toEqual([n,0]);expect([n,llama("ejercicios",n)]).toEqual([n,1]);});
      ["puntosFuerza","stalled"].forEach(n=>expect([n,llama("resumen",n)]).toEqual([n,1]));});

    test("los analisis no modifican el rp_logs que reciben",app=>{
      const logs=app.w.loadLogs(),foto=JSON.stringify(logs);
      calculos(app,logs);app.w.monthSummary(app.w.histRows(),logs);
      expect(JSON.stringify(logs)).toBe(foto);
      expect(JSON.stringify(logs)).toBe(localStorage.getItem("rp_logs"));});

    test("cada analisis da lo mismo con el rp_logs compartido que leyendo el suyo",app=>{
      const logs=app.w.loadLogs(),antes=calculos(app),ahora=calculos(app,logs);
      expect(ahora).toEqual(antes);
      /* que la comparacion no sea entre vacios */
      expect(ahora.idx.n).toBeGreaterThan(5);expect(ahora.spark).toHaveLength(12);
      expect(ahora.ov.total).toBeGreaterThan(5);expect(ahora.st.length).toBeGreaterThan(0);
      expect(ahora.pr30.length).toBeGreaterThan(3);});

    test("los numeros de la pantalla son identicos a los de antes",app=>{
      tab(app,"progress");
      const ahora=pintar(app),antes=conAntes(app,()=>pintar(app));
      igual(ahora,antes);
      expect(pintar(app)).toBe(ahora);});

    test("con dos años el pintado baja de forma medible: de mas de 20 parseos del historial a 1",app=>{
      tab(app,"progress");
      /* «antes» leia y parseaba el historial entero en cada analisis. No depende
         del reloj: es la medida que se comprueba en run.py y en la CI */
      app.progreso("resumen");
      const pinta=()=>app.w.renderProgress(),nAntes=contar(app,()=>conAntes(app,pinta)),nAhora=contar(app,pinta);
      expect(nAntes.lee).toBeGreaterThan(20);
      expect(nAntes.parsea).toBeGreaterThan(20);
      expect(nAhora.lee).toBe(1);
      expect(nAhora.parsea).toBe(1);
      expect(nAhora.kb).toBeGreaterThan(300);
      expect(nAhora.kb*20).toBeLessThan(nAntes.kb);});

    test("con dos años el pintado baja de forma medible en ms (con reloj real)",app=>{
      tab(app,"progress");app.progreso("resumen");
      const w=app.w,vez=()=>{const t=w.performance.now();w.renderProgress();return w.performance.now()-t;};
      /* mediana de 9 pintados de cada, alternados para repartir el ruido. Con el
         arnes servido (--servir) en Chromium, en un escritorio, antes ~55 ms y
         ahora ~18 ms */
      const antes=[],ahora=[];
      for(let i=0;i<9;i++){ahora.push(vez());antes.push(conAntes(app,vez));}
      /* run.py abre el navegador con --virtual-time-budget: el reloj solo avanza
         con el navegador ocioso, y dentro de un pintado (JS sincrono)
         performance.now() no se mueve. Todo mide 0 y no hay nada que comparar */
      if(mediana(antes)===0)test.omitir("reloj virtual (run.py): un pintado mide 0 ms. La medida en ms se toma con el arnés servido (--servir); sin reloj la comprueba «de mas de 20 parseos del historial a 1»");
      expect(mediana(ahora)).toBeLessThan(mediana(antes)*0.6);});
  });

  /* ---- igualdad con v35, con una referencia guardada ----
     Cada juego de datos se genera como si hoy fuera el miercoles 14 de
     octubre de 2026 en Madrid, y la app pinta Progreso con su reloj parado en
     ese instante: asi las cifras son siempre las mismas. foto() recoge lo que
     calculan los analisis y lo que se ve, bloque a bloque (HU-81: cada uno en su
     vista): de las graficas, sus etiquetas (no las coordenadas). La linea de la racha de «Tu
     historial» se quita: HU-11 la cambia a proposito («Racha de N dias» paso
     a «N semanas cumplidas»).
     referencia_progreso_v35.js se genero con esta misma foto() sobre el
     index.html de v35 (git show 64711cc:index.html): en una copia del repo con
     ese index.html, Pruebas.fotoProgreso() desde la consola del arnes servido
     (--servir) da el objeto que se guarda. Los fondos se miden aqui como
     entonces, sin el peso corporal (HU-51): lo que les cambia, y que a los
     demas no les cambia nada, lo prueba su escenario en pruebas_logica.js. */
  const ZONA="Europe/Madrid",AHORA="2026-10-14T10:30:00Z",
    JUEGOS=[["dueno",F.dueno],["madre",F.madre],["dosAnos",F.dosAnos]];
  /* HU-81: tres vistas. Cada bloque se busca por su id, este donde este, y se
     compara su texto: {bloque: lo que se lee} */
  const IDS={semana:"pgSemana",fuerza:"pgFuerza",records:"pgRecords",ejercicios:"ejHechos",mes:"pgMes",sobrecarga:"pgSobrecarga",
    ahora:"pgAhora",peso:"pgPeso",medidas:"pgMedidas",fotos:"pgFotos",musculos:"musBloque",constancia:"pgConstancia",postura:"pgPostura",historial:"pgHistorial"};
  function plano(el){const c=el.cloneNode(true);
    c.querySelectorAll("svg").forEach(g=>{const t=Array.from(g.querySelectorAll("text")).map(x=>x.textContent).join(" | ");
      g.replaceWith(t?" ["+t+"] ":" ");});
    /* la racha, el primer renglon de «Tu historial», cambio en HU-11 */
    if(c.id==="pgHistorial")c.firstChild.textContent="";
    const h=c.querySelector("#pgHistorial");if(h){h.previousElementSibling.textContent="";h.textContent="";}
    c.querySelectorAll("*").forEach(e=>e.after(" "));
    return c.textContent.replace(/\s+/g," ").trim();}
  function visible(app){const o={},d=app.progresoEntero();
    Object.keys(IDS).forEach(k=>{const e=d.querySelector("#"+IDS[k]);if(e)o[k]=plano(e);});return o;}
  async function foto(app,juego){let r;const fp=app.ev("EX").fondos_paralelas,bw=fp.bw;delete fp.bw;
    try{await app.enZona(ZONA,()=>{app.sembrar(Pruebas.conReloj(ZONA,AHORA,juego));
      r={hoy:app.w.today(),calculos:calculos(app,app.w.loadLogs()),visible:visible(app)};},AHORA);}finally{if(bw)fp.bw=bw;}
    return r;}
  Pruebas.fotoProgreso=async()=>{const o={};for(const [n,j] of JUEGOS)o[n]=await foto(Pruebas.app,j);return JSON.stringify(o);};
  /* HU-17 cambia a proposito la sobrecarga y el estancamiento: lo que va sin
     peso se mide en reps (perfE), y hasta v35 no contaba (su e1RM es 0).
     midiendoComoV35 pone perfE como median hasta v35, todo en e1RM (bestE1):
     asi Progreso tiene que dar la referencia entera, bloque a bloque, sin mas
     cambio que los dos campos que HU-17 anade a lo que devuelven
     overloadIndex y stalled (m y mejor). Eso prueba que nada mas cambia. La
     segunda prueba mira la medida de verdad: solo cambian esos dos bloques, y
     solo por los ejercicios que van sin peso. */
  async function midiendoComoV35(app,fn){const w=app.w,orig=w.perfE;
    w.perfE=(id,rec)=>({m:"e1",v:w.bestE1(id,rec)});
    try{return await sinHU113(app,fn);}finally{w.perfE=orig;}}
  /* HU-113 cambia a proposito que es mejorar (la mejor serie, subir de peso o las demas series), que el indice
     sea la mejor de tres sesiones y que lo estancado no cuente como progreso. Puesto como estaba, todo lo demas
     tiene que dar la referencia; lo nuevo se prueba en pruebas_estancamiento.js */
  /* y HU-116, que lo mismo con mas de sobra es avanzar, y HU-122, que un dia ligero no cuenta (pruebas_reps.js) */
  async function sinHU113(app,fn){const w=app.w,ov=w.overloadIndex,P={sinFlojas:(id,l)=>l,avanzaE:()=>false,ganaReserva:()=>false,subePeso:()=>false,variosFrenados:()=>null,
      mejoraA:(id,b,a,pc)=>w.perfE(id,b,pc).v>w.perfE(id,a,pc).v*1.005,fuerzaDe:l=>l[l.length-1].v,overloadIndex:(d,L)=>ov(d,L,[])},o={};
    Object.keys(P).forEach(k=>{o[k]=w[k];expect(typeof o[k]).toBe("function");w[k]=P[k];});
    try{return await fn();}finally{Object.assign(w,o);}}
  const quita=(o,...c)=>{const x=Object.assign({},o);c.forEach(k=>delete x[k]);return x;};
  /* y sostiene, que la revision del Sprint 2 (M5) anade a overloadIndex: lo
     que en salud se mantiene en el tope. Midiendo como v35 vale 0 */
  const sinCamposHU17=c=>Object.assign({},c,{ov:Object.assign(quita(c.ov,"sostiene"),{detalle:c.ov.detalle.map(d=>quita(d,"m"))}),
    st:c.st.map(x=>quita(x,"m","mejor"))});
  /* HU-68 cambia a proposito el orden de los bloques y algunos textos, no las
     cifras. bloques() parte lo visible por su titulo, en el orden en que sale;
     comoHU68() aplica a la referencia de v35 los cambios declarados, y nada
     mas: coma decimal, la frase que explica cada termino, «N puntos» por «N
     pts vs.», «hace N dias» y los bloques en cero, que no salen. Los records
     (la lista y la cifra del mes, ahora solo de nivel 2) se miran aparte */
  const CLAVES={"Tu constancia":"semana","Índice de fuerza":"fuerza","Récords recientes":"records",
    "Tus ejercicios hechos":"ejercicios","Subidas de la semana":"sobrecarga","Sobrecarga de la semana":"sobrecarga",   /* asi se llamaba en v35 */
    "Estancado":"estancado","Peso corporal":"peso","Medidas":"medidas","Series por músculo · esta semana":"musculos",
    "Constancia · 28 días":"constancia","Postura y cuello":"postura","Tu historial":"historial"};
  function bloques(v){const o={};let k=null;
    v.forEach(t=>{const tit=Object.keys(CLAVES).find(x=>t===x||t.indexOf(x+" ")===0);
      if(tit){k=CLAVES[tit];t=t.slice(tit.length).trim();}
      else if(/^[A-Z][a-z]+ hasta hoy$/.test(t))k="mes";
      o[k]=((o[k]||"")+" "+t).trim();});
    return o;}
  const coma=t=>t.replace(/(\d)\.(\d)/g,"$1,$2"),
    /* la celda de los records del mes, «16 récords +5» */
    CELDA=/ \d+ récords?(?: [+−]\d+)?(?= Comparado)/;
  const DESCARGA="Siete días con la mitad de series y un 10 % menos de peso en las rutinas de fuerza, para recuperarte. Cuentan como entrenados, y después sigues desde donde ibas. Semana de descarga";
  /* HU-103: los dos hacen la mitad de lo que su plan ya pone para el hombro lateral. Primero, completarlo: sin boton */
  const HU36={dueno:"Tu programa ya pone 9,5 series/semana. Completarlo es lo que más te acerca; sumar viene después.",
    /* en salud eso ya no se dice (HU-100): solo sirve para leer lo guardado */
    madre:"Tu programa pone 4 series/semana: no llega al objetivo.",
    dosAnos:"Tu programa ya pone 10,5 series/semana. Completarlo es lo que más te acerca; sumar viene después."};
  /* HU-39: tras la media, las tres zonas; y, en el veredicto, la que va por detras */
  const HU39={dueno:[" Empuje 118 Tirón 112 ↑ +4 Pierna 117 Con su cambio en 4 semanas. Las elevaciones laterales cuentan en empuje.",""],
    madre:["",""],
    dosAnos:[" Empuje 172 ↑ +10 Tirón 142 ↓ −3 Pierna 165 ↑ +9 Con su cambio en 4 semanas. Las elevaciones laterales cuentan en empuje.",
      " El tirón va por detrás de la media, hoy y hace 4 semanas."]};
  function comoHU68(app,visible){const o=bloques(visible.map(coma)),E=app.ev("PROG_EXPLICA");
    o.fuerza=o.fuerza.replace(/(\d+) pts vs\. hace 4 semanas/,"$1 puntos en 4 semanas")
      .replace(/Base 100 = tus primeras sesiones · (\d+) ejercicios/,E.fuerza+" Media de $1 ejercicios con peso.");
    o.sobrecarga=E.sobrecarga+" "+o.sobrecarga;
    if(o.estancado)o.estancado=o.estancado.replace("Tres sesiones sin superar tu mejor marca de las últimas ocho semanas. Elige tú:",E.estancado)
      .replace(" Subir el descanso"," Elige tú: Subir el descanso");
    /* HU-19: el radar remitia a una opcion que no existe en la ficha. HU-30:
       dice ademas cuando se cambia, que es al entrenar */
    if(o.estancado)o.estancado=o.estancado.replace("cambiar al ejercicio alterno desde su ficha.","cambiarlo por otro al entrenar, con «Cambiar ejercicio» en su serie.");
    /* HU-45: fuera el descanso, y en cada fila sus salidas. Las elevaciones
       laterales no tienen otro parecido que ofrecer en su rutina: sin «Cambiar» */
    if(o.estancado)o.estancado=o.estancado.replace("Subir el descanso a 180 s · añadir","Añadir")
      .replace(/(\d sesiones) /g,"$1 Bajar 10 % Una serie más (3 semanas) Cambiar ").replace(/(Elevaciones laterales [^)]*\)) Cambiar/,"$1");
    /* HU-44: al final, la semana de descarga; en salud no se ofrece */
    if(o.estancado&&app.w.goalPref()==="masa")o.estancado+=" "+DESCARGA;
    /* HU-46: la pista de las 12 semanas bajo las barras */
    if(/marca es tu objetivo semanal\.$/.test(o.musculos))o.musculos+=" Toca un músculo para ver sus 12 semanas.";
    if(/^0 de 28 días/.test(o.postura))delete o.postura;
    /* HU-61: el % va separado, el mes dice sus dias y un ritmo de 0 no lleva signo */
    Object.keys(o).forEach(k=>{o[k]=o[k].replace(/(\d)%/g,"$1 %");});
    o.mes=o.mes.replace(/Comparado con el 1-(\d+) de/,"Comparado con los días 1 al $1 de");
    o.peso=o.peso.replace("+0 kg/sem","0 kg/sem");
    /* v47: en Medidas, el signo menos de verdad, como en el resto */
    if(o.medidas)o.medidas=o.medidas.replace(/ -(\d)/g," −$1");
    /* HU-36: bajo «Tu punto débil», lo que pone el programa y qué sumar */
    const n=Object.keys(HU36).find(x=>REFERENCIA_PROGRESO_V35[x].visible===visible);
    o.musculos=o.musculos.replace(/(, objetivo \d+\.)/,"$1"+HU36[n]);
    o.fuerza=o.fuerza.replace(/( ejercicios con peso\.)/,"$1"+HU39[n][0])+HU39[n][1];
    /* v47: Constancia deja de contar las sesiones a medias, como Inicio. La cifra
       nueva es la de v35 menos esas, contadas aqui sobre el historial del juego */
    o.constancia=o.constancia.replace(/^(\d+) de (\d+) (.*?) \d+ % (Según tu plan semanal\.)/,(_,v,p,q,s)=>{const {total,med}=deFuerza28(app);
      expect(total).toBe(+v);expect(med).toBeGreaterThan(0);
      return (v-med)+" de "+p+" "+q+" "+Math.round(100*(v-med)/p)+" % "+s+" Y "+med+" que quedaron a medias: están en el mapa y en tu progreso. Para la semana cuenta un entreno desde el 60 % de sus ejercicios o de sus series.";});
    /* HU-103: una sola palabra, «entrenos», y detras de los de fuerza, cuantos quedaron a medias */
    Object.keys(o).forEach(k=>{o[k]=o[k].replace(/sesiones/g,"entrenos").replace(/sesión/g,"entreno");});
    const conMedias=(t,desde)=>{const {total,med}=deFuerza(app,desde);expect(t).toContain(total+" entrenos de fuerza");return med?t.replace(" de fuerza"," de fuerza, "+med+" a medias"):t;};
    o.mes=conMedias(o.mes,AHORA.slice(0,8)+"01");
    {const {total,med}=deFuerza(app,"");expect(o.historial).toContain(" · "+total+" de fuerza");/* HU-125: la misma cuenta, dicha en una frase */
      o.historial=o.historial.replace(/(\d+) entrenos? · (\d+) de fuerza/,(_,n,f)=>n+" entrenos"+(f===n?"":", "+f)+" de fuerza"+(med?" · "+med+(med===1?" quedó":" quedaron")+" a medias":""));}
    return o;}
  /* las de fuerza de los 28 dias hasta AHORA, y las que se quedaron por debajo del 60 % */
  function deFuerza28(app){return deFuerza(app,new Date(Date.parse(AHORA)-27*864e5).toISOString().slice(0,10));}
  function deFuerza(app,desde){const l=app.leer("rp_history").filter(h=>app.ev("GYMKEYS").indexOf(h.key)>=0&&h.iso.slice(0,10)>=desde);
    return {total:l.length,med:l.filter(h=>h.exDone/h.exTotal<0.6).length};}
  /* los records de prFeed, uno a uno: los mismos que en v35, con coma, «+1 rep»
     y, a 0 kg, las reps («+1 reps a 0 kg» paso a «12 reps»). HU-42: la serie dice
     ademas «c/u» con mancuernas y «por lado» en lo que se hace a un lado */
  function mismosRecords(app,ahora,antes){const logs=app.leer("rp_logs"),EX=app.ev("EX"),
      serie=(id,t)=>/^\+/.test(t)?t:(app.w.porMancuerna(id)?t.replace(" kg ×"," kg c/u ×"):t)+(EX[id].type==="reps_side"?" por lado":"");
    expect(ahora.map(p=>[p.id,p.name,p.date])).toEqual(antes.map(p=>[p.id,p.name,p.date]));
    ahora.forEach((p,i)=>{const v=antes[i].txt;
      if(/(^| )0 kg( |$)/.test(v)){expect(p.txt).toMatch(EX[p.id].type==="reps_side"?/^\d+ reps? por lado$/:/^\d+ reps?$/);
        expect(logs[p.id].find(r=>r.date===p.date).sets.some(x=>x.reps===parseInt(p.txt,10)&&!x.w)).toBe(true);}
      else expect(p.txt).toBe(serie(p.id,coma(v).replace(/^\+1 reps/,"+1 rep")));
      expect([1,2]).toContain(p.lvl);});}
  /* lo que tiene que decir la lista: solo los de nivel 2; tres a la vista y el
     resto plegado (HU-81) */
  /* HU-103: de cada ejercicio, el de ahora: el ultimo que cayo. n: los ejercicios hechos en esos dias */
  const unoPorEj=l=>l.filter(p=>!l.some(q=>q.id===p.id&&(q.date>p.date||q.date===p.date&&q.n>p.n)));
  const listaRecords=(c,hoy,n)=>{const l=unoPorEj(c.pr30.filter(p=>p.lvl===2));
    if(!l.length)return "Cuando superes tu mejor marca aparecerá aquí. Empezar la de hoy";
    const f=l.map(p=>{const n=Math.round((Date.parse(hoy)-Date.parse(p.date))/864e5);
      return p.name+" "+p.txt+" "+(n?"hace "+n+(n===1?" día":" días"):"hoy");});
    return [l.length+" de "+n+" ejercicios con récord en 30 días"].concat(f.slice(0,3),l.length>3?["Ver los "+l.length]:[],f.slice(3)).join(" ");};
  /* HU-81 mueve lo de cada bloque dentro de su tarjeta, sin tocar una cifra: lo
     de arriba, a la vista, y lo que explica, plegado. Cada bloque de v35, en su
     forma de ahora; lo que se parte entre dos tarjetas (el estancado y el punto
     debil) se mira aparte en mismaPantalla */
  function comoHU81(o,salud){const E=Pruebas.app.ev("PROG_EXPLICA"),x={},cae=(k,re,f)=>{if(o[k]==null)return;expect(o[k]).toMatch(re);x[k]=o[k].replace(re,f);};
    cae("fuerza",/^(\d+)( .*?)? (100 = .*? fuerte\.) (Media de .*? con peso\.)( Empuje .*?)?((?: Con su cambio.*?)? Las elevaciones .*?empuje\.)? (\[.*?\]) (.*)$/,
      (_,n,d,e,m,z,nota,curva,v)=>"Índice de fuerza "+(salud?(d?d.trim()+" ":"")+n:n+(d||""))+" "+[e,v,curva].join(" ")+(z||"")+(salud?" ":" Cómo se calcula ")+m+(nota||""));
    cae("sobrecarga",new RegExp("^"+E.sobrecarga.replace(".","\\.")+" "),"");x.sobrecarga+=" Ver cada ejercicio "+E.sobrecarga;
    cae("peso",/^(\S+ kg) (.*? kg\/sem) (.*?) \[.*?\] Guardar (.*? kg) Ver y corregir pesajes (.*)$/,"Corregir $1 de media en 7 días $2 $3 Ver y corregir pesajes $4 $5");
    cae("medidas",/ \S+ \(cm\) \[.*$/,"");
    cae("constancia",/ Según tu plan semanal\./," En 28 días, según tu plan semanal.");
    cae("postura",/^(\d+ de 28 días) Aquí .*$/,"Postura y cuello Cuenta la frecuencia, no la carga $1");
    cae("mes",/^(\S+ hasta hoy) (\d+ entren\S+) ([+−]\d+)/,(_,t,n,d)=>{const m=/(\d+) a medias\./.exec(o.mes),f=/(\d+) entrenos de fuerza/.exec(o.mes)[1],l=(+f<parseInt(n,10)?[f+" de fuerza"]:[]).concat(m?[m[1]+" a medias"]:[]);return t+" "+l.concat("").join(", ").replace(/, $/," ")+n+" "+(d==="+0"?"igual que":d+" que")+" en septiembre "+n+" "+d;});   /* bajo el total (HU-137) */
    x.historial=o.historial;x.records=o.records;
    return x;}
  /* compara la pantalla con la referencia, salvo los bloques que se digan */
  function mismaPantalla(app,r,ref,salvo){const salud=app.w.goalPref()==="salud",v=Object.assign({},r.visible),viejo=comoHU68(app,ref.visible),b=comoHU81(viejo,salud),
      saca=k=>{const t=v[k];expect(k+" "+(t!=null)).toBe(k+" true");delete v[k];return t;};
    /* sin fotos, HU-52 solo suma su boton, sin titulo; la lista de ejercicios
       (HU-30) es nueva, y la semana, solo de salud */
    expect(saca("fotos")).toBe("Añadir foto");saca("ejercicios");if(salud)saca("semana");
    /* la curva del peso es otra desde HU-48: con periodo y con fechas (se prueba
       en pruebas_ficha.js). El resto de la tarjeta, igual */
    const CURVA=/ 3 m 1 año Todo \[[^\]]+\](?: Un punto por semana: el más alto\.)?/;
    expect(v.peso).toMatch(CURVA);v.peso=v.peso.replace(CURVA,"");
    /* las curvas de las medidas, ahora cada una en la suya y con fechas: la que
       habia da los mismos extremos. Antes, el formulario */
    const FORM=/^(Registrar medidas|Corregir las medidas de hoy)( \S+ \(cm\)){5} Guardar medidas de hoy /,curva=/\[([^\]]+)\]/.exec(viejo.medidas)[1];
    expect(v.medidas).toMatch(FORM);expect(v.medidas).toContain("["+curva+" |");v.medidas=v.medidas.replace(FORM,"").replace(/ \[[^\]]+\]/g,"");
    /* la constancia va en una fila que se abre: su cifra, y dentro lo de siempre */
    const [,hechos,de,pct]=/^(\d+) de (\d+) .*? (\d+ %)/.exec(b.constancia),med=deFuerza28(app).med,fila=salud?"Constancia Últimos 28 días · "+med+" a medias "+hechos+" de "+de+" entrenos "
      :new RegExp("^Esta semana 28 días: "+pct+" de tu plan · "+med+" a medias \\d de \\d entrenos ").exec(v.constancia)[0];
    expect(v.constancia.indexOf(fila)).toBe(0);v.constancia=v.constancia.slice(fila.length);
    /* la sobrecarga dice ademas el cambio de cada uno de los que cuenta */
    if(salvo.indexOf("sobrecarga")<0){const l=v.sobrecarga.slice(b.sobrecarga.length);v.sobrecarga=v.sobrecarga.slice(0,b.sobrecarga.length);
      r.calculos.ov.detalle.forEach(d=>expect(l).toContain(" "+app.w.nombreEj(d.id)+" "));}
    /* el punto debil y su porque: con boton, en «Qué hacer ahora»; sin el, en su tarjeta */
    const m=/^Tu punto débil: (.*?) — (\S+) series\/semana, objetivo (\d+)\.(.*?(?:no llega al objetivo|sumar viene después)\.(?: Sumar 1 serie a .*? en (?:Empuje|Tirón|Pierna))?) (.*)$/.exec(viejo.musculos),MN=app.ev("MUSCNAME");
    /* v52: con una molestia anotada en ese musculo (la de los datos, con el reloj de la referencia) ya no
       ofrece sumarle, y lo dice su fila: ni acto arriba ni parrafo debajo */
    const duele=app.ev("dueleEn")(Object.keys(MN).find(k=>MN[k]===m[1]),Object.keys(app.w.loadPain())),
      sumar=/ Sumar 1 serie/.test(m[4]),debil=m[1]+" "+m[2]+" de "+m[3]+" series/semana",mus=saca("musculos"),ah=v.ahora||"";delete v.ahora;
    const barras=mus.slice(mus.indexOf(" por semanas Esta semana ")+25),G=app.w.muscGoal(),N=MN,faltan=app.$$("#musTodos .filtros [data-mas]").map(x=>x.dataset.mas);
    /* HU-100: en salud las metas son otras, y nadie sale como punto debil. Las barras, las mismas cifras de
       los mismos musculos, y lo que se ofrece detras son los que faltan o los que no tienen meta */
    if(salud){const [cifras,pie]=barras.split(/ (?=Barra = )/),[deAntes,pieAntes]=m[5].split(/ (?=Barra = )/),pares=t=>t.match(/[^\d]+ [\d,]+/g).map(x=>x.trim()).sort();
      expect(pares(deAntes).length).toBeGreaterThan(5);expect(pares(cifras)).toEqual(pares(deAntes));expect(pie.indexOf(pieAntes)).toBe(0);
      expect(ah+mus).not.toMatch(/punto débil|no llega/i);expect(sumar).toBe(false);expect(mus).toMatch(/ \d+ de \d+ en su objetivo /);
      expect(faltan.length).toBeGreaterThan(0);faltan.forEach(k=>{const n=app.w.plannedSets(k);expect([k,G[k]?n<G[k]:n===0]).toEqual([k,true]);});
      expect(pie.slice(pieAntes.length)).toBe(" No hace falta llegar a todas, y pasarte también suma. Si quieres más, toca uno para agregarlo a tu plan: "+faltan.map(k=>N[k]+(G[k]?" "+app.w.fmtC(Math.round(app.w.plannedSets(k)*10)/10)+" de "+G[k]:"")).join(" "));}
    else{
    if(duele){expect(mus).toContain(" "+m[1]+" "+m[2]+" de "+m[3]+" Con molestia: no sumes aún ");expect(ah+mus).not.toContain("Tu punto débil");}
    else{expect(sumar?ah:mus).toContain("Tu punto débil"+(sumar?" "+debil+" ":": "+debil+".")+m[4]);
      expect((sumar?mus:ah).indexOf("Tu punto débil")).toBe(-1);}
    expect(mus).toContain(" "+m[1]+" "+m[2]+" de "+m[3]+" ");
    /* y las barras de esta semana, las mismas y en el mismo orden */
    expect(barras.slice(0,m[5].length)).toBe(m[5]);
    /* HU-97: detras, y solo eso, que la meta orienta y los demas a los que el plan no llega, con lo que da y su meta */
    expect(faltan.length).toBeGreaterThan(0);faltan.forEach(k=>expect([k,app.w.plannedSets(k)<G[k]]).toEqual([k,true]));
    expect(barras.slice(m[5].length)).toBe(" La meta busca el máximo: desde unas 4 series ya se nota. Tu plan tampoco llega en estos. Toca uno para completarlo: "+faltan.map(k=>N[k]+" "+app.w.fmtC(Math.round(app.w.plannedSets(k)*10)/10)+" de "+G[k]).join(" "));}
    /* cada estancado, con lo que decia; ahora salen todos, no solo cuatro */
    if(salvo.indexOf("estancado")<0){const e=viejo.estancado;expect(!!e).toBe(!!r.calculos.st.length);
      if(e){const [,exp,filas,cons]=/^(.*? ocho semanas\.) (.*) (Elige tú: .*)$/.exec(e);
        expect(ah).toContain(exp);expect(ah).toContain("En los estancados, elige tú: "+cons.slice(10));
        filas.replace(/ \(3 semanas\)/g,"").split(/(?<=Una serie más(?: Cambiar)?) (?!Cambiar)/).forEach(f=>{const n=/^(.*? \d+ entrenos) (.*)$/.exec(f);
          
          /* v52: donde hay una molestia anotada, lo mismo sin «Una serie más» */
          const x=r.calculos.st.find(y=>n[1]===y.name+" "+y.sesiones+" entrenos"),Z=app.ev("ZONAS"),P=Object.keys(app.w.loadPain()),
            frena=Z[x.id].p.some(m=>app.ev("dueleEn")(m,P))||P.some(q=>Z[q].p.some(z=>app.ev("zonasEj")(x.id).indexOf(z)>=0));
          if(frena)expect(ah).not.toContain(n[1]+" "+n[2]);
          expect(ah.replace(" "+exp,"")).toContain(n[1]+" "+(frena?n[2].replace(" Una serie más",""):n[2]));});
        const sitio=r.calculos.st.map(x=>ah.indexOf(x.name+" "+x.sesiones+" entren"));expect(sitio.indexOf(-1)).toBe(-1);expect(sitio).toEqual(sitio.slice().sort((x,y)=>x-y));}}
    const cuentan=o=>Object.keys(o).filter(k=>salvo.indexOf(k)<0).sort();
    expect(cuentan(v)).toEqual(cuentan(b));
    /* con lo mirado aparte: los musculos y, si lo hay, el estancado */
    expect(cuentan(v).length+salvo.length).toBeGreaterThan(7);
    cuentan(v).filter(k=>k!=="records"&&k!=="mes").forEach(k=>expect(k+": "+v[k]).toBe(k+": "+b[k]));
    /* el resumen del mes, igual salvo la celda de los records y, detras, los
       musculos bajo objetivo (HU-46), que tienen su prueba */
    v.mes=v.mes.replace(/ Bajo objetivo este mes: .*$/,"");
    expect(b.mes).toMatch(CELDA);expect(v.mes.replace(CELDA,"")).toBe(b.mes.replace(CELDA,""));
    /* y esa celda, la cifra y su diferencia con los mismos dias del mes anterior */
    const [y,mm,dia]=r.hoy.split("-").map(Number),previo=new Date(Date.UTC(y,mm-2,1)).toISOString().slice(0,7),
      del=mes=>new Set(r.calculos.pr70.filter(p=>p.lvl===2&&p.date.slice(0,7)===mes&&+p.date.slice(8,10)<=dia).map(p=>p.id)).size,
      n=del(r.hoy.slice(0,7)),d=n-del(previo);
    expect(v.mes).toContain(" "+n+(n===1?" récord":" récords")+(n||del(previo)?" "+(d<0?"−":"+")+Math.abs(d):"")+" Comparado");
    const L=app.leer("rp_logs"),d30=new Date(Date.parse(r.hoy)-30*864e5).toISOString().slice(0,10),cal=app.w.warmIds();
    expect(v.records).toBe(listaRecords(r.calculos,r.hoy,Object.keys(L).filter(id=>app.ev("EX")[id]&&!cal[id]&&L[id].some(x=>x.date>=d30&&(x.sets||[]).length)).length));}
  escenario("Progreso · igual que v35 (referencia guardada)",Fixtures.largo(F.vacio),()=>{
    /* HU-107: lo hecho el mismo dia que dolia esa zona ya no cuenta como estancado, y v35 lo contaba. Aqui la
       molestia de los datos se anota al dia siguiente, que en lo demas es lo mismo: la referencia sigue entera */
    const alOtroDia=j=>()=>{const D=j(),p=D.rp_pain||{};Object.keys(p).forEach(id=>p[id]=p[id].map(f=>new Date(Date.parse(f)+864e5).toISOString().slice(0,10)));return D;};
    JUEGOS.forEach(([nombre,juego])=>{
      test("las cifras de Progreso coinciden con las de v35 midiendo como v35, en e1RM ("+nombre+")",async app=>{
        const ref=REFERENCIA_PROGRESO_V35[nombre],r=await midiendoComoV35(app,()=>foto(app,alOtroDia(juego)));
        expect(r.hoy).toBe("2026-10-14");
        /* que la comparacion no sea entre vacios */
        expect(r.visible.musculos).toContain("Series por músculo");
        expect(r.calculos.idx.n).toBeGreaterThan(0);
        /* bloque a bloque, para que el fallo diga cual cambio */
        mismaPantalla(app,r,ref,[]);
        /* en e1RM, todo lo medido va en e1RM */
        expect(r.calculos.ov.detalle.filter(d=>d.m!=="e1")).toEqual([]);
        expect(r.calculos.st.filter(d=>d.m!=="e1")).toEqual([]);
        expect(r.calculos.ov.sostiene).toBe(0);
        const c=sinCamposHU17(r.calculos);
        Object.keys(ref.calculos).filter(k=>!/^pr/.test(k)).forEach(k=>expect({[k]:c[k]}).toEqual({[k]:ref.calculos[k]}));
        ["pr30","pr70"].forEach(k=>mismosRecords(app,c[k],ref.calculos[k]));
        expect(Object.keys(r.calculos).sort()).toEqual(Object.keys(ref.calculos).sort());
        app.sembrar(F.vacio);});
      test("con las reps de lo que va sin peso, solo cambian sobrecarga y estancado ("+nombre+")",async app=>{
        const ref=REFERENCIA_PROGRESO_V35[nombre],r=await sinHU113(app,()=>foto(app,alOtroDia(juego))),c=r.calculos,R=ref.calculos,logs=app.leer("rp_logs");
        expect(r.hoy).toBe("2026-10-14");
        /* el resto de la pantalla y de los calculos, como en v35. HU-17 cambia
           la tarjeta de la sobrecarga y, entero, el estancado (en casa aparece) */
        mismaPantalla(app,r,ref,["sobrecarga","estancado"]);
        Object.keys(R).filter(k=>k!=="ov"&&k!=="st"&&!/^pr/.test(k)).forEach(k=>expect({[k]:c[k]}).toEqual({[k]:R[k]}));
        ["pr30","pr70"].forEach(k=>mismosRecords(app,c[k],R[k]));
        /* lo nuevo son ejercicios cuyas sesiones comparadas van todas sin peso */
        const sinPeso=(id,n)=>logs[id].filter(x=>x.sets&&x.sets.length).slice(-n).every(x=>x.sets.every(s=>!(s.w>0)));
        /* sobrecarga: lo medido en e1RM es lo de v35, entrada por entrada */
        const ovE1=c.ov.detalle.filter(d=>d.m==="e1"),ovReps=c.ov.detalle.filter(d=>d.m==="reps");
        expect(ovE1.map(d=>quita(d,"m"))).toEqual(R.ov.detalle);
        expect(ovE1.length+ovReps.length).toBe(c.ov.detalle.length);
        expect(ovReps.length).toBeGreaterThan(0);
        ovReps.forEach(d=>expect({id:d.id,sinPeso:sinPeso(d.id,2)}).toEqual({id:d.id,sinPeso:true}));
        expect([c.ov.prog,c.ov.total]).toEqual([R.ov.prog+ovReps.filter(d=>d.ok).length,R.ov.total+ovReps.length]);
        /* en salud (madre) las dos de banda se quedan en su tope: sostienen (M5) */
        expect(c.ov.sostiene).toBe(nombre==="madre"?2:0);
        expect(r.visible.sobrecarga).toContain("Progresaste en "+c.ov.prog+" de "+c.ov.total+" "+c.ov.pct+" %");
        /* HU-107: con la molestia el mismo dia, solo se van los que cargan esa zona, y en la sobrecarga
           solo lo que no supero la vez anterior */
        {const d=await sinHU113(app,()=>foto(app,juego)),duele=x=>app.ev("dueleEl")(x.id,logs[x.id].filter(y=>(y.sets||[]).length).slice(-1)[0].date);
          expect(d.calculos.st).toEqual(c.st.filter(x=>!duele(x)));expect(d.calculos.ov.detalle).toEqual(c.ov.detalle.filter(x=>x.ok||!duele(x)));
          expect(c.st.length-d.calculos.st.length).toBe(nombre==="dueno"?2:0);}
        /* estancado: lo de v35 sigue igual; lo nuevo, en reps y sin peso */
        const stE1=c.st.filter(x=>x.m==="e1"),stReps=c.st.filter(x=>x.m==="reps");
        expect(stE1.map(x=>quita(x,"m","mejor"))).toEqual(R.st);
        expect(stE1.length+stReps.length).toBe(c.st.length);
        stReps.forEach(x=>expect({id:x.id,sinPeso:sinPeso(x.id,3)}).toEqual({id:x.id,sinPeso:true}));
        /* y su fila dice la marca en reps; las de e1RM, como antes */
        const radar=r.visible.ahora||"";
        c.st.forEach(x=>expect(radar).toContain(x.name+" "+(x.m==="reps"?x.mejor+" reps · ":"")+x.sesiones+" entrenos"));
        app.sembrar(F.vacio);});});
  });

  /* lo mismo con los juegos de datos de cada dia: el cambio no puede mover un numero */
  [["sin datos",F.vacio],["gimnasio, masa, seis semanas",F.dueno],["casa, salud, 1-3 kg, cinco semanas",F.madre]].forEach(([nombre,semilla])=>{
    escenario("Progreso · "+nombre,semilla,()=>{
      test("una sola lectura de rp_logs y los mismos numeros que antes",app=>{
        tab(app,"progress");
        expect(app.activa()).toBe("progress");
        const n=contar(app,()=>app.w.renderProgress());
        expect(n.lee).toBe(1);
        expect(n.parsea).toBe(localStorage.getItem("rp_logs")==null?0:1);
        igual(pintar(app),conAntes(app,()=>pintar(app)));
        expect(calculos(app,app.w.loadLogs())).toEqual(calculos(app));});
      /* HU-17 mide en reps lo que va sin peso solo leyendo rp_logs: con los
         datos tal como los dejo v35 (sin rp_schema) no hay claves nuevas, ni
         escribe nada al pintar o al medir. Las claves de v35, mas rp_schema
         (v36) y rp_planes (HU-133): la misma lista que CLAVES_V35 de pruebas_logica.js */
      test("con los datos de v35, medir en reps no escribe nada ni crea claves",app=>{
        const permitidas=["rp_bw","rp_checks","rp_custom","rp_doses","rp_extras","rp_history","rp_lastexport","rp_logged",
          "rp_logs","rp_medidas","rp_notes","rp_pain","rp_plan","rp_prefs","rp_rem","rp_session","rp_streak","rp_swaps",
          "rp_theme","rp_weekgoal","rp_schema","rp_planes"];
        expect(app.claves().filter(k=>permitidas.indexOf(k)<0)).toEqual([]);
        expect(app.leer("rp_schema")).toBe(app.ev("SCHEMA"));
        tab(app,"progress");
        const antes=app.foto(),L=app.w.loadLogs();
        app.w.renderProgress();app.w.overloadIndex(9,L);app.w.stalled(L);app.w.overloadIndex(9);app.w.stalled();
        Object.keys(L).forEach(id=>L[id].forEach(r=>app.w.perfE(id,r)));
        expect(app.foto()).toEqual(antes);
        expect(JSON.stringify(L)).toBe(localStorage.getItem("rp_logs")||"{}");});
    });
  });

  /* ---- arreglos de la revision cruzada del Sprint 2 (paquete B) ----
     Lo que mide Progreso: que se cuenta en reps (cuentaEnReps), el techo sin
     carga en el radar (enTechoSinCarga), la vuelta tras dos fallos sin poder
     bajar el peso (inicioTramo), la pausa larga y el sostener de salud en la
     sobrecarga, su texto con cada objetivo, el veredicto que baja, el
     consejo del radar segun la medida de sus filas y lo que la app propone
     mantener. Fechas relativas (F.fecha): nada depende del dia */
  escenario("Progreso · arreglos de la revisión del Sprint 2 (paquete B)",F.vacio,()=>{
    const reg=(n,k,s)=>({date:F.fecha(n),sets:s.map((x,i)=>({w:x[0],reps:x[1],t:F.momento(n,18,i).getTime()})),
        k:k,t:F.momento(n,18,0).getTime()}),
      veces=(n,w,reps)=>Array.from({length:n},()=>[w,reps]),
      con=(goal,logs,extra)=>Object.assign({rp_prefs:goal?{goal:goal}:{},rp_logs:logs},extra||{}),
      limpio=(app,datos)=>{app.reiniciarMemoria();app.sembrar(datos||{});},
      ids=a=>a.map(x=>x.id),
      /* un bloque de Progreso recien pintado, en la vista que lo lleve. El
         estancado va en «Qué hacer ahora», y sin ninguno no hay (HU-81) */
      tarjeta=(app,tit)=>{const c=app.bloqueProg({Sobrecarga:"pgSobrecarga",Estancado:"pgAhora"}[tit]);
        return tit==="Estancado"&&c&&!c.querySelector(".prrow")?null:c;},
      texto=el=>el?el.textContent.replace(/\s+/g," ").trim():"",
      PB="press_banca_db",GE="gym_empuje",PH="press_hombro_db",FA="salud_fuerza_a",FB="salud_fuerza_b",
      FP="flexiones_pared",RBa="remo_banda",RD="remo_db",SS="sentadilla_silla",CF="cuello_flexion_supina",CR="cuello_rostro";

    test("cuentaEnReps: en reps solo cuenta lo de carga que no es sinPasarTope (D1)",app=>{limpio(app);
      const EX=app.ev("EX");let n=0;
      Object.keys(EX).forEach(id=>{const e=EX[id];n++;
        expect({id:id,cuenta:app.w.cuentaEnReps(id)}).toEqual({id:id,cuenta:e.tag==="carga"&&!e.sinPasarTope});});
      expect(n).toBeGreaterThan(50);
      [FP,RBa,"abduccion_banda",SS,"fondos_paralelas"].forEach(id=>expect(app.w.cuentaEnReps(id)).toBe(true));
      [CF,"chin_tuck","cuello_extension_manual","sentadilla_aire","no_existe"].forEach(id=>expect(app.w.cuentaEnReps(id)).toBe(false));});
    test("la sobrecarga y el radar no miden en reps lo de postura y cuello ni lo marcado sinPasarTope (D1)",app=>{
      const sube=k=>[reg(6,k,veces(2,0,10)),reg(2,k,veces(2,0,12))],
        cae=k=>[reg(40,k,[[0,12],[0,11]]),reg(30,k,veces(2,0,11)),reg(20,k,[[0,12],[0,10]]),reg(10,k,veces(2,0,10))];
      /* la flexion cervical de 10 a 12 no es progreso de fuerza; las flexiones en la pared, si */
      limpio(app,con("masa",{[CF]:sube(CR),[FP]:sube(FA)}));
      const o=app.w.overloadIndex(9);
      expect(ids(o.detalle)).toEqual([FP]);
      expect([o.prog,o.total]).toEqual([1,1]);
      /* y con la misma caida el radar marca el remo con banda y no la flexion cervical */
      limpio(app,con("masa",{[CF]:cae(CR),[RBa]:cae(FB)}));
      expect(ids(app.w.stalled())).toEqual([RBa]);
      const fila=texto(tarjeta(app,"Estancado"));
      expect(fila).toContain("Remo con banda");expect(fila).not.toContain("Flexión cervical");
      /* sinPasarTope deja fuera de la cuenta en reps tambien lo de carga */
      const EX=app.ev("EX");EX[FP].sinPasarTope=true;
      try{limpio(app,con("masa",{[FP]:sube(FA)}));
        expect(app.w.overloadIndex(9).total).toBe(0);
        expect(app.w.cuentaEnReps(FP)).toBe(false);}
      finally{delete EX[FP].sinPasarTope;}
      expect(app.w.cuentaEnReps(FP)).toBe(true);
      /* con peso se mide en e1RM, como en v36, sea lo que sea */
      limpio(app,con("masa",{[CF]:[reg(6,CR,veces(2,2,10)),reg(2,CR,veces(2,2,12))]}));
      expect(ids(app.w.overloadIndex(9).detalle)).toEqual([CF]);});

    test("el radar se salta lo sin carga en tope+2 o mas y lo marcado sinPasarTope (M3, enTechoSinCarga)",app=>{
      const L=(id,k,a)=>({[id]:a.map(([n,r])=>reg(n,k,veces(2,0,r)))});
      expect(app.w.repRange(FP)).toEqual([8,12]);
      /* flexiones en la pared: 15 y luego tres en 14. La app ya propone
         mantener 14 y hacerlo mas dificil: seguirla no es estancarse */
      limpio(app,con("masa",L(FP,FA,[[40,15],[30,14],[20,14],[10,14]])));
      expect(app.w.todayTarget(FA,FP).masDificil).toBe(true);
      expect(app.w.stalled()).toEqual([]);
      expect(app.w.enTechoSinCarga(FP,reg(10,FA,veces(2,0,14)))).toBe(true);
      /* por debajo del techo sigue marcando: 13 y luego tres en 12 */
      limpio(app,con("masa",L(FP,FA,[[40,13],[30,12],[20,12],[10,12]])));
      expect(ids(app.w.stalled())).toEqual([FP]);
      expect(app.w.enTechoSinCarga(FP,reg(10,FA,veces(2,0,13)))).toBe(false);
      /* lo que declara carga, aunque vaya a 0 kg, no es sin carga: marca */
      limpio(app,con("masa",L(SS,FA,[[40,15],[30,14],[20,14],[10,14]])));
      expect(ids(app.w.stalled())).toEqual([SS]);
      expect(app.w.enTechoSinCarga(SS,reg(10,FA,veces(2,0,14)))).toBe(false);
      /* sinPasarTope: la app se queda en el tope, sea cual sea la cifra */
      [6,10,14].forEach(r=>expect(app.w.enTechoSinCarga("cuello_extension_manual",reg(10,CR,veces(2,0,r)))).toBe(true));
      const EX=app.ev("EX");EX[FP].sinPasarTope=true;
      try{limpio(app,con("masa",L(FP,FA,[[40,13],[30,12],[20,12],[10,12]])));expect(app.w.stalled()).toEqual([]);}
      finally{delete EX[FP].sinPasarTope;}});

    test("inicioTramo corta tras dos fallos cuando la app no pudo bajar el peso (M4)",app=>{
      const casa=(goal,logs,extra)=>Object.assign({rp_prefs:Object.assign({pesosDB:[1,2,3]},goal?{goal:goal}:{}),rp_logs:logs},extra||{}),
        S=(id,k,w,a)=>({[id]:a.map(([n,r])=>reg(n,k,veces(2,w,r)))}),
        tramo=id=>app.w.inicioTramo(id,app.w.loadLogs()[id],app.w.reglaObjetivo()),
        /* una sesion buena, dos por debajo del minimo y tres que siguen la propuesta */
        seis=[[36,12],[29,6],[22,6],[15,8],[8,8],[1,8]],dos=[[5,6],[2,6]],
        why=(id,k)=>app.w.todayTarget(k,id).why;
      expect(app.w.repRange(PH)).toEqual([8,12]);
      /* 1 kg es la mas ligera de 1-2-3; con 2 kg, bajar a 1 es demasiado; sin carga, variante mas facil */
      [[PH,FA,1,"ya es lo más ligero"],[PH,FA,2,"bajar es demasiado"],[FP,FA,0,"prueba una variante algo más fácil"]].forEach(([id,k,w,dice])=>{
        limpio(app,casa("masa",S(id,k,w,dos)));expect(why(id,k)).toContain(dice);
        ["masa","salud"].forEach(g=>{limpio(app,casa(g,S(id,k,w,seis)));
          expect({id:id,w:w,g:g,tramo:tramo(id),st:app.w.stalled()}).toEqual({id:id,w:w,g:g,tramo:3,st:[]});});});
      /* si la app pudo bajar (40 → 37,5) y se siguio con 40, no hay vuelta: marca */
      limpio(app,con("masa",S(PB,GE,40,[[5,5],[2,5]])));expect(why(PB,GE)).toContain("baja a 37.5 kg");
      limpio(app,con("masa",S(PB,GE,40,[[36,8],[29,5],[22,5],[15,6],[8,6],[1,6]])));
      expect([tramo(PB),ids(app.w.stalled())]).toEqual([0,[PB]]);
      /* con molestia en una de las dos la app no propuso volver: tampoco corta */
      limpio(app,casa("masa",S(PH,FA,1,seis),{rp_pain:{[PH]:[F.fecha(22)]}}));
      expect([tramo(PH),ids(app.w.stalled())]).toEqual([0,[PH]]);
      /* ni con reserva 3+ en la ultima de las dos: la app pidio +2, no volver */
      const L=S(PH,FA,1,seis);L[PH][2].sets[0].rir=3;
      limpio(app,casa("masa",L));
      expect([tramo(PH),ids(app.w.stalled())]).toEqual([0,[PH]]);});

    test("la sobrecarga no compara a través de una pausa larga (M5)",app=>{
      const L=(a,b,dias)=>({[PB]:[reg(2+dias,GE,veces(4,a[0],a[1])),reg(2,GE,veces(4,b[0],b[1]))]}),
        ov=()=>{const o=app.w.overloadIndex(9);return [o.prog,o.total];};
      /* masa: con 21 dias entre las dos se comparan; con 22 (paron), no */
      limpio(app,con("masa",L([40,8],[37.5,6],21)));expect(ov()).toEqual([0,1]);
      limpio(app,con("masa",L([40,8],[37.5,6],22)));expect(ov()).toEqual([0,0]);
      limpio(app,con("masa",L([40,8],[40,9],22)));expect(ov()).toEqual([0,0]);
      limpio(app,con("masa",L([40,8],[40,9],21)));expect(ov()).toEqual([1,1]);
      /* salud: 14 y 15 */
      limpio(app,con("salud",L([40,8],[37.5,6],14)));expect(ov()).toEqual([0,1]);
      limpio(app,con("salud",L([40,8],[37.5,6],15)));expect(ov()).toEqual([0,0]);});
    test("en salud, mantenerse en el tope es sostener: ni progreso ni en el total; en masa, como siempre (M5)",app=>{
      const L={[RBa]:[reg(8,FB,veces(2,0,12)),reg(2,FB,veces(2,0,12))],[RD]:[reg(8,FB,veces(2,2,12)),reg(2,FB,veces(2,2,12))],
        [FP]:[reg(8,FA,veces(2,0,10)),reg(2,FA,veces(2,0,12))],[PB]:[reg(8,GE,veces(4,40,8)),reg(2,GE,veces(4,40,8))]},
        ov=()=>{const o=app.w.overloadIndex(9);return [o.prog,o.total,o.sostiene];};
      limpio(app,con("masa",L));expect(ov()).toEqual([1,4,0]);
      expect(texto(tarjeta(app,"Sobrecarga"))).not.toContain("Mantienes");
      /* las dos que se quedan en 12, su tope, salen del total; llegar al tope
         subiendo (las flexiones, de 10 a 12) es progreso */
      limpio(app,con("salud",L));expect(ov()).toEqual([1,2,2]);
      expect(ids(app.w.overloadIndex(9).detalle).sort()).toEqual([FP,PB].sort());
      const c=tarjeta(app,"Sobrecarga");
      expect(texto(c.querySelector(".ct"))).toBe("Progresaste en 1 de 2");
      /* y dentro, el cambio de cada uno: primero el que no subio */
      expect(Array.from(c.querySelectorAll("#pgSobreMas .prrow")).map(f=>[f.dataset.ex,texto(f.querySelector(".ejd"))])).toEqual([[PB,"Igual"],[FP,"↑ +2 reps"]]);
      expect(texto(c)).toContain("Mantienes 2 ejercicios en el tope del rango.");
      /* por encima del tope tambien; y si solo hay eso, lo dice en vez de pedir mas sesiones */
      limpio(app,con("salud",{[RBa]:[reg(8,FB,veces(2,0,14)),reg(2,FB,veces(2,0,13))]}));expect(ov()).toEqual([0,0,1]);
      expect(texto(tarjeta(app,"Sobrecarga").querySelector(".cs"))).toBe("Mantienes 1 ejercicio en el tope del rango: mantener también cuenta.");
      /* no es un vacio: ni boton para llenarlo ni nada mas que la explicacion */
      expect(texto(tarjeta(app,"Sobrecarga"))).toBe(app.ev("PROG_EXPLICA.sobrecarga")+"Mantienes 1 ejercicio en el tope del rango: mantener también cuenta.");
      limpio(app,con("masa",{[RBa]:[reg(8,FB,veces(2,0,14)),reg(2,FB,veces(2,0,13))]}));expect(ov()).toEqual([0,1,0]);});

    test("con salud y menos del 40 %, «Mantener también cuenta…»; remite a «Estancado» solo si tiene filas (D2)",app=>{
      /* tres que repiten sin estar en el tope: 0 de 3 */
      const L={[PB]:[reg(8,GE,veces(4,40,8)),reg(2,GE,veces(4,40,8))],[RD]:[reg(8,FB,veces(2,2,10)),reg(2,FB,veces(2,2,10))],
          [FP]:[reg(8,FA,veces(2,0,10)),reg(2,FA,veces(2,0,10))]},
        /* y una que baja del mejor tres veces (fuera de los 9 dias): fila en el radar con los dos objetivos */
        radar=Object.assign({[RBa]:[reg(40,FB,veces(2,0,11)),reg(30,FB,veces(2,0,10)),reg(20,FB,veces(2,0,10)),reg(12,FB,veces(2,0,10))]},L),
        frase=()=>texto(tarjeta(app,"Sobrecarga").querySelector(".cs"));
      limpio(app,con("salud",L));
      expect(app.w.overloadIndex(9).pct).toBe(0);expect(app.w.stalled()).toEqual([]);
      expect(frase()).toMatch(/^Mantener también cuenta/);
      expect(frase()).not.toMatch(/radar|Estancado|Por debajo/);
      limpio(app,con("salud",radar));
      expect(ids(app.w.stalled())).toEqual([RBa]);
      expect(frase()).toMatch(/^Mantener también cuenta.* Mira «Estancado», en Resumen, antes de forzar\.$/);
      /* en masa la frase es la de siempre, y tampoco remite a un radar vacio */
      limpio(app,con("masa",L));
      expect(app.w.stalled()).toEqual([]);
      expect(frase()).toBe("Por debajo de lo esperable.");
      limpio(app,con("masa",radar));
      expect(ids(app.w.stalled())).toEqual([RBa]);
      expect(frase()).toBe("Por debajo de lo esperable. Mira «Estancado», en Resumen, antes de forzar.");
      /* de 40 % para arriba, con los dos objetivos, las de siempre */
      limpio(app,con("salud",{[PB]:L[PB],[FP]:[reg(8,FA,veces(2,0,10)),reg(2,FA,veces(2,0,11))]}));
      expect(frase()).toBe("Ritmo normal. La franja marcada es lo esperable en un intermedio.");});

    test("el veredicto del índice de fuerza tiene su rama de descenso (D3)",app=>{limpio(app);
      const V=(n,p,kgw,o,varios)=>app.w.veredictoFuerza({idx:n},p==null?null:{idx:p},kgw==null?null:{kgw:kgw},o,varios),
        BM="En varios ejercicios haces algo menos que hace un mes: cuida el sueño, la comida y el descanso.",
        BS="En varios ejercicios haces algo menos que hace un mes: descansa bien y sigue, sin forzar.",
        POCO="Algo menos que hace un mes, pero aún no es una tendencia: sigue con tu plan.";
      [0,0.2,null].forEach(k=>expect(V(90,100,k,"masa")).toBe(BM));
      /* perdiendo peso en masa manda ese aviso, como antes: es la causa probable */
      expect(V(90,100,-0.2,"masa")).toBe("Estás perdiendo peso: en fase de masa eso frena la ganancia.");
      [0,0.2,-0.2,null].forEach(k=>expect(V(90,100,k,"salud")).toBe(BS));
      expect(BS).not.toMatch(/masa|comida|grasa/i);
      /* el umbral es el de subir, al reves: mas de un punto */
      expect(V(99,100,0,"masa")).toBe("Fuerza estable. Para que suba, busca una repetición más por serie.");
      expect(V(98.9,100,0,"masa")).toBe(BM);
      expect(V(99,100,0,"salud")).toBe("Fuerza estable: lo importante es la constancia.");
      expect(V(98.9,100,0,"salud")).toBe(BS);
      /* en Progreso, con un indice que baja de verdad: 45 kg hace un mes, 38 ahora. HU-113: hace falta que
         pase en varios ejercicios y en varias sesiones; antes bastaba uno, un dia */
      const baja=(id,...ns)=>({[id]:[60,50,40].map(n=>reg(n,GE,veces(4,40,8))).concat([reg(30,GE,veces(4,45,8))],ns.map(n=>reg(n,GE,veces(4,38,8))))}),
        sigue=id=>({[id]:[60,50,40,30,16,9,2].map(n=>reg(n,GE,veces(4,40,8)))}),
        ve=(L,g)=>{limpio(app,con(g||"masa",L));const now=app.w.strengthIdx(null),prev=app.w.strengthIdx(app.w.dOffset(28));app.w.renderProgress();
          return [!!prev&&now.idx<prev.idx-1,app.texto("#progBody .hverd"),/^↓/.test(app.texto("#progBody .heroP .delta"))];},
        dos=(...n)=>Object.assign(baja(PB,...n),baja("press_hombro_db",...n));
      expect(ve(dos(16,9,2))).toEqual([true,BM,true]);
      limpio(app,con("salud",dos(16,9,2)));app.w.renderProgress();expect(app.texto("#progBody .hverd")).toBe(BS);
      /* uno solo, o dos de siete, no es que baje su fuerza */
      expect(ve(baja(PB,16,9,2))).toEqual([true,POCO,true]);
      expect(ve(Object.assign(dos(16,9,2),...["jalon_pecho","remo_maquina","curl_barra","hack_squat","prensa_inclinada"].map(sigue)))[1]).not.toBe(BM);
      /* una sesion floja en los dos: ni el indice se mueve */
      const una=(id)=>({[id]:[60,50,40,30,16,9].map(n=>reg(n,GE,veces(4,45,8))).concat([reg(2,GE,veces(4,38,8))])});
      expect(ve(Object.assign(una(PB),una("press_hombro_db"))).slice(0,2)).toEqual([false,"Fuerza estable. Para que suba, busca una repetición más por serie."]);
      /* de vuelta de un paron se empieza mas suave a proposito: 24 dias sin ir */
      expect(ve(dos(6,4,2))[1]).toBe(POCO);
      ["masa","salud"].forEach(g=>expect(V(90,100,0,g,false)).toBe(POCO));});

    test("el consejo del radar: variante más fácil en las filas de reps, y «(en los de peso)» si hay de las dos (D7)",app=>{
      const n=[40,30,20,10],
        banda=[[[0,12]],[[0,11]],[[0,12]],[[0,10]]].map((x,i)=>reg(n[i],FB,x)),
        manc=[[[2,12]],[[2,11]],[[2,12]],[[2,10]]].map((x,i)=>reg(n[i],FB,x)),
        consejo=()=>texto(tarjeta(app,"Estancado").querySelector(".callout")),
        ini="Añadir una serie unas semanas · ",fin=" · o cambiarlo por otro al entrenar, con «Cambiar ejercicio» en su serie.";
      /* HU-45: sin el descanso, que no se puede cambiar en la app */
      limpio(app,{rp_logs:{[RD]:manc}});
      expect(consejo()).toBe(ini+"bajar el peso un 10 % y reconstruir"+fin);
      limpio(app,{rp_logs:{[RBa]:banda}});
      expect(app.w.stalled().map(x=>x.m)).toEqual(["reps"]);
      expect(consejo()).toBe(ini+"pasar a una variante más fácil"+fin);
      limpio(app,{rp_logs:{[RBa]:banda,[RD]:manc}});
      expect(consejo()).toBe(ini+"bajar el peso un 10 % y reconstruir (en los de peso) · pasar a una variante más fácil (en los sin peso)"+fin);});

    test("el radar no marca lo que la app manda mantener o no forzar, con registros como los que guarda la app",app=>{
      /* la propuesta no se guarda en rp_logs: con las sesiones tal cual quedan
         (peso, reps y reserva), el radar le pregunta a la app. a: [dias, reps,
         reserva]; con sin, lo mismo sin el motivo, que si es estancarse */
      const casa=(goal,logs,extra)=>Object.assign({rp_prefs:{goal:goal,material:"casa",pesosDB:[1,2,3]},rp_logs:logs},extra||{}),
        gym=(goal,logs,extra)=>Object.assign({rp_prefs:{goal:goal}},{rp_logs:logs},extra||{}),
        S=(id,k,w,a)=>({[id]:a.map(([n,r,rir])=>{const x=reg(n,k,veces(4,w,r));
          if(rir!=null)x.sets.forEach(s=>{s.rir=rir;});return x;})}),
        caso=(que,datos,k,id,marca)=>{limpio(app,datos);const t=app.w.todayTarget(k,id);
          expect({que:que,marca:!!t[marca],st:ids(app.w.stalled())}).toEqual({que:que,marca:true,st:[]});
          expect(tarjeta(app,"Estancado")).toBe(null);},
        marca=(que,datos,id)=>{limpio(app,datos);expect({que:que,st:ids(app.w.stalled())}).toEqual({que:que,st:[id]});},
        fallo=[[22,11,2],[18,9,0],[14,9,0],[7,9,0],[2,9,0]],sinRir=fallo.map(x=>x.slice(0,2)),
        igual=r=>[[22,r],[18,r],[14,r],[7,r],[2,r]];
      /* salud, al fallo: «mismo peso» en Hoy y «añadir una serie» en Progreso era un consejo peligroso */
      caso("reserva 0 con peso",casa("salud",S(PH,FA,2,fallo)),FA,PH,"mantiene");
      caso("reserva 0 sin carga",casa("salud",S(FP,FA,0,fallo)),FA,FP,"mantiene");
      marca("sin reserva, con peso",casa("salud",S(PH,FA,2,sinRir)),PH);
      marca("sin reserva, sin carga",casa("salud",S(FP,FA,0,sinRir)),FP);
      /* masa, la mancuerna mas pesada superada: no hay a donde subir */
      caso("la más pesada en casa",casa("masa",S(PH,FA,3,igual(14))),FA,PH,"masDificil");
      caso("la más pesada con lista de v36",{rp_prefs:{goal:"masa",pesosDB:[10,20,30]},rp_logs:S(PB,GE,30,igual(12))},GE,PB,"masDificil");
      marca("hay una más pesada",casa("masa",S(PH,FA,2,igual(9))),PH);
      /* molestia la ultima vez: sin forzar */
      caso("molestia",gym("masa",S(PB,GE,40,igual(8)),{rp_pain:{[PB]:[F.fecha(2)]}}),GE,PB,"dolor");
      marca("sin molestia",gym("masa",S(PB,GE,40,igual(8))),PB);
      /* de vuelta de un paron: Hoy pide menos reps y sin forzar */
      const paron=(a,mas)=>a.map(([n,r,rir])=>[n+mas,r,rir]);
      caso("parón en salud, más de 14 días",casa("salud",S(PH,FA,2,paron(fallo,14))),FA,PH,"vuelta");
      caso("parón en masa, más de 21 días",gym("masa",S(PB,GE,40,paron(igual(8),21))),GE,PB,"vuelta");
      marca("en masa, 16 días aún no es parón",gym("masa",S(PB,GE,40,paron(igual(8),14))),PB);
      /* preguntar no escribe ni cambia los registros que recibe */
      limpio(app,casa("salud",S(PH,FA,2,fallo)));const antes=app.foto(),L=app.w.loadLogs(),copia=JSON.stringify(L);
      app.w.stalled(L);expect(JSON.stringify(L)).toBe(copia);expect(app.foto()).toEqual(antes);});

    test("inicioTramo mide la bajada desde el peso real, como la propuesta (7 kg con salto 5)",app=>{
      const S=a=>({[PB]:a.map(([n,r])=>reg(n,GE,veces(2,7,r)))}),
        d=a=>con("masa",S(a),{rp_inc:{[PB]:5}});
      limpio(app,d([[5,5],[2,5]]));
      const t=app.w.todayTarget(GE,PB);expect([t.fallos,t.w]).toEqual([true,5]);
      /* la app dijo «baja a 5 kg» y se siguio con 7: no es una vuelta, y el radar marca */
      limpio(app,d([[36,8],[29,5],[22,5],[15,6],[8,6],[1,6]]));
      expect(app.w.inicioTramo(PB,app.w.loadLogs()[PB],app.w.reglaObjetivo())).toBe(0);
      expect(ids(app.w.stalled())).toEqual([PB]);});
  });

  /* ---- HU-68: Progreso empieza por lo que importa a cada objetivo ----
     El orden por objetivo, la semana en sesiones y minutos, las frases que
     explican cada termino, los records de nivel 2, los vacios con su boton y
     las cifras para leer. Las cuentas de la semana van con el reloj parado
     (enZona), porque dependen del dia; lo demas, con fechas relativas */
  escenario("Progreso · por objetivo (HU-68)",F.vacio,()=>{
    const PB="press_banca_db",FP="flexiones_pared",SS="sentadilla_silla",GE="gym_empuje",FA="salud_fuerza_a",
      limpio=(app,datos)=>{app.reiniciarMemoria();app.sembrar(datos||{});},
      serie=(w,reps)=>({w:w,reps:reps}),
      reg=(n,k,...sets)=>({date:F.fecha(n),sets:sets.map(x=>serie(x[0],x[1])),k:k,t:n}),
      texto=el=>el?el.textContent.replace(/\s+/g," ").trim():"",
      pinta=app=>texto(app.progresoEntero()),
      /* lo que se ve de una vista sin abrir nada, en su orden: titulos y filas */
      titulos=(app,v)=>Array.from(app.progreso(v).querySelectorAll(".hkick, .grouptitle, .pgn, .pgfila.vacia .cs, .minibtn"))
        .filter(x=>!x.closest("details>.pgc")&&!(x.closest(".acc")&&x.parentElement.id!=="progBody")&&(!x.classList.contains("minibtn")||/Añadir foto/.test(x.textContent)))
        .map(x=>texto(x.firstChild.nodeType===3&&x.matches(".pgn")?{textContent:x.firstChild.data}:x)).map(x=>/ hasta hoy$/.test(x)?"el mes":x),
      BLOQUE={"Índice de fuerza":"pgFuerza","Récords recientes":"pgRecords","Subidas de la semana":"pgSobrecarga","Estancado":"pgAhora","Peso corporal":"pgPeso",
        "Medidas":"pgMedidas","Series por músculo":"musBloque","Constancia":"pgConstancia","Postura y cuello":"pgPostura","Tu historial":"pgHistorial","El mes":"pgMes"},
      /* el bloque de ese nombre, en la vista que lo lleve */
      tras=(app,tit)=>app.bloqueProg(BLOQUE[tit]),
      plan=(...v)=>v,
      conObjetivo=(juego,g)=>{const D=juego();D.rp_prefs=Object.assign({},D.rp_prefs,{goal:g});return D;};

    test("en masa: Resumen abre con el índice de fuerza y la semana; Ejercicios y Cuerpo, con lo suyo",app=>{
      const ver=()=>["resumen","ejercicios","cuerpo"].map(v=>titulos(app,v));
      limpio(app,conObjetivo(F.dosAnos,"masa"));
      const t=ver();
      expect(t).toEqual([["Índice de fuerza","Esta semana","Qué hacer ahora","Series por músculo","el mes","Postura y cuello"],
        ["Subidas de la semana","Récords recientes","Tus ejercicios hechos"],["Peso corporal","Medidas","Añadir foto"]]);
      /* sin objetivo elegido (telefonos de antes de v35), el de masa */
      const D=F.dosAnos();delete D.rp_prefs;limpio(app,D);
      expect(ver()).toEqual(t);});

    test("en salud: primero la semana, luego la constancia y la postura; la fuerza, al final y sin destacar",app=>{
      limpio(app,conObjetivo(F.dosAnos,"salud"));
      /* algo que baje del mejor, para que haya estancado tambien en salud */
      const L=app.leer("rp_logs");L.remo_banda=[40,30,20,12].map((n,i)=>reg(n,"salud_fuerza_b",[0,i?10:11]));
      localStorage.setItem("rp_logs",JSON.stringify(L));
      expect(titulos(app,"resumen")).toEqual(["Tu constancia","Constancia","Postura y cuello","Qué hacer ahora","Series por músculo","el mes","Índice de fuerza"]);
      expect(app.$("#progBody .pgcols>div").firstElementChild===app.$("#progBody .heroP")).toBe(true);
      expect(!!app.$("#pgAhora .prrow")).toBe(true);
      expect(titulos(app,"ejercicios")).toEqual(["Tus ejercicios hechos","Récords recientes","Subidas de la semana"]);
      expect(titulos(app,"cuerpo")).toEqual(["Peso corporal","Medidas","Añadir foto"]);
      /* una sola superficie oscura: la de la semana. El indice sigue entero, en su fila */
      app.progreso("resumen");
      expect(app.$$("#progBody .heroP")).toHaveLength(1);
      expect(texto(app.$("#pgFuerza .pgv b"))).toMatch(/^\d+$/);expect(app.$$("#pgFuerza svg text").length).toBeGreaterThan(1);
      /* cambiar el objetivo cambia el orden en el acto */
      app.w.setGoalPref("masa");
      expect(titulos(app,"resumen")[0]).toBe("Índice de fuerza");
      expect(app.$$("#progBody .heroP")).toHaveLength(1);});

    test("PROG_ORDEN: cada objetivo reparte los mismos bloques en las mismas vistas (salud cambia la fuerza por la semana), sin repetir, y todos existen",app=>{limpio(app);
      const O=app.ev("PROG_ORDEN"),B=Object.keys(app.ev("PROG_BLOQUES")),V=app.ev("PROG_VISTAS"),
        de=(g,v)=>[].concat(...O[g][v]),todos=g=>[].concat(...V.map(v=>de(g,v)));
      expect(Array.from(V)).toEqual(["resumen","ejercicios","cuerpo"]);
      expect(Object.keys(O).sort()).toEqual(["masa","salud"]);
      ["masa","salud"].forEach(g=>{expect(Object.keys(O[g])).toEqual(Array.from(V));expect(new Set(todos(g)).size).toBe(todos(g).length);});
      V.forEach(v=>expect(de("salud",v).map(k=>k==="semana"?"fuerza":k).sort()).toEqual(de("masa",v).slice().sort()));
      expect(Array.from(new Set(todos("masa").concat(todos("salud")))).sort()).toEqual(B.slice().sort());});

    /* ---- la semana ---- */
    /* miercoles 14 de octubre de 2026, 12:30 en Madrid; la semana empezo el 12 */
    const ZONA="Europe/Madrid",MIE="2026-10-14T10:30:00Z",
      sesion=(key,dia,hora,o)=>{const d=dia.split("-");
        return Object.assign({key:key,name:key,iso:dia+"T"+hora+":00Z",day:"",date:d[2]+"/"+d[1]+"/"+d[0],time:hora,
          sets:10,vol:100,exDone:8,exTotal:10,dur:30,ids:[]},o||{});},
      salud=h=>({rp_prefs:{goal:"salud"},rp_plan:plan(FA,null,"salud_fuerza_b",null,"salud_equilibrio",null,"rest"),rp_history:h}),
      hero=app=>{const [t,...l]=[...app.$("#progBody .heroP .hsem").children].map(texto);return t+": "+l.join(" · ");};
    test("«Esta semana: 2 de 3 sesiones · 95 de 150 minutos»: cuenta de lunes a hoy, con los minutos de todas",async app=>{
      await app.enZona(ZONA,()=>{
        limpio(app,salud([sesion("salud_fuerza_b","2026-10-14","08:00",{dur:35}),sesion("postura_movilidad","2026-10-13","08:00",{dur:20}),
          sesion(FA,"2026-10-12","08:00",{dur:40}),sesion("salud_equilibrio","2026-10-11","18:00",{dur:33})]));
        app.w.renderProgress();
        expect(hero(app)).toBe("Esta semana: 2 de 3 entrenos · 95 de 150 minutos");
        const w=app.w.weekStats();expect([w.hechas,w.goal]).toEqual([2,3]);
        /* la de postura da 20 minutos y ninguna sesion: se dice. No hay boton */
        const s=()=>app.$$("#progBody .heroP .hsub").map(texto);
        expect(s()).toHaveLength(2);
        expect(s()[0]).toBe("Postura y cuello suman minutos; la meta cuenta los entrenos de fuerza.");
        expect(s()[1]).toContain("150 minutos de actividad moderada a la semana");
        /* estas aclaraciones van plegadas; las cifras, no */
        expect(app.$("#progBody .heroP details .hsub").closest("details").open).toBe(false);expect(app.$("#progBody .hsem").closest("details")).toBe(null);
        expect(app.$("#progBody .heroP button")).toBeFalsy();
        /* todo cuadra (solo fuerza, o la de postura sin duracion): ni esa aclaracion */
        limpio(app,salud([sesion(FA,"2026-10-12","08:00",{dur:40})]));app.w.renderProgress();
        expect(s()).toHaveLength(1);
        limpio(app,salud([sesion("cuello_rostro","2026-10-13","08:00",{dur:0})]));app.w.renderProgress();
        expect(s().join(" ")).not.toContain("suman");},MIE);
      app.reiniciarMemoria();});
    test("la semana, el lunes a las 00:05: la sesión del domingo por la noche es de la anterior",async app=>{
      /* las 00:05 del lunes 12 en Madrid son las 22:05 del domingo en UTC */
      await app.enZona(ZONA,()=>{
        limpio(app,salud([sesion(FA,"2026-10-11","21:30",{dur:40})]));app.w.renderProgress();
        expect(hero(app)).toBe("Esta semana: 0 de 3 entrenos · 0 de 150 minutos");
        expect(texto(app.$("#progBody .heroP button"))).toBe("Empezar la de hoy");},"2026-10-11T22:05:00Z");
      app.reiniciarMemoria();});
    test("la semana dice lo que no cuadraría: a medias suma minutos y no sesión; sin duración, al revés",async app=>{
      await app.enZona(ZONA,()=>{
        /* a mano en el calendario no hay duracion; datos viejos pueden traerla rota */
        limpio(app,salud([sesion("salud_fuerza_b","2026-10-14","08:00",{exDone:3,dur:12}),sesion(FA,"2026-10-12","08:00",{dur:0})]));
        app.w.renderProgress();
        expect(hero(app)).toBe("Esta semana: 1 de 3 entrenos · 1 a medias · 12 de 150 minutos");
        const s=()=>app.$$("#progBody .heroP .hsub").map(texto);
        const REGLA="Para la meta cuenta un entreno desde el 60 % de sus ejercicios o de sus series.";
        expect(s().slice(0,2)).toEqual([REGLA+" Los minutos suman siempre.","1 entreno no tiene la duración anotada."]);
        const rota=sesion(FA,"2026-10-12","08:00");delete rota.dur;
        limpio(app,salud([sesion("salud_fuerza_b","2026-10-14","08:00",{dur:"x"}),sesion("cuello_rostro","2026-10-13","08:00",{dur:-5}),rota]));
        app.w.renderProgress();
        expect(hero(app)).toBe("Esta semana: 2 de 3 entrenos · 0 de 150 minutos");
        expect(s()[0]).toBe("3 entrenos no tienen la duración anotada.");
        /* a medias y ademas sin duracion (2 de 12 series y «Finalizar y guardar»):
           no suma minutos, asi que no se dice que los sume */
        const corta=(dia,dur)=>sesion(FA,dia,"08:00",{exDone:2,exTotal:12,dur:dur});
        limpio(app,salud([corta("2026-10-13",0)]));app.w.renderProgress();
        expect(hero(app)).toBe("Esta semana: 0 de 3 entrenos · 1 a medias · 0 de 150 minutos");
        expect(s().slice(0,-1)).toEqual([REGLA,"1 entreno no tiene la duración anotada."]);
        /* de dos a medias, una con duracion: esos minutos si se dicen */
        limpio(app,salud([corta("2026-10-14",9),corta("2026-10-13",0)]));app.w.renderProgress();
        expect(hero(app)).toBe("Esta semana: 0 de 3 entrenos · 2 a medias · 9 de 150 minutos");
        expect(s().slice(0,-1)).toEqual([REGLA+" Los minutos suman siempre.","1 entreno no tiene la duración anotada."]);
        /* un plan de un dia: en singular */
        limpio(app,Object.assign(salud([]),{rp_plan:plan(FA,null,null,null,null,null,null)}));app.w.renderProgress();
        expect(hero(app)).toBe("Esta semana: 0 de 1 entreno · 0 de 150 minutos");},MIE);
      app.reiniciarMemoria();});

    test("dos mitades de la misma rutina el mismo día cuentan juntas, y Progreso no dice que no cuentan",async app=>{
      await app.enZona(ZONA,()=>{
        const b=app.w.routineBuckets(FA),ids=b.ent.concat(b.se).map(x=>x.id),m=Math.floor(ids.length/2);
        const mitad=(dia,hora,l)=>sesion(FA,dia,hora,{exDone:l.length,exTotal:ids.length,exBase:ids.length,exBaseDone:l.length,ids:l,dur:12});
        const s=()=>app.$$("#progBody .heroP .hsub").map(texto).join(" ");
        limpio(app,salud([mitad("2026-10-13","08:00",ids.slice(0,m)),mitad("2026-10-13","18:00",ids.slice(m))]));app.w.renderProgress();
        expect(hero(app)).toBe("Esta semana: 1 de 3 entrenos · 24 de 150 minutos");
        expect(s()).not.toMatch(/a medias|60 %/);
        /* en dias distintos no se juntan: ahi si se dice */
        limpio(app,salud([mitad("2026-10-12","08:00",ids.slice(0,m)),mitad("2026-10-13","18:00",ids.slice(0,m))]));app.w.renderProgress();
        expect(hero(app)).toBe("Esta semana: 0 de 3 entrenos · 2 a medias · 24 de 150 minutos");
        expect(s()).toContain("Para la meta cuenta un entreno desde el 60 % de sus ejercicios o de sus series. Los minutos suman siempre.");},MIE);
      app.reiniciarMemoria();});
    test("Medidas: menos con su signo, y sin cambio dice «igual»",app=>{
      limpio(app,{rp_medidas:[{date:"2026-09-14",cintura:92,cadera:100,brazo:30},{date:"2026-10-12",cintura:91.5,cadera:100,brazo:31}]});app.progreso("cuerpo");
      expect(app.$$("#pgMedidas .medrow .cs").map(texto).sort()).toEqual(["+1 cm desde el 14/09","igual que el 14/09","−0,5 cm desde el 14/09"]);
      app.reiniciarMemoria();});
    test("Constancia no cuenta como entreno una sesión a medias, igual que Inicio, y dice por qué sale en el mapa",async app=>{
      await app.enZona(ZONA,()=>{
        const corta=dia=>sesion(FA,dia,"08:00",{exDone:2,exTotal:12,dur:9}),ct=()=>texto(app.$("#progBody .heat").closest(".pgfila"));
        limpio(app,salud([corta("2026-10-13"),sesion(FA,"2026-10-12","08:00",{dur:30})]));app.w.renderProgress();
        expect(app.w.adherence().done).toBe(1);
        expect(ct()).toContain("Y 1 que quedó a medias: está en el mapa y en tu progreso. Para la semana cuenta un entreno desde el 60 % de sus ejercicios o de sus series.");
        limpio(app,salud([sesion(FA,"2026-10-12","08:00",{dur:30})]));app.w.renderProgress();
        expect(app.w.adherence().done).toBe(1);expect(ct()).not.toContain("a medias");
        const b=app.w.routineBuckets(FA),ids=b.ent.concat(b.se).map(x=>x.id),m=Math.floor(ids.length/2);
        const mitad=(hora,l)=>sesion(FA,"2026-10-13",hora,{exDone:l.length,exTotal:ids.length,exBase:ids.length,exBaseDone:l.length,ids:l,dur:12});
        limpio(app,salud([mitad("08:00",ids.slice(0,m)),mitad("18:00",ids.slice(m))]));app.w.renderProgress();
        expect(app.w.adherence().done).toBe(1);expect(ct()).not.toContain("a medias");
        /* dos enteras el mismo dia son dos, como en Inicio; y la de hace mas de 28 dias no se nombra */
        limpio(app,salud([sesion(FA,"2026-10-13","08:00"),sesion(FA,"2026-10-13","18:00"),corta("2026-09-01")]));app.w.renderProgress();
        expect([app.w.adherence().done,app.w.weekStats().hechas]).toEqual([2,2]);
        /* HU-103: solo la cuenta el historial, que es de siempre */
        const [c28,siempre]=ct().split("Tu historial");expect(c28).not.toMatch(/a medias|60 %/);expect(siempre).toContain("3 entrenos de fuerza · 1 quedó a medias");},MIE);
      app.reiniciarMemoria();});
    test("hecho el entreno de hoy, Progreso no invita a otro el mismo día; con uno a medias sí deja seguirlo (HU-131)",async app=>{
      const hoy=app.w.today(),b=()=>["resumen","ejercicios","cuerpo"].map(v=>{app.progreso(v);return app.$$("#progBody button").filter(x=>/openRoutine/.test(x.getAttribute("onclick"))).length;}),
        P=(plan,h)=>({rp_prefs:{goal:"masa",material:"gimnasio"},rp_plan:plan,rp_history:h?[sesion("gym_empuje",hoy,"08:00")]:[]});
      for(const plan of [Array(7).fill(null),Array(7).fill("gym_empuje")]){
        limpio(app,P(plan));app.w.irA("progress");expect(b()[0]).toBe(1);
        limpio(app,P(plan,true));app.w.irA("progress");expect(b()).toEqual([0,0,0]);}
      app.reiniciarMemoria();});
    test("con «Otra rutina hoy» elegida, «Empezar la de hoy» de Progreso abre esa y no la del plan",async app=>{
      const hoy=app.w.today();
      limpio(app,{rp_prefs:{goal:"masa",material:"gimnasio"},rp_plan:Array(7).fill("gym_empuje"),rp_hoy:{date:hoy,key:"gym_pierna"}});
      expect(app.w.rutinaParaLlenar()).toEqual({k:"gym_pierna",txt:"Empezar la de hoy"});
      limpio(app,{rp_prefs:{goal:"masa",material:"gimnasio"},rp_plan:Array(7).fill("gym_empuje")});
      expect(app.w.rutinaParaLlenar().k).toBe("gym_empuje");
      app.reiniciarMemoria();});
    test("«Tu historial» no dice menos sesiones en total que de fuerza cuando hubo dos en un día",async app=>{
      await app.enZona(ZONA,()=>{
        const D=salud([sesion(FA,"2026-10-13","08:00"),sesion("salud_fuerza_b","2026-10-13","18:00")]);
        D.rp_streak={count:1,best:1,last:"2026-10-13",total:1};limpio(app,D);
        expect(app.w.progHistorial({sem:app.w.weekStats(),logs:{},rows:app.w.histRows()})).toContain("2 entrenos de fuerza");},MIE);
      app.reiniciarMemoria();});

    /* ---- palabras normales ---- */
    test("Índice de fuerza, Sobrecarga y Estancado llevan una frase de 12 palabras o menos, con datos y sin ellos",app=>{
      const E=app.ev("PROG_EXPLICA");
      Object.keys(E).forEach(k=>expect({k:k,n:E[k].split(/\s+/).length<=12}).toEqual({k:k,n:true}));
      expect(Object.keys(E).sort()).toEqual(["estancado","fuerza","sobrecarga"]);
      [["masa",F.dosAnos],["salud",F.dosAnos],["masa",F.vacio],["salud",F.vacio]].forEach(([g,juego])=>{
        limpio(app,conObjetivo(juego,g));app.w.renderProgress();
        expect(texto(tras(app,"Índice de fuerza"))).toContain(E.fuerza);
        const hay=app.$("#pgAhora .prrow");if(hay)expect(texto(app.$("#pgAhora"))).toContain(E.estancado);
        if(g==="masa"&&juego===F.dosAnos)expect(!!hay).toBe(true);
        expect(texto(tras(app,"Subidas de la semana"))).toContain(E.sobrecarga);});});
    test("ningún texto de Progreso dice «radar», y el veredicto no remite a datos que no se ven",app=>{
      ["masa","salud"].forEach(g=>[F.dosAnos,F.dueno,F.madre,F.vacio].forEach(j=>{
        limpio(app,conObjetivo(j,g));expect(pinta(app)).not.toMatch(/radar/i);}));
      const V=(n,p,k,g)=>app.w.veredictoFuerza({idx:n},p==null?null:{idx:p},k==null?null:{kgw:k},g);
      ["masa","salud"].forEach(g=>[90,100,110].forEach(n=>[null,100].forEach(p=>[null,-0.2,0,0.2].forEach(k=>
        expect(V(n,p,k,g)).not.toMatch(/abajo|arriba|mira|músculo|récord/i)))));});

    /* ---- records de verdad ---- */
    const nivel=(app,id,...recs)=>{limpio(app,{rp_logs:{[id]:recs}});return app.w.prFeed(30).map(p=>[p.txt,p.lvl]);};
    test("nivel de cada récord con peso: 2 solo si es un nuevo máximo de 1RM estimado contra todas las series de antes",app=>{
      expect(app.w.repRange(PB)).toEqual([6,10]);
      const antes=reg(9,GE,[40,8]);
      expect(nivel(app,PB,antes,reg(2,GE,[40,9]))).toEqual([["+1 rep a 40 kg",2]]);
      expect(nivel(app,PB,antes,reg(2,GE,[42.5,8]))).toEqual([["42,5 kg c/u × 8",2]]);
      /* mas reps con menos peso: 36 × 10 estima 48, y 40 × 8, 50,7 */
      expect(nivel(app,PB,antes,reg(2,GE,[36,10]))).toEqual([["36 kg c/u × 10",1]]);
      /* por debajo del minimo del rango no cuenta, aunque estime mas */
      expect(nivel(app,PB,antes,reg(2,GE,[50,5]))).toEqual([["50 kg c/u × 5",1]]);
      /* pero si es una serie de antes, si es la marca que batir: 40 × 5 estima
         46,7, y 36 × 7, 44,4 */
      expect(nivel(app,PB,reg(9,GE,[40,5]),reg(2,GE,[36,7]))).toEqual([["36 kg c/u × 7",1]]);
      /* el margen: medio por ciento no es un maximo nuevo */
      expect(nivel(app,PB,reg(9,GE,[100,8]),reg(2,GE,[100.4,8]))).toEqual([["100,4 kg c/u × 8",1]]);
      /* contra las de la misma sesion tambien (sale primero la ultima), y la
         primera sesion solo marca el punto de partida */
      expect(nivel(app,PB,antes,reg(2,GE,[45,8],[42.5,9]))).toEqual([["42,5 kg c/u × 9",1],["45 kg c/u × 8",2]]);
      expect(nivel(app,PB,reg(2,GE,[40,8],[45,8]))).toEqual([]);});
    test("nivel de cada récord sin peso: 2 si las reps llegan al mínimo del rango",app=>{
      expect(app.w.repRange(FP)).toEqual([8,12]);
      expect(nivel(app,FP,reg(9,FA,[0,10]),reg(2,FA,[0,12]))).toEqual([["12 reps",2]]);
      expect(nivel(app,FP,reg(9,FA,[0,6]),reg(2,FA,[0,8]))).toEqual([["8 reps",2]]);
      expect(nivel(app,FP,reg(9,FA,[0,5]),reg(2,FA,[0,7]))).toEqual([["7 reps",1]]);
      /* lo que declara carga y va a 0 kg, igual, y sin «a 0 kg» */
      expect(nivel(app,SS,reg(9,FA,[0,10]),reg(2,FA,[0,12]))).toEqual([["12 reps",2]]);
      expect(nivel(app,SS,reg(9,FA,[0,5]),reg(2,FA,[0,7]))).toEqual([["7 reps",1]]);
      /* el primer kilo es un maximo nuevo */
      expect(nivel(app,SS,reg(9,FA,[0,12]),reg(2,FA,[1,10]))).toEqual([["1 kg × 10",2]]);});
    test("bajar a 0 kg con más reps no es un récord de verdad: ni en la lista ni en el mes",async app=>{
      const antes=[reg(9,FA,[3,10]),reg(6,FA,[3,10])];
      expect(nivel(app,SS,...antes,reg(2,FA,[0,12]))).toEqual([["12 reps",1]]);
      expect(app.w.prReales(30)).toEqual([]);
      /* lo mismo que dice prLevel al anotarla */
      limpio(app,{rp_logs:{[SS]:antes}});expect(app.w.prLevel(SS,0,12)).toBe(1);
      /* tambien si el peso vino antes en la misma sesion, y aunque despues suba mas */
      expect(nivel(app,SS,reg(9,FA,[0,10]),reg(2,FA,[3,10],[0,12],[0,15])).map(x=>x[1]).sort()).toEqual([1,1,2]);
      await app.enZona(ZONA,()=>{
        const r=(d,w,reps)=>({date:d,sets:[serie(w,reps)],k:FA,t:Date.parse(d+"T08:00:00Z")});
        limpio(app,Object.assign(salud([sesion(FA,"2026-10-13","08:00")]),
          {rp_logs:{[SS]:[r("2026-10-06",3,10),r("2026-10-08",3,10),r("2026-10-13",0,12)]}}));
        const celda=[...tras(app,"El mes").querySelectorAll(".mscell")].find(x=>/récord/.test(x.textContent));
        expect(texto(celda.querySelector("b"))).toBe("0");
        expect(texto(tras(app,"Récords recientes"))).toContain("Cuando superes tu mejor marca aparecerá aquí.");},MIE);
      app.reiniciarMemoria();});
    test("el nivel de prFeed es el de prLevel serie a serie, con peso",app=>{
      const L=[[40,8],[40,9],[36,10],[42.5,6],[50,8],[45,10],[50.2,8],[60,4],[51,8]],prev=[reg(9,GE,[38,8])],vistos=[];
      let n=0;
      L.forEach(([w,reps],i)=>{limpio(app,{rp_logs:{[PB]:prev.concat(i?[reg(0,GE,...L.slice(0,i))]:[])}});
        if(!app.w.isPR(PB,w,reps))return;
        const lvl=app.w.prLevel(PB,w,reps);
        limpio(app,{rp_logs:{[PB]:prev.concat([reg(0,GE,...L.slice(0,i+1))])}});
        /* una entrada nueva por cada serie que es record, y sale la primera */
        const f=app.w.prFeed(1);n++;expect(f).toHaveLength(n);vistos.push(lvl);
        expect({w:w,reps:reps,lvl:f[0].lvl}).toEqual({w:w,reps:reps,lvl:lvl});});
      /* las hay de los dos niveles. El 60 × 4 no llega al minimo del rango, pero
         estima mas que el 51 × 8 que viene despues: tampoco es un maximo */
      expect(vistos).toEqual([2,2,1,1,2,1,1,1,1]);});
    test("la lista y el resumen del mes cuentan solo los de nivel 2: con el perfil del gimnasio la cifra baja",async app=>{
      await app.enZona(ZONA,()=>{
        const D=Pruebas.conReloj(ZONA,MIE,F.dueno);
        /* y lo que un entrenamiento de verdad trae y el juego no: series de
           aproximacion ligeras con mas reps que nunca, que no son una marca */
        ["2026-10-07","2026-10-14"].forEach((d,i)=>{D.rp_logs.jalon_pecho=D.rp_logs.jalon_pecho.filter(r=>r.date!==d)
          .concat([{date:d,sets:[{w:20,reps:20+i},{w:25,reps:18+i},{w:30,reps:16+i}],k:"gym_tiron",t:Date.parse(d+"T17:00:00Z")}]);});
        limpio(app,D);
        const todos=app.w.prFeed(70),reales=app.w.prReales(70),deMes=l=>l.filter(p=>p.date.slice(0,7)==="2026-10"),mes=l=>deMes(l).length;
        expect(reales).toEqual(todos.filter(p=>p.lvl===2));
        expect(mes(reales)).toBeLessThan(mes(todos)-5);
        expect(mes(reales)).toBeGreaterThan(5);
        const celda=[...tras(app,"El mes").querySelectorAll(".mscell")].find(x=>/récord/.test(x.textContent));
        /* y uno por ejercicio (HU-103) */
        expect(texto(celda.querySelector("b"))).toBe(String(unoPorEj(deMes(reales)).length));
        const lista=tras(app,"Récords recientes");
        const R30=app.w.prReales(30),N=unoPorEj(R30).length;expect(N).toBeLessThan(R30.length);
        expect(texto(lista.querySelector(".ct"))).toMatch(new RegExp("^"+N+" de \\d+ ejercicios con récord en 30 días$"));
        /* las ligeras son las mas nuevas y no salen en la lista */
        expect([todos[0].id,todos[0].date,todos[0].lvl]).toEqual(["jalon_pecho","2026-10-14",1]);
        const jalon=[...lista.querySelectorAll(".prrow")].filter(x=>x.dataset.ex==="jalon_pecho").map(texto);
        expect(texto(lista)).not.toMatch(/\bhoy\b/);expect(jalon.filter(x=>/ (20|25|30) kg|hace 7 días/.test(x))).toEqual([]);
        /* tres a la vista; el resto, todos, tras «Ver los N» (HU-81) */
        const mas=lista.querySelector("#pgRecMas"),filas=Array.from(lista.querySelectorAll(".prrow"));
        expect(filas.filter(f=>!mas.contains(f))).toHaveLength(3);expect(filas).toHaveLength(N);
        expect([mas.open,texto(mas.querySelector("summary"))]).toEqual([false,"Ver los "+N]);},MIE);
      app.reiniciarMemoria();});

    /* ---- vacios ---- */
    const botones=app=>app.$$("#progBody button").filter(b=>/openRoutine|ponerSemana/.test(b.getAttribute("onclick")));
    test("sin datos, cada vacío va en su tarjeta con una frase y un botón; «Tu historial» y «Postura y cuello» no salen",app=>{
      [["masa","gimnasio"],["salud","casa"]].forEach(([g,m])=>{limpio(app,{rp_prefs:{goal:g,material:m}});
        const todo=app.progresoEntero(),t=texto(todo);
        expect(todo.querySelector(".empty")).toBe(null);
        ["Tu historial","Postura y cuello","hasta hoy","Tus ejercicios hechos","Qué hacer ahora"].forEach(x=>expect(t).not.toContain(x));
        ["Récords recientes","Subidas de la semana","Series por músculo","Constancia","Índice de fuerza"].forEach(x=>{
          const c=tras(app,x),b=c.querySelectorAll("button");
          expect({x:x,tarjeta:!!c.closest(".chartcard, .heroP")||!!c.querySelector(".chartcard")}).toEqual({x:x,tarjeta:true});
          /* HU-103: «Empezar la de hoy» sale una vez por vista, en el primer vacio; los demas dicen que falta y ya */
          const lleva=x==="Constancia"?"Poner tu semana":(g==="salud"?["Récords recientes"]:["Índice de fuerza","Subidas de la semana"]).indexOf(x)>=0?"Empezar la de hoy":"";
          expect({x:x,b:[...b].map(texto)}).toEqual({x:x,b:lleva?[lleva]:[]});
          expect(texto(c).length).toBeGreaterThan(40);});
        /* y en salud, la semana, que es lo primero */
        if(g==="salud"){const h=app.progreso("resumen").querySelector("#pgSemana").querySelectorAll("button");expect(h).toHaveLength(1);expect(texto(h[0])).toBe("Empezar la de hoy");}
        /* ni un porcentaje ni una cifra en rojo sin haber empezado */
        expect(t).not.toMatch(/\d %|\d%/);
        /* el peso y las medidas se llenan ahi mismo */
        expect(tras(app,"Peso corporal").querySelector("#bwin + button")).toBeTruthy();
        expect(tras(app,"Medidas").querySelector("button")).toBeTruthy();});});
    test("con un solo día de postura o una sola serie, sus bloques ya salen",app=>{
      const d=F.momento(1,12,0);
      limpio(app,{rp_history:[F_entrada(d)]});
      expect(texto(tras(app,"Postura y cuello").querySelector(".pgv"))).toBe("1 de 28 días");
      expect(texto(tras(app,"Tu historial"))).toContain("0 semanas cumplidas");
      limpio(app,{rp_logs:{[PB]:[reg(0,GE,[30,8])]}});
      expect(tras(app,"Postura y cuello")).toBe(null);
      expect(texto(tras(app,"Tu historial"))).toContain("1 serie registrada");});
    function F_entrada(d){const p=n=>String(n).padStart(2,"0");
      return {key:"postura_movilidad",name:"Postura — Movilidad",iso:d.toISOString(),day:"",
        date:p(d.getDate())+"/"+p(d.getMonth()+1)+"/"+d.getFullYear(),time:"12:00",sets:0,vol:0,exDone:9,exTotal:9,dur:20,ids:[]};}
    test("el botón de los vacíos abre la rutina de fuerza que toca: la de hoy, la que está a medias o, si hoy no toca, la siguiente",async app=>{
      const M=MIE,abre=(datos,k,txt)=>{limpio(app,datos);app.w.renderProgress();
          const b=botones(app).find(x=>/openRoutine/.test(x.getAttribute("onclick")));
          expect(texto(b)).toBe(txt);b.click();
          expect(app.activa()).toBe("routine");expect(app.ev("curRoutine")).toBe(k);},
        /* miercoles: el tercero del plan */
        P=v=>plan(GE,null,v,null,"gym_pierna",null,null);
      await app.enZona(ZONA,()=>{
        abre({rp_plan:P("gym_tiron")},"gym_tiron","Empezar la de hoy");
        /* hoy postura o descanso: la siguiente de fuerza del plan, por su nombre */
        abre({rp_plan:P("postura_movilidad")},"gym_pierna","Empezar Pierna");
        abre({rp_plan:P("rest")},"gym_pierna","Empezar Pierna");
        /* la de hoy ya hecha: ninguna, otra el mismo dia no se propone (HU-131) */
        limpio(app,{rp_plan:P("gym_tiron"),rp_history:[sesion("gym_tiron","2026-10-14","08:00")]});app.w.renderProgress();
        expect(botones(app).filter(x=>/openRoutine/.test(x.getAttribute("onclick"))).length).toBe(0);
        /* a medias */
        const t=Date.parse(M)-6e5;
        abre({rp_plan:P("gym_tiron"),rp_session:{v:1,key:"gym_pierna",date:"2026-10-14",startedAt:t,lastAt:t,stepi:0,src:"guided",log:{}}},
          "gym_pierna","Continuar la de hoy");
        /* sin plan: la que propone Inicio con el material; sin material, por objetivo */
        abre({rp_prefs:{goal:"masa",material:"casa"}},FA,"Empezar la de hoy");
        abre({rp_prefs:{goal:"masa"}},GE,"Empezar Empuje");
        abre({rp_prefs:{goal:"salud"}},FA,"Empezar Fuerza A");
        /* un plan solo de postura no lleva a postura: ahi no se llena la fuerza */
        abre({rp_plan:plan("postura_movilidad","postura_movilidad","postura_movilidad",null,null,null,null)},GE,"Empezar Empuje");},M);
      app.reiniciarMemoria();app.w.show("progress");});
    test("«Poner tu semana» lleva a la semana de Inicio y pregunta los días; al cerrar, hoy enfocado; con plan ya no sale",async app=>{
      limpio(app,{rp_prefs:{goal:"masa",material:"gimnasio"}});tab(app,"progress");
      const b=botones(app).find(x=>/ponerSemana/.test(x.getAttribute("onclick")));
      expect(texto(b)).toBe("Poner tu semana");b.click();
      expect(app.activa()).toBe("home");
      expect([app.$("#planov").classList.contains("show"),app.texto("#planTitle")]).toEqual([true,"¿Qué días entrenas?"]);await app.espera(30);app.w.closePlan();
      const dia=app.$("#weekCard .day.on");await app.hasta(()=>app.doc.activeElement===dia,1000,"el foco en hoy");
      const r=dia.getBoundingClientRect();expect(r.top>=0&&r.bottom<=app.w.innerHeight).toBe(true);
      /* con historial y sin plan tambien esta; con plan no */
      const D=F.dueno();delete D.rp_plan;limpio(app,D);app.w.renderProgress();
      expect(botones(app).map(texto)).toEqual(["Poner tu semana"]);
      expect(tras(app,"Constancia").querySelector(".heat")).toBeTruthy();
      limpio(app,F.dueno());app.w.renderProgress();expect(botones(app)).toEqual([]);});
    test("pintar los vacíos no escribe nada más que la meta de la semana, como siempre",app=>{
      limpio(app,{rp_prefs:{goal:"salud"}});app.w.weekStats();const antes=app.foto();
      app.w.renderProgress();expect(app.foto()).toEqual(antes);});

    /* ---- cifras para leer y pesaje ---- */
    test("coma decimal en todo lo que se lee de Progreso, también en las curvas; los campos siguen con punto",app=>{
      expect([22.5,100,1.25,0,-0.6].map(app.w.fmtC)).toEqual(["22,5","100","1,25","0","-0,6"]);
      expect(app.w.fmtW(22.5)).toBe("22.5");
      [F.dueno,F.madre,F.dosAnos].forEach(j=>["masa","salud"].forEach(g=>{limpio(app,conObjetivo(j,g));
        const t=pinta(app);expect(t).not.toMatch(/\d\.\d/);expect(t).toMatch(/\d,\d/);}));
      const curvas=Array.from(app.progresoEntero().querySelectorAll("svg text")).map(x=>x.textContent);
      expect(curvas.length).toBeGreaterThan(3);expect(curvas.some(x=>/\d,\d/.test(x))).toBe(true);
      /* la curva de la ficha del ejercicio no es de esta historia: como estaba */
      expect(app.w.chart([22.5,25],"kg")).toContain(">22.5 kg<");});
    test("dos récords del mismo ejercicio el mismo día: cuenta el último, que es la marca de ahora",app=>{
      const p=(id,n,date)=>({id,n,date:date||"2026-12-01"});
      expect(app.ev("porEjercicio")([p("a",1),p("a",3),p("a",2),p("b",4)]).map(x=>[x.id,x.n])).toEqual([["a",3],["b",4]]);});
    test("plurales en singular: 1 récord, 1 punto, 1 pesaje, 1 ejercicio, 1 serie/semana, hace 1 día",app=>{
      /* tres sesiones a 40 × 8 y una mejor ayer */
      limpio(app,{rp_prefs:{goal:"masa"},rp_bw:[{date:F.fecha(1),kg:72.5}],
        rp_logs:{[PB]:[reg(20,GE,[40,8]),reg(15,GE,[40,8]),reg(10,GE,[40,8]),reg(1,GE,[40,9])]}});
      const t=pinta(app);
      expect(texto(tras(app,"Récords recientes"))).toBe("1 de 1 ejercicio con récord en 30 díasPress de pecho con mancuernas+1 rep a 40 kghace 1 día");
      expect(app.$("#pgRecMas")).toBe(null);
      expect(t).toContain("Media de 1 ejercicio con peso.");
      expect(t).toContain("1 pesaje registrado · último 72,5 kg");
      /* una serie en cada una de las cuatro sesiones, todas en las cuatro
         semanas que cuenta la media (la mas vieja, hace 20 dias) */
      expect(t).toContain("Tu punto débil: Pecho 1 de 14 series/semana.");
      expect(t).not.toMatch(/(^|[^\d,])1 (récords|días|pesajes|ejercicios|series|semanas|puntos|reps|entrenos)(?! de)/);
      /* un punto de subida: 100 → 101 */
      const w=app.w,orig=w.strengthIdx;let n=0;
      w.strengthIdx=function(cut){n++;return {idx:cut?100:101,n:2};};
      try{expect(pinta(app)).toContain("↑ +1 punto en 4 semanas");}finally{w.strengthIdx=orig;}
      expect(n).toBeGreaterThan(1);});
    test("el pesaje se acepta entre 30 y 250 kg; fuera, no guarda, lo dice sin culpar y deja el campo para corregir",app=>{
      const pesa=v=>{app.progreso("cuerpo");app.reiniciarMemoria();app.progreso("cuerpo");app.$("#toast").innerHTML="";app.$("#bwin").value=v;
          app.$("#pgPeso .bwrow button").click();
          return {bw:(app.leer("rp_bw")||[]).map(x=>x.kg),aviso:texto(app.$("#toast"))};},
        MSG="Escribe tu peso en kilos, entre 30 y 250.";
      limpio(app);tab(app,"progress");
      ["29.9","250.1","800","7.2","0","-60",""].forEach(v=>{const r=pesa(v);
        expect({v:v,bw:r.bw,aviso:r.aviso}).toEqual({v:v,bw:[],aviso:MSG});
        expect(app.$("#bwin").value).toBe(v);expect(app.doc.activeElement===app.$("#bwin")).toBe(true);});
      expect(app.leer("rp_bw")).toBe(null);
      expect(MSG).not.toMatch(/error|mal|inv[aá]lid|incorrect|no puede/i);
      /* guardado se dice, y se puede deshacer (HU-81) */
      expect(pesa("30")).toEqual({bw:[30],aviso:"Peso de hoy: 30 kgDeshacer"});
      expect(pesa("250")).toEqual({bw:[250],aviso:"Peso de hoy: 250 kgDeshacer"});
      /* el de hoy se corrige, con una decima como el primero */
      expect(pesa("64.26")).toEqual({bw:[64.3],aviso:"Peso de hoy: 64,3 kgDeshacer"});
      expect(texto(tras(app,"Peso corporal"))).toContain("1 pesaje registrado · último 64,3 kg");
      /* uno de antes fuera de los limites se sigue leyendo y se puede quitar */
      limpio(app,{rp_bw:[{date:F.fecha(3),kg:380}]});
      expect(texto(tras(app,"Peso corporal"))).toContain("último 380 kg");expect(app.$$("#progBody .bwlist .ddfix")).toHaveLength(1);});
  });

  /* ==== HU-81: las tres vistas ==== */
  escenario("Progreso · tres vistas (HU-81)",F.dueno,()=>{
    const texto=el=>el?el.textContent.replace(/\s+/g," ").trim():"",
      oye=app=>app.ev("sordoT=-Infinity"),
      abre=(app,D)=>{app.reiniciarMemoria();app.sembrar(D||F.dueno);tab(app,"home");tab(app,"progress");},
      pest=(app,v)=>app.$("#pv-"+v),elegida=app=>app.$$("#progVistas [role=tab]").filter(b=>b.getAttribute("aria-selected")==="true").map(b=>b.id.slice(3)).join(),
      tecla=(app,k)=>app.doc.activeElement.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:k,bubbles:true,cancelable:true})),
      seVe=(app,el)=>!!el&&el.getClientRects().length>0,
      /* lo que solo tiene cada una */
      SUYO={resumen:"#pgFuerza",ejercicios:"#ejHechos",cuerpo:"#pgPeso"},
      cual=app=>VISTAS.filter(v=>app.$("#progBody "+SUYO[v])).join();

    test("se abre en Resumen; la que se elige se pinta sola, se recuerda al volver a abrir la app y no toca otra preferencia",async app=>{
      abre(app);expect([elegida(app),cual(app)]).toEqual(["resumen","resumen"]);
      const antes=app.leer("rp_prefs");
      for(const v of ["cuerpo","ejercicios"]){pest(app,v).click();
        expect([elegida(app),cual(app),app.$("#progBody").getAttribute("aria-labelledby")]).toEqual([v,v,"pv-"+v]);
        expect(app.leer("rp_prefs")).toEqual(Object.assign({},antes,{progVista:v}));}
      await app.recargar();tab(app,"progress");expect([elegida(app),cual(app)]).toEqual(["ejercicios","ejercicios"]);
      /* una que no existe, de una copia retocada, es Resumen */
      ["otra",{a:1},7].forEach(x=>{abre(app,Object.assign(F.dueno(),{rp_prefs:{goal:"masa",progVista:x}}));expect(cual(app)).toBe("resumen");});});

    test("mirar no escribe: tocar la vista en la que ya se está tampoco guarda ni repinta",app=>{
      abre(app);const f=app.foto(),el=app.$("#progBody").firstElementChild;pest(app,"resumen").click();
      expect(app.foto()).toEqual(f);expect(app.$("#progBody").firstElementChild===el).toBe(true);});

    test("con el teléfono lleno se cambia de vista igual, aunque no se pueda recordar",app=>{
      abre(app);const S=app.w.Storage.prototype,o=S.setItem;
      S.setItem=()=>{throw new app.w.DOMException("sin espacio","QuotaExceededError");};
      try{pest(app,"cuerpo").click();}finally{S.setItem=o;}
      expect([elegida(app),cual(app)]).toEqual(["cuerpo","cuerpo"]);app.reiniciarMemoria();});

    test("con el teclado: una sola parada de tabulador, flechas, Inicio y Fin, y el foco va con la elegida",app=>{
      abre(app);pest(app,"resumen").focus();
      const estado=()=>[elegida(app),app.doc.activeElement.id,app.$$("#progVistas [role=tab]").filter(b=>b.tabIndex===0).map(b=>b.id).join()],
        es=v=>[v,"pv-"+v,"pv-"+v];
      [["ArrowRight","ejercicios"],["ArrowRight","cuerpo"],["ArrowRight","resumen"],["ArrowLeft","cuerpo"],["Home","resumen"],["End","cuerpo"]]
        .forEach(([k,v])=>{tecla(app,k);expect([k,estado()]).toEqual([k,es(v)]);});
      /* otra tecla no hace nada */
      tecla(app,"a");expect(estado()).toEqual(es("cuerpo"));
      expect(app.$("#progVistas").getAttribute("role")).toBe("tablist");
      app.$$("#progVistas [role=tab]").forEach(b=>{expect(b.getAttribute("aria-controls")).toBe("progBody");expect(b.getBoundingClientRect().height).toBeGreaterThan(43.9);});
      app.reiniciarMemoria();});

    test("un botón que lleva a una sección abre su vista y su plegado, la deja a la vista con el foco y no cambia la vista recordada",app=>{
      const casos=[["pgPeso","cuerpo"],["bwin","cuerpo"],["pgMedidas","cuerpo"],["medForm","cuerpo"],["pgFotos","cuerpo"],["pgRecords","ejercicios"],["pgSobrecarga","ejercicios"],
        ["ejHechos","ejercicios"],["ejq","ejercicios"],["pgConstancia","resumen"],["pgAhora","resumen"],["musBloque","resumen"],["debil","resumen"],["musTodos","resumen"],["pgMes","resumen"]];
      for(const de of ["resumen","cuerpo"])for(const [id,v] of casos){
        abre(app,()=>{const D=F.dueno();D.rp_prefs.progVista=de;return D;});tab(app,"home");const f=app.leer("rp_prefs");
        app.w.irA("progress",id);
        const el=app.$("#"+id),a=app.doc.activeElement;expect([de,id,app.activa(),cual(app)]).toEqual([de,id,"progress",v]);
        expect([id,seVe(app,el),a===el||el.contains(a)]).toEqual([id,true,true]);
        for(let d=el.closest("details");d;d=d.parentElement.closest("details"))expect([id,d.open]).toEqual([id,true]);
        const r=a.getBoundingClientRect();expect([id,r.top>=0&&r.top<app.w.innerHeight]).toEqual([id,true]);
        expect(app.leer("rp_prefs")).toEqual(f);}
      /* y estando ya en Progreso, en otra vista */
      abre(app);app.w.irA("progress","bwin");expect([cual(app),app.doc.activeElement.id]).toEqual(["cuerpo","bwin"]);app.reiniciarMemoria();});

    test("a 390 x 844, ninguna vista pasa de dos pantallas, ni con el gimnasio ni con casa",async app=>{
      const fr=app.frame,an=fr.style.width,al=fr.style.height,altos={};
      try{fr.style.width="390px";fr.style.height="844px";
        for(const [n,D] of [["dueno",F.dueno],["madre",F.madre]]){abre(app,D);await app.espera(40);
          VISTAS.forEach(v=>{app.progreso(v);altos[n+" "+v]=Math.round(app.doc.documentElement.scrollHeight);});}
      }finally{fr.style.width=an;fr.style.height=al;app.reiniciarMemoria();}
      expect(Object.keys(altos).filter(k=>altos[k]>1688).map(k=>k+": "+altos[k])).toEqual([]);});

    test("una columna que no tiene nada que decir no deja su hueco: cada vista empieza a la misma altura, con datos y sin ellos",app=>{
      const alto=v=>{const e=[...app.progreso(v).querySelectorAll(".pgcols>div>*")].find(x=>x.getClientRects().length);return Math.round(e.getBoundingClientRect().top-app.$("#progBody").getBoundingClientRect().top);};
      ["masa","salud"].forEach(g=>[{},F.dueno()].forEach(D=>{abre(app,Object.assign({},D,{rp_prefs:{goal:g}}));
        const a=VISTAS.map(alto);expect(a).toEqual([a[0],a[0],a[0]]);}));});

    test("un plegado abierto sigue abierto al repintar y al volver de otra vista; al abrir la app, cerrados",async app=>{
      abre(app);const m=()=>app.$("#pgMes");expect(m().open).toBe(false);m().open=true;
      app.w.renderProgress();expect(m().open).toBe(true);
      pest(app,"cuerpo").click();pest(app,"resumen").click();expect(m().open).toBe(true);
      await app.recargar();tab(app,"progress");expect(m().open).toBe(false);});

    /* ---- que hacer ahora ---- */
    const PB="press_banca_db",JP="jalon_pecho",PI="prensa_inclinada",
      /* en menos de dos semanas enteras: aun no se sabe si completa su plan, y el punto debil ofrece sumar (HU-103) */
      quieto=(id,k)=>[12,10,8,6,4].map((n,i)=>({date:F.fecha(n),k:k,t:F.momento(n,18,0).getTime(),sets:Array.from({length:10},()=>({w:50,reps:i?9:12}))})),
      TRES=()=>({rp_prefs:{goal:"masa"},rp_plan:["gym_empuje",null,"gym_tiron",null,"gym_pierna",null,null],
        rp_logs:{[PB]:quieto(PB,"gym_empuje"),[JP]:quieto(JP,"gym_tiron"),[PI]:quieto(PI,"gym_pierna"),
          /* el hombro lateral, el mas corto y con algo que sumarle */
          elevaciones_laterales:[{date:F.fecha(8),k:"gym_empuje",t:F.momento(8,18,0).getTime(),sets:[{w:8,reps:12}]}]}}),
      actos=(app,todos)=>app.$$("#pgAhora .acc").filter(x=>todos||!x.closest("#ahoraMas")).map(x=>x.id==="debil"?"debil":(x.querySelector(".prrow")||{dataset:{}}).dataset.ex||(x.querySelector(".callout")?"consejo":""));

    test("«Qué hacer ahora»: dos a la vista, un estancado y el punto débil; los demás, en «Ver más (N)», y ningún rótulo se repite seguido",app=>{
      abre(app,TRES);const st=app.w.stalled().map(x=>x.id);expect(st.length).toBe(3);
      expect(actos(app).filter(Boolean)).toEqual([st[0],"debil"]);
      expect(actos(app,true).filter(Boolean)).toEqual([st[0],"debil",st[1],st[2],"consejo"]);
      expect(texto(app.$("#ahoraMas>summary"))).toBe("Ver más (2)");expect(app.$("#ahoraMas").open).toBe(false);
      expect(app.$$("#pgAhora .acc .grouptitle").map(texto)).toEqual(["Estancado","Tu punto débil","Estancado"]);
      /* sin nada que pedir, ni el titulo */
      abre(app,{rp_prefs:{goal:"masa"}});expect(app.$("#pgAhora")).toBe(null);expect(texto(app.$("#progBody"))).not.toContain("Qué hacer ahora");});

    test("elegir una salida no cambia nada de sitio bajo el dedo; al volver a entrar, lo resuelto va detrás",app=>{
      abre(app,TRES);const orden=actos(app,true),id=orden.find(x=>x&&x!=="debil");
      const b=app.$$("#pgAhora .prrow").find(x=>x.dataset.ex===id).closest(".acc").querySelectorAll(".salidas button")[0];b.click();
      expect(actos(app,true)).toEqual(orden);oye(app);
      tab(app,"home");tab(app,"progress");
      const v=actos(app).filter(Boolean);expect(v).toHaveLength(2);expect(v).not.toContain(id);
      expect(actos(app,true).filter(x=>x&&x!=="consejo").pop()).toBe(id);});

    test("la propuesta del asistente que espera respuesta va la primera; si solo se ofrece, detrás de lo que pide acción",app=>{
      const w=app.w,o=w.iaRevHTML,donde=()=>{const c=app.$("#iaRevCaja"),l=app.$$("#pgAhora .acc").filter(x=>x.children.length);return [l.indexOf(c),!!c.closest("#ahoraMas")];};
      try{w.iaRevHTML=()=>'<h3 class="grouptitle">Revisión</h3><button onclick="iaRevAplica(0)">Aplicar</button>';
        abre(app,TRES);expect(donde()).toEqual([0,false]);
        w.iaRevHTML=()=>'<h3 class="grouptitle">Revisión</h3><button onclick="iaRevPide()">Revisar</button>';
        abre(app,TRES);expect(donde()[1]).toBe(true);
        /* sola, a la vista y sin otra tarjeta alrededor */
        abre(app,{rp_prefs:{goal:"masa"}});expect([!!app.$("#iaRevCaja button"),app.$("#pgAhora")]).toEqual([true,null]);
      }finally{w.iaRevHTML=o;}});

    /* ---- el cuerpo coloreado (HU-82) ---- */
    test("#calor: con quien lo dibuje recibe cada músculo de 0 a 1; sin él, o sin datos, no ocupa sitio",app=>{
      const w=app.w,o=w.cuerpoCalor;let m=null,n=0;
      try{w.cuerpoCalor=undefined;abre(app);expect([app.$("#calor").innerHTML,app.$("#calor").getClientRects().length]).toEqual(["",0]);
        w.cuerpoCalor=x=>{m=x;n++;return '<svg viewBox="0 0 10 10"></svg>';};
        abre(app);expect(!!app.$("#calor svg")).toBe(true);expect(app.$("#calor svg").getBoundingClientRect().width).toBeGreaterThan(100);
        expect(Object.keys(m).sort()).toEqual(Object.keys(w.muscGoal()).sort());
        Object.keys(m).forEach(k=>expect([k,m[k]>=0&&m[k]<=1]).toEqual([k,true]));
        w.musculosHoy(w.loadLogs()).forEach(x=>expect(m[x.key]).toBeCloseTo(Math.min(1,x.avg/x.goal),6));
        n=0;abre(app,{});expect(n).toBe(0);
        const r=app.$("#calor");expect(r?r.getClientRects().length:0).toBe(0);
      }finally{w.cuerpoCalor=o;app.reiniciarMemoria();}});
    test("series por músculo dice cuántos cumplen y enseña los tres más cortos; el resto, a un toque",app=>{
      abre(app);const l=app.w.musculosHoy(app.w.loadLogs()),no=l.filter(x=>x.avg<x.goal);expect(no.length).toBeGreaterThan(3);
      expect(texto(app.$("#musBloque .ct"))).toBe((l.length-no.length)+" de "+l.length+" en su objetivo");
      expect(app.$$("#musBloque .mrow.corta .mn").map(texto)).toEqual(no.slice(0,3).map(x=>x.name));
      expect([app.$("#musTodos").open,app.$$("#musTodos .mrow").length]).toEqual([false,l.length]);});

    /* ---- los ejercicios hechos ---- */
    test("buscar entre los hechos: sin tildes ni mayúsculas, por zona, las dos cosas y sin resultados; al salir se quita",app=>{
      abre(app,F.dosAnos);pest(app,"ejercicios").click();
      const filas=()=>app.$$("#ejFilas .prrow").map(x=>x.dataset.ex),todos=app.w.ejLista(app.w.loadLogs()),
        busca=t=>{const q=app.$("#ejq");q.value=t;q.dispatchEvent(new app.w.Event("input",{bubbles:true}));},zona=z=>{app.$('#ejHechos [data-z="'+z+'"]').click();},de=f=>todos.filter(f).map(x=>x.id);
      expect(filas()).toHaveLength(app.ev("EJ_CORTA"));expect(texto(app.$("#ejHechos .vertodas"))).toBe("Ver los "+todos.length);
      const campo=app.$("#ejq");campo.focus();
      busca("JALON");const jal=de(x=>/jalón/i.test(x.n));expect(jal.length).toBeGreaterThan(0);expect(filas()).toEqual(jal);
      /* escribir no repinta el campo: el foco y lo escrito siguen */
      expect(app.$("#ejq")===campo&&app.doc.activeElement===campo).toBe(true);
      busca("<b>x");expect(filas()).toEqual([]);expect(texto(app.$("#ejFilas"))).toBe("Ninguno con «<b>x».");expect(app.$("#ejFilas b")).toBe(null);
      /* lo buscado cabe aunque no tenga por donde partirse (HU-109) */
      busca("a".repeat(300));expect(texto(app.$("#ejFilas")).length).toBeGreaterThan(300);expect(app.doc.documentElement.scrollWidth<=app.w.innerWidth).toBe(true);
      busca("");expect(filas()).toHaveLength(app.ev("EJ_CORTA"));
      const zs=app.$$("#ejHechos [data-z]").map(b=>b.dataset.z);expect(zs.length).toBeGreaterThan(1);
      /* entre todas, cada ejercicio una vez */
      const l=[];zs.forEach(z=>{zona(z);expect(app.$('#ejHechos [data-z="'+z+'"]').getAttribute("aria-pressed")).toBe("true");expect(app.doc.activeElement.dataset.z).toBe(z);
        expect(filas()).toEqual(de(x=>x.z===z));l.push(...filas());});
      expect(l.slice().sort()).toEqual(todos.map(x=>x.id).sort());
      zona(zs[0]);busca("press");expect(filas()).toEqual(de(x=>x.z===zs[0]&&/press/i.test(x.n)));
      zona(zs[0]);expect([app.$("#ejq").value,filas()]).toEqual(["press",de(x=>/press/i.test(x.n))]);
      pest(app,"resumen").click();pest(app,"ejercicios").click();expect([app.$("#ejq").value,filas().length]).toEqual(["",app.ev("EJ_CORTA")]);
      app.reiniciarMemoria();});
    test("cada fila de Ejercicios lleva su tendencia y abre la ficha de siempre; con pocos hechos no hay buscador",async app=>{
      abre(app);app.progreso("ejercicios");app.$$("#progBody details").forEach(d=>{d.open=true;});
      for(const b of ["pgRecords","pgSobrecarga","ejHechos"]){const f=app.$("#"+b+" .prrow");oye(app);f.click();
        expect([b,app.$("#planov").classList.contains("show"),app.texto("#planTitle")]).toEqual([b,true,app.w.nombreEj(f.dataset.ex)]);
        oye(app);app.w.closePlan();await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"cerrar la ficha");expect(app.doc.activeElement===f).toBe(true);}
      expect(app.$$("#pgRecords .prrow svg.spk, #ejHechos .prrow svg.spk").length).toBeGreaterThan(3);
      abre(app,{rp_prefs:{goal:"masa"},rp_logs:{[PB]:quieto(PB,"gym_empuje")}});app.progreso("ejercicios");expect([app.$("#ejq"),app.$$("#ejHechos .prrow").length]).toEqual([null,1]);});

    /* ---- registrar, lo primero y en un toque ---- */
    test("Cuerpo empieza por el campo del peso, a la vista sin abrir nada; guardar se deshace y «Corregir» cambia el de hoy",app=>{
      abre(app);pest(app,"cuerpo").click();
      const c=app.$("#pgPeso");expect(c.firstElementChild.contains(app.$("#bwin"))).toBe(true);
      const b=()=>app.$("#pgPeso .bwrow button"),antes=app.foto(),hoy=()=>app.leer("rp_bw").filter(x=>x.date===F.fecha(0)).map(x=>x.kg);
      const pone=v=>{oye(app);app.$("#bwin").value=v;b().click();};
      pone("71.4");expect(hoy()).toEqual([71.4]);expect(texto(b())).toBe("Corregir");
      /* el segundo toque de uno doble no avisa de un campo vacio */
      b().click();expect(app.texto("#toast .tmsg")).toBe("Peso de hoy: 71,4 kg");
      oye(app);app.$("#toast .tact").click();expect(app.foto()).toEqual(antes);
      pone("71.4");pone("71.9");expect(hoy()).toEqual([71.9]);oye(app);app.$("#toast .tact").click();expect(hoy()).toEqual([71.4]);app.reiniciarMemoria();});
    test("las medidas: el formulario a un toque; guardar lo cierra, deja el foco en él y se deshace; cada una abre su curva",app=>{
      abre(app);pest(app,"cuerpo").click();const f=()=>app.$("#medForm"),antes=app.foto();expect(f().open).toBe(false);f().open=true;
      app.$("#med_cintura").value="80.5";app.$("#medForm .minibtn").click();
      expect(app.leer("rp_medidas").filter(x=>x.date===F.fecha(0))).toEqual([{date:F.fecha(0),cintura:80.5}]);
      expect([f().open,app.doc.activeElement===f().querySelector("summary")]).toEqual([false,true]);
      oye(app);app.$("#toast .tact").click();expect(app.foto()).toEqual(antes);
      app.sembrar(Object.assign(F.dueno(),{rp_medidas:[{date:F.fecha(40),brazo:35},{date:F.fecha(5),brazo:36,cintura:80}]}));app.progreso("cuerpo");
      const cu=app.$("#medC_brazo");expect([cu.tagName,cu.open,!!cu.querySelector("svg")]).toEqual(["DETAILS",false,true]);
      expect(texto(cu.querySelector("summary"))).toMatch(/^Brazo ?36 cm ?\+1 cm desde el /);expect(app.$("#medC_cintura")).toBe(null);app.reiniciarMemoria();});
    test("guardaPeso y guardaMedidas: guardan solo lo que vale, también de otro día, y si no, no tocan nada",app=>{
      abre(app,{rp_prefs:{goal:"masa"}});const w=app.w,f=app.foto(),d=F.fecha(3);
      expect([w.guardaPeso(800),w.guardaPeso(NaN),w.guardaPeso(29.9),w.guardaMedidas({}),w.guardaMedidas({brazo:-1,cintura:"x",otra:40})]).toEqual([false,false,false,false,false]);
      expect(app.foto()).toEqual(f);
      expect([!!w.guardaPeso(71.26,d),!!w.guardaPeso(70)]).toEqual([true,true]);expect(w.loadBW()).toEqual([{date:d,kg:71.3},{date:F.fecha(0),kg:70}]);
      expect([!!w.guardaMedidas({brazo:36,otra:4},d),!!w.guardaMedidas({cintura:80.04},d)]).toEqual([true,true]);
      expect(app.leer("rp_medidas")).toEqual([{date:d,brazo:36,cintura:80}]);});
  });

  /* ==== HU-129: casi siempre a medias ====
     El consejo hablaba de la contractora mientras Tiron y Pierna se quedaban siempre sin terminar */
  escenario("Progreso · si las rutinas casi siempre quedan a medias, eso va primero (HU-129)",Fixtures.largo(F.vacio),()=>{
    const texto=el=>el?el.textContent.replace(/\s+/g," ").trim():"",P=["gym_empuje",null,"gym_tiron",null,"gym_pierna",null,null],GE="gym_empuje",GT="gym_tiron",GP="gym_pierna",
      oye=app=>app.ev("sordoT=hojaT=-Infinity;typeof entToque==='undefined'||(entToque=-Infinity)"),
      /* la de hace n dias en k: «m», a medias (un tercio); «e», entera; o: lo demas de la entrada */
      ses=(app,n,k,como,o)=>{const d=F.momento(n,18,0),b=app.w.cuentaBase(k,[]).exBase,h=como==="m"?Math.floor(b/3):b,p=x=>String(x).padStart(2,"0");
        return Object.assign({key:k,name:k,iso:d.toISOString(),day:"",date:p(d.getDate())+"/"+p(d.getMonth()+1)+"/"+d.getFullYear(),time:"18:00",sets:h*3,vol:0,exDone:h,exTotal:b,exBase:b,exBaseDone:h,dur:55,ids:[]},o);},
      /* l: [dias, rutina, como, mas], la mas nueva delante */
      pone=(app,l,o)=>{app.reiniciarMemoria();app.sembrar({rp_plan:P,rp_prefs:{goal:"masa"}});app.w.mergeCustom();const h=l.map(x=>ses(app,...x));app.sembrar(Object.assign({rp_plan:P,rp_prefs:{goal:"masa"},rp_history:h},o));app.reiniciarMemoria();},
      ve=(app,l,o)=>{if(l)pone(app,l,o);tab(app,"home");tab(app,"progress");return texto(app.$("#medias"));},
      botones=app=>app.$$("#medias button").map(texto),
      /* seis semanas de lunes, miercoles y viernes, como cada una */
      SEIS=(e,t,p)=>[].concat(...[0,1,2,3,4,5].map(i=>[[2+7*i,GP,p],[4+7*i,GT,t],[6+7*i,GE,e]])),
      cerrada=async app=>{await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"la hoja cerrada");await app.espera(30);};

    test("con dos rutinas que casi nunca se terminan, es lo primero, por delante de un estancado, y con un botón para cada una",app=>{
      const D=F.dueno();delete D.rp_session;app.reiniciarMemoria();app.sembrar(D);app.w.mergeCustom();const t=ve(app);
      expect(app.w.stalled().length).toBeGreaterThan(0);const l=app.$$("#pgAhora .acc").filter(x=>x.children.length);
      expect(l[0].id).toBe("medias");expect(!!l[1].querySelector(".prrow")).toBe(true);
      expect(t).toContain("Casi siempre quedan a medias");expect(texto(app.$("#medias h3"))).toBe("Casi siempre quedan a medias");expect(texto(app.$("#medias .accn"))).toBe("Tirón y Pierna");expect(t).toContain("¿Las dejamos en 60 min?");
      expect(botones(app)).toEqual(["Tirón en 60","Pierna en 60","Ahora no"]);expect(app.$$("#medias button").map(b=>b.getAttribute("aria-label"))).toEqual(["Dejar Tirón en 60 min","Dejar Pierna en 60 min",null]);
      /* y todo lo que se toca en «Qué hacer ahora», con «Más opciones» abierto, mide 44 px («Semana de descarga» media 37) */
      app.$("#ahoraMas").open=true;const B=app.$$("#pgAhora button").filter(b=>b.getClientRects().length);expect(B.some(b=>texto(b)==="Semana de descarga")).toBe(true);
      expect(B.filter(b=>b.getBoundingClientRect().height<44).map(b=>texto(b)+": "+Math.round(b.getBoundingClientRect().height))).toEqual([]);
      /* una sola, por su nombre y con la cuenta */
      const u=ve(app,SEIS("e","m","e"));expect(u).toContain("Casi siempre queda a medias Tirón 5 de las últimas 5 veces");expect(u).toContain("¿La dejamos en 60 min?");
      expect(botones(app)).toEqual(["Dejarla en 60 min","Ahora no"]);});

    test("el botón abre «Más corta» de esa rutina; al aplicar deja de salir, y lo hecho con la larga no cuenta contra la corta",async app=>{
      ve(app,SEIS("e","m","e"));await app.w.entCarga();oye(app);app.$("#medias button").click();
      const carta=()=>app.$("#planBody .entcard"),min=()=>app.ev("minutosCon('gym_tiron',null,true)");
      await app.hasta(carta,5000,"la tarjeta");expect(app.texto("#planTitle")).toBe("Más corta");expect(texto(carta())).toContain("Tirón");expect(min()).toBeGreaterThan(60);
      oye(app);app.$$("#planBody button").find(x=>texto(x)==="Aplicar").click();expect(min()<=60).toBe(true);
      oye(app);app.w.closePlan();await cerrada(app);expect([app.activa(),app.$("#medias")]).toEqual(["progress",null]);expect(app.leer("rp_prefs").mediasNo).toBe(undefined);
      expect(app.w.casiAMedias(app.w.histRows())).toEqual([]);
      /* tampoco las guardadas antes de la v38, que solo dicen cuantos ejercicios tenia entera */
      pone(app,[]);const N=app.ev("effList('gym_tiron',SIEMPRE).length"),viejas=n=>SEIS("e","m","e").map(x=>x[1]===GT?x.concat({exBase:undefined,exBaseDone:undefined,exTotal:n}):x);
      expect(ve(app,viejas(N))).toContain("queda a medias Tirón");expect(ve(app,viejas(N+1))).toBe("");
      /* aplicada y deshecha ahi mismo, la pregunta sigue en pie, y cerrar no guarda nada */
      ve(app,SEIS("e","m","e"));const M=min();oye(app);app.$("#medias button").click();await app.hasta(carta,5000,"la tarjeta");for(const t of ["Aplicar","Deshacer"]){oye(app);const b=app.$$("#planBody button").find(x=>texto(x)===t);expect([t,!!b]).toEqual([t,true]);b.click();}
      expect(min()).toBe(M);oye(app);app.w.closePlan();await cerrada(app);expect([botones(app),app.leer("rp_prefs")]).toEqual([["Dejarla en 60 min","Ahora no"],{goal:"masa"}]);app.reiniciarMemoria();});

    test("una rutina hecha una sola vez no es costumbre, aunque las demás se queden siempre a medias; y al deshacer un «Ahora no» el aviso vuelve arriba",async app=>{
      const l=[[6,GE,"m"],[8,GT,"m"],[10,GE,"m"],[12,GT,"m"],[14,GE,"m"]];expect(ve(app,[[2,GP,"m"]].concat(l))).not.toContain("Pierna");
      expect(ve(app,[[2,GE,"m"]].concat(l))).toContain("Empuje");
      const D=F.dueno();delete D.rp_session;app.reiniciarMemoria();app.sembrar(D);app.w.mergeCustom();ve(app);const primero=()=>(app.$$("#pgAhora .acc").filter(x=>x.children.length)[0]||{}).id,a=JSON.stringify(app.leer("rp_prefs"));
      expect(primero()).toBe("medias");app.$$("#medias button").find(b=>texto(b)==="Ahora no").click();expect(app.$("#medias")).toBe(null);await app.espera(30);
      oye(app);app.$("#toast .tact").click();expect([JSON.stringify(app.leer("rp_prefs")),primero()]).toEqual([a,"medias"]);app.reiniciarMemoria();});

    test("con más de tres a medias, tres botones, y «Ahora no» las calla todas",app=>{
      app.reiniciarMemoria();app.sembrar({rp_prefs:{goal:"masa"}});app.w.mergeCustom();const L=app.ev("effList('gym_tiron')"),U=[1,2,3,4].map(n=>app.w.guardaRutina({name:"Larga "+n,group:"Gimnasio",list:L}));
      U.forEach(k=>expect([typeof k,app.ev("minutosCon('"+k+"',null,true)")>60]).toEqual(["string",true]));
      app.w.localStorage.setItem("rp_plan",JSON.stringify(U.concat(null,null,null)));app.w.localStorage.setItem("rp_history",JSON.stringify([].concat(...[0,1,2,3,4].map(s=>U.map((k,i)=>ses(app,3+i+7*s,k,"m"))))));app.reiniciarMemoria();
      const t=ve(app);expect(t).toContain("Larga 1, Larga 2, Larga 3 y 1 más");expect(botones(app)).toEqual(["Larga 1 en 60","Larga 2 en 60","Larga 3 en 60","Ahora no"]);
      oye(app);app.$$("#medias button").pop().click();expect(app.$("#medias")).toBe(null);expect(Object.keys(app.leer("rp_prefs").mediasNo)).toEqual(U);app.reiniciarMemoria();});

    test("a quien se quedó a medias una o dos veces no le sale; hacen falta cuatro de cinco en una, o cinco de seis entre todas",app=>{
      const F0=SEIS("e","e","e"),con=(...i)=>F0.map((x,j)=>i.indexOf(j)>=0?[x[0],x[1],"m"]:x);
      expect(ve(app,F0)).toBe("");for(let i=0;i<9;i++)for(let j=i;j<9;j++)expect([i,j,ve(app,con(i,j))]).toEqual([i,j,""]);
      /* Tiron es 1, 4, 7, 10 y 13 */
      expect(ve(app,con(1,4,7))).toBe("");expect(ve(app,con(1,4,7,13))).toContain("4 de las últimas 5 veces");expect(ve(app,con(4,7,10,13))).toContain("queda a medias Tirón 4 de");expect(ve(app,con(4,7,10,16))).toBe("");
      /* quien empieza y no termina ninguna: a los cinco entrenos, no antes, y cada una cuando ya van dos */
      const T=[[1,GP,"m"],[3,GT,"m"],[5,GE,"m"],[8,GP,"m"],[10,GT,"m"],[12,GE,"m"]],entera=(...i)=>T.map((x,j)=>i.indexOf(j)>=0?[x[0],x[1],"e"]:x);
      expect(ve(app,T.slice(0,4))).toBe("");expect(ve(app,T.slice(0,5))).toContain("quedan a medias Tirón y Pierna¿");expect(ve(app,T)).toContain("Empuje, Tirón y Pierna");expect(ve(app,entera(2))).toContain("Tirón y Pierna");expect(ve(app,entera(0,2))).toBe("");});

    test("no cuentan los días con molestia ni la semana de descarga, lo de hace más de ocho semanas, los ratos que se completan ni lo hecho con la rutina más larga",app=>{
      const L=SEIS("e","m","e"),dias=L.filter(x=>x[1]===GT).map(x=>F.fecha(x[0]));expect(ve(app,L)).toContain("Tirón");
      expect(ve(app,L,{rp_pain:{remo_maquina:dias.slice(0,3)}})).toBe("");expect(ve(app,L,{rp_deload:{from:F.fecha(26),to:F.fecha(3),hist:[]}})).toBe("");
      expect(ve(app,L.map(x=>[x[0]+50].concat(x.slice(1))))).toBe("");
      /* dos ratos el mismo dia: con uno entero, ese dia no quedo a medias; con los dos a medias, es uno */
      expect(ve(app,[].concat(...L.map(x=>x[1]===GT?[x,[x[0],GT,"e"]]:[x])))).toBe("");
      expect(ve(app,[[4,GT,"m"],[4,GT,"m"],[11,GT,"m"],[11,GT,"m"]])).toBe("");
      /* se le quitaron ejercicios o series despues */
      expect(ve(app,L.map(x=>x[1]===GT?x.concat({exBase:40}):x))).toBe("");expect(ve(app,L.map(x=>x[1]===GT?x.concat({serBase:90,serBaseDone:9}):x))).toBe("");
      /* ni una rutina que ya no esta en su semana, ni la postura */
      expect(ve(app,L,{rp_plan:[GE,null,GP,null,null,null,null]})).toBe("");expect(ve(app,L.map(x=>[x[0],"postura_movilidad","m"]))).toBe("");});

    test("«Ahora no» no insiste en ocho semanas, se deshace, y «Dejarla así» en la propuesta también es un no; cerrarla sin más no guarda nada",async app=>{
      ve(app,SEIS("e","m","m"));const f=app.foto(),h=F.fecha(0);oye(app);app.$$("#medias button").pop().click();
      expect(app.$("#medias")).toBe(null);expect(app.leer("rp_prefs")).toEqual({goal:"masa",mediasNo:{gym_tiron:h,gym_pierna:h}});expect(app.texto("#toast")).toContain("Deshacer");
      oye(app);app.$("#toast .tact").click();expect(app.foto()).toEqual(f);expect(botones(app)).toHaveLength(3);
      /* solo la que se rechazo, y vuelve a las ocho semanas si sigue igual */
      const p=n=>ve(app,SEIS("e","m","m"),{rp_prefs:{goal:"masa",mediasNo:{gym_tiron:F.fecha(n)}}});expect(p(0)).toContain("queda a medias Pierna 5 de");expect(p(55)).toContain("queda a medias Pierna 5 de");expect(p(56)).toContain("Tirón y Pierna");
      /* se mira la propuesta y se cierra: con Escape o con la X, solo se miro (la regla del mono, HU-109) */
      ve(app,SEIS("e","m","e"));await app.w.entCarga();const antes=app.foto();
      for(const cierra of [()=>app.doc.activeElement.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true})),()=>app.w.closePlan()]){
        oye(app);app.$("#medias button").click();await app.hasta(()=>app.$("#planov").classList.contains("show")&&app.$("#planBody .entcard"),5000,"la tarjeta");oye(app);cierra();await cerrada(app);expect(app.foto()).toEqual(antes);expect(botones(app)).toHaveLength(2);}
      /* y con «Dejarla así» se dijo que no */
      oye(app);app.$("#medias button").click();await app.hasta(()=>app.$("#planBody .entcard"),5000,"la tarjeta");
      oye(app);app.$$("#planBody button").find(x=>texto(x)==="Dejarla así").click();await cerrada(app);
      expect(app.$("#medias")).toBe(null);expect(app.leer("rp_prefs").mediasNo).toEqual({gym_tiron:h});expect(app.texto("#toast")).toContain("Deshacer");
      /* una copia editada a mano no la rompe */
      expect(app.w.limpia("rp_prefs",{mediasNo:{a:"x",b:h,c:3}}).mediasNo).toEqual({b:h});expect("mediasNo" in app.w.limpia("rp_prefs",{mediasNo:[1]})).toBe(false);app.reiniciarMemoria();});

    test("la que ya dura menos de 60 min no se puede dejar en 60: se ofrece quitar lo que no hace, y lleva a editarla",app=>{
      const D=F.madre();delete D.rp_session;delete D.rp_checks;app.reiniciarMemoria();app.sembrar(D);
      const t=ve(app);expect(t).toContain("Casi siempre quedan a medias");expect(t).not.toContain("60 min");expect(t).toContain("Quita lo que casi nunca haces");
      expect(botones(app)).toEqual(["Editar Fuerza A","Editar Fuerza B","Editar Equilibrio","Ahora no"]);
      oye(app);app.$("#medias button").click();expect([app.activa(),app.ev("curRoutine")]).toEqual(["editor","salud_fuerza_a"]);app.reiniciarMemoria();app.sembrar({});});
  });
})();
