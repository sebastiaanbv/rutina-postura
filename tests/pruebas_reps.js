/* HU-112: las repeticiones que la rutina le pone a un ejercicio (rp_doses, las cambia la persona
   por el entrenador) mandan al entrenar. El numero que se lee en la lista es el minimo que se
   pide, y desde el se sube, se estira, se baja y se vuelve. El historial es uno, pero lo de hoy
   sale de las sesiones hechas con ese mismo rango; sin ninguna reciente, de la ultima, con el
   peso pasado a esas repeticiones. Quien no las ha cambiado no nota nada. */
(function(){
  const F=Fixtures,f=F.fecha,GE="gym_empuje",GT="gym_tiron",PB="press_banca_db",JP="jalon_pecho",EL="elevaciones_laterales",FP="flexiones_pared",FA="salud_fuerza_a",PH="press_hombro_db",U="u_asis",OTRA="p_otra";
  const ASIS={[U]:{name:"Dominadas asistidas en máquina",type:"reps",sets:3,reps:10,rest:120,load:false,zona:"espalda",zonasS:["biceps"],eq:"maquina",pat:"traccion_v",fig:"assisted-pull-up"}};
  /* la sesion de hace n dias en k: n series iguales [kg, reps, reserva], y r, las reps que tenia puestas la rutina */
  const ses=(n,k,w,reps,o)=>{o=o||{};const t=Date.parse(f(n)+"T17:00:00Z");return Object.assign({date:f(n),k:k,t:t,sets:Array.from({length:o.n||4},(_,i)=>Object.assign({w:o.a!=null?0:w,reps:reps,t:t+i},o.a!=null?{a:o.a}:{},o.rir!=null?{rir:o.rir}:{}))},o.r?{reps:o.r}:{});};
  const pon=(app,logs,o)=>{o=o||{};app.reiniciarMemoria();app.sembrar(JSON.parse(JSON.stringify(Object.assign({rp_prefs:Object.assign({goal:o.goal||"masa"},o.prefs),rp_logs:logs,rp_custom:ASIS,
    rp_rutinas:{r:{[OTRA]:{name:"Otra",group:"Gimnasio",list:[PB,JP],warm:[]}}}},o.reps?{rp_doses:o.reps}:{},o.x))));app.w.mergeCustom();};
  const DOCE={[GE]:{[PB]:{reps:12}}},pide=(app,k,id)=>{const t=app.w.todayTarget(k,id);return [t.w,t.reps];},por=(app,k,id)=>app.w.todayTarget(k,id).why;
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";

  escenario("Repeticiones · lo que se lee en la lista es lo que se pide (HU-112)",F.vacio,()=>{
    test("la primera vez, al subir, al volver, al bajar y al parar: siempre desde las que pone la rutina",app=>{
      pon(app,{},{reps:DOCE});app.w.openRoutine(GE);
      expect(txt(app.$("#detail"))||txt(app.$(".view.active"))).toContain("4 × 12");
      expect(app.w.suggestLoad(PB,GE).reps).toBe(12);expect(app.w.todayTarget(GE,PB).reps).toBe(12);
      const p=l=>{pon(app,{[PB]:l},{reps:DOCE});return pide(app,GE,PB);},s=(n,w,r,o)=>ses(n,GE,w,r,Object.assign({r:12},o));
      expect(p([s(2,40,12)])).toEqual([40,13]);expect(por(app,GE,PB)).toBe("La vez pasada 12: hoy 13 con el mismo peso");
      expect(p([s(2,40,11)])).toEqual([40,12]);
      expect(p([s(2,40,16)])).toEqual([42.5,12]);expect(por(app,GE,PB)).toMatch(/vuelve a 12$/);
      /* dos veces por debajo: se baja y se busca una mas que el minimo; con 10 y 10, que en su rango de siempre era llenarlo */
      expect(p([s(6,40,10),s(2,40,10)])).toEqual([37.5,13]);expect(por(app,GE,PB)).toBe("Dos veces por debajo de 12: baja a 37.5 kg y busca 13");
      /* un paron, una molestia la ultima vez y la semana de descarga */
      expect(p([s(30,40,14)])[1]).toBe(12);expect(por(app,GE,PB)).toContain("12 reps");
      pon(app,{[PB]:[s(2,40,14)]},{reps:DOCE,x:{rp_deload:{from:f(1),to:f(-5)}}});expect(pide(app,GE,PB)[1]).toBe(12);
      pon(app,{[PB]:[s(2,40,14)]},{reps:DOCE,x:{rp_pain:{[PB]:[f(2)]}}});expect(pide(app,GE,PB)).toEqual([40,14]);
      pon(app,{[PB]:[s(2,40,16)]},{reps:DOCE,x:{rp_pain:{[PB]:[f(0)]}}});expect(pide(app,GE,PB)).toEqual([40,16]);app.reiniciarMemoria();});
    test("pocas repeticiones y muchas: el rango nace del número puesto, y deja sitio para que un 10 % más de peso vuelva a él",app=>{
      pon(app,{});
      for(let n=1;n<=60;n++){const r=app.w.repRange(PB,n);expect([n,r[0]]).toEqual([n,n]);expect([n,r[1]>=n+3,r[1]<=n+9]).toEqual([n,true,true]);
        /* con el rango lleno y un 10 % mas de peso, el 1RM estimado dice que salen al menos n, o casi */
        if(n>=5&&n<=30)expect([n,(30+r[1])/1.1-30>=n-1.6]).toEqual([n,true]);}
      /* los de siempre, sin numero */
      expect([PB,JP,EL].map(id=>app.w.repRange(id))).toEqual([[6,10],[8,12],[12,20]]);
      expect([6,8,10,12,15,20].map(n=>app.w.repRange(PB,n))).toEqual([[6,10],[8,12],[10,14],[12,16],[15,20],[20,25]]);app.reiniciarMemoria();});
    test("lo del crítico: «ponme el jalón de doce a quince» y, tras hacer 4 × 12, ya no pide 8",app=>{
      const R={[GT]:{[JP]:{reps:12}}};
      /* lo hizo antes de cambiarlas y la ultima ya con ellas: tanto da si el registro lo dice o es de la version de antes */
      for(const r of [12,0]){pon(app,{[JP]:[ses(9,GT,52.5,10),ses(5,GT,52.5,11),ses(1,GT,52.5,12,{r:r})]},{reps:R});expect([r].concat(pide(app,GT,JP))).toEqual([r,52.5,13]);}
      app.reiniciarMemoria();});
    test("sin carga y en la asistida, igual",app=>{
      pon(app,{[FP]:[ses(2,FA,0,15,{n:2,r:15})]},{reps:{[FA]:{[FP]:{reps:15}}}});expect(pide(app,FA,FP)).toEqual([0,16]);
      pon(app,{[U]:[ses(9,GT,0,16,{n:3,a:20,r:12}),ses(2,GT,0,16,{n:3,a:20,r:12})]},{reps:{[GT]:{[U]:{reps:12}}}});let t=app.w.todayTarget(GT,U);expect([t.a,t.reps]).toEqual([15,12]);
      pon(app,{[U]:[ses(9,GT,0,10,{n:3,a:20,r:12}),ses(2,GT,0,10,{n:3,a:20,r:12})]},{reps:{[GT]:{[U]:{reps:12}}}});t=app.w.todayTarget(GT,U);expect([t.a,t.reps]).toEqual([25,13]);app.reiniciarMemoria();});
    test("en el guiado: la lista, la primera serie y la siguiente dicen lo mismo",async app=>{
      pon(app,{[PB]:[ses(3,GE,40,12,{r:12})]},{reps:DOCE});app.w.openRoutine(GE);app.w.startRoutine(PB);await app.espera(320);app.calma();
      expect([app.texto("#lw"),app.texto("#lr")]).toEqual(["40","13"]);
      app.ev("sordoT=hojaT=pintadoT=barraT=serieT=-Infinity");app.$("#guided .gbtn.go").click();await app.hasta(()=>app.$("#rarc"),3000,"el descanso");app.calma();
      expect(txt(app.$("#guided .gsig"))).toContain("40 kg c/u × 13");app.w.skipRest();app.calma();expect(app.texto("#lr")).toBe("13");
      app.w.exitGuided&&app.w.exitGuided();app.reiniciarMemoria();app.sembrar({});});
  });

  escenario("Repeticiones · el mismo ejercicio en dos rutinas (HU-112)",F.vacio,()=>{
    test("cada rutina sube por su lado: 6 a 10 en una y 12 a 16 en la otra no se mezclan",app=>{
      const L=[ses(10,GE,40,8),ses(8,OTRA,30,12,{r:12}),ses(5,GE,40,9),ses(2,OTRA,30,13,{r:12})],R={[OTRA]:{[PB]:{reps:12}}};
      pon(app,{[PB]:L},{reps:R});expect(pide(app,GE,PB)).toEqual([40,10]);expect(pide(app,OTRA,PB)).toEqual([30,14]);
      /* y dos flojas en la de 12 no bajan la otra */
      pon(app,{[PB]:[ses(12,GE,40,8),ses(8,OTRA,30,10,{r:12}),ses(5,GE,40,9),ses(2,OTRA,30,10,{r:12})]},{reps:R});expect(pide(app,GE,PB)).toEqual([40,10]);expect(pide(app,OTRA,PB)).toEqual([28,13].map((x,i)=>i?x:app.w.unSaltoMenos(PB,30,OTRA)));
      /* con el mismo rango en las dos, un historial solo, como siempre */
      pon(app,{[PB]:[ses(5,GE,40,8),ses(2,OTRA,40,9)]});expect(pide(app,GE,PB)).toEqual([40,10]);app.reiniciarMemoria();});
    test("la primera vez con otras repeticiones: el peso se pasa a ellas, baja a uno que existe y lo dice",app=>{
      pon(app,{[PB]:[ses(2,GE,40,8)]},{reps:{[OTRA]:{[PB]:{reps:12}}}});const t=app.w.todayTarget(OTRA,PB);
      /* 40 × 8 y 35 × 12 son el mismo 1RM estimado: 40 × 38/42 = 36,2 */
      expect([t.w,t.reps,!!t.cambio]).toEqual([35,12,true]);expect(t.why).toBe("Aquí son 12 repeticiones y venías de 40 kg × 8: hoy 35 kg");
      /* la otra no se entera */
      expect(pide(app,GE,PB)).toEqual([40,9]);
      /* con sus placas y con su lista */
      pon(app,{[JP]:[ses(2,GT,50,8)]},{reps:{[OTRA]:{[JP]:{reps:12}}},x:{rp_inc:{[JP]:7}}});expect(pide(app,OTRA,JP)).toEqual([42,12]);
      pon(app,{[PH]:[ses(2,FA,3,8,{n:2})]},{prefs:{pesosDB:[1,2,3]},reps:{[FA]:{[PH]:{reps:15}}}});expect(pide(app,FA,PH)).toEqual([2,15]);
      /* sin nada mas ligero, el mismo */
      pon(app,{[PH]:[ses(2,FA,1,8,{n:2})]},{prefs:{pesosDB:[1,2,3]},reps:{[FA]:{[PH]:{reps:15}}}});expect(pide(app,FA,PH)).toEqual([1,15]);expect(por(app,FA,PH)).toBe("Aquí son 15 repeticiones y venías de 1 kg × 8: mismo peso");
      /* sin carga y con ayuda */
      pon(app,{[FP]:[ses(2,FA,0,9,{n:2})]},{reps:{[FA]:{[FP]:{reps:15}}}});expect(pide(app,FA,FP)).toEqual([0,15]);expect(por(app,FA,FP)).toBe("Aquí son 15 repeticiones: la vez pasada 9");
      pon(app,{[U]:[ses(2,GT,0,8,{n:3,a:20})]},{reps:{[OTRA]:{[U]:{reps:12}}}});const a=app.w.todayTarget(OTRA,U);expect([a.w,a.a,a.reps]).toEqual([0,30,12]);expect(a.why).toBe("Aquí son 12 repeticiones y venías de 20 kg de ayuda × 8: hoy 30 kg");app.reiniciarMemoria();});
    test("a menos repeticiones se sube, y no más de un 20 %; en salud, o si duele, no se sube",app=>{
      const L={[PB]:[ses(2,OTRA,30,20,{r:20})]};
      pon(app,L);let t=app.w.todayTarget(GE,PB);expect(t.w>30&&t.w<=36&&t.reps===6).toBe(true);expect(t.why).toBe("Aquí son 6 repeticiones y venías de 30 kg × 20: hoy "+t.w+" kg");
      pon(app,L,{goal:"salud"});expect(pide(app,GE,PB)).toEqual([30,6]);
      for(const n of [0,2]){pon(app,L,{x:{rp_pain:{[PB]:[f(n)]}}});expect([n].concat(pide(app,GE,PB))).toEqual([n,30,6]);}
      /* y con molestia tampoco se piden mas reps que las que salieron cuando el peso no puede bajar */
      for(const n of [0,2]){pon(app,{[FP]:[ses(2,FA,0,9,{n:2})]},{reps:{[FA]:{[FP]:{reps:15}}},x:{rp_pain:{[FP]:[f(n)]}}});expect([n].concat(pide(app,FA,FP))).toEqual([n,0,9]);}
      app.reiniciarMemoria();});
    test("lo de hace más de un parón con esas repeticiones ya no manda, y el parón se cuenta con las dos",app=>{
      const R={[OTRA]:{[PB]:{reps:12}}};
      /* lleva mes y medio sin la de 12 y sigue con la otra: se parte de la ultima, no de los 24 de entonces, y no es un paron */
      pon(app,{[PB]:[ses(50,OTRA,24,12,{r:12}),ses(9,GE,40,8),ses(2,GE,40,8)]},{reps:R});let t=app.w.todayTarget(OTRA,PB);expect([t.w,t.reps,!!t.vuelta]).toEqual([35,12,false]);
      pon(app,{[PB]:[ses(12,OTRA,24,12,{r:12}),ses(2,GE,40,8)]},{reps:R});expect(pide(app,OTRA,PB)).toEqual([24,13]);
      /* paron de verdad: se vuelve suave desde el peso ya pasado */
      pon(app,{[PB]:[ses(30,GE,40,8)]},{reps:R});t=app.w.todayTarget(OTRA,PB);expect([!!t.vuelta,t.w<35,t.reps]).toEqual([true,true,12]);app.reiniciarMemoria();});
    test("«Bajar 10 %» es de las repeticiones con las que se eligió",app=>{
      const R={[OTRA]:{[PB]:{reps:12}}},L={[PB]:[ses(6,OTRA,30,13,{r:12}),ses(2,GE,40,8)]},x={rp_reset:{[PB]:{accion:"bajar",w:36,date:f(1),t:Date.parse(f(1)+"T17:00:00Z")}}};
      pon(app,L,{reps:R,x:x});expect(app.w.todayTarget(GE,PB).fallos).toBe(true);expect(pide(app,OTRA,PB)).toEqual([30,14]);app.reiniciarMemoria();});
    test("si las repeticiones puestas dan el rango de siempre, es el mismo historial",app=>{
      pon(app,{[JP]:[ses(5,GT,50,9),ses(2,GT,50,10,{r:8})]},{reps:{[GT]:{[JP]:{reps:8}}}});expect(pide(app,GT,JP)).toEqual([50,11]);app.reiniciarMemoria();});
  });

  escenario("Repeticiones · récords, radar y progresión (HU-112)",F.vacio,()=>{
    test("el guardarraíl es el de la rutina: 10 repeticiones donde se piden 12 no son un 1RM mejor, y donde se piden 6, sí",app=>{
      pon(app,{[PB]:[ses(5,GE,40,14,{r:12})]},{reps:DOCE});app.ev('curRoutine="'+GE+'"');
      expect([app.w.prLevel(PB,50,10,0),app.w.prLevel(PB,50,12,0)]).toEqual([1,2]);
      app.ev('curRoutine="'+OTRA+'"');expect(app.w.prLevel(PB,50,10,0)).toBe(2);
      /* y en la lista de records, cada serie con el de su sesion */
      const n=r=>{pon(app,{[PB]:[ses(9,GE,40,12),Object.assign(ses(2,GE,48,10),r?{reps:r}:{})]});return app.w.prFeed(30)[0].lvl;};expect([n(0),n(12)]).toEqual([2,1]);app.reiniciarMemoria();});
    test("la marca de una sesión se mide con las repeticiones que pedía",app=>{
      pon(app,{});const s=ses(2,GE,40,10),r=ses(2,GE,40,10,{r:12});
      expect(app.w.perfE(PB,s).v).toBeCloseTo(app.w.e1rm(40,10),6);expect(app.w.perfE(PB,r).v).toBe(0);expect(app.w.bestE1(PB,r)).toBe(0);
      expect([app.w.enTope(PB,s),app.w.enTope(PB,r),app.w.enTope(PB,ses(2,GE,40,16,{r:12}))]).toEqual([true,false,true]);app.reiniciarMemoria();});
    test("el radar y la sobrecarga comparan con lo hecho a esas repeticiones, no con el día pesado de la otra rutina",app=>{
      const R={[OTRA]:{[PB]:{reps:12}}};
      /* sube en las dos, alternando: ni retrocede ni se estanca */
      const L=[];[[24,40,8],[17,40,9],[10,40,10],[3,42.5,8]].forEach(([d,w,r],i)=>{L.push(ses(d,GE,w,r),ses(d-2,OTRA,26,12+i,{r:12}));});
      pon(app,{[PB]:L},{reps:R});const o=app.w.overloadIndex(7);expect([o.prog,o.total]).toEqual([1,1]);expect(app.w.stalled()).toEqual([]);
      /* y parado de verdad en la de 12, se ve aunque la otra suba */
      const Q=[];[27,20,13,6].forEach((d,i)=>{Q.push(ses(d,GE,40+2.5*i,8),ses(d-2,OTRA,30,i?13:14,{r:12}));});
      pon(app,{[PB]:Q},{reps:R});expect(app.w.stalled().map(x=>[x.id,x.sesiones])).toEqual([[PB,4]]);app.reiniciarMemoria();});
  });

  escenario("Repeticiones · lo guardado y el entrenador (HU-112)",F.vacio,()=>{
    test("la sesión guarda las repeticiones puestas, y sin ellas el registro es el de siempre",app=>{
      const hace=o=>{pon(app,{},o);app.ev('curRoutine="'+GE+'"');app.w.apuntaSerie(PB,40,12,null);app.w.finishSession(GE,"lista");return app.leer("rp_logs")[PB][0];};
      expect(hace({reps:DOCE}).reps).toBe(12);expect("reps" in hace({})).toBe(false);expect("reps" in hace({reps:{[GE]:{[PB]:{sets:5}}}})).toBe(false);
      /* una copia editada a mano: lo que no es un numero de repeticiones se va */
      app.reiniciarMemoria();const L=app.w.limpia("rp_logs",{[PB]:["12",12,0,-3,2.5,null,999,{}].map((r,i)=>({date:f(i+1),reps:r,sets:[]}))});
      expect(L[PB].map(r=>r.reps)).toEqual([undefined,12,undefined,undefined,undefined,undefined,undefined,undefined]);app.reiniciarMemoria();app.sembrar({});});
    test("el entrenador lee en la rutina las mismas que se piden, y lo que él registra las lleva",async app=>{
      pon(app,{[PB]:[ses(3,GE,40,12,{r:12})]},{reps:DOCE});await app.w.entCarga();
      const l=String(app.ev("entVerRutina")({rutina:GE})).split("\n").find(x=>x.indexOf(PB)>=0);expect(l).toContain(PB+" | 4 × 12");expect(l).toContain("hoy pide 40 kg c/u × 13: La vez pasada 12: hoy 13");
      /* lo dictado de otro dia, y la correccion que anade un ejercicio a esa sesion */
      expect(app.ev("entGuarda")(GE,f(1),[{id:PB,l:[{w:40,reps:13}]},{id:EL,l:[{w:8,reps:15}]}],"",30,true)).toBe(true);const u=id=>app.leer("rp_logs")[id].slice(-1)[0];
      expect([u(PB).date,u(PB).reps,"reps" in u(EL)]).toEqual([f(1),12,false]);app.reiniciarMemoria();app.sembrar({});});
    test("una rutina nueva con las mismas repeticiones que trae el ejercicio también las pide: se dijeron",async app=>{
      pon(app,{});await app.w.entCarga();const n=app.w.progDose(GE,EL).reps,c=app.ev("crDosis");
      c(OTRA,PB,{series:4,reps:app.w.progDose(OTRA,PB).reps},true);expect(app.leer("rp_doses")[OTRA][PB].reps).toBe(app.w.progDose(OTRA,PB).reps);expect(app.w.dose(OTRA,PB).custom).toBe(false);
      /* en una que ya tenia, volver a las del programa es quitar el ajuste */
      c(GE,EL,{reps:n+3});expect(app.leer("rp_doses")[GE][EL].reps).toBe(n+3);expect(app.w.dose(GE,EL).custom).toBe(true);c(GE,EL,{reps:n});expect((app.leer("rp_doses")[GE]||{})[EL]).toBeFalsy();app.reiniciarMemoria();app.sembrar({});});
  });
})();
