/* Humo de pantallas: con cada juego de datos se recorre Inicio, el detalle de
   una rutina, el modo guiado, Calendario, Progreso y Ajustes con las mismas
   funciones y botones que usa la persona, y se comprueba que se pinta algo.
   Cualquier error de la app durante el recorrido hace fallar la prueba. */
(function(){
  const F=Fixtures;
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};

  /* Calendario pinta el mes en curso. Los juegos de datos traen sesiones de
     ayer hacia atras: el dia 1 (y el 2 o el 3 si los anteriores no tocan
     entreno) el mes en curso aun no tiene ninguna, y se cuentan las del
     anterior. calShift(1) lo devuelve al mes en curso */
  function calendario(app,o){
    tab(app,"history");
    expect(app.activa()).toBe("history");
    const dias=app.$$("#histBody .calcell:not(.empty)").length;
    expect(dias>=28&&dias<=31).toBe(true);
    let marcados=app.$$("#histBody .calcell.has").length;
    if(o.conHistorial&&!marcados){app.w.calShift(-1);marcados=app.$$("#histBody .calcell.has").length;app.w.calShift(1);}
    expect(marcados>0).toBe(o.conHistorial);
    expect(app.$$("#histBody .calcell.istoday").length).toBe(1);
    /* el ultimo dia entrenado muestra su sesion y sus series */
    const h=app.leer("rp_history");
    if(h&&h.length){const p=h[0].date.split("/");app.w.calPick(p[2]+"-"+p[1]+"-"+p[0]);
      expect(app.$$("#histBody .dayblock").length).toBeGreaterThan(0);
      expect(app.texto("#histBody .dayblock")).toContain(h[0].name);}}

  function humo(nombre,semilla,o){
    escenario("Pantallas · "+nombre,semilla,()=>{
      test("Inicio: rutinas, tarjeta de hoy, semana y racha",app=>{
        expect(app.activa()).toBe("home");
        expect(app.$$("#routines .rcard").length).toBe(9);
        expect(app.texto("#todayCard").length).toBeGreaterThan(10);
        expect(app.$$("#weekCard .day").length).toBe(7);
        expect(app.texto("#stCount")).toMatch(/^\d+$/);
        expect(app.texto("#stWeek")).toMatch(/\d+ de \d+ esta semana/);
        expect(app.doc.documentElement.getAttribute("data-theme")).toBe(o.tema);
        expect(!!app.$("#copiaCard .bknag")).toBe(o.avisoCopia);
        if(o.hoy)expect(app.texto("#todayCard")).toContain(o.hoy);});
      test("detalle de rutina: un ejercicio por entrada de effList",app=>{
        app.$$("#routines .rcard").find(c=>c.getAttribute("onclick").indexOf("'"+o.rutina+"'")>=0).click();
        expect(app.activa()).toBe("routine");
        const filas=app.$$("#routine .exgroup .ex:not(.off)").map(e=>e.dataset.ex);
        expect(filas).toEqual(app.w.effList(o.rutina));
        expect(app.texto("#routine .subttl")).toContain(app.w.estMinutes(o.rutina)+" min");
        expect(app.$("#routCta button")).toBeTruthy();});
      test("modo guiado: arranca y el peso propuesto es el de suggestLoad",async app=>{
        app.$("#routCta button").click();
        /* HU-63: con otra rutina a medias hoy, Empezar pregunta antes; guardar
           la otra y empezar es un toque mas */
        if(o.aMedias){expect(app.$("#planov").classList.contains("show")).toBe(true);
          expect(app.texto("#planTitle")).toBe("Tienes "+o.aMedias+" a medias");
          app.$$("#planBody button").find(b=>b.textContent.indexOf("Guardar")>=0).click();}
        expect(app.activa()).toBe("guided");
        expect(app.$("#guided .gbtn.go")).toBeTruthy();
        app.w.startRoutine(o.cargado);
        expect(app.ev("steps[stepi].id")).toBe(o.cargado);
        const s=app.w.suggestLoad(o.cargado);
        /* sin historial en el gimnasio, por elegir (HU-101) */
        expect(app.texto("#lw")).toBe(s.w==null?"Elige":app.w.fmtC(s.w));
        expect(app.texto("#lr")).toBe(String(s.reps));
        /* el porque y el chip, en «Más» (HU-83) */
        if(s.why)expect(app.masTexto(".qwhy")).toContain(app.w.conComa(s.why));
        /* chip "Salto" (v36): con carga sale, salvo mancuernas con lista en
           Ajustes; pintarlo no escribe nada (datos de v35 sin rp_inc) */
        expect(!!app.abreMas().querySelector("#incchip")).toBe(o.chip);
        expect(app.leer("rp_inc")).toBe(null);await app.cierraMas();
        app.w.guidedSkipExercise();
        expect(app.ev("steps[stepi].id")).not.toBe(o.cargado);
        expect(app.texto("#guided").length).toBeGreaterThan(20);});
      test("modo guiado: el peso se muestra igual antes y despues de tocar + y −",
        app=>{app.w.startRoutine(o.cargado);if(app.ev("curW")==null)app.w.adjW(1);const a=app.texto("#lw");app.w.adjW(2.5);app.w.adjW(-2.5);
          expect(app.texto("#lw")).toBe(a);});
      /* un solo formato del peso: el de renderStep, solo el numero y con coma
         decimal (HU-66; la unidad va en el rotulo) */
      test("modo guiado: el peso tiene el mismo formato al pintar, con − y +, al escribirlo y al cambiar las series",app=>{
        app.w.startRoutine(o.cargado);
        const igual=()=>{const el=app.$("#lw");const c=app.ev("curW");expect([el.innerHTML,el.classList.contains("pide")]).toEqual([c==null?"Elige":app.w.fmtC(c),c==null]);};
        igual();
        app.w.adjW(2.5);igual();
        app.w.adjW(-2.5);igual();
        app.w.adjW(-2.5);igual();
        app.w.editNum("w");const i=app.$("#numin");i.value="7.5";i.dispatchEvent(new app.w.Event("blur"));
        expect(app.texto("#lw")).toBe("7,5");igual();
        app.w.gAdjSets(1);igual();
        expect(app.texto("#lw")).toBe("7,5");
        app.w.gResetSets();igual();});
      test("Calendario: mes pintado y dias con actividad",app=>calendario(app,o));
      test("Progreso: indice de fuerza, peso, musculos y constancia",app=>{
        tab(app,"progress");
        expect(app.activa()).toBe("progress");
        const t=app.progresoEntero().textContent.replace(/\s+/g," ");
        ["Índice de fuerza","Peso corporal","Medidas","Tus ejercicios hechos","Récords recientes"].filter(x=>o.conIndice||x!=="Tus ejercicios hechos").concat("Poner tu semana,28 días".split(",").find(x=>t.indexOf(x)>=0)||"la constancia").forEach(x=>expect(t).toContain(x));
        const i=app.w.goalPref()==="salud"?"#pgFuerza .pgv b":"#pgFuerza .hbig";
        expect(!!app.$(i)&&/^\d+$/.test(app.texto(i))).toBe(o.conIndice);
        if(o.progreso)o.progreso.forEach(x=>expect(t).toContain(x));});
      test("Ajustes: version, objetivo y mancuernas guardadas",app=>{
        app.ajuste();expect(app.activa()).toBe("settings");
        expect(app.texto('#setBody [data-t="objetivo"] .v')).toBe(o.objetivo);
        app.ajuste("acerca");expect(app.texto("#setBody")).toContain(app.ev("VERSION"));
        app.ajuste("material");expect(app.$("#pesosDB").value).toBe(o.pesos);
        app.ajuste("objetivo");expect(app.texto('#setBody [aria-pressed="true"] .bvn')).toBe(o.objetivo);
        app.ajuste("datos");expect(app.texto("#dataInfo")).toMatch(/Guardado: \d+ entrenos/);});
      test("volver a Inicio desde la barra",app=>{
        tab(app,"home");
        expect(app.activa()).toBe("home");
        expect(app.$$("#routines .rcard").length).toBe(9);});
    });
  }

  humo("sin datos",F.vacio,{tema:"light",rutina:"gym_empuje",cargado:"press_banca_db",avisoCopia:false,
    conHistorial:false,conIndice:false,pesos:"",objetivo:"Ganar músculo",chip:true});
  humo("dueño (gimnasio, masa)",F.dueno,{tema:"dark",rutina:"gym_tiron",cargado:"jalon_pecho",avisoCopia:true,
    conHistorial:true,conIndice:true,pesos:"",objetivo:"Ganar músculo",progreso:["Récords recientes","Series por músculo"],
    chip:true});
  humo("madre (casa, salud, 1-3 kg)",F.madre,{tema:"light",rutina:"salud_fuerza_a",cargado:"press_hombro_db",avisoCopia:false,
    conHistorial:true,conIndice:true,pesos:"1 2 3",objetivo:"Salud y mantenimiento",hoy:"En curso",chip:false,
    aMedias:"Casa — Fuerza B"});

  /* el mismo recorrido de Calendario con el reloj en un dia 1, cuando el mes
     en curso aun no tiene sesiones: los datos se generan como si hoy fuera el
     1 de octubre de 2026 y la app pinta con el reloj parado ahi */
  [["dueño",F.dueno],["madre",F.madre]].forEach(([nombre,juego])=>{
    const UNO="2026-10-01T10:00:00Z";
    escenario("Pantallas · Calendario el día 1 del mes ("+nombre+")",()=>Pruebas.conReloj("UTC",UNO,juego),()=>{
      test("mes pintado y dias con actividad tambien el dia 1",async app=>{
        await app.enZona("UTC",()=>{app.ev("calY=null;calM=null;calSel=null");
          expect(app.w.today()).toBe("2026-10-01");
          calendario(app,{conHistorial:true});
          app.ev("calY=null;calM=null;calSel=null");},UNO);});
    });
  });

  /* un descanso de 0 s ajustado por la persona: la serie siguiente entra sin
     pasar por la pantalla de descanso; sin el ajuste, el del programa sigue */
  escenario("Pantallas · descanso de 0 s ajustado",()=>({rp_doses:{postura_completa:{isometricos_cervicales:{rest:0}}}}),()=>{
    const aguante=app=>{
      app.$$("#routines .rcard").find(c=>c.getAttribute("onclick").indexOf("'postura_completa'")>=0).click();
      app.w.startRoutine("isometricos_cervicales");
      expect(app.ev("steps[stepi].label")).toBe("Mantén 1 de 3");
      app.w.afterAction();};
    test("modo guiado: tras el aguante entra la serie siguiente, sin descanso",app=>{
      aguante(app);
      expect(app.$("#guided .stage.isrest")).toBeFalsy();
      expect(app.ev("steps[stepi].label")).toBe("Mantén 2 de 3");
      app.reiniciarMemoria();});
    test("modo guiado: sin el ajuste vuelve el descanso del programa",app=>{
      app.sembrar({});tab(app,"home");
      aguante(app);
      expect(app.$("#guided .stage.isrest")).toBeTruthy();
      expect(app.ev("restR")).toBe(15);
      app.reiniciarMemoria();});
  });

  /* chip "Salto" (v36): de cuanto en cuanto sube cada maquina. jalon_pecho
     con el rango lleno a 40 kg: sin salto propone 42,5, que una maquina de 5
     en 5 no tiene */
  const lleno40=()=>{const t=F.momento(3,18,30).getTime();
    return {rp_logs:{jalon_pecho:[{date:F.fecha(3),k:"gym_tiron",t:t,sets:[0,1,2,3].map(i=>({w:40,reps:12,t:t+i*150000}))}]}};};
  const guiado=(app,k,id)=>{app.reiniciarMemoria();app.w.openRoutine(k);app.w.startRoutine(id);
    expect(app.ev("steps[stepi].id")).toBe(id);};
  const opciones=app=>app.$$("#incpick .mchip");
  /* el chip vive en «Más» (HU-83); el paso se repinta detras de la hoja */
  const elige=(app,txt)=>{app.abreMas();app.$("#incchip").click();opciones(app).find(b=>b.textContent===txt).click();};
  escenario("Pantallas · chip «Salto» del peso, en «Más»",Fixtures.largo(lleno40),()=>{
    test("en una máquina sale en «Más», se despliega y elegir 5 rehace la propuesta",app=>{
      guiado(app,"gym_tiron","jalon_pecho");
      expect(app.texto("#lw")).toBe("42,5");
      const chip=app.abreMas().querySelector("#incchip");
      expect(chip).toBeTruthy();
      expect(app.texto("#incchip")).toBe("¿De a cuánto sube?");
      expect([chip.tagName,chip.getAttribute("aria-expanded"),chip.getAttribute("aria-controls")]).toEqual(["BUTTON","false","incpick"]);
      expect(app.$("#incpick").hidden).toBe(true);
      chip.click();
      expect(app.$("#incpick").hidden).toBe(false);
      expect(chip.getAttribute("aria-expanded")).toBe("true");
      expect(opciones(app).map(b=>b.textContent)).toEqual(["1","2","2,5","4,5","5","7","10"]);
      expect(opciones(app).every(b=>b.getAttribute("aria-pressed")==="false")).toBe(true);
      opciones(app)[4].click();
      expect(app.leer("rp_inc")).toEqual({jalon_pecho:5});
      expect(app.texto("#incchip")).toBe("Sube de a 5 kg");
      expect(app.$("#incpick").hidden).toBe(true);
      /* repintar no pierde el foco del teclado */
      expect(app.doc.activeElement.id).toBe("incchip");
      expect(opciones(app).filter(b=>b.getAttribute("aria-pressed")==="true").map(b=>b.textContent)).toEqual(["5"]);
      /* 5 sobre 40 pasa del 10 %: mismo peso y rango estirado */
      expect([app.texto("#lw"),app.texto("#lr")]).toEqual(["40","14"]);
      expect(app.texto("#masBody .qwhy")).toContain("El siguiente peso que existe (45 kg)");
      expect(app.texto("#masBody .warmup")).toContain("1×10 con 20 kg · 1×5 con 25 kg");
      /* los botones van por la escala de la maquina */
      const [menos,mas]=app.$$("#guided .logrow .stepper:first-child .sq");
      mas.click();expect(app.ev("curW")).toBe(45);
      menos.click();menos.click();expect(app.ev("curW")).toBe(35);
      mas.click();expect(app.ev("curW")).toBe(40);
      /* tocar el marcado lo quita y vuelve la propuesta de siempre */
      elige(app,"5");
      expect(app.leer("rp_inc")).toEqual({});
      expect(app.texto("#incchip")).toBe("¿De a cuánto sube?");
      expect([app.texto("#lw"),app.texto("#lr")]).toEqual(["42,5","8"]);
      app.reiniciarMemoria();});
    test("lo tecleado no se redondea: 42,5 con salto 5 se registra y se guarda tal cual",async app=>{
      app.sembrar(Object.assign(lleno40(),{rp_inc:{jalon_pecho:5}}));
      guiado(app,"gym_tiron","jalon_pecho");
      expect(app.texto("#lw")).toBe("40");
      app.w.editNum("w");
      const i=app.$("#numin");i.value="42.5";
      i.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Enter"}));
      expect(app.ev("curW")).toBe(42.5);
      expect(app.texto("#lw")).toBe("42,5");
      /* cambiar el salto despues tampoco lo pisa */
      elige(app,"10");
      expect(app.leer("rp_inc")).toEqual({jalon_pecho:10});
      expect(app.texto("#lw")).toBe("42,5");
      await app.cierraMas();app.w.logSet();
      await app.hasta(()=>{const s=app.leer("rp_session");return s&&s.log.jalon_pecho;},3000,"la serie en rp_session");
      expect(app.leer("rp_session").log.jalon_pecho.map(x=>x.w)).toEqual([42.5]);
      app.w.finishSession("gym_tiron","guided");
      expect(app.leer("rp_logs").jalon_pecho.slice(-1)[0].sets.map(x=>x.w)).toEqual([42.5]);
      app.reiniciarMemoria();});
    test("no sale sin carga ni en mancuernas con lista en Ajustes; en mancuernas sin lista, sí",app=>{
      app.sembrar({rp_prefs:{pesosDB:[1,2,3]}});
      guiado(app,"salud_fuerza_a","press_hombro_db");
      const hay=q=>app.mas(q);
      expect(app.$("#lw")).toBeTruthy();
      expect(hay("#incchip")).toBe(null);expect(hay("#incpick")).toBe(null);
      /* sin carga: ni peso ni chip */
      guiado(app,"gym_empuje","wall_angels");
      expect(app.$("#lw")).toBe(null);expect(hay("#incchip")).toBe(null);expect(hay("#incpick")).toBe(null);
      guiado(app,"salud_fuerza_a","flexiones_pared");
      expect(app.$("#lr")).toBeTruthy();
      expect(app.$("#lw")).toBe(null);expect(hay("#incchip")).toBe(null);
      /* la misma mancuerna sin lista (gimnasio): el chip sale */
      app.sembrar({});
      guiado(app,"salud_fuerza_a","press_hombro_db");
      expect(hay("#incchip")).toBeTruthy();
      expect(app.leer("rp_inc")).toBe(null);
      app.reiniciarMemoria();});
    /* HU-08 con HU-07: los gemelos son de maquina en el gimnasio y de
       mancuerna en casa. Con la lista de Ajustes, en casa no sale el chip y el
       salto guardado en el gimnasio no toca ni la propuesta ni los -/+ */
    test("gemelos con salto guardado: en el gimnasio el chip sale y manda; en casa con la lista, no",app=>{
      const datos=inc=>Object.assign({rp_prefs:{pesosDB:[1,2,3]},rp_extras:{salud_fuerza_a:["elevacion_pantorrilla"]}},
        inc?{rp_inc:{elevacion_pantorrilla:5}}:{});
      const masUno=()=>{app.$$("#guided .logrow .stepper:first-child .sq")[1].click();return app.ev("curW");};
      app.sembrar(datos(true));
      guiado(app,"gym_empuje","elevacion_pantorrilla");
      expect(app.masTexto("#incchip")).toBe("Sube de a 5 kg");
      expect(app.texto("#lw")).toBe("Elige");
      expect([masUno(),masUno()]).toEqual([5,10]);
      guiado(app,"salud_fuerza_a","elevacion_pantorrilla");
      expect(app.$("#lw")).toBeTruthy();
      expect(app.mas("#incchip")).toBe(null);expect(app.mas("#incpick")).toBe(null);
      expect(app.texto("#lw")).toBe("2");
      const conSalto=masUno();
      /* lo mismo que sin el salto guardado */
      app.sembrar(datos(false));
      guiado(app,"salud_fuerza_a","elevacion_pantorrilla");
      expect(app.texto("#lw")).toBe("2");
      expect(masUno()).toBe(conSalto);
      expect(app.leer("rp_inc")).toBe(null);
      app.reiniciarMemoria();});
  });

  /* ---- HU-11: una sola racha, la de semanas cumplidas (weekStats) ----
     Se termina una rutina entera y se leen Inicio, la pantalla de fin,
     «Listo por hoy», Progreso y Ajustes. rp_streak se sigue guardando; su total
     ya no sale en la pantalla de fin (HU-129). */
  const DIAS_SEGUIDOS=/d[ií]as? seguid[oa]s?/i;
  const semanas=n=>n+" "+(n===1?"semana cumplida":"semanas cumplidas");
  const sesiones=n=>n+" "+(n===1?"entreno":"entrenos");
  /* «R semanas cumplidas · mejor M»; sin ninguna semana cumplida, sin «mejor 0» */
  const conMejor=w=>semanas(w.racha)+(w.mejor?" · mejor "+w.mejor:"");
  /* sin series apuntadas no hay con que volver (HU-129): «Mejor racha: M semanas», o ninguna linea si M es 0 */
  const pieFin=w=>w.mejor?["Mejor racha: "+w.mejor+" "+(w.mejor===1?"semana":"semanas")]:[],pieDe=app=>app.$$("#guided .donesub").map(e=>e.textContent.trim());
  /* lunes de esta semana a medianoche local. Primero el dia y despues la
     hora: con setHours(0) antes, un dia sin medianoche (el cambio de hora de
     Santiago de Chile, el 6 de septiembre de 2026) quedaba a la 01:00 y
     setDate llevaba esa hora al lunes, dejando fuera su primera hora */
  const lunes=()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));d.setHours(0,0,0,0);return d;};
  /* «Tu historial», con la constancia (HU-81) */
  const bloque=(app,titulo)=>{expect(titulo).toBe("Tu historial");return app.texto("#pgHistorial");};
  /* las lineas de «Tu historial», partidas por sus <br> */
  const historial=app=>{const g=app.$("#pgHistorial");
    return g?g.innerHTML.split(/<br\s*\/?>/).map(x=>x.replace(/<[^>]*>/g,"").trim()):[];};
  /* cuenta aparte de la linea de postura: dias distintos desde el lunes con
     alguna rutina que no esta en GYMKEYS */
  function diasPostura(app){const G=app.ev("GYMKEYS"),desde=lunes(),dias={};
    (app.leer("rp_history")||[]).forEach(h=>{const d=new Date(h.iso);if(G.indexOf(h.key)<0&&d>=desde)dias[F.ds(d)]=1;});
    return Object.keys(dias).length;}
  /* termina k con todos sus ejercicios marcados, como quien cierra la lista.
     Si ya hay pantalla de fin no termina otra (salvo que se pida otra sesion),
     pero vuelve a ella: una prueba anterior pudo dejar otra pestana delante,
     y medir la pantalla de fin escondida no mide nada */
  function terminar(app,k,otra){if(!otra&&app.$("#guided .done")){app.w.show("guided");return;}
    app.w.openRoutine(k);app.w.effList(k).forEach(id=>app.w.markCheck(k,id,true));
    app.w.show("guided");app.w.finish();
    expect(app.texto("#guided")).toContain("Completada");}

  function racha(nombre,semilla,o){
    escenario("Racha única · "+nombre,semilla,()=>{
      let antes=null,total=0;
      test("Inicio, pantalla de fin y Progreso no hablan de días seguidos",app=>{
        antes=app.w.weekStats();total=app.leer("rp_streak").total;
        expect(app.texto("#home")).not.toMatch(DIAS_SEGUIDOS);
        terminar(app,o.rutina);
        expect(app.texto("#guided")).not.toMatch(DIAS_SEGUIDOS);
        tab(app,"home");
        expect(app.texto("#todayCard")).toContain("Listo por hoy");
        expect(app.texto("#home")).not.toMatch(DIAS_SEGUIDOS);
        tab(app,"progress");
        expect(app.progresoEntero().textContent).not.toMatch(DIAS_SEGUIDOS);});
      test("pantalla de fin: «Esta semana: N de M» con N y M de weekStats()",app=>{
        terminar(app,o.rutina);const w=app.w.weekStats(),s=app.leer("rp_streak");
        /* la rutina terminada entera cuenta para la semana */
        expect(w.hechas).toBe(antes.hechas+1);
        expect(app.texto("#guided .donest")).toBe("Esta semana: "+w.hechas+" de "+w.goal);
        expect(app.$("#guided .donest svg")).toBeTruthy();
        /* «Semana cumplida» solo en la sesion que la cumple */
        expect(!!app.$("#guided .doneok")).toBe(w.semanaOK&&!antes.semanaOK);
        if(w.semanaOK)expect(app.texto("#guided .doneok")).toBe("Semana cumplida · "+w.racha+" "+(w.racha===1?"seguida":"seguidas"));
        /* el total de sesiones se sigue guardando en rp_streak, una mas que antes, y aqui no se dice */
        expect(s.total).toBe(total+1);
        expect(pieDe(app)).toEqual(pieFin(w));expect(app.texto("#guided")).not.toMatch(/en total/);});
      test("pantalla de fin a 320 px con la letra un 30 % mayor: «N de M» no se parte",async app=>{
        terminar(app,o.rutina);
        const f=app.frame,ancho=f.style.width,r=app.doc.documentElement.style,
          grande={"--t-display":"39px","--t-title":"28.6px","--t-base":"18.2px","--t-sm":"16.25px","--t-xs":"14.3px"};
        try{f.style.width="320px";Object.keys(grande).forEach(k=>r.setProperty(k,grande[k]));
          await app.espera(50);
          /* la pantalla de fin delante: escondida mide 0 y todo pasaria */
          expect(app.activa()).toBe("guided");
          const n=app.$("#guided .donest .n"),fs=parseFloat(app.w.getComputedStyle(n).fontSize);
          expect(fs).toBe(39);
          expect(n.getBoundingClientRect().height).toBeGreaterThan(fs*0.8);
          expect(n.getBoundingClientRect().width).toBeGreaterThan(0);
          /* una sola linea: con «2 de» arriba y «3» abajo mide el doble */
          expect(n.getBoundingClientRect().height).toBeLessThan(fs*1.6);
          expect(app.$("#guided .donest").getBoundingClientRect().right).not.toBeGreaterThan(320);
          expect(app.doc.documentElement.scrollWidth).not.toBeGreaterThan(320);
        }finally{f.style.width=ancho;Object.keys(grande).forEach(k=>r.removeProperty(k));}});
      test("«Listo por hoy», Inicio, «Tu historial» y Ajustes: racha y mejor de weekStats()",app=>{
        terminar(app,o.rutina);tab(app,"home");const w=app.w.weekStats();
        /* HU-106: con cero semanas cumplidas, debajo de «Listo por hoy» no se dice */
        expect(app.texto("#todayCard .mt").replace(/\s+/g," ").trim()).toBe("Completaste "+app.ev("ROUTINES")[o.rutina].name+(w.racha?" · "+conMejor(w):""));
        expect(app.texto("#stCount")).toBe(String(w.racha));
        expect(app.texto("#stCountL")).toBe(semanas(w.racha).replace(/^\d+ /,""));
        tab(app,"progress");
        const h=bloque(app,"Tu historial");
        expect(h).toContain(conMejor(w));
        if(!w.mejor)expect(h).not.toContain("mejor");
        expect(h).toContain(sesiones(app.leer("rp_streak").total));
        app.ajuste("datos");
        expect(app.texto("#dataInfo")).toContain("racha "+w.racha+" "+(w.racha===1?"semana":"semanas"));});
      test(o.salud?"objetivo salud: sale «Postura: N de 7 días esta semana»":"objetivo masa: no sale la línea de postura",app=>{
        tab(app,"home");
        expect(app.$("#stPost").hidden).toBe(!o.salud);
        if(o.salud)expect(app.texto("#stPost")).toBe("Postura: "+diasPostura(app)+" de 7 días esta semana");
        else expect(app.texto(".streak")).not.toContain("Postura");
        app.reiniciarMemoria();});
    });
  }
  racha("gimnasio, masa (Fixtures.dueno)",F.dueno,{rutina:"gym_empuje",salud:false});
  racha("casa, salud (Fixtures.madre)",F.madre,{rutina:"salud_fuerza_b",salud:true});

  /* los juegos con una sesion de hoy a medias la empiezan hoy, tambien si las
     pruebas corren entre las 00:00 y las 00:25 (UTC en la CI): si empezara
     ayer, al terminarla la app la apuntaria en ayer y las pruebas de racha
     de madre fallarian */
  escenario("Juegos de datos · sesión de hoy pasada la medianoche",F.vacio,()=>{
    [["madre",F.madre],["aMedias",F.aMedias]].forEach(([nombre,juego])=>{
      ["2026-11-02T00:05:00Z","2026-11-02T00:19:00Z","2026-11-02T12:00:00Z"].forEach(ahora=>{
        test(nombre+" a las "+ahora.slice(11,16)+" (UTC): rp_session empieza hoy y no despues de ahora",()=>{
          const s=Pruebas.conReloj("UTC",ahora,juego).rp_session;
          expect(s.date).toBe("2026-11-02");
          expect(new Date(s.startedAt).toISOString().slice(0,10)).toBe("2026-11-02");
          expect(s.startedAt<=Date.parse(ahora)).toBe(true);});});});
  });

  /* el juego de gimnasio con todas sus sesiones completas (todas cuentan)
     y la meta una por encima de lo hecho esta semana: la rutina que se
     termina en la prueba es la que la cumple, sea el dia que sea */
  function alBorde(){const D=F.dueno(),desde=lunes();
    D.rp_history.forEach(h=>{h.exTotal=h.exDone;});
    const n=D.rp_history.filter(h=>h.key.indexOf("gym_")===0&&new Date(h.iso)>=desde).length;
    D.rp_plan=["gym_empuje","gym_tiron","gym_pierna","gym_empuje","gym_tiron","gym_pierna","gym_empuje"].map((v,i)=>i<=n?v:null);
    return D;}
  escenario("Racha única · la sesión que cumple la semana",alBorde,()=>{
    let antes=null;
    test("al terminar: «Esta semana: M de M» y «Semana cumplida · R seguidas» con R de weekStats()",app=>{
      antes=app.w.weekStats();
      expect(antes.semanaOK).toBe(false);
      expect(antes.hechas).toBe(antes.goal-1);
      expect(app.texto("#stCount")).toBe(String(antes.racha));
      terminar(app,"gym_empuje");
      const w=app.w.weekStats();
      expect([w.hechas,w.goal,w.semanaOK]).toEqual([antes.goal,antes.goal,true]);
      /* la semana cumplida suma ya, no el lunes que viene */
      expect(w.racha).toBe(antes.racha+1);
      expect(app.texto("#guided .donest")).toBe("Esta semana: "+w.goal+" de "+w.goal);
      expect(app.texto("#guided .doneok")).toBe("Semana cumplida · "+w.racha+" "+(w.racha===1?"seguida":"seguidas"));});
    test("Inicio, «Listo por hoy», Progreso y Ajustes dicen la misma cifra que la pantalla de fin",app=>{
      const w=app.w.weekStats();tab(app,"home");
      expect(app.texto("#stCount")).toBe(String(w.racha));
      expect(app.texto("#stWeek")).toBe(w.goal+" de "+w.goal+" esta semana");
      expect(app.texto("#todayCard")).toContain(semanas(w.racha)+" · mejor "+w.mejor);
      tab(app,"progress");
      expect(bloque(app,"Tu historial")).toContain(semanas(w.racha)+" · mejor "+w.mejor);
      app.ajuste("datos");
      expect(app.texto("#dataInfo")).toContain("racha "+w.racha+" "+(w.racha===1?"semana":"semanas"));
      expect(w.mejor).not.toBeLessThan(w.racha);
      app.reiniciarMemoria();});
    test("ya cumplida, otra de fuerza o una de postura esa semana no repiten «Semana cumplida»",app=>{
      const w0=app.w.weekStats();
      expect(w0.semanaOK).toBe(true);
      terminar(app,"gym_tiron",true);
      let w=app.w.weekStats();
      expect([w.hechas,w.racha]).toEqual([w0.hechas+1,w0.racha]);
      expect(app.texto("#guided .donest")).toBe("Esta semana: "+w.hechas+" de "+w.goal);
      expect(app.$("#guided .doneok")).toBeFalsy();
      expect(pieDe(app)).toEqual(pieFin(w));expect(w.mejor).toBeGreaterThan(0);
      terminar(app,"postura_movilidad",true);
      w=app.w.weekStats();
      expect(w.hechas).toBe(w0.hechas+1);
      expect(app.$("#guided .doneok")).toBeFalsy();
      app.reiniciarMemoria();});
  });

  /* la primera sesion, sin ninguna semana cumplida: nada de «mejor 0» ni de
     «Mejor racha: 0 semanas», y los plurales en singular donde toca */
  escenario("Racha única · primera sesión (Fixtures.vacio)",F.vacio,()=>{
    test("pantalla de fin: «Esta semana: 1 de 3» y ni racha ni total debajo",app=>{
      terminar(app,"gym_empuje");const w=app.w.weekStats();
      expect([w.hechas,w.goal,w.racha,w.mejor]).toEqual([1,3,0,0]);
      expect(app.texto("#guided .donest")).toBe("Esta semana: 1 de 3");
      expect(app.$("#guided .doneok")).toBeFalsy();
      expect(pieDe(app)).toEqual([]);
      expect(app.texto("#guided")).not.toMatch(/mejor|0 semanas|en total/i);});
    test("«Listo por hoy», «Tu historial» y Ajustes: sin «mejor 0» y con «1 sesión»",app=>{
      terminar(app,"gym_empuje");tab(app,"home");
      expect(app.texto("#todayCard .mt").trim()).toBe("Completaste Empuje");
      tab(app,"progress");
      const h=historial(app);
      expect(h.slice(0,2)).toEqual(["0 semanas cumplidas","1 entreno de fuerza"]);
      expect(h[2]).toMatch(/^\d+ series registradas$/);
      app.ajuste("datos");
      expect(app.texto("#dataInfo")).toBe("Guardado: 1 entreno · 1 en historial · racha 0 semanas.");});
    test("«Tu historial» con una sola serie registrada: «1 serie registrada»",app=>{
      app.sembrar({rp_logs:{press_banca_db:[{date:F.fecha(0),sets:[{w:30,reps:8}],k:"gym_empuje",t:1}]}});
      tab(app,"progress");
      expect(historial(app)[2]).toBe("1 serie registrada");
      app.reiniciarMemoria();});
  });

  /* la mejor racha en pantalla con cifras contadas a mano, no leidas de
     weekStats(): Fixtures.cambioHora con el reloj el miercoles 4 de noviembre
     de 2026, en Madrid (cambios de hora el 29 de marzo y el 25 de octubre) y
     en Santiago de Chile (el 5 de abril). Antes salia «mejor 4» y «mejor 5». */
  ["Europe/Madrid","America/Santiago"].forEach(zona=>{
    escenario("Racha única · mejor racha que cruza cambios de hora ("+zona+")",F.cambioHora,()=>{
      test("Inicio, «Listo por hoy», pantalla de fin, Progreso y Ajustes: mejor 8",async app=>{
        await app.enZona(zona,()=>{
          tab(app,"home");
          expect(app.texto("#stCount")).toBe("3");
          expect(app.texto("#stWeek")).toBe("2 de 3 esta semana");
          expect(app.texto("#todayCard")).toContain("Listo por hoy");
          expect(app.texto("#todayCard")).toContain("3 semanas cumplidas · mejor 8");
          tab(app,"progress");
          expect(bloque(app,"Tu historial")).toContain("3 semanas cumplidas · mejor 8");
          /* el viernes de esta semana se adelanta: es la sesion que la cumple */
          terminar(app,"gym_pierna");
          expect(app.texto("#guided .donest")).toBe("Esta semana: 3 de 3");
          expect(app.texto("#guided .doneok")).toBe("Semana cumplida · 4 seguidas");
          expect(pieDe(app)).toEqual(["Mejor racha: 8 semanas"]);
          tab(app,"home");
          expect(app.texto("#stCount")).toBe("4");
          expect(app.texto("#todayCard")).toContain("4 semanas cumplidas · mejor 8");
          tab(app,"progress");
          expect(bloque(app,"Tu historial")).toContain("4 semanas cumplidas · mejor 8");
          app.ajuste("datos");
          expect(app.texto("#dataInfo")).toContain("racha 4 semanas");
        },"2026-11-04T12:30:00Z");
        app.reiniciarMemoria();});
    });
  });

  /* objetivo salud con postura y cuello esta semana (dos el mismo dia), una
     de postura de la semana pasada y una de fuerza hoy: ninguna de esas dos
     ultimas entra en la linea */
  function conPostura(){const D=F.madre(),dl=(new Date().getDay()+6)%7,p2=x=>String(x).padStart(2,"0");
    const e=(key,n)=>{const d=F.momento(n,0,30);
      return {key:key,name:key,iso:d.toISOString(),day:"",date:p2(d.getDate())+"/"+p2(d.getMonth()+1)+"/"+d.getFullYear(),time:"00:30"};};
    D.rp_history=D.rp_history.concat([e("postura_movilidad",0),e("cuello_rostro",0),e("salud_fuerza_a",0),
      e("postura_completa",dl),e("postura_movilidad",dl+1)]).sort((a,b)=>a.iso<b.iso?1:-1);
    return D;}
  escenario("Racha única · objetivo salud con postura esta semana",conPostura,()=>{
    test("«Postura: N de 7 días esta semana» cuenta días, no sesiones, y solo rutinas fuera de GYMKEYS",app=>{
      const dl=(new Date().getDay()+6)%7,n=dl===0?1:2;
      expect(diasPostura(app)).toBe(n);
      expect(app.$("#stPost").hidden).toBe(false);
      expect(app.texto("#stPost")).toBe("Postura: "+n+" de 7 días esta semana");
      /* la de fuerza de hoy va a la meta de la semana, no a la postura (las
         de casa de esta semana no llegan al 60 % y no cuentan) */
      expect(app.w.weekStats().hechas).toBe(1);});
    test("al cambiar a «Ganar músculo» la línea se va, y vuelve con salud",app=>{
      app.w.setGoalPref("masa");tab(app,"home");
      expect(app.$("#stPost").hidden).toBe(true);
      expect(app.texto(".streak")).not.toContain("Postura");
      app.w.setGoalPref("salud");tab(app,"home");
      expect(app.$("#stPost").hidden).toBe(false);
      expect(app.texto("#stPost")).toContain(" de 7 días esta semana");});
  });

  /* v36: aviso de pendientes al final del guiado con datos guardados por v35,
     cuyo rp_session no trae saltados ni repaso */
  const paso=app=>app.ev("steps[stepi].id");
  function hastaElFinal(app){const v=[];for(let n=0;n<300&&!app.$("#guided .done");n++){
      if(v[v.length-1]!==paso(app))v.push(paso(app));app.w.advance();}return v;}
  const enAviso=app=>app.$$("#guided .finlist [data-ex]").map(e=>e.dataset.ex);

  escenario("Pantallas · pendientes con la sesión de v35 del juego madre",F.madre,()=>{
    const K="salud_fuerza_b";
    /* HU-62: el paso guardado (la primera serie del peso muerto, sin series)
       no esta a mitad de un ejercicio; el remo si, con una serie de las suyas y
       sin visto: "Continuar" lo termina antes que empezar otro */
    test("Continuar sigue por el que quedó con una serie de dos y conserva las series de la sesión de v35",app=>{
      const s=app.leer("rp_session");
      expect([s.key,s.stepi,s.saltados,s.repaso]).toEqual([K,6,undefined,undefined]);
      app.w.openRoutine(K);app.$("#routCta .btn:not(.sec)").click();
      expect(app.activa()).toBe("guided");
      expect([paso(app),app.ev("steps[stepi].setNo")]).toEqual(["remo_db",2]);
      expect(app.ev("sessionLog").remo_db.length).toBe(1);});
    test("recargar en el guiado retoma el mismo paso",async app=>{
      await app.recargar();
      expect(app.activa()).toBe("guided");
      expect([paso(app),app.ev("steps[stepi].setNo")]).toEqual(["remo_db",2]);
      expect(app.ev("sessionLog").remo_db.length).toBe(1);});
    /* HU-93: Casa B lleva el equilibrio desde v49; la sesión de v35 se empezó sin él */
    test("empezando por el peso muerto, al final avisa de los que faltan; 'Hacerlos ahora' los recorre y cierra con todo",app=>{
      app.w.startRoutine("peso_muerto_rumano_db");expect(app.ev("stepi")).toBe(10);
      hastaElFinal(app);
      expect(enAviso(app)).toEqual(["extension_toracica","banda_pull_apart","equilibrio_unipodal","remo_banda"]);
      expect(app.texto("#guided h2")).toBe("Te faltan 4 ejercicios");
      app.$("#guided .gbtn.go").click();
      expect(hastaElFinal(app)).toEqual(["extension_toracica","banda_pull_apart","equilibrio_unipodal","remo_banda"]);
      expect(app.texto("#guided .done .mut")).toMatch(/^Completada/);
      const h=app.leer("rp_history")[0];
      expect([h.key,h.exDone,h.exTotal]).toEqual([K,13,13]);
      const r=app.leer("rp_logs").remo_db.slice(-1)[0];
      expect([r.date,r.sets.length]).toEqual([F.fecha(0),1]);
      expect(app.leer("rp_session")).toBe(null);
      app.reiniciarMemoria();});
  });

  escenario("Pantallas · pendientes tras rescatar la sesión de v35 del juego sinCerrar",Fixtures.largo(F.sinCerrar),()=>{
    test("la de ayer se rescata con la hoja y el guiado de hoy avisa y guarda a medias",async app=>{
      expect(app.texto("#finTitle")).toBe("Entreno sin cerrar");
      const s=app.leer("rp_session");expect([s.saltados,s.repaso]).toEqual([undefined,undefined]);
      app.ev("confirmFinish()");await app.espera(100);
      expect(app.leer("rp_session")).toBe(null);
      expect(app.leer("rp_history").length).toBe(1);
      const l=app.w.effList("gym_empuje");app.w.openRoutine("gym_empuje");app.w.startRoutine(l[3]);
      hastaElFinal(app);
      expect(enAviso(app)).toEqual(l.slice(0,3));
      app.$("#guided .gbtn.sec").click();
      expect(app.texto("#guided .done .mut")).toBe("Guardada · 11 de 14 ejercicios");
      expect(app.leer("rp_history").length).toBe(2);
      app.reiniciarMemoria();});
    test("sin pasar por la hoja, empezar el guiado la cierra sola con su fecha y sigue",async app=>{
      await app.arrancar(F.sinCerrar);
      /* la hoja de rescate sale al arrancar; se cierra sin elegir */
      expect(app.$("#finov").classList.contains("show")).toBe(true);
      app.w.closeFinish();await app.hasta(()=>!app.$("#finov").classList.contains("show"),3000,"que se cierre la hoja");
      app.w.openRoutine("gym_empuje");app.w.startRoutine();
      const h=app.leer("rp_history");
      expect(h.length).toBe(1);expect(app.w.ds(new Date(h[0].iso))).toBe(F.fecha(1));
      /* HU-63: la de ayer se cierra al entrar, pero la de hoy no nace hasta
         lo primero que se registra. Saltar no registra nada: el saltado vive
         en memoria y entra en rp_session con el visto del siguiente */
      expect(app.leer("rp_session")).toBe(null);
      expect(app.ev("stepi")).toBe(0);
      app.w.guidedSkipExercise();
      expect(app.ev("sessSaltados")).toEqual(["caminadora"]);
      const seg=paso(app);for(let n=0;n<300&&paso(app)===seg;n++)app.w.advance();
      const s=app.leer("rp_session");
      expect([s.date,s.saltados]).toEqual([F.fecha(0),["caminadora"]]);
      hastaElFinal(app);
      expect(app.$("#guided .finlist")).toBe(null);
      expect(app.texto("#guided .done .mut")).toMatch(/^Completada/);
      expect([app.leer("rp_history")[0].exDone,app.leer("rp_history")[0].exTotal]).toEqual([13,14]);
      app.reiniciarMemoria();});
  });

  /* Borrar una serie (HU-54): las zonas de toque de la fila y el aviso.
     La zona se mide como la ve el dedo: elementFromPoint ve los
     pseudo-elementos que agrandan un control y lo que otro tapa encima. */
  function conSerie(){const ini=F.inicio(20);
    return {rp_session:{v:1,key:"gym_empuje",date:F.fecha(0),startedAt:ini,lastAt:ini,stepi:0,src:"guided",
      log:{press_banca_db:[{w:122.5,reps:12,t:ini+60000,rir:3},{w:22.5,reps:8,t:ini+240000},{w:22.5,reps:7,t:ini+420000,rir:0}]}}};}
  /* la serie 1 con su record, como lo pinta HU-10 */
  function conRecord(){const s=conSerie();s.rp_session.pr=[{id:"press_banca_db",w:122.5,reps:12,lvl:2,i:0,kind:"Peso máximo"}];return s;}
  function abrir(app,semilla){app.w.toastFuera();app.reiniciarMemoria();app.sembrar(semilla||conSerie);
    app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");app.$("#toast").innerHTML="";
    expect(app.activa()).toBe("guided");}
  /* Se mide la pantalla quieta, la que toca el dedo: las entradas que aun
     corren (el fade de la vista, 0,22 s, y el stageIn del paso) se terminan
     antes. Abrir el guiado con el guiado ya en pantalla no reinicia el fade
     de la vista: con reloj real (Playwright) puede ir a medias, y con un
     translateY a medias getBoundingClientRect da 43,99997 de alto a una caja
     de 44. Las infinitas (las figuras) no se tocan: no tienen final. */
  function quieta(app){app.doc.getAnimations().forEach(a=>{
    const fin=a.effect&&a.effect.getComputedTiming().endTime;if(isFinite(fin))a.finish();});}
  /* Zona de toque de un control: lo que mide (su caja o el pseudo-elemento
     que la agranda) y si es suya. Un cuadrado de 44 px centrado en el control
     tiene que caer en el: si otro lo tapa, no es suya. El cuadrado va a 21,4
     del centro porque elementFromPoint redondea el punto hasta medio pixel, y
     sin esquinas de 10 px porque el navegador respeta el border-radius al
     decidir que se toca: un campo redondeado las deja pasar al padre. */
  function zona(app,el){quieta(app);
    const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,m=21.4,ajenos=[];
    const ps=app.w.getComputedStyle(el,"::after"),con=ps.content&&ps.content!=="none"&&ps.display!=="none";
    for(let dy=-m;dy<=m+1e-6;dy+=m/6)for(let dx=-m;dx<=m+1e-6;dx+=m/6){
      if(Math.abs(dx)>12&&Math.abs(dy)>12)continue;
      const h=app.doc.elementFromPoint(cx+dx,cy+dy);
      if(!h||!(h===el||el.contains(h)))ajenos.push(Math.round(dx)+","+Math.round(dy)+"→"+(h?(h.className&&h.className.baseVal!=null?h.className.baseVal:h.className)||h.tagName:"nada"));}
    return {ancho:Math.max(r.width,con?parseFloat(ps.width)||0:0)>=44,alto:Math.max(r.height,con?parseFloat(ps.height)||0:0)>=44,ajenos:ajenos};}
  const z44={ancho:true,alto:true,ajenos:[]};
  /* la pagina a px de ancho util, como en un telefono de px. En CI Chrome
     pinta la barra de desplazamiento clasica, de 15 px, y un iframe de 320
     dejaba la pagina en 305: mas estrecha que cualquier telefono, donde la
     barra flota sin ocupar sitio (con Playwright tampoco ocupa). El iframe se
     ensancha lo que mida la barra, y se comprueba que la pagina mide px. Si con
     ese ancho ya cabe y la barra se va, se quita la barra (HU-98) */
  function anchoUtil(app,px){let st=app.doc.getElementById("sinbarras");if(st)st.remove();app.frame.style.width=px+"px";
    const barra=app.w.innerWidth-app.doc.documentElement.clientWidth;
    if(barra>0)app.frame.style.width=(px+barra)+"px";
    if(app.doc.documentElement.clientWidth!==px){st=app.doc.createElement("style");st.id="sinbarras";st.textContent="*{scrollbar-width:none}";
      app.doc.head.appendChild(st);app.frame.style.width=px+"px";}
    expect(app.doc.documentElement.clientWidth).toBe(px);}
  /* los controles del guiado que tapa el aviso ENTERO, no solo su boton:
     desde HU-54 el aviso a la vista se queda los toques, y lo que tapa no se
     puede tocar en sus 7 s. Se mide como el dedo, punto a punto donde el
     aviso y el control coinciden dentro de la pantalla */
  function bajoAviso(app,t){const tr=t.getBoundingClientRect(),bajo=[];
    app.$$("#guided button,#guided [role=button],#guided input,#guided summary,#guided a").forEach(c=>{const r=c.getBoundingClientRect();
      const x0=Math.max(r.left,tr.left,0)+1,x1=Math.min(r.right,tr.right)-1,y0=Math.max(r.top,tr.top,0)+1,y1=Math.min(r.bottom,tr.bottom,app.w.innerHeight)-1;
      if(!r.width||x0>=x1||y0>=y1)return;
      for(let yy=y0;yy<=y1;yy+=3)for(let xx=x0;xx<=x1;xx+=3){const e=app.doc.elementFromPoint(xx,yy);
        if(e&&t.contains(e)){bajo.push(c);return;}}});
    return bajo;}
  const nombre=c=>c.getAttribute("aria-label")||c.textContent.trim().slice(0,20);
  /* sin barras de scroll que ocupen sitio, como en el telefono (las pruebas
     del aviso de Deshacer): devuelve la hoja, que se quita al acabar */
  function barrasFuera(app){const st=app.doc.createElement("style");st.textContent="*{scrollbar-width:none}";app.doc.head.appendChild(st);return st;}
  /* si el aviso tapa (el aviso entero o la zona de 44 px de Deshacer, que
     puede asomar), es que no habia ningun hueco a ninguna altura, ni centrado
     ni movido a un lado (de 8 en 8 hasta 8 px del borde, como lo prueba
     colocaAviso): se prueban todas las alturas, de pixel en pixel (de 8 en 8
     se saltaba los huecos justos, con 6 px de recorrido). Con menor, ademas,
     de donde al menos Deshacer queda libre, esta en el que menos superficie
     de controles tapa (recien colocado: al desplazar se queda quieto, y eso
     no es lo que menos tapa). El boton fijo (HU-25) no se tapa nunca, ni en
     parte ni sin hueco: las alturas llegan hasta el. Devuelve lo que este mal */
  function tapaSinHueco(app,t,caso,menor){const mal=[],fijo=app.$("#guided .gpie .gbtn").getBoundingClientRect().top;
    if(t.getBoundingClientRect().bottom>fijo+.5)mal.push(caso+": el aviso baja hasta el boton fijo");
    if(bajoAviso(app,t).length&&!app.w.avisoPisa(t,null,true))mal.push(caso+": tapa un control y avisoPisa no lo ve");
    if(!app.w.avisoPisa(t,null,true))return mal;
    const l=t.style.left,r=t.style.right;t.style.left=t.style.right="";
    const xc=t.offsetLeft,cs=app.w.controlesGuiado(),cw=app.doc.documentElement.clientWidth;t.style.left=l;t.style.right=r;
    const lado=Math.max(0,Math.min(xc,cw-xc-t.offsetWidth)-8),dxs=[0];for(let d=8;d<=lado;d+=8)dxs.push(-d,d);
    const altos=[];for(let y=8;y<=Math.floor(fijo-t.getBoundingClientRect().height);y++)altos.push(y);
    const hueco=dxs.map(dx=>altos.filter(y=>!app.w.avisoPisa(t,cs,true,null,xc+dx,y)).map(y=>dx+","+y)[0]).filter(Boolean);
    if(hueco.length)mal.push(caso+": tapa controles y habia hueco en "+hueco[0]);
    if(menor&&t.classList.contains("arriba")&&!app.w.avisoPisa(t,cs,false)){const ya=app.w.avisoTapa(t,cs,t.offsetLeft,t.offsetTop);
      const menos=dxs.map(dx=>altos.filter(y=>!app.w.avisoPisa(t,cs,false,null,xc+dx,y)&&app.w.avisoTapa(t,cs,xc+dx,y)<ya-1)
        .map(y=>dx+","+y+" ("+app.w.avisoTapa(t,cs,xc+dx,y).toFixed(0)+")")[0]).filter(Boolean);
      if(menos.length)mal.push(caso+": tapa "+ya.toFixed(0)+" px² y en "+menos[0]+" taparia menos");}
    return mal;}
  /* el aviso no tapa un rotulo (PESO, REPS, SERIES: sin el, «− 2 +» no
     dice que cuenta) si habia un sitio sin controles, rotulos, la barra del
     guiado (cuanto llevas) ni «Corrigiendo la serie», en la barra fija */
  function tapaRotulo(app,t,caso){const tr=t.getBoundingClientRect(),labs=app.$$("#guided .stepper .lab,#guided .gtop,#guided .gpie .corrige");
    const bajo=labs.filter(l=>l.classList.contains("lab")).filter(l=>{const r=l.getBoundingClientRect();return r.width&&r.left<tr.right-1&&r.right>tr.left+1&&r.top<tr.bottom-1&&r.bottom>tr.top+1;});
    if(!bajo.length||app.w.avisoPisa(t,null,true))return [];
    const l=t.style.left,r=t.style.right;t.style.left=t.style.right="";
    const xc=t.offsetLeft,cw=app.doc.documentElement.clientWidth;t.style.left=l;t.style.right=r;
    const cs=app.w.controlesGuiado().concat(labs.map(e=>{const q=e.getBoundingClientRect();return {w:q.width,l:q.left,r:q.right,t:q.top,b:q.bottom};}));
    const lado=Math.max(0,Math.min(xc,cw-xc-t.offsetWidth)-8),dxs=[0];for(let d=8;d<=lado;d+=8)dxs.push(-d,d);
    for(const dx of dxs)for(let y=8;y<=Math.floor(app.w.innerHeight-t.getBoundingClientRect().height);y++)
      if(!app.w.avisoPisa(t,cs,true,null,xc+dx,y))return [caso+": tapa el rotulo «"+bajo.map(e=>e.textContent.trim()).join("», «")+"» y en "+dx+","+y+" no tapaba nada"];
    return [];}
  /* contraste WCAG entre dos colores "rgb(r, g, b)" */
  function lum(c){return c.match(/\d+(\.\d+)?/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4);})
    .reduce((a,v,i)=>a+v*[0.2126,0.7152,0.0722][i],0);}
  const contraste=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};
  /* "Serie borrada", no "Serie Borrada" ni "¡Serie borrada!" (DISENO 11) */
  const voz=t=>{expect(t).not.toContain("!");expect(t.slice(1)).toBe(t.slice(1).toLowerCase());};
  escenario("Pantallas · borrar una serie (zonas de toque y aviso)",conSerie,()=>{
    test("la cifra, la X, los campos y el visto de cada serie miden 44 px y no se pisan, a 400 y a 320 px",app=>{
      try{for(const ancho of [400,320]){app.frame.style.width=ancho+"px";abrir(app);anchoUtil(app,ancho);
          app.$("#guided .sets").scrollIntoView({block:"center"});
          expect(app.doc.documentElement.scrollWidth).toBe(app.doc.documentElement.clientWidth);
          app.$$("#guided .sets .setline").forEach(l=>{
            expect(zona(app,l.querySelector(".v"))).toEqual(z44);
            expect(zona(app,l.querySelector(".del"))).toEqual(z44);});
          /* editando: dos campos y el visto junto a la X (a 320 px el visto perdia 5 px bajo la X) */
          app.$("#sl_press_banca_db_0 .v").click();
          expect(app.$("#se_w")).toBeTruthy();
          const fila=app.$("#sl_press_banca_db_0");
          expect(fila.getBoundingClientRect().height).toBeLessThan(50);
          ["#se_w","#se_r",".setok",".del"].forEach(sel=>expect(zona(app,fila.querySelector(sel))).toEqual(z44));
          /* las filas vecinas siguen enteras */
          expect(zona(app,app.$("#sl_press_banca_db_1 .del"))).toEqual(z44);
          expect(zona(app,app.$("#sl_press_banca_db_1 .v"))).toEqual(z44);}}
      finally{app.frame.style.width="400px";}
      app.reiniciarMemoria();});
    /* con la letra grande los campos crecen con ella y a 320 px, al 115 y
       al 130 %, la fila de corregir no cabia con «Serie 1» delante: el visto
       bajaba bajo el peso y la fila pasaba de 46 a 80 px justo al tocar la
       cifra (con DejaVu Sans, ademas, «Serie 1» en dos lineas). Corrigiendo,
       la columna dice solo «1». Sin barras de scroll, como en el telefono */
    test("corregir una serie con la letra grande: la fila no crece al tocar la cifra y todo mide 44, de 320 a 375 px y hasta el 130 %",app=>{
      const raiz=app.doc.documentElement,mal=[],sinBarras=barrasFuera(app);
      try{for(const ancho of [320,360,375])for(const pct of [100,115,130]){const caso=ancho+" px al "+pct+" %";
          raiz.style.fontSize=pct===100?"":pct+"%";app.frame.style.width=ancho+"px";abrir(app);anchoUtil(app,ancho);
          app.$("#guided .sets").scrollIntoView({block:"center"});
          const fila=app.$("#sl_press_banca_db_0"),una=el=>{const lh=parseFloat(app.w.getComputedStyle(el).lineHeight)||parseFloat(app.w.getComputedStyle(el).fontSize)*1.45;
            return el.getBoundingClientRect().height<lh*1.5;};
          app.$$("#guided .sets .setline .n").forEach(n=>{if(!una(n))mal.push(caso+": «"+n.textContent+"» en dos lineas");});
          const alto=fila.getBoundingClientRect().height;
          fila.querySelector(".v").click();expect(app.$("#se_w")).toBeTruthy();
          const ahora=fila.getBoundingClientRect().height;
          /* los campos miden 44 y la fila pierde su relleno: de 40 a 46 px
             como mucho (los 44 y el borde), nunca otra linea */
          if(ahora>=50||ahora>Math.max(alto,46)+0.5)mal.push(caso+": la fila pasa de "+alto+" a "+ahora+" px al corregir");
          if(!una(fila.querySelector(".n")))mal.push(caso+": corrigiendo, «"+fila.querySelector(".n").textContent+"» en dos lineas");
          expect(fila.querySelector(".n").innerText.trim()).toBe("1");
          if(app.doc.documentElement.scrollWidth>app.doc.documentElement.clientWidth)mal.push(caso+": la pagina desborda");
          ["#se_w","#se_r",".setok",".del"].forEach(sel=>{const z=zona(app,fila.querySelector(sel));
            if(JSON.stringify(z)!==JSON.stringify(z44))mal.push(caso+": "+sel+" "+JSON.stringify(z));});
          /* en el guiado las series van en dos columnas (HU-83): el numero solo, tambien
             al guardar; «Serie 1» entera la dice el control */
          fila.querySelector(".setok").click();
          expect(app.$("#sl_press_banca_db_0 .n").innerText.trim()).toBe("1");
          expect(app.$("#sl_press_banca_db_0 .v").getAttribute("aria-label")).toMatch(/^Serie 1: /);}}
      finally{sinBarras.remove();raiz.style.fontSize="";app.frame.style.width="400px";}
      expect(mal).toEqual([]);
      app.reiniciarMemoria();});
    /* HU-10 pone la marca en su propia linea, bajo la cifra: la X de 44 baja
       10 px por esa linea, y la marca, pintada despues, se quedaba ese trozo */
    test("en una serie récord la marca no tapa la X ni la cifra, a 400 y a 320 px",app=>{
      try{for(const ancho of [400,320]){app.frame.style.width=ancho+"px";abrir(app,conRecord);anchoUtil(app,ancho);
          app.$("#guided .sets").scrollIntoView({block:"center"});
          const l=app.$("#sl_press_banca_db_0");
          expect(l.classList.contains("pr")).toBe(true);
          expect(app.$("#sl_press_banca_db_0 .prtag").getAttribute("aria-label")).toBe("Peso máximo");
          expect(zona(app,l.querySelector(".v"))).toEqual(z44);
          expect(zona(app,l.querySelector(".del"))).toEqual(z44);
          /* la de debajo, sin marca, sigue entera */
          expect(zona(app,app.$("#sl_press_banca_db_1 .v"))).toEqual(z44);
          expect(zona(app,app.$("#sl_press_banca_db_1 .del"))).toEqual(z44);}}
      finally{app.frame.style.width="400px";}
      app.reiniciarMemoria();});
    test("cada X dice qué serie borra",app=>{abrir(app);
      /* la casilla de la que falta no lleva X: solo su sitio, sin verse (HU-128) */
      expect(app.$$("#guided .sets .porhacer .del").map(d=>[d.textContent,d.getAttribute("role"),d.getAttribute("tabindex"),app.w.getComputedStyle(d).visibility])).toEqual([["",null,null,"hidden"]]);
      expect(app.$$("#guided .sets .setline .del").map(d=>d.getAttribute("aria-label"))).toEqual(["Borrar serie 1","Borrar serie 2","Borrar serie 3"]);
      app.$$("#guided .sets .setline .del").forEach(d=>{expect(d.getAttribute("role")).toBe("button");expect(d.getAttribute("tabindex")).toBe("0");});
      app.reiniciarMemoria();});
    test("el aviso se anuncia, habla como la app y usa el rojo destructivo en los dos temas",app=>{
      const raiz=app.doc.documentElement,tema=raiz.getAttribute("data-theme");
      try{for(const t of ["light","dark"]){raiz.setAttribute("data-theme",t);abrir(app);
          app.$("#sl_press_banca_db_1 .del").click();
          const el=app.$("#toast"),cs=app.w.getComputedStyle(el);
          /* region viva: lo que entra se lee sin mover el foco */
          expect(el.getAttribute("role")).toBe("status");
          expect(el.getAttribute("aria-live")).toBe("polite");
          expect(el.closest("[aria-hidden]")).toBe(null);
          expect(el.classList.contains("show")).toBe(true);
          const msg=app.texto("#toast .tmsg"),b=app.$("#toast .tact");
          expect(msg).toBe("Serie borrada");voz(msg);
          expect(b.tagName).toBe("BUTTON");expect(b.textContent).toBe("Deshacer");voz(b.textContent);
          /* la X del aviso es la del rojo destructivo, no el ambar del logro */
          const ic=app.$("#toast .ic"),rojo=app.w.getComputedStyle(ic).color;
          const tok=n=>{const p=app.doc.createElement("i");p.style.color="var("+n+")";el.appendChild(p);
            const c=app.w.getComputedStyle(p).color;p.remove();return c;};
          expect(rojo).toBe(tok("--danger-hero"));
          expect(rojo).not.toBe(tok("--energy-hero"));
          /* contra cada tono del degradado del hero, todo por encima de 4,5:1
             (al icono, como grafico, le bastaria 3:1) */
          const fondos=cs.backgroundImage.match(/rgba?\([^)]*\)/g);
          expect(fondos.length).toBeGreaterThan(1);
          fondos.forEach(f=>{expect(contraste(rojo,f)).toBeGreaterThan(4.5);
            expect(contraste(app.w.getComputedStyle(b).color,f)).toBeGreaterThan(4.5);
            expect(contraste(cs.color,f)).toBeGreaterThan(4.5);});
          /* el boton se toca en 44 px; el resto del aviso recibe el toque y
             no lo deja pasar a lo que tapa (abajo, «nada atraviesa el aviso») */
          expect(zona(app,b)).toEqual(z44);
          const m=app.$("#toast .tmsg").getBoundingClientRect();
          expect(el.contains(app.doc.elementFromPoint(m.left+m.width/2,m.top+m.height/2))).toBe(true);
          /* un segundo borrado cambia el texto, y la region lo vuelve a leer */
          app.$("#sl_press_banca_db_1 .del").click();
          expect(app.texto("#toast .tmsg")).toBe("2 series borradas");voz(app.texto("#toast .tmsg"));
          app.$("#toast .tact").click();
          expect(app.texto("#toast")).toBe("2 series recuperadas");voz(app.texto("#toast"));}}
      finally{if(tema)raiz.setAttribute("data-theme",tema);else raiz.removeAttribute("data-theme");}
      app.reiniciarMemoria();});
    /* el aviso no recibia toques salvo en su boton: tocar el texto o la X roja
       de «Serie borrada» activaba lo que hubiera debajo (con los datos del
       dueno, el chip «¿De cuánto sube?»; con los de la madre a 320 px y letra
       grande, «Una serie menos», que guardaba otra dosis sin que se viera).
       Se toca el aviso entero, punto a punto, como el dedo: elementFromPoint
       y un click en lo que devuelve. Nada sale del aviso ni cambia los datos */
    function tocaAviso(app){const el=app.$("#toast"),r=el.getBoundingClientRect(),b=el.querySelector(".tact"),fuera=[];
      const zb=b&&b.getBoundingClientRect(),enBoton=(x,y)=>zb&&x>zb.left-24&&x<zb.right+24&&y>zb.top-24&&y<zb.bottom+24;
      /* la pildora: las esquinas que el borde redondeado deja fuera no son
         aviso (el navegador respeta el border-radius al decidir que se toca) */
      const rad=Math.min(r.height/2,parseFloat(app.w.getComputedStyle(el).borderTopLeftRadius)||0);
      const enPildora=(x,y)=>{const dx=Math.max(r.left+rad-x,x-(r.right-rad),0),dy=Math.max(r.top+rad-y,y-(r.bottom-rad),0);
        return dx*dx+dy*dy<(rad-1.5)*(rad-1.5)||!dx||!dy;};
      for(let y=r.top+1;y<r.bottom-1;y+=4)for(let x=r.left+1;x<r.right-1;x+=4){
        if(enBoton(x,y)||!enPildora(x,y))continue;
        const e=app.doc.elementFromPoint(x,y);
        if(!e||!el.contains(e)){const c=e&&e.closest("button,[role=button],input,summary,a");
          const q=c?"«"+(c.getAttribute("aria-label")||c.textContent.trim().slice(0,25))+"»":e?String(e.className||e.tagName):"nada";
          if(fuera.indexOf(q)<0)fuera.push(q);}
        else{e.dispatchEvent(new app.w.MouseEvent("click",{bubbles:true,cancelable:true,clientX:x,clientY:y}));if(!b)return fuera;}}   /* sin boton: el primer toque lo cierra */
      return fuera;}
    test("nada atraviesa el aviso: tocar su texto o su X no llega a lo que tapa, a 320, 360 y 375 px",app=>{
      const raiz=app.doc.documentElement,datos=()=>Object.keys(app.w.localStorage).filter(k=>k!=="rp_session").sort()
        .map(k=>k+"="+app.w.localStorage.getItem(k)).join("\n");
      try{for(const ancho of [320,360,375])for(const pct of [100,130]){
          app.frame.style.width=ancho+"px";raiz.style.fontSize=pct===100?"":pct+"%";
          abrir(app);anchoUtil(app,ancho);
          app.$("#sl_press_banca_db_2 .del").click();quieta(app);
          expect(app.texto("#toast .tmsg")).toBe("Serie borrada");
          const antes=datos(),dosis=app.w.dose("gym_empuje","press_banca_db").sets;
          expect([ancho,pct,tocaAviso(app)]).toEqual([ancho,pct,[]]);
          /* sigue a la vista, con su Deshacer, y nada cambio por debajo */
          expect(app.$("#toast").classList.contains("show")).toBe(true);
          expect(app.ev("deshacer")).toHaveLength(1);
          expect(datos()).toBe(antes);
          expect(app.w.dose("gym_empuje","press_banca_db").sets).toBe(dosis);
          expect(app.ev("sessionLog").press_banca_db).toHaveLength(2);
          app.$("#toast .tact").click();
          expect(app.ev("sessionLog").press_banca_db).toHaveLength(3);
          /* el aviso sin boton tampoco deja pasar el toque: lo cierra. Es otro toque, no el segundo de uno doble (sordo, HU-109) */
          app.ev("sordoT=-Infinity");app.w.toast(app.w.ic("check","sm")+" Salto de 4.5 kg guardado");quieta(app);
          const antes2=datos();
          expect([ancho,pct,tocaAviso(app)]).toEqual([ancho,pct,[]]);
          expect(app.$("#toast").classList.contains("show")).toBe(false);
          expect(datos()).toBe(antes2);}}
      finally{raiz.style.fontSize="";app.frame.style.width="400px";}
      app.reiniciarMemoria();});
    /* el caso encontrado: los datos del dueno en la prensa, con letra normal.
       El aviso salia arriba y su texto caia sobre el chip «¿De cuánto sube?»
       (en el arnes, sobre el peso: tocarlo abria el campo). Ahora busca un
       hueco donde no tape ningun control y, si lo tapa, se queda el toque. El
       chip vive en «Más» (HU-83): lo que hay bajo el aviso es la figura, que
       tampoco se abre */
    test("con los datos del dueño en la prensa, tocar el aviso no abre ni cambia nada, a 320, 360 y 375 px",app=>{
      const conPrensa=()=>{const d=F.dueno(),ini=F.inicio(20);delete d.rp_inc;
        d.rp_session={v:1,key:"gym_pierna",date:F.fecha(0),startedAt:ini,lastAt:ini,stepi:0,src:"guided",
          log:{prensa_inclinada:[{w:200,reps:10,t:ini+60000}]}};return d;};
      try{for(const ancho of [320,360,375]){app.frame.style.width=ancho+"px";
          app.w.toastFuera();app.reiniciarMemoria();app.sembrar(conPrensa);
          app.w.openRoutine("gym_pierna");app.w.startRoutine("prensa_inclinada");anchoUtil(app,ancho);
          expect(app.mas("#incchip").textContent).toBe("¿De a cuánto sube?");
          app.$("#guided .setline .del").scrollIntoView({block:"center"});
          app.$("#guided .setline .del").click();quieta(app);
          expect(app.texto("#toast .tmsg")).toBe("Serie borrada");
          const antes=JSON.stringify(app.ev("sessionLog"));
          expect([ancho,tocaAviso(app)]).toEqual([ancho,[]]);
          expect(app.$("#masov").classList.contains("show")).toBe(false);
          expect(app.mas("#incchip").getAttribute("aria-expanded")).toBe("false");
          expect(app.$("#numin")).toBe(null);
          expect(JSON.stringify(app.ev("sessionLog"))).toBe(antes);
          expect(app.leer("rp_inc")).toBe(null);
          expect(app.$("#toast").classList.contains("show")).toBe(true);}}
      finally{app.frame.style.width="400px";}
      app.reiniciarMemoria();});
    /* El aviso usa el ancho que declara, el 86 % de la pantalla: si su texto
       cabe en una linea, va en una; si no, el aviso llega a ese 86 % antes de
       partirse, y se parte en las lineas que pide su largo. Que quepa o no
       depende de la letra (con DejaVu Sans, «Salto quitado: vuelven los de
       siempre» no cabe a 320 px), asi que se mide con la que pinta: el largo
       del texto en una sola linea y las lineas que ocupa. El largo se compara
       con el sitio que el aviso deja al texto (su contenido menos el icono,
       los huecos y el boton), no con lo que mide el texto: medido contra su
       propia caja, un texto metido en una columna estrecha dentro de una
       pildora del 86 % cuadraba (5 lineas en una columna de 40 %). Con el
       texto entero en ese sitio, una linea; si no, las que pide mas una (el
       corte va por palabras). max es el ancho declarado. Devuelve los
       problemas */
    function usaElAncho(app,el,max){const w=app.w,s=el.querySelector(".tmsg"),out=[],txt="«"+el.textContent.trim()+"»";
      const cs=w.getComputedStyle(s),linea=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.45;
      const lineas=Math.round(s.getBoundingClientRect().height/linea);
      const rg=app.doc.createRange();s.style.whiteSpace="nowrap";rg.selectNodeContents(s);
      const entero=rg.getBoundingClientRect().width;s.style.whiteSpace="";
      const ce=w.getComputedStyle(el),hijos=[...el.children],
        resto=hijos.filter(h=>h!==s).reduce((a,h)=>{const c=w.getComputedStyle(h);
          return a+h.getBoundingClientRect().width+parseFloat(c.marginLeft)+parseFloat(c.marginRight);},0),
        util=el.clientWidth-parseFloat(ce.paddingLeft)-parseFloat(ce.paddingRight)-resto-(parseFloat(ce.columnGap)||0)*(hijos.length-1);
      if(max==null)max=w.innerWidth*0.86;const caja=el.getBoundingClientRect().width;
      if(caja>max+0.5)out.push(txt+": el aviso mide "+caja.toFixed(1)+" px, mas de lo que declara ("+max.toFixed(1)+")");
      if(lineas>1&&caja<max-1)out.push(txt+": en "+lineas+" lineas con "+caja.toFixed(1)+" px de los "+max.toFixed(1)+" que tiene");
      const pide=entero<=util+0.5?1:Math.ceil(entero/util)+1;
      if(lineas>pide)out.push(txt+": "+lineas+" lineas para "+entero.toFixed(0)+" px de texto con "+util.toFixed(0)+" px de sitio (pide "+pide+")");
      return out;}
    /* el aviso centrado con left:50% solo tenia media pantalla para encoger:
       los avisos nuevos se partian en 2-5 lineas, y el parche de nowrap
       sacaba «Deshacer» de la pildora con letra grande */
    test("los avisos usan el 86 % del ancho: en una línea si caben, y con letra grande Deshacer queda dentro",app=>{
      /* «caben en una linea» era verdad con Inter: con DejaVu Sans «Salto
         quitado: vuelven los de siempre» pide dos a 320 px. Lo que se exige
         con cualquier letra es lo que arreglo HU-54: el aviso usa su 86 %
         antes de partirse (centrado con left:50% se partia en tres lineas, y
         el de record en cinco) */
      const el=app.$("#toast"),raiz=app.doc.documentElement,ic=(n,c)=>app.w.ic(n,c),mal=[];
      const caja=html=>{app.w.toast(html);quieta(app);mal.push(...usaElAncho(app,el));return el.getBoundingClientRect();};
      try{for(const ancho of [320,375]){app.frame.style.width=ancho+"px";abrir(app);anchoUtil(app,ancho);
          ["Ok","Salto quitado: vuelven los de siempre",ic("check","sm")+" Salto de 4.5 kg guardado",ic("check","sm")+" Serie recuperada",
            ic("trophy","sm")+" Récord en "+app.w.esc(app.w.shortName("press_banca_db"))+": <b>122.5 kg × 12</b>"]
            .forEach(t=>{const r=caja(t);
              expect(r.left).toBeGreaterThan(0);expect(r.right).toBeLessThan(ancho);
              /* centrado */
              expect(Math.abs((r.left+r.right)/2-ancho/2)).toBeLessThan(1);});}
        expect(mal).toEqual([]);
        /* letra grande a 320: la pildora se parte en dos lineas y el boton sigue dentro y entero */
        app.frame.style.width="320px";abrir(app);anchoUtil(app,320);
        raiz.style.setProperty("--t-sm","20px");
        app.$("#sl_press_banca_db_1 .del").click();quieta(app);
        const t=el.getBoundingClientRect(),b=app.$("#toast .tact").getBoundingClientRect();
        expect(b.left).not.toBeLessThan(t.left);expect(b.right).not.toBeGreaterThan(t.right);
        expect(t.left).not.toBeLessThan(0);expect(t.right).not.toBeGreaterThan(320);
        expect(app.texto("#toast .tact")).toBe("Deshacer");
        expect(b.height).toBeLessThan(t.height);}
      finally{raiz.style.removeProperty("--t-sm");app.frame.style.width="400px";}
      app.reiniciarMemoria();});
    /* abajo, el boton Deshacer caia sobre «Registrar serie», el + o «Nota
       fija»: volver a registrar justo despues de borrar deshacia. Se mide
       como el dedo: cada control del guiado, punto a punto, no da en el aviso.
       Y el aviso entero tampoco tapa ningun control (se queda los toques):
       donde de arriba abajo todo es control (320x568 con seis series, la
       ultima a la vista), va en el sitio de la fila borrada (abreHueco) */
    test("el Deshacer no pisa ningún control del guiado (de 320x568 a 412x915, con 1, 3 y 6 series)",app=>{
      const conN=n=>()=>{const s=conSerie(),l=s.rp_session.log.press_banca_db,t=s.rp_session.startedAt;
        s.rp_session.log.press_banca_db=Array.from({length:n},(_,i)=>Object.assign({},l[i%3],{t:t+(i+1)*60000}));return s;};
      const pisados=[],tapan=[],mal=[],sinBarras=barrasFuera(app);
      try{for(const [w,h] of [[320,568],[360,640],[375,667],[400,800],[412,915]])for(const n of [1,3,6]){
          app.frame.style.height=h+"px";app.frame.style.width=w+"px";abrir(app,conN(n));anchoUtil(app,w);
          const filas=app.$$("#guided .sets .setline"),ult=filas[filas.length-1];
          expect(filas).toHaveLength(n);
          ult.scrollIntoView({block:"nearest"});ult.querySelector(".del").click();quieta(app);
          const t=app.$("#toast"),tr=t.getBoundingClientRect(),bt=t.querySelector(".tact");
          expect(app.texto("#toast .tmsg")).toBe("Serie borrada");
          expect(tr.top).toBeGreaterThan(0);expect(tr.bottom).toBeLessThan(app.w.innerHeight);
          /* el boton y su zona de 44 px (el resto del aviso se queda el toque
             sin hacer nada: «nada atraviesa el aviso») */
          app.$$("#guided button,#guided [role=button],#guided input").forEach(c=>{const r=c.getBoundingClientRect();
            if(!r.width||r.bottom<0||r.top>app.w.innerHeight)return;
            for(let y=r.top+2;y<r.bottom-1;y+=4)for(let x=r.left+2;x<r.right-1;x+=4){
              const e=app.doc.elementFromPoint(x,y);
              if(e&&bt.contains(e)){pisados.push(w+"x"+h+" n="+n+" "+(c.className||c.tagName)+" "+c.textContent.trim().slice(0,20));return;}}});
          const caso=w+"x"+h+" n="+n,bajo=bajoAviso(app,t);
          if(bajo.length)tapan.push(caso+": tapa «"+bajo.map(nombre).join("», «")+"»");
          mal.push(...tapaSinHueco(app,t,caso,true),...tapaRotulo(app,t,caso));}}
      finally{sinBarras.remove();app.frame.style.height="800px";app.frame.style.width="400px";}
      expect(pisados).toEqual([]);
      expect(mal).toEqual([]);
      expect(tapan).toEqual([]);
      app.reiniciarMemoria();});
    /* el aviso se colocaba una sola vez, al salir: si en sus 7 s la pagina se
       desplazaba y «Registrar serie», el + o «Nota fija» pasaban bajo el
       Deshacer, tocarlos deshacia. Se recorre la pagina de arriba abajo y en
       cada parada se mide como el dedo, donde el aviso y el control coinciden.
       El aviso entero tampoco tapa ningun control salvo donde no hay hueco
       (320x568 y 375x667 con tres o seis series, a media pagina: DISENO §13,
       HU-54, lo que queda abierto). 375x667 con tres ya no tenia hueco antes
       del boton fijo, en dos alturas entre dos paradas de estas (y=220 y 224,
       41,9 px libres para 44); el boton fijo quita otros 64 px y son cuatro. Y ahi lo tapado sale de
       debajo al desplazar: el aviso buscaba cada vez el sitio que menos
       tapaba y perseguia a la cifra de la serie 2 por todo el recorrido. Un
       control de alto a no puede seguir tapado mas paradas seguidas de las
       que tarda en cruzar un aviso quieto de alto h: (h + a) / 12, y una */
    test("con la página desplazada el Deshacer sigue sin pisar ningún control",app=>{
      const conN=n=>()=>{const s=conSerie(),l=s.rp_session.log.press_banca_db,t=s.rp_session.startedAt;
        s.rp_session.log.press_banca_db=Array.from({length:n},(_,i)=>Object.assign({},l[i%3],{t:t+(i+1)*60000}));return s;};
      const pisados=[],fuera=[],tapan=[],mal=[],sigue=[],sinBarras=barrasFuera(app);let paradas=0;
      try{for(const [w,h] of [[320,568],[375,667],[412,915]])for(const n of [3,6]){
          app.frame.style.height=h+"px";app.frame.style.width=w+"px";abrir(app,conN(n));anchoUtil(app,w);
          const filas=app.$$("#guided .sets .setline");
          filas[filas.length-1].querySelector(".del").click();quieta(app);
          expect(app.texto("#toast .tmsg")).toBe("Serie borrada");
          const max=app.doc.documentElement.scrollHeight-app.w.innerHeight,racha=new Map();
          for(let y=0;y<=max;y+=12){app.w.scrollTo(0,y);app.w.dispatchEvent(new app.w.Event("scroll"));quieta(app);paradas++;
            const t=app.$("#toast"),tr=t.getBoundingClientRect(),bt=t.querySelector(".tact");
            if(tr.top<0||tr.bottom>app.w.innerHeight)fuera.push(w+"x"+h+" n="+n+" y="+y);
            app.$$("#guided button,#guided [role=button],#guided input").forEach(c=>{const r=c.getBoundingClientRect();
              const x0=Math.max(r.left,tr.left)+1,x1=Math.min(r.right,tr.right)-1,y0=Math.max(r.top,tr.top,0)+1,y1=Math.min(r.bottom,tr.bottom)-1;
              if(!r.width||x0>=x1||y0>=y1)return;
              for(let yy=y0;yy<=y1;yy+=3)for(let x=x0;x<=x1;x+=3){const e=app.doc.elementFromPoint(x,yy);
                if(e&&bt.contains(e)){pisados.push(w+"x"+h+" n="+n+" y="+y+" "+(c.className||c.tagName)+" "+c.textContent.trim().slice(0,20));return;}}});
            const caso=w+"x"+h+" n="+n+" y="+y,bajo=bajoAviso(app,t);
            if(bajo.length)tapan.push(caso+": tapa «"+bajo.map(nombre).join("», «")+"»");
            mal.push(...tapaSinHueco(app,t,caso,false),...tapaRotulo(app,t,caso));
            [...racha.keys()].forEach(c=>{if(bajo.indexOf(c)<0)racha.delete(c);});
            bajo.forEach(c=>{const k=(racha.get(c)||0)+1;racha.set(c,k);
              if(k===Math.floor((t.offsetHeight+c.getBoundingClientRect().height)/12)+2)sigue.push(caso+": «"+nombre(c)+"» lleva "+k+" paradas tapado");});}
          app.w.scrollTo(0,0);}}
      finally{sinBarras.remove();app.frame.style.height="800px";app.frame.style.width="400px";}
      expect(paradas).toBeGreaterThan(30);
      expect(fuera).toEqual([]);
      expect(pisados).toEqual([]);
      expect(mal).toEqual([]);
      expect(sigue).toEqual([]);
      expect(tapan.filter(c=>!/^(320x568|375x667) n=[36] /.test(c))).toEqual([]);
      app.reiniciarMemoria();});
    /* el aviso se colocaba ANTES de repintar el paso (delSet: ofrecerDeshacer
       y luego renderStep), con la disposicion de antes de borrar: con los
       datos de la madre a 320 px y letra al 130 %, el Deshacer quedaba sobre
       el + de «Series». Tiene que quedar donde lo pondria colocaAviso con la
       pagina ya repintada, y su boton sin pisar ningun control */
    /* y el aviso entero tampoco tapa ningun control: lo que tapa no se puede
       tocar en sus 7 s. Con DejaVu Sans «Serie borrada» se partia a 320 px y
       al 130 % (el aviso, de 48 a 71 px de alto) y tapaba «Una serie menos»
       y «Una serie más» a 320x760, o volvia abajo sobre «Nota fija». Ahora va
       en una linea, y si la pantalla es control de arriba abajo (320x568 con
       letra grande), en el sitio de la fila borrada (abreHueco) */
    test("tras borrar, el aviso se coloca con la página ya repintada (madre, 320 px, letra al 130 %)",async app=>{
      const raiz=app.doc.documentElement,mal=[],tapan=[];let casos=0,sinHueco=0;
      /* sin barras de scroll que ocupen sitio, como en el telefono: con la
         de 15 px del Chrome de las pruebas, a «320 px» la ventana mide 335 y
         el 86 % del aviso, en vw, tenia 13 px mas que en el telefono (con
         DejaVu Sans, justo lo que «Serie borrada» necesitaba para no
         partirse: la prueba no veia lo que pasaba en el telefono) */
      const sinBarras=barrasFuera(app);
      try{for(const [w,h] of [[320,760],[320,640],[320,568],[360,640],[360,760],[412,760]])for(const pct of [100,115,130])for(const cual of ["primera","última"]){
          app.frame.style.width=w+"px";app.frame.style.height=h+"px";raiz.style.fontSize=pct===100?"":pct+"%";
          app.w.toastFuera();app.reiniciarMemoria();app.sembrar(F.madre);
          app.w.openRoutine("salud_fuerza_b");app.w.startRoutine("remo_db");anchoUtil(app,w);
          app.ev("curW=9;curReps=12");app.w.logSet();app.w.skipRest();
          expect(app.ev("sessionLog").remo_db).toHaveLength(2);
          /* la pantalla con las series a la vista: si ya no falta ninguna, se vuelve a entrar */
          if(app.ev("steps[stepi].id")!=="remo_db"){app.w.startRoutine("remo_db");anchoUtil(app,w);}
          const filas=app.$$("#guided .sets .setline"),x=(cual==="primera"?filas[0]:filas[filas.length-1]).querySelector(".del");
          /* el desplazamiento, antes de borrar, como el dedo (su evento
             scroll recolocaria el aviso). Se mide con la entrada del paso
             repintado terminada (quieta), donde se quedan los controles */
          x.scrollIntoView({block:"center"});await app.espera(20);
          x.click();quieta(app);casos++;
          const t=app.$("#toast"),bt=t.querySelector(".tact");
          expect(app.texto("#toast .tmsg")).toBe("Serie borrada");
          const donde=[t.className,t.style.top];app.w.colocaAviso(t,true);quieta(app);
          const caso=w+"x"+h+" "+pct+"% "+cual;
          if(JSON.stringify([t.className,t.style.top])!==JSON.stringify(donde))mal.push(caso+": "+donde[1]+" en vez de "+t.style.top);
          app.w.colocaAviso(t,donde[0].indexOf("arriba")>=0);if(donde[1])t.style.top=donde[1];quieta(app);
          /* «Serie borrada» y Deshacer en una linea, con el ancho que declara
             el aviso con boton (hasta 8 px del borde) */
          if(app.w.innerWidth!==w)mal.push(caso+": la ventana mide "+app.w.innerWidth+" px");
          mal.push(...usaElAncho(app,t,w-16).map(m=>caso+": "+m));
          const ms=t.querySelector(".tmsg"),lh=parseFloat(app.w.getComputedStyle(ms).lineHeight);
          if(ms.getBoundingClientRect().height>lh*1.5)mal.push(caso+": «Serie borrada» partido en "+Math.round(ms.getBoundingClientRect().height/lh)+" lineas");
          const bajo=bajoAviso(app,t);
          if(bajo.length)tapan.push(caso+": tapa «"+bajo.map(nombre).join("», «")+"»");
          /* y si tapa, es que no habia hueco, y de donde al menos Deshacer
             queda libre, esta en el que menos tapa (tapaSinHueco) */
          mal.push(...tapaSinHueco(app,t,caso,true),...tapaRotulo(app,t,caso));
          /* sin ningun hueco (320x568 con letra grande) se queda donde siempre */
          if(donde[0].indexOf("arriba")<0){sinHueco++;continue;}
          app.$$("#guided button,#guided [role=button],#guided input").forEach(c=>{const r=c.getBoundingClientRect();
            if(!r.width||r.bottom<0||r.top>app.w.innerHeight)return;
            for(let y=r.top+2;y<r.bottom-1;y+=4)for(let xx=r.left+2;xx<r.right-1;xx+=4){
              const e=app.doc.elementFromPoint(xx,y);
              if(e&&bt.contains(e)){mal.push(caso+": Deshacer sobre «"+(c.getAttribute("aria-label")||c.textContent.trim().slice(0,20))+"»");return;}}});}}
      finally{sinBarras.remove();raiz.style.fontSize="";app.frame.style.width="400px";app.frame.style.height="800px";}
      expect(casos).toBe(36);
      expect(mal).toEqual([]);
      expect(sinHueco).toBeLessThan(3);
      expect(tapan).toEqual([]);
      app.reiniciarMemoria();});
    /* lo mismo en las dos pantallas pequenas, con cualquier serie borrada,
       este donde este en la pantalla y con la letra al 100, 115 y 130 %. Sin
       sitio entre los controles, la fila borrada deja el suyo (abreHueco) */
    test("en pantallas pequeñas el aviso de deshacer no tapa ningún control, se borre la serie que se borre (320x568 y 360x640)",app=>{
      const conN=n=>()=>{const s=conSerie(),l=s.rp_session.log.press_banca_db,t=s.rp_session.startedAt;
        s.rp_session.log.press_banca_db=Array.from({length:n},(_,i)=>Object.assign({},l[i%3],{t:t+(i+1)*60000}));return s;};
      const raiz=app.doc.documentElement,tapan=[],mal=[],sinBarras=barrasFuera(app);let casos=0,huecos=0;
      try{for(const [w,h] of [[320,568],[360,640]])for(const pct of [100,115,130])for(const n of [1,3,6])for(const i of [...new Set([0,n>>1,n-1])])for(const block of ["nearest","center","start","filo"]){
          app.frame.style.height=h+"px";app.frame.style.width=w+"px";raiz.style.fontSize=pct===100?"":pct+"%";
          abrir(app,conN(n));anchoUtil(app,w);quieta(app);
          const x=app.$$("#guided .sets .setline")[i].querySelector(".del");
          /* filo: la X asoma a medias por encima del boton fijo */
          x.scrollIntoView({block:block==="filo"?"center":block});
          if(block==="filo")app.w.scrollBy(0,x.getBoundingClientRect().top+22-app.$("#guided .gpie").getBoundingClientRect().top);
          x.click();quieta(app);casos++;
          const t=app.$("#toast"),caso=w+"x"+h+" "+pct+"% n="+n+" i="+i+" "+block,bajo=bajoAviso(app,t);
          expect(app.texto("#toast .tmsg")).toBe("Serie borrada");
          if(app.$("#guided .hueco"))huecos++;
          if(bajo.length)tapan.push(caso+": tapa «"+bajo.map(nombre).join("», «")+"»");
          mal.push(...tapaSinHueco(app,t,caso,true));}}
      finally{sinBarras.remove();raiz.style.fontSize="";app.frame.style.height="800px";app.frame.style.width="400px";}
      expect(casos).toBeGreaterThan(100);
      expect(tapan).toEqual([]);
      expect(mal).toEqual([]);
      expect(huecos).toBeGreaterThan(0);
      app.reiniciarMemoria();});
    /* el sitio de la fila borrada dura lo que el aviso y no mueve la pagina */
    test("el sitio que deja la serie borrada se cierra al deshacer o al repintar sin aviso, y no arrastra la página",async app=>{
      const conSeis=()=>{const s=conSerie(),l=s.rp_session.log.press_banca_db,t=s.rp_session.startedAt;
        s.rp_session.log.press_banca_db=Array.from({length:6},(_,i)=>Object.assign({},l[i%3],{t:t+(i+1)*60000}));return s;};
      const sinBarras=barrasFuera(app),hay=()=>app.$$("#guided .hueco").length,series=()=>app.ev("sessionLog").press_banca_db.length;
      /* que fila cae bajo el aviso depende de la letra: la primera que necesite el sitio */
      let caso=null;const casos=[100,115,130].flatMap(p=>[0,1,2,3,4,5].flatMap(i=>["center","end","start","nearest"].map(b=>[i,b,p])));
      const borra=()=>{for(const [i,b,p] of caso?[caso]:casos){app.doc.documentElement.style.fontSize=p===100?"":p+"%";abrir(app,conSeis);anchoUtil(app,320);quieta(app);const x=app.$$("#guided .sets .setline")[i].querySelector(".del");
          x.scrollIntoView({block:b});x.click();quieta(app);if(hay()){caso=[i,b,p];break;}app.w.toastFuera();app.quieto();}
        expect([hay(),series()]).toEqual([1,5]);};
      try{app.frame.style.height="568px";
        borra();await app.espera(620);app.$("#toast .tact").click();expect([hay(),series()]).toEqual([0,6]);
        /* con el aviso a la vista, repintar lejos de el no lleva la pagina hasta el hueco */
        borra();app.w.scrollTo(0,app.doc.documentElement.scrollHeight-app.w.innerHeight-250);await app.espera(620);const y=app.w.scrollY;
        app.w.gAdjSets(1);expect(hay()).toBe(1);expect(Math.abs(app.w.scrollY-y)).toBeLessThan(2);
        /* acabado el aviso, el siguiente repintado lo quita */
        await app.hasta(()=>!app.$("#toast.show"),9000,"que se vaya el aviso");app.w.renderStep(true);expect(hay()).toBe(0);}
      finally{sinBarras.remove();app.doc.documentElement.style.fontSize="";app.frame.style.height="800px";app.frame.style.width="400px";}
      app.reiniciarMemoria();});
    test("con teclado: Enter en la X lleva el foco a Deshacer, y Deshacer a la serie recuperada",app=>{abrir(app);
      const x=app.$("#sl_press_banca_db_2 .del");x.focus();
      x.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Enter",bubbles:true}));
      expect(app.ev("sessionLog").press_banca_db).toHaveLength(2);
      expect(app.doc.activeElement).toBe(app.$("#toast .tact"));
      app.doc.activeElement.click();
      expect(app.ev("sessionLog").press_banca_db).toHaveLength(3);
      expect(app.doc.activeElement).toBe(app.$("#sl_press_banca_db_2 .v"));
      app.reiniciarMemoria();});
  });
  /* HU-63: el titulo de la hoja de conflicto, «Tienes <rutina> a medias», se
     cortaba con elipsis justo en «a medias» (todas las rutinas de la madre a
     320 px, y con letra grande tambien a 375). Ahora salta de linea */
  escenario("Pantallas · hoja de conflicto a 320 px (madre)",F.madre,()=>{
    test("el título «Tienes … a medias» no se corta con ninguna rutina, a 320 y a 375 con letra grande",app=>{
      const raiz=app.doc.documentElement,cortados=[];
      try{app.frame.style.width="320px";anchoUtil(app,320);
        expect(app.leer("rp_session").key).toBe("salud_fuerza_b");
        app.w.openRoutine("salud_fuerza_a");app.w.startRoutine();
        expect(app.$("#planov").classList.contains("show")).toBe(true);
        const t=app.$("#planTitle");
        expect(t.textContent).toBe("Tienes "+app.ev("ROUTINES").salud_fuerza_b.name+" a medias");
        for(const [ancho,md] of [[320,null],[375,"19.5px"]]){anchoUtil(app,ancho);
          if(md)raiz.style.setProperty("--t-md",md);
          Object.keys(app.ev("ROUTINES")).forEach(k=>{t.textContent="Tienes "+app.ev("ROUTINES")[k].name+" a medias";
            if(t.scrollWidth>t.clientWidth)cortados.push(ancho+" "+k);});}}
      finally{raiz.style.removeProperty("--t-md");app.frame.style.width="400px";}
      expect(cortados).toEqual([]);
      app.reiniciarMemoria();});
  });

  /* HU-13: «¿Cuántas más podías?» tambien en los ejercicios sin carga. Antes
     solo salia con peso; ahora la reserva mueve la propuesta tambien sin carga,
     asi que la fila sale en flexiones en la pared y remo con banda, se guarda
     en la serie (s.rir) y la siguiente propuesta la usa */
  escenario("Pantallas · reserva en los pasos sin carga (HU-13)",F.vacio,()=>{
    [["salud_fuerza_a","flexiones_pared"],["salud_fuerza_b","remo_banda"]].forEach(([k,id])=>{
      test("en "+id+" el paso muestra la fila de reserva y la elegida se guarda en la serie",async app=>{
        app.reiniciarMemoria();app.sembrar(F.vacio);
        expect(app.ev("EX")[id].load).toBe(false);
        app.w.openRoutine(k);app.w.startRoutine(id);
        expect(app.ev("steps[stepi].id")).toBe(id);
        expect(app.$("#lw")).toBe(null);
        const fila=app.$("#guided .rirrow");
        expect(fila).toBeTruthy();
        expect(fila.getAttribute("role")).toBe("group");
        expect(app.texto("#guided .rirrow span")).toBe("¿Cuántas más podías hacer? 0 = ninguna más");
        const botones=()=>app.$$("#guided .rirrow .rirb");
        expect(botones().map(b=>b.textContent)).toEqual(["0","1","2","3+"]);
        expect(botones().every(b=>b.getAttribute("aria-pressed")==="false")).toBe(true);
        /* va despues de las reps y de la linea de ayuda, y antes de las series y del boton */
        ["#guided .logrow","#guided .gayuda"].forEach(q=>expect([q,!!(app.$(q).compareDocumentPosition(fila)&4)]).toEqual([q,true]));
        ["#guided .sets","#guided .gpie .gbtn"].forEach(q=>expect([q,!!(fila.compareDocumentPosition(app.$(q))&4)]).toEqual([q,true]));
        app.ev("curReps=8");
        botones()[3].click();
        expect(botones().map(b=>b.getAttribute("aria-pressed"))).toEqual(["false","false","false","true"]);
        expect(app.ev("curRir")).toBe(3);
        app.w.logSet();
        await app.hasta(()=>{const s=app.leer("rp_session");return s&&s.log[id];},3000,"la serie en rp_session");
        expect(app.leer("rp_session").log[id].map(x=>[x.w,x.reps,x.rir])).toEqual([[0,8,3]]);
        /* la siguiente serie arranca sin reserva marcada */
        expect(app.ev("curRir")).toBe(null);
        const res=app.w.finishSession(k,"guided");
        expect(res.summary.sets).toBe(1);
        const l=app.leer("rp_logs")[id];
        expect(l.map(r=>r.sets.map(x=>[x.w,x.reps,x.rir]))).toEqual([[[0,8,3]]]);
        /* y la proxima propuesta la usa: 8 con reserva 3+ → 10, sin hablar de peso */
        const t=app.w.todayTarget(k,id);
        expect([t.reps,t.why]).toEqual([10,"La vez pasada 8 con reserva 3+: hoy 10"]);
        app.reiniciarMemoria();app.w.openRoutine(k);app.w.startRoutine(id);
        expect(app.texto("#lr")).toBe("10");
        expect(app.texto("#guided .gayuda")).toContain("La vez pasada 8 con reserva 3+: hoy 10");
        expect(app.masTexto(".qwhy")).toContain("La vez pasada 8 con reserva 3+: hoy 10");
        expect(app.masTexto(".last")).toContain("La última vez: 8 reps");
        app.reiniciarMemoria();});});
    test("con carga la fila sigue igual",app=>{
      app.reiniciarMemoria();app.sembrar(F.vacio);
      app.w.openRoutine("salud_fuerza_a");app.w.startRoutine("press_hombro_db");
      expect(!!app.$("#lw")).toBe(true);
      expect(app.$$("#guided .rirrow .rirb").map(b=>b.textContent)).toEqual(["0","1","2","3+"]);
      app.reiniciarMemoria();});
  });

  /* ==== HU-62: «Continuar» va al siguiente sin hacer y la lista dice lo mismo ==== */
  escenario("Pantallas · «Continuar» va al siguiente sin hacer (HU-62)",Fixtures.largo(F.dueno),()=>{
    const K="gym_empuje";
    const fila=(app,id)=>app.$('#routine .exgroup .ex[data-ex="'+id+'"]');
    /* la cifra del anillo y la del boton; el boton solo la dice con algo hecho */
    const cifras=app=>{const m=/Continuar · (\d+) de (\d+) hechos?/.exec(app.texto("#routCta .btn:not(.sec)"));
      return {anillo:app.texto("#routProg"),boton:m?m[1]+"/"+m[2]:null};};
    const desdeCero=app=>{app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine(K);};
    /* el color de fondo efectivo: el primero no transparente hacia arriba */
    const fondo=(app,el)=>{for(let a=el;a;a=a.parentElement){const c=app.w.getComputedStyle(a).backgroundColor;
      if(c&&c!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(c))return c;}return app.w.getComputedStyle(app.doc.body).backgroundColor;};
    test("con los 3 primeros de 14 marcados desde la lista, 1 toque en Continuar abre la serie 1 del cuarto",app=>{
      desdeCero(app);const l=app.w.effList(K);expect(l.length).toBe(14);
      l.slice(0,3).forEach(id=>fila(app,id).querySelector(".exck").click());
      expect(cifras(app)).toEqual({anillo:"3/14",boton:"3/14"});
      expect(app.$("#routine .ex.next").dataset.ex).toBe(l[3]);
      app.$("#routCta .btn:not(.sec)").click();
      expect(app.activa()).toBe("guided");
      expect([app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")]).toEqual([l[3],1]);
      /* el paso elegido se guarda: volver y Continuar, o recargar, vuelve a el */
      expect(app.leer("rp_session").stepi).toBe(app.ev("stepi"));
      app.reiniciarMemoria();});
    test("a mitad de un ejercicio (serie 2 de 4) Continuar retoma ahí, y esa es la fila que destaca",app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);
      const st=app.w.buildSteps(K),i=st.findIndex(x=>x.id==="press_banca_db"&&x.setNo===2),ini=F.inicio(20);
      expect(st.filter(x=>x.id==="press_banca_db").length).toBe(4);
      const D=F.dueno();D.rp_session={v:1,key:K,date:F.fecha(0),startedAt:ini,lastAt:ini+60000,stepi:i,src:"guided",
        log:{press_banca_db:[{w:30,reps:8,t:ini+30000}]}};
      app.sembrar(D);app.w.openRoutine(K);
      expect(app.$("#routine .ex.next").dataset.ex).toBe("press_banca_db");
      expect(!!fila(app,"press_banca_db").querySelector(".diag.big")).toBe(true);
      /* a medias aun no esta hecho (HU-95): su fila sigue sin visto, y la cifra es la de los vistos */
      expect(cifras(app)).toEqual({anillo:"0/14",boton:null});expect(app.texto("#routCta .btn:not(.sec)")).toBe("Continuar");
      app.$("#routCta .btn:not(.sec)").click();
      expect([app.ev("stepi"),app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")]).toEqual([i,"press_banca_db",2]);
      /* con el ejercicio ya visto desde la lista, el guardado deja de mandar */
      app.w.openRoutine(K);fila(app,"press_banca_db").querySelector(".exck").click();
      expect(app.$("#routine .ex.next").dataset.ex).toBe(app.w.effList(K)[0]);
      app.$("#routCta .btn:not(.sec)").click();
      expect([app.ev("stepi"),app.ev("steps[stepi].id")]).toEqual([0,app.w.effList(K)[0]]);
      app.reiniciarMemoria();});
    /* con dos vistos y el tercero por la serie 2, el boton decia «3 de 14 hechos» y la lista enseñaba dos */
    test("un ejercicio a medias no cuenta como hecho en ningún sitio: la cifra es la de los vistos de la lista",async app=>{
      desdeCero(app);const l=app.w.effList(K);l.slice(0,2).forEach(id=>fila(app,id).querySelector(".exck").click());
      app.w.startRoutine("press_banca_db");app.ev("curW=20");app.w.logSet();app.ev("clearTimer()");expect(app.leer("rp_session").log.press_banca_db).toHaveLength(1);
      app.$("#guided .gcount").click();expect(app.texto("#planBody .finhead")).toContain("2 de 14 hechos");app.w.closePlan();await app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre la hoja");await app.espera(30);
      app.w.openRoutine(K);expect(app.$$("#routine .exgroup .ex.checked")).toHaveLength(2);expect(cifras(app)).toEqual({anillo:"2/14",boton:"2/14"});
      app.w.renderHome();expect(app.texto("#todayCard")).toContain("2 de 14 hechos · sin cerrar · 1 serie");expect(app.w.remText(app.w.today())).toBe("Te quedan 12 ejercicios de Empuje");
      app.w.openRoutine("gym_tiron");app.$("#routCta .btn:not(.sec)").click();expect(app.texto("#planBody")).toContain("Empuje · 2 de 14 hechos · 1 serie");app.w.closePlan();await app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre la hoja");await app.espera(30);
      /* al terminar todas sus series si, y sigue por donde iba */
      app.w.openRoutine(K);app.$("#routCta .btn:not(.sec)").click();expect([app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")]).toEqual(["press_banca_db",2]);
      for(let i=2;i<=4;i++){app.ev("curW=20");app.w.logSet();app.ev("clearTimer()");if(i<4)app.w.skipRest();}
      app.w.skipRest();app.ev("clearTimer()");app.w.openRoutine(K);expect(cifras(app)).toEqual({anillo:"3/14",boton:"3/14"});app.reiniciarMemoria();});
    test("el botón y el anillo dicen la misma cifra con 0 hechos, a medias, con series sin visto (que no suman) y con todos hechos",app=>{
      desdeCero(app);const l=app.w.effList(K);
      expect(cifras(app)).toEqual({anillo:"0/14",boton:null});
      expect(app.texto("#routCta .btn:not(.sec)")).toBe("Empezar Empuje");
      fila(app,l[5]).querySelector(".exck").click();
      expect(cifras(app)).toEqual({anillo:"1/14",boton:"1/14"});
      /* la de aMedias: tres vistos, uno de ellos con series */
      app.reiniciarMemoria();app.sembrar(F.aMedias);app.w.openRoutine(K);
      expect(cifras(app)).toEqual({anillo:"3/14",boton:"3/14"});
      /* una serie sin visto no suma, en ninguno de los dos (HU-95) */
      app.w.startRoutine("fondos_paralelas");app.$("#guided .gbtn.go").click();app.ev("clearTimer()");
      app.w.openRoutine(K);expect(cifras(app)).toEqual({anillo:"3/14",boton:"3/14"});
      l.forEach(id=>{const f=fila(app,id);if(!f.classList.contains("checked"))f.querySelector(".exck").click();});
      expect(cifras(app)).toEqual({anillo:"14/14",boton:"14/14"});
      expect(app.$("#routine .ex.next")).toBe(null);
      app.reiniciarMemoria();});
    test("al marcar un visto, la figura grande pasa a la nueva siguiente en el acto, la marcada encoge como una hecha y el scroll no se mueve",async app=>{
      desdeCero(app);const l=app.w.effList(K);await app.w.figuraLista(app.w.figuraDe(l[3]));await app.espera(50);
      const f0=fila(app,l[2]);app.w.scrollTo(0,f0.offsetTop-300);await app.espera(50);
      const y=app.w.scrollY;expect(y).toBeGreaterThan(0);
      fila(app,l[0]).querySelector(".exck").click();fila(app,l[1]).querySelector(".exck").click();
      expect(fila(app,l[2]).classList.contains("next")).toBe(true);
      const alto0=fila(app,l[2]).getBoundingClientRect().height;
      fila(app,l[2]).querySelector(".exck").click();
      /* sin esperar: el cambio es sincrono, muy por debajo de 300 ms */
      const nx=fila(app,l[3]),d=nx.querySelector(".diag");
      expect([nx.classList.contains("next"),d.classList.contains("big")]).toEqual([true,true]);
      expect(d.getBoundingClientRect().width).toBeGreaterThan(70);
      expect(!!d.querySelector("svg.figmov.corre")||!!d.querySelector("svg")).toBe(true);
      if(app.w.figuraAnim(l[3],false))expect(!!d.querySelector("svg.figmov.corre")).toBe(true);
      const hecha=fila(app,l[2]);
      expect([hecha.classList.contains("next"),!!hecha.querySelector(".diag.big"),!!hecha.querySelector(".figmov.corre")]).toEqual([false,false,false]);
      expect(app.w.scrollY).toBe(y);
      await app.espera(80);expect(app.w.scrollY).toBe(y);
      const alto=hecha.getBoundingClientRect().height;expect(alto).toBeLessThan(alto0);
      /* mide lo mismo que pintada hecha desde el principio */
      app.w.openRoutine(K,true);expect(Math.abs(fila(app,l[2]).getBoundingClientRect().height-alto)).toBeLessThan(1);
      app.reiniciarMemoria();});
    test("un solo primario sólido, el botón fijo; el play de la siguiente va en tinte, en los dos temas",app=>{
      desdeCero(app);fila(app,app.w.effList(K)[0]).querySelector(".exck").click();
      ["dark","light"].forEach(tema=>{app.doc.documentElement.setAttribute("data-theme",tema);
        const ref=app.doc.createElement("div");ref.style.background="var(--primary)";app.doc.body.appendChild(ref);
        const prim=app.w.getComputedStyle(ref).backgroundColor;ref.remove();
        const solidos=app.$$("#routine button,#routine [role=button]").filter(b=>b.getClientRects().length&&app.w.getComputedStyle(b).backgroundColor===prim);
        expect(solidos.length).toBe(1);expect(solidos[0]).toBe(app.$("#routCta .btn:not(.sec)"));
        const nx=app.$("#routine .ex.next .exstart"),otro=app.$("#routine .ex:not(.next):not(.checked) .exstart");
        expect(app.w.getComputedStyle(nx).backgroundColor).toBe(app.w.getComputedStyle(otro).backgroundColor);});
      app.doc.documentElement.setAttribute("data-theme","dark");app.reiniciarMemoria();});
    test("las etiquetas se leen con palabras: ni «×/sem» ni otra clave",async app=>{
      desdeCero(app);const mal=[];
      for(const k of Object.keys(app.ev("ROUTINES"))){app.w.openRoutine(k);app.$$("#routine .badge,#routine .chip").map(b=>b.textContent.trim()).filter(t=>/[×/\d]/.test(t)).forEach(t=>mal.push(k+": "+t));}
      expect(mal).toEqual([]);app.reiniciarMemoria();});
    test("cada fila: nombre, objetivo y como mucho una etiqueta; la familia, una vez en la cabecera del bloque; el cambio dice «Cambiar»",async app=>{
      desdeCero(app);const malos=[];
      for(const k of Object.keys(app.ev("ROUTINES"))){app.w.openRoutine(k);await app.espera(30);
        app.$$("#routine .exgroup").forEach(g=>{
          const filas=[...g.querySelectorAll(".ex")],titulo=g.querySelector(".blockt .btit").textContent.trim();
          const fam=[...g.querySelectorAll(".blockt .badge")].map(b=>b.textContent);
          if(new Set(fam).size!==fam.length)malos.push(k+" · "+titulo+": familia repetida "+fam);
          filas.forEach(f=>{const id=f.dataset.ex,tx=f.querySelector(".top>[role=button]");
            /* etiqueta: lo que solo se lee (ajustado). Cambiar, Quitar y Editar
               son acciones; Cambiar no va con las otras dos */
            const etiquetas=[...tx.querySelectorAll(".badge,.chip:not([role=button])")];
            if(etiquetas.length>1)malos.push(k+" · "+id+": "+etiquetas.length+" etiquetas");
            [...tx.querySelectorAll(".badge")].forEach(b=>malos.push(k+" · "+id+": etiqueta de familia en la fila «"+b.textContent+"»"));
            const t=(app.ev("EX")[id]||{}).tag;
            /* HU-108: la etiqueta habla del bloque entero, y en una de fuerza se leia «haz fuerza todos los dias» */
            if(fam.length&&(app.ev("GYMKEYS").indexOf(k)>=0||t!=="diario"))malos.push(k+" · "+titulo+" · "+id+": dice «"+fam+"» y no es de diario");
            if(k==="postura_movilidad"&&!/Calentamiento|Opcionales/.test(titulo)&&fam.indexOf("Se puede a diario")<0)malos.push(k+" · "+id+": su familia no esta en la cabecera");
            const ch=[...tx.querySelectorAll(".chip")].find(c=>/swap/.test(c.getAttribute("onclick")||""));
            if(ch&&ch.textContent.trim()!=="Cambiar")malos.push(k+" · "+id+": el chip dice «"+ch.textContent.trim()+"»");
            const l=tx.querySelector(".exl");if(!l||!l.offsetHeight)return;
            const m=l.querySelector(".meta"),b=l.querySelector(".badges"),lh=parseFloat(app.w.getComputedStyle(m).lineHeight)||m.offsetHeight;
            const z=l.querySelector(".zn:not(.fuera)");
            if(z&&m.getClientRects().length&&m.offsetHeight>lh*1.6)malos.push(k+" · "+id+": la zona parte la linea del objetivo");
            if(b&&b.offsetTop>m.offsetTop+2&&m.getBoundingClientRect().width+b.getBoundingClientRect().width+8<l.clientWidth-1)
              malos.push(k+" · "+id+": la etiqueta baja de linea cabiendo al lado");});});}
      expect(malos).toEqual([]);app.reiniciarMemoria();});
    test("los opcionales sin agregar se leen con 4,5:1 o más, sin opacity, en los dos temas",app=>{
      desdeCero(app);
      /* la entrada de la pantalla parte de opacity 0: se mide con ella acabada */
      app.doc.getAnimations().forEach(a=>{const f=a.effect&&a.effect.getComputedTiming().endTime;if(isFinite(f))a.finish();});
      ["dark","light"].forEach(tema=>{app.doc.documentElement.setAttribute("data-theme",tema);
        const off=app.$$("#routine .ex.off");expect(off.length).toBeGreaterThan(0);
        off.forEach(f=>{for(let a=f;a;a=a.parentElement)expect(app.w.getComputedStyle(a).opacity).toBe("1");
          f.querySelectorAll(".nm,.meta").forEach(t=>{expect(contraste(app.w.getComputedStyle(t).color,fondo(app,t))).toBeGreaterThan(4.5);});});});
      app.doc.documentElement.setAttribute("data-theme","dark");app.reiniciarMemoria();});
    /* con HU-66 la flecha en la confirmacion vuelve a esa serie para
       corregirla, y la siguiente flecha va al paso anterior */
    test("la flecha durante la confirmación de «Registrar serie» vuelve a esa serie y no salta luego al descanso; salir en la confirmación guarda el paso siguiente",async app=>{
      desdeCero(app);app.w.startRoutine("press_banca_db");const i=app.ev("stepi");
      /* con menos movimiento no hay confirmacion: aqui se mira la de siempre, en las dos pasadas */
      const mm=app.w.matchMedia;app.w.matchMedia=q=>/reduced-motion/.test(q)?{matches:false}:mm.call(app.w,q);
      try{app.$("#guided .gbtn.go").click();expect(app.ev("serieTO")).not.toBe(null);
        /* y tocar la serie recien apuntada no abre un campo que el descanso se llevaria */
        const v=app.$("#sl_press_banca_db_0 .v");expect(!!v).toBe(true);v.click();expect(app.$("#sl_press_banca_db_0 input")).toBe(null);
        app.$("#guided .gtop .icbtn").click();
        expect(app.ev("stepi")).toBe(i);await app.espera(400);
        expect(!!app.$("#guided .ring.rest")).toBe(false);expect(app.ev("stepi")).toBe(i);
        expect(app.ev("sessionLog.press_banca_db.length")).toBe(1);
        app.$("#guided .gtop .icbtn").click();expect(app.ev("stepi")).toBe(i-1);
        /* con la serie 1 hecha se entra por la 2; al salir confirmandola, queda la 3 */
        app.w.startRoutine("press_banca_db");expect(app.ev("stepi")).toBe(i+1);app.$("#guided .gbtn.go").click();
        app.w.guidedExit();const queda=app.leer("rp_session");
        expect([queda.stepi,queda.log.press_banca_db.length]).toEqual([i+2,2]);}
      finally{app.w.matchMedia=mm;}
      app.reiniciarMemoria();});
  });

  /* ==== HU-65: terminar desde el guiado, con un solo final ==== */
  escenario("Pantallas · terminar desde el guiado, con un solo final (HU-65)",Fixtures.largo(F.dueno),()=>{
    const K="gym_empuje";
    const fila=(app,id)=>app.$('#routine .exgroup .ex[data-ex="'+id+'"]');
    const boton=(app,sel,txt)=>app.$$(sel).find(b=>b.textContent.indexOf(txt)>=0);
    /* la pantalla de fin, con sus tres cifras y su pie */
    const esFinal=app=>{expect(app.activa()).toBe("guided");expect(!!app.$("#guided .done h2")).toBe(true);
      const c=app.$$("#guided .donesum>div");expect(c.length).toBe(3);
      expect(app.texto("#guided .done")).not.toContain("sin carga");
      expect(!!boton(app,"#guided .donepie button","Volver al inicio")).toBe(true);return c;};
    /* la hoja se cierra con el atras, que con el reloj virtual llega cuando
       llega: antes de rehacer el iframe, que llegue (si no, el atras cae en
       el iframe nuevo) */
    const asienta=async app=>{await app.hasta(()=>!app.$("#finov.show,#planov.show"),3000,"que se cierre la hoja");await app.espera(30);};
    test("desde una serie, el descanso, un sostén o el primer paso: 2 toques (el contador y «Terminar y guardar») hasta la pantalla de fin",async app=>{
      const P="postura_completa",casos=[["en el descanso, con récord",K,a=>{a.w.startRoutine("press_banca_db");a.ev("curW=200");a.$("#guided .gbtn.go").click();}],
        ["en una serie, con algo hecho",K,a=>{a.w.startRoutine("press_banca_db");a.ev("curW=30");a.w.logSet();a.ev("clearTimer()");a.w.skipRest();}],
        ["en el primer paso, con un visto",K,a=>{a.w.markCheck(K,"wall_angels",true);a.w.startRoutine();}],
        ["en un sostén",P,a=>{a.w.markCheck(P,"gato_camello",true);const h=a.w.buildSteps(P).find(x=>x.kind==="timer");a.w.startRoutine(h.id);
          expect(!!a.$("#guided #startT")).toBe(true);}]];
      for(const [nombre,k,prepara] of casos){await app.arrancar(F.dueno);app.w.openRoutine(k);prepara(app);
        if(nombre.indexOf("descanso")>=0)await app.hasta(()=>app.$("#guided .ring.rest"),2000,"el descanso");
        app.calma();
        const n0=app.leer("rp_history").length;
        app.$("#guided .gtop .gcount").click();                              /* toque 1 */
        expect(app.$("#planov").classList.contains("show")).toBe(true);
        expect(app.texto("#planTitle")).toBe("Lo que queda");
        boton(app,"#planBody button","Terminar y guardar").click();          /* toque 2 */
        esFinal(app);await asienta(app);
        expect([nombre,app.$("#planov").classList.contains("show")]).toEqual([nombre,false]);
        expect([nombre,app.leer("rp_history").length]).toEqual([nombre,n0+1]);
        expect(app.leer("rp_session")).toBe(null);
        if(nombre.indexOf("récord")>=0)expect(!!app.$("#guided .doneprs")).toBe(true);
        app.reiniciarMemoria();}});
    test("«Lo que queda» lista los pendientes y tocar uno lleva a su primera serie",async app=>{
      await app.arrancar(F.dueno);app.w.openRoutine(K);const l=app.w.effList(K);
      l.slice(0,2).forEach(id=>app.w.markCheck(K,id,true));app.w.startRoutine("press_banca_db");
      app.$("#guided .gcount").click();
      const ids=app.$$("#planBody .quedalist [role=button]").map(b=>b.getAttribute("onclick").match(/'([^']+)'/)[1]);
      expect(ids).toEqual(app.w.pendientes(K));expect(ids.indexOf(l[0])).toBe(-1);expect(ids[0]).toBe(l[2]);
      app.$$("#planBody .quedalist [role=button]")[1].click();
      expect([app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")]).toEqual([ids[1],1]);
      await asienta(app);expect(app.$("#planov").classList.contains("show")).toBe(false);
      expect(app.activa()).toBe("guided");app.reiniciarMemoria();});
    test("cerrar desde la hoja «Finalizar rutina» acaba en la misma pantalla de fin",async app=>{
      await app.arrancar(F.dueno);app.w.openRoutine(K);fila(app,"wall_angels").querySelector(".exck").click();
      app.$("#routCta .btn.sec").click();expect(app.$("#finov").classList.contains("show")).toBe(true);
      boton(app,"#finBody .btn","Finalizar y guardar").click();
      const c=esFinal(app);await asienta(app);
      expect(app.$("#finov").classList.contains("show")).toBe(false);expect(app.activa()).toBe("guided");
      expect(c[0].textContent).toContain("1");expect(app.leer("rp_history")[0].key).toBe(K);
      app.reiniciarMemoria();});
    test("el rescate de otro día al abrir la app tambien acaba en la pantalla de fin",async app=>{
      await app.arrancar(F.sinCerrar);expect(app.texto("#finTitle")).toBe("Entreno sin cerrar");
      boton(app,"#finBody .btn","Finalizar y guardar").click();esFinal(app);await asienta(app);app.calma();
      expect(app.leer("rp_session")).toBe(null);
      boton(app,"#guided .donepie button","Volver al inicio").click();await app.espera(60);
      expect([app.activa(),(app.w.history.state||{}).v]).toEqual(["home","home"]);app.reiniciarMemoria();});
    for(const camino of ["guiado","hoja"])
      test("«Volver al inicio» deja Inicio activa (v:'home') y el atrás del teléfono no reabre la rutina ni el guiado (desde "+camino+")",async app=>{
        /* dos entradas de Inicio detras, de este documento: el atras desde la
           primera saldria de la app (en el telefono) o del arnes */
        await app.arrancar(F.dueno);app.w.history.pushState({v:"home"},"");app.w.history.pushState({v:"home"},"");app.w.openRoutine(K);
        if(camino==="guiado"){app.w.startRoutine("press_banca_db");app.w.logSet();app.ev("clearTimer()");app.calma();
          app.$("#guided .gcount").click();boton(app,"#planBody button","Terminar y guardar").click();}
        else{fila(app,"wall_angels").querySelector(".exck").click();app.w.openFinish();boton(app,"#finBody .btn","Finalizar y guardar").click();}
        esFinal(app);
        /* con el reloj virtual el atras de la app puede llegar despues: se espera
           a la entrada de Inicio, no un tiempo */
        boton(app,"#guided .donepie button","Volver al inicio").click();
        await app.hasta(()=>(app.w.history.state||{}).v==="home"&&!app.$("#finov.show,#planov.show"),3000,"la entrada de Inicio");
        await app.espera(50);
        expect([app.activa(),(app.w.history.state||{}).v]).toEqual(["home","home"]);
        expect(app.$('.nav .tab[data-v="home"]').classList.contains("on")).toBe(true);
        const vistos=[];const oye=e=>vistos.push((e.state||{}).v||"home");app.w.addEventListener("popstate",oye);
        app.w.history.back();await app.hasta(()=>vistos.length,3000,"el atras");await app.espera(50);app.w.removeEventListener("popstate",oye);
        expect(app.activa()).toBe("home");expect(vistos).toEqual(["home"]);
        app.reiniciarMemoria();});
    test("la hoja y la pantalla de fin: tres cifras; sin series, «—» y «kg movidos»; en una rutina sin carga, los minutos",async app=>{
      for(const [k,et] of [[K,"kg movidos"],["postura_movilidad","minutos"]]){
        await app.arrancar(F.vacio);app.w.openRoutine(k);app.$$("#routine .ex .exck")[0].click();app.w.openFinish();
        const fs=app.$$("#finBody .finsum .fs");expect(fs.length).toBe(3);
        expect([k,fs[2].querySelector("span").textContent]).toEqual([k,et]);
        if(et==="kg movidos")expect(fs[2].querySelector("b").textContent).toBe("—");
        expect(app.texto("#finBody")).not.toContain("sin carga");
        boton(app,"#finBody .btn","Finalizar y guardar").click();const c=esFinal(app);
        expect([k,c[2].querySelector("span").textContent]).toEqual([k,et]);
        await asienta(app);app.reiniciarMemoria();}});
    test("los kg movidos, con punto de miles desde 10 000; por debajo, como se escriben",app=>{
      expect([48,5045.5,9999,10000,11692.4,1250000].map(app.ev("kgTotal"))).toEqual(["48","5045,5","9999","10.000","11.692","1.250.000"]);
      expect(app.w.terceraCifra(K,11692,60)).toContain("<b>11.692</b><span>kg movidos");
      /* igual en el calendario, con y sin total guardado, y en la curva de volumen */
      const fila={sets:[{w:120,reps:60},{w:120,reps:60}]};
      expect(app.w.dayTotals({sets:2,vol:14400,exDone:1},[fila])).toContain("14.400 kg");expect(app.w.dayTotals({},[fila])).toContain("14.400 kg");
      app.w.prefSet("chartMetric","vol");const c=app.w.exChart("press_banca_db",{press_banca_db:[{date:app.w.dOffset(7),sets:[{w:100,reps:110}]},{date:app.w.today(),sets:[{w:100,reps:139}]}]});
      expect(c).toContain("Récord 13.900 kg");expect(c).not.toMatch(/1\d{4}/);});
    test("«Descartar sin guardar» va en rojo y su confirmación dice «Descartar sesión» o «Conservar»",async app=>{
      await app.arrancar(F.dueno);app.w.openRoutine(K);fila(app,"wall_angels").querySelector(".exck").click();app.w.openFinish();
      ["dark","light"].forEach(tema=>{app.doc.documentElement.setAttribute("data-theme",tema);
        const b=boton(app,"#finBody button","Descartar sin guardar"),ref=app.doc.createElement("span");
        ref.style.color="var(--danger-ink)";app.doc.body.appendChild(ref);
        expect(app.w.getComputedStyle(b).color).toBe(app.w.getComputedStyle(ref).color);ref.remove();
        expect(contraste(app.w.getComputedStyle(b).color,app.w.getComputedStyle(b).backgroundColor)).toBeGreaterThan(4.5);});
      app.doc.documentElement.setAttribute("data-theme","dark");
      const n=app.w.__dialogos.length;boton(app,"#finBody button","Descartar sin guardar").click();
      expect(app.$$("#finBody button").map(b=>b.textContent.trim())).toEqual(["Descartar entreno","Conservar"]);
      expect(app.w.__dialogos.length).toBe(n);
      boton(app,"#finBody button","Conservar").click();
      expect(!!boton(app,"#finBody .btn","Finalizar y guardar")).toBe(true);expect(app.w.isChecked(K,"wall_angels")).toBe(true);
      boton(app,"#finBody button","Descartar sin guardar").click();boton(app,"#finBody button","Descartar entreno").click();
      await asienta(app);expect(app.w.isChecked(K,"wall_angels")).toBe(false);expect(app.leer("rp_session")).toBe(null);
      app.reiniciarMemoria();});
    test("por debajo del 60 % la hoja dice cuántos faltan, sin contar calentamientos; «Equilibrio» pide 5 de 8",async app=>{
      const prueba=async(k,hechosPrincipales,falta,cuenta)=>{await app.arrancar(F.vacio);app.w.openRoutine(k);
        const b=app.w.routineBuckets(k),cal=b.cal.map(x=>x.id),base=b.ent.concat(b.se).map(x=>x.id);
        cal.concat(base.slice(0,hechosPrincipales)).forEach(id=>app.w.markCheck(k,id,true));
        app.w.openFinish();const t=app.texto("#finBody .semaviso");
        expect([k,hechosPrincipales,t]).toEqual([k,hechosPrincipales,falta?"Para que cuente en tu semana, registra al menos "+falta+" "+(falta===1?"ejercicio":"ejercicios")+" más":""]);
        app.$("#finov").classList.remove("show");
        app.w.startRoutine(base[0]);app.$("#guided .gcount").click();
        expect(app.texto("#planBody .semaviso")).toBe(t);
        boton(app,"#planBody button","Terminar y guardar").click();await asienta(app);
        const h=app.leer("rp_history")[0];expect([h.exBase,h.exBaseDone]).toEqual([base.length,hechosPrincipales]);
        expect([k,hechosPrincipales,app.w.weekStats().hechas]).toEqual([k,hechosPrincipales,cuenta]);
        app.reiniciarMemoria();};
      const eq=app.w.routineBuckets("salud_equilibrio");expect([eq.cal.length,eq.ent.length+eq.se.length]).toEqual([5,8]);
      /* con el total de antes, 5 calentamientos y 3 principales ya eran el 60 % de 13 */
      await prueba("salud_equilibrio",3,2,0);await prueba("salud_equilibrio",4,1,0);await prueba("salud_equilibrio",5,0,1);
      /* Empuje: 7 principales y 2 del bloque secundario, el 60 % de 9 son 6 */
      await prueba(K,2,4,0);await prueba(K,6,0,1);});
    test("las sesiones de antes, sin exBase, siguen contando con el total",app=>{
      const h=[{key:"gym_empuje",name:"Empuje",iso:new Date().toISOString(),date:"x",exDone:8,exTotal:13}];
      app.sembrar({rp_history:h});expect(app.w.weekStats().hechas).toBe(1);
      h[0].exDone=7;app.sembrar({rp_history:h});expect(app.w.weekStats().hechas).toBe(0);
      h[0].exBase=8;h[0].exBaseDone=5;app.sembrar({rp_history:h});expect(app.w.weekStats().hechas).toBe(1);
      app.sembrar(F.dueno);});
  });

  /* ==== HU-66: la flecha, salir y los numeros del guiado sin sorpresas ==== */
  escenario("Pantallas · flecha, salir y números del guiado sin sorpresas (HU-66)",Fixtures.largo(F.dueno),()=>{
    const K="gym_empuje",PB="press_banca_db";
    const abre=(app,semilla)=>{app.reiniciarMemoria();app.sembrar(semilla||F.dueno);app.w.openRoutine(K);app.w.startRoutine(PB);};
    /* la serie de ahora con w kg y r reps, y al descanso */
    const registra=async(app,w,r)=>{app.ev("curW="+w+";curReps="+r);app.w.renderStep(true);
      await app.espera(350);app.calma();app.$("#guided .gbtn.go").click();
      /* con menos movimiento el descanso se pinta en el acto y no oye nada durante SERIE_MS */
      await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");app.calma();};
    const anotadas=app=>((app.leer("rp_session")||{log:{}}).log[PB]||[]).map(x=>x.w+"x"+x.reps+(x.rir!=null?" r"+x.rir:""));
    const flecha=app=>app.$('#guided .gtop .icbtn[aria-label="Paso anterior"]');
    test("en el descanso de la serie 2, un toque en la flecha abre la serie 2 con sus valores y «Registrar» la sustituye",async app=>{
      abre(app);const i0=app.ev("stepi");
      await registra(app,20,10);app.w.skipRest();
      expect(app.ev("steps[stepi].setNo")).toBe(2);
      app.w.setRir(1);await registra(app,22.5,8);
      expect(anotadas(app)).toEqual(["20x10","22.5x8 r1"]);
      const hora=app.leer("rp_session").log[PB][1].t;
      flecha(app).click();
      expect(!!app.$("#guided .ring.rest")).toBe(false);
      expect([app.ev("stepi"),app.ev("steps[stepi].setNo")]).toEqual([i0+1,2]);
      expect([app.texto("#lw"),app.texto("#lr")]).toEqual(["22,5","8"]);
      expect(app.$$("#guided .rirb").map(b=>b.getAttribute("aria-pressed"))).toEqual(["false","true","false","false"]);
      expect(app.texto("#guided .last.corrige")).toContain("Corrigiendo la serie 2");
      /* corregir no es otra serie: se sustituye en su sitio, tambien en disco */
      app.w.adjR(1);await app.espera(350);app.calma();app.$("#guided .gbtn.go").click();
      await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");app.calma();
      expect(anotadas(app)).toEqual(["20x10","22.5x9 r1"]);
      expect(app.ev("sessionLog")[PB]).toHaveLength(2);
      expect(app.leer("rp_session").log[PB][1].t).toBe(hora);
      /* la siguiente es la serie 3, y la flecha de su paso va a la 2 */
      app.w.skipRest();expect(app.ev("steps[stepi].setNo")).toBe(3);
      expect(app.$("#guided .last.corrige")).toBe(null);
      flecha(app).click();expect(app.ev("steps[stepi].setNo")).toBe(2);
      expect(anotadas(app)).toEqual(["20x10","22.5x9 r1"]);
      app.reiniciarMemoria();});
    test("corrigiendo con la flecha, salir guarda el paso siguiente: al volver no se repite la serie",async app=>{
      abre(app);const i0=app.ev("stepi");
      await registra(app,20,10);flecha(app).click();
      expect(app.ev("stepi")).toBe(i0);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(app.leer("rp_session").stepi).toBe(i0+1);
      expect(anotadas(app)).toEqual(["20x10"]);
      app.reiniciarMemoria();});
    test("la X dice «Salir»; al salir, «Guardado. Sigue cuando quieras» 2,6 s y la tarjeta de hoy pasa a «En curso»",async app=>{
      abre(app);
      const x=app.$("#guided .gtop .gsalir");
      expect([x.tagName,x.textContent.trim()]).toEqual(["BUTTON","Salir"]);
      await registra(app,20,10);
      app.$("#guided .gtop .gsalir").click();
      await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(app.$("#toast").classList.contains("show")).toBe(true);
      expect(app.texto("#toast")).toBe("Guardado. Sigue cuando quieras");
      await app.espera(2400);expect(app.$("#toast").classList.contains("show")).toBe(true);
      await app.espera(400);expect(app.$("#toast").classList.contains("show")).toBe(false);
      tab(app,"home");
      expect(app.texto("#home .today .kick")).toBe("En curso");
      expect(app.texto("#home .today .tt")).toBe(app.ev("ROUTINES."+K+".name"));
      /* mirar y salir no deja sesion, y no dice que se guardo nada */
      abre(app);app.$("#guided .gtop .gsalir").click();
      await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(app.leer("rp_session")).toBe(null);
      expect(app.$("#toast").classList.contains("show")).toBe(false);
      app.reiniciarMemoria();});
    test("la pista de primera vez sale bajo la barra solo en la primera sesión guiada y se va al primer registro, para siempre",async app=>{
      const pista=()=>app.$("#guided .gpista");
      abre(app,F.vacio);
      expect(app.texto("#guided .gpista")).toBe("Tu entreno se guarda solo · la flecha vuelve un paso");
      expect(pista().getBoundingClientRect().top).not.toBeLessThan(app.$("#guided .gtop").getBoundingClientRect().bottom);
      /* sin tutorial: ninguna hoja ni capa encima */
      expect(app.$$(".ov.show,#bienvenida.show").length).toBe(0);
      app.w.guidedBack();app.w.startRoutine(PB);expect(!!pista()).toBe(true);
      await registra(app,20,10);
      expect(pista()).toBe(null);
      expect(app.leer("rp_prefs").pistaGuiado).toBe(true);
      expect(app.leer("rp_tips")).toBe(null);
      app.w.skipRest();expect(pista()).toBe(null);
      /* otra vez desde cero en memoria: lo recuerda rp_prefs */
      app.reiniciarMemoria();app.w.openRoutine(K);app.w.startRoutine(PB);expect(pista()).toBe(null);
      /* con sesiones ya hechas (datos de antes, sin la marca) no sale */
      abre(app);expect(app.leer("rp_prefs")&&app.leer("rp_prefs").pistaGuiado).toBeFalsy();expect(pista()).toBe(null);
      app.reiniciarMemoria();});
    test("peso y series se escriben igual en el guiado, «La última vez», la hoja de fin y el calendario, con coma y la unidad",async app=>{
      const conPunto=t=>/\d\.\d/.test(t);
      abre(app);
      const lab=()=>app.$$("#guided .stepper .lab").map(l=>l.textContent)[0];
      expect(lab()).toBe("Peso · por mancuerna");
      [".last",".qwhy",".previo"].forEach(q=>expect([q,conPunto(app.masTexto(q))]).toEqual([q,false]));expect(conPunto(app.texto("#guided .stage"))).toBe(false);
      expect(app.masTexto(".last")).toMatch(/^La última vez: [\d,]+ kg c\/u × \d+/);
      app.ev("curW=22.5");app.w.renderStep(true);expect(app.texto("#lw")).toBe("22,5");
      /* la unidad no se va con − y + ni al teclear */
      app.w.adjW(1);expect(lab()).toBe("Peso · por mancuerna");app.w.adjW(-1);expect(lab()).toBe("Peso · por mancuerna");
      app.w.editNum("w");expect(!!app.$("#numin")).toBe(true);expect(lab()).toBe("Peso · por mancuerna");
      const i=app.$("#numin");i.value="22.5";i.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Enter"}));
      expect([app.texto("#lw"),lab()]).toEqual(["22,5","Peso · por mancuerna"]);
      await registra(app,22.5,8);app.w.skipRest();
      expect(app.texto("#sl_"+PB+"_0 .v")).toBe("22,5 kg c/u × 8");
      app.w.openFinish();
      const fila=app.$$("#finov .setline.fin").find(f=>f.querySelector(".n").textContent===app.ev("sinParentesis")(PB));
      expect(fila.querySelector(".v").textContent.replace(/\s/g," ")).toBe("22,5 kg c/u × 8");
      expect(conPunto(app.texto("#finov .ovcard"))).toBe(false);
      app.$("#finov").classList.remove("show");
      app.w.finish();
      expect(conPunto(app.texto("#guided .done"))).toBe(false);
      tab(app,"history");
      const d=app.leer("rp_history")[0].date.split("/");app.w.calPick(d[2]+"-"+d[1]+"-"+d[0]);
      app.$$("#histBody .dayblock .hitem").forEach(h=>h.click());
      expect(app.texto("#histBody")).toContain("22,5 kg c/u × 8");
      app.$$("#histBody .daydet").forEach(x=>expect(conPunto(x.textContent)).toBe(false));
      app.reiniciarMemoria();tab(app,"home");});
    test("en un sostén de un lado el derecho arranca solo al acabar el izquierdo, y la reserva se pregunta sin jerga",async app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine("postura_movilidad");app.w.startRoutine("elevador_escapula");
      expect([app.ev("steps[stepi].id"),app.ev("steps[stepi].side")]).toEqual(["elevador_escapula","izq"]);
      expect(app.ev("tId")).toBe(null);
      app.$("#startT").click();
      expect(app.ev("tId")).not.toBe(null);
      app.ev("tEnds=Date.now()-1");await app.hasta(()=>app.ev("steps[stepi].side")==="der",3000,"el lado derecho");
      /* el segundo lado corre sin tocar «Iniciar» */
      expect(app.ev("steps[stepi].id")).toBe("elevador_escapula");
      expect(app.ev("tId")).not.toBe(null);
      expect(app.ev("tEnds")).toBeGreaterThan(app.ev("Date.now()"));
      const b=app.$("#startT");expect(!b||b.style.display==="none").toBe(true);
      app.w.clearTimer();
      abre(app);
      expect(app.texto("#guided .rirrow span")).toBe("¿Cuántas más podías hacer? 0 = ninguna más");
      expect(app.$("#guided .rirrow").getAttribute("aria-label")).toBe("¿Cuántas más podías hacer? 0 = ninguna más");
      app.reiniciarMemoria();});
    test("los botones elegidos se leen con 4,5:1 o más en el tema oscuro (reserva, Ajustes y el + de agregar)",async app=>{
      const raiz=app.doc.documentElement,tema=raiz.getAttribute("data-theme"),mal=[];
      try{raiz.setAttribute("data-theme","dark");
        const mira=(que,el)=>{const cs=app.w.getComputedStyle(el),c=contraste(cs.color,cs.backgroundColor);if(!(c>=4.5))mal.push(que+" "+c.toFixed(2));};
        abre(app);app.w.setRir(1);mira("rirb.on",app.$("#guided .rirb.on"));
        app.ajuste("material");const m=app.$("#settings .minibtn.on");expect(!!m).toBe(true);mira("minibtn.on",m);
        tab(app,"home");app.w.openRoutine(K);app.w.openAddEx(K);
        const em=app.$("#swapov .planopt.addnew .em");expect(!!em).toBe(true);mira("addnew .em",em);
        app.$("#swapov").classList.remove("show");}
      finally{if(tema)raiz.setAttribute("data-theme",tema);else raiz.removeAttribute("data-theme");}
      expect(mal).toEqual([]);
      app.reiniciarMemoria();tab(app,"home");});
    test("la nota fija se escribe en una hoja con su campo, sin prompt()",async app=>{
      const pr=app.w.prompt;let llamadas=0;app.w.prompt=()=>{llamadas++;return null;};
      try{const D=F.dueno();delete D.rp_notes[PB];abre(app,D);
        const nota=()=>app.abreMas().querySelector('.exnote[onclick^="editExNote"]');
        expect(nota().classList.contains("add")).toBe(true);nota().click();
        expect(app.$("#planov").classList.contains("show")).toBe(true);
        expect(app.texto("#planTitle")).toBe("Nota fija");
        const t=app.$("#planov textarea#notaTxt");expect(!!t).toBe(true);
        t.value="  Asiento en el 4  ";
        app.$$("#planBody button").find(b=>b.textContent.indexOf("Guardar nota")>=0).click();
        await app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre la hoja");
        expect(app.leer("rp_notes")[PB]).toBe("Asiento en el 4");
        expect(app.activa()).toBe("guided");
        /* escrita, se lee bajo el nombre sin abrir nada */
        expect(app.texto("#gnota")).toContain("Asiento en el 4");
        expect(nota().textContent).toContain("Asiento en el 4");
        /* editar trae lo escrito, y se puede borrar */
        nota().click();
        expect(app.$("#notaTxt").value).toBe("Asiento en el 4");
        app.$$("#planBody button").find(b=>b.textContent.indexOf("Borrar la nota")>=0).click();
        await app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre la hoja");
        expect(app.leer("rp_notes")[PB]).toBe(undefined);
        expect(app.texto("#gnota")).toBe("");
        expect(nota().classList.contains("add")).toBe(true);
        expect(llamadas).toBe(0);}
      finally{app.w.prompt=pr;}
      app.reiniciarMemoria();});
    test("el nombre del ejercicio se pinta como texto y el stepper de series va en caja hundida",app=>{
      const nom=app.ev("EX."+PB+".name");
      try{app.ev("EX."+PB+".name='<i>Press</i> & co'");abre(app);
        expect(app.texto("#guided .exname")).toBe("<i>Press</i> & co");
        expect(app.$("#guided .exname i")).toBe(null);}
      finally{app.ev("EX."+PB+".name="+JSON.stringify(nom));}
      abre(app);app.abreMas();
      const st=app.$$("#masBody .stepper").find(x=>x.querySelector(".lab").textContent==="Series");
      expect(st.classList.contains("sunk")).toBe(true);
      expect(app.w.getComputedStyle(st).backgroundColor).toBe(app.w.getComputedStyle(app.$("#guided .sq")).backgroundColor);
      app.reiniciarMemoria();});
    /* ---- revision del guiado (ciclo 1): cada punto con su prueba ---- */
    const lleno=app=>{const P=app.w.Storage.prototype,orig=P.setItem;
      P.setItem=function(k,v){if(k==="rp_session"||k==="rp_checks")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      return ()=>{P.setItem=orig;};};
    const solapa=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;
    test("con el teléfono lleno, salir repite «No cupo» y no dice «Guardado»",async app=>{
      abre(app);await registra(app,20,10);app.w.skipRest();
      const suelta=lleno(app);
      try{await registra(app,22.5,8);
        app.$("#guided .gtop .gsalir").click();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
        expect(app.w.soloEnMemoria(K)).toBe(true);
        expect(app.texto("#toast")).toContain("No cupo");
        expect(app.texto("#toast")).not.toContain("Guardado");}
      finally{suelta();}
      app.reiniciarMemoria();});
    test("el aviso de «Guardado» no tapa «Continuar», de 320x568 a 412x915",async app=>{
      const mal=[];
      try{for(const [w,h] of [[320,568],[375,667],[412,915]]){app.frame.style.width=w+"px";app.frame.style.height=h+"px";
          abre(app);await registra(app,20,10);
          app.$("#guided .gtop .gsalir").click();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
          app.doc.getAnimations().forEach(a=>{const f=a.effect&&a.effect.getComputedTiming().endTime;if(isFinite(f))a.finish();});
          expect(app.texto("#toast")).toBe("Guardado. Sigue cuando quieras");
          const t=app.$("#toast").getBoundingClientRect();
          app.$$("#routCta button").forEach(b=>{if(solapa(t,b.getBoundingClientRect()))mal.push(w+"x"+h+" "+b.textContent.trim().slice(0,20));});
          app.w.toastFuera&&app.$("#toast").classList.remove("show");}}
      finally{app.frame.style.width="400px";app.frame.style.height="800px";}
      expect(mal).toEqual([]);
      app.reiniciarMemoria();});
    test("tras la última serie y saltar al ejercicio siguiente, la flecha abre la serie 4 con sus valores y «Registrar» no añade una quinta",async app=>{
      abre(app);const n=app.ev("steps[stepi].sets")||app.ev("steps.filter(x=>x.id==='"+PB+"').length");
      for(let i=1;i<n;i++){await registra(app,30+i,8);app.w.skipRest();}
      /* la ultima: puede no llevar descanso detras */
      app.ev("curW="+(30+n)+";curReps=8");app.w.renderStep(true);await app.espera(350);app.calma();app.$("#guided .gbtn.go").click();
      await app.hasta(()=>app.$("#guided .ring.rest")||app.ev("steps[stepi].id")!==PB,3000,"el paso siguiente");app.calma();
      if(app.$("#guided .ring.rest"))app.w.skipRest();
      expect(app.ev("steps[stepi].id")).not.toBe(PB);
      const prs=JSON.stringify(app.leer("rp_session").pr||[]);
      flecha(app).click();
      expect([app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")]).toEqual([PB,n]);
      expect([app.texto("#lw"),app.texto("#lr")]).toEqual([String(30+n),"8"]);
      expect(app.texto("#guided .last.corrige")).toContain("Corrigiendo la serie "+n);
      await app.espera(350);app.calma();app.$("#guided .gbtn.go").click();
      await app.hasta(()=>app.ev("serieTO")===null,3000,"la confirmacion");
      expect(app.leer("rp_session").log[PB]).toHaveLength(n);
      expect(JSON.stringify(app.leer("rp_session").pr||[])).toBe(prs);
      app.w.clearTimer();app.reiniciarMemoria();});
    test("dos flechas en el descanso, o saltarlo y volver, abren la serie ya anotada para corregirla, sin duplicarla",async app=>{
      abre(app);await registra(app,20,10);app.w.skipRest();await registra(app,22.5,8);
      flecha(app).click();flecha(app).click();
      expect(app.ev("steps[stepi].setNo")).toBe(1);
      expect([app.texto("#lw"),app.texto("#lr")]).toEqual(["20","10"]);
      expect(app.texto("#guided .last.corrige")).toContain("Corrigiendo la serie 1");
      await app.espera(350);app.calma();app.$("#guided .gbtn.go").click();
      await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
      expect(anotadas(app)).toEqual(["20x10","22.5x8"]);
      /* saltar el descanso y volver: la serie 2 ya esta, se corrige */
      app.w.skipRest();expect(app.ev("steps[stepi].setNo")).toBe(2);
      expect(app.texto("#guided .last.corrige")).toContain("Corrigiendo la serie 2");
      app.ev("curReps=9");app.w.renderStep(true);await app.espera(350);app.calma();app.$("#guided .gbtn.go").click();
      await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
      expect(anotadas(app)).toEqual(["20x10","22.5x9"]);
      app.w.clearTimer();app.reiniciarMemoria();});
    const saltar=app=>app.abreMas().querySelector('[onclick*="guidedSkipExercise"]');
    test("un toque doble en «Lo que queda» no cae en la pantalla nueva, ni tras «Saltar descanso» o «Saltar ejercicio»",async app=>{
      /* lo que calla aqui es pintadoT: el boton fijo tiene ademas su guarda de
         700 ms (barraT, HU-25), que dejaba pasar esta prueba sin pintadoT. Se
         toca cuando la suya ya se acabo, o un control que no es el fijo */
      abre(app);app.calma();const otro=app.w.pendientes(K).find(id=>id!==PB&&app.ev("EX."+id+".load")===true);
      const mas=()=>app.$('#guided .sq[onclick="adjR(1)"]'),reps=()=>app.ev("curReps");
      app.$("#guided .gcount").click();
      app.$$("#planov .planopt").find(f=>f.getAttribute("onclick").indexOf(otro)>=0).click();
      await app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre la hoja");
      expect(app.ev("steps[stepi].id")).toBe(otro);
      const r0=reps();mas().click();app.$("#guided .gbtn.go").click();
      expect([reps(),(app.ev("sessionLog")[otro]||[]).length]).toEqual([r0,0]);
      /* pasado el tiempo de la guarda (700 ms en el boton fijo, HU-25), el toque cuenta */
      if(app.ev("curW")==null)app.w.adjW(1);
      await app.espera(750);app.$("#guided .gbtn.go").click();
      await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");await app.espera(750);
      app.$('#guided .gbtn.rest').click();const r=reps();mas().click();app.$("#guided .gbtn.go").click();
      expect([reps(),app.ev("sessionLog")[otro].length]).toEqual([r,1]);
      await app.espera(1300);mas().click();expect(reps()).toBe(r+1);
      const id=app.ev("steps[stepi].id");saltar(app).click();
      const sig=app.ev("steps[stepi].id");expect(sig).not.toBe(id);
      app.$("#guided .gbtn").click();expect([app.ev("steps[stepi].id"),(app.ev("sessionLog")[sig]||[]).length,app.ev("tId")]).toEqual([sig,0,null]);
      app.w.clearTimer();app.reiniciarMemoria();});
    test("«Continuar» vuelve al mismo ejercicio y serie aunque cambien las series de otro ejercicio (y lee las sesiones que solo traen el índice)",async app=>{
      abre(app);await registra(app,20,10);
      app.$("#guided .gtop .gsalir").click();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      const l=app.w.effList(K),antes=l.slice(0,l.indexOf(PB)).find(id=>app.ev("buildSteps('"+K+"')").filter(x=>x.id===id&&x.kind==="count").length);
      expect(!!antes).toBe(true);
      const nS=app.ev("buildSteps('"+K+"')").filter(x=>x.id===antes).length;
      app.w.setDose(K,antes,{sets:nS+1});
      app.reiniciarMemoria();app.w.openRoutine(K);
      app.$("#routCta .btn").click();
      expect([app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")]).toEqual([PB,2]);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      /* una sesion de antes, sin paso: manda el indice */
      const s=app.leer("rp_session");delete s.paso;const i=app.ev("buildSteps('"+K+"').findIndex(x=>x.id==='"+PB+"'&&x.setNo===2)");s.stepi=i;
      app.w.jset("rp_session",s);app.reiniciarMemoria();app.w.openRoutine(K);app.$("#routCta .btn").click();
      expect([app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")]).toEqual([PB,2]);
      app.reiniciarMemoria();});
    test("borrar la serie que se corrige y salir retoma en esa serie, no en la siguiente",async app=>{
      abre(app);const i0=app.ev("stepi");await registra(app,20,10);app.w.skipRest();await registra(app,22.5,8);
      flecha(app).click();expect(app.ev("stepi")).toBe(i0+1);
      app.$("#sl_"+PB+"_1 .del").click();
      expect(anotadas(app)).toEqual(["20x10"]);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(app.leer("rp_session").stepi).toBe(i0+1);
      app.reiniciarMemoria();});
    test("guardar la nota fija no reinicia el sostén que corre",async app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine("postura_movilidad");app.w.startRoutine("elevador_escapula");
      app.$("#startT").click();const fin=app.ev("tEnds");expect(app.ev("tId")).not.toBe(null);
      await app.espera(1000);
      app.w.editExNote("elevador_escapula");app.$("#notaTxt").value="Hombro abajo";
      app.$$("#planBody button").find(b=>b.textContent.indexOf("Guardar nota")>=0).click();
      await app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre la hoja");
      expect(app.ev("tId")).not.toBe(null);expect(app.ev("tEnds")).toBe(fin);
      expect(app.texto("#gnota")).toContain("Hombro abajo");
      expect(app.masTexto('.exnote[onclick^="editExNote"]')).toContain("Hombro abajo");
      app.w.clearTimer();app.reiniciarMemoria();});
    test("el aviso del 60 % cuenta lo ya guardado hoy en la misma rutina, y la semana también",async app=>{
      const b=app.w.routineBuckets(K),base=b.ent.concat(b.se).map(x=>x.id),min=app.w.minimoSemana(base.length);
      const D=F.dueno();const h=D.rp_history||[];const d=new Date();
      const hoy=String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0")+"/"+d.getFullYear();
      h.unshift({key:K,name:"Empuje",iso:d.toISOString(),day:"x",date:hoy,time:"08:00",sets:8,vol:100,exDone:min-1,exTotal:base.length+5,
        exBase:base.length,exBaseDone:min-1,ids:base.slice(0,min-1),dur:20});
      D.rp_history=h;abre(app,D);
      const sem=app.w.weekStats().hechas;
      /* falta uno: el aviso no pide el 60 % entero */
      const aviso=app.w.avisoSemana(K,[]);expect(aviso).toContain("al menos 1 ejercicio más");
      expect(app.w.avisoSemana(K,[base[min-1]])).toBe("");
      expect(app.w.avisoSemana(K,[base[0]])).toContain("al menos 1 ejercicio más");
      /* y al guardar ese uno, la semana suma la sesion */
      app.w.startRoutine(base[min-1]);await registra(app,20,10);app.w.finish();
      expect(app.w.weekStats().hechas).toBe(sem+1);
      app.reiniciarMemoria();});
    test("tras cerrar con pendientes, el anillo y el botón dicen lo hecho y siguen por lo que falta",async app=>{
      abre(app);await registra(app,20,10);app.w.finish();
      app.w.openRoutine(K);
      const l=app.w.effList(K),hoy=app.ev("today()"),g=new Set();
      (app.ev("histIndex()")[hoy]||[]).filter(x=>x.key===K).forEach(x=>(x.ids||[]).forEach(id=>g.add(id)));
      const hechos=l.filter(id=>g.has(id));
      expect(hechos).toContain(PB);expect(hechos.length).toBeLessThan(l.length);
      /* una serie de cuatro: guardada, pero sin visto. Ni «hecho» ni «Empezar» (HU-95) */
      const vistos=()=>app.$$("#routine .exgroup .ex.checked").length;
      expect(app.texto("#routProg b")).toBe(vistos()+"/"+l.length);expect(vistos()).toBe(0);expect(app.$("#routCta .btn").textContent.trim()).toBe("Seguir");
      app.$('#routine .ex[data-ex="'+PB+'"] .exck').click();expect(app.texto("#routProg b")).toBe("1/"+l.length);app.w.markCheck(K,PB,false);app.w.clearSess();app.w.openRoutine(K);
      const bt=app.$("#routCta .btn");expect(bt.textContent).not.toContain("Empezar");
      bt.click();expect(app.ev("steps[stepi].id")).toBe(l.find(id=>!g.has(id)));
      app.reiniciarMemoria();});
    /* ---- revision del guiado (ciclo 2): series ya anotadas al llegar y toque doble al entrar ---- */
    /* series anotadas fuera del guiado (dictadas), por el mismo camino que el dictado */
    const anota=(app,id,n,w)=>{for(let i=0;i<n;i++)app.w.apuntaSerie(id,w||20,10,null,null);};
    const aLaRutina=async app=>{app.$("#guided .gtop .gsalir").click();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");};
    const sigue=app=>app.$$("#routCta button").find(b=>/Continuar|Seguir/.test(b.textContent));
    const enPaso=app=>[app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")];
    test("con series dictadas a mitad de un ejercicio, «Continuar» abre la primera sin anotar y no se pasa de las previstas",async app=>{
      abre(app);const n=app.w.dose(K,PB).sets;expect(n).toBe(4);
      await registra(app,20,10);await aLaRutina(app);
      anota(app,PB,2);sigue(app).click();
      expect(enPaso(app)).toEqual([PB,4]);
      expect(!!app.$("#guided .last.corrige")).toBe(false);
      app.ev("curW=20;curReps=10");app.w.renderStep(true);await app.espera(750);app.$("#guided .gbtn.go").click();
      await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");app.w.skipRest();expect(enPaso(app)[0]).not.toBe(PB);
      expect(anotadas(app)).toHaveLength(4);
      app.w.clearTimer();app.reiniciarMemoria();});
    test("al llegar a un ejercicio con series ya anotadas se sigue por la que falta, y uno completo se pasa de largo",async app=>{
      abre(app);const l=[...new Set(app.ev("steps").filter(x=>x.kind==="count"&&x.load===true).map(x=>x.id))],
        i=l.indexOf(PB),dos=l[i+1],tres=l[i+2],cuatro=l[i+3];expect(!!(dos&&tres&&cuatro)).toBe(true);
      const N=id=>app.w.dose(K,id).sets;
      /* al siguiente le faltan series: empieza por la tercera */
      anota(app,dos,2);app.w.guidedSkipExercise();
      expect(enPaso(app)).toEqual([dos,3]);
      /* el de despues esta completo: al terminar este va al cuarto */
      anota(app,tres,N(tres));
      for(let s=3;s<=N(dos);s++){app.ev("curW=20;curReps=10");app.w.renderStep(true);await app.espera(350);app.$("#guided .gbtn.go").click();
        await app.hasta(()=>app.$("#guided .ring.rest")||app.ev("steps[stepi].id")!==dos,3000,"lo que sigue");
        if(app.$("#guided .ring.rest"))app.w.skipRest();}
      expect(enPaso(app)).toEqual([cuatro,1]);
      const log=app.leer("rp_session").log;
      expect([log[dos].length,log[tres].length]).toEqual([N(dos),N(tres)]);
      app.w.clearTimer();app.reiniciarMemoria();});
    test("empezar por un ejercicio desde su fila sigue por la serie que falta, y si están todas abre la primera para corregirla",async app=>{
      abre(app);await registra(app,20,10);await aLaRutina(app);
      anota(app,PB,1);app.w.startRoutine(PB);
      expect(enPaso(app)).toEqual([PB,3]);
      await aLaRutina(app);anota(app,PB,2);app.w.startRoutine(PB);
      expect(enPaso(app)).toEqual([PB,1]);
      expect(app.texto("#guided .last.corrige")).toContain("Corrigiendo la serie 1");
      await app.espera(350);app.$("#guided .gbtn.go").click();await app.hasta(()=>app.ev("serieTO")===null,3000,"la confirmación");
      expect(anotadas(app)).toHaveLength(4);
      app.w.clearTimer();app.reiniciarMemoria();});
    test("recargar con el paso guardado ya anotado también sigue por la serie que falta",async app=>{
      abre(app);await registra(app,20,10);await aLaRutina(app);anota(app,PB,1);
      app.w.resumeGuided(K);
      expect(enPaso(app)).toEqual([PB,3]);
      app.w.clearTimer();app.reiniciarMemoria();});
    test("borrar una serie estando en la última y anotar otra no cierra el ejercicio con una de menos",async app=>{
      const total=app=>app.ev("steps").filter(x=>x.id===PB).length;
      for(const quita of [1,2])for(const vuelve of [false,true]){
        abre(app);const n=total(app);expect(n).toBeGreaterThan(2);anota(app,PB,n-1,20);app.w.startRoutine(PB);
        expect(enPaso(app)).toEqual([PB,n]);
        app.ev("curW=22.5;curReps=9");app.w.renderStep(true);await app.espera(350);app.calma();
        for(let i=0;i<quita;i++)app.$("#sl_"+PB+"_0 .del").click();
        /* el paso y lo que dice son los de la primera que falta; el peso y las reps puestas siguen */
        expect(enPaso(app)).toEqual([PB,n-quita]);
        expect(app.texto("#guided")).toContain("Serie "+(n-quita)+" de "+n);
        expect([app.ev("curW"),app.ev("curReps")]).toEqual([22.5,9]);
        if(vuelve){app.$("#toast .tact").click();expect(enPaso(app)).toEqual([PB,n]);await app.espera(650);}
        for(let i=anotadas(app).length;i<n;i++){
          expect(enPaso(app)).toEqual([PB,i+1]);await app.espera(350);app.calma();app.$("#guided .gbtn.go").click();
          await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso de la serie "+(i+1));app.w.skipRest();}
        await app.hasta(()=>app.ev("steps[stepi].id")!==PB,3000,"el ejercicio siguiente");
        expect(anotadas(app)).toHaveLength(n);
        app.w.toastFuera();app.w.clearTimer();app.reiniciarMemoria();}
      /* corrigiendo una, borrar otra de detras y deshacer sigue corrigiendo la misma */
      abre(app);anota(app,PB,3,20);app.w.startRoutine(PB);flecha(app).click();flecha(app).click();
      expect(app.texto("#guided .last.corrige")).toContain("Corrigiendo la serie 2");
      app.$("#sl_"+PB+"_2 .del").click();expect(app.texto("#guided .last.corrige")).toContain("Corrigiendo la serie 2");
      app.$("#toast .tact").click();expect(app.texto("#guided .last.corrige")).toContain("Corrigiendo la serie 2");
      app.w.toastFuera();app.w.clearTimer();app.reiniciarMemoria();});
    test("un toque doble al entrar en el guiado (Continuar, la fila o Empezar) no toca nada de la pantalla nueva",async app=>{
      let toques=0;const mal=[],estado=app=>JSON.stringify([app.leer("rp_session"),app.leer("rp_pain"),app.ev("stepi"),app.ev("serieTO")===null,app.ev("curReps"),app.ev("curW"),app.ev("curRir"),!!app.$("#masov.show")]);
      /* los que apuntan o cambian de paso; al primero que haga algo, basta */
      const toca=(app,que)=>{for(const sel of [".gbtn.go",".gbtn.rest",".sq+b+.sq",".rirb","#masBtn",".gver"]){const b=app.$("#guided "+sel);if(!b)continue;toques++;
        const a=estado(app);b.click();if(estado(app)!==a){mal.push(que+": "+sel);return;}}};
      app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine(K);
      app.$('#routine .ex[data-ex="'+PB+'"] .exstart').click();toca(app,"la fila");
      await app.espera(400);await registra(app,20,10);await aLaRutina(app);sigue(app).click();toca(app,"Continuar");
      app.w.clearTimer();app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine(K);
      app.$$("#routCta button").find(b=>/Empezar/.test(b.textContent)).click();toca(app,"Empezar");
      expect(mal).toEqual([]);expect(toques).toBeGreaterThan(8);
      /* pasada la guarda, los toques cuentan */
      app.w.clearTimer();abre(app);await registra(app,20,10);expect(anotadas(app)).toEqual(["20x10"]);
      app.w.clearTimer();app.reiniciarMemoria();});
    test("al llegar a mitad de otro ejercicio se propone lo suyo, no el peso del anterior, y no nace un récord falso",async app=>{
      const l=()=>[...new Set(app.ev("steps").filter(x=>x.kind==="count"&&x.load===true).map(x=>x.id))];
      const propuesta=id=>{const s=app.w.suggestLoad(id);return [s.w,s.reps];};
      /* saltando el que se hace */
      abre(app);let dos=l()[l().indexOf(PB)+1];anota(app,dos,2,8);
      app.ev("curW=31;curReps=10;curRir=1");app.w.renderStep(true);app.w.guidedSkipExercise();
      expect(enPaso(app)).toEqual([dos,3]);
      expect([app.ev("curW"),app.ev("curReps")]).toEqual(propuesta(dos));expect(app.ev("curRir")).toBe(null);
      /* y terminandolo */
      app.w.clearTimer();abre(app);anota(app,PB,3,31);anota(app,dos,2,8);app.w.startRoutine(PB);
      expect(enPaso(app)).toEqual([PB,4]);const prs=(app.leer("rp_session").pr||[]).filter(p=>p.id===dos).length;
      app.ev("curW=31;curReps=10");app.w.renderStep(true);await app.espera(350);app.calma();app.$("#guided .gbtn.go").click();
      await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");app.w.skipRest();
      expect(enPaso(app)).toEqual([dos,3]);
      expect([app.ev("curW"),app.ev("curReps")]).toEqual(propuesta(dos));
      await app.espera(350);app.calma();app.$("#guided .gbtn.go").click();await app.hasta(()=>app.ev("serieTO")===null,3000,"la confirmación");
      expect(app.leer("rp_session").log[dos][2].w).toBe(propuesta(dos)[0]);
      expect((app.leer("rp_session").pr||[]).filter(p=>p.id===dos).length).toBe(prs);
      app.w.clearTimer();app.reiniciarMemoria();});
    test("«Continuar» vuelve al ejercicio que quedó con series de menos, no al siguiente sin empezar; el que se saltó a propósito, no",async app=>{
      abre(app);const l=[...new Set(app.ev("steps").filter(x=>x.kind==="count"&&x.load===true).map(x=>x.id))],
        dos=l[l.indexOf(PB)+1],N=id=>app.w.dose(K,id).sets;
      await aLaRutina(app);
      anota(app,PB,N(PB));app.w.markCheck(K,PB,true);anota(app,dos,2);app.w.openRoutine(K);
      expect(app.$("#routine .ex.next").dataset.ex).toBe(dos);
      sigue(app).click();expect(enPaso(app)).toEqual([dos,3]);
      app.w.guidedSkipExercise();const otro=app.ev("steps[stepi].id");expect(otro).not.toBe(dos);
      await app.espera(720);await aLaRutina(app);sigue(app).click();
      expect(app.ev("steps[stepi].id")).not.toBe(dos);
      app.w.clearTimer();app.reiniciarMemoria();});
    test("repasando los pendientes, salir a mitad de uno y «Continuar» sigue en ese",async app=>{
      abre(app);const l=app.w.effList(K);l.forEach(id=>{if(id!==PB&&id!==l[l.length-1])app.w.markCheck(K,id,true);});
      app.w.alFinal();app.w.hacerPendientes();
      expect(app.ev("steps[stepi].id")).toBe(PB);
      await registra(app,20,10);await aLaRutina(app);sigue(app).click();
      expect(enPaso(app)).toEqual([PB,2]);
      app.w.clearTimer();app.reiniciarMemoria();});
  });

  /* ==== HU-25: el boton de la accion siempre en el mismo sitio, y − y +
     mas grandes que repiten al mantenerlos ==== */
  escenario("Pantallas · botón fijo y − + al mantenerlos (HU-25)",F.dueno,()=>{
    const K="gym_empuje",PB="press_banca_db",RM="remo_maquina";
    const abre=(app,id,semilla,k)=>{app.w.toastFuera();app.w.clearTimer();app.reiniciarMemoria();app.sembrar(semilla||F.dueno);
      app.w.openRoutine(k||K);app.w.startRoutine(id||PB);};
    /* un telefono de w x h con la letra al pct %; sin barras que ocupen sitio */
    const pantalla=(app,w,h,pct)=>{app.frame.style.width=w+"px";app.frame.style.height=h+"px";
      app.doc.documentElement.style.fontSize=pct===100?"":pct+"%";};
    const deVuelta=app=>{app.w.clearTimer();app.w.toastFuera();pantalla(app,400,800,100);app.w.setTheme("light");app.w.scrollTo(0,0);app.reiniciarMemoria();};
    const CON=[[320,568],[375,667],[390,844]],caja=e=>e.getBoundingClientRect();
    const fijo=app=>app.$("#guided .gpie .gbtn");
    const opaco=c=>/^rgb\(/.test(c)||/^rgba\(.*, 1\)$/.test(c);
    /* el boton fijo esta entero en la pantalla, arriba de el no hay nada
       encima (se toca en su centro y cerca de sus esquinas) y su barra es
       sticky y opaca. Devuelve donde esta */
    function mira(app,que,mal){quieta(app);const b=fijo(app);if(!b){mal.push(que+": no hay boton fijo");return null;}
      const r=caja(b),pie=b.closest(".gpie"),cs=app.w.getComputedStyle(pie);
      if(r.top<0||r.bottom>app.w.innerHeight||r.left<0||r.right>app.doc.documentElement.clientWidth)mal.push(que+": el boton no se ve entero ("+r.top.toFixed(0)+"-"+r.bottom.toFixed(0)+" de "+app.w.innerHeight+")");
      if(r.height<44)mal.push(que+": mide "+r.height);
      [[.5,.5],[.1,.5],[.9,.5],[.5,.15],[.5,.85]].forEach(([x,y])=>{const e=app.doc.elementFromPoint(r.left+r.width*x,r.top+r.height*y);
        if(!e||!b.contains(e))mal.push(que+": no se puede tocar en "+x+","+y);});
      if(cs.position!=="sticky"||!opaco(cs.backgroundColor))mal.push(que+": la barra es "+cs.position+" con fondo "+cs.backgroundColor);
      return {t:r.top,b:r.bottom,l:r.left,r:r.right};}
    const mismo=(a,b)=>!!a&&!!b&&["t","b","l","r"].every(k=>Math.abs(a[k]-b[k])<1);
    /* desplaza a tres alturas y comprueba que el boton no se mueve */
    function recorre(app,que,mal,base){const max=app.doc.documentElement.scrollHeight-app.w.innerHeight;
      [0,max/2,max].forEach(y=>{app.w.scrollTo(0,y);const r=mira(app,que+", y="+Math.round(y),mal);
        if(!mismo(base,r))mal.push(que+", y="+Math.round(y)+": el boton se mueve");});
      app.w.scrollTo(0,0);}
    test("«Registrar serie» se ve y se toca sin desplazar, y no se mueve con 0 ni con 4 series anotadas, ni al desplazar (320x568, 375x667 y 390x844, letra al 100 y al 130 %, claro y oscuro)",app=>{
      const mal=[],sinBarras=barrasFuera(app);let vistas=0;
      try{for(const [w,h] of CON)for(const pct of [100,130])for(const tema of ["light","dark"]){
          const que=w+"x"+h+" al "+pct+" % "+tema;pantalla(app,w,h,pct);abre(app);app.w.setTheme(tema);
          const base=mira(app,que+", sin series",mal);recorre(app,que+", sin series",mal,base);
          app.w.setDose(K,PB,{sets:6});
          for(let i=0;i<4;i++)app.w.apuntaSerie(PB,20,10,2,app.ev("stepi"));
          app.w.startRoutine(PB);expect(app.$$("#guided .setline")).toHaveLength(4);
          expect(app.texto("#guided .gbtn.go")).toBe("Registrar serie");
          recorre(app,que+", con 4 series",mal,base);
          /* la misma barra en las demas pantallas del guiado */
          app.w.renderRest(60);expect(app.texto("#guided .gpie .gbtn")).toBe("Saltar descanso");
          recorre(app,que+", descanso",mal,base);app.w.clearTimer();
          for(const [k,tipo] of [["salud_equilibrio",x=>x.kind==="timer"],["salud_equilibrio",x=>x.kind==="count"&&x.load==null]]){
            app.w.openRoutine(k);const s=app.w.buildSteps(k).find(tipo);expect(!!s).toBe(true);app.reiniciarMemoria();app.sembrar(F.dueno);
            app.w.openRoutine(k);app.w.startRoutine(s.id);
            recorre(app,que+", «"+app.texto("#guided .gpie .gbtn")+"»",mal,base);vistas++;}
        }}
      finally{sinBarras.remove();deVuelta(app);}
      expect(vistas).toBe(24);
      expect(mal).toEqual([]);});
    test("la barra fija no tapa ningún control: con la página al final ninguno queda debajo, y cada uno se puede tocar al desplazar o con el foco",app=>{
      const mal=[],sinBarras=barrasFuera(app);let n=0;
      const sel="#guided .stage button,#guided .stage [role=button],#guided .stage summary,#guided .stage a";
      try{for(const [w,h] of CON)for(const pct of [100,130])for(const series of [0,4]){
          const que=w+"x"+h+" al "+pct+" %, "+series+" series";pantalla(app,w,h,pct);abre(app);
          if(series){app.w.setDose(K,PB,{sets:6});for(let i=0;i<series;i++)app.w.apuntaSerie(PB,20,10,2,app.ev("stepi"));app.w.startRoutine(PB);}
          quieta(app);const pie=()=>caja(app.$("#guided .gpie")).top,ve=c=>c.checkVisibility();  /* lo de un plegable cerrado tiene cajas en Chrome 159, pero no se ve */
          app.w.scrollTo(0,app.doc.documentElement.scrollHeight);
          app.$$(sel).filter(ve).forEach(c=>{if(caja(c).bottom>pie()+.5)mal.push(que+": al final, «"+nombre(c)+"» queda bajo la barra");});
          for(const c of app.$$(sel).filter(ve)){n++;
            c.scrollIntoView({block:"nearest"});let r=caja(c);
            const e=app.doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
            if(!e||!(c===e||c.contains(e)||e.contains(c)&&!e.closest(".gpie")))mal.push(que+": «"+nombre(c)+"» no se puede tocar");
            app.w.scrollTo(0,0);c.focus();r=caja(c);
            if(app.doc.activeElement===c&&r.height<h/2&&r.bottom>pie()+.5)mal.push(que+": con el foco, «"+nombre(c)+"» queda detras de la barra");}
        }}
      finally{sinBarras.remove();deVuelta(app);}
      expect(n).toBeGreaterThan(200);
      expect(mal).toEqual([]);});
    test("a 667 de alto la barra no tapa ni la reserva, que se ve entera sin desplazar, ni «Más», desplazando con letra grande; y «Saltar ejercicio» se ve al abrirla",async app=>{
      const mal=[],sinBarras=barrasFuera(app);
      try{for(const pct of [100,130])for(const tema of ["light","dark"]){pantalla(app,375,667,pct);abre(app);app.w.setTheme(tema);quieta(app);
          const pie=()=>caja(app.$("#guided .gpie")).top;app.w.scrollTo(0,0);
          app.$$("#guided .rirb").forEach(b=>{if(caja(b).bottom>pie())mal.push(pct+" % "+tema+": la reserva "+b.textContent);});
          const m=app.$("#masBtn");if(pct>100)m.scrollIntoView({block:"nearest"});if(caja(m).bottom>pie())mal.push(pct+" % "+tema+": Más");
          const s=app.abreMas().querySelector('[onclick*="guidedSkipExercise"]');quieta(app);
          if(caja(s).bottom>caja(app.$("#masov .ovpie")).top||caja(s).top<0)mal.push(pct+" % "+tema+": Saltar");
          await app.cierraMas();
          const b=app.w.getComputedStyle(fijo(app));
          if(contraste(b.color,b.backgroundColor)<4.5)mal.push(tema+": contraste "+contraste(b.color,b.backgroundColor).toFixed(2));}}
      finally{sinBarras.remove();deVuelta(app);}
      expect(mal).toEqual([]);});
    test("escribiendo el peso o las reps con el teclado abierto, el campo queda por encima del botón, y tocar «Registrar serie» guarda lo escrito",async app=>{
      const mal=[],sinBarras=barrasFuera(app);
      try{for(const [w,h] of CON)for(const pct of [100,130])for(const k of ["w","r"]){const que=w+"x"+h+" al "+pct+" %, "+k;
          pantalla(app,w,h,pct);abre(app);quieta(app);
          /* la cifra, en el punto mas bajo donde se puede tocar */
          const c=app.$("#l"+k);c.scrollIntoView({block:"end"});app.w.editNum(k);
          const ok=cuando=>{const i=caja(app.$("#numin")),p=caja(app.$("#guided .gpie"));
            if(i.top<0||i.bottom>p.top+.5)mal.push(que+", "+cuando+": el campo en "+i.top.toFixed(0)+"-"+i.bottom.toFixed(0)+" y la barra en "+p.top.toFixed(0));};
          ok("sin teclado");
          /* el teclado que encoge la pagina (Android); en iOS queda detras de el */
          app.frame.style.height=(h-260)+"px";app.w.dispatchEvent(new app.w.Event("resize"));await app.espera(30);ok("con teclado");
          app.$("#numin").value="17";const b=fijo(app),y=caja(b).top;
          app.$("#numin").blur();expect(Math.abs(caja(b).top-y)).toBeLessThan(1);b.click();
          const s=(app.ev("sessionLog")[PB]||[])[0];
          if(!s||(k==="w"?s.w:s.reps)!==17)mal.push(que+": no guarda lo escrito");}}
      finally{sinBarras.remove();deVuelta(app);}
      expect(mal).toEqual([]);});
    test("con series ya hechas, la nota «Corrigiendo la serie» va en la barra, junto al botón que cambia de sentido",app=>{
      try{pantalla(app,320,568,130);abre(app);app.w.apuntaSerie(PB,20,10,null,app.ev("stepi"));app.w.advance();app.w.guidedBack();quieta(app);
        const c=app.$("#guided .gpie .corrige");expect(app.texto("#guided .gpie .corrige")).toContain("Corrigiendo la serie 1");
        expect(caja(c).bottom).not.toBeGreaterThan(caja(fijo(app)).top);expect(caja(c).top).toBeGreaterThan(0);
        expect(contraste(app.w.getComputedStyle(c).color,app.w.getComputedStyle(app.$("#guided .gpie")).backgroundColor)).not.toBeLessThan(4.5);}
      finally{deVuelta(app);}});
    test("con reducir movimiento la barra no trae ninguna animación nueva, y sin él tampoco se mueve",app=>{
      abre(app);["animationName","transitionDuration"].forEach(p=>{const v=app.w.getComputedStyle(app.$("#guided .gpie"))[p];
        expect(p+" "+(v==="none"||/^0s/.test(v))).toBe(p+" true");});
      expect(app.doc.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest(".gpie");})).toHaveLength(0);
      deVuelta(app);});

    /* ---- mantener pulsado ---- */
    const signo=(app,k,cual)=>app.$("#l"+k).parentElement.querySelectorAll(".sq")[cual];
    const puntero=(app,b,tipo,o)=>b.dispatchEvent(new app.w.PointerEvent(tipo,Object.assign({bubbles:tipo!=="pointerleave",cancelable:true,composed:true,
      pointerId:7,isPrimary:true,pointerType:"touch",button:0},o)));
    /* el click que manda el navegador al levantar el dedo (detail 1) */
    const click=(app,b,detail)=>b.dispatchEvent(new app.w.MouseEvent("click",{bubbles:true,cancelable:true,composed:true,detail:detail}));
    test("mantener + un segundo sube más de un salto y para al soltar, al salir el dedo y si el sistema se queda el gesto; el click de soltar no cuenta",async app=>{
      const mal=[];
      try{for(const fin of ["pointerup","pointerleave","pointercancel"])for(const [k,cual] of [["w",1],["w",0],["r",1],["r",0]]){
          abre(app);app.ev("curW=60;curReps=30");app.w.renderStep(true);
          const v=()=>app.ev(k==="w"?"curW":"curReps"),salto=k==="w"?2.5:1,b=signo(app,k,cual),v0=v(),que=fin+" "+k+(cual?"+":"−");
          puntero(app,b,"pointerdown");await app.espera(380);
          if(v()!==v0)mal.push(que+": cambia antes de los 400 ms");
          await app.espera(620);const n=Math.abs(v()-v0)/salto;
          if(n<3||n>6)mal.push(que+": "+n+" saltos en 1 s");
          if((v()>v0)!==!!cual)mal.push(que+": va al reves");
          puntero(app,b,fin);if(fin==="pointerup")click(app,b,1);
          const v1=v();if(Math.abs(v1-v0)/salto!==n)mal.push(que+": el click de soltar cuenta otra vez");
          await app.espera(500);if(v()!==v1)mal.push(que+": sigue tras "+fin);
          if(app.texto("#l"+k)!==app.w.fmtC(v()))mal.push(que+": pinta "+app.texto("#l"+k)+" y vale "+v());
          /* y despues el teclado (detail 0) y el toque simple cuentan uno cada uno */
          click(app,b,0);puntero(app,b,"pointerdown");puntero(app,b,"pointerup");click(app,b,1);
          if(Math.abs(Math.abs(v()-v1)-2*salto)>1e-9)mal.push(que+": un toque y un Enter suman "+(v()-v1));}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});
    test("al mantener solo salen pesos que existen: las mancuernas de Ajustes, el salto de la máquina, y nunca por debajo del suelo",async app=>{
      const pasa=async(app,b,ms)=>{const vistos=[app.ev("curW")];puntero(app,b,"pointerdown");
        for(let t=0;t<ms;t+=20){await app.espera(20);const v=app.ev("curW");if(v!==vistos[vistos.length-1])vistos.push(v);}
        puntero(app,b,"pointerup");click(app,b,1);return vistos;};
      const con=(o)=>()=>Object.assign(F.dueno(),o);
      try{const L=[4,7,9.5,12,18,25];
        abre(app,PB,con({rp_prefs:{goal:"masa",pesosDB:L}}));app.ev("curW=4");app.w.renderStep(true);
        expect(await pasa(app,signo(app,"w",1),1600)).toEqual(L);
        expect(await pasa(app,signo(app,"w",0),1600)).toEqual(L.slice().reverse());
        abre(app,RM,con({rp_inc:{[RM]:7}}));app.ev("curW=35");app.w.renderStep(true);
        expect((await pasa(app,signo(app,"w",1),900)).slice(0,4)).toEqual([35,42,49,56]);
        app.ev("curW=14");app.w.renderStep(true);
        const baja=await pasa(app,signo(app,"w",0),1600);
        expect(baja.every(v=>v>=0&&v%7===0)).toBe(true);expect(baja[baja.length-1]).toBeLessThan(14);
        app.ev("curReps=3");app.w.renderStep(true);const b=signo(app,"r",0);
        puntero(app,b,"pointerdown");await app.espera(1300);puntero(app,b,"pointerup");expect(app.ev("curReps")).toBe(1);}
      finally{deVuelta(app);}});
    test("para al repintar el paso, al salir del guiado, al esconderse la app y con un segundo dedo; el botón derecho no repite",async app=>{
      const mal=[],v=()=>app.ev("curW"),doc=app.doc;let oculto=false;
      Object.defineProperty(doc,"hidden",{configurable:true,get:()=>oculto});
      try{const casos=[["repintar",()=>app.w.renderStep(true)],["pasar al descanso",()=>app.w.renderRest(60)],["ir a otra pantalla",()=>app.w.show("home")],
          ["esconderse la app",()=>{oculto=true;doc.dispatchEvent(new app.w.Event("visibilitychange"));oculto=false;}],
          ["otro dedo",()=>puntero(app,app.$("#guided .exname"),"pointerdown",{pointerId:8,isPrimary:false})]];
        for(const [que,corta] of casos){abre(app);app.ev("curW=60");app.w.renderStep(true);
          puntero(app,signo(app,"w",1),"pointerdown");await app.espera(700);const v0=v();
          if(v0<=60)mal.push(que+": no habia empezado");
          corta();const v1=v();await app.espera(600);if(v()!==v1)mal.push(que+": sigue repitiendo");}
        abre(app);app.ev("curW=60");app.w.renderStep(true);
        puntero(app,signo(app,"w",1),"pointerdown",{button:2,pointerType:"mouse"});await app.espera(700);if(v()!==60)mal.push("boton derecho");
        puntero(app,signo(app,"w",1),"pointerup",{button:2,pointerType:"mouse"});}
      finally{delete doc.hidden;deVuelta(app);}
      expect(mal).toEqual([]);});
    test("los − y + miden 48 px visibles, y mantenerlos no selecciona texto ni abre el menú; el campo sí se selecciona",app=>{
      try{for(const w of [320,390]){pantalla(app,w,700,100);abre(app);app.abreMas();quieta(app);
          /* los del peso y las reps, y los de las series, en «Más» */
          const sq=app.$$("#guided .sq,#masBody .sq");expect(sq.length).toBeGreaterThan(5);
          sq.forEach(b=>{const r=caja(b),cs=app.w.getComputedStyle(b);expect([r.width,r.height]).toEqual([48,48]);
            expect(cs.userSelect).toBe("none");expect(cs.touchAction).toBe("manipulation");
            const e=new app.w.MouseEvent("contextmenu",{bubbles:true,cancelable:true});b.dispatchEvent(e);expect(e.defaultPrevented).toBe(true);});
          expect(app.w.getComputedStyle(app.$("#lw")).userSelect).toBe("none");
          app.w.editNum("w");expect(app.w.getComputedStyle(app.$("#numin")).userSelect).toBe("text");app.w.renderStep(true);}}
      finally{deVuelta(app);}});

    /* ---- el toque doble con el boton siempre en el mismo punto ---- */
    const seriesDe=(app,id)=>((app.leer("rp_session")||{log:{}}).log[id]||[]).length;
    const reducido=(app,si)=>{const w=app.w;if(!w.__mm)w.__mm=w.matchMedia;const mm=w.__mm;
      w.matchMedia=q=>/reduced-motion/.test(q)?{matches:si}:mm.call(w,q);};
    /* espera hasta t ms desde t0, con el reloj de la app */
    const hastaMs=async(app,t0,t)=>{const f=t-(app.w.performance.now()-t0);if(f>0)await app.espera(f);};
    /* cuando vuelve a oir el boton tras uno doble a ms: 700 desde el que conto y
       530 desde el que no, y un poco mas */
    const callado=ms=>Math.max(700,ms+530)+30;
    [false,true].forEach(red=>{const como=red?"con reducir movimiento":"con la confirmación";
      test("un toque doble en el botón fijo, de 60 a 600 ms, no apunta dos series ni salta el descanso, "+como,async app=>{
        const mal=[];reducido(app,red);
        try{for(const ms of [60,200,310,350,450,550,600]){const que=ms+" ms";
            abre(app);const i=app.ev("stepi");let t0=app.w.performance.now();
            fijo(app).click();await hastaMs(app,t0,ms);fijo(app).click();await hastaMs(app,t0,callado(ms));
            if(seriesDe(app,PB)!==1)mal.push(que+": "+seriesDe(app,PB)+" series");
            if(!app.$("#guided .ring.rest")||app.ev("stepi")!==i)mal.push(que+": salta el descanso");
            /* saltar el descanso con otro toque doble no apunta la serie siguiente */
            t0=app.w.performance.now();fijo(app).click();await hastaMs(app,t0,ms);fijo(app).click();
            if(seriesDe(app,PB)!==1||app.ev("stepi")!==i+1)mal.push(que+": al saltar el descanso, "+seriesDe(app,PB)+" series");
            /* pasado el toque doble, el boton cuenta */
            await hastaMs(app,t0,callado(ms));fijo(app).click();if(seriesDe(app,PB)!==2)mal.push(que+": despues no registra");}}
        finally{app.w.matchMedia=app.w.__mm;deVuelta(app);}
        expect(mal).toEqual([]);});
      test("sin descanso detrás, el toque doble en «Registrar serie» no apunta la serie del ejercicio siguiente, "+como,async app=>{
        const mal=[];reducido(app,red);
        try{for(const ms of [60,200,310,350,450,550,600]){
            /* el siguiente descansa 0: tampoco hay descanso al cambiar de ejercicio (HU-132) */
            abre(app,PB,()=>Object.assign(F.dueno(),{rp_doses:{[K]:{[PB]:{sets:1},fondos_paralelas:{rest:0}}}}));
            const sig=app.ev("steps[stepi+1].id"),t0=app.w.performance.now();expect(sig).not.toBe(PB);
            fijo(app).click();await hastaMs(app,t0,ms);fijo(app).click();await hastaMs(app,t0,callado(ms));
            if(app.ev("steps[stepi].id")!==sig||seriesDe(app,PB)!==1||seriesDe(app,sig))mal.push(ms+" ms: "+seriesDe(app,PB)+" y "+seriesDe(app,sig));}}
        finally{app.w.matchMedia=app.w.__mm;deVuelta(app);}
        expect(mal).toEqual([]);});});
    test("un toque doble en «Serie completada» o en «Iniciar» no salta el descanso ni toca lo de debajo",async app=>{
      const mal=[],k="salud_equilibrio";
      try{pantalla(app,320,480,100);for(const ms of [60,200,310,350,450,550,600]){
          abre(app,null,F.dueno,k);const s=app.ev("steps").find(x=>x.kind==="count"&&x.load==null&&x.restAfter>0);expect(!!s).toBe(true);
          app.w.startRoutine(s.id);const i=app.ev("stepi");expect(app.texto("#guided .gpie .gbtn")).toBe("Serie completada");
          fijo(app).click();await app.espera(ms);fijo(app).click();
          if(app.ev("stepi")!==i||!app.$("#guided .ring.rest"))mal.push(ms+" ms: salta el descanso");
          app.w.clearTimer();await app.espera(720);const t=app.ev("steps").find(x=>x.kind==="timer");app.w.startRoutine(t.id);const j=app.ev("stepi"),pain=JSON.stringify(app.leer("rp_pain"));
          /* la pagina, con «Más» justo detras del boton. La barra ya no se va (HU-95): bajo el dedo queda «Paré antes», que no debe oir el segundo toque */
          const r=caja(fijo(app)),y=r.top+r.height/2,sk=app.$("#masBtn"),alto=()=>{const c=caja(sk);return c.top+c.height/2;};
          app.w.scrollBy(0,alto()-y);expect(Math.abs(alto()-y)).toBeLessThan(2);
          fijo(app).click();expect(app.ev("tId")).not.toBe(null);await app.espera(ms);
          const c=caja(sk),e=app.doc.elementFromPoint(c.left+c.width/2,y);expect(e.id).toBe("pareT");e.click();
          if(app.ev("stepi")!==j||app.ev("tId")===null||app.$("#masov.show")||JSON.stringify(app.leer("rp_pain"))!==pain)mal.push(ms+" ms: tras «Iniciar» para la cuenta o toca lo de debajo");}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});
    test("el aviso de Deshacer no baja hasta el botón fijo aunque sea el único hueco",async app=>{
      try{pantalla(app,375,667,100);abre(app);fijo(app).click();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
        app.calma();app.w.skipRest();app.$("#guided .sets .setline .del").click();const t=app.$("#toast"),r=caja(fijo(app));
        expect(app.texto("#toast .tmsg")).toBe("Serie borrada");
        /* todo ocupado por encima del boton: debajo cabria, sobre el */
        expect(app.w.innerHeight-r.top).toBeGreaterThan(caja(t).height);
        const cs=[{el:app.doc.body,w:375,l:0,r:375,t:0,b:r.top-1}];app.w.colocaLibre(t,cs,cs);
        expect(caja(t).bottom<=r.top+.5).toBe(true);}
      finally{app.w.toastFuera();deVuelta(app);}});
    test("cuando el descanso acaba solo, un toque que iba a «Saltar descanso» no apunta una serie",async app=>{
      try{abre(app);app.w.renderRest(1);const i=app.ev("stepi");
        await app.hasta(()=>app.ev("stepi")===i+1,4000,"que acabe el descanso");
        fijo(app).click();expect(seriesDe(app,PB)).toBe(0);expect(app.ev("stepi")).toBe(i+1);
        await app.espera(560);fijo(app).click();expect(seriesDe(app,PB)).toBe(1);}
      finally{deVuelta(app);}});
    test("quien sigue tocando no apunta nada hasta que para: tres toques seguidos, y dos justo al acabarse el descanso",async app=>{
      try{for(const cada of [280,450,500]){abre(app);const i=app.ev("stepi");
          for(let j=0;j<4;j++){fijo(app).click();await app.espera(cada);}
          expect([cada,seriesDe(app,PB),app.ev("stepi"),!!app.$("#guided .ring.rest")]).toEqual([cada,1,i,true]);
          await app.espera(550);for(let j=0;j<4;j++){fijo(app).click();await app.espera(cada);}
          expect([cada,seriesDe(app,PB),app.ev("stepi")]).toEqual([cada,1,i+1]);}
        abre(app);app.w.renderRest(1);const i=app.ev("stepi");await app.hasta(()=>app.ev("stepi")===i+1,4000,"que acabe el descanso");
        await app.espera(60);fijo(app).click();await app.espera(280);fijo(app).click();await app.espera(280);fijo(app).click();
        expect(seriesDe(app,PB)).toBe(0);expect(app.ev("stepi")).toBe(i+1);
        await app.espera(550);fijo(app).click();expect(seriesDe(app,PB)).toBe(1);
        /* y uno solo que llega tarde, a 400 ms, tampoco */
        abre(app);app.w.renderRest(1);const j=app.ev("stepi");await app.hasta(()=>app.ev("stepi")===j+1,4000,"que acabe el descanso");
        await app.espera(400);fijo(app).click();expect(seriesDe(app,PB)).toBe(0);expect(app.ev("stepi")).toBe(j+1);}
      finally{deVuelta(app);}});
    /* «Molestia» vive en «Más» (HU-83): quien sigue tocando donde esta «Más» la abre
       y el toque siguiente puede caer en ella */
    const molestia=app=>app.$$("#masBody .exnote").find(x=>/togglePain/.test(x.getAttribute("onclick"))),
      insiste=app=>{const b=app.$("#masov.show")?molestia(app):app.$("#masBtn");expect(!!b).toBe(true);b.click();};
    test("un toque doble en «Continuar» no toca nada del guiado (anotaba «Molestia»), y en «Volver al inicio» no cambia de pestaña",async app=>{
      const mal=[];
      try{for(const ms of [60,310,450,600]){
          abre(app);fijo(app).click();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");app.w.skipRest();
          app.reiniciarMemoria();app.w.openRoutine(K);const dolor=JSON.stringify(app.leer("rp_pain"));
          app.$("#routCta .btn").click();expect([app.activa(),app.ev("steps[stepi].id")]).toEqual(["guided",PB]);
          await app.espera(ms);insiste(app);await app.espera(ms);insiste(app);
          if(JSON.stringify(app.leer("rp_pain"))!==dolor)mal.push("Continuar "+ms);}
        for(const ms of [60,310,450,580]){
          abre(app);app.w.effList(K).forEach(id=>app.w.markCheck(K,id,true));app.w.finish();await app.espera(720);
          app.$("#guided .donepie .gbtn").click();await app.espera(ms);
          app.$('#nav .tab[data-v="progress"]').click();
          if(app.activa()!=="home")mal.push("Volver "+ms+": "+app.activa());await app.espera(620);}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});
    /* deudas: quien toca dos o tres veces no anota una molestia que no tiene */
    test("un toque doble lento en «Saltar ejercicio» o «Dejar para después», o triple en «Continuar», no toca nada de lo que sale debajo",async app=>{
      const mal=[],estado=()=>JSON.stringify([app.leer("rp_pain"),app.ev("stepi"),app.$("#guided").textContent]),
        /* se va la hoja y el dedo puede estar sobre cualquier control del paso nuevo */
        todos=()=>{const v=()=>JSON.stringify([estado(),app.ev("[curW,curReps,curRir]"),!!app.$("#masov.show"),!!app.$("#planov.show")]),a=v();
          app.$$("#guided .stage button,#guided .stage [role=button],#guided .gver").forEach(b=>{b.click();});return v()===a;};
      try{for(const que of ["guidedSkipExercise","guidedDejar"])for(const ms of [310,450,600]){
          abre(app);const id=app.ev("steps[stepi].id");app.abreMas().querySelector('[onclick*="'+que+'"]').click();expect(app.ev("steps[stepi].id")).not.toBe(id);
          expect(app.$("#masov").classList.contains("show")).toBe(false);
          const a=estado();await app.espera(ms===600?580:ms);if(!todos())mal.push(que+" "+ms+": toca el paso nuevo");
          await app.espera(ms===600?20:0);insiste(app);if(estado()!==a)mal.push(que+" "+ms);
          /* y dos mas, si se insiste: abre «Más» y cae en ella */
          for(let j=3;j<5;j++){await app.espera(450);insiste(app);if(estado()!==a)mal.push(que+" "+ms+", el toque "+j);}}
        for(const ms of [280,400,600]){
          abre(app);fijo(app).click();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");app.w.skipRest();
          app.reiniciarMemoria();app.w.openRoutine(K);app.$("#routCta .btn").click();expect(app.activa()).toBe("guided");const a=estado();
          for(let j=2;j<5;j++){await app.espera(Math.min(ms,j>2?500:ms));insiste(app);if(estado()!==a)mal.push("Continuar "+ms+", toque "+j);}
          /* cuando para, vuelve a oir: 700 ms desde que se abrio «Más», si fue lo ultimo */
          await app.espera(720);insiste(app);if(estado()===a)mal.push("Continuar "+ms+": sigue sordo");}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});
    test("un toque doble en la última serie no cierra el resumen ni contesta al aviso de pendientes",async app=>{
      const mal=[];
      try{for(const pend of [false,true])for(const ms of [310,350,480,600]){
          abre(app);const l=app.w.effList(K);l.slice(0,-1).forEach((id,i)=>{if(!pend||i>1)app.w.markCheck(K,id,true);});
          app.w.startRoutine(l[l.length-1]);app.ev("stepi=steps.length-1");app.w.renderStep();if(app.ev("curW")==null)app.w.adjW(1);await app.espera(720);
          fijo(app).click();await app.espera(ms);
          const b=app.$$("#guided .done .gbtn, #guided .donepie .gbtn").filter(x=>x.getClientRects().length);if(b.length<1)mal.push(ms+": sin botones");
          const t=app.$("#guided").textContent;b.slice(-1)[0].click();
          if(app.activa()!=="guided"||app.$("#guided").textContent!==t)mal.push((pend?"pendientes ":"fin ")+ms+" ms");}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});
    test("un toque doble en «Cerrar», al pie de una hoja, no cae en el botón fijo",async app=>{
      try{abre(app);app.$("#guided .gcount").click();expect(app.$("#planov").classList.contains("show")).toBe(true);
        app.w.closePlan();await app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre la hoja");
        fijo(app).click();expect(seriesDe(app,PB)).toBe(0);
        await app.espera(750);fijo(app).click();expect(seriesDe(app,PB)).toBe(1);}
      finally{deVuelta(app);}});
    test("lo registrado tras mantener + tiene la forma de siempre ({w, reps, t} y rir si se marca), y rp_logs no cambia hasta cerrar",async app=>{
      try{abre(app);const logs=JSON.stringify(app.leer("rp_logs"));app.ev("curW=60");app.w.renderStep(true);
        const b=signo(app,"w",1);puntero(app,b,"pointerdown");await app.espera(700);puntero(app,b,"pointerup");const w=app.ev("curW");expect(w).toBeGreaterThan(62.5);
        fijo(app).click();const s=app.leer("rp_session").log[PB][0];
        expect(Object.keys(s)).toEqual(["w","reps","t"]);expect(s.w).toBe(w);
        expect(JSON.stringify(app.leer("rp_logs"))).toBe(logs);}
      finally{deVuelta(app);}});
  });

  /* ==== HU-46 · series por musculo de semanas pasadas y del mes ====
     Dias fijos con el reloj puesto (app.enZona): miercoles 14 de octubre */
  (function(){
    const HOY="2026-10-14",PB="press_banca_db",CF="curl_femoral",HS="hack_squat";
    const mas=(d,n)=>new Date(Date.parse(d+"T12:00:00Z")+n*864e5).toISOString().slice(0,10);
    const dia=(app,fn,d,zona)=>app.enZona(zona||"Europe/Madrid",fn,(d||HOY)+"T10:00:00Z");
    const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
    /* n series de 40 kg x 10 ese dia */
    const reg=(d,n)=>({date:d,k:"gym_empuje",t:Date.parse(d+"T17:00:00Z"),sets:Array.from({length:n},()=>({w:40,reps:10}))});
    const LUN="2026-10-12",lunes=n=>mas(LUN,-7*n);
    const datos=(L,x)=>Object.assign({rp_prefs:{goal:"masa"},rp_logs:L,rp_history:[
      {key:"gym_empuje",name:"Empuje",iso:"2026-10-02T17:00:00.000Z",date:"2/10/2026",exDone:3,exTotal:3,sets:9}]},x);
    /* cada semana distinta, con series en su lunes y en su domingo: un corrimiento de un dia se nota */
    const semanas=()=>{const a=[],b=[];for(let n=13;n>=0;n--){a.push(reg(lunes(n),n+1));if(n)a.push(reg(mas(lunes(n),6),2));if(n%3===0)b.push(reg(lunes(n),4));}return {[PB]:a,[CF]:b};};
    const pon=(app,D)=>{app.sembrar(D);app.reiniciarMemoria();app.ev("musSem=0;Object.keys(musAbiertos).forEach(k=>delete musAbiertos[k])");
      app.$('#nav .tab[data-v="progress"]').click();app.ev("sordoT=-Infinity");
      /* las semanas van tras «Ver los N músculos» (HU-81) */
      const t=app.$("#musTodos");if(t)t.open=true;};
    const tit=app=>txt(app.$("#musTit")),fl=(app,t)=>app.$$("#musBloque .icbtn").find(b=>b.getAttribute("aria-label")===t),
      antes=app=>fl(app,"Semana anterior"),luego=app=>fl(app,"Semana siguiente"),quieta=b=>b.getAttribute("aria-disabled")==="true",
      barras=app=>{const o={};app.$$("#musTodos .mrow").forEach(r=>{o[r.dataset.mus]=Number(txt(r.querySelector(".mv")).replace(",","."));});return o;},
      fila=(app,k)=>app.$('#musBloque [data-mus="'+k+'"]'),toca=(app,k)=>{fila(app,k).click();app.ev("sordoT=-Infinity");},
      mes=app=>txt(app.$$("#progBody .cs").find(x=>/^Bajo objetivo este mes/.test(txt(x))));

    escenario("Series por músculo · semanas pasadas (HU-46)",F.vacio,()=>{
      test("las flechas van de la semana actual a 11 atrás, y las barras son muscleSets de lunes a domingo",app=>dia(app,()=>{
        pon(app,datos(semanas()));const w=app.w,de=(n,fin)=>w.muscleSets(w.weekStart(n),fin);
        expect(tit(app)).toBe("Esta semana");expect([quieta(antes(app)),quieta(luego(app))]).toEqual([false,true]);
        luego(app).click();expect(tit(app)).toBe("Esta semana");
        const orden=Object.keys(barras(app)),vistos=[];
        for(let n=0;n<=11;n++){if(n)antes(app).click();
          const m=de(n,n?mas(lunes(n),6):HOY),b=barras(app);vistos.push(tit(app));
          expect(w.weekStart(n)).toBe(lunes(n));
          Object.keys(b).forEach(k=>expect([n,k,b[k]]).toEqual([n,k,m[k]||0]));Object.keys(m).forEach(k=>expect([n,k in b]).toEqual([n,true]));
          expect(b.pecho).toBe(n?n+3:1);
          /* las filas de hoy, en el mismo sitio en todas */
          expect(Object.keys(b).slice(0,orden.length)).toEqual(orden);}
        expect(vistos.slice(1,3)).toEqual(["Semana del 5 oct","Semana del 28 sep"]);
        expect(vistos[11]).toBe("Semana del 27 jul");
        expect([quieta(antes(app)),quieta(luego(app))]).toEqual([true,false]);
        antes(app).click();expect(tit(app)).toBe(vistos[11]);
        for(let n=10;n>=0;n--){luego(app).click();expect(tit(app)).toBe(vistos[n]);}}));

      test("la semana es la misma en cualquier zona y al cruzar el cambio de hora y de año",async app=>{
        const casos=[["2026-10-26","Europe/Madrid","19 oct"],["2027-01-03","America/Bogota","21 dic"],["2026-04-06","Europe/Madrid","30 mar"],["2026-11-02","America/New_York","26 oct"]];
        for(const [d,z,t] of casos)await dia(app,()=>{const l=app.w.weekStart(1);pon(app,datos({[PB]:[reg(mas(l,-1),5),reg(l,1),reg(mas(l,6),2),reg(mas(l,7),7)]}));
          antes(app).click();expect(tit(app)).toBe("Semana del "+t);expect(barras(app).pecho).toBe(3);},d,z);});

      test("las flechas miden 44 px, llevan role y nombre, no se mueven entre semanas y conservan el foco; también a 320 px y al 200 %",app=>dia(app,async()=>{
        pon(app,datos(semanas()));const fr=app.frame,an=fr.style.width;
        try{for(const [w,z] of [["390px","100%"],["320px","200%"]]){fr.style.width=w;app.doc.documentElement.style.fontSize=z;await app.espera(50);
            let x0=null;for(let n=0;n<4;n++){const r=[antes(app),luego(app)].map(b=>{expect([b.getAttribute("role"),b.tabIndex]).toEqual(["button",0]);return b.getBoundingClientRect();});
              r.forEach(c=>expect(c.width>=43.9&&c.height>=43.9&&c.left>=0&&c.right<=app.w.innerWidth+.5).toBe(true));expect(r[0].right<=r[1].left+.5).toBe(true);
              const x=[r[0].left,r[0].top+app.w.scrollY,r[1].left].map(Math.round);if(x0)expect(x).toEqual(x0);x0=x;
              antes(app).focus();app.doc.activeElement.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true}));
              expect(app.doc.activeElement===antes(app)).toBe(true);}
            app.$$("#musTodos .mrow").forEach(r=>expect(r.getBoundingClientRect().height>=43.9).toBe(true));
            expect(app.doc.documentElement.scrollWidth<=app.w.innerWidth).toBe(true);for(let n=0;n<4;n++)luego(app).click();}
        }finally{fr.style.width=an;app.doc.documentElement.style.fontSize="";}}));

      test("mirar otras semanas y abrir curvas no escribe nada, y repinta solo su bloque",app=>dia(app,()=>{
        pon(app,datos(semanas()));const a=app.foto(),mesEl=app.$("#progBody .msum");let n=0;const S=app.w.Storage.prototype,o=S.setItem;
        S.setItem=function(){n++;return o.apply(this,arguments);};
        try{for(let i=0;i<11;i++)antes(app).click();toca(app,"pecho");luego(app).click();toca(app,"pecho");}finally{S.setItem=o;}
        expect(n).toBe(0);expect(app.foto()).toEqual(a);expect(mesEl.isConnected).toBe(true);}));

      test("con pocas semanas de historial, o con un parón, las vacías salen vacías y sin errores",app=>dia(app,()=>{
        pon(app,datos({[PB]:[reg(LUN,3)]}));for(let n=1;n<=11;n++){antes(app).click();expect(Object.values(barras(app)).every(v=>v===0)).toBe(true);}
        expect(tit(app)).toContain("27 jul");toca(app,"pecho");expect(txt(app.$("#musBloque .musdet .cs"))).toBe("Media 0,3 · objetivo 14 · 0 de 12 semanas cumplidas");
        /* lo ultimo, hace 6 semanas: esta no tiene filas y aquella si */
        pon(app,datos({[PB]:[reg(lunes(6),3)]}));expect(txt(app.$("#musBloque"))).toContain("Sin series de fuerza esta semana ni en las tres anteriores.");
        for(let n=0;n<6;n++)antes(app).click();expect(barras(app).pecho).toBe(3);for(let n=0;n<4;n++)antes(app).click();
        expect(txt(app.$("#musBloque"))).toContain("Sin series de fuerza esa semana");
        /* sin nada en las 12, lo de siempre, sin flechas */
        [{},{[PB]:[reg(lunes(12),3)]}].forEach(L=>{pon(app,datos(L));expect(txt(app.$("#musBloque"))).toContain("Registra tus series de fuerza");expect(app.$("#musBloque .icbtn")).toBe(null);});}));

      test("con datos de v35 se recorre entero sin errores",async app=>{
        for(const D of [F.dueno(),F.madre()]){pon(app,D);
          for(let n=0;n<11;n++)antes(app).click();expect(quieta(antes(app))).toBe(true);app.$$("#musTodos .mrow").map(r=>r.dataset.mus).forEach(k=>toca(app,k));
          /* una curva por musculo; el icono de «Agregar otro ejercicio» (HU-100) no es una */
          const c=app.$$("#musBloque .musdet svg:not(.ic)");expect(c.length).toBe(app.$$("#musTodos .mrow").length);expect(c.filter(x=>/NaN|Infinity|undefined/.test(x.outerHTML))).toHaveLength(0);}});
    });

    escenario("Series por músculo · la curva de 12 semanas (HU-46)",F.vacio,()=>{
      test("tocar una barra abre su curva con el objetivo, la media y las semanas cumplidas; otra vez, la cierra",app=>dia(app,()=>{
        /* pecho: 1 esta semana y n+3 las de antes. 14 o mas: la 11 */
        pon(app,datos(semanas()));expect(fila(app,"pecho").getAttribute("aria-expanded")).toBe("false");
        expect(fila(app,"pecho").getAttribute("aria-label")).toBe("Pecho: 1 serie, objetivo 14");toca(app,"pecho");
        const v=[1];for(let n=1;n<=11;n++)v.push(n+3);const media=Math.round(v.reduce((a,b)=>a+b,0)/12*10)/10;
        const d=fila(app,"pecho").nextElementSibling;expect(d.classList.contains("musdet")).toBe(true);
        expect(txt(d.querySelector(".cs"))).toBe("Media "+String(media).replace(".",",")+" · objetivo 14 · "+v.filter(x=>x>=14).length+" de 12 semanas cumplidas");
        expect(d.querySelectorAll("circle[r='2.6'],circle[r='4']").length).toBe(12);expect(d.querySelectorAll(".cgoal line").length).toBe(1);
        expect(fila(app,"pecho").getAttribute("aria-expanded")).toBe("true");expect(app.doc.activeElement===fila(app,"pecho")).toBe(true);
        /* cambiar de semana no la cierra ni la cambia */
        const c=d.innerHTML;antes(app).click();expect(fila(app,"pecho").nextElementSibling.innerHTML).toBe(c);
        toca(app,"pecho");expect(app.$("#musBloque .musdet")).toBe(null);}));
      test("un toque doble la abre y no la cierra",app=>dia(app,()=>{
        pon(app,datos(semanas()));fila(app,"pecho").click();fila(app,"pecho").click();expect(app.$$("#musBloque .musdet").length).toBe(1);app.ev("sordoT=-Infinity");}));
      test("chart(): el objetivo es una línea más y ensancha la escala solo si hace falta; sin él, la curva de siempre",app=>{
        const c=(d,o)=>app.w.chart(d,"kg",o),quita=h=>h.replace(/<g class="cgoal">.*?<\/g>/,""),y=(h,s)=>Number(new RegExp(s).exec(h)[1]);
        const F1=[{date:"2026-09-07",v:20},{date:"2026-09-14",v:30},{date:"2026-09-21",v:25}];
        [F1,[20,30,25]].forEach(D=>{const sin=c(D);expect(sin).not.toContain("cgoal");
          [undefined,null,0,"",NaN].forEach(g=>expect(c(D,{goal:g})).toBe(sin));
          /* dentro del rango de los datos solo se añade la linea, a su altura, y se dice en la etiqueta (HU-59) */
          const con=c(D,{goal:25});expect(con).toContain('stroke-dasharray="6 4"');expect(con).toContain('; objetivo, 25 kg">');expect(quita(con).replace("; objetivo, 25 kg","")).toBe(sin);
          const ult=/cy="([\d.]+)" r="4"/.exec(con)[1];expect(con).toContain('<g class="cgoal"><line x1="6" y1="'+ult+'"');});
        /* por encima y por debajo: la linea en el borde y ningun punto fuera */
        [[40,">40 kg<"],[10,">10 kg<"]].forEach(([g,t])=>{const h=c(F1,{goal:g}),l=y(h,'cgoal"><line x1="6" y1="([\\d.]+)"');expect(h).toContain(t);expect(h).not.toContain("NaN");
          const p=h.match(/cy="[\d.]+"/g).map(s=>Number(s.slice(4,-1)));p.forEach(v=>expect(g===40?v>l:v<l).toBe(true));});});
    });

    escenario("Resumen del mes · músculos bajo objetivo (HU-46)",F.vacio,()=>{
      const esperado=(app,d)=>{const n=+d.slice(8),m=app.w.muscleSets(d.slice(0,8)+"01",d),G=app.w.muscGoal(),N=app.ev("MUSCNAME");
        return Object.keys(G).map(k=>[N[k],Math.round((m[k]||0)*7/n),G[k]]).filter(x=>x[1]<x[2]);};
      const leidos=app=>mes(app).replace(/^Bajo objetivo este mes: |\.$/g,"").split(", ").map(t=>{const x=/^(.+) \((\d+)\/sem\)$/.exec(t);return [x[1],Number(x[2])];});
      test("lista los que no llegan, con la media por semana redondeada y el más corto primero",app=>dia(app,()=>{
        /* 14 dias = dos semanas. Isquios: 12 series, 6 por semana de 8. Pecho: 28, justo 14 */
        const L={[PB]:[reg("2026-09-30",9),reg("2026-10-01",10),reg("2026-10-06",10),reg("2026-10-13",8)],[CF]:[reg("2026-09-29",20),reg("2026-10-05",6),reg("2026-10-12",6)]};
        pon(app,datos(L,{rp_prefs:{goal:"masa"}}));const e=esperado(app,HOY),l=leidos(app);
        expect(l.slice().sort()).toEqual(e.map(x=>x.slice(0,2)).sort());
        const falta=l.map(x=>{const y=e.find(z=>z[0]===x[0]);return y[2]-y[1];});expect(falta).toEqual(falta.slice().sort((a,b)=>b-a));
        /* en salud no se dice: la meta esta en lo justo y el redondeo del mes suspenderia a quien cumple (HU-100) */
        pon(app,datos(L,{rp_prefs:{goal:"salud"}}));expect(esperado(app,HOY).length).toBeGreaterThan(0);expect(txt(app.$("#progBody .msum"))).toContain("entreno");expect(mes(app)).toBe("");
        pon(app,datos(L));expect(mes(app)).toContain("Isquios (6/sem)");expect(mes(app)).not.toContain("Pecho");}));
      test("compara la media que se lee: 7,5 redondea a 8 y con objetivo 8 no sale",app=>dia(app,()=>{
        pon(app,datos({[CF]:[reg("2026-10-05",15)]}));expect(mes(app)).not.toContain("Isquios");
        pon(app,datos({[CF]:[reg("2026-10-05",14)]}));expect(mes(app)).toContain("Isquios (7/sem)");}));
      test("no dice nada antes del día 7, sin series de fuerza en el mes ni con todo cumplido",async app=>{
        const L={[PB]:[reg("2026-10-01",3)]};
        for(const [d,si] of [["2026-10-06",false],["2026-10-07",true]])await dia(app,()=>{pon(app,datos(L));expect([d,mes(app)!==""]).toEqual([d,si]);},d);
        await dia(app,()=>{pon(app,datos({[PB]:[reg("2026-09-28",3)]}));expect(txt(app.$("#progBody .msum"))).toContain("entreno");expect(mes(app)).toBe("");
          pon(app,datos(L));const G=app.w.muscGoal,o={};Object.keys(G()).forEach(k=>{o[k]=0;});app.w.muscGoal=()=>o;
          try{expect(app.w.monthSummary(app.w.histRows(),app.w.loadLogs())).not.toContain("Bajo objetivo");}finally{app.w.muscGoal=G;}});});
    });
  })();

  /* ---- HU-108: un cardio hecho a mano decia «1 × 600s» donde la biblioteca dice «10 min» ---- */
  escenario("Duraciones y etiquetas que se entienden (HU-108)",F.vacio,()=>{
    const texto=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
    const SEG=/(^|[^\d:.,])(9\d|\d{3,}) ?s(?![a-z])/;   /* 90 segundos o mas, escritos en segundos */
    const mio={u_bici:{name:"Bici suave",type:"hold",sets:1,holdSec:600,rest:0,load:false,zona:"cuadriceps",pat:"cardio"},u_plancha:{name:"Plancha larga",type:"hold",sets:3,holdSec:90,rest:60,load:false,zona:"core"}};
    test("desde 90 segundos, en minutos; por debajo, en segundos; con una sola serie larga, sin «1 ×»",app=>{
      const m=(type,sets,holdSec)=>app.w.metaOf({type},{sets,holdSec});
      expect([8,45,60,89].map(s=>m("hold",3,s))).toEqual(["3 × 8s","3 × 45s","3 × 60s","3 × 89s"]);expect(m("hold",1,45)).toBe("1 × 45s");
      expect([90,95,120,150,600].map(s=>m("hold",3,s))).toEqual(["3 × 1:30 min","3 × 1:35 min","3 × 2 min","3 × 2:30 min","3 × 10 min"]);
      expect([90,120,600].map(s=>m("hold",1,s))).toEqual(["1:30 min","2 min","10 min"]);
      expect([m("hold_side",2,30),m("hold_side",2,90),m("hold_side",1,120)]).toEqual(["2 × 30s / lado","2 × 1:30 min / lado","2 min / lado"]);
      expect([60,90,180,300,330].map(s=>m("cardio",1,s))).toEqual(["1 min","1:30 min","3 min","5 min","5:30 min"]);
      /* lo que se escribe en el formulario llega como texto */
      expect(app.w.metaOf({type:"hold"},{sets:"1",holdSec:"600"})).toBe("10 min");});
    test("un cardio hecho a mano dice lo mismo que la biblioteca en la lista, al agregar, en el editor y en el formulario; lo guardado y el campo siguen en segundos",async app=>{
      app.reiniciarMemoria();app.sembrar({rp_custom:mio,rp_extras:{gym_pierna:["u_bici","u_plancha"]}});app.w.mergeCustom();
      app.w.openRoutine("gym_pierna");const fila=(caja,id)=>texto(app.$(caja+' .ex[data-ex="'+id+'"] .meta'));
      expect([fila("#routine","u_bici"),fila("#routine","u_plancha")]).toEqual(["10 min","3 × 1:30 min"]);
      app.w.openEditor("gym_pierna");expect(fila("#editor","u_bici")).toContain("10 min");
      app.w.openRoutine("gym_empuje");app.w.openAddEx("gym_empuje");app.$("#addq").value="bici suave";app.$("#addq").dispatchEvent(new app.w.Event("input"));await app.espera(60);
      expect(app.$$("#addList .planopt").map(texto).find(t=>/Bici suave/.test(t))).toMatch(/· 10 min$|10 min/);app.w.closeSwap();await app.espera(700);
      app.w.openCustomForm("gym_pierna","u_bici");expect(app.$("#cx_amt").value).toBe("600");expect(texto(app.$("#cx_lin"))).toContain("10 min");app.w.closeSwap();await app.espera(700);
      expect(app.leer("rp_custom").u_bici.holdSec).toBe(600);app.reiniciarMemoria();});
    test("en ninguna rutina ni en lo que falta por hacer se lee una duración larga en segundos",app=>{
      app.reiniciarMemoria();app.sembrar({});const mal=[],K=Object.keys(app.ev("ROUTINES"));
      K.forEach(k=>{app.w.openRoutine(k);app.$$("#routine .meta").map(texto).filter(t=>SEG.test(t)).forEach(t=>mal.push(k+": "+t));if(app.ev("GYMKEYS").indexOf(k)<0)return;app.w.openEditor(k);app.$$("#editor .meta").map(texto).filter(t=>SEG.test(t)).forEach(t=>mal.push(k+" (editor): "+t));});
      expect(mal).toEqual([]);app.w.openRoutine("salud_fuerza_a");expect(texto(app.$('#routine .ex[data-ex="respiracion_diafragmatica"] .meta'))).toBe("2 min");});
    test("en plena rutina, el botón y lo que sigue tras el descanso, igual; por debajo de 90, en segundos",app=>{
      const lee=[],pide=[];   /* se compara fuera del guiado: un fallo con el abierto cuelga Chrome */
      for(const [seg,t,sig] of [[45,"Iniciar (45s)","45 s"],[90,"Iniciar (1:30 min)","1:30 min"],[150,"Iniciar (2:30 min)","2:30 min"],[600,"Iniciar (10 min)","10 min"]]){
        app.reiniciarMemoria();app.sembrar({rp_custom:{u_pl:{name:"Plancha larga",type:"hold",sets:2,holdSec:seg,rest:60,load:false,zona:"core",eq:""}}});app.w.mergeCustom();
        const k=app.w.guardaRutina({name:"Larga",group:"Casa",list:["u_pl"]});expect(typeof k).toBe("string");app.w.openRoutine(k);app.w.startRoutine("u_pl");app.calma();
        lee.push([seg,app.texto("#startT").trim(),app.w.sigueCarga(app.ev("steps[stepi]"))]);pide.push([seg,t,sig]);app.w.guidedExit();}
      app.reiniciarMemoria();expect(lee).toEqual(pide);});
    test("el entrenador y lo dictado, igual: «1:30 min», no «1,5 min» ni «90 s»",async app=>{
      app.reiniciarMemoria();app.sembrar({rp_custom:mio});app.w.mergeCustom();await app.w.entCarga();
      expect([45,60,89,90,120,150,600].map(s=>app.ev("crSeg("+s+")"))).toEqual(["45 s","1 min","89 s","1:30 min","2 min","2:30 min","10 min"]);
      expect([["u_bici",600,1],["u_plancha",90,3]].map(([id,holdSec,sets])=>app.w.crCuanto(id,{sets,holdSec}))).toEqual(["10 min","3 × 1:30 min"]);
      expect(app.w.iaDescribe({ejercicio_id:"u_bici",segundos:600})).toBe("Bici suave (10 min)");expect(app.w.iaDescribe({ejercicio_id:"u_plancha",segundos:45})).toBe("Plancha larga (45 s)");app.reiniciarMemoria();});
    test("«Se puede a diario» sale solo donde todo el bloque es de diario: ni en las de fuerza, ni en las de postura y cuello que llevan peso",app=>{
      app.reiniciarMemoria();app.sembrar({});const v={};Object.keys(app.ev("ROUTINES")).forEach(k=>{app.w.openRoutine(k);v[k]=app.$$("#routine .blockt .badge").map(texto);});
      expect(v).toEqual({cuello_rostro:[],postura_completa:[],postura_movilidad:["Se puede a diario"],gym_empuje:[],gym_pierna:[],gym_tiron:[],salud_equilibrio:[],salud_fuerza_a:[],salud_fuerza_b:[]});});
  });

  /* ==== HU-129: al terminar, que sigue ====
     «25 entrenos en total» no sirve para nada en ese momento; con cuanto se vuelve, si. La cifra es la misma
     propuesta que se vera al volver (todayTarget): si no coincidieran, seria peor que callar */
  escenario("Pantalla de fin · dice con qué se vuelve la próxima vez (HU-129)",F.vacio,()=>{
    const P=["gym_empuje",null,"gym_tiron",null,"gym_pierna",null,null],limpio=t=>String(t||"").replace(/\s+/g," ").trim(),
      sub=app=>app.$$("#guided .donesub").map(e=>limpio(e.textContent)),
      zona=Intl.DateTimeFormat().resolvedOptions().timeZone,
      /* dentro de n dias, a mediodia */
      en=(app,n,fn)=>app.enZona(zona,fn,F.momento(-n,12,0).toISOString()),
      pone=(app,o,goal)=>{app.reiniciarMemoria();app.sembrar(Object.assign({rp_plan:P,rp_prefs:{goal:goal||"masa"}},o));app.w.mergeCustom();},
      ses=(n,k,w,...r)=>({date:F.fecha(n),k:k,sets:r.map(x=>({w:w,reps:x}))}),
      /* hace hoy k con esas series, y termina */
      haz=(app,k,H)=>{app.w.openRoutine(k);app.w.startRoutine();Object.keys(H).forEach(id=>{H[id].forEach(s=>app.w.apuntaSerie(id,s.w,s.reps,s.rir,null,s.a));app.w.markCheck(k,id,true);});app.w.finish();},
      /* lo que pide al volver, y si es otra cosa que la primera serie de hoy */
      pide=(app,k,id)=>{const t=app.w.suggestLoad(id,k);return {w:t.w||0,a:t.a,reps:t.reps};},
      num=x=>String(x).replace(".",",");
    const GT="gym_tiron",JA="jalon_pecho",RM="remo_maquina";

    test("sale lo que cambia, de uno a tres, con el peso y las reps que pedirá, y no sale «N entrenos en total»",async app=>{
      const T=app.ev("effList('gym_tiron')").filter(id=>app.ev("EX")[id].load===true),VL="vuelos_posteriores_ligeros",L=T.filter(id=>id!==VL);expect(T[0]).toBe(VL);expect(L).toContain(JA);
      pone(app,{});const [,max]=app.w.rangoEn(GT,JA);
      /* llena el rango en uno: sube el peso */
      haz(app,GT,{[JA]:[1,2,3,4].map(()=>({w:55,reps:max}))});
      const t=sub(app);expect(t).toHaveLength(1);const p=await en(app,7,()=>pide(app,GT,JA));expect(p.w).toBeGreaterThan(55);
      expect(t[0]).toBe("La próxima vez: "+app.w.nombreEj(JA).replace(/\s*\(.*?\)/g,"")+" "+num(p.w)+" kg × "+p.reps);
      expect(app.texto("#guided")).not.toMatch(/en total/);
      /* y es lo que se ve al abrir la rutina a la semana */
      await en(app,7,()=>{app.w.openRoutine(GT);app.w.startRoutine(JA);const v=[app.texto("#lw"),app.texto("#lr")];app.w.guidedExit();expect(v).toEqual([num(p.w),String(p.reps)]);});
      /* con seis que cambian, tres; delante los que suben de peso, y el calentamiento, que va el primero, al final */
      pone(app,{});const H={[VL]:[{w:4,reps:12}]};L.slice(0,5).forEach((id,i)=>{const r=app.w.rangoEn(GT,id);H[id]=[1,2,3,4].map(()=>({w:60,reps:i<3?r[0]:r[1]}));});expect(Object.keys(H)).toHaveLength(6);haz(app,GT,H);
      const u=sub(app)[0].split(" · ");expect(u).toHaveLength(3);const corto=id=>app.w.nombreEj(id).replace(/\s*\(.*?\)/g,"");
      expect(u[0]).toContain(corto(L[3]));expect(u[1]).toContain(corto(L[4]));expect(u[2]).toContain(corto(L[0]));app.reiniciarMemoria();});

    test("con historias al azar, lo que dice al terminar es lo que pide al volver, en masa y en salud, y no se calla ninguno que cambie",async app=>{
      let s=7;const az=n=>{s=(s*16807)%2147483647;return s%n;};let dichos=0,callados=0;
      for(let v=0;v<36;v++){const goal=v%3===2?"salud":"masa",k=goal==="salud"?["salud_fuerza_a","salud_fuerza_b"][v%2]:P[[0,2,4][v%3===0?az(3):1]];
        pone(app,{},goal);const EX=app.ev("EX"),L=app.w.effList(k).filter(id=>EX[id].load===true||EX[id].load===false),logs={},H={};
        L.forEach(id=>{const r=app.w.rangoEn(k,id),w=EX[id].load?(goal==="salud"?[2,3,4]:[20,25,40])[az(3)]:0,rep=()=>Math.max(1,r[0]-2+az(r[1]-r[0]+4)),serie=()=>{const x={w:w,reps:rep()};if(az(2))x.rir=az(4);return x;};
          if(az(4))logs[id]=[21,14,7].slice(az(3)).map(n=>({date:F.fecha(n),k:az(5)?k:P[az(3)*2],sets:[serie(),serie(),serie()]}));
          if(az(5))H[id]=[serie(),serie(),serie()];});
        pone(app,{rp_logs:logs},goal);haz(app,k,H);const t=sub(app).filter(x=>/^La próxima vez/.test(x))[0]||"",tope=goal==="salud"?2:3,dias=2+az(9),
          piezas=t?t.replace("La próxima vez: ","").split(" · "):[];
        const cambia=await en(app,dias,()=>L.filter(id=>H[id]).map(id=>({id:id,p:pide(app,k,id)})).filter(x=>{const h=H[x.id][0];return x.p.w!==h.w||x.p.reps!==h.reps;}));
        expect([v,piezas.length]).toEqual([v,Math.min(tope,cambia.length)]);
        piezas.forEach(z=>{const c=cambia.filter(x=>z.indexOf(app.w.nombreEj(x.id).replace(/\s*\(.*?\)/g,""))===0).sort((a,b)=>app.w.nombreEj(b.id).length-app.w.nombreEj(a.id).length)[0];expect([v,z,!!c]).toEqual([v,z,true]);
          const cifras=z.slice(app.w.nombreEj(c.id).replace(/\s*\(.*?\)/g,"").length).match(/\d+(,\d+)?/g);expect([v,z].concat(cifras)).toEqual([v,z].concat(c.p.w?[num(c.p.w)]:[],String(c.p.reps)));dichos++;});
        if(!piezas.length)callados++;}
      expect(dichos).toBeGreaterThan(40);app.reiniciarMemoria();});

    test("en salud, en palabras: «3 kg en cada mano y 9 repeticiones», dos como mucho",app=>{
      const K="salud_fuerza_a";pone(app,{},"salud");const EX=app.ev("EX"),L=app.w.effList(K).filter(id=>EX[id].load===true||EX[id].load===false),m=L.find(id=>EX[id].load&&app.w.porMancuerna(id)),z=L.find(id=>!EX[id].load);
      expect([!!m,!!z]).toEqual([true,true]);const H={};L.forEach(id=>{H[id]=[1,2,3].map(()=>({w:EX[id].load?3:0,reps:app.w.rangoEn(K,id)[0],rir:3}));});haz(app,K,H);
      const t=sub(app)[0];expect(t).toMatch(/^La próxima vez: /);expect(t).not.toMatch(/×|c\/u|reps\b/);expect(t.split(" · ")).toHaveLength(2);expect(t).toMatch(/\d repeticiones/);
      const una={};una[m]=H[m];pone(app,{},"salud");haz(app,K,una);expect(sub(app)[0]).toMatch(/, 3 kg en cada mano y \d+ repeticiones/);
      const sin={};sin[z]=H[z];pone(app,{},"salud");haz(app,K,sin);expect(sub(app)[0]).toMatch(/^La próxima vez: [^,]+, \d+ repeticiones/);app.reiniciarMemoria();});

    test("no promete lo que no se verá: ni lo que hoy molesta, ni en descarga, ni sin series; ahí queda la mejor racha, o nada",app=>{
      const todo=()=>{const r=app.w.rangoEn(GT,JA);return {[JA]:[1,2,3,4].map(()=>({w:55,reps:r[1]}))};};
      pone(app,{});haz(app,GT,todo());expect(sub(app)[0]).toMatch(/^La próxima vez/);
      pone(app,{rp_pain:{[JA]:[F.fecha(0)]}});haz(app,GT,todo());expect(sub(app)).toEqual([]);
      for(const [a,b] of [[3,-3],[-1,-7]]){pone(app,{rp_deload:{from:F.fecha(a),to:F.fecha(b),hist:[]}});haz(app,GT,todo());expect([a,sub(app)]).toEqual([a,[]]);}
      /* solo vistos, y postura */
      for(const k of [GT,"postura_movilidad"]){pone(app,{});app.w.openRoutine(k);app.w.effList(k).forEach(id=>app.w.markCheck(k,id,true));app.w.show("guided");app.w.finish();expect([k,sub(app)]).toEqual([k,[]]);}
      app.reiniciarMemoria();});

    test("a 390 px, con cuatro récords y tres ejercicios, la pantalla de fin sigue cabiendo en 844",async app=>{
      const f=app.frame,w=f.style.width,h=f.style.height;try{f.style.width="390px";f.style.height="844px";
        pone(app,{});const L=app.ev("effList('gym_tiron')").filter(id=>app.ev("EX")[id].load===true).slice(1,5),logs={},H={};
        L.forEach(id=>{const r=app.w.rangoEn(GT,id);logs[id]=[ses(7,GT,60,r[0],r[0],r[0])];H[id]=[1,2,3,4,5].map(()=>({w:60,reps:r[0]+2}));});pone(app,{rp_logs:logs});haz(app,GT,H);await app.espera(40);
        expect(app.$$("#guided .doneprs .r")).toHaveLength(4);expect(sub(app)[0].split(" · ")).toHaveLength(3);
        expect(app.doc.documentElement.scrollHeight).not.toBeGreaterThan(844);
      }finally{f.style.width=w;f.style.height=h;app.reiniciarMemoria();app.sembrar({});}});
  });
})();
