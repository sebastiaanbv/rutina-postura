/* HU-104: la ayuda de las dominadas asistidas. La maquina resta peso: menos ayuda
   es progreso. Va en su campo de la serie (a, en kilos, con w en 0) y la leen el
   record, la propuesta, el estancado, la descarga, la curva, la ficha, la copia, la
   hoja de calculo, el dictado y el entrenador. Una serie sin ella es «sin anotar»:
   solo se compara en repeticiones y solo con las que tampoco la traen. */
(function(){
  const F=Fixtures,T="gym_tiron",J="jalon_pecho",U="u_asis",DIP="u_dip",SUP="u_sup",f=F.fecha;
  /* tal como quedo creado desde la biblioteca antes de la v55: sin nada que diga «ayuda» */
  const DE_BIB=(n,s,x)=>Object.assign({name:n,type:"reps",sets:3,reps:10,rest:120,load:false,zona:"espalda",zonasS:["biceps","antebrazo"],eq:"maquina",pat:"traccion_v",fig:s},x),
    PROPIOS={[U]:DE_BIB("Dominadas asistidas en máquina","assisted-pull-up"),[SUP]:DE_BIB("Dominadas supinas asistidas","assisted-chin-up"),
      [DIP]:DE_BIB("Fondos asistidos en máquina","assisted-dip",{zona:"pecho",pat:"empuje_h"})};
  /* una serie: [ayuda o null si no se anoto, reps, reserva] */
  const s=([a,reps,rir])=>Object.assign({w:0,reps:reps,t:1},a==null?{}:{a:a},rir==null?{}:{rir:rir}),
    ses=(n,...l)=>({date:f(n),k:T,t:Date.parse(f(n)+"T17:00:00Z"),sets:l.map(s)}),igual=(n,a,r,rir)=>ses(n,[a,r,rir],[a,r,rir],[a,r,rir]);
  const mete=(app,L,x)=>{app.reiniciarMemoria();
    app.sembrar(JSON.parse(JSON.stringify(Object.assign({rp_custom:PROPIOS,rp_prefs:{goal:"masa"},rp_logs:Array.isArray(L)?{[U]:L}:L||{}},x))));app.w.mergeCustom();};
  const pide=(app,L,x)=>{mete(app,L,x);const t=app.w.todayTarget(T,U);return [t.a==null?null:t.a,t.reps,t.why,t];};
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const toca=(app,el)=>{if(!el)throw new Error("no está el botón");app.ev("sordoT=hojaT=pintadoT=barraT=serieT=-Infinity");el.click();};
  const boton=(app,t,raiz)=>app.$$((raiz||"#guided")+" button").find(b=>txt(b)===t);
  const sinHojas=app=>app.hasta(()=>!app.$(".hoja.show"),3000,"que se cierre la hoja");
  /* el guiado del tirón, abierto en el asistido, que hoy va por el jalón */
  const RELEVO={rp_swaps:{[T]:{[J]:U}}};
  const abre=async(app,L,x)=>{mete(app,L,Object.assign({},RELEVO,x));app.w.openRoutine(T);app.w.startRoutine(U);await app.espera(320);app.calma();};
  const registra=async app=>{const n=(app.ev("sessionLog")[U]||[]).length;toca(app,app.$("#guided .gbtn.go"));await app.hasta(()=>(app.ev("sessionLog")[U]||[]).length>n,2000,"la serie");
    await app.hasta(()=>!app.$("#guided .gbtn.go.done"),2000,"que pase la confirmación");app.calma();};
  const salta=app=>{if(app.$("#rarc")){app.w.skipRest();app.calma();}};
  const escribe=(app,v)=>{app.$("#lw").click();const i=app.$("#numin");i.value=v;i.dispatchEvent(new app.w.Event("input"));i.dispatchEvent(new app.w.Event("blur"));};
  const guardadas=app=>app.leer("rp_session").log[U].map(x=>[x.w,"a" in x?x.a:null,x.reps]);

  /* HU-104 con HU-107: las dos reglas a la vez */
  escenario("Ayuda · con una molestia anotada hoy, y con un cambio en pleno descanso",F.vacio,()=>{
    test("no pide menos ayuda ni más repeticiones que la última vez, y no pierde los kilos; al quitarla, lo de antes",app=>{
      const HOY={rp_pain:{[U]:[f(0)]}},ZONA={rp_pain:{[J]:[f(0)]}},q=(L,x)=>pide(app,L,x).slice(0,3);
      /* rango lleno dos veces: pediria 15; con 9, pediria 10 */
      mete(app,{});const [min,M]=app.w.repRange(U),lleno=[igual(9,20,M),igual(2,20,M)],sube=[igual(2,20,9)];
      expect(q(lleno).slice(0,2)).toEqual([15,min]);expect(q(sube).slice(0,2)).toEqual([20,10]);
      for(const [x,donde] of [[HOY,""],[ZONA," en esa zona"]]){
        expect(q(lleno,x)).toEqual([20,M,"Molestia anotada hoy"+donde+": 20 kg de ayuda × "+M+", sin subir"]);
        expect(q(sube,x)).toEqual([20,9,"Molestia anotada hoy"+donde+": 20 kg de ayuda × 9, sin subir"]);}
      /* sin ayuda ya, y lo que pedia mas ayuda (dos veces por debajo) se queda */
      expect(q([igual(2,0,8)],HOY)).toEqual([0,8,"Molestia anotada hoy: sin ayuda × 8, sin subir"]);
      const dos=[igual(9,20,6),igual(2,20,6)],n=q(dos);expect(n[0]>20).toBe(true);
      /* tras una molestia se pidio una serie menos: con dos llenas, la sesion esta entera */
      const menos=[igual(16,20,M),igual(9,20,M),ses(2,[20,M],[20,M])];expect(q(menos)[0]).toBe(20);expect(q(menos,{rp_pain:{[U]:[f(9)]}}).slice(0,2)).toEqual([15,min]);
      expect(q(dos,HOY)).toEqual([n[0],6,"Molestia anotada hoy: "+app.w.fmtSet({w:0,a:n[0],reps:6},U)+", sin subir"]);app.reiniciarMemoria();});
    test("un cambio en pleno descanso no para el reloj, y lo que sigue se lee con su ayuda",async app=>{
      await abre(app,[igual(2,25,9)]);await registra(app);expect(!!app.$("#rarc")).toBe(true);const fin=app.ev("restEnds"),lee=()=>txt(app.$("#guided .gsig"));expect(lee()).toContain("25 kg de ayuda × 10");
      expect(app.w.ponEnRutina(T,"plancha").ok||app.w.ponEnRutina(T,"flexiones").ok).toBe(true);app.w.repinta();app.calma();
      expect([app.ev("restEnds"),!!app.$("#rarc")]).toEqual([fin,true]);expect(lee()).toContain("25 kg de ayuda × 10");salta(app);
      expect(txt(app.$("#lw"))).toBe("25");app.reiniciarMemoria();});
  });

  escenario("Ayuda · qué ejercicios la llevan y cómo se lee (HU-104)",F.vacio,()=>{
    test("las dos dominadas asistidas de la biblioteca, también las ya creadas y sin tocar sus datos; los fondos asistidos y lo demás, no",app=>{
      mete(app,{});const antes=localStorage.getItem("rp_custom"),EX=app.ev("EX");
      expect([U,SUP,DIP,J,"fondos_paralelas"].map(id=>!!EX[id].ayuda)).toEqual([true,true,false,false,false]);
      expect(localStorage.getItem("rp_custom")).toBe(antes);
      /* quien le puso «Lleva peso» lo lleva como un peso normal: es lo que pidio */
      mete(app,{},{rp_custom:{[U]:Object.assign({},PROPIOS[U],{load:true})}});expect(!!app.ev("EX")[U].ayuda).toBe(false);});
    test("«20 kg de ayuda × 8», «sin ayuda × 8» y, sin anotar, solo las repeticiones; un dato roto es sin anotar",app=>{
      mete(app,{});const l=x=>app.w.fmtSet(x,U);
      expect([{w:0,a:20,reps:8},{w:0,a:12.5,reps:1},{w:0,a:0,reps:8},{w:0,reps:8},{w:0,a:null,reps:8},{w:0,a:"",reps:8},{w:0,a:"x",reps:8},{w:0,a:-5,reps:8},{w:0,a:"20",reps:8}].map(l))
        .toEqual(["20 kg de ayuda × 8","12,5 kg de ayuda × 1","sin ayuda × 8","8 reps","8 reps","8 reps","8 reps","8 reps","20 kg de ayuda × 8"]);
      /* con el peso a la vista (ficha y calendario) y con el ejercicio ya borrado, igual */
      expect(app.w.fmtSet({w:0,a:20,reps:8},U,true)).toBe("20 kg de ayuda × 8");expect(app.w.fmtSet({w:0,a:20,reps:8},"u_ido",true)).toBe("20 kg de ayuda × 8");});
  });

  escenario("Ayuda · en la serie (HU-104)",F.vacio,()=>{
    test("sale con su rótulo y sin elegir, no obliga, y elegida queda en su campo con el peso en 0",async app=>{
      await abre(app,{});
      expect(txt(app.$("#guided .logrow .stepper .lab"))).toBe("Ayuda (kg)");expect([app.texto("#lw"),app.$("#lw").classList.contains("pide")]).toEqual(["—",false]);
      expect(app.$("#lw").getAttribute("aria-label")).toMatch(/^Ayuda: sin anotar/);expect(txt(app.$("#guided .gbtn.go"))).toBe("Registrar serie");
      expect(txt(app.$("#guided .gayuda"))).toMatch(/ayuda/i);
      const b=app.$$("#guided .logrow .stepper .sq").map(x=>x.getAttribute("aria-label"));expect(b.slice(0,2)).toEqual(["Menos ayuda","Más ayuda"]);
      app.$$("#guided .logrow .stepper .sq").forEach(x=>{const r=x.getBoundingClientRect();expect([x.getAttribute("aria-label"),r.width>=44&&r.height>=44]).toEqual([x.getAttribute("aria-label"),true]);});
      await registra(app);expect(guardadas(app)[0][1]).toBe(null);expect("a" in app.leer("rp_session").log[U][0]).toBe(false);salta(app);
      app.$("#lw").click();{const i=app.$("#numin");expect([i.getAttribute("aria-label"),i.getBoundingClientRect().height>=44]).toEqual(["Kilos de ayuda",true]);i.blur();}   /* medía 38: HU-119 */
      escribe(app,"20");expect(app.$("#lw").getAttribute("aria-label")).toMatch(/^Ayuda: 20 kg/);await registra(app);
      expect(guardadas(app)[1].slice(0,2)).toEqual([0,20]);expect(app.texto("#guided .nextup")).toMatch(/· 20 kg de ayuda × \d+$/);salta(app);
      const l=app.$$("#guided .sets .setline .v").map(txt);expect(l[1]).toMatch(/^20 kg de ayuda × \d+$/);expect(l[0]).toMatch(/^\d+ reps$/);
      app.reiniciarMemoria();});
    test("la siguiente serie trae la misma ayuda, − y + van por el salto de la máquina, 0 es «sin ayuda» y vaciarla la deja sin anotar",async app=>{
      await abre(app,[igual(3,20,9)]);expect([app.texto("#lw"),app.texto("#lr")]).toEqual(["20","10"]);
      await registra(app);salta(app);expect(app.texto("#lw")).toBe("20");
      app.w.adjW(-1);expect(app.texto("#lw")).toBe("15");app.w.adjW(1);app.w.adjW(1);expect(app.texto("#lw")).toBe("25");
      for(let i=0;i<7;i++)app.w.adjW(-1);expect(app.texto("#lw")).toBe("0");expect(app.$("#lw").getAttribute("aria-label")).toMatch(/^Ayuda: sin ayuda/);
      await registra(app);salta(app);escribe(app,"");expect(app.texto("#lw")).toBe("—");await registra(app);
      expect(guardadas(app).map(x=>x[1])).toEqual([20,0,null]);
      /* el salto que se dijo de esa maquina */
      app.w.jset("rp_inc",{[U]:7});await abre(app,[igual(3,21,9)],{rp_inc:{[U]:7}});app.w.adjW(-1);expect(app.texto("#lw")).toBe("14");
      expect(!!app.mas("#incchip")).toBe(true);expect(app.mas("#incpick").getAttribute("aria-label")).toMatch(/ayuda/);app.reiniciarMemoria();});
    test("corregir la serie desde el descanso, en su línea y en el calendario; y «usar» copia la de la última vez",async app=>{
      await abre(app,[ses(3,[20,9],[25,8],[25,8])]);await registra(app);salta(app);
      expect(app.texto("#guided .previo")).toContain("25 kg de ayuda × 8");toca(app,app.$("#guided .previo"));expect([app.texto("#lw"),app.texto("#lr")]).toEqual(["25","8"]);
      /* en su linea: cambiarla y vaciarla */
      app.w.editSet(U,"s",-1,0,-1,0);expect([app.$("#se_w").value,app.$("#se_w").getAttribute("aria-label")]).toEqual(["20","Kilos de ayuda"]);
      app.$("#se_w").value="15";app.w.saveSet(U,"s",-1,0,-1);expect(guardadas(app)[0]).toEqual([0,15,10]);
      app.w.editSet(U,"s",-1,0,-1,0);app.$("#se_w").value="";app.w.saveSet(U,"s",-1,0,-1);expect(guardadas(app)[0]).toEqual([0,null,10]);expect("a" in app.leer("rp_session").log[U][0]).toBe(false);
      /* una sin anotar no hereda la ayuda de otra al corregirla */
      await registra(app);toca(app,app.$('#guided [aria-label="Paso anterior"]'));app.calma();toca(app,app.$('#guided [aria-label="Paso anterior"]'));app.calma();
      expect(app.ev("corrige&&corrige.i")).toBe(0);expect(app.texto("#lw")).toBe("—");
      /* en el calendario */
      app.w.openSetEdit(U,0);const c=app.$$("#sefix .sefrow")[0].querySelectorAll("label");expect(txt(c[0])).toBe("ayuda");
      const i=c[0].querySelector("input");expect(i.value).toBe("20");i.value="0";const j=app.$$("#sefix .sefrow")[1].querySelector("label input");j.value="";
      app.w.saveSetEdit(U,0);expect(app.leer("rp_logs")[U][0].sets.map(x=>[x.w,"a" in x?x.a:null,x.reps])).toEqual([[0,0,9],[0,null,8],[0,25,8]]);
      await sinHojas(app);app.reiniciarMemoria();});
    test("no suma ni resta kilos movidos: ni al terminar, ni en el calendario, ni por semana",async app=>{
      await abre(app,[igual(3,20,9)]);escribe(app,"15");await registra(app);
      expect(app.w.sessStats(T).vol).toBe(0);const r=app.w.finishSession(T,"guided");expect([r.summary.vol,r.summary.sets]).toEqual([0,1]);
      expect(app.leer("rp_history")[0].vol).toBe(0);expect(Object.keys(app.w.volumeByDate())).toEqual([]);app.reiniciarMemoria();});
    test("con el jalón ocupado, «Solo hoy» y «Siempre»: las series de su puesto, la ayuda por elegir y lo del jalón intacto",async app=>{
      const JL={[J]:[{date:f(3),k:T,t:1,sets:[{w:50,reps:9,t:1},{w:50,reps:9,t:2}]}]};
      for(const t of ["Solo hoy","Siempre"]){mete(app,JL,{rp_custom:{}});await app.w.bibCarga();app.w.openRoutine(T);app.w.startRoutine(J);await app.espera(320);app.calma();
        const n=app.ev("steps.filter(s=>s.id==='"+J+"').length");
        toca(app,boton(app,"Cambiar ejercicio"));toca(app,app.$('#swapBody [data-bib="assisted-pull-up"]'));await app.espera(60);
        const b=app.$$("#swapBody button").find(x=>txt(x).indexOf(t)===0);if(b)toca(app,b);await sinHojas(app);await app.espera(60);app.calma();
        const id=app.ev("steps[stepi].id");expect([t,/^u_/.test(id),app.ev("steps.filter(s=>s.id==='"+id+"').length"),app.texto("#lw")]).toEqual([t,true,n,"—"]);
        /* 50 kg de jalon no dicen nada de cuanta ayuda hace falta */
        expect(app.texto("#guided .gayuda")).not.toMatch(/50/);
        escribe(app,"20");toca(app,app.$("#guided .gbtn.go"));await app.hasta(()=>(app.ev("sessionLog")[id]||[]).length,2000,"la serie");expect(app.leer("rp_session").log[id][0].a).toBe(20);
        await app.espera(320);app.w.finishSession(T,"guided");expect(app.leer("rp_logs")[id][0].sets[0].a).toBe(20);expect(app.leer("rp_logs")[J]).toEqual(JL[J]);}
      app.reiniciarMemoria();});
  });

  escenario("Ayuda · récords (HU-104)",F.vacio,()=>{
    const listo=(app,L,x)=>{mete(app,L,Object.assign({},RELEVO,x));app.ev('curRoutine="'+T+'"');},pr=(app,a,reps)=>app.w.isPR(U,0,reps,null,a)?app.w.prKind(U,0,reps,null,a):null;
    test("menos ayuda con las mismas repeticiones, o más con la misma, es récord; más ayuda o menos repeticiones, no",app=>{
      listo(app,[igual(3,20,8)]);
      expect([[15,8],[0,8],[20,9],[20,8],[25,8],[25,9],[20,7],[15,5]].map(x=>pr(app,...x))).toEqual(["Menos ayuda","Menos ayuda","Más reps con 20 kg de ayuda",null,null,"Más reps con 25 kg de ayuda",null,"Menos ayuda"]);
      expect(pr(app,20,8)).toBe(null);
      listo(app,[igual(9,10,5),igual(3,0,6)]);expect([pr(app,0,7),pr(app,0,6),pr(app,5,6)]).toEqual(["Más reps sin ayuda",null,null]);});
    test("lo de antes, sin anotar, no es marca de lo que trae ayuda ni al revés; la primera vez que se anota es el punto de partida",app=>{
      listo(app,[igual(9,null,12),igual(6,null,12)]);expect([pr(app,20,8),pr(app,0,8),pr(app,20,20)]).toEqual([null,null,null]);
      expect([pr(app,null,13),pr(app,null,12)]).toEqual(["Más reps",null]);
      listo(app,[igual(9,null,12),igual(6,20,8)]);expect([pr(app,20,9),pr(app,15,8),pr(app,null,12),pr(app,null,13)]).toEqual(["Más reps con 20 kg de ayuda","Menos ayuda",null,"Más reps"]);
      /* una en 0 frente a una sin anotar: ninguna gana a la otra */
      listo(app,[igual(9,null,8)]);expect(pr(app,0,20)).toBe(null);listo(app,[igual(9,0,8)]);expect(pr(app,null,20)).toBe(null);expect(pr(app,0,9)).toBe("Más reps sin ayuda");});
    test("se apunta, se dice y se rehace al corregir la serie, y llega así a la pantalla de fin y a la lista de récords",async app=>{
      await abre(app,[igual(3,20,8)]);escribe(app,"15");app.ev("curReps=8;pintaR()");await registra(app);
      const p=app.leer("rp_session").pr;expect(p.map(x=>[x.a,x.w,x.reps,x.kind,x.lvl])).toEqual([[15,0,8,"Menos ayuda",2]]);
      expect(app.texto("#toast")).toBe("Récord, con menos ayuda: 15 kg de ayuda × 8");salta(app);expect(app.$("#guided .prtag").getAttribute("aria-label")).toBe("Menos ayuda");
      app.w.editSet(U,"s",-1,0,-1,0);app.$("#se_w").value="25";app.w.saveSet(U,"s",-1,0,-1);expect(app.leer("rp_session").pr||[]).toEqual([]);
      app.w.editSet(U,"s",-1,0,-1,0);app.$("#se_w").value="10";app.w.saveSet(U,"s",-1,0,-1);expect(app.leer("rp_session").pr[0].a).toBe(10);
      const o=app.w.cierraSesion(T,"guided");app.w.doneScreen(o,T);app.w.show("guided");expect(app.texto("#guided .doneprs")).toContain("10 kg de ayuda × 8");
      expect(app.w.prFeed(30).filter(x=>x.id===U).map(x=>[x.txt,x.lvl])).toEqual([["10 kg de ayuda × 8",2]]);app.reiniciarMemoria();});
    test("la lista de récords compara cada cual con lo suyo",app=>{
      const l=L=>{mete(app,L);return app.w.prFeed(60).filter(x=>x.id===U).map(x=>[x.date,x.txt]).reverse();};
      expect(l([igual(20,null,12),igual(15,20,8),igual(10,20,10),igual(5,15,8)])).toEqual([[f(10),"+2 reps con 20 kg de ayuda"],[f(5),"15 kg de ayuda × 8"]]);
      expect(l([igual(20,20,8),igual(15,null,12),igual(10,null,14)])).toEqual([[f(10),"14 reps"]]);
      expect(l([igual(20,5,12),igual(15,0,8),igual(10,0,9)])).toEqual([[f(15),"sin ayuda × 8"],[f(10),"+1 rep sin ayuda"]]);});
  });

  escenario("Ayuda · qué toca hoy (HU-104)",F.vacio,()=>{
    test("sube de una en una con la misma ayuda; con el rango lleno propone menos, con el salto de la máquina, y de 5 pasa a sin ayuda",app=>{
      expect(pide(app,[igual(3,20,9)]).slice(0,2)).toEqual([20,10]);expect(pide(app,[igual(3,20,9)])[2]).toBe("La vez pasada 9: hoy 10 con la misma ayuda");
      expect(pide(app,[igual(9,20,8),igual(3,20,9,3)]).slice(0,2)).toEqual([20,11]);
      /* la primera vez, con 3+ quita ayuda ya (HU-112) */
      expect(pide(app,[igual(3,20,9,3)]).slice(0,3)).toEqual([15,8,"Te sobraron 3 o más con 20 kg de ayuda: baja a 15 kg y busca 8"]);
      const n=pide(app,[igual(3,20,12)]);expect(n.slice(0,2)).toEqual([15,8]);expect(n[2]).toContain("15 kg de ayuda");
      expect(pide(app,[igual(3,20,12)],{rp_inc:{[U]:7}}).slice(0,2)).toEqual([14,8]);
      /* llena con mas ayuda en la ultima serie no es llena con la primera */
      expect(pide(app,[ses(3,[20,12],[20,12],[25,12])]).slice(0,2)).toEqual([20,12]);
      const c=pide(app,[igual(3,5,12)]);expect(c.slice(0,2)).toEqual([0,8]);expect(c[2]).toContain("sin ayuda");
      expect(pide(app,[igual(3,0,8)]).slice(0,2)).toEqual([0,9]);
      const u=pide(app,[igual(3,0,12)]);expect(u.slice(0,2)).toEqual([0,12]);expect(u[2]).toMatch(/dominadas normales/);expect(!!u[3].masDificil).toBe(true);
      /* sin peso en ninguna: lo que cambia es la ayuda */
      expect([n,c,u].map(x=>x[3].w)).toEqual([0,0,0]);});
    test("dos veces por debajo del rango, tras un parón, en descarga y con «Más ayuda» propone más; con molestia, la misma",app=>{
      const d=pide(app,[igual(6,15,6),igual(3,15,5)]);expect(d.slice(0,2)).toEqual([20,9]);expect(d[2]).toContain("20 kg de ayuda");
      expect(pide(app,[igual(6,20,6),igual(3,15,5)]).slice(0,2)).toEqual([15,8]);
      expect(pide(app,[igual(25,15,10)]).slice(0,2)).toEqual([20,8]);expect(pide(app,[igual(60,15,10)]).slice(0,2)).toEqual([25,8]);
      const x=pide(app,[igual(3,15,10)],{rp_deload:{from:f(0),to:f(-6),hist:[]}});expect(x.slice(0,2)).toEqual([20,8]);expect(x[2]).toMatch(/^Semana de descarga/);
      const m=pide(app,[igual(3,15,12)],{rp_pain:{[U]:[f(3)]}});expect(m.slice(0,2)).toEqual([15,12]);expect(!!m[3].dolor).toBe(true);
      expect(pide(app,[igual(3,15,10)],{rp_reset:{[U]:{accion:"bajar",a:25,date:f(1),t:Date.now()-864e5}}}).slice(0,2)).toEqual([25,9]);});
    test("en músculo, al límite tampoco se pide una más con la misma ayuda; quitarla al llenar el rango, sí (HU-116)",app=>{
      const l=(...r)=>[ses(3,...r.map(x=>[20,9,x]))],q=x=>[x[0],x[1],x[2],!!x[3].frena];
      expect(q(pide(app,l(1,1,1)))).toEqual([20,9,"Solo te quedaba una más: repite 20 kg de ayuda × 9 hasta que te sobren dos",true]);
      expect(q(pide(app,l(2,2,0)))).toEqual([20,9,"Llegaste al límite: repite 20 kg de ayuda × 9 y deja una o dos sin hacer",true]);
      expect(q(pide(app,l(0,0,0)))).toEqual([20,8,"Llegaste al límite con 9: hoy 20 kg de ayuda × 8 y deja una o dos sin hacer",true]);
      expect(pide(app,l(2,2,1)).slice(0,2)).toEqual([20,10]);
      expect(pide(app,[igual(3,20,12,0)]).slice(0,2)).toEqual([15,8]);
      expect(pide(app,[ses(3,[0,9,0],[0,9,0])])[2]).toBe("Llegaste al límite con 9: hoy sin ayuda × 8 y deja una o dos sin hacer");});
    test("por salud: una vez lleno se repite, dos veces baja la ayuda, y al límite no aprieta",app=>{
      const S={rp_prefs:{goal:"salud"}};expect(pide(app,[igual(3,20,12)],S).slice(0,2)).toEqual([20,12]);expect(pide(app,[igual(6,20,12),igual(3,20,12)],S).slice(0,2)).toEqual([15,8]);
      const t=pide(app,[igual(3,20,9,1)],S);expect(t.slice(0,2)).toEqual([20,9]);expect(!!t[3].mantiene).toBe(true);});
    test("si la última no trae ayuda, se pide como hasta ahora, en repeticiones y sin elegirla; nunca se inventa una",app=>{
      expect(pide(app,[igual(3,null,9)]).slice(0,3)).toEqual([null,10,"La vez pasada 9: hoy 10"]);
      expect(pide(app,[igual(6,20,12),igual(3,null,9)]).slice(0,2)).toEqual([null,10]);
      expect(pide(app,[igual(6,null,12),igual(3,20,8)]).slice(0,2)).toEqual([20,9]);
      const t=pide(app,[igual(3,null,14)]);expect(t[0]).toBe(null);expect(t[2]).toMatch(/ayuda/);
      /* y lo que no es una asistida sigue igual */
      expect(pide(app,[igual(3,null,9)],{rp_custom:PROPIOS})[1]).toBe(10);});
  });

  escenario("Ayuda · Progreso (HU-104)",F.vacio,()=>{
    const mejora=(app,L)=>{mete(app,L);const o=app.w.overloadIndex(7);return [o.total,o.prog];},parado=(app,L,x)=>{mete(app,L,x);return app.w.stalled().filter(y=>y.id===U).map(y=>y.m);};
    test("la progresión: menos ayuda o más repeticiones cuentan; de sin anotar a anotada no se compara",app=>{
      expect(mejora(app,[igual(6,20,8),igual(3,15,8)])).toEqual([1,1]);expect(mejora(app,[igual(6,20,8),igual(3,20,9)])).toEqual([1,1]);
      expect(mejora(app,[igual(6,15,8),igual(3,20,8)])).toEqual([1,0]);expect(mejora(app,[igual(6,5,8),igual(3,0,8)])).toEqual([1,1]);
      expect(mejora(app,[igual(6,null,8),igual(3,0,20)])).toEqual([0,0]);expect(mejora(app,[igual(6,20,8),igual(3,null,20)])).toEqual([0,0]);});
    test("si la vez anterior no llegó al mínimo, la fila de Sobrecarga lo dice en vez de restar la ayuda",app=>{
      const fila=(...l)=>{mete(app,{[U]:l,[J]:[8,1].map(n=>Object.assign(igual(n,null,9),{sets:[{w:50,reps:9}]}))});
        return txt(app.progreso("ejercicios").querySelector('#pgSobreMas .prrow[data-ex="'+U+'"] .ejd b'));},m=app.w.repRange(U)[0];
      expect(fila(igual(6,35,m-1),igual(3,35,m+1))).toBe("↑ Llegaste al mínimo");expect(fila(igual(6,35,m+1),igual(3,30,m+1))).toBe("↑ −5 kg de ayuda");});
    test("estancado: cuatro sesiones sin mejorar entran, y quien baja la ayuda no; la salida es más ayuda, y se deshace",async app=>{
      const L=[igual(18,20,9),igual(13,20,8),igual(8,20,8),igual(3,20,8)];
      expect(parado(app,L)).toEqual(["ay"]);expect(parado(app,[igual(18,20,9),igual(13,20,9),igual(8,15,8),igual(3,10,8)])).toEqual([]);
      expect(parado(app,[igual(18,null,12),igual(13,20,8),igual(8,20,8),igual(3,20,8)])).toEqual([]);
      mete(app,L,RELEVO);app.w.show("progress");const p=app.progreso("resumen"),fila=()=>app.$$("#pgAhora .prrow").find(x=>x.dataset.ex===U);expect(!!fila()).toBe(true);
      const c=()=>txt(app.$("#pgAhora"));expect(c()).not.toMatch(/[Bb]ajar 10|bajar el peso/);
      const b=app.$$("#pgAhora .salidas button").find(x=>txt(x)==="Más ayuda");expect(!!b).toBe(true);toca(app,b);
      expect(app.leer("rp_reset")[U].a).toBe(25);expect(app.texto("#toast")).toContain("la próxima vez, 25 kg de ayuda");expect(c()).toContain("la próxima vez, 25 kg de ayuda");
      expect(app.w.todayTarget(T,U).a).toBe(25);
      toca(app,boton(app,"Deshacer","#toast"));expect(app.leer("rp_reset")).toBeFalsy();app.w.show("home");app.reiniciarMemoria();});
    test("la curva sube al quitar ayuda, dice los kilos sin signo y deja fuera, avisando, lo que no la trae",app=>{
      const L=[igual(40,null,12),igual(30,30,8),igual(20,20,8),igual(10,25,8),igual(3,0,8)];mete(app,L);
      const d=app.w.exSeries(U,"w").data;expect(d.map(x=>x.date)).toEqual([30,20,10,3].map(f));expect(d.map((x,i)=>i&&Math.sign(x.v-d[i-1].v)).slice(1)).toEqual([1,-1,1]);
      const h=app.doc.createElement("div");h.innerHTML=app.w.exChart(U);const t=txt(h);
      expect(h.querySelector("svg").getAttribute("aria-label")).toMatch(/de 30 kg de ayuda .* a 0 kg de ayuda.*la menor ayuda, 0 kg/);expect(t).not.toMatch(/[-−]\d/);
      expect(t).toContain("30 kg menos");expect(!!h.querySelector(".delta.up")).toBe(true);expect(t).toContain("sube cuando usas menos ayuda");expect(t).toMatch(/1 entreno no sale aquí/);
      expect(t).toMatch(/Récord sin ayuda/);expect([...h.querySelectorAll(".mchips:not(.rango) .mchip")].map(txt)).toEqual(["Ayuda","Reps"]);
      app.w.setMetric(U,"reps");h.innerHTML=app.w.exChart(U);expect(txt(h)).toContain("Récord 8 reps");
      /* con una sola con ayuda, la curva de antes no se pierde */
      mete(app,[igual(40,null,8),igual(30,null,12),igual(3,20,8)]);h.innerHTML=app.w.exChart(U);expect(txt(h)).toContain("Récord 12 reps");expect(app.w.exSeries(U,"reps").data).toHaveLength(2);
      /* y sin ninguna, como siempre */
      mete(app,[igual(40,null,8),igual(30,null,12)]);h.innerHTML=app.w.exChart(U);expect(txt(h)).not.toMatch(/ayuda/);expect(txt(h)).toContain("↑ +4");});
    test("la ficha: la menor ayuda, la tabla por repeticiones y ningún 1RM; en la lista, el cambio en 8 semanas",app=>{
      const L=[igual(40,null,12),igual(30,30,10),igual(20,20,8),igual(3,15,8)];mete(app,L);const h=app.doc.createElement("div");h.innerHTML=app.w.fichaHTML(U,app.leer("rp_logs"));const t=txt(h);
      expect(t).toContain("15 kgMenor ayuda");expect(t).not.toMatch(/1RM|Peso máximo|Tu mejor peso/);
      expect([...h.querySelectorAll(".ftabla tbody tr")].map(txt)).toEqual(["815 kg"+app.w.dmLabel(f(3)),"1030 kg"+app.w.dmLabel(f(30))]);expect(txt(h.querySelector(".ftabla caption"))).toBe("Tu menor ayuda por repeticiones");
      expect(txt(h.querySelector(".fses"))).toContain("15 kg de ayuda × 8");
      const c=l=>{mete(app,l);return app.w.cambio8(l);};expect(c(L)).toBe("−15 kg de ayuda en 8 semanas");expect(c([igual(20,5,8),igual(3,0,8)])).toBe("−5 kg de ayuda en 8 semanas");
      expect(c([igual(20,15,8),igual(3,20,8)])).toBe("+5 kg de ayuda en 8 semanas");expect(c([igual(20,20,8),igual(3,20,10)])).toBe("+2 reps en 8 semanas");expect(c([igual(20,null,12),igual(3,20,8)])).toBe("");
      expect(c([igual(20,null,8),igual(3,null,10)])).toBe("+2 reps en 8 semanas");});
    test("de asistida a la dominada con lastre son dos ejercicios: ninguna marca pasa de una a otra",app=>{
      const W="u_lastre",C=Object.assign({},PROPIOS,{[W]:{name:"Dominadas con peso",type:"reps",sets:3,reps:8,rest:150,load:true,bw:true,zona:"espalda",eq:"pullbar",pat:"traccion_v",fig:"weighted-pull-up"}});
      const D={[U]:[igual(20,5,12),igual(10,0,12)],[W]:[{date:f(3),k:T,t:2,sets:[{w:5,reps:6,t:1},{w:5,reps:6,t:2}]}]};mete(app,D,{rp_custom:C,rp_bw:[{date:f(30),kg:70}]});
      expect(app.ev("EX")[W].ayuda).toBeFalsy();expect(app.w.fmtSet({w:5,reps:6},W)).toBe("5 kg × 6");expect(app.w.todayTarget(T,W).w).toBe(5);
      expect(app.w.prFeed(30).map(x=>[x.id,x.txt])).toEqual([[U,"sin ayuda × 12"]]);expect(app.w.puntosFuerza().map(x=>x.id)).not.toContain(U);});
  });

  escenario("Ayuda · copia, hoja de cálculo, dictado y entrenador (HU-104)",F.vacio,()=>{
    test("va y vuelve en la copia, y una de antes entra igual",app=>{
      mete(app,[igual(9,null,12),igual(3,20,8)]);const L=app.leer("rp_logs"),v=app.w.limpia("rp_logs",app.w.sinCodigo(JSON.parse(JSON.stringify(L)),"rp_logs"));expect(v).toEqual(L);
      expect(app.w.formaOK("rp_logs",L)).toBe(true);});
    test("en la hoja de cálculo, columna propia al final, y solo si hay alguna anotada",app=>{
      const l=()=>app.w.seriesCSV().slice(1,-2).split("\r\n");mete(app,[igual(9,null,12),igual(3,20,8),igual(2,0,8)]);const c=l();
      expect(c[0]).toBe("Fecha;Rutina;Ejercicio;Serie;Kg;Reps;Reserva;Seg;Ayuda (kg)");expect([1,4,7].map(i=>c[i].split(";").slice(4))).toEqual([["0","12","","",""],["0","8","","","20"],["0","8","","","0"]]);
      mete(app,[igual(9,null,12)]);expect(l()[0]).toBe("Fecha;Rutina;Ejercicio;Serie;Kg;Reps;Reserva;Seg");});
    test("dictada: «ocho con veinte de ayuda» se guarda en su campo; sin decirla vale, y se puede poner al revisar",app=>{
      mete(app,{},RELEVO);const v=(kg,reps)=>app.w.iaValidaSerie({ejercicio_id:U,peso_kg:kg,reps:reps,segundos:null,rir:null},[U]);
      expect(v(20,8).serie).toEqual({ejercicio_id:U,peso_kg:20,reps:8,segundos:null,rir:null});expect(v(null,8)).toEqual({serie:{ejercicio_id:U,peso_kg:null,reps:8,segundos:null,rir:null}});
      expect(v(900,8).motivo).toMatch(/ayuda/);expect(app.w.iaCatalogo([U,J]).split("\n").slice(1).map(x=>/ayuda/.test(x.split(" | ")[2]))).toEqual([true,false]);
      app.ev('iaD={k:"'+T+'",perm:["'+U+'"],fase:"confirmar",filas:[{ejercicio_id:"'+U+'",peso_kg:20,reps:8,segundos:null,rir:null},{ejercicio_id:"'+U+'",peso_kg:null,reps:9,segundos:null,rir:null},{ejercicio_id:"'+U+'",peso_kg:0,reps:5,segundos:null,rir:null}]}');
      const h=app.doc.createElement("div");h.innerHTML=app.w.iaFilaHTML(app.ev("iaD.filas[0]"),0);expect(txt(h.querySelector(".iafila2"))).toContain("kg de ayuda");expect(h.querySelector("input").getAttribute("aria-label")).toMatch(/^Ayuda/);
      app.w.iaGuardar();expect(guardadas(app)).toEqual([[0,20,8],[0,null,9],[0,0,5]]);app.reiniciarMemoria();});
    test("el entrenador la lee en las series, en lo que toca hoy y en el catálogo, y la registra y la corrige",async app=>{
      mete(app,[igual(3,20,9)],RELEVO);await app.w.entCarga();
      const mide=id=>app.ev("entMide")(id);expect(mide(U)).toMatch(/ayuda/);expect(mide(DIP)).toBe("repeticiones");expect(app.ev("entSeries")(U,app.leer("rp_logs")[U][0].sets)).toContain("20 kg de ayuda × 9");
      expect(app.w.entVerRutina({rutina:T})).toContain("hoy pide 20 kg de ayuda × 10");
      const e=l=>app.w.entEjs([{ejercicio_id:U,series:l}]);
      expect(e([{peso_kg:15,reps:8,podia_mas:null},{peso_kg:null,reps:8,podia_mas:1},{peso_kg:0,reps:5,podia_mas:null}]).l[0].l).toEqual([{w:0,a:15,reps:8},{w:0,reps:8,rir:1},{w:0,a:0,reps:5}]);
      expect(app.w.entEjs([{ejercicio_id:DIP,series:[{peso_kg:15,reps:8,podia_mas:null}]}]).e).toMatch(/sin peso/);
      const g=app.w.entGuarda(T,f(1),e([{peso_kg:15,reps:9,podia_mas:null}]).l,null,0);expect(g).toBe(true);const r=app.leer("rp_logs")[U].find(x=>x.date===f(1));expect([r.sets[0].w,r.sets[0].a,r.sets[0].reps]).toEqual([0,15,9]);
      expect(app.leer("rp_history")[0].pr.map(p=>[p.a,p.kind])).toEqual([[15,"Menos ayuda"]]);
      expect(app.w.entCorrige({dia:f(1),rutina:T,ejercicio_id:U,hora:null,series:[{peso_kg:10,reps:9,podia_mas:null}]})).toBe(true);expect(app.leer("rp_logs")[U].find(x=>x.date===f(1)).sets[0].a).toBe(10);
      expect(app.ev("ENT_TIPOS").salto_maquina.v({ejercicio_id:U,kg:7}).e).toBe(undefined);app.reiniciarMemoria();});
    test("al comentar el entreno, los kilos de ayuda son una cifra que se dio",app=>{
      mete(app,{});const ses=[{id:U,hoy:[{w:0,a:15,reps:8}],antes:[{w:0,a:20,reps:8}],dolor:false}],v=t=>app.w.iaValidaFin({titular:t,puntos:[],consultar_profesional:false},ses);
      expect((v("Bajaste a 15 kg de ayuda.")||{}).titular).toContain("15 kg");expect(v("Bajaste a 35 kg de ayuda.")).toBe(null);});
  });

  escenario("Ayuda · cabe (HU-104)",F.vacio,()=>{
    test("a 320 px con la letra al 200 %, la serie, su línea y la corrección caben y no se pisan",async app=>{
      try{app.frame.style.width="320px";app.doc.documentElement.style.fontSize="200%";
        await abre(app,[igual(3,102.5,9)]);await registra(app);salta(app);await app.espera(50);
        const ve=que=>{const w=app.doc.documentElement.clientWidth;expect([que,app.doc.documentElement.scrollWidth<=w]).toEqual([que,true]);
          app.$$("#guided .logrow *,#guided .sets *,#guided .previo *").filter(e=>e.getClientRects().length).forEach(e=>{const r=e.getBoundingClientRect();expect([que,e.id||e.className||e.tagName,r.left>=-1&&r.right<=w+1]).toEqual([que,e.id||e.className||e.tagName,true]);});};
        ve("serie");app.w.editSet(U,"s",-1,0,-1,0);ve("corrección");app.w.saveSet(U,"s",-1,0,-1);}
      finally{app.frame.style.width="400px";app.doc.documentElement.style.fontSize="";app.reiniciarMemoria();}});
  });
})();
