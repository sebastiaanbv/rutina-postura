/* Sprint 8 · El cierre de la sesion y el de la semana.
   HU-34: la duracion guardada acaba en la ultima serie y no al tocar
   «Finalizar», y la sesion de hoy que quedo abierta se dice en Inicio.
   HU-29: el resumen de la semana anterior al empezar la nueva.
   Dias fijos con el reloj puesto (app.enZona): nada depende de cuando se corra. */
(function(){
  const F=Fixtures,ZONA="Europe/Madrid",K="gym_empuje",PB="press_banca_db";
  const boton=(app,raiz,txt)=>app.$$(raiz+" button").find(b=>b.textContent.trim()===txt);
  const suelta=app=>app.ev("sordoT=-Infinity");
  /* instante de una hora de Madrid; el 14 de octubre de 2026 es miercoles */
  const DIA="2026-10-14",AYER="2026-10-13";
  const a=(h,dia)=>Date.parse((dia||DIA)+"T"+h+":00+02:00");
  const iso=(h,dia)=>new Date(a(h,dia)).toISOString();
  const alas=(app,h,fn,dia)=>app.enZona(ZONA,fn,iso(h,dia));
  /* una sesion abierta a las 18:00 con una serie en cada hora dada */
  const serie=(t,w)=>{const s={w:w||30,reps:8};if(t!=null)s.t=t;return s;};
  function abierta(horas,o){o=o||{};const d=o.date||DIA,ts=horas.map(h=>h==null?null:a(h,d));
    return {rp_history:[],rp_logs:{},rp_session:Object.assign({v:1,key:K,date:d,startedAt:a("18:00",d),
      lastAt:Math.max.apply(null,ts.concat(a("18:00",d))),stepi:0,src:"guided",log:ts.length?{[PB]:ts.map(t=>serie(t))}:{}},o)};}
  const deLaSesion=(app,D)=>{app.reiniciarMemoria();app.sembrar(D);};
  /* cierra la sesion sembrada a esa hora y devuelve la duracion guardada */
  function cierra(app,D,h,dia){return alas(app,h,()=>{deLaSesion(app,D);const antes=app.w.sessStats(K,D.rp_session.date).dur;
    app.w.finishSession(K,"check");const e=app.leer("rp_history")[0];
    /* lo que ensena la hoja es lo que se guarda */
    expect(e.dur).toBe(antes);expect(app.leer("rp_session")).toBe(null);return e.dur;},dia);}

  /* ================= HU-34 ================= */
  escenario("HU-34 · la duración real de la sesión",F.vacio,()=>{
    test("de 18:00 a 19:05 y cerrada a las 21:30 son 67 minutos: en la hoja, en el final y en el historial",async app=>{
      await alas(app,"21:30",async()=>{deLaSesion(app,abierta(["18:10","19:05","18:40"]));
        app.w.openRoutine(K);app.w.openFinish();
        expect(app.texto("#finBody .finhead")).toContain("· 67 min");
        boton(app,"#finBody","Finalizar y guardar").click();
        expect(app.leer("rp_history").map(x=>x.dur)).toEqual([67]);
        expect(app.activa()).toBe("guided");
        await app.hasta(()=>!app.$("#finov").classList.contains("show"),3000,"que se cierre la hoja");
        /* con ejercicios sin hacer el final no dice minutos; todo hecho, si */
        const c={};app.w.effList(K).forEach(id=>{c[id]=true;});
        deLaSesion(app,Object.assign(abierta(["18:10","19:05"]),{rp_checks:{[DIA]:{[K]:c}}}));
        app.w.openRoutine(K);app.w.openFinish();boton(app,"#finBody","Finalizar y guardar").click();
        expect(app.texto("#guided .done .mut")).toBe("Completada en 67 min");
        await app.hasta(()=>!app.$("#finov").classList.contains("show"),3000,"que se cierre la hoja");
        app.reiniciarMemoria();});});

    test("a 30 minutos o menos de la última serie acaba ahora; más tarde, 2 minutos después de ella; nunca pasa de 240",async app=>{
      const casos=[[["19:05"],"19:06",66],[["19:05"],"19:35",95],[["19:05"],"19:36",67],[["18:00"],"18:00",0],
        [["22:20"],"22:30",240],[["22:20"],"23:40",240],[["21:59"],"23:00",240],[["21:57"],"23:00",239]];
      for(const [s,h,dur] of casos)expect([s,h,await cierra(app,abierta(s),h)]).toEqual([s,h,dur]);});

    test("la de otro día guarda la suya, igual por la hoja que cerrada sola al entrar a entrenar",async app=>{
      const D=abierta(["18:20","19:05"],{date:AYER});
      await alas(app,"09:00",async()=>{
        deLaSesion(app,D);app.w.openFinish(K);
        expect(app.texto("#finBody .finhead")).toContain("· del 13/10/2026 · 67 min");
        app.w.confirmFinish();
        expect(app.leer("rp_history").map(x=>[x.date,x.dur])).toEqual([["13/10/2026",67]]);
        await app.hasta(()=>!app.$("#finov").classList.contains("show"),3000,"que se cierre la hoja");
        deLaSesion(app,D);app.w.openRoutine("gym_tiron");app.w.enterGuided();
        expect(app.leer("rp_history").map(x=>[x.key,x.date,x.dur])).toEqual([[K,"13/10/2026",67]]);
        /* y cuenta en los minutos de la semana, que antes la dejaban en 0 */
        expect(app.w.minutosSemana(app.w.histRows(),[]).total).toBe(67);
        app.reiniciarMemoria();app.w.renderHome();app.w.show("home");});});

    test("solo con vistos acaba en el último visto; volver a mirar el guiado de noche no la alarga",async app=>{
      const abre=h=>alas(app,h,()=>{app.w.openRoutine(K);app.w.enterGuided();app.w.touchSess(app.ev("stepi"));app.ev("clearTimer()");});
      app.reiniciarMemoria();app.sembrar({});
      let ids=[];
      await alas(app,"18:00",()=>{ids=app.w.effList(K);app.w.openRoutine(K);app.w.marcarFila(ids[0],0,true);});
      await alas(app,"18:20",()=>app.w.marcarFila(ids[1],1,true));
      expect(app.leer("rp_session").log).toEqual({});
      await abre("21:28");
      /* quitar un visto tampoco es entrenar */
      await alas(app,"21:29",()=>{app.w.openRoutine(K);app.w.marcarFila(ids[1],1,false);});
      await alas(app,"21:30",()=>{expect(app.w.sessStats(K).dur).toBe(22);app.w.finishSession(K,"check");});
      expect(app.leer("rp_history")[0].dur).toBe(22);
      app.reiniciarMemoria();app.w.show("home");});

    test("con el teléfono bloqueado en una cuenta, lo hecho acaba con la cuenta y no al desbloquearlo",async app=>{
      app.reiniciarMemoria();app.sembrar({});let seg=0;
      await alas(app,"18:00",()=>{app.w.openRoutine(K);app.w.enterGuided("caminadora");seg=app.ev("steps[stepi].seconds");
        expect([app.ev("steps[stepi].id"),app.ev("steps[stepi].kind")]).toEqual(["caminadora","timer"]);app.w.startTimer();});
      await alas(app,"21:30",()=>{app.ev("tickFn()");
        expect(app.w.isChecked(K,"caminadora")).toBe(true);
        app.w.finishSession(K,"check");
        expect(app.leer("rp_history")[0].dur).toBe(Math.round(seg/60+2));});
      app.reiniciarMemoria();app.w.show("home");});

    test("si lo último fueron vistos, acaba en el último visto y no en la última serie: cerrada a su hora y también tarde",async app=>{
      app.reiniciarMemoria();app.sembrar({});const m=n=>String(Math.floor(18+n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
      /* una serie a las 18:12 y el resto de la rutina con visto, uno cada 4 minutos */
      let ids=[];await alas(app,"18:00",()=>{ids=app.w.effList(K);app.w.openRoutine(K);app.w.marcarFila(ids[0],0,true);});
      await alas(app,"18:12",()=>app.w.apuntaSerie(PB,30,8,null,null));
      let n=12;for(const id of ids.slice(1).filter(x=>x!==PB)){n+=4;await alas(app,m(n),()=>app.w.marcarFila(id,ids.indexOf(id),true));}
      expect(n>45).toBe(true);expect(Object.keys(app.leer("rp_session").log)).toEqual([PB]);
      await alas(app,m(n+4),()=>expect(app.w.sessStats(K).dur).toBe(n+4));
      await alas(app,"23:00",()=>{expect(app.w.sessStats(K).dur).toBe(n+2);app.w.finishSession(K,"check");});
      expect(app.leer("rp_history")[0].dur).toBe(n+2);
      app.reiniciarMemoria();app.w.show("home");});

    test("marcar de noche lo que faltaba no alarga la sesión: a más de hora y media de la última serie, manda la serie",async app=>{
      for(const [vis,cierre,dur] of [["21:28","21:30",67],["20:36","20:38",67],["20:35","20:37",157]]){
        const id=app.w.effList(K).slice(-1)[0];
        await alas(app,vis,()=>{deLaSesion(app,abierta(["18:20","19:05"]));app.w.openRoutine(K);app.w.marcarFila(id,app.w.effList(K).length-1,true);
          expect(app.w.isChecked(K,id)).toBe(true);});
        await alas(app,cierre,()=>expect([vis,app.w.sessStats(K).dur]).toEqual([vis,dur]));}
      app.reiniciarMemoria();app.sembrar({});app.w.renderHome();});

    test("hecha en dos ratos, el parón de en medio no cuenta: con series, solo con vistos y con las dos cosas",async app=>{
      const ids=app.w.effList(K),otros=ids.filter(x=>x!==PB);
      /* cada rato: [hora, "s" serie o "v" visto]; la app hace lo mismo que al tocar */
      const casos=[
        [[["08:00","s"],["08:40","s"],["20:00","s"],["20:30","s"]],"20:31",71],
        [[["08:00","v"],["08:30","v"],["20:00","v"],["20:20","v"]],"22:30",52],
        [[["08:00","v"],["08:30","s"],["20:00","s"],["20:20","v"]],"22:30",52],
        /* tres ratos */
        [[["08:00","s"],["08:20","s"],["13:00","v"],["13:10","s"],["20:00","s"],["20:05","s"]],"20:05",35],
        /* hora y media justa sigue siendo la misma sesion */
        [[["08:00","s"],["09:30","s"],["10:00","s"]],"12:00",122],
        /* marcar de noche lo que faltaba: manda la serie y no se descuenta nada */
        [[["08:00","s"],["08:40","s"],["20:00","v"]],"20:10",42]];
      for(const [pasos,fin,dur] of casos){app.reiniciarMemoria();app.sembrar({});let n=0;
        for(const [h,q] of pasos)await alas(app,h,()=>{app.w.openRoutine(K);
          if(q==="s")app.w.apuntaSerie(PB,30,8,null,null);else{const id=otros[n++];app.w.marcarFila(id,ids.indexOf(id),true);}});
        await alas(app,fin,()=>{expect([fin,app.w.sessStats(K).dur]).toEqual([fin,dur]);app.w.finishSession(K,"check");});
        expect(app.leer("rp_history")[0].dur).toBe(dur);}
      /* una pausa rara de una copia no rompe ni alarga nada */
      for(const pausas of ["x",[null],[[1]],[[a("19:00"),a("18:30")]],{},[["a","b"]]])
        expect(await cierra(app,abierta(["18:20","19:05"],{pausas}),"21:30")).toBe(67);
      app.reiniciarMemoria();app.sembrar({});app.w.renderHome();app.w.show("home");});

    test("con datos de v35: series sin hora, o la sesión del juego sinCerrar, y el historial de antes intacto",async app=>{
      /* sin t en ninguna serie, lastAt */
      const v35=abierta([null,null],{lastAt:a("18:30")});
      expect(await cierra(app,v35,"21:30")).toBe(32);
      expect(await cierra(app,v35,"18:45")).toBe(45);
      /* con hora solo en alguna, la que la tiene */
      expect(await cierra(app,abierta(["18:50",null]),"21:30")).toBe(52);
      const ses=Pruebas.conReloj(ZONA,iso("12:00"),F.sinCerrar),sinT=JSON.parse(JSON.stringify(ses));
      sinT.rp_session.log[PB].forEach(x=>{delete x.t;});
      /* la actividad de despues de la ultima serie tambien cuenta (lastAt) */
      expect(await cierra(app,ses,"12:00")).toBe(32);
      expect(await cierra(app,sinT,"12:00")).toBe(32);
      /* las ya guardadas no se tocan, tampoco la de 0 ni una de mas de 240 */
      const viejas=[{key:K,name:"Empuje",iso:iso("18:00","2026-10-12"),day:"lunes",date:"12/10/2026",time:"18:00",sets:3,vol:300,exDone:3,exTotal:14,dur:0,ids:[]},
        {key:K,name:"Empuje",iso:iso("18:00","2026-10-09"),day:"viernes",date:"09/10/2026",time:"18:00",sets:3,vol:300,exDone:3,exTotal:14,dur:300,ids:[]}];
      expect(await cierra(app,Object.assign(abierta(["19:05"]),{rp_history:viejas}),"21:30")).toBe(67);
      expect(app.leer("rp_history").slice(1)).toEqual(viejas);});

    test("si el reloj va hacia atrás o se cruza la medianoche o el cambio de hora, nunca sale negativa ni de más de 240",async app=>{
      /* cerrada «antes» de la ultima serie o del inicio */
      expect(await cierra(app,abierta(["18:40"]),"18:20")).toBe(40);
      expect(await cierra(app,abierta(["18:40"]),"17:00")).toBe(40);
      expect(await cierra(app,abierta(["17:10","17:50"]),"17:55")).toBe(0);
      expect(await cierra(app,abierta(["18:40"],{startedAt:a("18:00","2026-10-20")}),"18:45")).toBe(0);
      expect(await cierra(app,abierta([],{lastAt:1,log:{[PB]:[serie(null)]}}),"21:30")).toBe(0);
      expect(await cierra(app,abierta([a],{log:{[PB]:[serie("x")]},lastAt:"y"}),"21:30")>=0).toBe(true);
      /* empezada ayer a las 18:00 y con la ultima serie pasada la medianoche */
      const noche=abierta(["18:30"],{date:AYER});noche.rp_session.startedAt=a("23:10",AYER);noche.rp_session.log[PB][0].t=a("23:55",AYER);
      expect(await cierra(app,noche,"00:05")).toBe(55);
      expect(await cierra(app,noche,"08:00")).toBe(47);
      /* el 25 de octubre a las 3:00 vuelven a ser las 2:00: el tiempo es el que paso */
      const ini=Date.parse("2026-10-25T00:30:00Z"),D={rp_session:{v:1,key:K,date:"2026-10-25",startedAt:ini,lastAt:ini,stepi:0,src:"guided",log:{[PB]:[serie(ini+70*6e4)]}}};
      await app.enZona(ZONA,()=>{deLaSesion(app,D);expect(app.w.sessStats(K).dur).toBe(72);app.w.finishSession(K,"check");
        expect(app.leer("rp_history")[0].dur).toBe(72);},"2026-10-25T05:00:00Z");});

    test("con el teléfono lleno, también cuentan las series que solo están en memoria",async app=>{
      await alas(app,"21:30",()=>{deLaSesion(app,abierta(["18:10"]));
        app.w.eval("curRoutine='"+K+"';sessionLogKey='"+K+"';sessionLog={"+PB+":[{w:30,reps:8,t:"+a("18:10")+"},{w:30,reps:8,t:"+a("19:05")+"}]}");
        expect(app.w.sessStats(K).dur).toBe(67);app.reiniciarMemoria();});});

    test("lo dictado de golpe y lo anotado en el calendario siguen sin duración",async app=>{
      const ids=app.w.iaCandidatos(K).filter(id=>app.w.iaMedida(id)==="peso"&&app.w.iaRegistrable(id)).slice(0,2),
        fila=(id,r)=>({ejercicio_id:id,peso_kg:30,reps:r,segundos:null,rir:null});
      const dicta=async filas=>{app.w.openRoutine(K);app.w.__filas=filas;
        app.ev("pushHist({ov:'ia'});abreHoja('iaov');iaD={fase:'confirmar',k:'"+K+"',perm:iaCandidatos('"+K+"'),filas:window.__filas}");app.w.iaGuardar();
        await app.hasta(()=>!app.$("#iaov").classList.contains("show"),3000,"que se cierre la hoja");};
      app.reiniciarMemoria();app.sembrar({});
      await alas(app,"20:00",()=>dicta([fila(ids[0],10),fila(ids[0],9),fila(ids[1],8)]));
      expect(Object.values(app.leer("rp_session").log).map(l=>l.length)).toEqual([2,1]);
      for(const h of ["20:00","20:12","23:00"])await alas(app,h,()=>expect([h,app.w.sessStats(K).dur]).toEqual([h,0]));
      await alas(app,"23:00",()=>{app.w.finishSession(K,"check");expect(app.leer("rp_history")[0].dur).toBe(0);});
      /* dictada por partes mientras se entrena, si la hay */
      app.reiniciarMemoria();app.sembrar({});
      await alas(app,"20:00",()=>dicta([fila(ids[0],10),fila(ids[0],9)]));
      await alas(app,"20:25",()=>dicta([fila(ids[1],10),fila(ids[1],9)]));
      await alas(app,"23:00",()=>expect(app.w.sessStats(K).dur).toBe(27));
      app.reiniciarMemoria();app.sembrar({});app.w.show("home");
      await alas(app,"12:00",async()=>{app.ev("calY=null;calSel='"+AYER+"'");app.w.show("history");app.w.renderHistory();app.w.openCalLog();app.w.calLogPick(K);
        const e=app.leer("rp_history")[0];expect([e.manual,e.dur]).toEqual([true,undefined]);
        await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"que se cierre la hoja");app.w.calLogDeshace();});
      app.reiniciarMemoria();app.w.show("home");});
  });

  escenario("HU-34 · la sesión de hoy que quedó abierta",Fixtures.largo(F.vacio),()=>{
    const pinta=(app,D,h,fn)=>alas(app,h,async()=>{deLaSesion(app,D);app.w.show("home");app.w.renderHome();return fn&&fn();});
    const tarjeta=app=>app.texto("#todayCard");
    const hoja=app=>app.$("#finov").classList.contains("show");
    const D=()=>abierta(["18:20","19:05"]);

    test("a las 3 horas justas sigue «En curso»; pasadas, dice desde cuándo, y sustituye a la otra tarjeta",async app=>{
      await pinta(app,D(),"22:05",()=>{expect(tarjeta(app)).toContain("En curso");expect(tarjeta(app)).not.toContain("Sin cerrar desde");});
      await pinta(app,D(),"22:06",()=>{
        expect(app.$$("#todayCard .today")).toHaveLength(1);
        expect(app.texto("#todayCard .kick")).toBe("Sin cerrar desde las 19:05");
        expect(tarjeta(app)).not.toContain("En curso");
        expect(tarjeta(app)).toContain("2 series");
        expect(app.$$("#todayCard .today-go:not(.sec)").map(b=>b.textContent.trim())).toEqual(["Guardar"]);
        expect(app.$$("#todayCard .today-go.sec").map(b=>b.textContent.trim())).toEqual(["Seguir entrenando"]);
        expect(app.$$("#todayCard .tlink").map(b=>b.textContent.trim())).toEqual(["Ver ejercicios"]);
        expect(tarjeta(app)).not.toMatch(/[!¡]/);
        expect(hoja(app)).toBe(false);});
      /* un visto o una cuenta posterior tambien es actividad */
      const v=D();v.rp_session.lastAt=a("20:00");v.rp_checks={[DIA]:{[K]:{caminadora:true}}};
      await pinta(app,v,"22:30",()=>expect(tarjeta(app)).toContain("En curso"));
      await pinta(app,v,"23:01",()=>expect(app.texto("#todayCard .kick")).toBe("Sin cerrar desde las 20:00"));
      /* de una hora, en singular; y un lastAt sin sentido no da otra hora */
      const u=abierta([],{startedAt:a("01:05"),lastAt:1,log:{[PB]:[serie(null)]}});
      await pinta(app,u,"12:00",()=>expect(app.texto("#todayCard .kick")).toBe("Sin cerrar desde la 01:05"));});

    test("no se abre sola al recargar: solo al tocar «Guardar», y al guardar queda la duración real",async app=>{
      const h=new Date();h.setHours(0,0,0,0);
      /* recarga de verdad, con el reloj del arnes a las 12:00: abierta desde las 7 */
      const t=m=>h.getTime()+m*6e4,S=abierta([]);
      Object.assign(S.rp_session,{date:F.fecha(0),startedAt:t(420),lastAt:t(470),log:{[PB]:[serie(t(430)),serie(t(470))]}});
      app.sembrar(S);app.reiniciarMemoria();await app.recargar();
      expect(hoja(app)).toBe(false);
      expect(app.texto("#todayCard .kick")).toBe("Sin cerrar desde las 07:50");
      boton(app,"#todayCard","Guardar").click();
      expect(hoja(app)).toBe(true);
      expect(app.texto("#finTitle")).toBe("Resumen del entreno");
      expect(app.texto("#finBody .finhead")).toContain("· 52 min");
      expect(app.leer("rp_history")).toEqual([]);
      suelta(app);boton(app,"#finBody","Finalizar y guardar").click();
      expect(app.leer("rp_history").map(x=>[x.key,x.dur])).toEqual([[K,52]]);
      await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
      app.calma();boton(app,"#guided","Volver al inicio").click();
      await app.hasta(()=>app.activa()==="home",3000,"volver a Inicio");
      /* HU-106: uno de catorce se guarda, pero no se da por completo */
      expect(app.texto("#todayCard .kick")).toBe("Guardado a medias");expect(tarjeta(app)).toContain("Hiciste 1 de 14 ejercicios: no suma en la semana.");
      app.reiniciarMemoria();});

    test("un toque doble en «Guardar» no guarda ni descarta nada: solo abre la hoja",async app=>{
      await pinta(app,D(),"22:30",async()=>{const antes=app.foto();
        boton(app,"#todayCard","Guardar").click();
        expect(hoja(app)).toBe(true);
        /* de uno en uno: si alguno cuenta, falla aqui y no sale del arnes */
        app.$$("#finBody button").forEach(b=>{b.click();expect([app.activa(),app.foto()]).toEqual(["home",antes]);});
        expect(app.texto("#finBody")).toContain("Finalizar y guardar");
        suelta(app);
        /* desde Inicio no se vuelve a entrenar al cerrarla: «Ahora no» */
        expect(boton(app,"#finBody","Seguir entrenando")).toBe(undefined);
        boton(app,"#finBody","Ahora no").click();
        await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
        expect([app.activa(),app.texto("#todayCard .kick")]).toEqual(["home","Sin cerrar desde las 19:05"]);
        expect(app.foto()).toEqual(antes);});});

    test("«Seguir entrenando» abre el guiado con sus series; y descartar desde Inicio quita la tarjeta",async app=>{
      await pinta(app,D(),"22:30",async()=>{
        boton(app,"#todayCard","Seguir entrenando").click();
        expect([app.activa(),app.ev("curRoutine")]).toEqual(["guided",K]);
        expect(app.w.sessLog(K)[PB]).toHaveLength(2);
        app.w.history.back();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
        app.w.history.back();await app.hasta(()=>app.activa()==="home",3000,"Inicio");
        /* mirar no es entrenar: la tarjeta y la duracion siguen iguales */
        expect(app.texto("#todayCard .kick")).toBe("Sin cerrar desde las 19:05");
        expect(app.w.sessStats(K).dur).toBe(67);
        boton(app,"#todayCard","Guardar").click();suelta(app);
        boton(app,"#finBody","Descartar sin guardar").click();
        boton(app,"#finBody","Descartar entreno").click();
        await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
        expect(app.leer("rp_session")).toBe(null);
        expect(tarjeta(app)).not.toContain("Sin cerrar");
        expect(app.leer("rp_history")).toEqual([]);});});

    test("si se descarta pasada la medianoche con la hoja ya abierta, se van los vistos de la sesión y no los de hoy",async app=>{
      const S=abierta(["23:40"],{date:AYER,startedAt:a("23:30",AYER)}),otro={caminadora:true};
      S.rp_checks={[AYER]:{[K]:{caminadora:true}}};
      await alas(app,"23:58",()=>{deLaSesion(app,S);app.w.openRoutine(K);app.w.openFinish();expect(hoja(app)).toBe(true);},AYER);
      await alas(app,"00:03",async()=>{app.sembrar(Object.assign({},S,{rp_checks:{[AYER]:{[K]:{caminadora:true}},[DIA]:{[K]:otro}}}));
        app.w.pideDescartar();suelta(app);boton(app,"#finBody","Descartar entreno").click();
        await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
        expect(app.leer("rp_session")).toBe(null);
        expect([(app.leer("rp_checks")[AYER]||{})[K],app.leer("rp_checks")[DIA][K]]).toEqual([undefined,otro]);
        app.w.history.back();await app.hasta(()=>app.activa()==="home",3000,"Inicio");});
      app.reiniciarMemoria();app.sembrar({});app.w.renderHome();});

    test("finalizar desde Inicio: con el atrás del final, o con «Volver al inicio», se vuelve a Inicio y no se sale de la app",async app=>{
      for(const sale of [()=>app.w.history.back(),()=>app.w.exitToHome()])await pinta(app,D(),"22:30",async()=>{
        /* tres entradas de Inicio: si se vuelve de mas, se cae en la primera */
        app.w.history.replaceState({v:"home",marca:0},"");[1,2].forEach(m=>app.w.history.pushState({v:"home",marca:m},""));
        boton(app,"#todayCard","Guardar").click();suelta(app);
        boton(app,"#finBody","Finalizar y guardar").click();await app.espera(60);
        expect([app.activa(),app.leer("rp_session"),hoja(app)]).toEqual(["guided",null,false]);
        sale();await app.hasta(()=>app.activa()==="home",3000,"Inicio");await app.espera(60);
        app.w.history.back();await app.espera(60);
        expect([app.activa(),(app.w.history.state||{}).marca]).toEqual(["home",1]);});});
    test("con todo hecho, «Seguir entrenando» lleva a la lista",async app=>{
      const S=D(),c={};app.w.effList(K).forEach(id=>{c[id]=true;});S.rp_checks={[DIA]:{[K]:c}};
      await pinta(app,S,"22:30",async()=>{
        boton(app,"#todayCard","Seguir entrenando").click();expect(app.activa()).toBe("routine");
        app.w.history.back();await app.hasta(()=>app.activa()==="home",3000,"Inicio");});});

    test("al volver a la app el mismo día, la tarjeta pasa sola de «En curso» a «Sin cerrar desde»",async app=>{
      const vuelve=()=>app.doc.dispatchEvent(new app.w.Event("visibilitychange"));
      await pinta(app,D(),"19:06",()=>expect(tarjeta(app)).toContain("En curso"));
      await alas(app,"21:00",()=>{const el=app.$("#todayCard .today");vuelve();
        /* sin cambios no se repinta: el foco y el dedo se quedan donde estaban */
        expect(app.$("#todayCard .today")===el).toBe(true);});
      await alas(app,"22:30",()=>{vuelve();expect(app.texto("#todayCard .kick")).toBe("Sin cerrar desde las 19:05");expect(hoja(app)).toBe(false);});});

    test("a 320 px y con la letra al 200 % cabe entera y los botones miden 44 px o más",async app=>{
      const ancho=app.frame.style.width,html=app.doc.documentElement;
      try{app.frame.style.width="320px";
        for(const t of ["","200%"]){html.style.fontSize=t;
          await pinta(app,D(),"22:30",()=>{const c=app.$("#todayCard .today");
            expect([t,c.scrollWidth<=c.clientWidth,html.scrollWidth<=320]).toEqual([t,true,true]);
            app.quieto();app.$$("#todayCard button").forEach(b=>expect([b.textContent.trim(),b.getBoundingClientRect().height>=44,b.scrollWidth<=b.clientWidth+1]).toEqual([b.textContent.trim(),true,true]));});}}
      finally{html.style.fontSize="";app.frame.style.width=ancho;app.reiniciarMemoria();app.sembrar({});app.w.renderHome();}});
  });

  /* ================= HU-29 =================
     La semana resumida va del lunes 5 al domingo 11 de octubre de 2026; la de
     antes, desde el 28 de septiembre; la que empieza, el lunes 12. */
  const SEM="2026-10-05",ANTES="2026-09-28",LUNES="2026-10-12",
    RUT={gym_empuje:"Empuje",gym_tiron:"Tirón",gym_pierna:"Pierna",postura_movilidad:"Postura — Movilidad",salud_fuerza_a:"Casa — Fuerza A"};
  const suma=(f,n)=>{const [y,m,d]=f.split("-").map(Number);return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10);};
  /* cuando: instante ISO; la fecha local la pone la prueba, que sabe la zona */
  const ses=(key,fecha,o)=>{o=o||{};const f=fecha.split("-");
    return Object.assign({key:key,name:RUT[key],iso:o.iso||fecha+"T16:00:00.000Z",day:"lunes",date:f[2]+"/"+f[1]+"/"+f[0],time:"18:00",sets:0,vol:0,exDone:10,exTotal:14,dur:60,ids:[]},o);};
  const reg=(fecha,n,w,reps)=>({date:fecha,sets:Array.from({length:n},()=>({w:w,reps:reps})),k:"x",t:1});
  const pesos=(fecha,l)=>l.map((kg,i)=>({date:suma(fecha,i*2),kg:kg}));
  /* 42 series (36 la semana de antes) y dos records en cada una: banca y remo,
     que parten de una semana anterior. Sin nada de isquios: le faltan 8, y a los
     demas, menos. kg: 14x8x32 + 16x10x45 + 6x12x8 + 6x10x100 = 17360 */
  function semanas(o){return Object.assign({rp_plan:["gym_empuje",null,"gym_tiron",null,"gym_pierna",null,null],
    rp_history:[ses("gym_pierna",suma(SEM,4)),ses("gym_tiron",suma(SEM,2)),ses("gym_empuje",SEM),
      ses("gym_pierna",suma(ANTES,4)),ses("gym_tiron",suma(ANTES,2)),ses("gym_empuje",ANTES)],
    rp_logs:{press_banca_db:[reg("2026-09-21",3,28,8),reg(ANTES,12,30,8),reg(SEM,14,32,8)],
      remo_maquina:[reg("2026-09-23",3,38,10),reg(suma(ANTES,2),14,40,10),reg(suma(SEM,2),16,45,10)],
      elevaciones_laterales:[reg("2026-09-21",5,8,12),reg(ANTES,5,8,12),reg(SEM,6,8,12)],
      prensa_inclinada:[reg("2026-09-25",5,100,10),reg(suma(ANTES,4),5,100,10),reg(suma(SEM,4),6,100,10)]},
    rp_bw:pesos(ANTES,[80,80.1,79.9]).concat(pesos(SEM,[80.2,80.3,80.1]))},o);}
  const resumen=(app,k)=>app.w.weekRecap(k||SEM);
  const inicio=app=>{app.w.show("home");app.w.renderHome();};
  const tarjetaSem=app=>app.$("#recapCard .recap");
  /* el primer dato va en la linea que se ve y los demas detras de ella (HU-84) */
  const datos=app=>{const el=app.$("#recapCard .tx");if(!el)return null;const c=el.cloneNode(true);c.querySelector("p").remove();
    return [app.$("#recapCard summary"),c].map(e=>e.textContent.replace(/\s+/g," ").trim()).filter(Boolean).join(" · ");};
  const cierre=app=>app.texto("#recapCard p");
  const equis=app=>app.$('#recapCard button[aria-label="Quitar el resumen de la semana pasada"]');
  /* con el reloj en h de ese dia de Madrid y los datos D, Inicio pintado */
  const pon=(app,D,h,dia,fn)=>alas(app,h,async()=>{app.reiniciarMemoria();app.sembrar(D);inicio(app);return fn&&fn();},dia);
  const enSalud=o=>semanas(Object.assign({rp_prefs:{goal:"salud"}},o));
  const limpia=app=>{app.reiniciarMemoria();app.sembrar({});app.w.show("home");app.w.renderHome();};

  escenario("HU-29 · la semana pasada, las cifras",F.vacio,()=>{
    test("con masa: entrenos de la meta, series contra la semana de antes, kg, récords, el músculo que más falta y el peso medio",async app=>{
      await pon(app,semanas(),"09:00",LUNES,()=>{
        expect(datos(app)).toBe("Semana pasada: 3 de 3 entrenos · 42 series (+6), 17,4 t en total · 2 récords · Isquios se quedó corto · peso medio +0,2 kg");
        expect(cierre(app)).toBe("Meta cumplida. Esta semana: 3 entrenos y más series de isquios.");
        const r=resumen(app);
        expect([r.hechas,r.meta,r.series,r.dSeries,r.kg,r.records,r.dRecords,r.musculo,r.peso]).toEqual([3,3,42,6,17360,2,0,"isquios",.2]);
        /* el musculo es el de mas deficit en la cuenta de Progreso, y los records los suyos */
        const m=app.w.muscleSets(SEM,"2026-10-11"),g=app.w.muscGoal();
        expect(Object.keys(g).sort((x,y)=>(g[y]-(m[y]||0))-(g[x]-(m[x]||0)))[0]).toBe("isquios");
        expect(app.w.prReales(70).filter(p=>p.date>=SEM&&p.date<="2026-10-11")).toHaveLength(2);});
      limpia(app);});

    test("con salud: minutos entrenados con los de las actividades, sin kg ni músculo",async app=>{
      const D=enSalud({rp_act:[{date:suma(SEM,6),tipo:"caminar",min:30,t:2},{date:suma(SEM,1),tipo:"bici",min:20,int:"intensa",t:1},{date:LUNES,tipo:"caminar",min:99,t:4},{date:suma(ANTES,6),tipo:"caminar",min:77,t:3}]});
      await pon(app,D,"09:00",LUNES,()=>{
        /* 3 x 60 de las rutinas, 30 y 20 de intensa que valen 40: la cuenta de Progreso */
        expect(datos(app)).toBe("Semana pasada: 3 de 3 entrenos · 250 minutos · 42 series (+6) · 2 récords · peso medio +0,2 kg");
        expect(cierre(app)).toBe("Meta cumplida. Esta semana: 3 entrenos, que lo importante es la constancia.");
        expect(resumen(app).musculo).toBe(null);});
      /* el mismo telefono, visto en Progreso esa semana, dice los mismos minutos */
      await alas(app,"23:00",()=>expect(app.w.minutosSemana(app.w.histRows(),app.w.loadAct()).total).toBe(250),suma(SEM,6));
      limpia(app);});

    test("la meta es la congelada en rp_weekgoal para esa semana; sin ella, la de ahora",async app=>{
      const lee=async(D)=>{let r;await pon(app,D,"09:00",LUNES,()=>{r=[resumen(app).meta,datos(app).split(" · ")[0],cierre(app)];});return r;};
      expect(await lee(semanas({rp_weekgoal:{[SEM]:4,[ANTES]:5}}))).toEqual([4,"Semana pasada: 3 de 4 entrenos","Lo hecho cuenta. Esta semana: 3 entrenos."]);
      expect(await lee(semanas({rp_weekgoal:{[ANTES]:5}}))).toEqual([3,"Semana pasada: 3 de 3 entrenos","Meta cumplida. Esta semana: 3 entrenos y más series de isquios."]);
      const dos=["gym_empuje",null,null,"gym_pierna",null,null,null];
      expect((await lee(semanas({rp_plan:dos})))[1]).toBe("Semana pasada: 3 de 2 entrenos");
      /* la meta de entonces se compara; la que se propone es la de esta semana */
      expect(await lee(semanas({rp_plan:dos,rp_weekgoal:{[SEM]:3}}))).toEqual([3,"Semana pasada: 3 de 3 entrenos","Meta cumplida. Esta semana: 2 entrenos y más series de isquios."]);
      /* una meta sin sentido, de una copia tocada a mano, no se pinta */
      expect((await lee(semanas({rp_weekgoal:{[SEM]:"<b>x</b>"}})))[0]).toBe(3);
      limpia(app);});

    test("menos series se dicen y menos récords no; sin series la semana de antes, no se compara",async app=>{
      const D=semanas();D.rp_logs.press_banca_db[2]=reg(SEM,2,30,8);D.rp_logs.remo_maquina[2].sets.length=10;
      await pon(app,D,"09:00",LUNES,()=>{const r=resumen(app);
        expect([r.series,r.dSeries,r.records,r.dRecords]).toEqual([24,-12,1,-1]);
        expect(datos(app)).toContain("· 24 series (−12), ");expect(datos(app)).toContain("· 1 récord ·");});
      const S=semanas();["press_banca_db","remo_maquina","elevaciones_laterales","prensa_inclinada"].forEach(id=>S.rp_logs[id].splice(1,1));
      await pon(app,S,"09:00",LUNES,()=>{const r=resumen(app);
        expect([r.dSeries,r.dRecords]).toEqual([null,null]);
        expect(datos(app)).toContain("· 42 series, 17,4 t en total · 2 récords ·");});
      /* igual que la de antes: sin parentesis */
      const I=semanas();I.rp_logs.press_banca_db[2].sets.length=8;
      await pon(app,I,"09:00",LUNES,()=>expect(datos(app)).toContain("· 36 series, "));
      limpia(app);});

    test("el músculo, solo si lo trabaja alguna rutina de las que se usan y le faltó más de una serie",async app=>{
      /* solo empuje, en el plan y en lo hecho: ni isquios ni nada de pierna */
      const solo=()=>semanas({rp_plan:["gym_empuje",null,null,null,null,null,null],rp_history:[ses("gym_empuje",SEM),ses("gym_empuje",ANTES)]});
      const de=k=>{const u={};app.w.effList(k).forEach(id=>Object.keys(app.ev("MUSC")[id]||{}).forEach(m=>{u[m]=1;}));return Object.keys(u);};
      await pon(app,solo(),"09:00",LUNES,()=>{expect(de("gym_empuje")).not.toContain("isquios");
        const m=resumen(app).musculo;expect(m).not.toBe("isquios");expect(m==null||de("gym_empuje").indexOf(m)>=0).toBe(true);});
      /* pierna hecha hace tres semanas y sin plan: se usa. Hace cinco, ya no */
      const hace=dia=>Object.assign(solo(),{rp_plan:Array(7).fill(null),rp_history:solo().rp_history.concat([ses("gym_pierna",dia)])});
      await pon(app,hace("2026-09-18"),"09:00",LUNES,()=>expect(resumen(app).musculo).toBe("isquios"));
      await pon(app,hace("2026-09-04"),"09:00",LUNES,()=>expect(resumen(app).musculo).not.toBe("isquios"));
      /* a todos les falta como mucho una serie: no es quedarse corto. Al gemelo, dos: si */
      const g=app.w.muscGoal(),M=app.ev("MUSC"),todo={};
      Object.keys(g).forEach(m=>{const id=Object.keys(M).find(x=>M[x][m]===1&&!app.w.warmIds()[x]);todo[id]=[reg(SEM,g[m]-1,10,10)];});
      await pon(app,semanas({rp_logs:Object.assign({},todo,{elevacion_pantorrilla:[reg(SEM,g.gemelo-2,10,10)]})}),"09:00",LUNES,()=>expect(resumen(app).musculo).toBe("gemelo"));
      await pon(app,semanas({rp_logs:todo}),"09:00",LUNES,()=>{expect(resumen(app).musculo).toBe(null);
        expect(datos(app)).not.toContain("se quedó");expect(cierre(app)).toBe("Meta cumplida. Esta semana: 3 entrenos y una repetición más por serie.");});
      /* espalda concuerda */
      await pon(app,semanas({rp_plan:["gym_tiron",null,null,null,null,null,null],rp_history:[ses("gym_tiron",SEM)],rp_logs:{pec_deck:[reg(SEM,3,30,10)]}}),"09:00",LUNES,()=>
        expect(datos(app)).toContain("· Espalda se quedó corta"));
      limpia(app);});

    test("con «Siguiente de Gimnasio» en el plan se usan las tres rutinas, aunque una no se haya hecho",async app=>{
      const plan=p=>semanas({rp_plan:p,rp_history:[ses("gym_empuje",SEM),ses("gym_tiron",suma(SEM,2))]});
      let fijas;await pon(app,plan(["gym_empuje",null,"gym_tiron",null,"gym_pierna",null,null]),"09:00",LUNES,()=>{fijas=resumen(app).musculo;});
      expect(fijas).toBe("isquios");
      await pon(app,plan(["next:gym",null,"next:gym",null,"next:gym",null,null]),"09:00",LUNES,()=>expect(resumen(app).musculo).toBe(fijas));
      limpia(app);});

    test("con el programa de gimnasio hecho entero, ningún músculo de los que trabaja sale corto por un ejercicio que no suma",async app=>{
      /* todo ejercicio de carga del gimnasio, de fabrica o de repuesto, suma a algun musculo */
      const EX=app.ev("EX"),R=app.ev("ROUTINES"),M=app.ev("MUSC"),Z=app.ev("ZONAS"),g=app.ev("MUSCGOAL"),sin={};
      ["gym_empuje","gym_tiron","gym_pierna"].forEach(k=>{const r=R[k];r.list.concat(r.extras||[],...Object.values(r.swaps||{})).forEach(id=>{
        if((r.warm||[]).indexOf(id)<0&&EX[id].tag==="carga"&&!M[id]&&Z[id].p.concat(Z[id].s).some(z=>g[z]!=null))sin[id]=1;});});
      expect(Object.keys(sin)).toEqual([]);
      const logs={};["gym_empuje","gym_tiron","gym_pierna"].forEach(k=>app.w.effList(k).forEach(id=>{if((R[k].warm||[]).indexOf(id)>=0)return;
        (logs[id]=logs[id]||[]).push(reg(SEM,app.w.dose(k,id).sets,20,10));}));
      await pon(app,semanas({rp_logs:logs}),"09:00",LUNES,()=>{expect(resumen(app).musculo).not.toBe("isquios");
        expect(datos(app)).not.toContain("Isquios");});
      limpia(app);});

    test("el peso medio: sin pesajes, o con menos de tres en una de las dos semanas, no sale; si no cambia, igual",async app=>{
      const con=async bw=>{let t;const D=semanas();if(bw)D.rp_bw=bw;else delete D.rp_bw;await pon(app,D,"09:00",LUNES,()=>{t=datos(app);});return t.split(" · ").slice(-1)[0];};
      expect(await con(null)).toBe("Isquios se quedó corto");
      expect(await con([])).toBe("Isquios se quedó corto");
      expect(await con(pesos(ANTES,[80,80]).concat(pesos(SEM,[81,81,81])))).toBe("Isquios se quedó corto");
      expect(await con(pesos(ANTES,[80,80,80]).concat(pesos(SEM,[81,81])))).toBe("Isquios se quedó corto");
      expect(await con(pesos(ANTES,[80,80,80]).concat(pesos(SEM,[80,80,80])))).toBe("peso medio igual");
      expect(await con(pesos(ANTES,[80,80,80]).concat(pesos(SEM,[79.5,79.5,79.5])))).toBe("peso medio −0,5 kg");
      /* el del lunes que empieza es de esta semana */
      expect(await con(pesos(ANTES,[80,80,80]).concat(pesos(SEM,[80,80,80]),[{date:LUNES,kg:90}]))).toBe("peso medio igual");
      limpia(app);});

    test("sin actividad la semana anterior no hay tarjeta, y a quien empieza tampoco; pesarse no es actividad",async app=>{
      const nada=async D=>{await pon(app,D,"09:00",LUNES,()=>{expect(resumen(app)).toBe(null);expect(app.$("#recapCard").innerHTML).toBe("");});};
      await nada({});
      await nada({rp_bw:pesos(ANTES,[80,80,80]).concat(pesos(SEM,[80,80,80]))});
      const D=semanas();D.rp_history=D.rp_history.slice(3);Object.keys(D.rp_logs).forEach(id=>D.rp_logs[id].pop());
      await nada(D);
      /* la que empezo la app esta misma semana */
      await pon(app,{rp_history:[ses("gym_empuje",LUNES)],rp_logs:{press_banca_db:[reg(LUNES,3,30,8)]}},"20:00",LUNES,()=>expect(tarjetaSem(app)).toBe(null));
      limpia(app);});

    test("una semana sin entrenos completos dice lo que se hizo, sin «0 de 3»",async app=>{
      const lee=async D=>{let t;await pon(app,D,"09:00",LUNES,()=>{t=[datos(app),cierre(app)];});return t;};
      for(const goal of ["masa","salud"]){const o={rp_prefs:{goal:goal}},h=(l,x)=>Object.assign({rp_history:l},o,x);
        const casos=[
          [h([ses("postura_movilidad",suma(SEM,3),{dur:0}),ses("postura_movilidad",SEM,{dur:0}),ses("postura_movilidad",SEM,{dur:0})]),"2 días de postura","Moverte también cuenta."],
          [h([],{rp_act:[{date:SEM,tipo:"caminar",min:45,t:1}]}),"45 minutos","Moverte también cuenta."],
          [h([ses("gym_empuje",SEM,{exDone:2,dur:0})]),"1 entreno a medias","Moverte también cuenta."],
          [h([ses("gym_empuje",SEM,{exDone:2,dur:0})],{rp_logs:{press_banca_db:[reg(SEM,3,30,8)]}}),goal==="masa"?"3 series, 720 kg en total":"3 series","Lo hecho cuenta."]];
        for(const [D,t,c] of casos){const [d,f]=await lee(D);expect([goal,d]).toEqual([goal,"Semana pasada: "+t]);
          expect(f).toBe(c+" Esta semana: 3 entrenos"+(goal==="salud"?", sin forzar.":"."));expect(d).not.toContain("0 de");}}
      const dosDe=semanas();dosDe.rp_history.splice(0,1);
      const [d,f]=await lee(dosDe);expect(d).toContain("Semana pasada: 2 de 3 entrenos ·");expect(f).toBe("Lo hecho cuenta. Esta semana: 3 entrenos.");
      limpia(app);});

    test("la semana es la del calendario local: lunes 00:05, domingo 23:55 y los dos cambios de hora, a los dos lados del Atlántico",async app=>{
      /* [zona, lunes resumido, horas UTC de su lunes 00:10, su domingo 23:50, el lunes nuevo 00:05 y su domingo 23:55] */
      const casos=[["Europe/Madrid",SEM,"2026-10-04T22:10:00Z","2026-10-11T21:50:00Z","2026-10-11T22:05:00Z","2026-10-18T21:55:00Z"],
        ["Europe/Madrid","2026-10-19","2026-10-18T22:10:00Z","2026-10-25T22:50:00Z","2026-10-25T23:05:00Z","2026-11-01T22:55:00Z"],
        ["Europe/Madrid","2026-03-23","2026-03-22T23:10:00Z","2026-03-29T21:50:00Z","2026-03-29T22:05:00Z","2026-04-05T21:55:00Z"],
        ["America/Bogota",SEM,"2026-10-05T05:10:00Z","2026-10-12T04:50:00Z","2026-10-12T05:05:00Z","2026-10-19T04:55:00Z"]];
      for(const [zona,k,a1,a2,b1,b2] of casos){const sig=suma(k,7),min=(t,n)=>new Date(Date.parse(t)+n*6e4).toISOString();
        const D={rp_plan:["gym_empuje",null,"gym_tiron",null,null,null,null],rp_history:[
          ses("gym_pierna",sig,{iso:b1}),ses("gym_tiron",suma(k,6),{iso:a2}),ses("gym_empuje",k,{iso:a1}),ses("gym_pierna",suma(k,-1),{iso:min(a1,-20)})],
          rp_logs:{press_banca_db:[reg(suma(k,-1),1,30,8),reg(k,2,30,8),reg(suma(k,6),3,30,8),reg(sig,4,30,8)]}};
        for(const t of [b1,b2])await app.enZona(zona,()=>{app.reiniciarMemoria();app.sembrar(D);inicio(app);
          expect([zona,k,t,datos(app).split(",")[0]]).toEqual([zona,k,t,"Semana pasada: 2 de 2 entrenos · 5 series (+4)"]);
          equis(app).click();expect(app.leer("rp_prefs").weekRecap).toBe(k);},t);
        /* cinco minutos antes del lunes, la que se resume es la anterior */
        await app.enZona(zona,()=>{app.sembrar(D);inicio(app);expect(datos(app).split(",")[0]).toBe("Semana pasada: 1 de 2 entrenos · 1 serie");},min(b1,-10));}
      limpia(app);});
  });

  escenario("HU-29 · la tarjeta de la semana pasada en Inicio",F.vacio,()=>{
    test("«Quitar» la quita, guarda la semana resumida en rp_prefs y no vuelve hasta el lunes siguiente",async app=>{
      const D=semanas({rp_prefs:{goal:"masa",pesosDB:[10]}});D.rp_history.unshift(ses("gym_empuje",LUNES));D.rp_logs.press_banca_db.push(reg(LUNES,3,30,8));
      await pon(app,D,"00:05",LUNES,()=>{const antes=app.foto();delete antes.rp_prefs;
        equis(app).click();
        expect(tarjetaSem(app)).toBe(null);
        expect(app.leer("rp_prefs")).toEqual({goal:"masa",pesosDB:[10],weekRecap:SEM});
        const f=app.foto();delete f.rp_prefs;expect(f).toEqual(antes);
        inicio(app);expect(tarjetaSem(app)).toBe(null);});
      for(const [h,dia] of [["12:00","2026-10-14"],["23:55","2026-10-18"]])await alas(app,h,()=>{inicio(app);expect([h,tarjetaSem(app)]).toEqual([h,null]);},dia);
      await alas(app,"00:05",()=>{inicio(app);expect(datos(app)).toContain("Semana pasada: 1 de 3 entrenos · 3 series");
        suelta(app);equis(app).click();expect(app.leer("rp_prefs").weekRecap).toBe(LUNES);},"2026-10-19");
      suelta(app);limpia(app);});

    test("un toque doble o triple en «Quitar» no abre el día ni la rutina que suben a su sitio, y el foco pasa a la tarjeta de hoy",async app=>{
      await pon(app,semanas(),"09:00",LUNES,()=>{
        equis(app).click();const f=app.foto(),n=app.w.history.length;
        for(let i=0;i<2;i++){app.$$("#weekCard .day").forEach(b=>b.click());app.$("#routines .rcard").click();app.$("#todayCard button").click();}
        expect([app.activa(),app.$("#planov").classList.contains("show"),app.w.history.length]).toEqual(["home",false,n]);
        expect(app.foto()).toEqual(f);
        expect(app.doc.activeElement===app.$("#todayCard button")).toBe(true);});
      suelta(app);limpia(app);});

    test("va debajo de la tarjeta de hoy, plegada en la de la semana, y pesa menos: sin botón principal, sin rojo, sin emojis ni exclamaciones y cinco datos como mucho",async app=>{
      const flojas=semanas();flojas.rp_history.splice(0,2);["press_banca_db","remo_maquina"].forEach(id=>flojas.rp_logs[id].pop());
      for(const D of [semanas(),enSalud(),flojas,enSalud({rp_history:flojas.rp_history,rp_logs:flojas.rp_logs})])await pon(app,D,"09:00",LUNES,()=>{
        expect(!!(app.$("#todayCard").compareDocumentPosition(app.$("#recapCard"))&4)).toBe(true);
        expect([app.$("#recapCard").closest(".semcard")!==null,app.$("#recapCard").previousElementSibling.id,tarjetaSem(app).open]).toEqual([true,"weekCard",false]);
        /* quitarla y, desde HU-32, compartir: ninguno es el boton grande de la de hoy */
        expect(app.$$("#recapCard button").map(b=>b.className+": "+b.textContent.trim())).toEqual(["minibtn: Compartir","minibtn: Quitar"]);
        expect(equis(app)).toBeTruthy();
        /* plegada, una linea que se toca; abierta sigue sin pasar de la de hoy */
        expect(app.$("#recapCard summary").offsetHeight).toBeLessThan(60);tarjetaSem(app).open=true;
        const t=app.texto("#recapCard"),tam=el=>parseFloat(app.w.getComputedStyle(el).fontSize);
        expect(datos(app).split(" · ").length<=5).toBe(true);
        expect(t).not.toMatch(/[!¡]|\p{Extended_Pictographic}/u);
        expect(t).not.toMatch(/fall|sin datos|solo |0 de /i);
        expect(app.$("#recapCard .recap").offsetHeight<app.$("#todayCard .today").offsetHeight).toBe(true);
        expect(tam(app.$("#recapCard .tx"))<tam(app.$("#todayCard .tt"))).toBe(true);
        app.$$("#recapCard *").forEach(e=>{const [r,g,b]=app.w.getComputedStyle(e).color.match(/\d+/g).map(Number);expect(r>g+60&&r>b+60).toBe(false);});});
      limpia(app);});

    test("con una sesión a medias o sin cerrar, sigue debajo; y guardar la de la semana pasada la pone al día",async app=>{
      const D=semanas({rp_session:{v:1,key:K,date:suma(SEM,6),startedAt:a("18:00",suma(SEM,6)),lastAt:a("18:50",suma(SEM,6)),stepi:0,src:"guided",log:{[PB]:[serie(a("18:50",suma(SEM,6)),20)]}}});
      await pon(app,D,"00:05",LUNES,()=>{expect(datos(app)).toContain("42 series");
        app.w.finishSession(K,"check");inicio(app);expect(datos(app)).toContain("43 series (+7)");});
      const H=semanas({rp_session:{v:1,key:K,date:LUNES,startedAt:a("18:00",LUNES),lastAt:a("18:10",LUNES),stepi:0,src:"guided",log:{[PB]:[serie(a("18:10",LUNES))]}}});
      await pon(app,H,"18:12",LUNES,()=>{expect(app.texto("#todayCard .kick")).toBe("En curso");expect(datos(app)).toContain("42 series");});
      limpia(app);});

    /* HU-137: decia «Esta semana: 0 de 3» y parecia que no habia contado */
    test("cerrado el lunes el que quedó abierto el domingo, el final dice cómo quedó la semana pasada, y que cuenta ahí",async app=>{
      const DO=suma(SEM,6),dn=t=>app.texto("#guided .donest"),cierraEl=async(D,n,dia,h)=>{let t="";await pon(app,D,h||"09:00",dia,async()=>{const l=app.w.effList(K);D.rp_checks={[D.rp_session.date]:{[K]:Object.fromEntries(l.slice(0,n||l.length).map(id=>[id,true]))}};app.w.jset("rp_checks",D.rp_checks);
          app.w.openFinish(D.rp_session.date===dia?undefined:K);if(D.rp_session.date===dia)app.ev("curRoutine='"+K+"'");app.w.confirmFinish();t=[dn(),app.$("#guided .done").textContent.replace(/\s+/g," ")];});await app.espera(40);return t;},
        abre=(f,o)=>{const D=semanas(Object.assign({rp_session:{v:1,key:K,date:f,startedAt:a("18:00",f),lastAt:a("18:50",f),stepi:0,src:"guided",log:{}}},o));D.rp_history=D.rp_history.filter(x=>x.key!=="gym_empuje");return D;};
      let [n,t]=await cierraEl(abre(DO),0,LUNES);expect(n).toBe("Semana pasada: 3 de 3");expect(t).toContain("Cuenta para la semana en que lo hiciste.");expect(t).not.toContain("Esta semana");
      /* a medias no suma alli tampoco; de hace dos semanas, cual es; y la de hoy, como siempre */
      [n,t]=await cierraEl(abre(DO),2,LUNES);expect(n).toBe("Semana pasada: 2 de 3");expect(t).toContain("A medias: no suma en la semana.");expect(t).not.toContain("Cuenta para");
      [n,t]=await cierraEl(abre(suma(ANTES,6)),0,LUNES);expect(n).toBe("Semana del "+app.w.dmLabel(ANTES)+": 3 de 3");expect(t).toContain("Cuenta para la semana en que lo hiciste.");
      [n,t]=await cierraEl(abre(suma(LUNES,1)),0,suma(LUNES,2));expect(n).toBe("Esta semana: 1 de 3");expect(t).not.toContain("Cuenta para");
      limpia(app);});

    test("con la app abierta el domingo por la noche, al pasar la medianoche sale la de la semana que acaba",async app=>{
      const vuelve=()=>app.doc.dispatchEvent(new app.w.Event("visibilitychange"));
      const D=semanas({rp_prefs:{goal:"masa",weekRecap:ANTES}});
      await pon(app,D,"23:55","2026-10-11",()=>expect(tarjetaSem(app)).toBe(null));
      await alas(app,"00:05",()=>{vuelve();expect(datos(app)).toContain("3 de 3 entrenos");},LUNES);
      limpia(app);});

    test("exportar → importar conserva weekRecap con el resto de rp_prefs, y la tarjeta sigue cerrada",async app=>{
      const k=app.w.masDias(app.w.wkKey(new Date()),-7),D=F.dueno();D.rp_prefs=Object.assign({},D.rp_prefs,{weekRecap:k,pesosDB:[8,10]});
      app.reiniciarMemoria();app.sembrar(D);inicio(app);expect(tarjetaSem(app)).toBe(null);
      const antes=app.foto(),n=app.w.__descargas.length;app.w.exportData();
      await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
      const t=app.w.__descargas[n].texto;localStorage.clear();const r=app.cargo();
      app.w.importData({files:[new app.w.File([t],"copia.json")],value:"copia.json"});await r;await app.listo();
      expect(app.foto().rp_prefs).toBe(antes.rp_prefs);
      expect(app.leer("rp_prefs").weekRecap).toBe(k);
      expect(tarjetaSem(app)).toBe(null);
      limpia(app);});

    test("dueño y madre, con datos de v35 sin weekRecap, rp_bw ni metas congeladas: sale sin la línea de peso y sin errores",async app=>{
      for(const [q,salud] of [["dueno",false],["madre",true]]){const D=F[q]();expect((D.rp_prefs||{}).weekRecap).toBe(undefined);
        delete D.rp_bw;delete D.rp_weekgoal;app.reiniciarMemoria();app.sembrar(D);await app.recargar();
        const k=app.w.masDias(app.w.wkKey(new Date()),-7),r=app.w.weekRecap(k),t=datos(app);
        expect([q,r.salud,r.peso]).toEqual([q,salud,null]);
        expect(t.indexOf("Semana pasada: ")).toBe(0);
        expect(t).not.toContain("peso medio");expect(t).not.toMatch(/NaN|undefined|null/);
        expect(/ (kg|t) en total/.test(t)).toBe(!salud);expect(/minutos/.test(t)).toBe(salud);
        if(salud)expect(t).not.toContain("se quedó");
        /* las series, contadas a mano del registro */
        const n=Object.values(D.rp_logs).flat().filter(x=>x.date>=k&&x.date<=suma(k,6)).reduce((s,x)=>s+x.sets.length,0);
        expect(r.series).toBe(n);}
      limpia(app);});

    test("a 320 px y con la letra al 200 % no se sale ni pisa «Quitar», que mide 44 px o más",async app=>{
      const ancho=app.frame.style.width,html=app.doc.documentElement;
      try{app.frame.style.width="320px";
        for(const D of [semanas(),enSalud()])for(const t of ["","200%"]){html.style.fontSize=t;
          await pon(app,D,"09:00",LUNES,()=>{const c=tarjetaSem(app);c.open=true;
            app.quieto();const l=app.$("#recapCard summary").getBoundingClientRect();expect([t,l.height>=44]).toEqual([t,true]);
            const x=equis(app).getBoundingClientRect(),r=app.w.document.createRange();r.selectNodeContents(app.$("#recapCard .tx"));
            const b=r.getBoundingClientRect(),caja=c.getBoundingClientRect();
            expect([t,html.scrollWidth<=320,c.scrollWidth<=c.clientWidth]).toEqual([t,true,true]);
            expect([t,x.width>=44&&x.height>=44,b.bottom<=x.top+1&&b.right<=caja.right+.5,x.right<=caja.right+.5&&x.top>=caja.top-.5&&x.bottom<=caja.bottom+.5]).toEqual([t,true,true,true]);});}}
      finally{html.style.fontSize="";app.frame.style.width=ancho;limpia(app);}});
  });

  /* ================= HU-32 ================= */
  escenario("HU-32 · el texto de la semana para compartir",F.vacio,()=>{
    const txt=(app,k)=>app.w.weekShareText(k||SEM);
    test("entrenos de la meta, minutos, series y récords, sin el peso corporal, y con las fechas de la semana",async app=>{
      for(const D of [semanas(),enSalud()])await pon(app,D,"09:00",LUNES,()=>{
        /* la tarjeta si dice el peso: es de quien la mira */
        expect(datos(app)).toContain("peso medio");
        expect(txt(app)).toBe("Mi semana, del 5 al 11 de octubre\n3 de 3 entrenos · 180 min · 42 series · 2 récords");
        /* dos meses en la misma semana */
        expect(txt(app,ANTES).split("\n")[0]).toBe("Mi semana, del 28 de septiembre al 4 de octubre");});
      limpia(app);});
    test("lo que no hubo no sale: ni «0 de 3», ni récords de más, ni undefined",async app=>{
      const solo=o=>Object.assign({rp_plan:["gym_empuje",null,"gym_tiron",null,"gym_pierna",null,null]},o),cab="Mi semana, del 5 al 11 de octubre\n";
      const casos=[
        [{rp_history:[ses("postura_movilidad",SEM,{dur:15}),ses("postura_movilidad",suma(SEM,1),{dur:15})]},"2 días de postura · 30 min"],
        [{rp_act:[{date:suma(SEM,1),tipo:"caminar",min:30,t:1}]},"30 min"],
        /* un tercio de la rutina no cuenta para la meta, y sin dur (v35) no hay minutos */
        [{rp_history:[ses("gym_empuje",SEM,{exDone:2,dur:undefined})]},"1 entreno a medias"],
        [{rp_logs:{press_banca_db:[reg(SEM,1,30,8)]}},"1 serie"]];
      for(const [o,t] of casos)await pon(app,solo(o),"09:00",LUNES,()=>expect(txt(app)).toBe(cab+t));
      await pon(app,solo({}),"09:00",LUNES,()=>expect(txt(app)).toBe(""));
      limpia(app);});
  });
})();
