/* Sprint 12 · Casa y material ligero, en la pantalla: que sigue cuando ya no se
   puede subir mas (HU-40; las reglas de la propuesta, en pruebas_logica.js) y los
   sostenes (HU-41): lo aguantado, «Paré antes» y el equilibrio que se alarga. */
(function(){
  const F=Fixtures,A="salud_fuerza_a",B="salud_fuerza_b",GT="gym_tiron",FP="flexiones_pared",FX="flexiones",RB="remo_banda",RIN="remo_inclinado",RI="remo_invertido",HOY=F.fecha(0);
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const boton=(app,t,raiz)=>app.$$((raiz||"#guided")+" button").find(b=>txt(b)===t);
  const reg=(n,k,reps,w)=>({date:F.fecha(n),k:k,t:F.momento(n,18,0).getTime(),sets:reps.map((r,i)=>({w:w||0,reps:r,t:F.momento(n,18,i).getTime()}))});
  /* dos sesiones llenas de id en k, hace 9 y 2 dias, con n series de r */
  const llenas=(k,id,n,r,goal,extra)=>()=>{const D=F.vacio(),s=Array(n).fill(r);
    D.rp_prefs=Object.assign({},D.rp_prefs,{goal:goal||"salud"});D.rp_logs={[id]:[reg(9,k,s),reg(2,k,s)]};return Object.assign(D,extra||{});};
  const abre=async(app,D,k,id)=>{app.reiniciarMemoria();app.sembrar(D);app.w.mergeCustom();app.w.openRoutine(k);app.w.startRoutine(id);
    expect(app.ev("steps[stepi].id")).toBe(id);await app.espera(320);app.calma();};
  const paso=app=>[app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")];
  /* el porque y lo que se puede hacer, en «Más» (HU-83); la linea de ayuda de la serie dice lo mismo y lleva ahi */
  const porque=app=>app.masTexto(".qwhy"),techo=app=>[...app.mas().querySelectorAll(".techo button")].map(txt),
    enMas=(app,t)=>{app.abreMas();return boton(app,t,"#masBody");};
  const registra=async(app,r)=>{if(r!=null)app.ev("curReps="+r);app.w.renderStep(true);await app.espera(320);app.calma();const i=app.ev("stepi");
    app.$("#guided .gbtn.go").click();await app.hasta(()=>app.$("#guided .ring.rest")||app.ev("stepi")!==i,3000,"el descanso o el paso siguiente");
    if(app.$("#guided .ring.rest"))app.w.skipRest();app.calma();};
  const deshaz=async app=>{await app.espera(620);expect(!!app.$("#toast.show .tact")).toBe(true);app.$("#toast .tact").click();await app.espera(620);};
  async function exportar(app){const n=app.w.__descargas.length;app.w.exportData();
    await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");return app.w.__descargas[n].texto;}
  async function importar(app,t){app.sembrar({});app.reiniciarMemoria();
    app.w.importData({files:[new app.w.File([t],"copia.json",{type:"application/json"})],value:"copia.json"});await app.cargo();await app.espera(60);}
  const sinSitio=async(app,fn)=>{const S=app.w.Storage.prototype,orig=S.setItem;
    S.setItem=function(){throw new app.w.DOMException("sin espacio","QuotaExceededError");};try{await fn();}finally{S.setItem=orig;}};

  escenario("Casa · qué sigue cuando ya no se puede subir más (HU-40)",Fixtures.largo(F.vacio),()=>{
    const CAMBIA="Cambiar a Flexiones de pecho",BANDA="Cambié de banda",SERIE="Una serie más, si quieres";
    test("dos sesiones de 12 flexiones en la pared: el porqué nombra la variante y el botón la deja en la rutina; Deshacer la devuelve",async app=>{
      await abre(app,llenas(A,FP,2,12),A,FP);
      expect(porque(app)).toContain("Ya dominas este: prueba Flexiones de pecho");expect(techo(app)).toEqual([CAMBIA]);
      expect(app.texto("#guided .gayuda")).toContain("Ya dominas este: prueba Flexiones de pecho");
      const antes=app.w.effList(A);
      enMas(app,CAMBIA).click();
      expect(app.leer("rp_swaps")).toEqual({[A]:{[FP]:FX}});
      expect(paso(app)).toEqual([FX,1]);expect(app.w.effList(A)).toEqual(antes.map(x=>x===FP?FX:x));
      /* solo esta rutina, y lo hecho con el de antes sigue ahi */
      expect(app.w.effList("salud_equilibrio")).toContain(FP);expect(app.leer("rp_logs")[FP]).toHaveLength(2);
      await deshaz(app);
      expect((app.leer("rp_swaps")||{})[A]||{}).toEqual({});expect(paso(app)).toEqual([FP,1]);expect(app.w.effList(A)).toEqual(antes);
      /* y la rutina lo muestra al volver a ella */
      await app.espera(320);enMas(app,CAMBIA).click();app.w.openRoutine(A);
      expect(!!app.$('#routine .ex[data-ex="'+FX+'"]')).toBe(true);expect(!!app.$('#routine .ex[data-ex="'+FP+'"]')).toBe(false);
      app.reiniciarMemoria();});
    test("lo que llega nuevo a una rutina de casa empieza ligero, nunca en 10 kg por mancuerna, y con un consejo de casa",async app=>{
      const W=app.w,R=app.ev("ROUTINES"),EX=app.ev("EX"),casa=Object.keys(R).filter(k=>R[k].group==="Casa");
      const va=(k,id,prefs)=>{app.reiniciarMemoria();app.sembrar(Object.assign(F.vacio(),{rp_prefs:prefs}));return W.suggestLoad(id,k).w;};
      expect(va(B,RIN,{goal:"salud"})).toBe(2);expect(va(B,RIN,{goal:"salud",pesosDB:[1,2,3]})).toBe(2);
      ["salud","masa"].forEach(goal=>casa.forEach(k=>[].concat(...Object.values(R[k].swaps)).filter(id=>EX[id].load===true)
        .forEach(id=>expect([k,id,va(k,id,{goal})<=3]).toEqual([k,id,true]))));
      /* en el gimnasio y con masa no se sabe: por elegir (HU-101) */
      expect([va(GT,RIN,{goal:"masa"}),va("postura_completa",RIN,{goal:"masa"}),va("postura_completa",RIN,{goal:"salud"})]).toEqual([null,null,1]);
      await abre(app,llenas(B,RB,2,12),B,RB);[...app.abreMas().querySelectorAll(".techo .exact")].find(b=>/^Cambiar a/.test(b.textContent.trim())).click();
      expect(paso(app)).toEqual([RIN,1]);expect(app.ev("curW")).toBe(2);
      await abre(app,llenas(A,FP,2,12),A,FP);enMas(app,CAMBIA).click();
      expect(app.masTexto(".coachtip")).toBe(EX[FX].coachCasa);expect(EX[FX].coachCasa).not.toMatch(/press|hack/);app.reiniciarMemoria();});
    test("la variante más difícil no pide menos peso del que ya se movía",async app=>{
      const SS="sentadilla_silla",GO="sentadilla_goblet",va=(w,prefs)=>{app.reiniciarMemoria();
        app.sembrar(Object.assign(F.vacio(),{rp_prefs:Object.assign({goal:"salud"},prefs),rp_logs:w==null?{}:{[SS]:[reg(2,A,[12,12],w)]}}));return app.w.suggestLoad(GO,A).w;};
      expect([va(null),va(0),va(3),va(3,{pesosDB:[1,2,3]}),va(4,{pesosDB:[1,2,3]})]).toEqual([2,2,3,3,3]);app.reiniciarMemoria();});
    test("con la serie temporal del radar en marcha no se ofrece otra, que la volvería fija; ni en un calentamiento",async app=>{
      const con=until=>Object.assign({rp_swaps:{[GT]:{remo_maquina:RI}}},until?{rp_doses:{[GT]:{[RI]:{sets:6,until}}}}:{});
      await abre(app,llenas(GT,RI,5,12,"masa",con(null)),GT,RI);expect(techo(app)).toEqual([SERIE]);
      await abre(app,llenas(GT,RI,5,12,"masa",con(F.fecha(-20))),GT,RI);expect(techo(app)).toEqual([]);
      expect(app.leer("rp_doses")[GT][RI]).toEqual({sets:6,until:F.fecha(-20)});
      /* ni si hoy se hacen menos a proposito: en la version corta se repetia sin fin */
      const D=llenas(GT,RI,5,12,"masa",con(null))();app.reiniciarMemoria();app.sembrar(D);app.w.mergeCustom();app.w.openRoutine(GT);
      const m=Math.max(...app.w.opcionesRecorte(GT).map(x=>x.min));expect(app.w.ponRecorte(GT,m)).toBe(true);
      const s=app.leer("rp_session");s.recorte.series[RI]=2;s.recorte.quitar=s.recorte.quitar.filter(x=>x!=="remo_maquina");localStorage.setItem("rp_session",JSON.stringify(s));
      app.w.startRoutine(RI);expect(paso(app)).toEqual([RI,1]);expect(app.w.doseHoy(GT,RI).sets).toBe(2);expect(techo(app)).toEqual([]);
      const R=app.ev("ROUTINES");let n=0;Object.keys(R).filter(k=>/^gym_/.test(k)).forEach(k=>R[k].warm.forEach(id=>{n++;
        expect([k,id,!!app.w.escalon(k,id,app.w.dose(k,id)).serie]).toEqual([k,id,false]);}));expect(n).toBeGreaterThan(3);app.reiniciarMemoria();});
    test("la variante que pide un aparato desmarcado en «Tu material» no se propone",async app=>{
      await abre(app,llenas(B,RB,2,12,"salud"),B,RB);const p=app.leer("rp_prefs");
      app.w.localStorage.setItem("rp_prefs",JSON.stringify(Object.assign(p,{equipo:["banda","silla","wall"]})));app.reiniciarMemoria();
      await abre(app,()=>Object.assign(llenas(B,RB,2,12,"salud")(),{rp_prefs:p}),B,RB);
      expect(techo(app)).toEqual([BANDA]);expect(porque(app)).toContain("Usa una banda más dura");app.reiniciarMemoria();});
    test("el toque doble en «Cambiar a…» no llega a la pantalla nueva: ni registra ni vuelve a cambiar",async app=>{
      await abre(app,llenas(A,FP,2,12),A,FP);const b=enMas(app,CAMBIA);app.quieto();const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      b.click();const d=app.doc.elementFromPoint(x,y);if(d)d.click();app.$("#guided .gbtn.go").click();
      expect(paso(app)).toEqual([FX,1]);expect((app.leer("rp_session")||{log:{}}).log[FX]).toBe(undefined);
      expect(app.leer("rp_swaps")).toEqual({[A]:{[FP]:FX}});app.reiniciarMemoria();});
    test("«Cambié de banda» guarda la fecha y vuelve al mínimo; Deshacer deja la propuesta como estaba",async app=>{
      await abre(app,llenas(B,RB,2,12),B,RB);
      expect(porque(app)).toContain("Usa una banda más dura");expect(techo(app)[0]).toBe(BANDA);expect(techo(app)[1]).toMatch(/^Cambiar a Remo inclinado/);
      enMas(app,BANDA).click();
      expect(app.leer("rp_prefs").banda).toEqual({[RB]:HOY});expect(app.leer("rp_prefs").goal).toBe("salud");
      expect(app.texto("#lr")).toBe("8");expect(porque(app)).toContain("Banda nueva: empieza en 8 repeticiones");expect(techo(app)).toEqual([]);
      await deshaz(app);
      expect(app.leer("rp_prefs").banda).toBe(undefined);expect(app.texto("#lr")).toBe("12");expect(techo(app)).toHaveLength(2);
      /* otra vez, y se hace: la proxima parte de lo de hoy, no de los 12 */
      await app.espera(320);enMas(app,BANDA).click();await app.espera(320);
      await registra(app,9);await registra(app,9);app.w.finish();
      expect(app.leer("rp_logs")[RB]).toHaveLength(3);expect(app.w.todayTarget(B,RB).reps).toBe(10);app.reiniciarMemoria();});
    test("si ese día ya hay una sesión guardada, fue con la banda de antes: también se ignora",async app=>{
      const D=llenas(B,RB,2,12)();D.rp_logs[RB].push(Object.assign(reg(0,B,[12,12]),{t:Date.now()-6e4}));
      await abre(app,D,B,RB);enMas(app,BANDA).click();expect(app.texto("#lr")).toBe("8");
      /* pero lo que se hace ese mismo dia con la nueva cuenta: la proxima parte de
         ahi, y la sobrecarga no lo compara con los 12 de la otra */
      const ob=()=>app.w.overloadIndex(7).detalle.filter(x=>x.id===RB),p=app.leer("rp_prefs");
      await app.espera(320);await registra(app,9);await registra(app,9);app.w.finish();
      expect(app.leer("rp_logs")[RB]).toHaveLength(4);expect(app.leer("rp_logs")[RB][3].date).toBe(HOY);
      expect(app.w.todayTarget(B,RB).reps).toBe(10);expect(ob()).toEqual([]);
      /* sin el cambio de banda, esas mismas sesiones si se comparan */
      app.w.ponBanda(RB,"");expect(ob()).toHaveLength(1);
      /* y la copia lo conserva */
      app.w.localStorage.setItem("rp_prefs",JSON.stringify(p));await importar(app,await exportar(app));
      expect(app.leer("rp_prefs")).toEqual(p);expect(app.w.todayTarget(B,RB).reps).toBe(10);app.reiniciarMemoria();});
    test("la banda nueva de un registro sin hora: los del mismo día que ya estaban, con la de antes",async app=>{
      const D=llenas(B,RB,2,12)(),r=reg(0,B,[12,12]);delete r.t;D.rp_logs[RB].push(r);
      await abre(app,D,B,RB);enMas(app,BANDA).click();expect(app.texto("#lr")).toBe("8");
      await app.espera(320);await registra(app,9);await registra(app,9);app.w.finish();expect(app.w.todayTarget(B,RB).reps).toBe(10);app.reiniciarMemoria();});
    test("empezada la serie, los botones se van: con lo de hoy a medias no se cambia de banda ni de ejercicio",async app=>{
      await abre(app,llenas(B,RB,2,12),B,RB);await registra(app,12);
      expect(paso(app)).toEqual([RB,2]);expect(techo(app)).toEqual([]);app.reiniciarMemoria();});
    test("en masa y sin más escalones, una serie más, opcional y una sola vez; se quita con «Volver a las sugeridas»",async app=>{
      /* en el puesto del remo en maquina hace sus 5 (HU-101) */
      const sw={rp_swaps:{[GT]:{remo_maquina:RI}}};await abre(app,llenas(GT,RI,5,12,"masa",sw),GT,RI);
      expect(techo(app)).toEqual([SERIE]);const n=()=>app.ev("steps.filter(s=>s.id==='"+RI+"').length");expect(n()).toBe(5);
      enMas(app,SERIE).click();
      expect(app.leer("rp_doses")).toEqual({[GT]:{[RI]:{sets:6}}});expect(n()).toBe(6);expect(paso(app)).toEqual([RI,1]);expect(techo(app)).toEqual([]);
      await app.espera(320);enMas(app,"Volver a las sugeridas · 5").click();expect(app.leer("rp_doses")).toEqual({});expect(techo(app)).toEqual([SERIE]);
      /* en salud, nada que pulsar: el logro */
      await abre(app,llenas(GT,RI,5,12,"salud",sw),GT,RI);
      expect(techo(app)).toEqual([]);expect(porque(app)).toContain("Estás en tu techo con este material: mantenerlo ya es el objetivo");app.reiniciarMemoria();});
    test("una variante que no haces no sale ni en el texto ni en el botón",async app=>{
      const ex=id=>({rp_excluidos:{[id]:{date:F.fecha(3),motivo:"perfil"}}});
      await abre(app,llenas(B,RB,2,12,"salud",ex(RIN)),B,RB);expect(techo(app)).toEqual([BANDA]);
      await abre(app,llenas(A,FP,2,12,"salud",ex(FX)),A,FP);expect(techo(app)).toEqual([]);expect(porque(app)).not.toContain("Flexiones de pecho");app.reiniciarMemoria();});
    test("con el teléfono lleno no cambia nada y lo dice",async app=>{
      for(const [k,id,b] of [[A,FP,CAMBIA],[B,RB,BANDA]]){await abre(app,llenas(k,id,2,12),k,id);const antes=app.foto();
        const bt=enMas(app,b);await sinSitio(app,async()=>{bt.click();});
        expect(app.foto()).toEqual(antes);expect(app.texto("#toast")).toContain("No cupo en el teléfono");expect(paso(app)).toEqual([id,1]);}
      app.reiniciarMemoria();});
    test("exportar → importar conserva rp_prefs.banda, y al volver la propuesta es la misma",async app=>{
      app.reiniciarMemoria();app.sembrar(llenas(B,RB,2,12,"salud"));app.w.ponBanda(RB,F.fecha(1));const p=app.leer("rp_prefs"),t=app.w.todayTarget(B,RB);
      expect(p.banda).toEqual({[RB]:F.fecha(1)});
      const c=await exportar(app);await importar(app,c);
      expect(app.leer("rp_prefs")).toEqual(p);expect(app.w.todayTarget(B,RB)).toEqual(t);expect(t.reps).toBe(8);});
    test("los botones se tocan bien a 320 px y con la letra al 200 %: 44 px de alto, sin salirse",async app=>{
      const fr=app.frame,w=fr.style.width;
      try{fr.style.width="320px";await abre(app,llenas(B,RB,2,12),B,RB);
        for(const z of ["","200%"]){app.doc.documentElement.style.fontSize=z;await app.espera(60);
          const l=app.abreMas().querySelectorAll(".techo button");expect(l.length).toBeGreaterThan(1);l.forEach(b=>{const r=b.getBoundingClientRect();
            expect({[z+txt(b)]:r.height>=43.5&&r.left>=0&&r.right<=320.5}).toEqual({[z+txt(b)]:true});});
          expect(app.doc.documentElement.scrollWidth<=320).toBe(true);}
      }finally{app.doc.documentElement.style.fontSize="";fr.style.width=w;app.reiniciarMemoria();}});
  });

  const Q="salud_equilibrio",EQ="equilibrio_unipodal",CUELLO="cuello_rostro";
  /* HU-93: lo que pide el criterio de entrenador. Los sostenes no registran
     series, asi que no suman en Progreso (HU-46) */
  escenario("Casa · equilibrio las tres veces, y lo que cuenta en Progreso",F.madre,()=>{
    test("las tres rutinas de Casa llevan equilibrio, con su porqué, al acabar de calentar y sin pasar de 30 minutos",app=>{
      app.sembrar(F.vacio());app.reiniciarMemoria();const R=app.ev("ROUTINES");["salud_fuerza_a","salud_fuerza_b",Q].forEach(k=>{
        const r=R[k],i=r.list.indexOf(EQ);expect([k,i===r.warm.length,!!r.why[EQ],app.w.estMinutes(k)<=30]).toEqual([k,true,true,true]);});});
    test("ningún ejercicio de fuerza del programa ni de sus cambios se queda sin músculo en Progreso",app=>{
      const R=app.ev("ROUTINES"),E=app.ev("EX"),M=app.ev("MUSC"),faltan={};
      ["gym_empuje","gym_tiron","gym_pierna","salud_fuerza_a","salud_fuerza_b",Q].forEach(k=>{const r=R[k];
        r.list.concat([].concat.apply([],Object.values(r.swaps||{})),r.extras||[]).forEach(id=>{if(E[id].load&&E[id].type.indexOf("hold")<0&&(r.warm||[]).indexOf(id)<0&&!M[id])faltan[id]=1;});});
      expect(Object.keys(faltan)).toEqual([]);});
  });
  const holds=(app,id)=>(app.leer("rp_holds")||{})[id];
  const inicia=app=>{app.calma();app.$("#startT").click();expect(app.ev("tId")).not.toBe(null);};
  /* quedan ms de cuenta */
  const quedan=(app,ms)=>app.ev("tEnds=Date.now()+"+ms);
  const sigue=(app,i)=>app.hasta(()=>app.$("#guided .ring.rest")||app.ev("stepi")!==i||app.$("#guided .done"),3000,"el paso siguiente");
  const acaba=async app=>{const i=app.ev("stepi");quedan(app,-1);await sigue(app,i);};
  const para=async(app,seg)=>{const i=app.ev("stepi"),T=app.ev("steps[stepi].seconds");app.calma();quedan(app,(T-seg)*1000);app.$("#pareT").click();await sigue(app,i);};
  /* una sesion entera de EQ en Q: cada numero, los segundos de un lado (null, todo) */
  const hazEq=async(app,l)=>{app.w.openRoutine(Q);app.w.startRoutine(EQ);
    for(const x of l){if(app.$("#guided .ring.rest"))app.w.skipRest();if(app.ev("tId")==null)inicia(app);if(x==null)await acaba(app);else await para(app,x);}
    app.w.clearTimer();};
  const eq=(n,sec,ok,q)=>Array.from({length:q||4},(_,i)=>({date:F.fecha(n),sec:sec,ok:ok!==false,side:i%2?"der":"izq"}));
  const conHolds=(h,extra)=>()=>Object.assign(F.vacio(),{rp_holds:h},extra||{});
  const errores=app=>app.w.__errores?app.w.__errores.length:0;

  escenario("Casa · los sostenes, lo que aguantas de verdad (HU-41)",F.vacio,()=>{
    test("terminar un sostén guarda los segundos y ok; «Paré antes» a los 22 guarda 22 y no ok",async app=>{
      await abre(app,F.vacio,Q,"caminata_granjero");expect(app.ev("steps[stepi].seconds")).toBe(30);expect(!!app.$("#pareT")).toBe(false);
      inicia(app);expect(app.texto("#guided .gpie")).toBe("Paré antes");await acaba(app);
      expect(holds(app,"caminata_granjero")).toEqual([{date:HOY,sec:30,ok:true}]);
      expect(app.texto("#guided")).toContain("Aguanté todo · 30 s");
      app.w.skipRest();inicia(app);await para(app,22);
      expect(holds(app,"caminata_granjero")).toEqual([{date:HOY,sec:30,ok:true},{date:HOY,sec:22,ok:false}]);
      expect(app.leer("rp_logs")).toEqual(null);app.reiniciarMemoria();});
    test("por lados: guarda cuál, y tras parar el izquierdo el derecho arranca solo, con su «Paré antes»",async app=>{
      await abre(app,F.vacio,Q,EQ);inicia(app);await para(app,12);
      expect(app.ev("steps[stepi].side")).toBe("der");expect(app.ev("tId")).not.toBe(null);expect([app.texto("#tu"),app.texto("#guided .gpie")]).toEqual(["Cambia de lado","Paré antes"]);
      expect(app.texto("#guided")).toContain("Hoy: 12 s");await acaba(app);
      expect(holds(app,EQ)).toEqual([{date:HOY,sec:12,ok:false,side:"izq"},{date:HOY,sec:20,ok:true,side:"der"}]);app.reiniciarMemoria();});
    test("nunca hay más de 60 por ejercicio: se van los más viejos",async app=>{
      const v=[];for(let n=40;n>10;n--)v.push(...eq(n,20,true,2));
      await abre(app,conHolds({[EQ]:v}),Q,EQ);expect(v).toHaveLength(60);inicia(app);await para(app,9);
      const a=holds(app,EQ);expect(a).toHaveLength(60);expect(a[59].sec).toBe(9);expect(a.slice(0,59)).toEqual(v.slice(1));app.reiniciarMemoria();});
    test("los toques dobles: el de «Iniciar» no para la cuenta y el de «Paré antes» no salta el descanso",async app=>{
      await abre(app,F.vacio,Q,"caminata_granjero");inicia(app);await app.espera(200);app.$("#pareT").click();app.$("#pareT").click();
      expect(app.ev("tId")).not.toBe(null);expect(holds(app,"caminata_granjero")).toBe(undefined);
      await app.espera(1500);quedan(app,8000);app.$("#pareT").click();
      expect(!!app.$("#guided .ring.rest")).toBe(true);app.$("#guided .gpie .gbtn").click();await app.espera(200);app.$("#guided .gpie .gbtn").click();
      expect(!!app.$("#guided .ring.rest")).toBe(true);expect(holds(app,"caminata_granjero")).toHaveLength(1);
      /* y quien toca justo cuando el izquierdo acaba solo no para el derecho en 0 */
      await abre(app,F.vacio,Q,EQ);inicia(app);await acaba(app);app.$("#pareT").click();
      expect(app.ev("[steps[stepi].side,!!tId]")).toEqual(["der",true]);expect(holds(app,EQ)).toHaveLength(1);app.reiniciarMemoria();});
    test("parar antes del primer segundo vuelve a «Iniciar» sin anotar; y con la cuenta ya agotada, es que aguantó",async app=>{
      await abre(app,F.vacio,Q,EQ);inicia(app);app.calma();quedan(app,19800);app.$("#pareT").click();
      expect(app.ev("[steps[stepi].side,tId]")).toEqual(["izq",null]);expect(!!app.$("#startT")).toBe(true);expect(app.leer("rp_holds")).toBe(null);
      await app.espera(800);inicia(app);app.calma();app.ev("tEnds=Date.now()-5");app.$("#pareT").click();
      expect(holds(app,EQ)).toEqual([{date:HOY,sec:20,ok:true,side:"izq"}]);app.reiniciarMemoria();});
    test("repetir uno con la flecha lo sustituye, también tras recargar; no añade otro",async app=>{
      await abre(app,conHolds({[EQ]:eq(3,20)}),Q,EQ);inicia(app);await para(app,8);await para(app,9);
      expect(holds(app,EQ).slice(4).map(h=>h.sec)).toEqual([8,9]);
      app.reiniciarMemoria();app.w.openRoutine(Q);app.w.startRoutine(EQ);await app.espera(320);app.calma();
      expect(app.ev("stepi>0&&steps[stepi].side")).toBe("izq");inicia(app);await acaba(app);
      expect(holds(app,EQ).slice(4).map(h=>[h.side,h.sec,h.ok])).toEqual([["izq",20,true],["der",9,false]]);
      expect(holds(app,EQ).slice(0,4)).toEqual(eq(3,20));app.reiniciarMemoria();});
    test("al repetir uno anterior, el descanso dice el que se acaba de hacer y no el último de la lista",async app=>{
      const CG="caminata_granjero",dice=app=>app.texto("#guided .nextup");
      await abre(app,F.vacio,Q,CG);inicia(app);await para(app,22);expect(dice(app)).toBe("Paré antes · 22 s");
      app.w.skipRest();inicia(app);await acaba(app);if(app.$("#guided .ring.rest"))expect(dice(app)).toBe("Aguanté todo · 30 s");
      app.w.clearTimer();app.w.startRoutine(CG);await app.espera(320);app.calma();
      app.ev("stepi=steps.findIndex(s=>s.id==='"+CG+"');renderStep()");inicia(app);await para(app,17);
      expect(holds(app,CG).map(h=>h.sec)).toEqual([17,30]);expect(dice(app)).toBe("Paré antes · 17 s");
      /* y si no cupo, no dice el de otra serie */
      app.w.skipRest();app.ev("stepi=steps.findIndex(s=>s.id==='"+CG+"');renderStep()");app.w.localStorage.setItem("rp_session",
        JSON.stringify(Object.assign(app.leer("rp_session"),{holds:{[CG]:[1]}})));
      inicia(app);await sinSitio(app,async()=>{await para(app,9);});expect(app.texto("#guided")).not.toContain("Aguanté todo");
      app.reiniciarMemoria();});
    test("no son series: ni en el final, ni en el mes, ni en el historial, ni en rp_logs; el final los dice aparte",async app=>{
      app.reiniciarMemoria();app.sembrar(F.vacio());await hazEq(app,[null,12,null,null]);
      const mes=()=>app.w.monthSummary(app.w.histRows(),app.w.loadLogs());
      app.w.finish();const t=app.texto("#guided .done"),h=app.leer("rp_history")[0];
      expect(t).toContain("Aguantaste 4 veces, 3 hasta el final");expect(t).toContain("0series");expect(h.sets).toBe(0);expect(JSON.stringify(h)).not.toContain("hold");
      /* y llegan en orden con lo demas (HU-76): tras las cifras y antes de la semana */
      const fin=app.$$("#guided .done .finin"),n=fin.map(e=>+e.style.getPropertyValue("--i")),q=fin.findIndex(e=>txt(e).indexOf("Aguantaste 4 veces")===0);
      expect(q).toBe(3);expect(n).toEqual(n.slice().sort());expect(n[q+1]).toBeGreaterThan(n[q]);
      expect((app.leer("rp_logs")||{})[EQ]||[]).toEqual(((app.leer("rp_logs")||{})[EQ]||[]).filter(r=>!r.sets||!r.sets.length));
      const m=mes();expect(JSON.stringify(m)).toBe((()=>{const g=app.leer("rp_holds");app.w.localStorage.removeItem("rp_holds");const s=JSON.stringify(mes());app.w.localStorage.setItem("rp_holds",JSON.stringify(g));return s;})());
      /* uno solo, en singular; y sin sostenes, nada */
      app.reiniciarMemoria();app.sembrar(F.vacio());app.w.openRoutine(Q);app.w.startRoutine("piernas_pared");inicia(app);await acaba(app);app.w.finish();
      expect(app.texto("#guided .done")).toContain("Aguantaste 1 vez, hasta el final");
      /* HU-98: todos, se dice que fue hasta el final; ninguno, el tiempo, que «0 completos» sonaba a fracaso */
      const cierre=async l=>{app.reiniciarMemoria();app.sembrar(F.vacio());await hazEq(app,l);app.w.finish();return app.$$("#guided .done .donesub").map(txt)[0];};
      expect(await cierre([null,null,null,null])).toBe("Aguantaste 4 veces, todas hasta el final");expect(await cierre([12,15,10,8])).toBe("Aguantaste 4 veces, 45 segundos en total");
      app.reiniciarMemoria();app.sembrar(F.vacio());app.w.openRoutine(Q);app.w.startRoutine("piernas_pared");inicia(app);await para(app,12);app.w.finish();expect(app.texto("#guided .done .donesub")).toBe("Aguantaste 1 vez, 12 segundos");
      app.reiniciarMemoria();app.sembrar(F.vacio());app.w.openRoutine(Q);app.w.toggleCheck(FP,0);app.w.openFinish();app.w.confirmFinish();
      expect(app.texto("#guided .done")).not.toContain("Aguantaste");app.reiniciarMemoria();});
    test("cerrar con segundos aguantados y ningún ejercicio marcado dice lo que se hizo, no «Nada nuevo que guardar» (HU-103)",async app=>{
      const NO=" No se anota como entreno porque no quedó ningún ejercicio marcado.",fin=()=>app.$$("#guided .done .mut").map(txt);
      await abre(app,F.vacio,Q,EQ);inicia(app);await para(app,12);await para(app,9);const h=JSON.stringify(holds(app,EQ));expect(holds(app,EQ)).toHaveLength(2);
      /* la hoja de finalizar, lo mismo */
      app.w.openFinish();expect(app.texto("#finBody")).toContain("Aguantaste 2 veces, 21 segundos en total, y queda guardado.");expect(app.texto("#finBody")).not.toContain("Todavía no has registrado nada");app.w.cierraHoja("finov");
      app.w.finish();expect(fin()).toEqual(["Aguantaste 2 veces, 21 segundos en total, y queda guardado."+NO]);
      expect(app.texto("#guided")).not.toMatch(/Nada nuevo|Completada/);expect(JSON.stringify(holds(app,EQ))).toBe(h);expect(app.leer("rp_history")||[]).toEqual([]);
      await abre(app,F.vacio,Q,EQ);inicia(app);await acaba(app);app.w.finish();expect(fin()).toEqual(["Aguantaste 1 vez, hasta el final, y queda guardado."+NO]);
      /* lo de otra rutina, o lo de otro dia, no es de esta */
      await abre(app,conHolds({[EQ]:eq(3,20)}),Q,EQ);app.w.finish();expect(fin()[0]).toContain("Nada nuevo que guardar");app.reiniciarMemoria();});
    test("«sostén» y «sostenes», que aquí son ropa interior, no salen en ningún texto de la app (HU-98)",async()=>{
      /* el del codigo cambia de nombre en cada version: lo dice la pagina */
      const cod=/<script src="(app-[\w.-]+\.js)"/.exec(await fetch("../index.html",{cache:"no-store"}).then(r=>r.text()))[1];
      for(const f of ["index.html",cod,"biblioteca.js","anatomia.js","entrenador.js","sw.js","manifest.webmanifest"]){const t=await fetch("../"+f,{cache:"no-store"}).then(r=>r.text());expect([f,t.length>500]).toEqual([f,true]);
        /* los comentarios del codigo no los lee nadie en la app */
        expect([f,t.replace(/\/\*[^]*?\*\//g,"").replace(/<!--[^]*?-->/g,"").match(/.{0,40}\bsost[eé]n(es)?(?![a-zá-ú]).{0,40}/gi)]).toEqual([f,null]);}});
    test("el temporizador dice «La última vez» si la hay, solo la última sesión, y nada si no",async app=>{
      await abre(app,F.vacio,Q,EQ);expect(app.masTexto()).not.toContain("La última vez");expect(app.texto("#guided .stage")).not.toContain("Hoy:");
      await abre(app,conHolds({caminata_granjero:[{date:F.fecha(9),sec:11,ok:false},{date:F.fecha(2),sec:30,ok:true},{date:F.fecha(2),sec:30,ok:true},{date:F.fecha(2),sec:22,ok:false}]}),Q,"caminata_granjero");
      expect(app.masTexto(".last")).toBe("La última vez: 30 s · 30 s · 22 s");app.reiniciarMemoria();});
    test("equilibrio: con dos sesiones aguantando todo sube 5 s; con una, a medias o parando antes, no",async app=>{
      const T=()=>[app.w.dose(Q,EQ).holdSec,app.w.dose(Q,EQ).nivel],caso=async(h,l,d)=>{app.reiniciarMemoria();app.sembrar(conHolds(h?{[EQ]:h}:{},d?{rp_doses:{[Q]:{[EQ]:d}}}:{}));await hazEq(app,l);app.w.finish();return T();};
      const todo=[null,null,null,null];
      expect(await caso(null,todo)).toEqual([20,0]);
      expect(await caso(eq(3,20),todo)).toEqual([25,0]);expect(app.leer("rp_doses")).toEqual({[Q]:{[EQ]:{holdSec:25}}});
      expect(app.texto("#guided .done")).toContain("Equilibrio a una pierna: la próxima, 25 s");
      expect(await caso(eq(3,20),[null,null])).toEqual([20,0]);
      expect(await caso(eq(3,20),[null,null,19,null])).toEqual([20,0]);
      expect(await caso(eq(6,20).concat(eq(3,15,false)),todo)).toEqual([20,0]);
      /* la otra se dejo a la mitad: lo que hizo lo aguanto, pero no es todo */
      expect(await caso(eq(3,20,true,2),todo)).toEqual([20,0]);
      /* recien subido: las de 20 ya no valen para subir otra vez */
      expect(await caso(eq(3,20),todo,{holdSec:25})).toEqual([25,0]);
      /* con las series que la persona se puso, y sin tocarlas */
      expect(await caso(eq(3,20,true,6),todo.concat([null,null]),{sets:3})).toEqual([25,0]);expect(app.w.dose(Q,EQ).sets).toBe(3);app.reiniciarMemoria();});
    test("equilibrio: «Aguantaste todo dos sesiones» solo si fue así, y no con un tiempo guardado a mano o de antes",async app=>{
      const DOS="Aguantaste todo dos entrenos",ve=async(h,sec)=>{await abre(app,conHolds(h?{[EQ]:h}:{},{rp_doses:{[Q]:{[EQ]:{holdSec:sec}}}}),Q,EQ);
        expect(app.ev("steps[stepi].seconds")).toBe(sec);return app.texto("#guided .stage");};
      const si=eq(5,20).concat(eq(3,20));
      expect(await ve(null,30)).not.toContain(DOS);expect(await ve(eq(3,20),25)).not.toContain(DOS);
      expect(await ve(eq(5,20).concat(eq(3,12,false)),25)).not.toContain(DOS);expect(await ve(eq(5,20).concat(eq(3,20,true,2)),25)).not.toContain(DOS);
      expect(await ve(si,40)).not.toContain(DOS);
      expect(await ve(si,25)).toContain(DOS+": ahora 25 s");
      /* y tras una sesion al tiempo nuevo, aguantada o no, sigue siendo por aquello */
      expect(await ve(si.concat(eq(1,11,false)),25)).toContain(DOS+": ahora 25 s");
      expect(await ve(si.concat(eq(1,25)),25)).toContain(DOS+": ahora 25 s");
      /* la que sube la app al cerrar, tambien */
      app.reiniciarMemoria();app.sembrar(conHolds({[EQ]:eq(3,20)}));await hazEq(app,[null,null,null,null]);app.w.finish();
      app.reiniciarMemoria();app.w.openRoutine(Q);app.w.startRoutine(EQ);expect(app.texto("#guided .stage")).toContain(DOS+": ahora 25 s");app.reiniciarMemoria();});
    test("equilibrio en semana de descarga: con la mitad de series el tiempo no sube, y al volver esos días no cortan las dos seguidas",async app=>{
      const caso=async(h,d,l)=>{app.reiniciarMemoria();app.sembrar(conHolds({[EQ]:h},{rp_deload:d}));await hazEq(app,l);app.w.finish();return app.w.dose(Q,EQ).holdSec;};
      const viva={from:F.fecha(2),to:F.fecha(-4)},pasada={from:F.fecha(9),to:F.fecha(3)},todo=[null,null,null,null];
      expect(await caso(eq(4,20),viva,[null,null])).toBe(20);expect(app.leer("rp_doses")).toBe(null);
      expect(await caso(eq(12,20).concat(eq(5,20,true,2)),pasada,todo)).toBe(25);app.reiniciarMemoria();});
    test("equilibrio: de 45 s pasa a ojos cerrados con 20 s, lo dice, y en el último escalón se queda",async app=>{
      const T=()=>[app.w.dose(Q,EQ).holdSec,app.w.dose(Q,EQ).nivel],pon=(sec,d)=>{app.reiniciarMemoria();app.sembrar(conHolds({[EQ]:eq(3,sec)},{rp_doses:{[Q]:{[EQ]:d}}}));};
      const todo=[null,null,null,null];
      pon(40,{holdSec:40});await hazEq(app,todo);app.w.finish();expect(T()).toEqual([45,0]);
      pon(45,{holdSec:45});await hazEq(app,todo);app.w.finish();expect(T()).toEqual([20,1]);
      expect(app.texto("#guided .done")).toContain("la próxima, 20 s · ojos cerrados");
      expect(app.w.metaOf(app.ev("EX."+EQ),app.w.dose(Q,EQ))).toBe("2 × 20s / lado · ojos cerrados");
      await app.espera(320);app.reiniciarMemoria();app.w.openRoutine(Q);expect(app.texto('#routine .ex[data-ex="'+EQ+'"]')).not.toContain("ajustado");
      pon(20,{holdSec:20,nivel:1});app.w.openRoutine(Q);app.w.startRoutine(EQ);
      expect(app.texto("#guided .setlab")).toBe("Serie 1/2 · Izquierdo · ojos cerrados");expect(app.texto("#guided .stage")).toContain("Ojos cerrados: ten la mano cerca de la pared");
      await hazEq(app,todo);app.w.finish();expect(T()).toEqual([25,1]);
      pon(45,{holdSec:45,nivel:1});await hazEq(app,todo);app.w.finish();expect(T()).toEqual([45,1]);
      /* lo guardado raro vuelve al primero */
      pon(20,{nivel:"length"});expect(T()).toEqual([20,0]);pon(20,{nivel:7});expect(T()).toEqual([20,0]);app.reiniciarMemoria();});
    /* el riesgo de cerrar los ojos es caerse: volver tiene que estar a mano y durar */
    const BAJA="Volver a ojos abiertos",PRUEBA="Probar con ojos cerrados",NIV=app=>[app.w.dose(Q,EQ).holdSec,app.w.dose(Q,EQ).nivel];
    const cerrados=extra=>conHolds({[EQ]:eq(3,20)},{rp_doses:Object.assign({[Q]:{[EQ]:{holdSec:20,nivel:1,sets:2}}},extra||{})});
    test("ojos cerrados: «Volver a ojos abiertos» deja 45 s en la misma serie, hoy y siempre; no sube solo después y Deshacer lo devuelve",async app=>{
      const todo=[null,null,null,null];
      await abre(app,cerrados({cuello_rostro:{[EQ]:{holdSec:35,nivel:1}},[A]:{[EQ]:{sets:3}}}),Q,EQ);
      inicia(app);await acaba(app);app.w.renderStep(true);app.calma();
      expect(app.ev("steps[stepi].side")).toBe("der");expect(!!boton(app,BAJA)).toBe(true);boton(app,BAJA).click();
      expect(app.ev("[steps[stepi].side,steps[stepi].setNo,steps[stepi].seconds]")).toEqual(["der",1,45]);
      expect(NIV(app)).toEqual([45,0]);expect(app.texto("#guided .setlab")).not.toContain("cerrados");expect(app.texto("#guided .gpie")).toContain("Iniciar (45s)");
      expect(app.texto("#guided .stage")).toContain("no sube solo");
      /* en cualquier rutina que lo tuviera asi, y sin tocar lo demas */
      expect(app.leer("rp_doses")).toEqual({[Q]:{[EQ]:{holdSec:45,sets:2,bajo:HOY}},cuello_rostro:{[EQ]:{holdSec:45,bajo:HOY}},[A]:{[EQ]:{sets:3}}});
      /* el segundo toque de uno doble, aunque sea lento, no lo vuelve a subir: hoy no se ofrece */
      expect(app.$$("#guided .techo button")).toHaveLength(0);
      await deshaz(app);expect(NIV(app)).toEqual([20,1]);expect(app.ev("steps[stepi].seconds")).toBe(20);expect(!!boton(app,BAJA)).toBe(true);
      /* dos sesiones llenas a 45 s despues de volver: se queda */
      app.reiniciarMemoria();app.sembrar(conHolds({[EQ]:eq(3,45)},{rp_doses:{[Q]:{[EQ]:{holdSec:45,bajo:F.fecha(4)}}}}));await hazEq(app,todo);app.w.finish();
      expect(NIV(app)).toEqual([45,0]);expect(app.texto("#guided .done")).not.toContain("la próxima");app.reiniciarMemoria();});
    test("ojos cerrados: Deshacer devuelve solo el nivel; las series que se cambiaron con el aviso a la vista se quedan",async app=>{
      await abre(app,cerrados({[A]:{[EQ]:{sets:3}}}),Q,EQ);boton(app,BAJA).click();
      app.w.gAdjSets(1);expect(app.w.dose(Q,EQ).sets).toBe(3);
      app.w.deshaceFoto();expect(app.leer("rp_doses")).toEqual({[Q]:{[EQ]:{holdSec:20,nivel:1,sets:3}},[A]:{[EQ]:{sets:3}}});app.reiniciarMemoria();});
    test("un sostén con algo hecho y luego saltado no cuenta como «saltado» en el final",async app=>{
      await abre(app,cerrados(),Q,EQ);inicia(app);await acaba(app);app.w.guidedSkipExercise();
      const o=app.w.cierraSesion(Q,"guided");expect(o.sal).toBe(0);app.reiniciarMemoria();
      await abre(app,cerrados(),Q,EQ);app.w.guidedSkipExercise();expect(app.w.cierraSesion(Q,"guided").sal).toBe(1);app.reiniciarMemoria();});
    test("ojos cerrados: también con la cuenta en marcha, que se para sin anotar nada; y tras Deshacer en el descanso, el descanso sigue",async app=>{
      await abre(app,cerrados(),Q,EQ);inicia(app);await app.espera(800);expect(!!boton(app,BAJA)).toBe(true);boton(app,BAJA).click();
      expect(app.ev("[tId,steps[stepi].seconds]")).toEqual([null,45]);expect(holds(app,EQ)).toEqual(eq(3,20));expect(!!app.$("#startT")).toBe(true);
      await app.espera(700);inicia(app);app.ev("steps[stepi].restAfter=30");await para(app,9);expect(!!app.$("#guided .ring.rest")).toBe(true);
      app.w.deshaceFoto();expect(!!app.$("#guided .ring.rest")).toBe(true);expect(app.ev("!!tId")).toBe(true);expect(app.ev("steps[stepi+1].seconds")).toBe(20);app.reiniciarMemoria();});
    test("ojos cerrados: al día siguiente se pueden volver a probar, solo si se pide; sin haber vuelto no hay botón",async app=>{
      const D=d=>conHolds({[EQ]:eq(3,45)},{rp_doses:{[Q]:{[EQ]:d}}});
      await abre(app,D({holdSec:45,bajo:F.fecha(1)}),Q,EQ);expect(!!boton(app,PRUEBA)).toBe(true);boton(app,PRUEBA).click();
      expect(app.leer("rp_doses")).toEqual({[Q]:{[EQ]:{holdSec:20,nivel:1}}});expect(app.texto("#guided .stage")).toContain("ten la mano cerca de la pared");
      await deshaz(app);expect(NIV(app)).toEqual([45,0]);
      for(const d of [{holdSec:45},{holdSec:45,bajo:"<b>x</b>"},{holdSec:45,bajo:7}]){await abre(app,D(d),Q,EQ);expect(app.$$("#guided .techo button")).toHaveLength(0);}
      await abre(app,F.vacio,Q,"caminata_granjero");expect(app.$$("#guided .techo button")).toHaveLength(0);
      /* sin sitio no cambia nada, y se dice */
      await abre(app,cerrados(),Q,EQ);await sinSitio(app,async()=>{boton(app,BAJA).click();expect(app.texto("#toast")).toContain("No cupo en el teléfono");});
      expect(NIV(app)).toEqual([20,1]);
      /* y la copia lo lleva */
      app.sembrar(D({holdSec:45,bajo:F.fecha(1)}));const d=app.leer("rp_doses"),c=await exportar(app);await importar(app,c);expect(app.leer("rp_doses")).toEqual(d);app.reiniciarMemoria();});
    test("a los demás cronometrados no les cambia el tiempo, aguanten lo que aguanten",async app=>{
      const EX=app.ev("EX"),t=Object.keys(EX).filter(id=>/^hold/.test(EX[id].type)||EX[id].type==="cardio");
      expect(t.filter(id=>EX[id].progTime)).toEqual([EQ]);expect(t).toHaveLength(12);
      const otros=t.filter(id=>id!==EQ&&EX[id].type!=="cardio"),h={},hoy={};
      otros.forEach(id=>{const lado=EX[id].type==="hold_side",f=(n)=>Array.from({length:EX[id].sets*(lado?2:1)},()=>({date:F.fecha(n),sec:EX[id].holdSec,ok:true}));h[id]=f(3).concat(f(0));hoy[id]=f(0).map((_,i)=>i);});
      app.reiniciarMemoria();app.sembrar(conHolds(h));
      expect(app.w.subeTiempos(Q,{key:Q,date:HOY,holds:hoy})).toEqual([]);expect(app.leer("rp_doses")).toBe(null);app.reiniciarMemoria();});
    test("dos veces el mismo día cuentan como una sesión",async app=>{
      app.reiniciarMemoria();app.sembrar(F.vacio());const todo=[null,null,null,null];await hazEq(app,todo);app.w.finish();await app.espera(320);
      app.reiniciarMemoria();await hazEq(app,todo);app.w.finish();expect(holds(app,EQ)).toHaveLength(8);expect(app.w.dose(Q,EQ).holdSec).toBe(20);app.reiniciarMemoria();});
    test("descartar la sesión se lleva sus sostenes y deja los de antes",async app=>{
      app.reiniciarMemoria();app.sembrar(conHolds({[EQ]:eq(3,20)}));await hazEq(app,[null,7]);expect(holds(app,EQ)).toHaveLength(6);
      app.w.openFinish();app.w.discardSession();
      expect(app.leer("rp_holds")).toEqual({[EQ]:eq(3,20)});expect(app.leer("rp_session")).toBe(null);app.reiniciarMemoria();});
    test("con el teléfono lleno se avisa y la sesión sigue",async app=>{
      await abre(app,F.vacio,Q,"caminata_granjero");inicia(app);
      await sinSitio(app,async()=>{await acaba(app);expect(app.texto("#toast")).toContain("No cupo en el teléfono");});
      expect(!!app.$("#guided .ring.rest")).toBe(true);expect(app.leer("rp_holds")).toBe(null);app.reiniciarMemoria();});
    test("exportar → importar conserva rp_holds y el escalón guardado",async app=>{
      app.reiniciarMemoria();app.sembrar(conHolds({[EQ]:eq(5,45).concat(eq(2,20,false))},{rp_doses:{[Q]:{[EQ]:{holdSec:25,nivel:1}}}}));
      const h=app.leer("rp_holds"),d=app.leer("rp_doses"),c=await exportar(app);await importar(app,c);
      expect(app.leer("rp_holds")).toEqual(h);expect(app.leer("rp_doses")).toEqual(d);expect([app.w.dose(Q,EQ).holdSec,app.w.dose(Q,EQ).nivel]).toEqual([25,1]);
      /* y una que no trae un objeto no pasa la puerta */
      expect([[1],"x",7,{}].map(v=>app.w.formaOK("rp_holds",v))).toEqual([false,false,false,true]);});
    test("un registro raro no rompe la pantalla ni se pinta",async app=>{
      const raro=[null,7,"x",{},{date:HOY},{date:"ayer",sec:5,ok:true},{date:F.fecha(1),sec:"<b>x</b>",ok:true},{date:["2026-01-01"],sec:3},{date:F.fecha(1),sec:-4},{date:F.fecha(1),sec:17,ok:false}];
      for(const h of [{[EQ]:raro},{[EQ]:"x"},{[EQ]:{a:1}},[1],"x",7]){await abre(app,conHolds(h),Q,EQ);
        expect([...app.mas().querySelectorAll(".last")].map(txt).filter(t=>/última vez/.test(t))).toEqual(h[EQ]===raro?["La última vez: 17 s"]:[]);
        inicia(app);await para(app,6);expect(holds(app,EQ).pop()).toEqual({date:HOY,sec:6,ok:false,side:"izq"});app.w.clearTimer();}
      app.reiniciarMemoria();});
    test("con datos de v35, los 12 cronometrados abren con su tiempo de siempre, corren y acaban sin errores",async app=>{
      const EX=app.ev("EX"),R=app.ev("ROUTINES"),t=Object.keys(EX).filter(id=>/^hold/.test(EX[id].type)||EX[id].type==="cardio"),n0=errores(app);
      for(const id of t){const k=Object.keys(R).find(k=>R[k].list.indexOf(id)>=0),D=F.madre();if(!k&&!Object.keys(R).some(k=>(R[k].extras||[]).indexOf(id)>=0))continue;
        const kk=k||Object.keys(R).find(k=>(R[k].extras||[]).indexOf(id)>=0);if(!k)D.rp_extras={[kk]:[id]};delete D.rp_session;delete D.rp_doses;
        await abre(app,()=>D,kk,id);expect({[id]:app.ev("steps[stepi].seconds")}).toEqual({[id]:app.w.progDose(kk,id).holdSec});
        inicia(app);expect({[id]:app.texto("#guided .gpie")}).toEqual({[id]:"Paré antes"});
        await acaba(app);expect({[id]:(holds(app,id)||[]).length}).toEqual({[id]:EX[id].type==="cardio"?0:1});app.w.clearTimer();}
      expect(errores(app)).toBe(n0);app.reiniciarMemoria();});
    /* la caminadora abre cada dia de gimnasio: con la cuenta en marcha no habia forma de darla por hecha */
    test("la caminadora también se para antes: queda hecha y se pasa al siguiente, sin anotar nada; un toque sin querer vuelve a «Iniciar»",async app=>{
      for(const [k,id] of [["gym_empuje","caminadora"],["salud_fuerza_a","marcha_sitio"]]){await abre(app,F.vacio,k,id);const l=app.w.effList(k),sig=l[l.indexOf(id)+1];
        inicia(app);app.calma();quedan(app,app.ev("steps[stepi].seconds")*1000-300);app.$("#pareT").click();
        expect([id,app.ev("steps[stepi].id"),app.ev("tId"),!!app.$("#startT"),app.w.isChecked(k,id)]).toEqual([id,id,null,true,false]);
        /* el segundo toque de «Iniciar» no la para */
        await app.espera(800);inicia(app);app.$("#pareT").click();expect([id,app.ev("tId")!==null]).toEqual([id,true]);
        await para(app,130>app.ev("steps[stepi].seconds")?60:130);
        expect([id,app.ev("steps[stepi].id"),app.w.isChecked(k,id),holds(app,id)]).toEqual([id,sig,true,undefined]);
        expect(!!app.$("#guided .ring.rest")).toBe(false);app.w.clearTimer();}
      app.reiniciarMemoria();});
    test("a 320 px y con la letra al 200 %, «Paré antes» y lo de la última vez caben",async app=>{
      const fr=app.frame,w=fr.style.width;
      try{fr.style.width="320px";await abre(app,conHolds({[EQ]:eq(2,20)},{rp_doses:{[Q]:{[EQ]:{nivel:1}}}}),Q,EQ);inicia(app);
        for(const z of ["","200%"]){app.doc.documentElement.style.fontSize=z;await app.espera(60);app.quieto();const r=app.$("#pareT").getBoundingClientRect();
          expect(r.height>=44&&r.left>=0&&r.right<=320.5&&r.bottom<=app.w.innerHeight+.5).toBe(true);
          app.$$("#guided .stage .last,#guided .stage .qwhy,#guided .setlab").forEach(e=>expect(e.scrollWidth<=e.clientWidth+1).toBe(true));
          expect(app.doc.documentElement.scrollWidth<=320).toBe(true);}
      }finally{app.w.clearTimer();app.doc.documentElement.style.fontSize="";fr.style.width=w;app.reiniciarMemoria();}});
  });

  escenario("Casa · el peso de cada mancuerna y las reps de cada lado (HU-42)",F.vacio,()=>{
    const labs=app=>app.$$("#guided .stepper:not(.sunk) .lab").map(txt),PB="press_banca_db",JP="jalon_pecho",GE="gym_empuje",GI="gym_tiron";
    const propio=x=>Object.assign({name:"Uno mío",type:"reps",sets:2,reps:10,rest:60,load:true,zona:"pecho",eq:"mancuerna",steps:[]},x);
    /* una sesion de ayer de id en k, con estas series */
    const con=(k,id,w,r,extra)=>()=>Object.assign(F.vacio(),{rp_logs:{[id]:[reg(1,k,r,w)]}},extra||{});
    const tab=(app,v)=>app.$('.nav .tab[data-v="'+v+'"]').click();
    /* todo lo que pinta una serie: el guiado antes y despues de registrarla, la
       hoja de fin, los records, el calendario, Progreso y la ficha */
    async function recorre(app,D,k,id,w,r){await abre(app,D,k,id);
      const o={labs:labs(app),previo:app.masTexto(".previo b"),ultima:app.masTexto(".last.tap")};
      if(w!=null)app.ev("curW="+w);
      await registra(app,r);o.hoy=app.texto("#sl_"+id+"_0 .v");
      app.w.openFinish();
      o.fin=app.$$("#finov .setline.fin").filter(f=>txt(f.querySelector(".n"))===app.ev("sinParentesis")(id)).map(f=>txt(f.querySelector(".v")));
      app.$("#finov").classList.remove("show");app.w.finish();o.done=app.$$("#guided .doneprs .r b").map(txt);
      tab(app,"history");const d=app.leer("rp_history")[0].date.split("/");app.w.calPick(d[2]+"-"+d[1]+"-"+d[0]);
      app.$$("#histBody .dayblock .hitem").forEach(h=>h.click());o.dia=app.texto("#histBody");
      tab(app,"progress");app.progreso("ejercicios");o.lista=app.texto('#ejHechos .prrow[data-ex="'+id+'"] .ejd b');
      const f=app.doc.createElement("div");f.innerHTML=app.w.fichaHTML(id,app.w.loadLogs());o.ficha=Array.from(f.querySelectorAll(".fses li b")).map(txt);
      o.curva=txt(f.querySelector(".exprog .cs"));
      app.reiniciarMemoria();tab(app,"home");return o;}

    test("con mancuernas, «Peso · por mancuerna» y «N kg c/u × R» en todo lo que pinta una serie",async app=>{
      const o=await recorre(app,con(GE,PB,20,[8,7]),GE,PB,22.5,8);
      expect(o.labs).toEqual(["Peso · por mancuerna","Reps"]);expect(o.previo).toBe("20 kg c/u × 8");
      expect(o.ultima).toBe("La última vez: 20 kg c/u × 8, 20 kg c/u × 7");
      expect([o.hoy,o.fin,o.done,o.lista]).toEqual(["22,5 kg c/u × 8",["22,5 kg c/u × 8"],["22,5 kg c/u × 8"],"22,5 kg c/u × 8"]);
      expect(o.dia).toContain("22,5 kg c/u × 8");expect(o.curva).toContain("última 22,5 kg c/u × 8");
      expect(o.ficha).toEqual(["22,5 kg c/u × 8","20 kg c/u × 8, 20 kg c/u × 7"]);});
    /* «Peso · Reps» iba en minusculas con mancuernas y en versales con maquina, una serie tras otra */
    test("las etiquetas de la serie se escriben igual con mancuernas, con máquina, por lado y sin peso",async app=>{
      const formas={},EX=app.ev("EX");
      for(const [k,id] of [[GE,PB],["gym_tiron","jalon_pecho"],[GE,"rotacion_externa_db"],["gym_tiron","colgado_escapular"]]){await abre(app,()=>F.vacio(),k,id);const l=app.$$("#guided .logrow .lab");expect([id,l.length]).toEqual([id,EX[id].load===true?2:1]);
        l.forEach(e=>{const c=app.w.getComputedStyle(e),f=[c.textTransform,c.fontWeight,c.letterSpacing,c.fontSize,c.color].join(" ");(formas[f]=formas[f]||[]).push(id+": "+txt(e));});}
      expect([Object.keys(formas).length,JSON.stringify(formas)]).toEqual([1,JSON.stringify(formas)]);expect(Object.keys(formas)[0]).toMatch(/^none /);app.reiniciarMemoria();});
    test("con una sola mancuerna, «Peso (kg)» y sin «c/u»: no hay otra que contar",async app=>{
      const o=await recorre(app,con(A,"sentadilla_goblet",9,[10,10],{rp_extras:{[A]:["sentadilla_goblet"]}}),A,"sentadilla_goblet",9,11);
      expect([o.labs,o.previo,o.ultima,o.hoy,o.fin,o.lista,o.ficha[0]]).toEqual([["Peso (kg)","Reps"],"9 kg × 10","La última vez: 9 kg × 10, 9 kg × 10","9 kg × 11",["9 kg × 11"],"9 kg × 11","9 kg × 11"]);
      expect(o.dia+o.curva).not.toContain("c/u");
      /* el catalogo: las que se hacen con una y las que piden dos, por lo que dicen sus pasos */
      const EX=app.ev("EX"),Z=app.ev("ZONAS"),una=[],dos=[];
      Object.keys(EX).filter(id=>Z[id].eq==="mancuerna"&&EX[id].load===true&&!EX[id].custom).forEach(id=>(app.w.fmtSet({w:5,reps:8},id).indexOf(" c/u")<0?una:dos).push(id));
      expect(una.sort()).toEqual(["curl_concentrado","extension_triceps_db","hip_thrust_db","remo_db","rotacion_externa_db","sentadilla_goblet"]);
      una.forEach(id=>expect([id,/\b(la|una) mancuerna\b/i.test(EX[id].steps.join(" ")),/mancuernas/i.test(EX[id].steps.join(" "))]).toEqual([id,true,false]));
      dos.forEach(id=>expect([id,/\b(la|una) mancuerna\b/i.test(EX[id].steps.join(" ").replace(/una mancuerna (pesada )?en cada mano/gi,""))]).toEqual([id,false]));});
    test("un ejercicio propio con aparato mancuerna, igual; con otro aparato o sin él, «Peso (kg)»",async app=>{
      const ex=x=>({rp_custom:{u_a:propio(x)},rp_extras:{[A]:["u_a"]}}),va=x=>recorre(app,con(A,"u_a",9,[10,10],ex(x)),A,"u_a",9,11);
      let o=await va({});
      expect([o.labs,o.previo,o.hoy,o.lista,o.ficha[0]]).toEqual([["Peso · por mancuerna","Reps"],"9 kg c/u × 10","9 kg c/u × 11","9 kg c/u × 11","9 kg c/u × 11"]);
      o=await va({type:"reps_side"});
      expect([o.labs,o.previo,o.hoy]).toEqual([["Peso · por mancuerna","Reps por lado"],"9 kg c/u × 10 por lado","9 kg c/u × 11 por lado"]);
      for(const eq of ["maquina",""]){o=await va({eq:eq});
        expect([eq,o.labs,o.previo,o.hoy]).toEqual([eq,["Peso (kg)","Reps"],"9 kg × 10","9 kg × 11"]);}});
    test("a un lado, «Reps por lado» y «por lado» en cada serie, con carga y sin ella",async app=>{
      const EX=app.ev("EX"),R=app.ev("ROUTINES"),Z=app.ev("ZONAS"),l=Object.keys(EX).filter(id=>EX[id].type==="reps_side"&&!EX[id].custom),
        UNA=["curl_concentrado","remo_db","rotacion_externa_db"];
      expect(l.some(id=>EX[id].load===true)&&l.some(id=>EX[id].load!==true)).toBe(true);
      for(const id of l){const k=Object.keys(R).find(k=>R[k].list.indexOf(id)>=0)||A,c=EX[id].load===true,m=Z[id].eq==="mancuerna"&&UNA.indexOf(id)<0;
        await abre(app,con(k,id,c?6:0,[10],R[k].list.indexOf(id)<0?{rp_extras:{[k]:[id]}}:{}),k,id);
        /* los de calentar no registran series: ya lo decian debajo de la cifra */
        if(!labs(app).length){expect(app.texto("#guided .target")).toContain("por cada lado");continue;}
        expect([id,labs(app),app.masTexto(".previo b")]).toEqual([id,(c?[m?"Peso · por mancuerna":"Peso (kg)"]:[]).concat("Reps por lado"),
          (c?"6 kg"+(m?" c/u":"")+" × 10":"10 reps")+" por lado"]);
        app.w.clearTimer();}
      const o=await recorre(app,con(B,"zancadas_db",6,[10],{rp_extras:{[B]:["zancadas_db"]}}),B,"zancadas_db",6,1);
      expect([o.hoy,o.fin,o.lista]).toEqual(["6 kg c/u × 1 por lado",["6 kg c/u × 1 por lado"],"6 kg c/u × 1 por lado"]);
      expect(app.w.fmtSet({w:0,reps:1},"bird_dog")).toBe("1 rep por lado");app.reiniciarMemoria();});
    test("en máquinas y con el peso del cuerpo, los textos de siempre; y una sola repetición es «1 rep»",async app=>{
      const o=await recorre(app,con(GI,JP,50,[12,11]),GI,JP,52.5,12);
      expect([o.labs,o.previo,o.ultima,o.hoy,o.done,o.lista]).toEqual([["Peso (kg)","Reps"],"50 kg × 12","La última vez: 50 kg × 12, 50 kg × 11","52,5 kg × 12",["52,5 kg × 12"],"52,5 kg × 12"]);
      const p=await recorre(app,con(A,FP,0,[8,1]),A,FP,null,9);
      expect([p.labs,p.previo,p.ultima,p.hoy,p.lista,p.ficha[1]]).toEqual([["Repeticiones"],"8 reps","La última vez: 8 reps, 1 rep","9 reps","9 reps","8 reps, 1 rep"]);
      /* y el catalogo entero: lo que no es de mancuerna ni de un lado se escribe como antes */
      const EX=app.ev("EX"),Z=app.ev("ZONAS"),antes=(x,e)=>(e.load!==false&&x.w>0)?app.w.fmtC(x.w)+" kg × "+x.reps:x.reps+" reps";let n=0;
      Object.keys(EX).filter(id=>(Z[id]||{}).eq!=="mancuerna"&&EX[id].type!=="reps_side").forEach(id=>{n++;
        [{w:22.5,reps:8},{w:0,reps:12}].forEach(x=>expect([id,app.w.fmtSet(x,id)]).toEqual([id,antes(x,EX[id])]));});
      expect(n).toBeGreaterThan(40);});
    /* todo lo que venia de la biblioteca decia «por mancuerna», tambien la copa, la pesa rusa y el disco */
    test("lo de la biblioteca que se hace con una sola mancuerna, disco o pesa rusa no dice «por mancuerna»; lo de dos, sí",async app=>{
      app.reiniciarMemoria();app.sembrar(F.vacio);await app.w.bibCarga();
      const UNA=("dumbbell-glute-bridge dumbbell-side-bend dumbbell-skull-crusher dumbbell-sumo-squat heel-elevated-goblet-squat kettlebell-romanian-deadlift kettlebell-swing plate-front-raise single-arm-dumbbell-tricep-extension "
        +"one-arm-dumbbell-bench-press one-arm-dumbbell-preacher-curl one-arm-dumbbell-shoulder-press dumbbell-pullover seated-one-leg-calf-raise "
        +"single-dumbbell-skullcrusher torso-twist-stretch tricep-kickback weighted-crunch weighted-push-up weighted-russian-twist").split(" "),
        L=app.w.BIB.filter(b=>b.eq==="mancuerna"&&!b.yaEs),una=[];expect(L.length).toBeGreaterThan(30);
      L.forEach(b=>{const x=app.w.creaEjercicio({fig:b.s,de:"gym_empuje"}),id=typeof x==="string"?x:x.id;if(!app.w.porMancuerna(id))una.push(b.s);
        expect([b.s,app.w.fmtSet({w:10,reps:8},id,true).indexOf("c/u")>=0]).toEqual([b.s,UNA.indexOf(b.s)<0]);});
      expect(una.sort()).toEqual(UNA.slice().sort());
      /* uno propio, por como lo llamo la persona */
      [["Remo a una mano con mancuerna",false],["Curl con mancuernas",true],["Press con mancuerna",true],["Sentadilla con pesa rusa",false]].forEach(([n,dos])=>{
        const x=app.w.creaEjercicio({name:n,eq:"mancuerna",de:"gym_empuje"}),id=typeof x==="string"?x:x.id;expect([n,app.w.porMancuerna(id)]).toEqual([n,dos]);});
      app.reiniciarMemoria();});
    test("los kg movidos se cuentan igual: lo anotado por las repeticiones, sin doblar por mancuerna ni por lado",app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);const L=app.leer("rp_logs"),Z=app.ev("ZONAS"),m={};let db=0;
      Object.keys(L).forEach(id=>L[id].forEach(r=>(r.sets||[]).forEach(x=>{const v=(x.w||0)*(x.reps||0);
        if(v){m[r.date]=(m[r.date]||0)+v;if(Z[id]&&Z[id].eq==="mancuerna")db++;}})));
      expect(db).toBeGreaterThan(0);
      expect(app.w.volumeByDate().map(x=>[x.date,Math.round(x.v*100)])).toEqual(Object.keys(m).sort().map(d=>[d,Math.round(m[d]*100)]));
      /* y en la sesion de hoy: 20 × 10 con dos mancuernas y 6 × 10 a cada lado son 260 */
      const D=F.vacio(),t=Date.now();D.rp_session={v:1,key:B,date:HOY,startedAt:t-6e4,lastAt:t,stepi:0,src:"guided",
        log:{peso_muerto_rumano_db:[{w:20,reps:10,t:t}],remo_db:[{w:6,reps:10,t:t}]}};
      app.reiniciarMemoria();app.sembrar(D);expect(app.w.sessStats(B).vol).toBe(260);app.reiniciarMemoria();});
    test("a 320 px y con la letra al 200 %, las etiquetas y las series caben sin salirse de su caja",async app=>{
      const fr=app.frame,w=fr.style.width,id="zancadas_db";
      try{fr.style.width="320px";await abre(app,con(B,id,122.5,[12,12,12],{rp_extras:{[B]:[id]}}),B,id);
        app.ev("curW=122.5");await registra(app,12);expect(paso(app)).toEqual([id,2]);
        for(const z of ["","130%","200%"]){app.doc.documentElement.style.fontSize=z;await app.espera(60);
          expect(app.doc.documentElement.scrollWidth<=320).toBe(true);
          app.abreMas();await app.espera(320);expect(app.$$("#guided .previo").length+app.$$("#masBody .last.tap").length).toBe(2);
          const mal=app.$$("#guided .stepper .lab,#guided .stepper .lab span,#guided .setline .v,#guided .previo,#guided .previo b,#masBody .last.tap,#masBody .stepper .lab").filter(e=>{
            const r=e.getBoundingClientRect(),c=(e.closest(".stepper,.setline,.previo")||e).getBoundingClientRect();
            return r.left<c.left-.5||r.right>c.right+.5||r.right>320.5||(e.clientWidth>0&&e.scrollWidth>e.clientWidth+1);}).map(e=>z+" "+e.className+" «"+txt(e)+"»");
          expect(mal).toEqual([]);
          /* y las dos cifras, a la misma altura aunque una etiqueta parta; con la letra grande, una
             bajo la otra (HU-98) */
          const y=app.$$("#guided .stepper:not(.sunk) .row").map(e=>e.getBoundingClientRect());expect(y).toHaveLength(2);
          if(!z)expect(Math.abs(y[0].top-y[1].top)).toBeLessThan(2);
          else expect([Math.abs(y[0].left-y[1].left)<1,Math.abs(y[0].width-y[1].width)<1,y[1].top>=y[0].bottom]).toEqual([true,true,true]);await app.cierraMas();}
      }finally{app.doc.documentElement.style.fontSize="";fr.style.width=w;app.reiniciarMemoria();}});
  });

  escenario("Casa · el ejercicio propio, con otros músculos, video y peso para empezar (HU-43)",F.vacio,()=>{
    const GE="gym_empuje",EQUI="salud_equilibrio",ID="aqz-KE_bpKQ",PESOS=[1,2,3,12];
    const propio=x=>Object.assign({name:"Uno mío",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"espalda",eq:"mancuerna",steps:["Uno"]},x);
    /* con: registros de rp_custom, agregados a la rutina k */
    const pon=(app,k,c,prefs)=>{app.reiniciarMemoria();app.sembrar(Object.assign(F.vacio(),{rp_custom:c,rp_extras:{[k]:Object.keys(c)}}));
      if(prefs)app.w.localStorage.setItem("rp_prefs",JSON.stringify(Object.assign(app.leer("rp_prefs")||{},prefs)));app.w.mergeCustom();};
    const tres=(app,id)=>JSON.stringify([app.ev("EX")[id],app.ev("ZONAS")[id],app.ev("MUSC")[id]===undefined?"nada":app.ev("MUSC")[id]]);
    const v=(app,id)=>app.$("#"+id),pon1=(app,id,t)=>{const e=v(app,id);e.value=t;e.dispatchEvent(new app.w.Event("change",{bubbles:true}));};
    const pastilla=(app,t)=>boton(app,t,"#swapBody .cxz"),marcadas=app=>app.$$('#swapBody .cxz .mchip[aria-pressed="true"]').map(txt);
    const nuevo=async(app,k)=>{app.w.openRoutine(k);app.w.openAddEx(k);app.w.openCustomForm(k);await app.espera(80);};
    const guarda=async app=>{app.$("#swapBody .cxf .btn").click();await app.espera(700);};
    const propios=app=>app.leer("rp_custom")||{};
    const limpia=async app=>{if(app.$("#swapov").classList.contains("show")){app.w.history.back();await app.espera(320);}
      const E=app.ev("EX");Object.keys(E).filter(i=>/^u_/.test(i)).forEach(i=>{delete E[i];delete app.ev("ZONAS")[i];delete app.ev("MUSC")[i];});app.reiniciarMemoria();};

    test("espalda y, además, bíceps: cuenta 1 y 0,5 en la semana, y el mapa y la ficha lo dicen",async app=>{
      pon(app,GE,{u_a:propio({zonasS:["biceps"]}),u_b:propio({zona:"pecho",zonasS:["core","triceps","delt_anterior"]}),u_c:propio({zona:"",zonasS:["biceps"]})});
      const M=app.ev("MUSC"),Z=app.ev("ZONAS");
      expect(M.u_a).toEqual({espalda:1,biceps:.5});expect(Z.u_a).toEqual({p:["espalda"],s:["biceps"],eq:"mancuerna"});
      /* el core no lleva cuenta de series: se pinta y no suma, como de principal */
      expect(M.u_b).toEqual({pecho:1,delt_anterior:.5,triceps:.5});expect(Z.u_b.s.slice().sort()).toEqual(["core","delt_anterior","triceps"]);
      expect([M.u_c,Z.u_c.p]).toEqual([{biceps:.5},[]]);
      expect(app.w.muscleSets(HOY,HOY,{u_a:[reg(0,GE,[10,10,10,10],5)]})).toEqual({espalda:4,biceps:2});
      const f=app.doc.createElement("div");f.innerHTML=app.w.panelZona("u_a");expect(txt(f)).toMatch(/B[ií]ceps/);
      await limpia(app);});
    test("los propios de v35, sin esos campos: las mismas entradas; la primera propuesta, la de cualquiera de esa rutina (HU-101)",async app=>{
      /* mergeCustom tal como era en v35: la referencia */
      const antes=c=>{const hold=c.type==="hold"||c.type==="hold_side",G=app.ev("MUSCGOAL");
        return JSON.stringify([{name:c.name||"Ejercicio propio",tag:"propio",type:c.type||"reps",sets:c.sets||3,
          reps:hold?undefined:(c.reps||10),holdSec:hold?(c.holdSec||30):undefined,rest:c.rest!=null?c.rest:60,load:!!c.load,unit:"kg",custom:true,del:!!c.del,
          steps:(c.steps&&c.steps.length)?c.steps:["Ejercicio creado por ti. Si quieres, edítalo y apunta aquí los pasos."]},
          {p:c.zona?[c.zona]:[],s:[],eq:c.eq||""},c.zona&&G[c.zona]!=null?{[c.zona]:1}:"nada"]);};
      const C={u_1:propio({}),u_2:propio({zona:"core",eq:""}),u_3:propio({zona:"",load:false}),u_4:{name:"Plancha mía",type:"hold",sets:2,rest:0,holdSec:45,load:false,zona:"core",eq:"",steps:[]},
        u_5:{},u_6:propio({del:true}),u_7:propio({zona:"cuadriceps",eq:"maquina",type:"reps_side"})};
      /* eran 10 kg en todas: en el gimnasio se elige, y en casa, el arranque ligero de esa rutina */
      const LIG={[GE]:null,[A]:2,[EQUI]:1};
      for(const k of [GE,A,EQUI]){pon(app,k,C);Object.keys(C).forEach(id=>expect([id,tres(app,id)]).toEqual([id,antes(C[id])]));
        ["u_1","u_2","u_7"].forEach(id=>expect([k,id,app.w.suggestLoad(id,k).w]).toEqual([k,id,LIG[k]]));
        ["u_3","u_5"].forEach(id=>expect([k,id,app.w.suggestLoad(id,k).w]).toEqual([k,id,0]));}
      /* con la lista de mancuernas, en casa la mas ligera; en el gimnasio, tampoco */
      pon(app,A,C,{pesosDB:PESOS});expect([app.w.suggestLoad("u_1",A).w,app.w.suggestLoad("u_1",GE).w,app.w.suggestLoad("u_7",GE).w]).toEqual([1,null,null]);
      await limpia(app);});
    test("el formulario guarda los tres, y la ficha abre el reproductor de youtube-nocookie",async app=>{
      app.reiniciarMemoria();app.sembrar(F.vacio());await nuevo(app,A);
      expect(app.texto("#cx_otros")).toBe("(opcional)");expect(app.$("#swapBody .cxz").open).toBe(false);
      pon1(app,"cx_name","Uno mío");pon1(app,"cx_eq","mancuerna");
      app.$("#swapBody .cxz").open=true;pastilla(app,"Espalda").click();pastilla(app,"Bíceps").click();pastilla(app,"Tríceps").click();pastilla(app,"Tríceps").click();
      expect(marcadas(app)).toEqual(["Espalda","Bíceps"]);expect(app.texto("#cx_otros")).toBe("· Espalda, Bíceps");
      /* lo que pasa a ser el principal sale de los otros: no cuenta dos veces */
      pon1(app,"cx_zona","espalda");
      expect(marcadas(app)).toEqual(["Bíceps"]);expect(pastilla(app,"Espalda").getClientRects()).toHaveLength(0);
      pon1(app,"cx_kg","2,5");pon1(app,"cx_video","Mira: https://www.youtube.com/watch?app=desktop&v="+ID+"&t=30s");
      await guarda(app);
      const id=Object.keys(propios(app))[0],c=propios(app)[id];
      expect(Object.keys(propios(app))).toHaveLength(1);expect(app.w.puestosFijos(A).filter(x=>x.id===id)).toHaveLength(1);
      expect([c.zona,c.zonasS,c.video,c.startKg]).toEqual(["espalda",["biceps"],ID,2.5]);
      expect(JSON.stringify(c)).not.toContain("youtube");
      expect(app.ev("MUSC")[id]).toEqual({espalda:1,biceps:.5});
      app.w.openRoutine(A);app.w.startRoutine(id);await app.espera(320);app.calma();
      expect(app.ev("steps[stepi].id")).toBe(id);expect(app.ev("curW")).toBe(2.5);
      /* se apunta lo que pide el reproductor sin salir a la red */
      const embed=app.w.embed;let pide=null;app.abreMas().querySelector(".exinfo").open=true;app.w.embed=v=>{pide=embed(v);return "about:blank";};
      app.$("#masBody .exinfo .vbtn").click();app.w.embed=embed;
      const u=new URL(pide);expect([u.protocol,u.host,u.pathname]).toEqual(["https:","www.youtube-nocookie.com","/embed/"+ID]);
      expect(app.$("#gvid").classList.contains("show")).toBe(true);expect(app.$("#gvid").classList.contains("vert")).toBe(false);
      expect(app.$("#masBody .exinfo .ytlink").getAttribute("href")).toBe("https://www.youtube.com/watch?v="+ID);
      expect(app.$$("#gvid iframe")).toHaveLength(1);app.$("#masBody .exinfo .vbtn").click();expect(app.$$("#gvid iframe")).toHaveLength(0);
      await limpia(app);});
    test("de un enlace de YouTube solo queda el identificador; de lo demás, nada",app=>{
      const f=app.w.idVideo;
      ["https://www.youtube.com/watch?v="+ID,"http://youtube.com/watch?v="+ID+"#x","youtube.com/watch?list=PL1&v="+ID+"&index=2","https://m.youtube.com/watch?v="+ID,"https://music.youtube.com/watch?v="+ID,
        "https://youtu.be/"+ID+"?si=abc","youtu.be/"+ID,"https://www.youtube.com/embed/"+ID,"https://www.youtube-nocookie.com/embed/"+ID+"?rel=0","https://www.youtube.com/live/"+ID,"  HTTPS://YouTu.be/"+ID+" "]
        .forEach(t=>expect([t,f(t)]).toEqual([t,ID]));
      ["https://www.youtube.com/shorts/"+ID,"youtube.com/shorts/"+ID+"?feature=share"].forEach(t=>expect([t,f(t)]).toEqual([t,ID+"|v"]));
      ["",null,"abdominales",ID,"https://vimeo.com/12345678901","https://www.youtube.com/","https://www.youtube.com/@canal","https://www.youtube.com/playlist?list=PL12345678901",
        "https://www.youtube.com/watch?v=corto","https://www.youtube.com/watch?v="+ID+"X","https://www.youtube.com/watch?xv="+ID,"https://youtube.com.malo.example/watch?v="+ID,"https://malo.example/?u=https://youtu.be/"+ID,
        "https://noyoutube.com/watch?v="+ID,"https://youtube.com@malo.example/watch?v="+ID,"javascript:alert(1)//youtu.be/"+ID,"https://youtu.be/\"><img src=x>"].forEach(t=>expect([t,f(t)]).toEqual([t,""]));});
    test("un enlace que no es de YouTube, o un peso que no se entiende, avisa y no guarda nada; corregido, sí",async app=>{
      app.reiniciarMemoria();app.sembrar(F.vacio());await nuevo(app,GE);pon1(app,"cx_name","Uno mío");pon1(app,"cx_zona","pecho");
      const foto=app.foto();
      for(const t of ["https://vimeo.com/12345678901","abdominales"]){pon1(app,"cx_video",t);await guarda(app);
        expect(app.texto("#toast")).toContain("no es de un video de YouTube");expect(app.foto()).toEqual(foto);
        expect(app.$("#swapov").classList.contains("show")).toBe(true);expect(app.doc.activeElement.id).toBe("cx_video");expect(v(app,"cx_name").value).toBe("Uno mío");}
      pon1(app,"cx_video","");
      for(const t of ["dos","-3","501","1,2,3","<b>2</b>"]){pon1(app,"cx_kg",t);await guarda(app);
        expect([t,app.texto("#toast").indexOf("de 0 a 500")>=0,app.doc.activeElement.id]).toEqual([t,true,"cx_kg"]);expect(app.foto()).toEqual(foto);}
      pon1(app,"cx_kg","4 kg");pon1(app,"cx_video","https://youtube.com/shorts/"+ID);await guarda(app);
      const c=Object.values(propios(app));expect(c.map(x=>[x.startKg,x.video])).toEqual([[4,ID+"|v"]]);
      await limpia(app);});
    test("sin nada opcional, el registro no lleva los campos; un toque doble no crea dos ni se sale de la rutina",async app=>{
      app.reiniciarMemoria();app.sembrar(F.vacio());await nuevo(app,GE);pon1(app,"cx_name","Uno mío");pon1(app,"cx_zona","pecho");
      const b=app.$("#swapBody .cxf .btn");b.click();await app.espera(90);b.click();await app.espera(700);
      const c=Object.values(propios(app));expect(c).toHaveLength(1);expect(app.w.puestosFijos(GE).filter(x=>/^u_/.test(x.id))).toHaveLength(1);expect(app.activa()).toBe("routine");
      expect(Object.keys(c[0]).filter(x=>["zonasS","video","startKg"].indexOf(x)>=0)).toEqual([]);await limpia(app);});
    test("si no cabe en la rutina no se crea a medias: lo dice, la hoja sigue y al hacer sitio entra una vez",async app=>{
      app.reiniciarMemoria();app.sembrar(F.vacio());await nuevo(app,GE);pon1(app,"cx_name","Uno mío");pon1(app,"cx_zona","pecho");const antes=app.foto();
      const P=app.w.Storage.prototype,orig=P.setItem;P.setItem=function(k,v){if(k==="rp_rutinas")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{await guarda(app);}finally{P.setItem=orig;}
      expect(app.texto("#toast")).toBe("No cupo en el teléfono: libera espacio y vuelve a intentarlo.");expect(app.foto()).toEqual(antes);
      expect(app.$("#swapov").classList.contains("show")).toBe(true);expect(v(app,"cx_name").value).toBe("Uno mío");expect(Object.keys(app.ev("EX")).filter(i=>/^u_/.test(i))).toEqual([]);
      await guarda(app);expect(app.w.puestosFijos(GE).map(x=>x.id).filter(x=>/^u_/.test(x))).toEqual(Object.keys(propios(app)));expect(Object.keys(propios(app))).toHaveLength(1);
      expect(app.texto("#toast")).toContain("creado y agregado");await limpia(app);});
    test("el peso para empezar solo se pide si lleva peso",async app=>{
      app.reiniciarMemoria();app.sembrar(F.vacio());await nuevo(app,GE);const ve=()=>v(app,"cx_kgl").getClientRects().length>0;
      expect(ve()).toBe(true);v(app,"cx_load").click();expect(ve()).toBe(false);v(app,"cx_load").click();expect(ve()).toBe(true);
      pon1(app,"cx_type","hold");expect(ve()).toBe(false);pon1(app,"cx_type","reps_side");expect(ve()).toBe(true);
      /* lo escrito y luego escondido no se guarda, ni estorba si esta mal */
      pon1(app,"cx_name","Uno mío");pon1(app,"cx_kg","dos");pon1(app,"cx_zona","pecho");pon1(app,"cx_type","hold");await guarda(app);
      const c=Object.values(propios(app));expect(c.map(x=>[x.type,"startKg" in x])).toEqual([["hold",false]]);await limpia(app);});
    test("editar enseña lo guardado, lo conserva y lo puede quitar; a uno de antes no le escribe de dónde salió",async app=>{
      pon(app,A,{u_a:propio({zonasS:["biceps"],video:ID+"|v",startKg:2.5,de:A}),u_v:propio({name:"De antes"})});
      app.w.openRoutine(A);app.w.openEditCustom(A,"u_a");await app.espera(60);
      expect([marcadas(app),app.$("#swapBody .cxz").open,v(app,"cx_video").value,v(app,"cx_kg").value]).toEqual([["Bíceps"],true,"https://youtube.com/shorts/"+ID,"2,5"]);
      const era=propios(app).u_a;await guarda(app);expect(propios(app).u_a).toEqual(era);
      app.w.openEditCustom(A,"u_a");await app.espera(60);pastilla(app,"Bíceps").click();pon1(app,"cx_video","");pon1(app,"cx_kg","");await guarda(app);
      const c=propios(app).u_a;expect([c.zonasS,c.video,c.startKg,c.de]).toEqual([undefined,undefined,undefined,A]);
      expect([app.w.vidInfo("u_a"),app.ev("MUSC").u_a,app.w.suggestLoad("u_a",A).w]).toEqual([null,{espalda:1},2]);
      app.w.openEditCustom(A,"u_v");await app.espera(60);await guarda(app);
      expect("de" in propios(app).u_v).toBe(false);expect(app.w.suggestLoad("u_v",A).w).toBe(2);await limpia(app);});
    test("sin decir el peso, en casa el más ligero que hay o, sin lista, el arranque más bajo de esa rutina; en el gimnasio, por elegir; si lo dices, ese",async app=>{
      const R=app.ev("ROUTINES"),S=app.ev("SECDOSE"),min=k=>Math.min(...Object.values(S[k]||{}).map(x=>x.startKg).filter(x=>x>0));
      const va=(k,x,prefs)=>{pon(app,k,{u_a:propio(Object.assign({de:k},x))},prefs);return app.w.suggestLoad("u_a",k).w;};
      expect([va(A,{},{pesosDB:[3,1,2]}),va(A,{},{pesosDB:PESOS}),va(B,{},{pesosDB:[1.5,4]})]).toEqual([1,1,1.5]);
      /* en el gimnasio no se sabe con cual, haya lista o no (HU-101) */
      expect([va(GE,{},{pesosDB:PESOS}),va(GE,{eq:"maquina"},{pesosDB:PESOS}),va(GE,{}),va(GE,{},{pesosDB:PESOS,material:"gimnasio"})]).toEqual([null,null,null,null]);
      expect([va(A,{}),va(B,{}),va(A,{eq:""})]).toEqual([min(A),min(B),min(A)]);expect(min(A)).toBeGreaterThan(0);
      /* la rutina de equilibrio no declara pesos: el mas bajo de las de casa */
      const casa=Math.min(...Object.keys(R).filter(k=>R[k].group==="Casa").map(min));expect(va(EQUI,{})).toBe(casa);expect(casa).toBeLessThan(10);
      expect([va(A,{startKg:6}),va(GE,{startKg:2},{pesosDB:PESOS}),va(GE,{startKg:12},{pesosDB:PESOS}),va(A,{startKg:0})]).toEqual([6,2,12,0]);
      expect(va(A,{load:false},{pesosDB:PESOS})).toBe(0);
      /* y ya creado desde el formulario, en una rutina de casa con mancuernas desde 1 kg */
      app.reiniciarMemoria();app.sembrar(F.vacio());app.w.localStorage.setItem("rp_prefs",JSON.stringify({pesosDB:[1,2,3]}));
      await nuevo(app,B);pon1(app,"cx_name","Uno mío");pon1(app,"cx_zona","pecho");pon1(app,"cx_eq","mancuerna");await guarda(app);
      const id=Object.keys(propios(app))[0];app.w.startRoutine(id);await app.espera(320);expect(app.ev("curW")).toBe(1);await limpia(app);});
    test("una copia con basura en esos campos no pinta el enlace crudo ni rompe la ficha",async app=>{
      const malos=["https://malo.example/x","https://youtu.be/"+ID,ID+"|v|5",ID+"\" onload=\"x",ID+"\n",[ID],{id:ID},7,true,null,"javascript:1"],c={};
      malos.forEach((m,i)=>{c["u_"+i]=propio({video:m,zonasS:[["biceps"],"biceps","espalda","<b>x</b>",7,null,"constructor"].slice(i%3),startKg:["5",-1,1e9,null,{},[2],true][i%7],de:["<b>",{},"constructor",5][i%4]});});
      c.u_z=propio({zonasS:"biceps"});c.u_y=propio({zonasS:{length:3}});
      const D=Object.assign(F.vacio(),{rp_custom:c,rp_extras:{[GE]:Object.keys(c)}}),S={};Object.keys(D).forEach(k=>{S[k]=JSON.stringify(D[k]);});
      await importar(app,JSON.stringify({_app:"rutina-postura",store:S}));
      expect(Object.keys(app.leer("rp_custom"))).toHaveLength(malos.length+2);
      for(const id of Object.keys(c)){
        expect([id,app.w.vidInfo(id),app.ev("ZONAS")[id].s.filter(z=>z!=="biceps"),app.w.suggestLoad(id,GE).w]).toEqual([id,null,[],null]);}
      app.w.openRoutine(GE);
      for(const id of ["u_0","u_1","u_3","u_6","u_z"]){app.w.startRoutine(id);expect(app.ev("steps[stepi].id")).toBe(id);
        const m=app.mas();expect([id,m.querySelectorAll(".exinfo").length,m.querySelectorAll(".vbtn,.ytlink,#gvid,b b").length+app.$$("#guided b b").length]).toEqual([id,1,0]);
        app.w.openRoutine(GE);app.w.openEditCustom(GE,id);await app.espera(60);expect([id,v(app,"cx_video").value]).toEqual([id,""]);app.w.history.back();await app.espera(320);}
      await limpia(app);});
    test("a 320 px y con la letra al 200 %, el formulario cabe y las pastillas se pulsan bien",async app=>{
      const fr=app.frame,w=fr.style.width;
      try{fr.style.width="320px";app.reiniciarMemoria();app.sembrar(F.vacio());await nuevo(app,A);app.$("#swapBody .cxz").open=true;
        app.$$("#swapBody .cxz .mchip").forEach(b=>b.click());
        for(const z of ["","130%","200%"]){app.doc.documentElement.style.fontSize=z;await app.espera(80);
          expect(app.doc.documentElement.scrollWidth<=320).toBe(true);
          const c=app.$("#swapBody").getBoundingClientRect(),els=app.$$("#swapBody .cxf :is(label,input,select,textarea,summary,button,span)").filter(e=>e.getClientRects().length);
          expect(els.filter(e=>{const r=e.getBoundingClientRect();return r.left<c.left-.5||r.right>c.right+.5||(e.tagName==="BUTTON"&&e.scrollWidth>e.clientWidth+1);}).map(e=>z+" "+e.tagName+" "+txt(e))).toEqual([]);
          const r=app.$$("#swapBody .cxz .mchip,#swapBody .cxz summary").map(e=>e.getBoundingClientRect());
          expect(r.filter(x=>x.height<43.5||x.width<43.5)).toHaveLength(0);
          expect(r.filter((x,i)=>r.some((y,j)=>j>i&&x.left<y.right-.5&&y.left<x.right-.5&&x.top<y.bottom-.5&&y.top<x.bottom-.5))).toHaveLength(0);}
      }finally{app.doc.documentElement.style.fontSize="";fr.style.width=w;await limpia(app);}});
  });
})();
