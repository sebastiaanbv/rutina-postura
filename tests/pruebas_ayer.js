/* HU-133: anotar una molestia se ve al abrir «Más»; y el día que quedó vacío dice qué tocaba,
   se anota desde ahí, y desde la tira de la semana se llega a él. */
(function(){
  const F=Fixtures,E="gym_empuje",T="gym_tiron",P="gym_pierna",MV="postura_movilidad",A="salud_fuerza_a",PB="press_banca_db";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const siembra=(app,d)=>{app.reiniciarMemoria();app.sembrar(d);app.w.mergeCustom();return d;};
  const oye=app=>app.ev("sordoT=hojaT=pintadoT=barraT=dolorT=-Infinity;pieEn=null");
  const toca=(app,el)=>{if(!el)throw new Error("no está el botón");oye(app);el.focus({preventScroll:true});el.click();};
  const aCada=async(app,tam,fn)=>{const fr=app.frame.style,w0=fr.width,h0=fr.height,R=app.doc.documentElement,z=R.style.fontSize;
    try{for(const [w,h,pc] of tam){fr.width=w+"px";fr.height=h+"px";R.style.fontSize=pc+"%";await app.espera(60);await fn(w+"x"+h+" al "+pc+" %: ",w,pc);}}
    finally{fr.width=w0;fr.height=h0;R.style.fontSize=z;await app.espera(60);}};
  const cierra=async(app,id)=>{const h=()=>app.$("#"+(id||"planov")).classList.contains("show");if(!h())return;oye(app);app.w.history.back();await app.hasta(()=>!h(),3000,"que cierre la hoja");await app.espera(30);};
  /* la que se cierra sola al elegir: solo se espera */
  const seVa=async app=>{await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"que se cierre la hoja");await app.espera(30);};
  const boton=(app,donde,t)=>app.$$(donde+" button").find(b=>txt(b)===t);

  /* ---------- 1. la molestia, a la vista ---------- */
  escenario("Ayer y hoy (HU-133) · la molestia, a la vista en «Más»",F.dueno,()=>{
    const TAM=[[390,844,100],[360,740,130],[320,568,100]],
      sinSesion=de=>{const d=de();delete d.rp_session;d.rp_checks={};return d;},
      dolor=app=>app.$('#masBody [onclick*="togglePain"]'),
      abre=(app,d,k,id)=>{siembra(app,d);app.w.openRoutine(k);oye(app);app.w.startRoutine(id);oye(app);};
    test.pintado("al abrir «Más» se ve entera, sin desplazar, en un teléfono normal, con letra grande y en uno pequeño",async app=>{
      const mal=[];
      await aCada(app,TAM,async q=>{for(const [de,k] of [[F.dueno,E],[F.dueno,P],[F.madre,A]]){abre(app,sinSesion(de),k);const ids=[...new Set(app.ev("steps").map(x=>x.id))].filter(x=>/^reps/.test(app.ev("EX")[x].type));expect(ids.length).toBeGreaterThan(5);
          /* todos los de repeticiones de la rutina: tambien el de nombre mas largo y el ultimo, que no se puede dejar para despues */
          for(const id of ids){app.ev("stepi=pasoDe(steps,'"+id+"')");app.w.renderStep();app.abreMas();await app.espera(20);app.quieto();
            const c=app.$("#masov .ovcard"),b=dolor(app),r=b.getBoundingClientRect(),pie=app.$("#masov .ovpie").getBoundingClientRect(),en=y=>{const e=app.doc.elementFromPoint(r.left+r.width/2,y);return !!e&&b.contains(e);};
            expect(c.scrollTop).toBe(0);if(!(r.height>=44&&r.bottom<=pie.top+.5&&en(r.top+3)&&en(r.bottom-3)))mal.push(q+k+" "+id+": acaba en "+Math.round(r.bottom)+" y el pie empieza en "+Math.round(pie.top));
            app.w.cierraHoja("masov");}}});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
    test.pintado("va sola en su fila, separada de «Saltar ejercicio», y no cae donde estaba «Más»",async app=>{
      const mal=[];
      await aCada(app,TAM,async q=>{abre(app,sinSesion(F.dueno),E,PB);const m=app.$("#masBtn").getBoundingClientRect(),x=m.left+m.width/2,y=m.top+m.height/2;
        app.abreMas();await app.espera(20);app.quieto();const r=dolor(app).getBoundingClientRect(),s=app.$('#masBody [onclick*="guidedSkipExercise"]').getBoundingClientRect(),o=app.$('#masBody [aria-label="Una serie menos"]').getBoundingClientRect();
        if(r.top-s.bottom<8)mal.push(q+"a "+(r.top-s.bottom)+" px de «Saltar ejercicio»");if(o.top-r.bottom<8)mal.push(q+"a "+(o.top-r.bottom)+" px de las series");
        if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)mal.push(q+"cae bajo el dedo que abrió «Más»");await cierra(app,"masov");});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
    test("sigue sin oír durante 700 ms desde que se abre «Más», y al anotarla dice lo de siempre, con «Cambiar por…» debajo",async app=>{
      const d=sinSesion(F.dueno);d.rp_pain={[PB]:[F.fecha(9),F.fecha(5)]};abre(app,d,E,PB);await app.w.entCarga();await app.w.bibCarga();
      app.$("#masBtn").click();await app.espera(560);dolor(app).click();expect(dolor(app).getAttribute("aria-pressed")).toBe("false");
      oye(app);dolor(app).click();expect([dolor(app).getAttribute("aria-pressed"),app.leer("rp_pain")[PB].length]).toEqual(["true",3]);
      expect(txt(dolor(app))).toContain("Molestia anotada hoy: hoy sin subir");expect(dolor(app).nextElementSibling.classList.contains("cambiapor")).toBe(true);
      expect(app.$$("#masBody .massec>h3").map(txt)).toEqual(["Este ejercicio","El porqué y la última vez","Notas"]);expect(app.$$('#masBody [onclick*="togglePain"]')).toHaveLength(1);
      await app.cierraMas();app.reiniciarMemoria();});
  });

  /* ---------- 2. el dia que quedo vacio ---------- */
  const Z="Europe/Madrid",dia=n=>new Date(Date.UTC(2026,9,n)).toISOString().slice(0,10);
  /* jueves 15 de octubre de 2026: el lunes es el 12 */
  const en=(app,fn,n)=>app.enZona(Z,fn,dia(n||15)+"T10:00:00Z"),
    ses=(k,n)=>({key:k,name:k,iso:dia(n)+"T09:00:00.000Z",day:"",date:dia(n).split("-").reverse().join("/"),time:"11:00",sets:0,vol:0,exDone:9,exTotal:9,dur:40,ids:[]}),
    SEM=[E,MV,T,"rest",P,"rest",null],
    /* lo que se pide como undefined no se siembra */
    datos=(o,hist)=>JSON.parse(JSON.stringify(Object.assign({rp_plan:SEM,rp_planes:[[dia(-20),SEM]],rp_history:(hist||[ses(P,9),ses(T,7)]).slice().sort((a,b)=>a.iso<b.iso?1:-1),rp_prefs:{goal:"masa",material:"gimnasio"}},o))),
    ve=(app,n)=>{app.w.show("history");app.w.calPick(dia(n));return txt(app.$("#calDay"));},
    foto=()=>JSON.stringify(Object.keys(localStorage).filter(k=>/^rp_/.test(k)&&!/^rp_(ui_|weekgoal)/.test(k)).sort().map(k=>[k,localStorage.getItem(k)]));
  escenario("Ayer y hoy (HU-133) · qué tocaba el día que quedó vacío",F.vacio,()=>{
    const que=(app,n)=>app.w.tocaba(dia(n));
    test("un día vacío dice «Tocaba Empuje» y ofrece «Lo hice», sin «Sin actividad»; uno con algo hecho, no",async app=>{
      await en(app,()=>{siembra(app,datos());let t=ve(app,12);expect(t).toContain("Tocaba Empuje");expect(t).not.toContain("Sin actividad");expect(!!boton(app,"#calDay","Lo hice")).toBe(true);
        expect(ve(app,13)).toContain("Tocaba Movilidad");expect(ve(app,14)).toContain("Tocaba Tirón");
        t=ve(app,9);expect(t).not.toContain("Tocaba");expect(boton(app,"#calDay","Lo hice")).toBe(undefined);
        /* anotar otra cosa sigue donde estaba */
        ve(app,12);expect(app.$$("#calDay .calladd").map(txt)).toEqual(["Registrar rutina","Registrar actividad"]);
        /* con una actividad ya no esta vacio */
        siembra(app,datos({rp_act:[{date:dia(12),tipo:"caminar",min:30,int:"moderada",t:1}]}));expect(ve(app,12)).not.toContain("Tocaba");});
      app.reiniciarMemoria();});
    test("no lo dice hoy, ni en días por venir, en descanso, sin nada puesto, antes del primer entreno ni en vacaciones",async app=>{
      await en(app,()=>{siembra(app,datos());const H=[E,E,E,E,E,E,E];
        siembra(app,datos({rp_plan:H,rp_planes:[[dia(-20),H]]}));expect([que(app,14),que(app,15),que(app,16),que(app,8)]).toEqual([E,null,null,E]);
        expect([que(app,7),que(app,6),que(app,5)]).toEqual([null,null,null]);   /* el 7 fue el primero */
        siembra(app,datos({},[ses(P,2)]));expect([que(app,8),que(app,10),que(app,11)]).toEqual([null,null,null]);   /* descanso y nada */
        expect(ve(app,8)).toContain("Sin actividad este día.");
        /* solo esa vez: descanso, nada, o la que se paso a ese dia */
        siembra(app,datos({rp_semana:{[dia(12)]:"rest",[dia(14)]:"",[dia(13)]:P}},[ses(P,2)]));expect([que(app,12),que(app,14),que(app,13)]).toEqual([null,null,P]);
        /* la semana entera, aunque a la postura no se le dijera nada */
        siembra(app,datos({rp_semana:{[dia(5)]:"rest",[dia(7)]:"rest",[dia(9)]:"rest"},rp_weekgoal:{[dia(5)]:0}},[ses(P,2)]));expect([5,6,7,9].map(n=>que(app,n))).toEqual([null,null,null,null]);expect(ve(app,6)).toContain("Semana de descanso.");
        siembra(app,datos({},[]));expect(que(app,12)).toBe(null);});
      app.reiniciarMemoria();});
    test("si no se sabe qué plan había ese día, no lo dice: sin apuntar, con otro plan después, cambiado por fuera o hace más de cuatro semanas",async app=>{
      const X=[P,MV,E,"rest",T,"rest",null];
      await en(app,()=>{const viejo=[ses(P,-28)];
        siembra(app,datos({rp_planes:undefined}));expect([12,13,14].map(n=>que(app,n))).toEqual([null,null,null]);expect(ve(app,12)).toContain("Sin actividad este día.");
        /* el de entonces, no el de ahora; desde el miercoles 14, el nuevo */
        siembra(app,datos({rp_plan:X,rp_planes:[[dia(6),SEM],[dia(14),X]]},[ses(P,2)]));expect([5,7,12,14].map(n=>que(app,n))).toEqual([null,T,E,E]);
        siembra(app,datos({rp_plan:X,rp_planes:[[dia(6),null],[dia(14),X]]},[ses(P,2)]));expect([7,12,14].map(n=>que(app,n))).toEqual([null,null,E]);
        /* lo guardado no es lo ultimo apuntado */
        siembra(app,datos({rp_plan:X,rp_planes:[[dia(6),SEM]]},[ses(P,2)]));expect(que(app,12)).toBe(null);
        /* los cambios de un dia se guardan cuatro semanas: mas atras no se sabe si lo hubo */
        siembra(app,datos({rp_planes:[[dia(-30),SEM]]},viejo));expect([que(app,-9),que(app,-16),que(app,-23)]).toEqual([E,E,null]);
        /* la rutina ya no existe */
        const M=["mia_x",null,null,null,null,null,null];siembra(app,datos({rp_plan:M,rp_planes:[[dia(-20),M]]}));expect(que(app,12)).toBe(null);});
      app.reiniciarMemoria();});
    test("con «Siguiente de Gimnasio» dice la que iba ese día, con lo hecho hasta entonces y no con lo de después",async app=>{
      const N=["next:gym",null,"next:gym",null,"next:gym","rest","rest"],de=h=>datos({rp_plan:N,rp_planes:[[dia(-20),N]]},h);
      await en(app,()=>{siembra(app,de([ses(E,9)]));expect([que(app,12),que(app,14)]).toEqual([T,T]);expect(ve(app,12)).toContain("Tocaba Tirón");
        siembra(app,de([ses(E,9),ses(T,14)]));expect(que(app,12)).toBe(T);
        siembra(app,de([ses(E,9),ses(P,13)]));expect([que(app,12),que(app,14)]).toEqual([T,E]);
        /* a medias no cuenta: esa se repite */
        siembra(app,de([ses(P,5),Object.assign(ses(E,9),{completa:false})]));expect(que(app,12)).toBe(E);
        /* y hoy y lo que viene, como siempre */
        siembra(app,de([ses(E,9)]));expect([app.w.planDe(dia(12)),app.w.planDe(dia(16)),app.w.planDe(dia(19))]).toEqual(["next:gym",T,P]);});
      app.reiniciarMemoria();});
    test("la elegida solo para ese día manda, como mandó en Inicio; y la que quedó sin cerrar sale ella",async app=>{
      await en(app,()=>{siembra(app,datos({rp_hoy:{date:dia(14),key:P}}));expect([que(app,14),que(app,12)]).toEqual([P,E]);
        const t=Date.parse(dia(14)+"T08:00:00Z");siembra(app,datos({rp_session:{v:1,key:T,date:dia(14),startedAt:t,lastAt:t,stepi:0,src:"guided",log:{jalon_pecho:[{w:40,reps:10,t:t}]}}}));
        const s=ve(app,14);expect(s).toContain("Sin cerrar");expect(s).not.toContain("Tocaba");});
      app.reiniciarMemoria();});
  });

  escenario("Ayer y hoy (HU-133) · qué plan había cada día",F.vacio,()=>{
    const planes=app=>app.leer("rp_planes");
    test("se apunta al abrir la app si hay algo en la semana, y no si no lo hay",async app=>{
      const h=F.fecha(0),d=F.dueno();delete d.rp_session;await app.arrancar(d);expect(planes(app)).toEqual([[h,d.rp_plan]]);
      /* abrir otra vez no cambia nada */
      const a=localStorage.getItem("rp_planes");await app.arrancar(Object.assign({},d,{rp_planes:[[F.fecha(5),d.rp_plan]]}));expect(planes(app)).toEqual([[F.fecha(5),d.rp_plan]]);expect(a).toContain(h);
      /* cambiado sin pasar por la app (una copia vieja): desde cuando, no se sabe */
      await app.arrancar(Object.assign({},d,{rp_planes:[[F.fecha(5),[null,E]]]}));expect(planes(app)).toEqual([[F.fecha(5),null],[h,d.rp_plan]]);
      await app.arrancar({});expect(localStorage.getItem("rp_planes")).toBe(null);});
    test("cambiar un día guarda el de antes con su fecha; dos cambios el mismo día son uno, y volver atrás no deja rastro",async app=>{
      await en(app,async()=>{siembra(app,datos());const l0=planes(app),pon=async v=>{app.w.show("home");oye(app);app.w.openPlan(0);app.w.setPlan(v);await seVa(app);},X=v=>[v].concat(SEM.slice(1));
        await pon(T);expect(planes(app)).toEqual(l0.concat([[dia(15),X(T)]]));await pon(P);expect(planes(app)).toEqual(l0.concat([[dia(15),X(P)]]));
        /* el lunes que ya paso sigue siendo el de entonces */
        expect(app.w.tocaba(dia(12))).toBe(E);await pon(E);expect(planes(app)).toEqual(l0);
        /* la semana entera, y su Deshacer */
        app.w.pideSemana();oye(app);app.$$(".semdias button")[1].click();oye(app);app.$("#semOk").click();await seVa(app);await app.hasta(()=>app.$("#toast .tact"),3000,"el aviso");
        expect(planes(app)).toHaveLength(2);oye(app);app.$("#toast .tact").click();expect(planes(app)).toEqual(l0);expect(app.leer("rp_plan")).toEqual(SEM);});
      app.reiniciarMemoria();});
    test("no crece sin fin: solo lo que hace falta para cuatro semanas; y una copia tocada a mano no lo rompe",async app=>{
      await en(app,()=>{const v=(n,k)=>[dia(n),[k,null,null,null,null,null,null]];siembra(app,datos({rp_plan:v(0,P)[1],rp_planes:[v(-30,E),v(-25,T),v(-20,E),v(1,T),v(10,P)]}));
        app.w.ponPlan(SEM);expect(planes(app).map(x=>x[0])).toEqual([dia(-20),dia(1),dia(10),dia(15)]);
        siembra(app,datos({rp_planes:[7,["ayer",SEM],[dia(1),"x"],[dia(2),SEM],null]}));expect(app.w.tocaba(dia(12))).toBe(E);
        siembra(app,datos({rp_planes:"nada"}));expect(app.w.tocaba(dia(12))).toBe(null);app.w.renderHistory();});
      app.reiniciarMemoria();});
  });

  escenario("Ayer y hoy (HU-133) · «Lo hice»",Fixtures.largo(F.dueno),()=>{
    /* el dueño, con el entreno de hace unos dias sin anotar */
    const N=4,D=F.fecha(N),dm=D.split("-").reverse().join("/"),
      falta=(app,k,de)=>{const d=(de||F.dueno)(),pl=Array(7).fill(null);pl[app.ev("dowDe")(D)]=k;delete d.rp_session;d.rp_checks={};delete d.rp_semana;d.rp_plan=pl;d.rp_planes=[[F.fecha(20),pl]];
        d.rp_history=d.rp_history.filter(x=>x.date!==dm);d.rp_act=(d.rp_act||[]).filter(x=>x.date!==D);Object.keys(d.rp_logs).forEach(id=>{d.rp_logs[id]=d.rp_logs[id].filter(r=>r.date!==D);});return d;},
      abre=app=>{app.w.show("history");app.w.calPick(D);oye(app);},hoja=app=>app.$("#planov").classList.contains("show"),
      loHice=async app=>{toca(app,boton(app,"#calDay","Lo hice"));await app.hasta(()=>app.$("#manoGo"),5000,"la hoja");};
    test("abre directo la hoja de esa rutina con sus series; cerrarla sin guardar no deja nada, de ninguna forma",async app=>{
      siembra(app,falta(app,E));await app.w.entCarga();abre(app);expect(txt(app.$("#calDay"))).toContain("Tocaba Empuje");const a=foto();
      for(const c of [x=>x.$("#planov .ovhead .x").click(),x=>x.w.history.back()]){await loHice(app);
        expect(txt(app.$("#planTitle"))).toBe("Empuje · "+app.w.dmLabel(D));expect(app.$$("#manoL .mano").length).toBeGreaterThan(5);expect(app.$$('#manoL .mano[data-on="1"]').length).toBeGreaterThan(3);
        expect(foto()).toBe(a);oye(app);c(app);await app.hasta(()=>!hoja(app),3000,"que cierre");await app.espera(40);
        expect(foto()).toBe(a);expect(app.activa()).toBe("history");expect(!!boton(app,"#calDay","Lo hice")).toBe(true);}
      app.reiniciarMemoria();});
    test("al guardar queda lo mismo que registrándola y añadiendo sus series, cuenta en la semana, y se deshace",async app=>{
      for(const [k,de,quita] of [[E,F.dueno,0],[P,F.dueno,4],[A,F.madre,0]]){
        const lee=()=>{const h=app.leer("rp_history").map(x=>{const y=Object.assign({},x);delete y.mid;return y;}),L=app.leer("rp_logs");return JSON.stringify([h,L,app.w.gymSessionsByWeek(),app.leer("rp_streak")]);},
          guarda=async()=>{const m=app.$$('#manoL details.mano[data-on="1"]');m.slice(0,quita).forEach(e=>[...e.querySelectorAll("button")].find(b=>txt(b)==="No lo hice").click());
            toca(app,app.$("#manoGo"));await app.hasta(()=>!hoja(app),3000,"que cierre");await app.espera(40);};
        /* el camino de siempre */
        siembra(app,falta(app,k,de));await app.w.entCarga();abre(app);app.w.openCalLog();app.w.calLogPick(k);await seVa(app);await app.hasta(()=>boton(app,"#calDay","Añadir series"),3000,"Añadir series");
        toca(app,boton(app,"#calDay","Añadir series"));await app.hasta(()=>app.$("#manoGo"),5000,"la hoja");await guarda();const viejo=lee();
        siembra(app,falta(app,k,de));abre(app);const a=foto();await loHice(app);await guarda();expect([k,lee()===viejo]).toEqual([k,true]);
        const x=app.w.histIndex()[D];expect([x.length,x[0].key,app.w.quedaMedia(x[0]),txt(app.$("#calDay")).indexOf("Tocaba")]).toEqual([1,k,false,-1]);
        expect(txt(app.$("#toast"))).toContain("Series guardadas");oye(app);app.$("#toast .tact").click();await app.espera(30);expect(foto()).toBe(a);expect(!!boton(app,"#calDay","Lo hice")).toBe(true);}
      app.reiniciarMemoria();});
    /* HU-137: con lo de la ultima vez, un dia de descarga salia con las series y los kilos de siempre */
    test("si ese día era de descarga, propone lo que pedía: la mitad de series y un 10 % menos, aunque hoy ya no lo sea; y al revés",async app=>{
      const Zn="Europe/Madrid",filas=app=>Object.fromEntries(app.$$("#manoL details.mano").map(e=>[e.dataset.id,[...e.querySelectorAll(".sefrow")].map(f=>[...f.querySelectorAll("input")].map(x=>x.value))])),
        des=(a,b)=>({rp_deload:{from:F.fecha(a),to:F.fecha(b),hist:[]}});
      await app.w.entCarga();
      for(const [k,de] of [[E,F.dueno],[P,F.dueno],[A,F.madre]]){
        /* lo que la app pedia ese dia, con lo que habia hasta la vispera */
        const antes=falta(app,k,de);Object.keys(antes.rp_logs).forEach(id=>{antes.rp_logs[id]=antes.rp_logs[id].filter(r=>r.date<D);});siembra(app,Object.assign(antes,des(N+2,N-2)));const pide={};
        await app.enZona(Zn,()=>{app.w.effList(k).forEach(id=>{const t=app.w.todayTarget(k,id),n=app.w.doseHoy(k,id).sets;if(t&&!t.nuevo)pide[id]=[n,t.w,t.a==null?null:t.a,t.reps,!!t.descarga];});},D+"T11:00:00Z");
        siembra(app,Object.assign(falta(app,k,de),des(N+2,N-2)));abre(app);await loHice(app);const v=filas(app),ids=Object.keys(v).filter(id=>pide[id]);
        expect([k,ids.length>3]).toEqual([k,true]);expect(ids.some(id=>pide[id][4])).toBe(true);
        for(const id of ids){const [ser,w,a,reps]=pide[id];expect([k,id,v[id].length]).toEqual([k,id,ser]);
          v[id].forEach(f=>expect([k,id,f[f.length-1],f.length>1?f[0]:null]).toEqual([k,id,String(reps),f.length>1?a!=null?app.w.fmtC(a):app.w.fmtC(w):null]));}
        expect(txt(app.$("#manoL .hint"))).toContain("Era semana de descarga");
        /* con sus cifras: el press, en gimnasio */
        if(k===E){const l=app.w.marcasDe(app.leer("rp_logs")[PB]).filter(r=>r.date<D).pop(),x=v[PB];expect(x).toHaveLength(Math.ceil(app.w.dose(E,PB,true).sets/2));expect(app.w.numDe(x[0][0])<l.sets[0].w).toBe(true);}
        await cierra(app);
        /* sin descarga ese dia, aunque hoy si lo sea: lo de siempre */
        siembra(app,falta(app,k,de));abre(app);await loHice(app);const s0=filas(app);await cierra(app);
        siembra(app,Object.assign(falta(app,k,de),des(1,-5)));abre(app);await loHice(app);expect([k,filas(app)]).toEqual([k,s0]);expect(txt(app.$("#manoL .hint"))).not.toContain("descarga");await cierra(app);}
      /* la primera vez de todo: la mitad, y sin inventar kilos */
      const d=falta(app,E);d.rp_logs={};siembra(app,Object.assign(d,des(N+2,N-2)));abre(app);await loHice(app);const v=filas(app);
      Object.keys(v).forEach(id=>expect([id,v[id].length]).toEqual([id,Math.ceil(app.w.dose(E,id,true).sets/2)]));expect(v[PB][0][0]).toBe("");await cierra(app);
      /* y con hoy en descarga y aquel dia no, las enteras */
      const o=falta(app,E);o.rp_logs={};siembra(app,Object.assign(o,des(1,-5)));abre(app);await loHice(app);const q=filas(app);Object.keys(q).forEach(id=>expect([id,q[id].length]).toEqual([id,app.w.dose(E,id,true).sets]));
      await cierra(app);app.reiniciarMemoria();});
    test("la de postura no lleva series: queda registrada de un toque, y se deshace",async app=>{
      siembra(app,falta(app,MV));abre(app);const a=foto();toca(app,boton(app,"#calDay","Lo hice"));await app.espera(40);
      expect([hoja(app),app.activa(),app.w.histIndex()[D].map(x=>x.key)]).toEqual([false,"history",[MV]]);expect(txt(app.$("#toast"))).toContain("Registrada");
      oye(app);boton(app,"#toast","Deshacer").click();expect(foto()).toBe(a);app.reiniciarMemoria();});
    test("anotar otra sigue en «Registrar rutina», y ahí la que tocaba va la primera, una sola vez; sin saberlo, como siempre",async app=>{
      const filas=()=>app.$$("#planBody .planopt").map(e=>/calLogPick\('(\w+)'\)/.exec(e.getAttribute("onclick"))[1]);
      siembra(app,falta(app,P));abre(app);toca(app,app.$("#calRut"));const l=filas();expect(l[0]).toBe(P);expect(new Set(l).size).toBe(l.length);expect(txt(app.$("#planBody .planopt"))).toContain("La que tocaba");
      oye(app);app.$$("#planBody .planopt")[1].click();await seVa(app);await app.espera(40);expect(app.w.histIndex()[D].map(x=>x.key)).toEqual([l[1]]);
      const d=falta(app,P);delete d.rp_planes;siembra(app,d);abre(app);toca(app,app.$("#calRut"));const m=filas();expect(m[0]).not.toBe(P);expect(m.filter(k=>k!==P)).toEqual(l.slice(1));expect(m.length).toBe(l.length);expect(txt(app.$("#planBody"))).not.toContain("tocaba");await cierra(app);app.reiniciarMemoria();});
    test.pintado("cabe y se toca en un teléfono pequeño, con letra grande y en el computador",async app=>{
      const mal=[];await aCada(app,[[320,568,100],[360,740,130],[390,844,100],[1440,900,100]],async q=>{siembra(app,falta(app,P));abre(app);await app.espera(60);app.quieto();
          const b=boton(app,"#calDay","Lo hice"),r=b.getBoundingClientRect(),w=app.doc.documentElement;b.scrollIntoView({block:"center"});const s=b.getBoundingClientRect(),e=app.doc.elementFromPoint(s.left+s.width/2,s.top+s.height/2);
          if(r.height<43.5)mal.push(q+"mide "+r.height);if(!b.contains(e))mal.push(q+"no se puede tocar");if(w.scrollWidth>w.clientWidth+1)mal.push(q+"desborda");});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
  });

  escenario("Ayer y hoy (HU-133) · de la tira de la semana al día",F.vacio,()=>{
    const inicio=(app,d)=>{siembra(app,d);app.w.show("home");app.w.renderHome();oye(app);},dias=app=>app.$$("#weekCard .day"),
      dice=(app,i)=>dias(app)[i].getAttribute("aria-label"),hoja=app=>app.$("#planov").classList.contains("show");
    test("un día pasado que quedó vacío lleva a ese día en el Calendario, no cambia el plan, y el atrás vuelve a Inicio",async app=>{
      await en(app,async()=>{inicio(app,datos({},[ses(P,9),ses(T,7),ses(T,14)]));const a=foto();expect(dice(app,0)).toBe("Lunes: Empuje. Ver en el calendario");
        dias(app)[0].click();expect([app.activa(),hoja(app),app.ev("calSel")]).toEqual(["history",false,dia(12)]);expect(txt(app.$("#calDay"))).toContain("Tocaba Empuje");expect(foto()).toBe(a);
        /* y el foco va a lo que se viene a hacer, no a «Registrar rutina», que está antes */
        expect(app.doc.activeElement===boton(app,"#calDay","Lo hice")).toBe(true);
        /* el segundo toque de uno doble no cae en nada de la pantalla nueva */
        boton(app,"#calDay","Lo hice").click();expect(hoja(app)).toBe(false);
        app.w.history.back();await app.hasta(()=>app.activa()==="home",3000,"Inicio");});
      app.reiniciarMemoria();});
    test("hoy, los que vienen, el que ya tiene algo y el que no tiene nada puesto siguen abriendo su hoja",async app=>{
      await en(app,async()=>{const S=[E,null,T,E,P,"rest",null];inicio(app,datos({rp_plan:S,rp_planes:[[dia(-20),S]]},[ses(P,9),ses(T,7),ses(T,14)]));
        for(const [i,t] of [[1,"martes"],[2,"miércoles"],[3,"jueves"],[4,"viernes"],[5,"sábados"],[6,"domingos"]]){expect(dice(app,i)).toMatch(/Cambiar$/);oye(app);dias(app)[i].click();
          expect([app.activa(),hoja(app),txt(app.$("#planTitle"))]).toEqual(["home",true,"Todos los "+t]);await cierra(app);}
        /* sin semana puesta, tocar un dia es ponerla: lo dice la linea de debajo */
        const V=Array(7).fill(null);inicio(app,datos({rp_plan:V,rp_planes:undefined}));dias(app)[0].click();expect([hoja(app),txt(app.$("#planTitle"))]).toEqual([true,"Todos los lunes"]);await cierra(app);});
      app.reiniciarMemoria();});
    test("y desde ahí todavía se puede cambiar ese día de la semana, que era lo que abría",async app=>{
      await en(app,async()=>{inicio(app,datos({},[ses(P,9),ses(T,7),ses(P,2)]));dias(app)[0].click();toca(app,boton(app,"#calDay","Cambiar los lunes"));expect([app.activa(),hoja(app),txt(app.$("#planTitle"))]).toEqual(["home",true,"Todos los lunes"]);
        oye(app);app.$$("#planBody .planopt").find(e=>txt(e)==="Tirón").click();await seVa(app);expect(app.leer("rp_plan")[0]).toBe(T);expect(dice(app,0)).toContain("Lunes: Tirón");
        /* el lunes que paso sigue siendo de Empuje; el de otra semana no trae ese boton: la tira no lleva a el */
        expect(ve(app,12)).toContain("Tocaba Empuje");ve(app,5);expect(txt(app.$("#calDay"))).toContain("Tocaba Empuje");expect(boton(app,"#calDay","Cambiar los lunes")).toBe(undefined);});
      app.reiniciarMemoria();});
  });
  /* ---------- HU-137: la app abierta de un dia para otro ---------- */
  escenario("Ayer y hoy (HU-137) · Calendario y Progreso pasan de día con la app abierta",F.dueno,()=>{
    const Zn="UTC",M=(n,h)=>F.fecha(n)+"T"+h+":00Z",vuelve=app=>app.doc.dispatchEvent(new app.w.Event("visibilitychange")),
      /* anoche con esa pantalla a la vista; y dentro(fn), ya hoy */
      noche=(app,v,fn)=>app.enZona(Zn,()=>{siembra(app,F.dueno());app.w.show("home");app.w.renderHome();app.w.irA(v);if(fn)fn();},M(1,"20:00")),
      hoy=(app,fn,n)=>app.enZona(Zn,fn,M(n||0,"08:00")),
      cal=app=>[app.ev("calSel"),app.$("#histBody [aria-current=date]").getAttribute("aria-label").split(/,|, toca/)[0].toLowerCase(),txt(app.$("#calDay .cdt")).toLowerCase()],
      es=(app,n,m)=>[F.fecha(n),app.w.diaLargo(F.fecha(m==null?n:m)),app.w.diaLargo(F.fecha(n))];
    test("el Calendario, al volver a la app: el elegido era hoy y pasa al nuevo hoy, con lo suyo; el elegido a propósito se queda",async app=>{
      await noche(app,"history",()=>expect(cal(app)).toEqual(es(app,1)));
      await hoy(app,()=>{vuelve(app);expect(cal(app)).toEqual(es(app,0));});
      /* otro dia, y el propio «ayer» elegido ya hoy */
      await noche(app,"history",()=>app.w.calPick(F.fecha(5)));await hoy(app,()=>{vuelve(app);expect(cal(app)).toEqual(es(app,5,0));
        app.w.calPick(F.fecha(1));vuelve(app);app.w.renderHistory();expect(cal(app)).toEqual(es(app,1,0));});app.reiniciarMemoria();});
    test("también con la pantalla a la vista al dar las doce, y al entrar otra vez; el mes que se mira va con el día",async app=>{
      const w=app.w,orig=w.setTimeout,puestos=[];w.setTimeout=(f,ms)=>{puestos.push({f:f,ms:ms});return 0;};let m=null;
      try{await app.enZona(Zn,()=>{siembra(app,F.dueno());w.show("home");w.renderHome();w.irA("history");m=puestos.filter(t=>t.ms>=10000&&t.ms<=15000).pop();expect(!!m).toBe(true);},F.fecha(1)+"T23:59:50Z");
        await hoy(app,()=>{m.f();expect(cal(app)).toEqual(es(app,0));
          const sig=puestos[puestos.length-1].ms;expect(sig>3600e3&&sig<=25*3600e3).toBe(true);});}finally{w.setTimeout=orig;}
      await noche(app,"history");await app.enZona(Zn,()=>w.irA("home"),M(1,"20:01"));await hoy(app,()=>{w.irA("history");expect(cal(app)).toEqual(es(app,0));});
      /* del 30 de noviembre al 1 de diciembre; y mirando otro mes, no se mueve */
      for(const [mira,mes] of [[0,"Diciembre 2026"],[-1,"Octubre 2026"]]){await app.enZona(Zn,()=>{siembra(app,F.dueno());w.show("home");w.irA("history");if(mira)w.calShift(mira);},"2026-11-30T20:00:00Z");
        await app.enZona(Zn,()=>{vuelve(app);expect([app.ev("calSel"),txt(app.$("#histBody .calhead .m"))]).toEqual(["2026-12-01",mes]);},"2026-12-01T08:00:00Z");}
      app.reiniciarMemoria();});
    test("desde el riel de Inicio, un día de ayer abre ese día aunque el Calendario se dejara en él ayer",async app=>{
      await noche(app,"history");await hoy(app,()=>{app.w.irA("home");app.w.verDia(F.fecha(1));expect(app.ev("calSel")).toBe(F.fecha(1));});app.reiniciarMemoria();});
    test("Progreso se rehace con el día nuevo, con sus plegados abiertos como estaban",async app=>{
      const mes=()=>txt(app.$("#pgMes>summary"));let a="";
      await app.enZona(Zn,()=>{siembra(app,Pruebas.conReloj(Zn,"2026-11-30T20:00:00Z",F.dueno));app.w.show("home");app.w.irA("progress");a=mes();app.$("#pgMes").open=true;expect(a).toContain("Noviembre hasta hoy");},"2026-11-30T20:00:00Z");
      await app.enZona(Zn,()=>{vuelve(app);expect(mes()===a).toBe(false);expect(app.$("#pgMes")?app.$("#pgMes").open:true).toBe(true);expect(txt(app.$("#progBody"))).not.toContain("Noviembre hasta hoy");},"2026-12-01T08:00:00Z");
      app.reiniciarMemoria();});
    test("con una hoja abierta o algo a medio escribir no se toca nada; al cerrar la hoja, ya sí",async app=>{
      let n=0;const w=app.w,cuenta=(f)=>{const h=w.renderHistory,p=w.renderProgress;n=0;w.renderHistory=function(){n++;return h.apply(this,arguments);};w.renderProgress=function(){n++;return p.apply(this,arguments);};try{return f();}finally{w.renderHistory=h;w.renderProgress=p;}};
      await noche(app,"history",()=>{oye(app);w.openActLog();app.$("#actMin").value="35";});
      await hoy(app,()=>{cuenta(()=>vuelve(app));expect([n,app.$("#actMin").value,app.ev("calSel")]).toEqual([0,"35",F.fecha(1)]);});
      /* se guarda en el dia para el que se abrio, y ese queda a la vista */
      await hoy(app,()=>{w.actGuarda();expect(app.leer("rp_act")[0].date).toBe(F.fecha(1));expect(app.ev("calSel")).toBe(F.fecha(1));});await seVa(app);
      /* cerrada sin guardar, el dia nuevo */
      await noche(app,"history",()=>{oye(app);w.openActLog();});await hoy(app,()=>vuelve(app));
      await cierra(app);expect(cal(app)).toEqual(es(app,0));
      /* el peso a medio escribir */
      await noche(app,"progress",()=>{app.progreso("cuerpo");app.$("#bwin").value="71,4";});await hoy(app,()=>{cuenta(()=>vuelve(app));expect([n,app.$("#bwin").value]).toEqual([0,"71,4"]);app.$("#bwin").value="";cuenta(()=>vuelve(app));expect(n).toBe(1);cuenta(()=>vuelve(app));expect(n).toBe(0);});
      app.reiniciarMemoria();});
  });
})();
