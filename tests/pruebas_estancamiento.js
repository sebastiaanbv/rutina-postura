/* Sprint 13 · Salir de un estancamiento.
   HU-44: la semana de descarga. Una prueba por cada lector de rp_logs: los que
   miden marcas no ven esos dias y los que cuentan trabajo, si.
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
    /* el indice no mira series de mas de 12 reps */
    lector("el índice de fuerza (strengthIdx) y su curva",app=>[app.w.strengthIdx(),app.w.strengthSpark()],antes4,reg(9,[45,12]));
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
      tab(app,"progress");const antes=app.foto();toca(app,"Semana de descarga");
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
      await dia(app,2,()=>{pon(app,D());tab(app,"settings");toca(app,"Empezar semana de descarga");
        expect(app.leer("rp_deload")).toEqual({from:f(2),to:f(-4),hist:[]});});
      await dia(app,0,()=>{tab(app,"home");tab(app,"settings");expect(txt(app.$("#setDescarga"))).toContain("hasta el 18/10");
        const antes=app.foto();toca(app,"Terminar la descarga");
        expect(app.leer("rp_deload")).toEqual({from:f(2),to:f(0),hist:[]});
        expect(txt(app.$("#setDescarga"))).toContain("termina hoy: mañana");expect(app.$$("#setDescarga button").length).toBe(0);
        deshacer(app);expect(app.foto()).toEqual(antes);
        toca(app,"Terminar la descarga");expect(app.w.dose(K,PB).sets).toBe(2);});
      await dia(app,-1,()=>{app.reiniciarMemoria();expect(app.w.dose(K,PB).sets).toBe(4);expect(app.w.todayTarget(K,PB).w).toBe(50);
        tab(app,"home");expect(txt(app.$("#todayCard"))).not.toContain("descarga");
        /* otra: la anterior pasa a hist */
        tab(app,"settings");toca(app,"Empezar semana de descarga");
        expect(app.leer("rp_deload")).toEqual({from:f(-1),to:f(-7),hist:[{from:f(2),to:f(0)}]});});});

    test("si hoy ya entrenaste fuerza, empieza mañana: lo de hoy sigue siendo una marca",app=>dia(app,0,()=>{
      const s={v:1,key:K,date:f(0),startedAt:Date.parse(f(0)+"T09:00:00Z"),lastAt:Date.parse(f(0)+"T09:10:00Z"),stepi:0,src:"guided",log:{[PB]:[{w:52.5,reps:9}]}};
      [{rp_session:s},{rp_logs:{[PB]:est.concat(tres(0,52.5,9))}}].forEach(x=>{
        pon(app,D(x));tab(app,"home");tab(app,"settings");const antes=app.foto();toca(app,"Empezar semana de descarga");
        expect(app.leer("rp_deload")).toEqual({from:f(-1),to:f(-7),hist:[]});
        expect(app.w.dose(K,PB).sets).toBe(4);expect(txt(app.$("#setDescarga"))).toContain("empieza mañana");
        oye(app);toca(app,"Quitar la descarga");expect(app.foto()).toEqual(antes);
        deshacer(app);expect(app.leer("rp_deload").from).toBe(f(-1));});
      /* con algo de postura hoy, empieza hoy */
      pon(app,D({rp_logs:{[PB]:est,chin_tuck:[Object.assign(tres(0,0,10),{k:"postura_movilidad"})]}}));tab(app,"home");tab(app,"settings");
      toca(app,"Empezar semana de descarga");expect(app.leer("rp_deload").from).toBe(f(0));}));

    test("con el objetivo de salud no hay botón; una ya en marcha se puede terminar",app=>dia(app,0,()=>{
      pon(app,salud({[PB]:[tres(40,50,12),tres(33,50,9),tres(26,50,8),tres(16,50,8),tres(5,50,8)]},{rp_plan:plan}));
      tab(app,"settings");expect(app.$("#setDescarga")).toBe(null);
      tab(app,"progress");expect(app.$("#progBody").textContent).toContain("Estancado");expect(app.$$("#progress .bdesc").length).toBe(0);
      app.w.empiezaDescarga();expect(app.leer("rp_deload")).toBe(null);
      pon(app,salud({[PB]:est},{rp_deload:{from:f(1),to:f(-5),hist:[]}}));tab(app,"settings");
      toca(app,"Terminar la descarga");expect(app.leer("rp_deload").to).toBe(f(0));}));

    test("con el teléfono lleno se dice y no cambia nada",app=>dia(app,0,()=>{
      pon(app,D());tab(app,"settings");const antes=app.foto(),S=app.w.Storage.prototype,o=S.setItem;
      S.setItem=()=>{throw new app.w.DOMException("sin espacio","QuotaExceededError");};
      try{toca(app,"Empezar semana de descarga");}finally{S.setItem=o;}
      expect(txt(app.$("#toast"))).toContain("No cupo");expect(app.foto()).toEqual(antes);}));

    test("en el guiado: la mitad de series, y − y + valen solo por hoy",app=>dia(app,0,()=>{
      pon(app,D({rp_deload:enMarcha}));const dosis=app.leer("rp_doses");app.w.openRoutine(K);app.w.startRoutine(PB);
      const fila=()=>app.$("#guided .stepper.sunk").closest(".logrow"),pie=()=>txt(fila().nextElementSibling),n=()=>txt(fila().querySelector("b"));
      expect(n()).toBe("2");expect(pie()).toBe("Semana de descarga: la mitad de series. Siempre: 4 series");
      app.w.gAdjSets(1);expect(n()).toBe("3");expect(pie()).toBe("Solo por hoy. Siempre: 4 series");
      app.w.gAdjSets(-1);app.w.gAdjSets(-1);expect(n()).toBe("1");
      expect(app.leer("rp_doses")).toEqual(dosis);expect(app.leer("rp_session").dosis).toEqual({[PB]:1});
      app.reiniciarMemoria();}));

    test("a 320 px con la letra al 200 % el botón cabe y no hay desplazamiento a lo ancho",app=>dia(app,0,async()=>{
      pon(app,D());const fr=app.frame,w=fr.style.width;
      try{fr.style.width="320px";app.doc.documentElement.style.fontSize="200%";
        for(const v of ["progress","settings"]){tab(app,v);await app.espera(50);const r=app.$(".view.active .bdesc").getBoundingClientRect();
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
  escenario("Descarga · la copia y los datos de antes (HU-44)",F.dueno,()=>{
    test("la copia la lleva con su historia; con otra forma, no se importa",async app=>{
      const d={from:F.fecha(1),to:F.fecha(-5),hist:[{from:F.fecha(90),to:F.fecha(84)}]};
      await app.arrancar(Object.assign(F.dueno(),{rp_deload:d}));
      await idaYVuelta(app);expect(app.leer("rp_deload")).toEqual(d);await rechaza(app,"rp_deload","[]");});
    test("un registro raro no rompe ninguna pantalla ni cuenta como descarga",async app=>{
      for(const d of [{from:"x",to:null},{hist:"no"},{hist:[null,3,{from:"<b>x</b>",to:"9999"}]},{from:F.fecha(-2),to:"<b>x</b>",hist:{}}]){
        await app.arrancar(Object.assign(F.dueno(),{rp_deload:d}));
        ["history","progress","settings","home"].forEach(v=>{tab(app,v);expect(app.activa()).toBe(v);
          expect(app.$$("#"+v+" b").some(x=>x.textContent==="x")).toBe(false);});
        expect(app.w.descargaViva()).toBe(null);expect(app.w.dose(K,PB)).toEqual(app.w.dose(K,PB,true));}});
    test("con datos de v35, sin rp_deload: mirar no la crea y los lectores usan los mismos registros",async app=>{
      await app.arrancar(F.dueno());["history","progress","settings","home"].forEach(v=>tab(app,v));
      expect(localStorage.getItem("rp_deload")).toBe(null);
      const L=app.w.loadLogs();expect(app.w.sinDescarga(L)===L).toBe(true);
      expect(app.w.fueraDescarga(L[PB])===L[PB]).toBe(true);});
  });
})();
