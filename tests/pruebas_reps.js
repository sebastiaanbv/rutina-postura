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
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"",diasA=d=>Math.round((Date.parse(f(0))-Date.parse(d))/864e5);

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
    /* cada rutina sigue por su lado, pero el cuerpo es uno: lo que dolio en una manda en la otra */
    /* HU-116: el freno por la reserva solo quita. Dos rutinas con repeticiones distintas, y a ratos molestia, paron,
       descarga o ayuda: con el freno nunca sale otro peso ni una repeticion mas, y lo que ya va suave no lo toca */
    test("llegar al límite nunca pide más que sin mirarlo, ni cambia lo de una molestia, un parón o una descarga (HU-116)",app=>{
      let a=116;const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},n=(x,y)=>x+Math.floor(rnd()*(y-x+1)),R=app.ev("REGLAS.masa"),
        mal=[],vistos={};
      try{for(let i=0;i<1500;i++){const id=i%4===3?U:PB,A=GT,B=id===U?OTRA:GE,D={[A]:{[id]:{reps:8}},[B]:{[id]:{reps:12}}},l=[];
          for(let d=n(1,rnd()<.1?30:4),j=n(1,5);j--;d+=n(1,rnd()<.1?25:6)){const k=rnd()<.5?A:B,r=k===A?8:12,o={n:n(1,4),r:r};if(id===U)o.a=[0,10,20][n(0,2)];
            const x=ses(d,k,[24,27.5,30][n(0,2)],r+n(-2,5),o);x.sets.forEach(y=>{if(rnd()<.8)y.rir=n(0,3);});l.unshift(x);}
          const X={};if(rnd()<.4)X.rp_pain={[id]:[rnd()<.4?f(0):l[n(0,l.length-1)].date]};if(rnd()<.1)X.rp_deload={from:f(1),to:f(-5)};
          pon(app,{[id]:l},{reps:D,x:X});
          for(const k of [A,B]){const con=app.w.todayTarget(k,id);R.frenoSerie=false;const sin=app.w.todayTarget(k,id);R.frenoSerie=true;
            const suave=["dolor","vuelta","descarga","fallos","cambio","subeCarga"].filter(q=>sin[q]);suave.concat(con.frena?"frena":[],con.hoyDuele?"hoy":[]).forEach(q=>{vistos[q]=1;});
            if(con.w!==sin.w||con.a!==sin.a||con.reps>sin.reps||con.reps<sin.reps&&con.reps<Math.min(sin.reps,k===A?8:12)||suave.length&&JSON.stringify(con)!==JSON.stringify(sin))mal.push([k,con,sin]);}}
      }finally{R.frenoSerie=true;}
      expect(mal.slice(0,3)).toEqual([]);expect(Object.keys(vistos).sort()).toEqual(["cambio","descarga","dolor","fallos","frena","hoy","subeCarga","vuelta"]);
      app.reiniciarMemoria();});
    test("si dolió en la otra rutina, aquí no se pide más que ese día, aunque aquí se viniera con más peso",app=>{
      const R={[GE]:{[PB]:{reps:8}},[GT]:{[PB]:{reps:12}}},E=[ses(11,GE,30,8,{r:8}),ses(4,GE,30,9,{r:8})],T=[ses(8,GT,24,12,{r:12}),ses(1,GT,24,12,{r:12})],junta=(...l)=>[].concat(...l).sort((x,y)=>x.date<y.date?-1:1),
        L={[PB]:junta(E,T)},va=(L,n,o)=>{pon(app,L,Object.assign({reps:R,x:{rp_pain:{[PB]:[].concat(n).map(d=>f(d))}}},o));return app.w.todayTarget(GE,PB);};
      for(const goal of ["masa","salud"])for(const n of [1,0]){const t=va(L,n,{goal:goal});expect([goal,n,t.w,t.reps]).toEqual([goal,n,24,12]);expect(t.why).toContain("24 kg × 12");expect(t.why).not.toContain("mismo peso");}
      /* repetida: «no subas», y no sube */
      let t=va(L,[1,8]);expect([t.w,t.reps]).toEqual([24,12]);expect(t.why).toContain("no subas");
      /* dolio despues de la ultima de aqui, y la siguiente de alli ya no: se sigue desde esa, no desde los 30 */
      t=va({[PB]:junta(E,[ses(2,GT,24,12,{r:12}),ses(1,GT,24,12,{r:12})])},2);expect(t.w<=26.5).toBe(true);
      /* lo de aqui iba mas suave: eso se queda, y se dice cuanto es */
      pon(app,{[PB]:junta([ses(4,GT,24,12,{r:12})],[ses(1,GE,40,8,{r:8})])},{reps:R,x:{rp_pain:{[PB]:[f(1)]}}});t=app.w.todayTarget(GT,PB);expect([t.w,t.reps]).toEqual([24,12]);expect(t.why).toBe("La vez pasada anotaste molestia: 24 kg × 12 y sin forzar");
      /* mismo peso y mas repeticiones tambien es mas */
      pon(app,{[PB]:junta([ses(4,GT,24,14,{r:12})],[ses(1,GE,24,8,{r:8})])},{reps:R,x:{rp_pain:{[PB]:[f(1)]}}});t=app.w.todayTarget(GT,PB);expect(t.w<24||t.reps<=8).toBe(true);
      /* mas peso, aunque a menos repeticiones salga menos en 1RM, tambien es mas */
      t=va({[PB]:junta([ses(4,GE,30,3,{r:8})],[ses(1,GT,24,12,{r:12})])},1);expect([t.w,t.reps]).toEqual([24,12]);
      /* sin molestia, cada una por su lado, como estaba */
      t=va(L,[]);expect([t.w,t.reps]).toEqual([30,10]);
      /* sin carga y con ayuda */
      const RF={[GE]:{[FP]:{reps:8}},[FA]:{[FP]:{reps:12}}};pon(app,{[FP]:[ses(4,FA,0,14,{n:2,r:12}),ses(1,GE,0,8,{n:2,r:8})]},{reps:RF,x:{rp_pain:{[FP]:[f(1)]}}});expect(pide(app,FA,FP)).toEqual([0,8]);
      const RU={[GT]:{[U]:{reps:8}},[OTRA]:{[U]:{reps:12}}},ay=(n,k,a,r,p)=>ses(n,k,0,r,{n:3,a:a,r:p});
      for(const n of [1,0]){pon(app,{[U]:[ay(4,GT,10,8,8),ay(1,OTRA,25,12,12)]},{reps:RU,x:{rp_pain:{[U]:[f(n)]}}});t=app.w.todayTarget(GT,U);expect([n,t.a,t.reps]).toEqual([n,25,12]);}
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

  /* HU-122: el mismo ejercicio con el mismo rango en dos rutinas, y en una se va mas ligero a proposito. RM: 8 a 12 */
  const RM="remo_maquina",junta=(...l)=>[].concat(...l).sort((x,y)=>x.date<y.date?-1:1),ve=(app,k,l,o)=>{pon(app,{[RM]:junta(...l)},o);return pide(app,k,RM);},
    /* Tiron pesado y Empuje ligero, n semanas; lo ultimo, el Empuje de hace dos dias */
    PES=(n,w,o)=>Array.from({length:n},(_,i)=>ses(5+7*i,GT,60,i?10:9,o)),LIG=(n,w,r,o)=>Array.from({length:n},(_,i)=>ses(2+7*i,GE,w==null?55:w,r||10,o));
  escenario("Repeticiones · un día ligero no le baja la carga al pesado (HU-122)",F.vacio,()=>{
    test("60 kg en Tirón y 55 en Empuje: Tirón sigue desde sus 60, y Empuje, cuando siempre va más ligero, desde sus 55",app=>{
      for(const goal of ["masa","salud"]){const o={goal:goal};
        expect([goal].concat(ve(app,GT,[PES(2),LIG(2)],o))).toEqual([goal,60,10]);expect(por(app,GT,RM)).toBe("La vez pasada 9: hoy 10 con el mismo peso");
        expect(ve(app,GT,[PES(2),LIG(1)],o)).toEqual([60,10]);
        /* y sin llegar al minimo (fue detras de otro ejercicio, o probo mas peso y no salio), igual en masa; en salud,
           quedarse corto manda en las dos */
        const salud=goal==="salud";expect([goal].concat(ve(app,GT,[PES(2),LIG(1,60,6)],o))).toEqual([goal,60,salud?8:10]);expect([goal].concat(ve(app,GT,[PES(2),LIG(1,62.5,6)],o))).toEqual(salud?[goal,62.5,8]:[goal,60,10]);
        /* pero si ya se parte de lo de la otra, su ultima cuenta, tambien corta: no se escoge la buena de antes */
        expect([goal].concat(ve(app,GT,[ses(9,GT,60,8),ses(6,GE,60,10),ses(3,GE,60,6)],o))).toEqual([goal,60,8]);
        /* y subir en Empuje y luego ir ligero no olvida la subida */
        expect([goal].concat(ve(app,GT,[ses(9,GT,60,8),ses(6,GE,62.5,8),ses(3,GE,55,10)],o))).toEqual([goal,62.5,9]);
        /* aqui toca ligero: a las tres veces seguidas (dos en salud) lo de Empuje sale de Empuje */
        const E=n=>ve(app,GE,[PES(4),LIG(n).map(x=>Object.assign({},x,{date:f(diasA(x.date)+5)}))],o);
        expect([goal,E(1),E(2),E(3)]).toEqual([goal,[60,10],goal==="salud"?[55,11]:[60,10],[55,11]]);}
      app.reiniciarMemoria();});
    test("un solo día flojo no crea un día ligero, y en cuanto aquí se iguala a la otra vuelven a ir juntas",app=>{
      /* una floja en Empuje: a la semana Empuje vuelve a pedir lo de Tiron */
      expect(ve(app,GE,[ses(12,GE,60,9),ses(9,GT,60,10),ses(5,GE,50,8),ses(2,GT,60,11)])).toEqual([60,12]);
      /* tres ligeras y hoy la de Tiron: se acabo el dia ligero, y lo que suba alli llega aqui */
      const L=[ses(30,GT,60,10),ses(27,GE,55,10),ses(23,GT,60,10),ses(20,GE,55,10),ses(16,GT,60,10),ses(13,GE,55,10),ses(9,GT,60,10)];
      expect(ve(app,GE,[L])).toEqual([55,11]);expect(ve(app,GE,[L,ses(6,GE,60,10),ses(2,GT,62.5,8)])).toEqual([62.5,9]);
      /* lo que sube en la ligera por encima de la pesada, llega a la pesada */
      expect(ve(app,GT,[L,ses(6,GE,62.5,9)])).toEqual([62.5,10]);
      app.reiniciarMemoria();});
    test("lo que se compartía se comparte: molestia, parón, descarga, «Bajar 10 %», dos fallos y sesiones sin rutina",app=>{
      const L=[PES(2),LIG(2)];
      /* dolio el dia ligero, u hoy: no se pide mas que ese dia (HU-112) */
      for(const goal of ["masa","salud"])for(const d of [2,1,0])expect([goal,d].concat(ve(app,GT,L,{goal:goal,x:{rp_pain:{[RM]:[f(d)]}}}))).toEqual([goal,d,55,10]);
      /* dolio entre la ultima de aqui y una buena de la otra: tampoco se escoge la buena, manda la ultima */
      for(const goal of ["masa","salud"])expect([goal].concat(ve(app,GT,[ses(12,GT,60,8),ses(7,GE,60,9),ses(2,GE,50,10)],{goal:goal,x:{rp_pain:{[RM]:[f(9)]}}}))).toEqual([goal,50,11]);
      /* mas de un paron sin Tiron: manda lo ultimo, y no es un paron */
      expect(ve(app,GT,[ses(30,GT,60,10),LIG(3)])).toEqual([55,11]);
      /* tambien si Tiron era la ligera: lleva mas de un paron sin ella y Empuje siguio */
      expect(ve(app,GT,[[44,37,30].map(d=>ses(d,GE,60,10)),[42,35,28].map(d=>ses(d,GT,50,10)),ses(10,"",50,10),ses(2,GE,60,11)])).toEqual([60,12]);
      /* «Bajar 10 %» elegido en el radar y ya gastado en Empuje: no se vuelve a los 60 */
      expect(ve(app,GT,L,{x:{rp_reset:{[RM]:{accion:"bajar",w:55,date:f(3),t:Date.parse(f(3)+"T17:00:00Z")}}}})).toEqual([55,11]);
      /* sin saber de que rutina fue, cuenta en todas, como siempre */
      expect(ve(app,GT,[PES(2),LIG(1).map(x=>{const y=Object.assign({},x);delete y.k;return y;})])).toEqual([55,11]);
      /* un fallo en cada una son dos fallos, y se baja en las dos */
      for(const k of [GT,GE])expect(ve(app,k,[ses(6,GT,60,6),ses(3,GE,60,6)])).toEqual([57.5,9]);
      /* la descarga y el paron parten de lo de aqui */
      expect(ve(app,GT,L,{x:{rp_deload:{from:f(1),to:f(-5)}}})).toEqual(ve(app,GT,[PES(2)],{x:{rp_deload:{from:f(1),to:f(-5)}}}));
      /* la ayuda: con mas ayuda en una, la otra no la sube */
      pon(app,{[U]:junta([ses(9,GT,0,10,{n:3,a:20}),ses(5,GT,0,9,{n:3,a:20}),ses(2,OTRA,0,10,{n:3,a:30})])});const t=app.w.todayTarget(GT,U);expect([t.a,t.reps]).toEqual([20,10]);
      app.reiniciarMemoria();});
    test("la propuesta y «La última vez» dicen de dónde sale el número: de la otra rutina con su nombre, o de aquí",async app=>{
      const dice=async(k,l,o)=>{pon(app,{[RM]:junta(...l)},o);app.w.openRoutine(k);app.w.startRoutine(RM);await app.espera(320);app.calma();
        const r=[app.texto("#lw")+" × "+app.texto("#lr"),app.masTexto(".qwhy"),app.masTexto(".last.tap").replace(/Última nota.*/,"")];app.w.exitGuided&&app.w.exitGuided();return r;};
      /* Tiron parte de lo suyo: las dos lineas hablan de sus 60 */
      expect(await dice(GT,[PES(2,60,{n:1}),LIG(2,55,10,{n:1})])).toEqual(["60 × 10","La vez pasada 9: hoy 10 con el mismo peso","La última vez: 60 kg × 9"]);
      /* a Empuje le toca lo de Tiron: se dice de donde sale, y «aqui» es lo de Empuje */
      expect(await dice(GE,[ses(9,GE,60,8,{n:1}),ses(4,GT,60,10,{n:1})])).toEqual(["60 × 11","En Tirón, 60 kg × 10: hoy 11 con el mismo peso","La última vez aquí: 60 kg × 8"]);
      /* cuando el porque no lleva la cifra, va detras */
      expect((await dice(GE,[ses(9,GE,60,8),ses(4,GT,60,12)]))[1]).toMatch(/^Llenaste el rango entero: sube a .* y vuelve a 8\. Lo último fue en Tirón: 60 kg × 12\.$/);
      /* y en su dia ligero, Empuje sale de lo suyo y dice cuanto va en Tiron */
      expect(await dice(GE,[PES(4,60,{n:1}),[25,18,11].map(d=>ses(d,GE,55,10,{n:1}))])).toEqual(["55 × 11","La vez pasada 10: hoy 11 con el mismo peso. En Tirón vas con 60 kg × 9.","La última vez: 55 kg × 10"]);
      /* con molestia no se anima a mas */
      expect((await dice(GE,[PES(4,60,{n:1}),[25,18,11].map(d=>ses(d,GE,55,10,{n:1}))],{x:{rp_pain:{[RM]:[f(0)]}}}))[1]).not.toContain("En Tirón vas");
      /* lo que lee el entrenador, igual; y en una asistida, su ayuda */
      pon(app,{[RM]:[ses(9,GE,60,8),ses(4,GT,60,10)],[U]:[ses(2,GT,0,9,{n:3,a:20})]});expect(por(app,GE,RM)).toBe("En Tirón, 60 kg × 10: hoy 11 con el mismo peso");
      expect(por(app,OTRA,U)).toBe("En Tirón, 20 kg de ayuda × 9: hoy 10 con la misma ayuda");
      app.reiniciarMemoria();app.sembrar({});});
    test("un día ligero no es récord, ni bajar, ni estancarse; y lo de verdad se sigue viendo",app=>{
      /* Tiron sube despacio (57,5 → 60 kg, y una repeticion mas cada vez) y Empuje va siempre con 55 × 10 */
      const T=[ses(26,GT,57.5,12),ses(19,GT,60,8),ses(12,GT,60,9),ses(5,GT,60,10)],E=[23,16,9,2].map(d=>ses(d,GE,55,10)),pone=(l,o)=>{pon(app,{[RM]:junta(...l)},o);app.w.mergeCustom();},pr=(k,w,r)=>{app.ev('curRoutine="'+k+'"');return app.w.isPR(RM,w,r,0);};
      for(const goal of ["masa","salud"]){const o={goal:goal};
        /* records: ni «más reps con 55 kg» el dia ligero; con mas peso, o con una marca de verdad, si */
        pone([T,E],o);expect([goal,pr(GE,55,13),pr(GE,62.5,8),pr(GE,62.5,5),pr(GE,55,18),pr(GT,60,11)]).toEqual([goal,false,true,true,true,true]);
        /* la sobrecarga, el radar y el indice dicen lo mismo que sin los dias ligeros */
        const mira=()=>JSON.stringify([app.w.overloadIndex(9),app.w.stalled(),app.w.strengthIdx(),app.w.strengthSpark(),app.w.bajaEnVarios(app.w.puntosFuerza())]),con=mira();expect(app.w.overloadIndex(9).detalle.map(x=>[x.id,x.ok])).toEqual([[RM,true]]);
        pone([T],o);expect(con).toBe(mira());}
      /* la lista de Progreso y la curva: el cambio es el de Tiron, y la marca de hoy se explica */
      const fila=()=>{app.w.show("progress");app.ev('progV="ejercicios"');app.w.renderProgress();return [...app.w.document.querySelectorAll("#ejFilas .ejd")].map(txt)[0];},curva=()=>{const c=app.w.document.createElement("div");c.innerHTML=app.w.exChart(RM);return txt(c.querySelector(".delta"))+(/El cambio no cuenta los días ligeros\./.test(txt(c))?" sin ligeros":"");};
      pone([T,E]);expect(fila()).toMatch(/^55 kg × 10 ?día ligero · \+2,5 kg en 8 semanas/);expect(curva()).toBe("↑ +2,5 sin ligeros");
      pone([T]);expect(fila()).toMatch(/^60 kg × 10 ?\+2,5 kg en 8 semanas/);expect(curva()).toBe("↑ +2,5");
      /* con otra dosis: 4 × 12 con menos kilos tampoco es bajar */
      pone([T,E.map(x=>ses(diasA(x.date),GE,50,12,{r:12}))],{reps:{[GE]:{[RM]:{reps:12}}}});expect(fila()).toMatch(/^50 kg × 12 ?igual en 8 semanas/);
      /* y lo de verdad: Tiron parado se ve aunque el ligero suba, y bajar en las dos es bajar */
      pone([[33,26,19,12,5].map((d,i)=>ses(d,GT,60,i?9:10)),[30,23,16,9,2].map((d,i)=>ses(d,GE,50,8+i))]);expect(app.w.stalled().map(x=>[x.id,x.sesiones])).toEqual([[RM,5]]);
      pone([[26,19,12,5].map((d,i)=>ses(d,GT,[60,57.5,55,52.5][i],9)),[23,16,9,2].map((d,i)=>ses(d,GE,[55,52.5,50,47.5][i],9))]);expect(app.w.overloadIndex(9).detalle.map(x=>x.ok)).toEqual([false]);expect(fila()).toContain("−7,5 kg en 8 semanas");
      /* «Bajar 10 %» del radar es de lo que se estanco, no del dia ligero que vino despues */
      pone([[33,26,19,12,5].map((d,i)=>ses(d,GT,60,i?9:10)),[30,23,16,9,2].map(d=>ses(d,GE,50,10))]);app.w.eligeSalida(RM,"bajar");expect(app.leer("rp_reset")[RM].w).toBe(app.w.pesoBajado(RM,60,GT));
      app.reiniciarMemoria();app.sembrar({});});
    /* lo pesado que se dejo hace mas de un paron (14 dias en salud, 21 en masa), contados hasta hoy y no hasta lo ultimo de la
       otra: tras no hacerlo se volvia con mas que lo ultimo hecho */
    test("lo pesado de hace más de un parón ya no manda: sale de lo último hecho, también al volver y al «Bajar 10 %»",app=>{
      const va=(goal,k,l,x)=>{pon(app,{[PB]:junta(...l)},{goal:goal,x:x});return pide(app,k,PB);};
      expect(va("salud",GE,[ses(43,GE,12.5,10),ses(30,GT,8,10)])).toEqual([6,6]);expect(por(app,GE,PB)).toBe("Llevas 4 semanas sin hacerlo: vuelve con 6 kg y 6 reps, sin forzar");
      expect(va("salud",GE,[ses(28,GE,12.5,10),ses(21,GT,7.5,10),ses(14,GT,7.5,10)])).toEqual([7.5,12]);
      expect(va("masa",GE,[ses(40,GE,25,9),ses(32,GT,20,9),ses(20,GT,20,9)])).toEqual([20,10]);
      /* el dia justo aun manda lo de aqui; al siguiente, ya no */
      expect([21,22].map(d=>va("masa",GE,[ses(d,GE,25,9),ses(2,GT,20,9)]))).toEqual([[25,10],[20,10]]);
      expect([14,15].map(d=>va("salud",GE,[ses(d,GE,25,9),ses(2,GT,20,9)]))).toEqual([[25,10],[20,10]]);
      /* y el dia ligero no anima con lo de la otra si ya es viejo */
      const dice=(goal,n)=>{pon(app,{[RM]:junta(ses(n,GT,60,10),[n-3,n-7,2].map(d=>ses(d,GE,50,10)))},{goal:goal});app.ev('curRoutine="'+GE+'"');return /En Tirón vas con/.test(app.w.datosSerie({id:RM,setNo:1,load:true}).otra);};
      expect([dice("masa",21),dice("masa",22),dice("salud",14),dice("salud",15)]).toEqual([true,false,true,false]);
      /* «Bajar 10 %» de los 60 estancados en Tiron son 52,5: Tiron baja a eso, y al que va con 50 (Empuje, o Tiron si dejo lo suyo) no lo sube */
      const T=[33,26,19,12,5],E=[30,23,16,9,2],baja=(t,e)=>{pon(app,{[RM]:junta(t.map((d,i)=>ses(d,GT,60,i?9:10)),e.map(d=>ses(d,GE,50,10)))});app.w.eligeSalida(RM,"bajar");return [app.leer("rp_reset")[RM].w,pide(app,GT,RM),pide(app,GE,RM)];};
      expect(baja(T,E)).toEqual([52.5,[52.5,9],[50,11]]);expect(baja(T.map(d=>d+18),[20,13,6,2])).toEqual([52.5,[50,11],[50,11]]);
      /* en una asistida, con la ayuda: 30 kg en el dia ligero no bajan a 25 */
      const ay=(n,k,a)=>ses(n,k,0,10,{n:3,a:a});pon(app,{[U]:junta([26,19,12,5].map(d=>ay(d,GT,20)),[23,16,9,2].map(d=>ay(d,OTRA,30)))},{x:{rp_reset:{[U]:{accion:"bajar",a:25,date:f(1),t:Date.parse(f(1)+"T17:00:00Z")}}}});
      expect([GT,OTRA].map(k=>app.w.todayTarget(k,U)).map(t=>[t.a,t.reps])).toEqual([[25,9],[30,11]]);
      app.reiniciarMemoria();app.sembrar({});});
    test("en salud, quedarse corto en la otra manda en las dos, también con menos kilos",app=>{
      const va=(goal,k,l)=>{pon(app,{[PB]:junta(...l)},{goal:goal});return pide(app,k,PB);},C=(...l)=>["salud","masa"].map(g=>va(g,GE,l));
      expect(C(ses(9,GE,12.5,10),ses(6,GT,10,10),ses(4,GE,12.5,10),ses(2,GT,10,5))[0]).toEqual([10,6]);
      /* dos cortas seguidas alli son dos fallos; en masa, un dia ligero corto sigue sin contar */
      const [s,m]=C(ses(9,GE,12.5,10),ses(5,GT,8,5),ses(2,GT,8,5));expect(s).toEqual([7,7]);expect(m[0]).toBeGreaterThan(12);
      /* si alli ya salio despues, lo ultimo es eso; y si aqui se volvio a hacer lo de siempre, se acabo */
      expect(va("salud",GE,[ses(9,GE,12.5,10),ses(5,GT,8,5),ses(2,GT,8,10)])).toEqual([8,10]);
      expect(va("salud",GE,[ses(9,GE,12.5,10),ses(6,GT,8,5),ses(4,GE,12.5,9),ses(2,GT,8,10)])).toEqual([12.5,10]);
      /* y en el dia ligero: una corta alli con lo de aqui o menos, manda; con mas kilos, no sube lo de aqui */
      const L=[ses(20,GT,12.5,10),ses(18,GE,10,10),ses(13,GT,12.5,10),ses(11,GE,10,10),ses(6,GT,12.5,10),ses(4,GE,10,9)];
      expect([[8,5],[10,5],[12.5,5],[12.5,10]].map(([w,r])=>va("salud",GE,L.concat(ses(2,GT,w,r))))).toEqual([[8,6],[10,6],[10,10],[10,10]]);
      app.reiniciarMemoria();app.sembrar({});});
    /* al azar: con una rutina, o con molestia, sale lo de siempre (todo compartido); y con la regla nunca se pide mas que lo mayor hecho */
    test("con el ejercicio en una sola rutina no cambia nada, y con molestia nunca se pide más que lo último",app=>{
      let a=122;const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},n=(x,y)=>x+Math.floor(rnd()*(y-x+1)),mal=[];let dif=0;
      for(let i=0;i<700;i++){const una=i%2,l=[];for(let d=n(1,rnd()<.1?30:4),j=n(1,9);j--;d+=n(1,rnd()<.1?25:5))l.unshift(ses(d,una||rnd()<.5?GT:GE,[50,55,60][n(0,2)],n(5,13),{n:n(1,3)}));
        const x=!una||rnd()<.3?{rp_pain:{[RM]:[rnd()<.4?f(0):l[l.length-1].date]}}:{},sin=l.map(r=>{const y=Object.assign({},r);delete y.k;return y;}),o={goal:rnd()<.5?"masa":"salud",x:x};
        const con=ve(app,GT,[l],o),igual=ve(app,GT,[sin],o),u=l[l.length-1].sets[0];
        if(una?String(con)!==String(igual):con[0]>u.w)mal.push([l.map(r=>[r.k,r.date,r.sets[0].w,r.sets[0].reps].join(" ")),con,igual,u]);if(String(con)!==String(igual))dif++;}
      expect(mal.slice(0,2)).toEqual([]);expect(dif).toBe(0);app.reiniciarMemoria();app.sembrar({});});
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

  /* HU-112, segunda parte: quien empieza con un peso corto y dice «3+» no tarda medio año en llegar al suyo */
  escenario("Repeticiones · un primer peso corto se corrige pronto (HU-112)",F.vacio,()=>{
    /* series distintas en una sesion: [kg, reps, reserva] */
    const una=(n,k,l,o)=>{const r=ses(n,k,0,1,Object.assign({n:l.length},o));l.forEach(([w,reps,rir],i)=>{const x=r.sets[i];if(o&&o.ay)x.a=w;else x.w=w;x.reps=reps;if(rir!=null)x.rir=rir;});return r;},
      igual=(n,k,w,reps,rir,o)=>una(n,k,Array(4).fill([w,reps,rir]),o),PI="prensa_inclinada",GP="gym_pierna",va=(app,id,l,k,o)=>{pon(app,{[id]:l},o);return pide(app,k||GE,id);};
    test("la vez siguiente: con 3 o más en reserva sube un salto real, y lo dice; sin ello, lo de siempre",app=>{
      expect(va(app,PB,[igual(3,GE,12,8,3)])).toEqual([14,6]);expect(por(app,GE,PB)).toBe("Te sobraron 3 o más con 12 kg: sube a 14 kg y busca 6");expect(app.w.todayTarget(GE,PB).subeCarga).toBe(true);
      /* hasta un 10 %, el mas pesado que exista: 60 → 65, no 62,5; y sigue mientras siga en 3+ */
      expect(va(app,PI,[igual(3,GP,60,10,3)],GP)[0]).toBe(65);
      expect(va(app,PB,[igual(10,GE,12,8,3),igual(3,GE,14,8,3)])).toEqual([16,6]);
      /* en cuanto un dia ya no sobran, se acabo: dos repeticiones mas, como siempre (HU-13), tambien si despues vuelve a 3+ */
      expect(va(app,PB,[igual(3,GE,12,8,2)])).toEqual([12,9]);expect(va(app,PB,[igual(3,GE,12,8)])).toEqual([12,9]);
      expect(va(app,PB,[igual(10,GE,12,8,2),igual(3,GE,12,8,3)])).toEqual([12,10]);expect(va(app,PB,[igual(10,GE,12,8),igual(3,GE,12,8,3)])).toEqual([12,10]);
      /* ni si las ultimas series del dia ya iban justas o se quedaron cortas */
      expect(va(app,PB,[una(3,GE,[[12,8,3],[12,8,2],[12,8,2],[12,7,1]])])).toEqual([12,10]);
      /* con una sola de sobra antes de la ultima serie, ni esas (HU-116) */
      expect(va(app,PB,[una(3,GE,[[12,8,3],[12,8,2],[12,8,1],[12,7,1]])])).toEqual([12,8]);expect(va(app,PB,[una(3,GE,[[12,8,3],[12,8,3],[12,5,null]])])).toEqual([12,10]);app.reiniciarMemoria();});
    test("el salto es el del aparato y nunca pasa del 20 % ni de lo que da para el mínimo; si no cabe, dos repeticiones más",app=>{
      /* 5 kg en cada mano son un 25 % mas que 4, por muchas que haga; y el tope sale de REGLAS */
      expect(va(app,EL,[igual(3,GE,4,15,3)])).toEqual([4,17]);expect(va(app,EL,[igual(3,GE,4,19,3)])).toEqual([4,20]);
      const G=app.ev("REGLAS.comun");G.saltoMax=.3;try{expect(va(app,EL,[igual(3,GE,4,19,3)])).toEqual([5,12]);}finally{G.saltoMax=.2;}
      /* recien subido a 14 × 6, 16 × 6 no le cabe a quien le sobraron 4: antes, 14 × 8 */
      expect(va(app,PB,[igual(10,GE,12,8,3),igual(3,GE,14,6,3)])).toEqual([14,8]);G.sobraSon=6;try{expect(pide(app,GE,PB)).toEqual([16,6]);}finally{G.sobraSon=4;}
      /* si el salto suave no cabe entero, el mas pesado que si: de 60 × 8 a 65 */
      expect(va(app,PI,[igual(3,GP,60,8,3)],GP)).toEqual([65,8]);
      /* con su lista: de 10 a 11, si; de 10 a 12 o a 15, no. Con placas de 7: de 70 a 77, si; de 35 a 42, no */
      const con=l=>va(app,PH,[igual(3,FA,10,8,3)],FA,{prefs:{pesosDB:l}});expect(con([5,10,11,15])).toEqual([11,8]);expect(con([5,10,12,15])).toEqual([10,10]);expect(con([5,10,15])).toEqual([10,10]);
      const p7={x:{rp_inc:{[JP]:7}}};expect(va(app,JP,[igual(3,GT,70,8,3)],GT,p7)).toEqual([77,8]);expect(va(app,JP,[igual(3,GT,35,8,3)],GT,p7)).toEqual([35,10]);
      /* a mano en 0: no hay salto que medir */
      expect(va(app,PB,[igual(3,GE,0,8,3)])).toEqual([0,10]);
      /* en la asistida, un paso menos de ayuda */
      pon(app,{[U]:[una(3,GT,[[20,8,3],[20,8,3],[20,8,3]],{ay:true,a:20})]});const t=app.w.todayTarget(GT,U);expect([t.w,t.a,t.reps,t.why]).toEqual([0,15,8,"Te sobraron 3 o más con 20 kg de ayuda: baja a 15 kg y busca 8"]);
      pon(app,{[U]:[una(3,GT,[[0,8,3],[0,8,3]],{ay:true,a:0})]});const z=app.w.todayTarget(GT,U);expect([z.a,z.reps]).toEqual([0,10]);
      /* y con las repeticiones que pone la rutina */
      const doce=(w,r)=>{pon(app,{[PB]:[igual(3,GE,w,r,3,{r:12})]},{reps:DOCE});return pide(app,GE,PB);};expect(doce(30,12)).toEqual([32.5,12]);expect(doce(12,12)).toEqual([12,14]);app.reiniciarMemoria();});
    test("si ese día ya fue subiendo, se sigue desde lo que levantó, no desde la primera serie",app=>{
      expect(va(app,PB,[una(3,GE,[[12,8,3],[14,6,3],[16,6,2],[16,6,1]])])).toEqual([16,7]);expect(por(app,GE,PB)).toBe("Llegaste a 16 kg × 6: hoy 7 con ese peso");
      expect(va(app,PB,[una(3,GE,[[12,8,3],[14,8,3],[16,8,3],[16,8,3]])])).toEqual([18,6]);
      expect(va(app,PB,[una(3,GE,[[12,8,3],[14,6,3],[16,6,3],[16,6,3]])])).toEqual([16,8]);
      /* una serie que no salio pone el limite: ni ese peso ni el salto que lo iguale */
      expect(va(app,PB,[una(3,GE,[[12,8,3],[14,6,3],[16,4,0]])])).toEqual([14,8]);expect(por(app,GE,PB)).toBe("Llegaste a 14 kg × 6 con reserva 3+: hoy 8 con ese peso");
      expect(va(app,PB,[una(3,GE,[[12,8,3],[14,6,3],[16,6,0]])])).toEqual([14,8]);
      /* y si bajo despues de una alta que salio, cuenta la alta */
      expect(va(app,PB,[una(3,GE,[[12,8,3],[14,8,2],[12,8,3]])])).toEqual([14,9]);app.reiniciarMemoria();});
    test("quien marca 3+ sin mirar no se queda atascado en un peso que no puede",app=>{
      /* la app lo subio, se quedo corto y aun asi marco 3+: ya no sube mas */
      expect(va(app,PB,[igual(10,GE,25,8,3),igual(3,GE,27.5,5,3)])).toEqual([27.5,7]);
      /* y a la segunda se baja, aunque diga que le sobraban: esa subida se la dio la app */
      expect(va(app,PB,[igual(17,GE,25,8,3),igual(10,GE,27.5,5,3),igual(3,GE,27.5,5,3)])).toEqual([25,7]);expect(por(app,GE,PB)).toBe("Dos veces por debajo de 6: baja a 25 kg y busca 7");
      /* de vuelta en el suyo, con el paso de siempre: no se le sube otra vez al que no pudo */
      expect(va(app,PB,[igual(24,GE,25,8,3),igual(17,GE,27.5,5,3),igual(10,GE,27.5,5,3),igual(3,GE,25,7,3)])).toEqual([25,9]);
      /* si ese peso lo puso la persona, el 3+ se le cree, como antes (HU-13) */
      expect(va(app,PB,[igual(10,GE,40,5,3),igual(3,GE,40,5,3)])).toEqual([40,7]);
      /* en la asistida, igual */
      const y=(n,a,r)=>una(n,GT,[[a,r,3],[a,r,3],[a,r,3]],{ay:true,a:a}),q=l=>{pon(app,{[U]:l});const t=app.w.todayTarget(GT,U);return [t.a,t.reps];};
      expect(q([y(17,20,9),y(10,15,6),y(3,15,6)])).toEqual([20,9]);expect(q([y(10,15,6),y(3,15,6)])).toEqual([15,8]);app.reiniciarMemoria();});
    test("no se empuja en salud, con molestia, al volver de un parón ni en descarga",app=>{
      const L=[igual(3,GE,12,8,3)],no=(o,l)=>{const t=va(app,PB,l||L,GE,o);return t[0]<=12&&!app.w.todayTarget(GE,PB).subeCarga;};
      expect(va(app,PB,L,GE,{goal:"salud"})).toEqual([12,10]);
      for(const d of [0,3,20])expect([d,no({x:{rp_pain:{[PB]:[f(d)]}}})]).toEqual([d,true]);
      /* la de otro ejercicio que carga esa zona tambien */
      expect(no({x:{rp_pain:{fondos_paralelas:[f(5)]}}})).toBe(true);
      expect(no({},[igual(30,GE,12,8,3)])).toBe(true);expect(no({x:{rp_deload:{from:f(1),to:f(-5)}}})).toBe(true);app.reiniciarMemoria();});
    const sirve=app=>app.$("#guided .oferta"),toca=(app,el)=>{app.ev("sordoT=hojaT=pintadoT=barraT=serieT=-Infinity");el.click();},
      abre=async(app,L,o)=>{pon(app,L||{},o);app.w.openRoutine(GE);app.w.startRoutine(PB);await app.espera(320);app.calma();},
      hace=async(app,w,reps,rir)=>{app.ev("curW="+w+";curReps="+reps+";curRir="+(rir==null?"null":rir));const id=app.ev("steps[stepi].id");toca(app,app.$("#guided .gbtn.go"));await app.hasta(()=>app.$("#rarc")||app.ev("steps[stepi].id")!==id,3000,"el descanso o el siguiente");app.calma();},
      lee=app=>[app.texto("#lw"),app.texto("#lr")],T="Te sobraron 3 o más: prueba con 14 kg c/u × 6 · usar",fuera=app=>{app.reiniciarMemoria();app.sembrar({});};
    test("la primera vez, en el descanso: se ofrece el salto, no se impone; tocarlo cambia lo que viene, y es lo que se registra",async app=>{
      await abre(app);await hace(app,12,8,3);expect(txt(sirve(app))).toBe(T);expect(sirve(app).tagName).toBe("BUTTON");expect(sirve(app).getBoundingClientRect().height>=44).toBe(true);
      expect(txt(app.$("#guided .nextup"))).toContain("12 kg c/u × 8");
      /* sin tocarlo, la serie que viene es la de siempre, y ahi se vuelve a ofrecer */
      app.w.skipRest();app.calma();expect(lee(app)).toEqual(["12","8"]);expect(txt(sirve(app))).toBe(T);sirve(app).focus();toca(app,sirve(app));expect(lee(app)).toEqual(["14","6"]);
      /* aceptada, ya no se ofrece, y quien iba con el teclado no pierde el sitio */
      expect([sirve(app),app.doc.activeElement.className]).toEqual([null,"gbtn go"]);
      /* 14 × 6 y aun sobran: 16 no le daria para seis, asi que no se ofrece; con ocho, si */
      await hace(app,14,6,3);expect(app.leer("rp_session").log[PB].map(x=>[x.w,x.reps])).toEqual([[12,8],[14,6]]);expect(sirve(app)).toBe(null);
      app.w.skipRest();app.calma();await hace(app,14,8,3);
      expect(txt(sirve(app))).toContain("16 kg c/u × 6");toca(app,sirve(app));expect(txt(app.$("#guided .nextup"))).toContain("16 kg c/u × 6");expect(sirve(app)).toBe(null);
      /* aceptado en el descanso, al llegar ya no se ofrece otra vez */
      app.w.skipRest();app.calma();expect(lee(app)).toEqual(["16","6"]);expect(sirve(app)).toBe(null);fuera(app);});
    test("no se ofrece si no sobraron, si bajó el peso, si no llegó al mínimo, ni en salud, con molestia, tras un parón o en descarga",async app=>{
      for(const [w,r,rir] of [[12,8,2],[12,8,null],[12,5,3],[0,8,3]]){await abre(app);await hace(app,w,r,rir);expect([w,r,rir,sirve(app)]).toEqual([w,r,rir,null]);}
      await abre(app);await hace(app,14,6,3);app.w.skipRest();app.calma();await hace(app,12,8,3);expect(sirve(app)).toBe(null);
      const L={[PB]:[igual(3,GE,12,8,3)]},casos={salud:[L,{goal:"salud"}],molestia:[L,{x:{rp_pain:{[PB]:[f(3)]}}}],"parón":[{[PB]:[igual(30,GE,12,8,3)]}],descarga:[{},{x:{rp_deload:{from:f(1),to:f(-5)}}}],"ya no son los primeros":[{[PB]:[igual(9,GE,12,8,1),igual(3,GE,12,8,3)]}]};
      for(const c of Object.keys(casos)){await abre(app,...casos[c]);await hace(app,12,8,3);expect([c,sirve(app)]).toEqual([c,null]);}
      /* y en los primeros, si */
      await abre(app,L);await hace(app,14,8,3);expect(txt(sirve(app))).toContain("16 kg c/u × 6");fuera(app);});
    test("de un lado al otro: ni la última serie ni el ejercicio que sigue llevan la oferta del anterior",async app=>{
      await abre(app);const n=app.w.dose(GE,PB).sets;for(let i=0;i<n;i++){await hace(app,12,8,3);if(i<n-1){expect(!!sirve(app)).toBe(true);app.w.skipRest();app.calma();}}
      expect(sirve(app)).toBe(null);if(app.$("#rarc")){app.w.skipRest();app.calma();}expect(app.ev("steps[stepi].id")).not.toBe(PB);expect(sirve(app)).toBe(null);fuera(app);});
  });
})();
