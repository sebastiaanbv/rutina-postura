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
  const porque=app=>app.texto("#guided .qwhy"),techo=app=>app.$$("#guided .techo button").map(txt);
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

  escenario("Casa · qué sigue cuando ya no se puede subir más (HU-40)",F.vacio,()=>{
    const CAMBIA="Cambiar a Flexiones de pecho",BANDA="Cambié de banda",SERIE="Una serie más, si quieres";
    test("dos sesiones de 12 flexiones en la pared: el porqué nombra la variante y el botón la deja en la rutina; Deshacer la devuelve",async app=>{
      await abre(app,llenas(A,FP,2,12),A,FP);
      expect(porque(app)).toContain("Ya dominas este: prueba Flexiones de pecho");expect(techo(app)).toEqual([CAMBIA]);
      const antes=app.w.effList(A);
      boton(app,CAMBIA).click();
      expect(app.leer("rp_swaps")).toEqual({[A]:{[FP]:FX}});
      expect(paso(app)).toEqual([FX,1]);expect(app.w.effList(A)).toEqual(antes.map(x=>x===FP?FX:x));
      /* solo esta rutina, y lo hecho con el de antes sigue ahi */
      expect(app.w.effList("salud_equilibrio")).toContain(FP);expect(app.leer("rp_logs")[FP]).toHaveLength(2);
      await deshaz(app);
      expect((app.leer("rp_swaps")||{})[A]||{}).toEqual({});expect(paso(app)).toEqual([FP,1]);expect(app.w.effList(A)).toEqual(antes);
      /* y la rutina lo muestra al volver a ella */
      await app.espera(320);boton(app,CAMBIA).click();app.w.openRoutine(A);
      expect(!!app.$('#routine .ex[data-ex="'+FX+'"]')).toBe(true);expect(!!app.$('#routine .ex[data-ex="'+FP+'"]')).toBe(false);
      app.reiniciarMemoria();});
    test("el toque doble en «Cambiar a…» no llega a la pantalla nueva: ni registra ni vuelve a cambiar",async app=>{
      await abre(app,llenas(A,FP,2,12),A,FP);const b=boton(app,CAMBIA),r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      b.click();const d=app.doc.elementFromPoint(x,y);if(d)d.click();app.$("#guided .gbtn.go").click();
      expect(paso(app)).toEqual([FX,1]);expect((app.leer("rp_session")||{log:{}}).log[FX]).toBe(undefined);
      expect(app.leer("rp_swaps")).toEqual({[A]:{[FP]:FX}});app.reiniciarMemoria();});
    test("«Cambié de banda» guarda la fecha y vuelve al mínimo; Deshacer deja la propuesta como estaba",async app=>{
      await abre(app,llenas(B,RB,2,12),B,RB);
      expect(porque(app)).toContain("Usa una banda más dura");expect(techo(app)[0]).toBe(BANDA);expect(techo(app)[1]).toMatch(/^Cambiar a Remo inclinado/);
      boton(app,BANDA).click();
      expect(app.leer("rp_prefs").banda).toEqual({[RB]:HOY});expect(app.leer("rp_prefs").goal).toBe("salud");
      expect(app.texto("#lr")).toBe("8");expect(porque(app)).toContain("Banda nueva: empieza en 8 repeticiones");expect(techo(app)).toEqual([]);
      await deshaz(app);
      expect(app.leer("rp_prefs").banda).toBe(undefined);expect(app.texto("#lr")).toBe("12");expect(techo(app)).toHaveLength(2);
      /* otra vez, y se hace: la proxima parte de lo de hoy, no de los 12 */
      await app.espera(320);boton(app,BANDA).click();await app.espera(320);
      await registra(app,9);await registra(app,9);app.w.finish();
      expect(app.leer("rp_logs")[RB]).toHaveLength(3);expect(app.w.todayTarget(B,RB).reps).toBe(10);app.reiniciarMemoria();});
    test("si ese día ya hay una sesión guardada, fue con la banda de antes: también se ignora",async app=>{
      const D=llenas(B,RB,2,12)();D.rp_logs[RB].push(reg(0,B,[12,12]));
      await abre(app,D,B,RB);boton(app,BANDA).click();
      expect(app.leer("rp_prefs").banda).toEqual({[RB]:F.fecha(-1)});expect(app.texto("#lr")).toBe("8");app.reiniciarMemoria();});
    test("empezada la serie, los botones se van: con lo de hoy a medias no se cambia de banda ni de ejercicio",async app=>{
      await abre(app,llenas(B,RB,2,12),B,RB);await registra(app,12);
      expect(paso(app)).toEqual([RB,2]);expect(techo(app)).toEqual([]);app.reiniciarMemoria();});
    test("en masa y sin más escalones, una serie más, opcional y una sola vez; se quita con «Volver a las sugeridas»",async app=>{
      const sw={rp_swaps:{[GT]:{remo_maquina:RI}}};await abre(app,llenas(GT,RI,3,12,"masa",sw),GT,RI);
      expect(techo(app)).toEqual([SERIE]);const n=()=>app.ev("steps.filter(s=>s.id==='"+RI+"').length");expect(n()).toBe(3);
      boton(app,SERIE).click();
      expect(app.leer("rp_doses")).toEqual({[GT]:{[RI]:{sets:4}}});expect(n()).toBe(4);expect(paso(app)).toEqual([RI,1]);expect(techo(app)).toEqual([]);
      await app.espera(320);boton(app,"Volver a las sugeridas · 3").click();expect(app.leer("rp_doses")).toEqual({});expect(techo(app)).toEqual([SERIE]);
      /* en salud, nada que pulsar: el logro */
      await abre(app,llenas(GT,RI,3,12,"salud",sw),GT,RI);
      expect(techo(app)).toEqual([]);expect(porque(app)).toContain("Estás en tu techo con este material: mantenerlo ya es el objetivo");app.reiniciarMemoria();});
    test("una variante que no haces no sale ni en el texto ni en el botón",async app=>{
      const ex=id=>({rp_excluidos:{[id]:{date:F.fecha(3),motivo:"perfil"}}});
      await abre(app,llenas(B,RB,2,12,"salud",ex(RIN)),B,RB);expect(techo(app)).toEqual([BANDA]);
      await abre(app,llenas(A,FP,2,12,"salud",ex(FX)),A,FP);expect(techo(app)).toEqual([]);expect(porque(app)).not.toContain("Flexiones de pecho");app.reiniciarMemoria();});
    test("con el teléfono lleno no cambia nada y lo dice",async app=>{
      for(const [k,id,b] of [[A,FP,CAMBIA],[B,RB,BANDA]]){await abre(app,llenas(k,id,2,12),k,id);const antes=app.foto();
        await sinSitio(app,async()=>{boton(app,b).click();});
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
          app.$$("#guided .techo button").forEach(b=>{const r=b.getBoundingClientRect();
            expect({[z+txt(b)]:r.height>=43.5&&r.left>=0&&r.right<=320.5}).toEqual({[z+txt(b)]:true});});
          expect(app.doc.documentElement.scrollWidth<=320).toBe(true);}
      }finally{app.doc.documentElement.style.fontSize="";fr.style.width=w;app.reiniciarMemoria();}});
  });

  const Q="salud_equilibrio",EQ="equilibrio_unipodal",CUELLO="cuello_rostro";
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
      expect(app.ev("steps[stepi].side")).toBe("der");expect(app.ev("tId")).not.toBe(null);expect(app.texto("#guided .gpie")).toBe("Paré antes");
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
    test("no son series: ni en el final, ni en el mes, ni en el historial, ni en rp_logs; el final los dice aparte",async app=>{
      app.reiniciarMemoria();app.sembrar(F.vacio());await hazEq(app,[null,12,null,null]);
      const mes=()=>app.w.monthSummary(app.w.histRows(),app.w.loadLogs());
      app.w.finish();const t=app.texto("#guided .done"),h=app.leer("rp_history")[0];
      expect(t).toContain("4 sostenes · 3 completos");expect(t).toContain("0series");expect(h.sets).toBe(0);expect(JSON.stringify(h)).not.toContain("hold");
      expect((app.leer("rp_logs")||{})[EQ]||[]).toEqual(((app.leer("rp_logs")||{})[EQ]||[]).filter(r=>!r.sets||!r.sets.length));
      const m=mes();expect(JSON.stringify(m)).toBe((()=>{const g=app.leer("rp_holds");app.w.localStorage.removeItem("rp_holds");const s=JSON.stringify(mes());app.w.localStorage.setItem("rp_holds",JSON.stringify(g));return s;})());
      /* uno solo, en singular; y sin sostenes, nada */
      app.reiniciarMemoria();app.sembrar(F.vacio());app.w.openRoutine(Q);app.w.startRoutine("piernas_pared");inicia(app);await acaba(app);app.w.finish();
      expect(app.texto("#guided .done")).toContain("1 sostén · 1 completo");
      app.reiniciarMemoria();app.sembrar(F.vacio());app.w.openRoutine(Q);app.w.toggleCheck(FP,0);app.w.openFinish();app.w.confirmFinish();
      expect(app.texto("#guided .done")).not.toContain("sost");app.reiniciarMemoria();});
    test("el temporizador dice «La última vez» si la hay, solo la última sesión, y nada si no",async app=>{
      await abre(app,F.vacio,Q,EQ);expect(app.texto("#guided .stage")).not.toContain("La última vez");expect(app.texto("#guided .stage")).not.toContain("Hoy:");
      await abre(app,conHolds({caminata_granjero:[{date:F.fecha(9),sec:11,ok:false},{date:F.fecha(2),sec:30,ok:true},{date:F.fecha(2),sec:30,ok:true},{date:F.fecha(2),sec:22,ok:false}]}),Q,"caminata_granjero");
      expect(app.$$("#guided .stage .last").map(txt)[0]).toBe("La última vez: 30 s · 30 s · 22 s");app.reiniciarMemoria();});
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
        expect(app.$$("#guided .stage .last").map(txt).filter(t=>/última vez/.test(t))).toEqual(h[EQ]===raro?["La última vez: 17 s"]:[]);
        inicia(app);await para(app,6);expect(holds(app,EQ).pop()).toEqual({date:HOY,sec:6,ok:false,side:"izq"});app.w.clearTimer();}
      app.reiniciarMemoria();});
    test("con datos de v35, los 12 cronometrados abren con su tiempo de siempre, corren y acaban sin errores",async app=>{
      const EX=app.ev("EX"),R=app.ev("ROUTINES"),t=Object.keys(EX).filter(id=>/^hold/.test(EX[id].type)||EX[id].type==="cardio"),n0=errores(app);
      for(const id of t){const k=Object.keys(R).find(k=>R[k].list.indexOf(id)>=0),D=F.madre();if(!k&&!Object.keys(R).some(k=>(R[k].extras||[]).indexOf(id)>=0))continue;
        const kk=k||Object.keys(R).find(k=>(R[k].extras||[]).indexOf(id)>=0);if(!k)D.rp_extras={[kk]:[id]};delete D.rp_session;delete D.rp_doses;
        await abre(app,()=>D,kk,id);expect({[id]:app.ev("steps[stepi].seconds")}).toEqual({[id]:app.w.progDose(kk,id).holdSec});
        inicia(app);expect({[id]:!!app.$("#pareT")}).toEqual({[id]:EX[id].type!=="cardio"});
        if(EX[id].type==="cardio")expect(app.w.getComputedStyle(app.$("#guided .gpie")).display).toBe("none");
        await acaba(app);expect({[id]:(holds(app,id)||[]).length}).toEqual({[id]:EX[id].type==="cardio"?0:1});app.w.clearTimer();}
      expect(errores(app)).toBe(n0);app.reiniciarMemoria();});
    test("a 320 px y con la letra al 200 %, «Paré antes» y lo de la última vez caben",async app=>{
      const fr=app.frame,w=fr.style.width;
      try{fr.style.width="320px";await abre(app,conHolds({[EQ]:eq(2,20)},{rp_doses:{[Q]:{[EQ]:{nivel:1}}}}),Q,EQ);inicia(app);
        for(const z of ["","200%"]){app.doc.documentElement.style.fontSize=z;await app.espera(60);const r=app.$("#pareT").getBoundingClientRect();
          expect(r.height>=44&&r.left>=0&&r.right<=320.5&&r.bottom<=app.w.innerHeight+.5).toBe(true);
          app.$$("#guided .stage .last,#guided .stage .qwhy,#guided .setlab").forEach(e=>expect(e.scrollWidth<=e.clientWidth+1).toBe(true));
          expect(app.doc.documentElement.scrollWidth<=320).toBe(true);}
      }finally{app.w.clearTimer();app.doc.documentElement.style.fontSize="";fr.style.width=w;app.reiniciarMemoria();}});
  });
})();
