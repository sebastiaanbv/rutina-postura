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
   de verdad, en todo lo demas. */
(function(){
  const F=Fixtures;
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  /* [nombre, cuantos argumentos tenia hasta v35] */
  const ANALISIS=[["strengthIdx",1],["strengthSpark",0],["overloadIndex",1],["stalled",0],["prFeed",1],["muscleSets",2]];
  function comoAntes(app){const w=app.w,orig={};
    ANALISIS.forEach(([n,k])=>{const f=w[n];orig[n]=f;w[n]=function(){return f.apply(this,Array.prototype.slice.call(arguments,0,k));};});
    return ()=>{ANALISIS.forEach(([n])=>{w[n]=orig[n];});};}
  function conAntes(app,fn){const fin=comoAntes(app);try{return fn();}finally{fin();}}
  /* lecturas (getItem) y parseos (JSON.parse) de rp_logs mientras corre fn.
     Se parchea el Storage y el JSON del iframe: los del arnes siguen normales */
  function contar(app,fn){const w=app.w,S=w.Storage.prototype,og=S.getItem,J=w.JSON,op=J.parse,
      txt=w.localStorage.getItem("rp_logs"),n={lee:0,parsea:0,kb:0};
    S.getItem=function(k){if(String(k)==="rp_logs")n.lee++;return og.apply(this,arguments);};
    J.parse=function(t){if(txt!=null&&t===txt){n.parsea++;n.kb+=t.length/1024;}return op.apply(this,arguments);};
    try{fn();}finally{S.getItem=og;J.parse=op;}
    n.kb=Math.round(n.kb);return n;}
  const pintar=app=>{app.w.renderProgress();return app.$("#progBody").innerHTML;};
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
      const t=app.texto("#progBody");
      ["hasta hoy","Índice de fuerza","Sobrecarga de la semana","Estancado","Récords recientes","Peso corporal",
       "Series por músculo","Constancia","Postura y cuello","Tu historial"].forEach(x=>expect(t).toContain(x));
      expect(app.texto("#progBody .hbig")).toMatch(/^\d+$/);
      expect(app.$$("#progBody .prrow").length).toBeGreaterThan(3);});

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
      expect(html).toContain("Comparado con el 1-1 de");});

    test("abrir Progreso lee y parsea rp_logs una sola vez",app=>{
      tab(app,"home");
      const n=contar(app,()=>tab(app,"progress"));
      expect(app.activa()).toBe("progress");
      expect(n.lee).toBe(1);
      expect(n.parsea).toBe(1);});

    test("redibujar Progreso (al guardar un pesaje o una medida) tambien lo lee una vez",app=>{
      const n=contar(app,()=>app.w.renderProgress());
      expect(n.lee).toBe(1);
      expect(n.parsea).toBe(1);});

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
      const pinta=()=>app.w.renderProgress(),nAntes=contar(app,()=>conAntes(app,pinta)),nAhora=contar(app,pinta);
      expect(nAntes.lee).toBeGreaterThan(20);
      expect(nAntes.parsea).toBeGreaterThan(20);
      expect(nAhora.lee).toBe(1);
      expect(nAhora.parsea).toBe(1);
      expect(nAhora.kb).toBeGreaterThan(300);
      expect(nAhora.kb*20).toBeLessThan(nAntes.kb);});

    test("con dos años el pintado baja de forma medible en ms (con reloj real)",app=>{
      tab(app,"progress");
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
     calculan los analisis y lo que se ve, bloque a bloque: de las graficas,
     sus etiquetas (no las coordenadas). La linea de la racha de «Tu
     historial» se quita: HU-11 la cambia a proposito («Racha de N dias» paso
     a «N semanas cumplidas»).
     referencia_progreso_v35.js se genero con esta misma foto() sobre el
     index.html de v35 (git show 64711cc:index.html): en una copia del repo con
     ese index.html, Pruebas.fotoProgreso() desde la consola del arnes servido
     (--servir) da el objeto que se guarda. */
  const ZONA="Europe/Madrid",AHORA="2026-10-14T10:30:00Z",
    JUEGOS=[["dueno",F.dueno],["madre",F.madre],["dosAnos",F.dosAnos]];
  function visible(app){const c=app.$("#progBody").cloneNode(true);
    c.querySelectorAll("svg").forEach(g=>{const t=Array.from(g.querySelectorAll("text")).map(x=>x.textContent).join(" | ");
      g.replaceWith(t?" ["+t+"] ":" ");});
    const tit=Array.from(c.querySelectorAll(".grouptitle")).find(x=>x.textContent.trim()==="Tu historial"),
      cs=tit&&tit.nextElementSibling&&tit.nextElementSibling.querySelector(".cs");
    if(cs&&cs.firstChild&&cs.firstChild.nodeType===3)cs.firstChild.remove();
    c.querySelectorAll("*").forEach(e=>e.after(" "));
    return Array.from(c.children).map(x=>x.textContent.replace(/\s+/g," ").trim());}
  async function foto(app,juego){let r;
    await app.enZona(ZONA,()=>{app.sembrar(Pruebas.conReloj(ZONA,AHORA,juego));
      app.w.renderProgress();
      r={hoy:app.w.today(),calculos:calculos(app,app.w.loadLogs()),visible:visible(app)};},AHORA);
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
    try{return await fn();}finally{w.perfE=orig;}}
  const quita=(o,...c)=>{const x=Object.assign({},o);c.forEach(k=>delete x[k]);return x;};
  /* y sostiene, que la revision del Sprint 2 (M5) anade a overloadIndex: lo
     que en salud se mantiene en el tope. Midiendo como v35 vale 0 */
  const sinCamposHU17=c=>Object.assign({},c,{ov:Object.assign(quita(c.ov,"sostiene"),{detalle:c.ov.detalle.map(d=>quita(d,"m"))}),
    st:c.st.map(x=>quita(x,"m","mejor"))});
  /* los bloques de Progreso que HU-17 cambia: la tarjeta de la sobrecarga y,
     entero, el radar de estancamiento (en casa aparece) */
  const HU17=[/^Progresaste en /,/^Estancado$/,/^Tres sesiones sin superar /];
  const fueraHU17=v=>v.filter(t=>!HU17.some(re=>re.test(t)));
  escenario("Progreso · igual que v35 (referencia guardada)",F.vacio,()=>{
    JUEGOS.forEach(([nombre,juego])=>{
      test("las cifras de Progreso coinciden con las de v35 midiendo como v35, en e1RM ("+nombre+")",async app=>{
        const ref=REFERENCIA_PROGRESO_V35[nombre],r=await midiendoComoV35(app,()=>foto(app,juego));
        expect(r.hoy).toBe("2026-10-14");
        /* que la comparacion no sea entre vacios */
        expect(r.visible.join(" ")).toContain("Series por músculo");
        expect(r.calculos.idx.n).toBeGreaterThan(0);
        /* bloque a bloque, para que el fallo diga cual cambio */
        r.visible.forEach((t,i)=>expect(t).toBe(ref.visible[i]));
        expect(r.visible).toHaveLength(ref.visible.length);
        /* en e1RM, todo lo medido va en e1RM */
        expect(r.calculos.ov.detalle.filter(d=>d.m!=="e1")).toEqual([]);
        expect(r.calculos.st.filter(d=>d.m!=="e1")).toEqual([]);
        expect(r.calculos.ov.sostiene).toBe(0);
        const c=sinCamposHU17(r.calculos);
        Object.keys(ref.calculos).forEach(k=>expect({[k]:c[k]}).toEqual({[k]:ref.calculos[k]}));
        expect(Object.keys(r.calculos).sort()).toEqual(Object.keys(ref.calculos).sort());
        app.sembrar(F.vacio);});
      test("con las reps de lo que va sin peso, solo cambian sobrecarga y estancado ("+nombre+")",async app=>{
        const ref=REFERENCIA_PROGRESO_V35[nombre],r=await foto(app,juego),c=r.calculos,R=ref.calculos,logs=app.leer("rp_logs");
        expect(r.hoy).toBe("2026-10-14");
        /* el resto de la pantalla y de los calculos, como en v35 */
        expect(fueraHU17(r.visible)).toEqual(fueraHU17(ref.visible));
        expect(fueraHU17(r.visible).length).toBeGreaterThan(8);
        Object.keys(R).filter(k=>k!=="ov"&&k!=="st").forEach(k=>expect({[k]:c[k]}).toEqual({[k]:R[k]}));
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
        expect(r.visible.join(" ")).toContain("Progresaste en "+c.ov.prog+" de "+c.ov.total+" "+c.ov.pct+"%");
        /* estancado: lo de v35 sigue igual; lo nuevo, en reps y sin peso */
        const stE1=c.st.filter(x=>x.m==="e1"),stReps=c.st.filter(x=>x.m==="reps");
        expect(stE1.map(x=>quita(x,"m","mejor"))).toEqual(R.st);
        expect(stE1.length+stReps.length).toBe(c.st.length);
        stReps.forEach(x=>expect({id:x.id,sinPeso:sinPeso(x.id,3)}).toEqual({id:x.id,sinPeso:true}));
        /* y su fila dice la marca en reps; las de e1RM, como antes */
        const radar=r.visible.find(t=>HU17[2].test(t))||"";
        c.st.slice(0,4).forEach(x=>expect(radar).toContain(x.name+" "+(x.m==="reps"?x.mejor+" reps · ":"")+x.sesiones+" sesiones"));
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
         (v36): la misma lista que CLAVES_V35 de pruebas_logica.js */
      test("con los datos de v35, medir en reps no escribe nada ni crea claves",app=>{
        const permitidas=["rp_bw","rp_checks","rp_custom","rp_doses","rp_extras","rp_history","rp_lastexport","rp_logged",
          "rp_logs","rp_medidas","rp_notes","rp_pain","rp_plan","rp_prefs","rp_rem","rp_session","rp_streak","rp_swaps",
          "rp_theme","rp_weekgoal","rp_schema"];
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
      /* lo que sigue a un titulo de Progreso, recien pintado */
      tarjeta=(app,tit)=>{app.w.renderProgress();
        const t=app.$$("#progBody .grouptitle").find(x=>x.textContent.indexOf(tit)>=0);return t?t.nextElementSibling:null;},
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
        seis=[[36,10],[29,6],[22,6],[15,8],[8,8],[1,8]],dos=[[5,6],[2,6]],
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
      expect(texto(c)).toContain("Mantienes 2 ejercicios en el tope del rango.");
      /* por encima del tope tambien; y si solo hay eso, lo dice en vez de pedir mas sesiones */
      limpio(app,con("salud",{[RBa]:[reg(8,FB,veces(2,0,14)),reg(2,FB,veces(2,0,13))]}));expect(ov()).toEqual([0,0,1]);
      expect(texto(tarjeta(app,"Sobrecarga"))).toBe("Mantienes 1 ejercicio en el tope del rango: mantener también cuenta.");
      limpio(app,con("masa",{[RBa]:[reg(8,FB,veces(2,0,14)),reg(2,FB,veces(2,0,13))]}));expect(ov()).toEqual([0,1,0]);});

    test("con salud y menos del 40 %, «Mantener también cuenta…»; el radar, solo si tiene filas (D2)",app=>{
      /* tres que repiten sin estar en el tope: 0 de 3 */
      const L={[PB]:[reg(8,GE,veces(4,40,8)),reg(2,GE,veces(4,40,8))],[RD]:[reg(8,FB,veces(2,2,10)),reg(2,FB,veces(2,2,10))],
          [FP]:[reg(8,FA,veces(2,0,10)),reg(2,FA,veces(2,0,10))]},
        /* y una que baja del mejor tres veces (fuera de los 9 dias): fila en el radar con los dos objetivos */
        radar=Object.assign({[RBa]:[reg(40,FB,veces(2,0,11)),reg(30,FB,veces(2,0,10)),reg(20,FB,veces(2,0,10)),reg(12,FB,veces(2,0,10))]},L),
        frase=()=>texto(tarjeta(app,"Sobrecarga").querySelector(".cs"));
      limpio(app,con("salud",L));
      expect(app.w.overloadIndex(9).pct).toBe(0);expect(app.w.stalled()).toEqual([]);
      expect(frase()).toMatch(/^Mantener también cuenta/);
      expect(frase()).not.toMatch(/radar|Por debajo/);
      limpio(app,con("salud",radar));
      expect(ids(app.w.stalled())).toEqual([RBa]);
      expect(frase()).toMatch(/^Mantener también cuenta.* Mira el radar de abajo antes de forzar\.$/);
      /* en masa la frase es la de siempre, y tampoco remite a un radar vacio */
      limpio(app,con("masa",L));
      expect(app.w.stalled()).toEqual([]);
      expect(frase()).toBe("Por debajo de lo esperable.");
      limpio(app,con("masa",radar));
      expect(ids(app.w.stalled())).toEqual([RBa]);
      expect(frase()).toBe("Por debajo de lo esperable. Mira el radar de abajo antes de forzar.");
      /* de 40 % para arriba, con los dos objetivos, las de siempre */
      limpio(app,con("salud",{[PB]:L[PB],[FP]:[reg(8,FA,veces(2,0,10)),reg(2,FA,veces(2,0,11))]}));
      expect(frase()).toBe("Ritmo normal. La franja marcada es lo esperable en un intermedio.");});

    test("el veredicto del índice de fuerza tiene su rama de descenso (D3)",app=>{limpio(app);
      const V=(n,p,kgw,o)=>app.w.veredictoFuerza({idx:n},p==null?null:{idx:p},kgw==null?null:{kgw:kgw},o),
        BM="Tu fuerza baja: revisa sueño, comida y descanso antes de subir peso.",
        BS="Tu fuerza baja: descansa bien y sigue con constancia, sin forzar.";
      [0,0.2,null].forEach(k=>expect(V(90,100,k,"masa")).toBe(BM));
      /* perdiendo peso en masa manda ese aviso, como antes: es la causa probable */
      expect(V(90,100,-0.2,"masa")).toBe("Estás perdiendo peso: en fase de masa eso frena la ganancia.");
      [0,0.2,-0.2,null].forEach(k=>expect(V(90,100,k,"salud")).toBe(BS));
      expect(BS).not.toMatch(/masa|comida|grasa/i);
      /* el umbral es el de subir, al reves: mas de un punto */
      expect(V(99,100,0,"masa")).toBe("Fuerza estable. Mira abajo qué músculo lleva más semanas sin récord.");
      expect(V(98.9,100,0,"masa")).toBe(BM);
      expect(V(99,100,0,"salud")).toBe("Fuerza estable: lo importante es la constancia.");
      expect(V(98.9,100,0,"salud")).toBe(BS);
      /* en Progreso, con un indice que baja de verdad: 45 kg hace un mes, 38 ahora */
      limpio(app,con("masa",{[PB]:[60,50,40].map(n=>reg(n,GE,veces(4,40,8))).concat([reg(30,GE,veces(4,45,8)),reg(2,GE,veces(4,38,8))])}));
      const now=app.w.strengthIdx(null),prev=app.w.strengthIdx(app.w.dOffset(28));
      expect(!!prev&&now.idx<prev.idx-1).toBe(true);
      app.w.renderProgress();
      expect(app.texto("#progBody .hverd")).toBe(BM);
      expect(app.texto("#progBody .heroP .delta")).toMatch(/^↓/);
      app.sembrar(con("salud",app.leer("rp_logs")));app.w.renderProgress();
      expect(app.texto("#progBody .hverd")).toBe(BS);});

    test("el consejo del radar: variante más fácil en las filas de reps, y «(en los de peso)» si hay de las dos (D7)",app=>{
      const n=[40,30,20,10],
        banda=[[[0,12]],[[0,11]],[[0,12]],[[0,10]]].map((x,i)=>reg(n[i],FB,x)),
        manc=[[[2,12]],[[2,11]],[[2,12]],[[2,10]]].map((x,i)=>reg(n[i],FB,x)),
        consejo=()=>texto(tarjeta(app,"Estancado").querySelector(".callout")),
        ini="Subir el descanso a 180 s · añadir una serie unas semanas · ",fin=" · o cambiar al ejercicio alterno desde su ficha.";
      /* solo de peso: el texto de siempre, byte a byte */
      limpio(app,{rp_logs:{[RD]:manc}});
      expect(consejo()).toBe(ini+"bajar el peso un 10% y reconstruir"+fin);
      limpio(app,{rp_logs:{[RBa]:banda}});
      expect(app.w.stalled().map(x=>x.m)).toEqual(["reps"]);
      expect(consejo()).toBe(ini+"pasar a una variante más fácil"+fin);
      limpio(app,{rp_logs:{[RBa]:banda,[RD]:manc}});
      expect(consejo()).toBe(ini+"bajar el peso un 10% y reconstruir (en los de peso) · pasar a una variante más fácil (en los sin peso)"+fin);});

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
})();
