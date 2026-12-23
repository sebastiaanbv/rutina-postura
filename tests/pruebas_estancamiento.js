/* Sprint 13 · Salir de un estancamiento.
   HU-44: la semana de descarga. Una prueba por cada lector de rp_logs: los que
   miden marcas no ven esos dias y los que cuentan trabajo, si.
   HU-45: las salidas de cada fila de «Estancado».
   HU-113: seguir a la app no es estancarse, y todos los que lo leen dicen lo mismo.
   Dias fijos con el reloj puesto (app.enZona): nada depende de cuando se corra. */
(function(){
  const F=Fixtures,ZONA="Europe/Madrid",K="gym_empuje",PB="press_banca_db";
  const HOY="2026-10-14";   /* miercoles */
  /* la fecha de hace n dias, contada en dias de calendario */
  const f=n=>new Date(Date.parse(HOY+"T12:00:00Z")-n*864e5).toISOString().slice(0,10);
  const dia=(app,n,fn)=>app.enZona(ZONA,fn,f(n)+"T10:00:00Z");
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const oye=app=>app.ev("sordoT=-Infinity");
  const boton=(app,raiz,t)=>app.$$(raiz+" button").find(b=>txt(b)===t);
  /* «Ver más» de «Qué hacer ahora»: ahi va la descarga (HU-81) */
  const abreMas=app=>{const m=app.$("#ahoraMas");if(m)m.open=true;};
  const tab=(app,v)=>{oye(app);app.$('.nav .tab[data-v="'+v+'"]').click();oye(app);};
  /* una sesion de hace n dias: series [kg, reps] */
  const reg=(n,...s)=>({date:f(n),k:K,t:Date.parse(f(n)+"T17:00:00Z"),sets:s.map(x=>({w:x[0],reps:x[1]}))});
  const tres=(n,w,r)=>reg(n,[w,r],[w,r],[w,r]);
  const masa=(L,x)=>Object.assign({rp_logs:L,rp_prefs:{goal:"masa"},rp_history:[]},x);
  const salud=(L,x)=>masa(L,Object.assign({rp_prefs:{goal:"salud"}},x));
  const pon=(app,D)=>{app.sembrar(D);app.reiniciarMemoria();app.ev("mergeCustom()");oye(app);};
  /* en marcha desde hoy; o pasada, del dia a al b */
  const enMarcha={from:f(0),to:f(-6),hist:[]};
  const pasada=(a,b)=>({from:f(a),to:f(b),hist:[]}),enHist=(a,b)=>({hist:[{from:f(a),to:f(b)}]});

  escenario("Descarga · la dosis y el objetivo de hoy (HU-44)",F.vacio,()=>{
    const cuatro={[K]:{[PB]:{sets:4}}};
    test("la mitad de series hacia arriba, solo esos días, solo en fuerza y sin escribir nada",app=>dia(app,0,()=>{
      const casos=[[4,2],[3,2],[5,3],[2,1],[1,1]];
      casos.forEach(([n,m])=>{const D={rp_doses:{[K]:{[PB]:{sets:n}}}};
        pon(app,masa({},D));expect(app.w.dose(K,PB).sets).toBe(n);
        pon(app,masa({},Object.assign({rp_deload:enMarcha},D)));const antes=app.foto();
        expect([n,app.w.dose(K,PB).sets,app.w.dose(K,PB,true).sets]).toEqual([n,m,n]);
        expect(app.foto()).toEqual(antes);});
      /* acabo ayer, o empieza mañana: la de siempre */
      [pasada(7,1),{from:f(-1),to:f(-7),hist:[]}].forEach(d=>{pon(app,masa({},{rp_doses:cuatro,rp_deload:d}));
        expect(app.w.dose(K,PB).sets).toBe(4);});
      /* el primero y el ultimo dia si cuentan */
      [pasada(6,0),{from:f(0),to:f(-6)}].forEach(d=>{pon(app,masa({},{rp_doses:cuatro,rp_deload:d}));
        expect(app.w.dose(K,PB).sets).toBe(2);});
      /* postura y cuello, igual: ahi lo que cuenta es la frecuencia */
      pon(app,masa({}));const PM="postura_movilidad",post=app.w.effList(PM).map(id=>app.w.dose(PM,id).sets);
      pon(app,masa({},{rp_deload:enMarcha}));
      expect(app.w.effList(PM).map(id=>app.w.dose(PM,id).sets)).toEqual(post);}));

    test("4 series con 50 kg pasan a 2 con 45, con las reps mínimas del rango; al terminar vuelve a los 50",app=>dia(app,0,()=>{
      const L={[PB]:[tres(7,50,8),reg(3,[50,9],[50,9],[50,9],[50,9])]},min=app.w.repRange(PB)[0];
      pon(app,masa(L,{rp_doses:cuatro}));const normal=app.w.suggestLoad(PB,K);expect(normal.w).toBe(50);
      pon(app,masa(L,{rp_doses:cuatro,rp_deload:enMarcha}));
      const t=app.w.todayTarget(K,PB),s=app.w.suggestLoad(PB,K);
      expect([app.w.dose(K,PB).sets,t.w,t.reps]).toEqual([2,45,min]);expect([s.w,s.reps]).toEqual([45,min]);
      expect(t.why).toBe("Semana de descarga: baja a 45 kg y "+min+" reps, sin forzar");
      /* la segunda sesion de esa semana parte de lo de antes, no de los 45 */
      pon(app,masa({[PB]:L[PB].concat(tres(1,45,min))},{rp_doses:cuatro,rp_deload:{from:f(2),to:f(-4),hist:[]}}));
      expect(app.w.todayTarget(K,PB).w).toBe(45);
      /* y terminada, lo mismo que se habria propuesto sin ella */
      pon(app,masa({[PB]:L[PB].concat(tres(1,45,min))},{rp_doses:cuatro,rp_deload:pasada(2,1)}));
      expect(app.w.suggestLoad(PB,K)).toEqual(normal);}));

    test("el peso baja a uno que existe: con salto declarado, con la lista de mancuernas y sin peso",app=>dia(app,0,()=>{
      const min=app.w.repRange("hack_squat")[0],KP="gym_pierna";
      /* 105 x 0,9 = 94,5: con saltos de 5, 90 */
      pon(app,masa({hack_squat:[tres(3,105,9)]},{rp_deload:enMarcha,rp_inc:{hack_squat:5}}));
      expect(app.w.todayTarget(KP,"hack_squat").w).toBe(90);
      /* en casa, con la lista: 2 kg → 1 seria la mitad: se queda, y bajan solo las reps */
      const CA="salud_fuerza_a",HP="press_hombro_db",casa=w=>{pon(app,masa({[HP]:[Object.assign(tres(3,w,9),{k:CA})]},
        {rp_deload:enMarcha,rp_prefs:{goal:"masa",pesosDB:[1,2,3,10,12]}}));return app.w.todayTarget(CA,HP);};
      expect(casa(12).w).toBe(10);
      const dos=casa(2);expect([dos.w,dos.reps]).toEqual([2,app.w.repRange(HP)[0]]);expect(dos.why).toContain("sigue con 2 kg");
      pon(app,masa({hack_squat:[tres(3,0,9)]},{rp_deload:enMarcha}));const cero=app.w.todayTarget(KP,"hack_squat");
      expect([cero.w,cero.reps]).toEqual([0,min]);expect(cero.why).not.toMatch(/kg/);}));

    test("con molestia, el peso de la descarga; y tras un parón largo, el de la vuelta",app=>dia(app,0,()=>{
      pon(app,masa({[PB]:[tres(3,50,9)]},{rp_deload:enMarcha,rp_pain:{[PB]:[f(3)]},rp_doses:cuatro}));
      const t=app.w.todayTarget(K,PB);expect([t.w,t.dolor]).toEqual([45,true]);expect(t.why).toContain("molestia");
      /* la mitad ya es menos: la molestia no quita otra serie */
      expect(app.w.doseHoy(K,PB).sets).toBe(2);
      pon(app,masa({[PB]:[tres(50,50,9)]},{rp_deload:enMarcha}));
      expect(app.w.todayTarget(K,PB).vuelta).toBe(true);expect(app.w.todayTarget(K,PB).w).toBe(40);}));

    test("una molestia que ya pasó en la propia descarga no vuelve al terminarla",app=>dia(app,0,()=>{
      const L={[PB]:[tres(14,50,9),tres(8,45,8),tres(5,45,8)]};
      pon(app,masa(L,{rp_deload:pasada(9,3),rp_pain:{[PB]:[f(8)]}}));expect(!!app.w.todayTarget(K,PB).dolor).toBe(false);
      pon(app,masa(L,{rp_deload:pasada(9,3),rp_pain:{[PB]:[f(5)]}}));const t=app.w.todayTarget(K,PB);
      expect([t.w,t.dolor]).toEqual([50,true]);}));

    test("lo que se hace en descarga cuenta como haberlo hecho: después no hay parón",app=>dia(app,0,()=>{
      const L={[PB]:[tres(24,50,9),tres(10,45,8)]};
      pon(app,masa(L,{rp_deload:pasada(12,6)}));const t=app.w.todayTarget(K,PB);
      expect(!!t.vuelta).toBe(false);expect(t.w).toBe(50);
      /* sin la sesion de descarga si lo hay */
      pon(app,masa({[PB]:[tres(24,50,9)]},{rp_deload:pasada(12,6)}));expect(app.w.todayTarget(K,PB).vuelta).toBe(true);}));

    test("lo que solo se ha hecho en descarga no vuelve a «Primera vez» ni baja dos veces",app=>dia(app,0,()=>{
      pon(app,masa({[PB]:[tres(1,18,8)]},{rp_deload:{from:f(2),to:f(-4),hist:[]}}));
      expect(app.w.todayTarget(K,PB).w).toBe(18);
      pon(app,masa({[PB]:[tres(4,18,8)]},{rp_deload:pasada(9,3)}));
      const t=app.w.todayTarget(K,PB);expect([t.w,!!t.nuevo]).toEqual([18,false]);
      expect(app.w.exChart(PB,app.leer("rp_logs"))).not.toContain("sin anotar series");}));
  });

  /* ---- un lector, una prueba ----
     Con la semana de descarga dentro y rp_deload, cada lector de marcas da lo
     mismo que sin esas sesiones; y con ellas pero sin rp_deload, otra cosa: si
     no, la prueba no probaria nada. Por eso las series de esa semana son raras
     a proposito: 45 kg x 20, que estiman mas que ninguna otra */
  const FLOJA=reg(9,[45,20],[45,20]);
  const base=[tres(40,50,8),tres(33,50,9),tres(26,50,10),tres(16,50,10),tres(2,50,11)];
  const con=(l,x)=>({[PB]:l.concat(x).sort((a,b)=>a.date<b.date?-1:1)});
  const lector=(nombre,mira,b,floja)=>test(nombre,app=>dia(app,0,()=>{b=b||base;
    const ver=(L,d)=>{pon(app,masa(L,d?{rp_deload:d}:{}));app.ev("curRoutine='"+K+"'");return mira(app,L);};
    const sin=ver({[PB]:b}),L=con(b,floja||FLOJA);
    /* ya acabada en from/to, en hist, y en hist con otra que empieza despues */
    [pasada(12,6),enHist(12,6),{from:f(-3),to:f(-9),hist:[{from:f(60),to:f(54)},{from:f(12),to:f(6)}]}].forEach(d=>
      expect(ver(L,d)).toEqual(sin));
    expect(ver(L)).not.toEqual(sin);}));
  const antes4=base.slice(0,4);   /* sin sesion despues de la descarga */
  const caja=(app,h)=>{const t=app.doc.createElement("div");t.innerHTML=h;return t;};

  escenario("Descarga · lo que mide marcas no la ve (HU-44)",F.vacio,()=>{
    lector("la última sesión de la sugerencia (lastLog, lastLogs)",app=>[app.w.lastLog(PB),app.w.lastLogs(PB,3)],antes4);
    lector("«La última vez» (ultimaDe) y su botón «usar»",app=>[app.w.ultimaDe(K,PB),app.w.ultimaVezTxt(K,PB),app.w.previoDe({id:PB,setNo:1})],antes4);
    lector("el objetivo de hoy (todayTarget, suggestLoad)",app=>[app.w.todayTarget(K,PB),app.w.suggestLoad(PB,K)],antes4);
    lector("el récord al registrar (isPR)",app=>app.w.isPR(PB,45,15));
    lector("el nivel del récord (prLevel)",app=>app.w.prLevel(PB,52.5,10));
    lector("el nombre del récord (prKind)",app=>app.w.prKind(PB,50,12));
    lector("los récords de Progreso y del resumen (prFeed)",app=>app.w.prFeed(60));
    lector("la sobrecarga de la semana (overloadIndex)",app=>app.w.overloadIndex(9));
    /* el indice no mira series de mas de 12 reps, y una sesion floja tampoco lo baja (HU-113): la rara es la mejor */
    lector("el índice de fuerza (strengthIdx) y su curva",app=>[app.w.strengthIdx(),app.w.strengthSpark()],antes4,reg(9,[55,12]));
    lector("la curva del ejercicio (exSeries) y la mini curva (spark)",app=>[app.w.exSeries(PB,"w"),app.w.exSeries(PB,"e1rm"),app.w.spark(PB)]);
    lector("«Tu progreso» (exChart)",app=>app.w.exChart(PB));
    lector("el 1RM estimado, el peso máximo y la tabla de la ficha",(app,L)=>{const t=caja(app,app.w.fichaHTML(PB,L));
      return Array.from(t.querySelectorAll(".fcifras .rec")).map(x=>txt(x.parentElement)).concat(txt(t.querySelector(".ftabla")));});
    lector("la última marca y el cambio en «Tus ejercicios hechos»",(app,L)=>txt(caja(app,app.w.progEjercicios({logs:L})).querySelector(".ejd b"))
      +txt(caja(app,app.w.progEjercicios({logs:L})).querySelector(".ejd span")),antes4);
    /* aqui la rara es la mejor marca: con ella no habria estancamiento */
    lector("el radar de estancamiento (stalled)",app=>app.w.stalled(),[tres(40,50,12),tres(33,50,9),tres(26,50,9),tres(16,50,9),tres(2,50,9)],reg(9,[60,12]));

    test("con la descarga de por medio, dos sesiones normales no quedan separadas por un parón",app=>dia(app,0,()=>{
      /* 25 dias entre las dos normales, pero lo hecho en descarga las une */
      const l=[tres(27,50,9),tres(12,45,8),tres(2,50,10)];
      pon(app,masa({[PB]:l},{rp_deload:pasada(14,8)}));expect(app.w.overloadIndex(9).detalle.map(x=>x.ok)).toEqual([true]);
      pon(app,masa({[PB]:[l[0],l[2]]},{rp_deload:pasada(14,8)}));expect(app.w.overloadIndex(9).total).toBe(0);
      /* y el radar no vuelve a empezar la cuenta ahi */
      const r=[tres(50,50,12),tres(45,50,9),tres(38,50,9),tres(27,50,9),tres(12,45,8),tres(2,50,9)];
      pon(app,masa({[PB]:r},{rp_deload:pasada(14,8)}));expect(app.w.stalled().map(x=>[x.id,x.sesiones])).toEqual([[PB,5]]);}));

    test("durante la descarga el radar sigue diciendo lo que decía, y ninguna serie es récord",app=>dia(app,0,()=>{
      const r=[tres(40,50,12),tres(33,50,9),tres(26,50,9),tres(16,50,9)];
      pon(app,masa({[PB]:r}));const antes=app.w.stalled();expect(antes.length).toBe(1);
      app.ev("curRoutine='"+K+"'");expect(app.w.isPR(PB,80,12)).toBe(true);
      pon(app,masa({[PB]:r.concat(reg(1,[45,8],[45,8]))},{rp_deload:{from:f(2),to:f(-4),hist:[]}}));
      expect(app.w.stalled()).toEqual(antes);
      app.ev("curRoutine='"+K+"'");expect(app.w.isPR(PB,80,12)).toBe(false);}));
  });

  escenario("Descarga · lo que cuenta trabajo sí la cuenta (HU-44)",F.vacio,()=>{
    const hist=n=>({key:K,name:"Empuje",iso:f(n)+"T17:00:00.000Z",date:f(n).split("-").reverse().join("/"),exDone:6,exTotal:6,sets:10});
    const cuenta=(nombre,mira)=>test(nombre,app=>dia(app,0,()=>{const L=con(base,FLOJA);
      const ver=(l,d)=>{pon(app,masa(l,Object.assign({rp_history:[hist(2),hist(9)]},d?{rp_deload:d}:{})));return mira(app,l);};
      const todo=ver(L);expect(ver(L,pasada(12,6))).toEqual(todo);expect(ver({[PB]:base})).not.toEqual(todo);}));
    cuenta("las series por músculo (muscleSets)",app=>app.w.muscleSets(f(14),f(0)));
    cuenta("los kilos del mes (monthSummary) y del historial (volumeByDate)",(app,L)=>{
      const t=txt(caja(app,app.w.monthSummary(app.w.histRows(),L)));expect(t).toContain("kg");
      return [t,app.w.volumeByDate()];});
    cuenta("las veces y la lista de sesiones de la ficha",(app,L)=>{const t=caja(app,app.w.fichaHTML(PB,L));
      return [txt(t.querySelector(".fses")),Array.from(t.querySelectorAll(".mscell")).map(txt).find(x=>/En total/.test(x))];});

    test("una sesión con la mitad de series cumple: nada pendiente, ni a medias, y suma en la semana",app=>dia(app,0,()=>{
      pon(app,masa({},{rp_deload:enMarcha}));
      const ids=app.w.effList(K),log={},EX=app.ev("EX"),ck={};
      ids.forEach(id=>{const e=EX[id];if(e.load===true||e.load===false)log[id]=Array.from({length:app.w.dose(K,id).sets},()=>({w:e.load?20:0,reps:8}));else ck[id]=true;});
      const n=Object.keys(log).reduce((a,id)=>a+log[id].length,0),nn=Object.keys(log).reduce((a,id)=>a+app.w.dose(K,id,true).sets,0);
      expect(n).toBeLessThan(nn);
      const t=h=>Date.parse(f(0)+"T"+h+":00Z");
      pon(app,masa({},{rp_deload:enMarcha,rp_checks:{[f(0)]:{[K]:ck}},
        rp_session:{v:1,key:K,date:f(0),startedAt:t("09:00"),lastAt:t("09:50"),stepi:0,src:"guided",log:log}}));
      app.w.openRoutine(K);expect(app.w.pendientes(K,true)).toEqual([]);
      app.w.finishSession(K,"check");
      const h=app.leer("rp_history")[0];expect([h.exDone,h.sets]).toEqual([h.exTotal,n]);expect(app.w.aMedias(h)).toBe(false);
      expect(app.w.gymSessionsByWeek()[app.w.wkKey(new app.w.Date())]).toBe(1);}));
    test("y la semana de descarga cuenta en la racha como cualquier otra",app=>dia(app,0,()=>{
      const ver=d=>{pon(app,masa({},Object.assign({rp_history:[hist(2),hist(9)],rp_plan:[K,null,null,null,null,null,null]},d)));return app.w.weekStats().racha;};
      expect(ver({rp_deload:pasada(10,4)})).toBe(ver({}));expect(ver({rp_deload:pasada(10,4)})).toBeGreaterThan(0);}));
  });

  const est=[tres(40,50,12),tres(33,50,9),tres(26,50,9),tres(16,50,9),tres(5,50,9)];   /* estancado */
  const plan=[null,null,K,null,null,null,null];
  const HOYMT="Semana de descarga: la mitad de series, un 10 % menos";
  escenario("Descarga · empezarla, verla y terminarla (HU-44)",F.vacio,()=>{
    const D=x=>masa({[PB]:est},Object.assign({rp_plan:plan,rp_doses:{[K]:{[PB]:{sets:4}}}},x));
    const toca=(app,t)=>{const b=boton(app,".view.active",t);expect([t,!!b]).toEqual([t,true]);b.click();};
    const deshacer=app=>{oye(app);app.$("#toast .tact").click();oye(app);};

    test("desde el radar: siete días, la tarjeta de hoy lo dice y Deshacer la quita",app=>dia(app,0,()=>{
      pon(app,D());tab(app,"home");expect(txt(app.$("#todayCard"))).not.toContain("descarga");
      tab(app,"progress");abreMas(app);const antes=app.foto();toca(app,"Semana de descarga");
      expect(app.leer("rp_deload")).toEqual({from:f(0),to:f(-6),hist:[]});
      /* el segundo toque de uno doble cae en el boton de terminarla: no se recibe */
      const b=app.$(".view.active .bdesc");expect(txt(b)).toBe("Terminar la descarga");
      expect(app.doc.activeElement===b).toBe(true);b.click();b.click();
      expect(app.leer("rp_deload").to).toBe(f(-6));
      expect(txt(app.$("#toast .tmsg"))).toBe("Semana de descarga hasta el 20/10");
      deshacer(app);expect(app.foto()).toEqual(antes);
      toca(app,"Semana de descarga");tab(app,"home");
      expect(app.$$("#todayCard .mt").map(txt)).toContain(HOYMT);
      expect(app.w.doseHoy(K,PB).sets).toBe(2);expect(app.w.todayTarget(K,PB).w).toBe(45);}));

    test("con la sesión en curso, la tarjeta de hoy también lo dice; en una de postura, no",app=>dia(app,0,()=>{
      const s=(k,id)=>({v:1,key:k,date:f(0),startedAt:Date.parse(f(0)+"T09:30:00Z"),lastAt:Date.parse(f(0)+"T09:50:00Z"),stepi:0,src:"guided",log:{[id]:[{w:0,reps:9}]}});
      pon(app,D({rp_deload:enMarcha,rp_session:s(K,PB)}));tab(app,"home");
      expect(txt(app.$("#todayCard"))).toContain("En curso");expect(txt(app.$("#todayCard"))).toContain(HOYMT);
      pon(app,D({rp_deload:enMarcha,rp_plan:[null,null,"postura_movilidad",null,null,null,null]}));tab(app,"settings");tab(app,"home");
      expect(txt(app.$("#todayCard"))).not.toContain("descarga");}));

    test("desde Ajustes, y terminarla antes: hoy sigue, mañana lo de siempre; y se deshace",async app=>{
      await dia(app,2,()=>{pon(app,D());app.ajuste("descarga");toca(app,"Empezar semana de descarga");
        expect(app.leer("rp_deload")).toEqual({from:f(2),to:f(-4),hist:[]});});
      await dia(app,0,()=>{tab(app,"home");app.ajuste("descarga");expect(txt(app.$("#setDescarga"))).toContain("hasta el 18/10");
        const antes=app.foto();toca(app,"Terminar la descarga");
        expect(app.leer("rp_deload")).toEqual({from:f(2),to:f(0),hist:[]});
        expect(txt(app.$("#setDescarga"))).toContain("termina hoy: mañana");expect(app.$$("#setDescarga button").length).toBe(0);
        deshacer(app);expect(app.foto()).toEqual(antes);
        toca(app,"Terminar la descarga");expect(app.w.dose(K,PB).sets).toBe(2);});
      await dia(app,-1,()=>{app.reiniciarMemoria();expect(app.w.dose(K,PB).sets).toBe(4);expect(app.w.todayTarget(K,PB).w).toBe(50);
        tab(app,"home");expect(txt(app.$("#todayCard"))).not.toContain("descarga");
        /* otra: la anterior pasa a hist */
        app.ajuste("descarga");toca(app,"Empezar semana de descarga");
        expect(app.leer("rp_deload")).toEqual({from:f(-1),to:f(-7),hist:[{from:f(2),to:f(0)}]});});});

    test("si hoy ya entrenaste fuerza, empieza mañana: lo de hoy sigue siendo una marca",app=>dia(app,0,()=>{
      const s={v:1,key:K,date:f(0),startedAt:Date.parse(f(0)+"T09:00:00Z"),lastAt:Date.parse(f(0)+"T09:10:00Z"),stepi:0,src:"guided",log:{[PB]:[{w:52.5,reps:9}]}};
      [{rp_session:s},{rp_logs:{[PB]:est.concat(tres(0,52.5,9))}}].forEach(x=>{
        pon(app,D(x));tab(app,"home");app.ajuste("descarga");const antes=app.foto();toca(app,"Empezar semana de descarga");
        expect(app.leer("rp_deload")).toEqual({from:f(-1),to:f(-7),hist:[]});
        expect(app.w.dose(K,PB).sets).toBe(4);expect(txt(app.$("#setDescarga"))).toContain("empieza mañana");
        oye(app);toca(app,"Quitar la descarga");expect(app.foto()).toEqual(antes);
        deshacer(app);expect(app.leer("rp_deload").from).toBe(f(-1));});
      /* con algo de postura hoy, empieza hoy */
      pon(app,D({rp_logs:{[PB]:est,chin_tuck:[Object.assign(tres(0,0,10),{k:"postura_movilidad"})]}}));tab(app,"home");app.ajuste("descarga");
      toca(app,"Empezar semana de descarga");expect(app.leer("rp_deload").from).toBe(f(0));}));

    test("con el objetivo de salud no hay botón; una ya en marcha se puede terminar",app=>dia(app,0,()=>{
      pon(app,salud({[PB]:[tres(40,50,12),tres(33,50,9),tres(26,50,8),tres(16,50,8),tres(5,50,8)]},{rp_plan:plan}));
      expect(app.ajustes()).not.toContain("descarga");
      tab(app,"progress");expect(app.$("#progBody").textContent).toContain("Estancado");expect(app.$$("#progress .bdesc").length).toBe(0);
      app.w.empiezaDescarga();expect(app.leer("rp_deload")).toBe(null);
      pon(app,salud({[PB]:est},{rp_deload:{from:f(1),to:f(-5),hist:[]}}));app.ajuste("descarga");
      toca(app,"Terminar la descarga");expect(app.leer("rp_deload").to).toBe(f(0));}));

    test("con el teléfono lleno se dice y no cambia nada",app=>dia(app,0,()=>{
      pon(app,D());app.ajuste("descarga");const antes=app.foto(),S=app.w.Storage.prototype,o=S.setItem;
      S.setItem=()=>{throw new app.w.DOMException("sin espacio","QuotaExceededError");};
      try{toca(app,"Empezar semana de descarga");}finally{S.setItem=o;}
      expect(txt(app.$("#toast"))).toContain("No cupo");expect(app.foto()).toEqual(antes);}));

    test("en el guiado: la mitad de series, y − y + valen solo por hoy",app=>dia(app,0,()=>{
      pon(app,D({rp_deload:enMarcha}));const dosis=app.leer("rp_doses");app.w.openRoutine(K);app.w.startRoutine(PB);
      /* las series se cambian en «Más», con la hoja abierta */
      const fila=()=>app.abreMas().querySelector(".stepper.sunk"),pie=()=>txt(fila().querySelector(".serpie")),n=()=>txt(fila().querySelector("b"));
      expect(n()).toBe("2");expect(pie()).toBe("Semana de descarga: la mitad de series. Siempre: 4 series");
      app.w.gAdjSets(1);expect(n()).toBe("3");expect(pie()).toBe("Solo por hoy. Siempre: 4 series");
      app.w.gAdjSets(-1);app.w.gAdjSets(-1);expect(n()).toBe("1");
      expect(app.leer("rp_doses")).toEqual(dosis);expect(app.leer("rp_session").dosis).toEqual({[PB]:1});
      app.reiniciarMemoria();}));

    test("a 320 px con la letra al 200 % el botón cabe y no hay desplazamiento a lo ancho",app=>dia(app,0,async()=>{
      pon(app,D());const fr=app.frame,w=fr.style.width;
      try{fr.style.width="320px";app.doc.documentElement.style.fontSize="200%";
        for(const v of ["progress","settings"]){if(v==="settings")app.ajuste("descarga");else{tab(app,v);abreMas(app);}await app.espera(50);const r=app.$(".view.active .bdesc").getBoundingClientRect();
          expect(r.left>=0&&r.right<=app.w.innerWidth+.5).toBe(true);
          expect(app.doc.documentElement.scrollWidth<=app.w.innerWidth).toBe(true);}
      }finally{fr.style.width=w;app.doc.documentElement.style.fontSize="";}}));
  });

  /* exporta e importa con las funciones reales en un telefono vacio */
  async function idaYVuelta(app){const n=app.w.__descargas.length;app.w.exportData();
    await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
    const antes=app.foto(),texto=app.w.__descargas[n].texto;delete antes.rp_lastexport;
    localStorage.clear();const recarga=app.cargo();
    app.w.importData({files:[new app.w.File([texto],"copia.json",{type:"application/json"})],value:"copia.json"});
    await recarga;await app.listo();const des=app.foto();delete des.rp_lastexport;
    expect(des).toEqual(antes);}
  async function rechaza(app,k,v){const antes=app.foto();app.$("#toast").innerHTML="";
    app.w.importData({files:[new app.w.File([JSON.stringify({store:{[k]:v}})],"c.json",{type:"application/json"})],value:"c.json"});
    await app.hasta(()=>app.texto("#toast").indexOf("no es una copia válida")>=0,3000,"el rechazo");
    expect(app.foto()).toEqual(antes);}
  escenario("Descarga · las notas y las rutinas que siguen igual (HU-44)",F.vacio,()=>{
    const ult=app=>[...app.mas().querySelectorAll(".last")].map(txt).find(x=>/^La última vez/.test(x))||"";
    const guiado=(app,k,id)=>{app.w.openRoutine(k);app.w.startRoutine(id);};
    test("la nota escrita en descarga sale la próxima vez con su fecha, en esa semana y después; la de antes no se pierde",app=>dia(app,0,()=>{
      const l=[Object.assign(tres(9,40,9),{note:"asiento en 4"}),Object.assign(tres(3,36,8),{note:"agarre <b>neutro</b>"})];
      const sale="«asiento en 4» · el 11/10, en descarga: «agarre <b>neutro</b>»";
      [{from:f(4),to:f(-2),hist:[]},pasada(4,1)].forEach(d=>{pon(app,masa({[PB]:l},{rp_deload:d}));guiado(app,K,PB);
        expect(ult(app)).toContain("40 kg c/u × 9");expect(ult(app)).toContain(sale);app.reiniciarMemoria();});
      /* con una sesion normal despues, la suya; y si solo lo hizo en descarga, una vez */
      pon(app,masa({[PB]:l.concat(tres(1,40,10))},{rp_deload:pasada(4,2)}));guiado(app,K,PB);expect(ult(app)).not.toContain("«");app.reiniciarMemoria();
      pon(app,masa({[PB]:[l[1]]},{rp_deload:pasada(4,1)}));guiado(app,K,PB);expect(ult(app).split("neutro").length).toBe(2);expect(ult(app)).not.toContain("en descarga");
      app.reiniciarMemoria();}));

    test("en cuello y postura esa semana va a dosis normal y cuenta: última vez, objetivo y récord",app=>dia(app,0,()=>{
      const C="cuello_rostro",E="encogimientos_db",de=(n,r)=>Object.assign(reg(n,[20,r],[20,r],[20,r],[20,r]),{k:C});
      const L={[E]:[de(12,10),de(3,12)]},mira=()=>[app.w.ultimaDe(C,E),app.w.todayTarget(C,E),app.w.prFeed(60),app.w.exSeries(E,"w")];
      pon(app,masa(L));const sin=mira();expect(sin[0].sets[0].reps).toBe(12);
      [{from:f(4),to:f(-2),hist:[]},pasada(4,1),enHist(4,1)].forEach(d=>{pon(app,masa(L,{rp_deload:d}));expect(mira()).toEqual(sin);});
      pon(app,masa(L,{rp_deload:{from:f(4),to:f(-2),hist:[]}}));
      app.ev("curRoutine='"+C+"'");expect([app.w.isPR(E,20,12),app.w.isPR(E,20,13)]).toEqual([false,true]);
      /* el mismo registro, hecho en una de fuerza o sin rutina (v35), si es descarga */
      [K,undefined].forEach(k=>{pon(app,masa({[E]:[de(12,10),Object.assign(de(3,12),{k:k})]},{rp_deload:pasada(4,1)}));
        expect(app.w.lastLog(E).sets[0].reps).toBe(10);});}));

    test("en descarga no se ofrece copiar el peso de la última vez, y lo elegido en el radar espera a que acabe",app=>dia(app,0,()=>{
      const L={[PB]:[tres(3,50,9)]};
      pon(app,masa(L));guiado(app,K,PB);expect(app.mas(".previo")!==null).toBe(true);app.reiniciarMemoria();
      pon(app,masa(L,{rp_deload:enMarcha}));guiado(app,K,PB);expect(app.mas(".previo")).toBe(null);
      app.ev("sessionLog["+JSON.stringify(PB)+"]=[{w:40,reps:9}]");app.w.renderStep(true);expect(app.$("#guided .previo")).toBe(null);app.reiniciarMemoria();
      const e=[tres(40,50,12),tres(33,50,9),tres(26,50,9),tres(16,50,9),tres(3,50,9)],r={rp_reset:{[PB]:{accion:"bajar",date:f(1),w:45,t:1}}};
      const dice=x=>{pon(app,masa({[PB]:e},Object.assign({},r,x)));tab(app,"progress");return app.$$("#progBody .salida").map(txt).join("|");};
      expect(dice({})).toContain("la próxima vez, 45 kg");expect(dice({rp_deload:enMarcha})).toContain("al acabar la descarga, 45 kg");}));
  });

  escenario("Descarga · la copia y los datos de antes (HU-44)",F.dueno,()=>{
    test("la copia la lleva con su historia; con otra forma, no se importa",async app=>{
      const d={from:F.fecha(1),to:F.fecha(-5),hist:[{from:F.fecha(90),to:F.fecha(84)}]};
      await app.arrancar(Object.assign(F.dueno(),{rp_deload:d}));
      await idaYVuelta(app);expect(app.leer("rp_deload")).toEqual(d);await rechaza(app,"rp_deload","[]");});
    test("un registro raro no rompe ninguna pantalla ni cuenta como descarga",async app=>{
      for(const d of [{from:"x",to:null},{hist:"no"},{hist:[null,3,{from:"<b>x</b>",to:"9999"}]},{from:F.fecha(-2),to:"<b>x</b>",hist:{}}]){
        await app.arrancar(Object.assign(F.dueno(),{rp_deload:d}));
        ["history","progress","settings","home"].forEach(v=>{tab(app,v);if(v==="progress")app.progresoEntero();expect(app.activa()).toBe(v);
          expect(app.$$("#"+v+" b").some(x=>x.textContent==="x")).toBe(false);});
        expect(app.w.descargaViva()).toBe(null);expect(app.w.dose(K,PB)).toEqual(app.w.dose(K,PB,true));}});
    test("con datos de v35, sin rp_deload: mirar no la crea y los lectores usan los mismos registros",async app=>{
      await app.arrancar(F.dueno());["history","progress","settings","home"].forEach(v=>{tab(app,v);if(v==="progress")app.progresoEntero();});
      expect(localStorage.getItem("rp_deload")).toBe(null);
      const L=app.w.loadLogs();expect(app.w.sinDescarga(L)===L).toBe(true);
      expect(app.w.fueraDescarga(L[PB])===L[PB]).toBe(true);});
  });

  /* ==== HU-45 · las salidas de cada fila de «Estancado» ==== */
  const KP="gym_pierna",EP="extension_cuadriceps",RB="remo_banda";
  /* cada uno en «Qué hacer ahora» (HU-81), a la vista o en «Ver más» */
  const fila=(app,id)=>app.$$("#pgAhora .prrow").find(x=>x.dataset.ex===id);
  /* lo que hay entre esta fila y la siguiente: lo elegido y los botones */
  const bajo=(app,id)=>{const o=[];let e=fila(app,id).nextElementSibling;while(e&&!e.classList.contains("prrow")){if(e.classList.contains("salida")||e.classList.contains("salidas"))o.push(e);e=e.nextElementSibling;}return o;};
  const dicho=(app,id)=>bajo(app,id).filter(e=>e.classList.contains("salida")).map(txt).join("");
  const botones=(app,id)=>[].concat(...bajo(app,id).map(e=>Array.from(e.querySelectorAll("button"))));
  const nombres=(app,id)=>botones(app,id).map(txt);
  /* el nombre entero, el que se oye, dice cuanto dura y de cual es */
  const dichos=(app,id)=>botones(app,id).map(b=>b.getAttribute("aria-label"));
  const elige=(app,id,t)=>{const b=botones(app,id).find(x=>txt(x)===t);expect([id,t,!!b]).toEqual([id,t,true]);b.click();};
  const deshaz=app=>{oye(app);app.$("#toast .tact").click();oye(app);};
  const TRES=["Bajar 10 %","Una serie más","Cambiar"];
  const prog=(app,D)=>{pon(app,D);tab(app,"home");tab(app,"progress");};

  escenario("Radar · bajar un 10 % (HU-45)",F.vacio,()=>{
    test("guarda el peso y la fecha, y la siguiente sugerencia lo usa una sola vez",app=>dia(app,0,async()=>{
      prog(app,masa({[PB]:est}));const antes=app.w.suggestLoad(PB,K);expect(antes.w).toBe(50);
      expect(nombres(app,PB)).toEqual(TRES);const N=app.ev("EX")[PB].name;
      expect(dichos(app,PB)).toEqual(["Bajar 10 %: "+N,"Una serie más (3 semanas): "+N,"Cambiar: "+N]);elige(app,PB,"Bajar 10 %");
      const r=app.leer("rp_reset");expect(Object.keys(r)).toEqual([PB]);
      expect([r[PB].accion,r[PB].w,r[PB].date]).toEqual(["bajar",45,f(0)]);
      const s=app.w.suggestLoad(PB,K),min=app.w.repRange(PB)[0];
      expect([s.w,s.reps]).toEqual([45,min+1]);expect(s.why).toBe("Elegiste bajar un 10 %: 45 kg y busca "+(min+1));
      /* hecha una sesion despues, manda ella: igual que sin lo elegido */
      const L={[PB]:est.concat(tres(-2,45,9))};
      await dia(app,-3,()=>{pon(app,masa(L));const sin=app.w.todayTarget(K,PB);pon(app,masa(L,{rp_reset:r}));
        expect(app.w.todayTarget(K,PB)).toEqual(sin);});}));

    test("una sesión del mismo día lo gasta solo si empezó después",app=>dia(app,0,()=>{
      const t=Date.parse(f(0)+"T09:00:00Z"),R={[PB]:{accion:"bajar",w:45,date:f(0),t:t}};
      const s=d=>({date:f(0),k:K,t:t-36e5,sets:[1,2,3].map(i=>({w:50,reps:9,t:t+d+i*6e4}))});
      [[-18e5,45],[18e5,50]].forEach(([d,w])=>{pon(app,masa({[PB]:est.concat(s(d))},{rp_reset:R}));
        expect(app.w.todayTarget(K,PB).w).toBe(w);});}));

    test("con molestia, el peso elegido; en descarga, el de la descarga y después el elegido; tras un parón, el de la vuelta",app=>dia(app,0,async()=>{
      const R={[PB]:{accion:"bajar",w:45,date:f(3),t:1}},v=x=>{pon(app,masa({[PB]:est},Object.assign({rp_reset:R},x)));return app.w.todayTarget(K,PB);};
      expect(v({}).w).toBe(45);
      const m=v({rp_pain:{[PB]:[f(5)]}});expect([m.w,m.dolor]).toEqual([45,true]);
      expect(v({rp_deload:enMarcha}).descarga).toBe(true);
      pon(app,masa({[PB]:est.concat(tres(1,45,8))},{rp_reset:R,rp_deload:pasada(2,1)}));
      expect(app.w.todayTarget(K,PB).why).toContain("Elegiste bajar");
      await dia(app,-30,()=>{pon(app,masa({[PB]:est},{rp_reset:{[PB]:{accion:"bajar",w:45,date:f(3),t:1}}}));expect(app.w.todayTarget(K,PB).vuelta).toBe(true);});}));

    test("no se ofrece en lo que va en reps ni si bajaría más de un cuarto",app=>dia(app,0,()=>{
      const CA="salud_fuerza_a",HP="press_hombro_db",hist=w=>est.map(r=>({date:r.date,k:CA,t:r.t,sets:r.sets.map(x=>({w:w,reps:x.reps}))}));
      prog(app,masa({[HP]:hist(2)},{rp_prefs:{goal:"masa",pesosDB:[1,2,3]}}));
      expect(nombres(app,HP)).not.toContain(TRES[0]);expect(nombres(app,HP)).toContain(TRES[1]);
      prog(app,masa({[RB]:hist(0)}));expect(app.w.stalled().map(x=>x.m)).toEqual(["reps"]);
      expect(nombres(app,RB)).not.toContain(TRES[0]);expect(nombres(app,RB)).toContain(TRES[1]);
      prog(app,masa({[HP]:hist(20)},{rp_prefs:{goal:"masa",pesosDB:[16,18,20]}}));elige(app,HP,TRES[0]);
      expect(app.leer("rp_reset")[HP].w).toBe(18);}));
  });

  escenario("Radar · una serie más, tres semanas (HU-45)",F.vacio,()=>{
    /* el mismo ejercicio en dos rutinas: en una, agregado */
    const D=x=>masa({[PB]:est},Object.assign({rp_extras:{gym_pierna:[PB]}},x));
    test("sube una en cada rutina que lo lleva, hasta el día 21, y al vencer vuelve lo de antes sin dejar rastro",async app=>{
      let n=0,m=0;const otro={[KP]:{[PB]:{sets:5,reps:9,holdSec:7,loquesea:"x"}},gym_tiron:{jalon_pecho:{sets:2}}};
      await dia(app,0,()=>{prog(app,D({rp_doses:otro}));n=app.w.dose(K,PB).sets;m=app.w.dose(KP,PB).sets;expect(m).toBe(5);
        elige(app,PB,TRES[1]);
        expect(app.leer("rp_doses")).toEqual({[K]:{[PB]:{sets:n+1,until:f(-21)}},
          [KP]:{[PB]:{sets:6,reps:9,holdSec:7,loquesea:"x",until:f(-21),antes:5}},gym_tiron:{jalon_pecho:{sets:2}}});
        const r=app.leer("rp_reset")[PB];expect([r.accion,r.date]).toEqual(["serie",f(0)]);
        expect([app.w.dose(K,PB).sets,app.w.dose(KP,PB).sets]).toEqual([n+1,6]);});
      await dia(app,-21,()=>{const a=app.foto();expect([app.w.dose(K,PB).sets,app.w.dose(KP,PB).sets]).toEqual([n+1,6]);expect(app.foto()).toEqual(a);});
      await dia(app,-22,()=>{expect([app.w.dose(K,PB).sets,app.w.dose(KP,PB).sets]).toEqual([n,5]);
        /* leerla la limpia: queda lo que habia, tambien lo que no conozco */
        expect(app.leer("rp_doses")).toEqual(otro);});});

    test("sin sitio para limpiarla, deja de contar igual; una fecha que no lo es se ignora",app=>dia(app,0,()=>{
      pon(app,masa({},{rp_doses:{[K]:{[PB]:{sets:5,until:f(1)}}}}));const base=app.w.progDose(K,PB).sets,S=app.w.Storage.prototype,o=S.setItem;
      S.setItem=()=>{throw new app.w.DOMException("x","QuotaExceededError");};
      try{expect(app.w.dose(K,PB).sets).toBe(base);}finally{S.setItem=o;}
      ["ayer",5,null,"<b>x</b>"].forEach(u=>{pon(app,masa({},{rp_doses:{[K]:{[PB]:{sets:5,until:u}}}}));expect(app.w.dose(K,PB).sets).toBe(5);});}));

    test("tocar las series en el guiado las deja para siempre, y ahí se lee hasta cuándo dura",app=>dia(app,0,()=>{
      prog(app,D({rp_plan:plan}));elige(app,PB,TRES[1]);const n=app.w.dose(K,PB).sets;
      tab(app,"home");app.w.openRoutine(K);app.w.startRoutine(PB);
      expect(app.masTexto()).toContain("Una serie más hasta el 4/11");
      app.w.gAdjSets(1);expect(app.leer("rp_doses")[K]).toEqual({[PB]:{sets:n+1}});
      expect(app.masTexto()).not.toContain("Una serie más hasta");app.w.gResetSets();
      expect((app.leer("rp_doses")||{})[K]).toBe(undefined);app.reiniciarMemoria();}));

    test("lo hecho antes de elegirla sigue completo: no se frena la subida por una serie que no se pidió",app=>dia(app,0,async()=>{
      const n=app.w.progDose(K,PB).sets,max=app.w.repRange(PB)[1],l=[reg(3,...Array.from({length:n},()=>[50,max]))];
      pon(app,masa({[PB]:l}));const sin=app.w.todayTarget(K,PB);expect(sin.w).toBeGreaterThan(50);
      const d={rp_doses:{[K]:{[PB]:{sets:n+1,until:f(-21)}}}};
      pon(app,masa({[PB]:l},d));expect(app.w.todayTarget(K,PB)).toEqual(sin);
      /* y despues si hay que hacerla */
      await dia(app,-3,()=>{pon(app,masa({[PB]:[reg(-1,...Array.from({length:n},()=>[50,max]))]},d));expect(app.w.todayTarget(K,PB).w).toBe(50);});}));

    test("en salud, la sesión de antes de elegirla sigue contando como completa cuando ya hay otra",app=>dia(app,0,()=>{
      const n=app.w.progDose(K,PB).sets,max=app.w.repRange(PB)[1],llena=(d,s)=>reg(d,...Array.from({length:s},()=>[20,max]));
      /* dos llenas seguidas salen del rango: la de antes con sus series y la de despues con la de mas */
      pon(app,salud({[PB]:[llena(5,n),llena(1,n+1)]},{rp_doses:{[K]:{[PB]:{sets:n+1,until:f(-18)}}}}));
      expect([app.w.todayTarget(K,PB).reps>max,!!app.w.todayTarget(K,PB).mantiene]).toEqual([true,false]);
      pon(app,salud({[PB]:[llena(5,n-1),llena(1,n+1)]},{rp_doses:{[K]:{[PB]:{sets:n+1,until:f(-18)}}}}));
      expect([app.w.todayTarget(K,PB).reps,app.w.todayTarget(K,PB).mantiene]).toEqual([max,true]);}));
  });

  escenario("Radar · cambiarlo por otro (HU-45)",F.vacio,()=>{
    const abierta=app=>app.$("#swapov").classList.contains("show");
    const opciones=app=>app.$$("#swapBody .planopt").map(x=>x.dataset.ex);
    const cerrada=(app)=>app.hasta(()=>!abierta(app),3000,"cerrar la hoja");
    const TI="gym_tiron";
    test("abre la hoja solo con «Siempre», sin vetos aunque uno sea el original o el de ahora",app=>dia(app,0,async()=>{
      const EX=app.ev("EX"),V=app.ev("VETO_GYM"),R=app.ev("ROUTINES");expect(V).toContain("remo_inclinado");
      /* todos los de las rutinas de gimnasio, uno a uno, tambien con un veto puesto para siempre */
      let vistos=0;for(const k of ["gym_empuje",TI,KP])for(const id of app.w.effList(k,app.ev("SIEMPRE"))){
        const o=app.w.origenDe(k,id,app.ev("SIEMPRE"));if(!o||EX[id].tag==="calent")continue;
        for(const v of [null,"remo_inclinado"]){pon(app,masa({},v&&v!==id&&app.w.musculoDe(id)==="espalda"?{rp_swaps:{[k]:{[o]:v}}}:{}));
          const l=app.w.opcionesRadar(k,o,id);vistos+=l.length;
          expect(l.filter(x=>x===id||app.w.vetoGym(k,x))).toEqual([]);}}
      expect(vistos).toBeGreaterThan(5);
      prog(app,masa({[PB]:est}));const antes=app.foto();elige(app,PB,"Cambiar");expect(abierta(app)).toBe(true);
      expect(txt(app.$("#swapBody .finhead"))).toBe(EX[PB].name);
      expect(app.$("#swapBody .nopro")).toBe(null);const l=opciones(app);expect(l.length).toBeGreaterThan(0);expect(l).not.toContain(PB);
      app.ev("pintadoT=-Infinity");app.$("#swapBody .planopt").click();
      expect(app.$$("#swapBody button").map(txt)).toEqual(["Siempre en "+R[K].name,"Elegir otro"]);
      /* cerrar sin elegir no cambia nada */
      app.w.closeSwap();await cerrada(app);expect(app.activa()).toBe("progress");expect(app.foto()).toEqual(antes);}));

    test("elegir otro lo cambia para siempre, vuelve a Progreso con lo elegido, y Deshacer lo quita todo",app=>dia(app,0,async()=>{
      const s={v:1,key:K,date:f(0),startedAt:Date.parse(f(0)+"T09:00:00Z"),lastAt:Date.parse(f(0)+"T09:50:00Z"),stepi:0,src:"guided",log:{},saltados:[PB]};
      for(const x of [{},{rp_session:s}]){
        prog(app,masa({[PB]:est},Object.assign({rp_plan:plan},x)));const antes=app.foto();elige(app,PB,"Cambiar");
        const a=opciones(app)[0];app.ev("pintadoT=-Infinity");app.$("#swapBody .planopt").click();app.ev("pintadoT=-Infinity");
        const b=app.$("#swapBody .btn");b.click();b.click();await cerrada(app);await app.hasta(()=>app.$("#toast .tact"),3000,"el aviso");
        expect(app.activa()).toBe("progress");
        expect(app.leer("rp_swaps")).toEqual({[K]:{[PB]:a}});expect(app.leer("rp_reset")).toEqual({[PB]:{accion:"cambiar",date:f(0)}});
        expect(app.w.effList(K)).toContain(a);expect(app.w.effList(K)).not.toContain(PB);
        expect(dicho(app,PB)).toBe("Lo cambiaste el 14/10.");expect(nombres(app,PB)).toEqual([]);
        expect(app.doc.activeElement===fila(app,PB)).toBe(true);
        deshaz(app);expect(app.foto()).toEqual(antes);expect(nombres(app,PB)).toEqual(TRES);}}));

    test("después, la hoja del entreno vuelve a ofrecer «Solo hoy»",app=>dia(app,0,async()=>{
      prog(app,masa({[PB]:est},{rp_plan:plan}));elige(app,PB,"Cambiar");app.w.closeSwap();await cerrada(app);
      tab(app,"home");app.w.openRoutine(K);app.w.startRoutine(PB);app.w.openSwap(K,PB);
      expect(app.$("#swapBody .nopro")!==null).toBe(true);expect(opciones(app)).toContain(PB);
      app.w.pideCambio(K,PB,opciones(app).find(x=>x!==PB));expect(app.$$("#swapBody .btn").map(txt)).toEqual(["Solo hoy","Siempre en esta rutina"]);
      app.w.closeSwap();await cerrada(app);app.reiniciarMemoria();}));
  });

  escenario("Radar · lo elegido, el aviso y Deshacer (HU-45)",F.vacio,()=>{
    /* sigue sin superar la marca: con lo elegido hace n dias, sesiones hasta ayer */
    const sigue=[tres(50,50,12),tres(43,50,9),tres(36,50,9),tres(20,50,9),tres(8,50,9),tres(1,50,9)];
    test("la fila dice qué elegiste y cuándo; a las 4 semanas avisa y vuelve a ofrecer; a las 8 se olvida",app=>dia(app,0,()=>{
      const v=(a,n,x)=>{prog(app,masa({[PB]:sigue},{rp_reset:{[PB]:Object.assign({accion:a,date:f(n)},x)}}));expect(app.w.stalled().length).toBe(1);return [dicho(app,PB),nombres(app,PB).length];};
      expect(v("bajar",0,{w:45,t:1})).toEqual(["Bajaste el 14/10: la próxima vez, 45 kg.",0]);
      expect(v("bajar",27,{w:45,t:1})).toEqual(["Bajaste el 17/9.",0]);
      expect(v("serie",10)).toEqual(["Una serie más desde el 4/10.",0]);expect(v("cambiar",10)).toEqual(["Lo cambiaste el 4/10.",0]);
      expect(v("bajar",28,{w:45,t:1})).toEqual(["Bajaste el 16/9 y sigue estancado: prueba otra salida.",3]);
      expect(v("serie",40)).toEqual(["Una serie más desde el 4/9 y sigue estancado: prueba otra salida.",3]);
      expect(v("bajar",57,{w:45,t:1})).toEqual(["",3]);}));

    test("el texto ya no manda a la ficha ni a subir el descanso, y sigue la semana de descarga",app=>dia(app,0,()=>{
      prog(app,masa({[PB]:est}));const t=txt(fila(app,PB).closest(".chartcard"));
      expect(t).not.toMatch(/ficha|180|descanso/i);expect(!!boton(app,"#progBody","Semana de descarga")).toBe(true);}));

    test("un toque doble aplica una sola vez y ninguna otra; y cada salida se deshace entera",app=>dia(app,0,()=>{
      for(const t of TRES.slice(0,2)){prog(app,masa({[PB]:est,[EP]:est.map(r=>Object.assign({},r,{k:KP}))}));const antes=app.foto();
        const b=botones(app,PB).find(x=>txt(x)===t),r=b.getBoundingClientRect();b.click();const una=app.foto();expect(app.doc.activeElement===fila(app,PB)).toBe(true);
        /* el segundo toque: en el mismo boton, ya fuera de la pagina, y en todo lo que ahora hay */
        b.click();app.$$("#progBody button, #progBody [role=button], #toast .tact").forEach(x=>x.click());
        expect(app.foto()).toEqual(una);expect(app.$("#planov").classList.contains("show")).toBe(false);expect(Object.keys(app.leer("rp_reset"))).toEqual([PB]);
        expect(nombres(app,EP).length).toBeGreaterThan(1);expect(r.height).toBeGreaterThan(43.9);
        deshaz(app);expect(app.foto()).toEqual(antes);expect(nombres(app,PB)).toEqual(TRES);expect(app.doc.activeElement===fila(app,PB)).toBe(true);}}));

    test("con el teléfono lleno se dice y no cambia nada, ni a medias",app=>dia(app,0,()=>{
      for(const t of TRES.slice(0,2))for(const cabe of [0,1]){prog(app,masa({[PB]:est},{rp_extras:{gym_pierna:[PB]}}));
        const antes=app.foto(),S=app.w.Storage.prototype,o=S.setItem;let n=0;
        if(t===TRES[0]&&cabe)continue;
        const b=botones(app,PB).find(x=>txt(x)===t);
        S.setItem=function(k,v){if(n++>=cabe&&(k==="rp_reset"||v.indexOf("until")>=0))throw new app.w.DOMException("x","QuotaExceededError");return o.call(this,k,v);};
        try{b.click();}finally{S.setItem=o;}
        expect(txt(app.$("#toast"))).toContain("No cupo");expect(app.foto()).toEqual(antes);oye(app);}}));

    test("lo que ya no está en ninguna rutina no ofrece nada, y un registro raro no rompe la fila",app=>dia(app,0,()=>{
      const fuera="remo_db";prog(app,masa({[fuera]:est.map(r=>Object.assign({},r,{k:undefined}))}));
      if(!app.ev("Object.keys(ROUTINES)").some(k=>app.w.effList(k).indexOf(fuera)>=0))expect(nombres(app,fuera)).toEqual([]);
      [[],"x",{[PB]:3},{[PB]:[]},{[PB]:{accion:"<b>x</b>",date:f(1)}},{[PB]:{accion:"bajar",date:"<b>x</b>",w:"<b>x</b>"}},{[PB]:{accion:"bajar",date:f(1),w:"<b>x</b>"}}].forEach(r=>{
        prog(app,masa({[PB]:est},{rp_reset:r}));expect(app.$$("#progBody b").some(x=>txt(x)==="x")).toBe(false);
        expect(app.w.todayTarget(K,PB).w).toBe(50);expect(!!fila(app,PB)).toBe(true);});}));

    test("a 320 px con la letra al 200 % los botones caben enteros y miden 44 px",app=>dia(app,0,async()=>{
      prog(app,masa({[PB]:est}));const fr=app.frame,w=fr.style.width;
      try{fr.style.width="320px";app.doc.documentElement.style.fontSize="200%";await app.espera(50);
        botones(app,PB).forEach(b=>{const r=b.getBoundingClientRect();expect(r.left>=0&&r.right<=app.w.innerWidth+.5&&r.height>=43.9).toBe(true);});
        expect(app.doc.documentElement.scrollWidth<=app.w.innerWidth).toBe(true);
      }finally{fr.style.width=w;app.doc.documentElement.style.fontSize="";}}));
  });

  escenario("Radar · la copia y los datos de antes (HU-45)",F.dueno,()=>{
    test("la copia lleva lo elegido y la fecha de fin de la serie de más",async app=>{
      const h=F.fecha(-20),D=F.dueno();D.rp_doses=Object.assign({},D.rp_doses,{gym_tiron:Object.assign({},(D.rp_doses||{}).gym_tiron,{jalon_pecho:{sets:4,until:h,antes:3}})});
      D.rp_reset={press_banca_db:{accion:"bajar",w:20,date:F.fecha(1),t:5},jalon_pecho:{accion:"serie",date:F.fecha(1)}};
      await app.arrancar(D);await idaYVuelta(app);
      expect(app.leer("rp_reset")).toEqual(D.rp_reset);expect(app.leer("rp_doses").gym_tiron.jalon_pecho).toEqual({sets:4,until:h,antes:3});
      await rechaza(app,"rp_reset","[]");});
    test("con datos de v35, mirar no escribe nada y cada fila del radar ofrece sus salidas",async app=>{
      /* HU-107: lo hecho el dia mismo de la molestia no cuenta como estancado. Con la de los datos la vispera, salen de los dos */
      const D=F.dueno();Object.keys(D.rp_pain).forEach(id=>D.rp_pain[id]=D.rp_pain[id].map(d=>new Date(Date.parse(d)-864e5).toISOString().slice(0,10)));
      await app.arrancar(F.dueno());expect(app.w.stalled().every(x=>app.ev("sinDolor")(x.id))).toBe(true);
      await app.arrancar(D);const antes=app.foto();["progress","settings","home","progress"].forEach(v=>tab(app,v));
      expect(app.foto()).toEqual(antes);expect(localStorage.getItem("rp_reset")).toBe(null);
      const st=app.w.stalled();expect(st.length).toBeGreaterThan(0);const sin=x=>app.ev("sinDolor")(x.id);
      /* la serie de mas, solo donde no hay una molestia anotada: los datos traen de los dos */
      expect([st.some(sin),st.every(sin)]).toEqual([true,false]);
      st.forEach(x=>{const n=nombres(app,x.id);expect(dicho(app,x.id)).toBe("");expect(n.length).toBeGreaterThan(0);expect([x.id,n.indexOf("Una serie más")>=0]).toEqual([x.id,sin(x)]);});});
  });

  /* ---- HU-113: «Estancado» y «Tu fuerza baja» saltaban por obedecer a la app ----
     Llenar el rango y subir de peso baja un poco el 1RM estimado, y quedarse dos semanas en las mismas
     repeticiones mientras se llenan las demas series es lo normal. gente() entrena como pide todayTarget,
     con la fuerza que se le diga y dias mejores y peores (semilla fija: siempre salen las mismas) */
  const azar=s=>{let a=s*7919;const u=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
    return ()=>Math.sqrt(-2*Math.log(1-u()))*Math.cos(6.2831853*u());};
  const tresHoy=(n,w,r)=>({date:F.fecha(n),k:K,t:F.momento(n,18,0).getTime(),sets:[1,2,3].map(()=>({w:w,reps:r}))});
  const EJS=[[K,PB,24,0],["gym_pierna","prensa_inclinada",120,0],["gym_tiron","jalon_pecho",50,0],[K,"elevaciones_laterales",8,0],["gym_pierna","extension_cuadriceps",35,5]];
  /* o: {k,id,w,cada:dias entre sesiones,n:sesiones,g:(semana)=>mejora,ruido,sem}. mira(L,i,t) tras cada
     una, con L fechado para que la ultima sea de ayer. Devuelve las sesiones */
  function gente(app,o,mira){const w=app.w,rng=w.repRange(o.id),nor=azar(o.sem||1),S=[];let E=o.w*(1+(rng[0]+2)/30);
    const L=ult=>({[o.id]:S.map((s,j)=>{const n=ult+(S.length-1-j)*o.cada;return {date:F.fecha(n),k:o.k,t:F.momento(n,18,0).getTime(),sets:s};})});
    for(let i=0;i<o.n;i++){const t=S.length?w.todayTarget(o.k,o.id,L(o.cada)):{w:o.w,reps:rng[0]},hoy=E*(1+(o.ruido==null?.02:o.ruido)*nor()),ns=w.dose(o.k,o.id).sets;
      /* cada serie cansa, y deja una en reserva */
      S.push(Array.from({length:ns},(_,j)=>{const c=Math.max(1,Math.floor((hoy/t.w-1)*30-.7*j)),r=Math.min(t.reps,Math.max(1,c-1));return {w:t.w,reps:r,rir:Math.min(3,c-r)};}));
      if(mira)mira(L(1),i,t);
      E*=1+o.g(i*o.cada/7)*o.cada/7;}
    return S;}

  escenario("Estancado · seguir a la app no es estancarse (HU-113)",F.vacio,()=>{
    const gym=x=>Object.assign({rp_prefs:{goal:"masa",material:"gimnasio"}},x),salto={rp_inc:{extension_cuadriceps:5}},
      pctDe=(app,g,desde,semillas)=>{const r={};[7,3.5].forEach(cada=>{let n=0,m=0;EJS.forEach(([k,id,w])=>semillas.forEach(sem=>gente(app,{k:k,id:id,w:w,cada:cada,n:Math.round(238/cada),g:g,sem:sem},(L,i)=>{
          if(i*cada/7<desde)return;n++;if(app.w.stalled(L).length)m++;})));r[cada]=100*m/n;});return r;};

    test("subir de peso al llenar el rango y volver al mínimo es progresar: ni estancado, ni «tu fuerza baja», y cuenta en «Progresaste»",app=>{
      /* lo del informe: 24 kg hasta 12 repeticiones, y 26,5 desde 6 */
      const PASOS=[[24,8],[24,9],[24,10],[24,12],[26.5,6],[26.5,7],[26.5,7],[26.5,7],[26.5,8],[26.5,9]];
      for(let n=2;n<=PASOS.length;n++)for(const cada of [7,3]){
        const l=PASOS.slice(0,n).map(([w,r],j)=>({date:F.fecha(1+(n-1-j)*cada),k:K,t:F.momento(1+(n-1-j)*cada,18,0).getTime(),sets:Array.from({length:4},()=>({w:w,reps:r}))})),
          D={[PB]:l,press_hombro_db:l.map(r=>Object.assign({},r,{sets:r.sets.map(s=>({w:s.w-8,reps:s.reps+2}))}))};
        app.sembrar(gym({rp_logs:D}));app.reiniciarMemoria();
        expect([n,cada,app.w.stalled().map(x=>x.id)]).toEqual([n,cada,[]]);
        const ov=app.w.overloadIndex(9);expect([n,cada,ov.prog,ov.total]).toEqual([n,cada,String(PASOS[n-1])===String(PASOS[n-2])?0:2,2]);
        expect(txt(app.progreso("resumen").querySelector(".hverd"))).not.toMatch(/baja|menos/i);
        const d=app.$("#pgFuerza .delta");expect(d?txt(d):"↑").toMatch(/^↑/);}
      /* y la fila dice que subio de peso, no que bajo su 1RM */
      app.sembrar(gym({rp_logs:{[PB]:[tresHoy(8,24,12),tresHoy(1,26.5,6)],press_hombro_db:[tresHoy(8,16,12),tresHoy(1,16,12)]}}));app.reiniciarMemoria();
      expect(Array.from(app.progreso("ejercicios").querySelectorAll("#pgSobreMas .prrow")).map(f=>[f.dataset.ex,txt(f.querySelector(".ejd b"))])).toEqual([["press_hombro_db","Igual"],[PB,"↑ +2,5 kg"]]);
      app.reiniciarMemoria();});

    test("una repetición más en cualquier serie es progresar; subir de peso por debajo del mínimo, no",app=>{
      const s=(n,...r)=>({date:F.fecha(n),k:K,t:F.momento(n,18,0).getTime(),sets:r.map(x=>({w:x[0],reps:x[1]}))}),
        ov=(a,b)=>{app.sembrar(gym({rp_logs:{[PB]:[a,b]}}));app.reiniciarMemoria();const o=app.w.overloadIndex(9);return [o.prog,o.total];};
      const a=[[24,10],[24,9],[24,9],[24,8]],mas=i=>a.map((x,j)=>j===i?[x[0],x[1]+1]:x);
      [0,1,2,3].forEach(i=>expect([i,ov(s(8,...a),s(1,...mas(i)))]).toEqual([i,[1,1]]));
      expect(ov(s(8,...a),s(1,...a))).toEqual([0,1]);
      /* con cinco series de 12, y con 20 repeticiones, tambien */
      const cinco=r=>[[40,r],[40,12],[40,12],[40,12],[40,12]];expect(ov(s(8,...cinco(12)),s(1,...cinco(13)))).toEqual([1,1]);
      /* una serie menos (version corta) no es mejor por no llegar cansado, ni una mas es peor */
      expect(ov(s(8,...a),s(1,...a.slice(0,2)))).toEqual([0,1]);expect(ov(s(8,...a),s(1,...mas(0),[24,6]))).toEqual([1,1]);
      expect(ov(s(8,...a),s(1,[30,4],[30,4],[30,4],[30,4]))).toEqual([0,1]);
      app.reiniciarMemoria();});

    /* sin ninguna serie que llegue al minimo no hay cifra con que comparar: decia «+40 kg» con el mismo peso */
    test("si una de las dos sesiones no llegó al mínimo, la fila lo dice y no inventa una cifra",app=>{
      const fila=(id,k,a,b)=>{const s=(n,l)=>({date:F.fecha(n),k:k,t:F.momento(n,18,0).getTime(),sets:l}),otro=[s(8,[{w:50,reps:9}]),s(1,[{w:50,reps:10}])];
        app.sembrar(gym({rp_logs:{[id]:[s(8,a),s(1,b)],jalon_pecho:otro}}));app.reiniciarMemoria();
        return txt([...app.progreso("ejercicios").querySelectorAll("#pgSobreMas .prrow")].find(f=>f.dataset.ex===id).querySelector(".ejd b"));},
        l=(w,...r)=>r.map(x=>({w:w,reps:x})),min=id=>app.w.repRange(id)[0],m=min(PB);
      expect(fila(PB,K,l(40,m-1,m-2,m-2),l(40,m+2,m+1,m))).toBe("↑ Llegaste al mínimo");
      expect(fila(PB,K,l(40,m-1,m-2,m-2),l(35,m+2,m+1,m))).toBe("↑ Llegaste al mínimo");
      expect(fila(PB,K,l(40,m+2,m+1,m),l(45,m-1,m-2,m-2))).toBe("↓ Sin llegar al mínimo");
      expect(fila("flexiones_pared",K,l(0,3,3),l(0,min("flexiones_pared")+1,3))).toBe("↑ Llegaste al mínimo");
      /* y con las dos dentro, la cifra de siempre */
      expect(fila(PB,K,l(40,m+2),l(42.5,m))).toBe("↑ +2,5 kg");app.reiniciarMemoria();});

    test("quien mejora de verdad casi nunca sale estancado",app=>{
      app.sembrar(gym(salto));app.reiniciarMemoria();
      const S=[1,2,3,4],uno=pctDe(app,()=>.01,6,S),medio=pctDe(app,()=>.005,6,S),cuarto=pctDe(app,()=>.0025,6,S);
      /* antes: del 24 al 84 % */
      [7,3.5].forEach(c=>{expect(["1 %",c,uno[c]<4]).toEqual(["1 %",c,true]);expect(["0,5 %",c,medio[c]<15]).toEqual(["0,5 %",c,true]);expect(["0,25 %",c,cuarto[c]<35]).toEqual(["0,25 %",c,true]);});
      app.reiniciarMemoria();});

    /* HU-116: al limite la app pide repetir, o una menos, y la mejor serie se queda quieta o baja un punto. Lo que
       avanza es lo que sobra: 30 × 9 al fallo y luego 30 × 8 dejando dos es ir a mas. l: [dias, reps, reserva] */
    test("repetir porque lo pide la app, cada vez con más de sobra, ni es estancarse ni es perder fuerza",app=>{
      const s=(k,w)=>([n,r,q])=>({date:F.fecha(n),k:k,t:F.momento(n,18,0).getTime(),sets:Array.from({length:3},()=>Object.assign({w:w,reps:r},q==null?{}:{rir:q}))}),
        pon=(l,goal)=>{const D={};[[K,PB,30],["gym_tiron","jalon_pecho",50],["gym_pierna","prensa_inclinada",120]].forEach(([k,id,w])=>{D[id]=l.map(s(k,w));});
          app.sembrar(gym({rp_logs:D,rp_prefs:{goal:goal||"masa",material:"gimnasio"}}));app.reiniciarMemoria();return app.w.stalled().length;},
        M=[[29,9,0],[22,8,1],[15,8,1],[8,8,2],[1,8,2]],sin=M.map(x=>x.slice(0,2)),igual=M.map(([d,r])=>[d,r,r===9?0:1]);
      expect(pon(M)).toBe(0);
      /* sin anotarla no se sabe; con la misma de sobra, no va a mas; y si alguna sesion no la trae, no se comparan */
      expect(pon(sin)).toBe(3);expect(pon(igual)).toBe(3);expect(pon(M.map((x,i)=>i===2?x.slice(0,2):x))).toBe(3);
      /* quien solo la dice en la ultima serie: cuenta esa */
      const ult=M.map(s(K,30));ult.forEach(r=>{delete r.sets[0].rir;delete r.sets[1].rir;});app.sembrar(gym({rp_logs:{[PB]:ult}}));app.reiniciarMemoria();expect(app.w.stalled().length).toBe(0);
      /* la fuerza, contra hace un mes */
      const B=q=>[[42,9,0],[35,9,0],[29,9,0],[14,8,q],[7,8,q],[1,8,q]],baja=(l,g)=>{pon(l,g);return app.w.bajaEnVarios(app.w.puntosFuerza());};
      expect([baja(B(1)),baja(B(2)),baja(B(0)),baja(B(1).map(x=>x.slice(0,2)))]).toEqual([false,false,true,true]);
      expect(txt((pon(B(1)),app.progreso("resumen")).querySelector(".hverd"))).not.toMatch(/En varios/);
      /* tambien si solo la dice en la ultima serie; y si un dia no la dijo, no se compara */
      const sola=(l,q)=>{pon(l);const D=app.leer("rp_logs");Object.keys(D).forEach(id=>D[id].forEach((r,i)=>r.sets.forEach((x,j)=>{if(j<2||i===q)delete x.rir;})));app.sembrar(gym({rp_logs:D}));app.reiniciarMemoria();return app.w.bajaEnVarios(app.w.puntosFuerza());};
      expect([sola(B(1)),sola(B(0)),sola(B(1),4)]).toEqual([false,true,true]);
      /* en salud, como estaba */
      const S=B(1).map(([d,...x],i)=>[[42,35,28,15,8,1][i],...x]);expect([baja(S),baja(S,"salud")]).toEqual([false,true]);
      app.reiniciarMemoria();});

    test("«Progresaste en 1 de 4» no regaña a quien repitió porque la app se lo pidió, y cada fila lo dice (HU-116)",app=>{
      const s=(n,k,w,r,q)=>({date:F.fecha(n),k:k,t:F.momento(n,18,0).getTime(),sets:Array.from({length:3},()=>Object.assign({w:w,reps:r},q==null?{}:{rir:q}))}),
        ver=(q,hizo)=>{app.sembrar(gym({rp_logs:{[PB]:[s(8,K,30,8,q),s(1,K,30,hizo,1)],jalon_pecho:[s(8,"gym_tiron",50,9,q&&1),s(1,"gym_tiron",50,9,1)],remo_maquina:[s(8,"gym_tiron",50,9,2),s(1,"gym_tiron",50,9,1)],curl_barra:[s(8,"gym_tiron",25,9),s(1,"gym_tiron",25,10)]}}));app.reiniciarMemoria();
          const p=app.progreso("ejercicios"),c=p.querySelector("#pgSobrecarga");return [app.w.overloadIndex(9),txt(c.querySelector(".ct")),txt(c.querySelector(".cs")),Object.fromEntries(Array.from(c.querySelectorAll(".prrow")).map(f=>[f.dataset.ex,txt(f)])),c.querySelector(".delta").className];};
      /* al limite con 8 pedia 7, y las hizo; en el jalon, con 9, pedia 8 y volvio a hacer 9 */
      let [o,ct,cs,f,d]=ver(0,7);expect([o.prog,o.total]).toEqual([1,4]);expect(ct).toBe("Progresaste en 1 de 4");
      expect(o.detalle.filter(x=>x.repite).map(x=>x.id).sort()).toEqual(["jalon_pecho",PB]);
      [o,ct,cs,f,d]=ver(1,8);expect(o.detalle.filter(x=>x.repite).map(x=>x.id).sort()).toEqual(["jalon_pecho",PB]);
      expect(cs).toBe("En 2 tocaba repetir, porque ibas al límite: también cuenta.");expect(d).not.toMatch(/down/);
      expect(f[PB]).toContain("ibas al límite: tocaba repetir");expect(f.remo_maquina).not.toContain("tocaba");expect(f.curl_barra).not.toContain("tocaba");
      /* quien hizo menos de lo que se le pidio no repitio; y sin anotar la reserva, lo de siempre */
      expect(ver(1,6)[0].detalle.filter(x=>x.repite).map(x=>x.id)).toEqual(["jalon_pecho"]);
      [o,ct,cs]=ver(null,8);expect(o.detalle.filter(x=>x.repite)).toEqual([]);expect(cs).toMatch(/^Por debajo de lo esperable\./);
      app.reiniciarMemoria();});

    test("a quien deja de mejorar, o va a peor, lo caza",app=>{
      app.sembrar(gym(salto));app.reiniciarMemoria();
      /* mejora 16 semanas y luego se frena o baja: semanas hasta la primera vez que sale */
      const caza=(g,cada)=>{const c=[];EJS.forEach(([k,id,w])=>[1,2,3,4].forEach(sem=>{let s=99;
          gente(app,{k:k,id:id,w:w,cada:cada,n:Math.round(238/cada),g:x=>x<16?.0075:g,sem:sem},(L,i)=>{const n=i*cada/7-16;if(n>=2&&s===99&&app.w.stalled(L).length)s=n;});c.push(s);}));
        return c.sort((a,b)=>a-b);};
      [[0,7,9,15],[0,3.5,8,12],[-.005,7,7,11],[-.005,3.5,5,8]].forEach(([g,cada,mitad,casi])=>{const c=caza(g,cada);
        expect([g,cada,"la mitad",c[c.length>>1]<=mitad?"a tiempo":c[c.length>>1]]).toEqual([g,cada,"la mitad","a tiempo"]);
        expect([g,cada,"8 de 10",c[Math.floor(c.length*.8)]<=casi?"a tiempo":c]).toEqual([g,cada,"8 de 10","a tiempo"]);});
      app.reiniciarMemoria();});

    test("tras bajar el 10 % que ofrece la app se mira desde ahí: quien vuelve a subir no «sigue estancado», y quien no, sí",app=>{
      const antes=[55,50,45,40,35].map((n,i)=>[n,50,i?9:12]),
        ve=l=>{app.sembrar(gym({rp_reset:{[PB]:{accion:"bajar",w:45,date:F.fecha(30),t:1}},rp_logs:{[PB]:antes.concat(l).map(x=>tresHoy(...x))}}));app.reiniciarMemoria();return app.w.stalled().length;};
      expect(ve([[25,45,8],[18,45,9],[11,45,10],[4,45,11]])).toBe(0);expect(ve([[25,45,10],[18,45,9],[11,45,9],[4,45,9]])).toBe(1);
      app.reiniciarMemoria();});

    /* ---- una sola lectura ----
       Muchas historias a la vez: en cada una, lo que dicen el radar, la sobrecarga, los ejercicios hechos, los records,
       el indice, la revision del asistente y el entrenador. Lo estancado no sale tambien como que progresa sin decirlo */
    [["masa",0],["masa",1],["salud",0]].forEach(([goal,lote])=>test("ningún ejercicio sale a la vez progresando y estancado: "+goal+(lote?", dos veces por semana":""),async app=>{
      const w=app.w,l=goal==="masa"?EJS:[[K,PB,8],["gym_pierna","sentadilla_goblet",8],["gym_tiron","remo_mancuerna",7],[K,"elevaciones_laterales",3],[K,"press_hombro_db",6]].filter(x=>app.ev("EX")[x[1]]),
        FORMAS=[()=>.01,()=>.005,()=>.0025,()=>0,()=>-.005,x=>x<14?.01:0,x=>x<14?.01:-.01];let est=0,sube=0,varios=0,vistos=0;
      const pon=x=>{app.sembrar(gym(Object.assign({},salto,{rp_prefs:{goal:goal,material:"gimnasio"}},x)));app.reiniciarMemoria();};pon();await w.entCarga();
      const cada=lote?3.5:7,n=Math.round(196/cada);
      FORMAS.forEach((g,forma)=>[1,2].forEach(sem=>{
        const cortes=[8,13,17,20,24,27].map(x=>Math.round(x*7/cada)),D=cortes.map(()=>({}));
        l.forEach(([k,id,peso],e)=>gente(app,{k:k,id:id,w:peso,cada:cada,n:n,g:forma===3&&e%2?()=>.006:g,sem:sem*10+e},(L,i)=>{const c=cortes.indexOf(i);if(c>=0)D[c][id]=L[id];}));
        D.forEach((logs,c)=>{pon({rp_logs:logs});
          const donde=[goal,cada,forma,sem,cortes[c]],st=w.stalled().map(x=>x.id),ov=w.overloadIndex(9),R=w.iaRevDatos();vistos++;
          const dos=(q,l)=>expect([donde,q,l.filter(id=>st.indexOf(id)>=0)]).toEqual([donde,q,[]]);
          dos("«Progresaste»",ov.detalle.filter(d=>d.ok).map(d=>d.id));
          dos("la revisión dice que sube",R.filas.filter(f=>f.marca==="sube").map(f=>f.id));
          expect([donde,R.filas.filter(f=>f.est).map(f=>f.id).filter(id=>st.indexOf(id)<0)]).toEqual([donde,[]]);
          /* un record en cualquiera de las tres ultimas sesiones y estancado, no */
          dos("récord",w.prReales(30,logs).filter(p=>logs[p.id].slice(-3).some(r=>r.date===p.date)).map(p=>p.id));
          /* en pantalla: la fila de uno estancado lo dice, y la de los demas no */
          const E=app.progreso("ejercicios"),filas=q=>Array.from(E.querySelectorAll(q+" .prrow")).map(f=>[f.dataset.ex,/estancado/.test(txt(f))]);
          filas("#pgSobreMas").concat(filas("#ejHechos")).forEach(([id,dice])=>expect([donde,id,dice]).toEqual([donde,id,st.indexOf(id)>=0]));
          expect([donde,filas("#ejHechos").length]).toEqual([donde,l.length]);
          /* el veredicto de que baja, solo si varios estan peor que hace un mes, y nunca con la «semana muy buena» de Sobrecarga */
          const V=txt(app.progreso("resumen").querySelector(".hverd"));if(/^En varios/.test(V)){varios++;expect([donde,V,ov.pct<=70]).toEqual([donde,V,true]);}
          /* y el entrenador recibe los mismos */
          const T=(w.entVerProgreso().match(/Estancados: ([^\n]*)/)||[])[1];expect([donde,l.map(x=>x[1]).filter(id=>T.indexOf(id+" (")>=0).sort()]).toEqual([donde,st.slice().sort()]);
          est+=st.length;sube+=ov.prog;});}));
      /* la prueba prueba algo: hubo de los dos, y el veredicto salio */
      expect([est>20,sube>50,goal!=="masa"||varios>2,vistos]).toEqual([true,true,true,84]);
      app.reiniciarMemoria();}));

    /* ---- menos ruido ---- */
    const IDS=[[K,PB],["gym_tiron","jalon_pecho"],["gym_pierna","prensa_inclinada"],["gym_tiron","curl_barra"],[K,"press_hombro_db"]],
      /* en menos de dos semanas enteras aun no se sabe si completa el plan; largo: seis semanas a una vez por semana */
      frenan=(n,largo)=>{const L={};IDS.slice(0,n).forEach(([k,id])=>{L[id]=(largo?[38,31,24,17,10,3]:[12,10,8,6,4]).map((d,i)=>({date:F.fecha(d),k:k,t:F.momento(d,18,0).getTime(),sets:Array.from({length:3},()=>({w:20,reps:i?9:12}))}));});return L;},
      ahora=(app,D)=>{app.sembrar(gym(Object.assign({rp_plan:["gym_empuje",null,"gym_tiron",null,"gym_pierna",null,null]},D)));app.reiniciarMemoria();app.ev("progAb").estMas=false;const v=app.$("#estMas");if(v)v.open=false;app.progreso("resumen");return app.$("#pgAhora");},
      rotulos=c=>Array.from(c.querySelectorAll(".grouptitle")).map(txt).filter(x=>x==="Estancado").length,
      fuera=c=>Array.from(c.querySelectorAll("button")).filter(b=>!b.closest("details")).map(txt);

    test("con cuatro o más estancados, una sola cosa que hacer y la lista plegada; con tres, como siempre",async app=>{await app.w.entCarga();
      const c=ahora(app,{rp_logs:frenan(5)});expect(app.w.stalled().length).toBe(5);
      expect(rotulos(c)).toBe(1);expect(txt(c.querySelector(".accn"))).toBe("5 ejercicios a la vez");
      const d=app.$("#estMas");expect([d.open,txt(d.querySelector("summary")),d.querySelectorAll(".prrow").length]).toEqual([false,"Ver los 5",5]);
      /* la descarga, una vez, con su boton; y ninguna salida suelta fuera de la lista */
      expect(txt(c.querySelector(".cs"))).toMatch(/^No suele ser cosa del ejercicio\. Lo más útil, una semana de descarga\. Siete días/);
      expect(Array.from(c.querySelectorAll("button")).filter(b=>/descarga/.test(txt(b))).length).toBe(1);
      expect(fuera(c)).toContain("Semana de descarga");expect(c.querySelectorAll(".salidas").length).toBe(5);expect(fuera(c)).not.toContain("Bajar 10 %");
      /* el entrenador recibe la misma frase */
      expect(app.w.entVerProgreso()).toContain("Son 5 a la vez, y la app dice: Lo más útil, una semana de descarga.");
      expect(rotulos(ahora(app,{rp_logs:frenan(4)}))).toBe(1);expect(!!app.$("#estMas")).toBe(true);
      ahora(app,{rp_logs:frenan(3)});expect(!!app.$("#estMas")).toBe(false);expect(app.w.entVerProgreso()).not.toContain("a la vez");
      /* el que ya prueba una salida no suma */
      ahora(app,{rp_logs:frenan(4),rp_reset:{[PB]:{accion:"serie",date:F.fecha(5)}}});expect(!!app.$("#estMas")).toBe(false);
      app.reiniciarMemoria();});

    test("si no completa su plan, eso es lo primero; con la descarga recién hecha, dormir y comer; en salud, descansar",app=>{
      const dice=D=>txt(ahora(app,D).querySelector(".cs")).replace("No suele ser cosa del ejercicio. ","");
      expect(dice({rp_logs:frenan(5,true)})).toMatch(/^En las últimas semanas hiciste el \d+ % de las series de tu plan: complétalo antes de cambiar ejercicios\.$/);
      expect(fuera(app.$("#pgAhora"))).not.toContain("Semana de descarga");
      const hace={from:F.fecha(27),to:F.fecha(21),hist:[]};
      expect(dice({rp_logs:frenan(5),rp_deload:hace})).toBe("Cuida el sueño y la comida, y prueba una salida en uno o dos, no en todos.");
      expect(dice({rp_logs:frenan(5),rp_deload:{from:F.fecha(1),to:F.fecha(-5),hist:[]}})).toMatch(/^En semana de descarga hasta el /);
      expect(dice({rp_logs:frenan(5),rp_prefs:{goal:"salud",material:"gimnasio"}})).toBe("Descansa y come bien unos días, y sigue sin forzar.");
      app.reiniciarMemoria();});

    test("elegir una salida dentro de la lista la deja abierta y en su sitio, con el foco en su fila",app=>{
      tab(app,"progress");ahora(app,{rp_logs:frenan(4)});const d=app.$("#estMas");d.open=true;const f=app.$$("#estMas .prrow")[1],id=f.dataset.ex,orden=app.$$("#estMas .prrow").map(x=>x.dataset.ex);
      oye(app);Array.from(f.closest(".acc").querySelectorAll("button")).find(b=>txt(b)==="Una serie más").click();
      expect(app.$("#estMas").open).toBe(true);expect(app.$$("#estMas .prrow").map(x=>x.dataset.ex)).toEqual(orden);expect(app.doc.activeElement.dataset.ex).toBe(id);
      app.$$("#estMas button,#estMas summary").forEach(b=>expect([txt(b),b.getBoundingClientRect().height>43.9]).toEqual([txt(b),true]));
      app.reiniciarMemoria();});
  });
})();
