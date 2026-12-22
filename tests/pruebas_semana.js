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

    test("con datos de v35: series sin hora, o la sesión del juego sinCerrar, y el historial de antes intacto",async app=>{
      /* sin t en ninguna serie, lastAt */
      const v35=abierta([null,null],{lastAt:a("18:30")});
      expect(await cierra(app,v35,"21:30")).toBe(32);
      expect(await cierra(app,v35,"18:45")).toBe(45);
      /* con hora solo en alguna, la que la tiene */
      expect(await cierra(app,abierta(["18:50",null]),"21:30")).toBe(52);
      const ses=Pruebas.conReloj(ZONA,iso("12:00"),F.sinCerrar),sinT=JSON.parse(JSON.stringify(ses));
      sinT.rp_session.log[PB].forEach(x=>{delete x.t;});
      expect(await cierra(app,ses,"12:00")).toBe(15);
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

  escenario("HU-34 · la sesión de hoy que quedó abierta",F.vacio,()=>{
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
      expect(app.texto("#finTitle")).toBe("Resumen de la sesión");
      expect(app.texto("#finBody .finhead")).toContain("· 52 min");
      expect(app.leer("rp_history")).toEqual([]);
      suelta(app);boton(app,"#finBody","Finalizar y guardar").click();
      expect(app.leer("rp_history").map(x=>[x.key,x.dur])).toEqual([[K,52]]);
      await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
      app.calma();boton(app,"#guided","Volver al inicio").click();
      await app.hasta(()=>app.activa()==="home",3000,"volver a Inicio");
      expect(tarjeta(app)).toContain("Listo por hoy");
      app.reiniciarMemoria();});

    test("un toque doble en «Guardar» no guarda ni descarta nada: solo abre la hoja",async app=>{
      await pinta(app,D(),"22:30",async()=>{const antes=app.foto();
        boton(app,"#todayCard","Guardar").click();
        expect(hoja(app)).toBe(true);
        app.$$("#finBody button").forEach(b=>b.click());
        expect(app.foto()).toEqual(antes);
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
        boton(app,"#finBody","Descartar sesión").click();
        await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
        expect(app.leer("rp_session")).toBe(null);
        expect(tarjeta(app)).not.toContain("Sin cerrar");
        expect(app.leer("rp_history")).toEqual([]);});});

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
            app.$$("#todayCard button").forEach(b=>expect([b.textContent.trim(),b.getBoundingClientRect().height>=44,b.scrollWidth<=b.clientWidth+1]).toEqual([b.textContent.trim(),true,true]));});}}
      finally{html.style.fontSize="";app.frame.style.width=ancho;app.reiniciarMemoria();app.sembrar({});app.w.renderHome();}});
  });
})();
