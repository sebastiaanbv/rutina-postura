/* Lo que la app lee y repite en cada toque (HU-118). En cuentas y no en milisegundos: valen
   igual en cualquier maquina, y dicen cual de las causas de una lentitud volvio. */
(function(){
  const F=Fixtures,K="gym_empuje";
  const limpio=(app,D)=>{app.reiniciarMemoria();app.sembrar(D);app.ev("mergeCustom();sordoT=hojaT=-Infinity");};
  /* {clave: veces que fn la lee del telefono} */
  const lee=(app,fn)=>{const P=app.w.Storage.prototype,g=P.getItem,n={};
    P.getItem=function(k){n[k]=(n[k]||0)+1;return g.apply(this,arguments);};try{fn();}finally{P.getItem=g;}return n;};
  /* cuantas veces llama fn a una funcion de la app */
  const llama=(app,f,fn)=>{const w=app.w,de=w[f];let n=0;w[f]=function(){n++;return de.apply(this,arguments);};
    try{fn();}finally{w[f]=de;}return n;};
  /* las ultimas ocho semanas de unos datos: la misma persona, con menos historial */
  const corto=D=>{const d=F.fecha(56);Object.keys(D.rp_logs).forEach(id=>{D.rp_logs[id]=D.rp_logs[id].filter(r=>r.date>=d);});
    D.rp_history=D.rp_history.filter(h=>h.date.split("/").reverse().join("-")>=d);D.rp_bw=D.rp_bw.filter(x=>x.date>=d);return D;};
  const PANTALLAS={"La rutina":app=>app.w.openRoutine(K),Inicio:app=>app.w.renderHome(),"Progreso, Resumen":app=>app.progreso("resumen"),
    "Progreso, Ejercicios":app=>app.progreso("ejercicios"),"Progreso, Cuerpo":app=>app.progreso("cuerpo"),Calendario:app=>app.w.renderHistory()};

  escenario("Rápida · lo que se lee en cada pantalla (HU-118)",F.dosAnos,()=>{
    /* el peso corporal se leia en cada serie de fondos, y el plan en cada semana */
    test("con dos años de datos no se lee más veces que con dos meses",app=>{
      const mal=[],cuenta=(D,p)=>{limpio(app,D);PANTALLAS[p](app);return lee(app,()=>PANTALLAS[p](app));};
      Object.keys(PANTALLAS).forEach(p=>{const a=cuenta(corto(F.dosAnos()),p),b=cuenta(F.dosAnos(),p);
        Object.keys(b).forEach(k=>{if(b[k]>(a[k]||0)+12)mal.push(p+": "+k+" "+(a[k]||0)+" → "+b[k]);});});
      expect(mal).toEqual([]);app.reiniciarMemoria();});
    test("registrar una serie de fondos no lee el peso corporal por cada serie de antes",app=>{
      limpio(app,F.dosAnos());app.w.openRoutine(K);app.w.startRoutine("fondos_paralelas");
      /* es record: mira tres veces lo de antes */
      const n=lee(app,()=>app.w.apuntaSerie("fondos_paralelas",60,12,null,app.ev("stepi")));
      expect((app.leer("rp_session").pr||[]).length).toBe(1);expect(n.rp_bw).toBeLessThan(12);app.reiniciarMemoria();});
    test("los cambios de una rutina se leen una vez por rutina, no una por ejercicio",app=>{
      const mal=[];limpio(app,F.dosAnos());
      Object.keys(PANTALLAS).forEach(p=>{let l;const n=llama(app,"routineBuckets",()=>{l=lee(app,()=>PANTALLAS[p](app));});
        if((l.rp_swaps||0)>n+20)mal.push(p+": "+l.rp_swaps+" lecturas para "+n+" veces");});
      expect(mal).toEqual([]);app.reiniciarMemoria();});
    test("la media del peso no pasa a texto dos fechas por cada pesaje",app=>{
      limpio(app,F.dosAnos());const n=llama(app,"ds",()=>app.progreso("cuerpo")),m=app.leer("rp_bw").length;
      expect(m).toBeGreaterThan(600);expect(n).toBeLessThan(m*4);});
  });

  escenario("Rápida · agregar un ejercicio (HU-118)",F.dueno,()=>{
    const abre=app=>{limpio(app,F.dueno());app.w.openRoutine(K);app.ev("sordoT=-Infinity");app.w.openAddEx(K);},
      cierra=app=>{app.w.history.back();return app.hasta(()=>!app.$("#swapov.show"),3000,"que se cierre");};
    test("abrir la hoja con la biblioteca ya cargada pinta la lista una sola vez",async app=>{
      await app.w.bibCarga();abre(app);const f=app.$("#addList .planopt");expect(!!f).toBe(true);await app.w.bibCarga();await null;await null;
      expect(app.$("#addList .planopt")===f).toBe(true);await cierra(app);});
  });

  /* leer una vez no es recordar: cada pantalla y cada cuenta vuelve a leer */
  escenario("Rápida · nada enseña un dato viejo (HU-118)",F.dosAnos,()=>{
    const ES="fondos_paralelas",PESOS=[{date:F.fecha(700),kg:120},{date:F.fecha(0),kg:130}],DUELE={[ES]:[F.fecha(1),F.fecha(0)]};
    /* lo que se lee una vez: {de donde sale: lo que se ve} */
    const ve=app=>({peso:app.w.exSeries(ES,"max"),ma:app.w.ma7(app.w.loadBW(),F.fecha(0)),
      racha:[app.w.weekStats().mejor,app.w.metaViva(),app.w.semDescanso(F.fecha(0))],puestos:app.w.effList(K).join(),duele:app.ev("sinDolor")(ES)});
    /* escrituras seguidas, en el mismo toque y sin pintar entre medias */
    const cambia=app=>{const w=app.w,s={};
      w.jset("rp_bw",PESOS);
      w.ponPlan(["gym_empuje",null,null,null,null,null,null]);w.setSwap(K,"press_banca_db","flexiones");w.jset("rp_pain",DUELE);
      for(let i=0;i<7;i++)s[w.masDias(w.weekStart(0),i)]="rest";w.ponSemana(s);};
    const TODO=["duele","ma","peso","puestos","racha"],distintos=(a,b)=>Object.keys(a).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k])).sort();
    test("un ensayo del entrenador ve lo que escribe, y al acabar queda todo como estaba",async app=>{
      limpio(app,F.dosAnos());await app.w.entCarga();const A=ve(app),foto=JSON.stringify(app.foto());
      let B;app.w.crEnsaya(()=>{cambia(app);B=ve(app);});
      expect(distintos(A,B)).toEqual(TODO);
      expect(ve(app)).toEqual(A);expect(JSON.stringify(app.foto())===foto).toBe(true);});
    test("ni tras escribir de verdad, deshacer o escribir desde otra pestaña",app=>{
      limpio(app,F.dosAnos());const A=ve(app),ks=["rp_bw","rp_plan","rp_prefs","rp_swaps","rp_pain","rp_semana","rp_weekgoal","rp_hoy"],foto=app.w.fotoClaves(ks);
      cambia(app);const B=ve(app);expect(distintos(A,B)).toEqual(TODO);
      expect(app.w.volverA(foto)).toEqual([]);expect(ve(app)).toEqual(A);
      /* otra pestaña: el mismo almacen, sin pasar por la app */
      localStorage.setItem("rp_bw",JSON.stringify(PESOS));localStorage.setItem("rp_pain",JSON.stringify(DUELE));
      const C=ve(app);expect([C.peso,C.ma,C.duele]).toEqual([B.peso,B.ma,B.duele]);app.reiniciarMemoria();});
  });

  /* cada fila volvia a leer lo anotado, y la lista entera otras tres veces */
  escenario("Rápida · lo que duele, en la hoja de agregar (HU-118)",()=>{const D=F.dueno();D.rp_pain={press_banca_db:[F.fecha(2),F.fecha(0)]};return D;},()=>{
    test("las molestias se leen una vez por lista y no una por fila",async app=>{
      await app.w.bibCarga();app.reiniciarMemoria();app.w.openRoutine(K);app.ev("sordoT=-Infinity");const n=lee(app,()=>app.w.openAddEx(K));
      expect(app.$$("#addList .mol").length).toBeGreaterThan(3);expect(app.$$("#addList .planopt").length).toBeGreaterThan(40);
      expect(n.rp_pain).toBeLessThan(app.$$("#addList .planopt").length/2);
      app.w.history.back();await app.hasta(()=>!app.$("#swapov.show"),3000,"que se cierre");});
  });

  /* con la app quieta es lo unico que gastaba: el anillo se pintaba 60 veces por segundo todo el descanso */
  escenario("Rápida · la batería en el descanso (HU-118)",F.dueno,()=>{
    test("el anillo avanza a saltos de medio punto, no en cada fotograma, y los segundos solo se escriben al cambiar",app=>{
      app.reiniciarMemoria();app.w.openRoutine(K);app.w.startRoutine("press_banca_db");
      [30,90,180].forEach(s=>{app.w.renderRest(s,Date.now());const n=+(/^steps\((\d+)/.exec(app.w.getComputedStyle(app.$("#rarc")).transitionTimingFunction)||[])[1];
        /* lo que recorre cada 250 ms, en puntos del dibujo */
        const va=2*Math.PI*90*.25/s;expect([s,va/n<=.5,va/(n-1)>.5]).toEqual([s,true,true]);});
      app.w.renderRest(90,Date.now());app.ev("restEnds=Date.now()+60900;tickFn()");
      const o=new app.w.MutationObserver(()=>{});o.observe(app.$("#rv"),{childList:true,characterData:true,subtree:true});
      app.ev("tickFn();tickFn();tickFn()");expect(o.takeRecords().length).toBe(0);
      app.ev("restEnds-=1000;tickFn()");expect(o.takeRecords().length).toBeGreaterThan(0);o.disconnect();
      expect(app.texto("#rv")).toBe("60");app.reiniciarMemoria();app.w.show("home");});
    /* el ajuste dice «Solo mientras haces una rutina»: con el resumen puesto y el telefono en el banco no se apagaba nunca */
    test("la pantalla se queda encendida mientras se entrena y se suelta al salir el resumen, acabe como acabe",async app=>{
      const w=app.w,n=w.navigator,antes=Object.getOwnPropertyDescriptor(n,"wakeLock"),vivas=new Set(),t=()=>app.espera(20);
      Object.defineProperty(n,"wakeLock",{configurable:true,value:{request(){const l=new w.EventTarget();vivas.add(l);
        l.release=()=>{vivas.delete(l);return w.Promise.resolve().then(()=>{l.dispatchEvent(new w.Event("release"));});};return w.Promise.resolve(l);}}});
      const entra=()=>{app.reiniciarMemoria();app.sembrar(F.dueno());w.openRoutine(K);w.startRoutine("press_banca_db");},
        anota=()=>w.apuntaSerie("press_banca_db",20,8,null,app.ev("stepi"));
      try{w.show("home");await t();
        entra();await t();expect(vivas.size).toBe(1);anota();w.renderRest(60,Date.now());await t();expect(vivas.size).toBe(1);w.clearTimer();
        w.finish();await t();expect(!!app.$("#guided.active .done")).toBe(true);expect(vivas.size).toBe(0);
        /* mirar otra cosa y volver al resumen no la enciende; a media rutina, si */
        w.document.dispatchEvent(new w.Event("visibilitychange"));await t();expect(vivas.size).toBe(0);
        w.exitToHome();await t();entra();await t();expect(vivas.size).toBe(1);
        vivas.forEach(l=>l.release());await t();w.document.dispatchEvent(new w.Event("visibilitychange"));await t();expect(vivas.size).toBe(1);
        /* desde «Finalizar rutina», sin pasar por el guiado */
        w.show("home");await t();expect(vivas.size).toBe(0);app.reiniciarMemoria();app.sembrar(F.dueno());w.openRoutine(K);w.startRoutine("press_banca_db");anota();w.openRoutine(K);await t();
        w.openFinish();await t();w.confirmFinish();await app.hasta(()=>!app.$("#finov.show"),3000,"que se cierre la hoja");await t();expect(!!app.$("#guided.active .done")).toBe(true);expect(vivas.size).toBe(0);
        /* salir antes de que el telefono conteste, y volver a entrar enseguida */
        w.show("home");w.show("guided");w.show("home");await t();expect(vivas.size).toBe(0);
        w.show("guided");await t();w.show("home");w.show("guided");await t();w.show("home");await t();expect(vivas.size).toBe(0);
      }finally{if(antes)Object.defineProperty(n,"wakeLock",antes);else delete n.wakeLock;app.reiniciarMemoria();w.show("home");}});
  });

  /* de cero: el buscador se prepara con la primera letra */
  escenario("Rápida · la primera letra del buscador (HU-118)",F.dueno,()=>{
    test("se prepara sin repasar todas las frases en cada nombre",async app=>{
      await app.w.bibCarga();limpio(app,F.dueno());app.w.openRoutine(K);app.ev("sordoT=-Infinity");app.w.openAddEx(K);
      const S=app.w.String.prototype,r=S.replace,c=app.$("#addq");let n=0;S.replace=function(){n++;return r.apply(this,arguments);};
      c.value="p";try{c.dispatchEvent(new app.w.Event("input",{bubbles:true}));}finally{S.replace=r;}
      const fichas=app.w.eval("bibTodas()").length;expect(app.$$("#addList .planopt").length).toBeGreaterThan(5);
      expect(fichas).toBeGreaterThan(250);/* con las frases una a una eran 455 */ expect(n/fichas).toBeLessThan(110);
      app.w.history.back();await app.hasta(()=>!app.$("#swapov.show"),3000,"que se cierre");});
  });
})();
