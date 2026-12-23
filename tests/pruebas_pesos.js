/* HU-101: un ejercicio nuevo no arranca en 10 kg. El relevo conserva las series
   de su puesto; sin historial propio el peso queda por elegir, con lo que se
   mueve en el que sustituye como pista; y lo que se hace con el propio peso
   arranca sin lastre. */
(function(){
  const F=Fixtures,HOY=F.fecha(0),E="gym_empuje",T="gym_tiron",P="gym_pierna",A="salud_fuerza_a",B="salud_fuerza_b",
    PB="press_banca_db",PD="pec_deck",FL="flexiones",FO="fondos_paralelas",RM="remo_maquina",RP="remo_polea",PR="prensa_inclinada",GO="sentadilla_goblet",HS="hack_squat",EL="elevaciones_laterales";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const siembra=(app,D)=>{app.reiniciarMemoria();app.sembrar(JSON.parse(JSON.stringify(D||{})));app.w.mergeCustom();};
  const ses=(k,o)=>Object.assign({v:1,key:k,date:HOY,startedAt:Date.now()-6e5,lastAt:Date.now(),stepi:0,src:"guided",log:{}},o);
  const PROPIOS={u_lado:{name:"Press a una mano",type:"reps_side",sets:2,reps:10,rest:60,load:true,zona:"pecho",eq:"barra"},
    u_hold:{name:"Sostén isométrico",type:"hold",sets:2,holdSec:20,rest:60,load:false,zona:"pecho",eq:""}};
  /* el guiado de k abierto en id */
  const abre=async(app,D,k,id)=>{siembra(app,D);app.w.openRoutine(k);app.w.startRoutine(id);await app.espera(320);app.calma();};
  const boton=(app,t,raiz)=>app.$$((raiz||"#guided")+" button").find(b=>txt(b)===t);
  const toca=(app,el)=>{if(!el)throw new Error("no está el botón");app.ev("sordoT=hojaT=pintadoT=-Infinity");el.focus({preventScroll:true});el.click();};
  const sinHojas=app=>app.hasta(()=>!app.$(".hoja.show"),3000,"que se cierre la hoja");
  /* cambia el de ahora por id desde la hoja del guiado, como lo hace la persona */
  const releva=async(app,id)=>{toca(app,boton(app,"Cambiar ejercicio"));const f=app.$('#swapBody [data-ex="'+id+'"]');expect(!!f).toBe(true);
    toca(app,f);await sinHojas(app);await app.espera(60);app.calma();expect(app.ev("steps[stepi].id")).toBe(id);};
  const series=app=>app.ev("steps.filter(s=>s.id===steps[stepi].id).length");

  /* un campo type=number tira la coma si el telefono esta en ingles: «22,5» se guardaba como 225.
     Lo encontro el revisor de la v54 */
  escenario("Pesos · la coma y el punto valen igual en los campos con decimales",F.vacio,()=>{
    const pone=(app,i,t)=>{i.value=t;i.dispatchEvent(new app.w.Event("input",{bubbles:true}));},cierra=(app,i)=>i.dispatchEvent(new app.w.Event("blur"));
    test("en la serie, al corregirla y en el calendario: 22,5 y 22.5 son 22,5, y así se leen",async app=>{
      for(const t of ["22,5","22.5"]){
        await abre(app,F.dueno(),E,PB);app.w.editNum("w");let i=app.$("#numin");expect([i.type,i.inputMode]).toEqual(["text","decimal"]);
        pone(app,i,t);cierra(app,i);expect([t,app.ev("curW"),txt(app.$("#lw"))]).toEqual([t,22.5,"22,5"]);
        app.w.editNum("w");expect(app.$("#numin").value).toBe("22,5");cierra(app,app.$("#numin"));expect(app.ev("curW")).toBe(22.5);
        app.w.openSetEdit(PB,0);i=app.$("#sefix .sefrow input");expect(i.type).toBe("text");pone(app,i,t);app.w.saveSetEdit(PB,0);
        expect([t,app.leer("rp_logs")[PB][0].sets[0].w]).toEqual([t,22.5]);await sinHojas(app);}
      app.reiniciarMemoria();});
    test("corregir una serie ya registrada en la rutina abierta",async app=>{
      for(const t of ["27,5","27.5"]){siembra(app,Object.assign({},F.dueno(),{rp_session:ses(E,{log:{[PB]:[{w:22.5,reps:9,t:Date.now()}]}})}));
        app.w.openRoutine(E);app.w.startRoutine(PB);await app.espera(320);app.calma();app.w.editSet(PB,"s",-1,0,-1,0);const i=app.$("#se_w");expect([i.type,i.value]).toEqual(["text","22,5"]);
        pone(app,i,t);app.w.saveSet(PB,"s",-1,0,-1);expect([t,app.ev("sessionLog")[PB][0].w]).toEqual([t,27.5]);}
      app.reiniciarMemoria();});
    test("lo que no es un número no cambia el peso",async app=>{
      await abre(app,F.dueno(),E,PB);const w=app.ev("curW");expect(w>0).toBe(true);
      for(const t of [""," ","abc","-5","2,2,5",",","1e3"]){app.w.editNum("w");const i=app.$("#numin");pone(app,i,t);cierra(app,i);expect([t,app.ev("curW")]).toEqual([t,w]);}
      app.reiniciarMemoria();});
    test("el peso corporal y las medidas",app=>{
      for(const t of ["80,4","80.4"]){siembra(app,F.dueno());app.w.irA("progress");app.ev("progV=\"cuerpo\"");app.w.renderProgress();
        pone(app,app.$("#bwin"),t);app.w.addBW();expect([t,app.leer("rp_bw").find(x=>x.date===HOY).kg]).toEqual([t,80.4]);
        const m=app.$('[id^="med_"]'),k=m.id.slice(4);pone(app,m,t);app.w.addMed();expect([t,app.leer("rp_medidas").find(x=>x.date===HOY)[k]]).toEqual([t,80.4]);
        expect(app.$$('input[type="number"]').filter(i=>i.inputMode==="decimal")).toHaveLength(0);}
      app.reiniciarMemoria();});
  });

  escenario("Relevo · conserva las series del puesto (HU-101)",Fixtures.largo(F.vacio),()=>{
    test("cambiar la prensa, el press o el remo deja las mismas series, solo hoy y para siempre; sin cambio, cada uno las suyas",async app=>{
      for(const [k,o,id,n,suyas] of [[P,PR,GO,3,2],[E,PB,PD,4,3],[T,RM,RP,5,4],[E,PB,FL,4,2]]){
        siembra(app,{});expect([id,app.w.dose(k,id).sets]).toEqual([id,suyas]);expect(app.w.dose(k,o).sets).toBe(n);
        siembra(app,{rp_swaps:{[k]:{[o]:id}}});expect([id,app.w.dose(k,id).sets,app.w.doseHoy(k,id).sets]).toEqual([id,n,n]);
        siembra(app,{rp_session:ses(k,{swapHoy:{[o]:id}})});expect([id,app.w.dose(k,id).sets]).toEqual([id,n]);
        expect(app.w.buildSteps(k).filter(s=>s.id===id)).toHaveLength(n);
        /* fuera de todas las rutinas, las suyas */
        expect(app.w.dose(null,id).sets).toBe(suyas);}
      /* lo demas es del ejercicio, no del puesto */
      siembra(app,{});const d=app.w.dose(P,GO);siembra(app,{rp_swaps:{[P]:{[PR]:GO}}});
      expect(Object.assign({},app.w.dose(P,GO),{sets:0})).toEqual(Object.assign({},d,{sets:0}));
      await abre(app,{},P,PR);expect(series(app)).toBe(3);await releva(app,GO);expect(series(app)).toBe(3);
      app.reiniciarMemoria();});
    test("también las ajustadas a mano, con su fecha si la tienen; y si se ajusta el relevo, manda lo suyo",app=>{
      const D=(x,y)=>({rp_swaps:{[P]:{[PR]:GO}},rp_doses:{[P]:Object.assign({[PR]:x},y?{[GO]:y}:{})}}),d=(...a)=>{siembra(app,D(...a));return app.w.dose(P,GO);};
      expect(d({sets:5}).sets).toBe(5);expect(d({sets:1}).sets).toBe(1);expect(d({sets:5},{sets:3}).sets).toBe(3);
      const h=d({sets:4,until:F.fecha(-10)});expect([h.sets,h.hasta]).toEqual([4,F.fecha(-10)]);
      const v=d({sets:4,until:F.fecha(1)});expect([v.sets,v.hasta]).toEqual([3,undefined]);
      /* el descanso y las reps del puesto eran de aquel ejercicio */
      const r=d({rest:300,reps:20});expect([r.sets,r.rest===300,r.reps===20]).toEqual([3,false,false]);
      app.reiniciarMemoria();});
    test("en descarga, la mitad de las del puesto; y en la sesión recortada, adaptada o ajustada hoy, las de hoy",app=>{
      siembra(app,{rp_deload:{from:F.fecha(1),to:F.fecha(-5)},rp_swaps:{[T]:{[RM]:RP}}});expect([app.w.dose(T,RP).sets,app.w.dose(T,RP,true).sets]).toEqual([3,5]);
      const hoy=x=>{siembra(app,{rp_session:ses(T,x)});expect(app.w.cambiaEj(T,RM,RP,true)).toBe(true);return app.w.doseHoy(T,RP).sets;};
      expect(hoy({})).toBe(5);
      expect(hoy({recorte:{min:45,quitar:[],series:{[RM]:3}}})).toBe(3);
      expect(hoy({adapt:{series:{[RM]:2}}})).toBe(2);
      expect(hoy({recorte:{min:45,quitar:[],series:{[RM]:3}},dosis:{[RM]:4}})).toBe(4);
      app.reiniciarMemoria();});
    test("por lado se conservan; entre repeticiones y tiempo, no: un sostén no son cuatro series de press",app=>{
      const n=id=>{siembra(app,{rp_custom:PROPIOS,rp_swaps:{[E]:{[PB]:id}}});return app.w.dose(E,id).sets;};
      expect([n("u_lado"),n("u_hold")]).toEqual([4,2]);
      siembra(app,{rp_swaps:{[E]:{caminadora:PD}}});expect(app.w.dose(E,PD).sets).toBe(3);app.reiniciarMemoria();});
    test("el que cubre a uno que no haces también; y el que ya se hizo antes de cambiarlo otra vez las guarda",app=>{
      siembra(app,{rp_excluidos:{[RM]:{date:F.fecha(3),motivo:"gusto"}}});expect(app.w.effList(T)).toContain(RP);expect(app.w.dose(T,RP).sets).toBe(5);
      siembra(app,{rp_session:ses(T,{swapHoy:{[RM]:RP},log:{[RP]:[{w:30,reps:10,t:1},{w:30,reps:10,t:2}]}})});
      expect(app.w.cambiaEj(T,RM,RM,true)).toBe(true);expect(app.leer("rp_session").cambiados).toEqual({[RP]:RM});expect(app.w.dose(T,RP).sets).toBe(5);app.reiniciarMemoria();});
    test("con molestia en lo que trabaja, el cambio no le suma series",app=>{
      const D={rp_swaps:{[E]:{[PB]:PD}},rp_pain:{[PD]:[F.fecha(2)]}};siembra(app,D);expect(app.w.dose(E,PD).sets).toBe(3);
      /* lo que duele es otro que carga lo mismo */
      siembra(app,{rp_swaps:{[E]:{[PB]:PD}},rp_pain:{[PB]:[F.fecha(2)]}});expect(app.ev("sinDolor")(PD)).toBe(false);expect(app.w.dose(E,PD).sets).toBe(3);
      /* y si el puesto pide menos, esas */
      siembra(app,Object.assign({},D,{rp_doses:{[E]:{[PB]:{sets:2}}}}));expect(app.w.dose(E,PD).sets).toBe(2);app.reiniciarMemoria();});
    test("cambiar a uno que duele a media rutina no le pasa las series que se subieron hoy; a uno que no, sí",app=>{
      for(const [duele,extra,n] of [[false,{recorte:{min:45,quitar:[],series:{[PB]:3}}},6],[true,{},2]]){
        const D=[F.fecha(2)];siembra(app,{rp_pain:duele?{[PB]:D,[PD]:D}:{},rp_session:ses(E,Object.assign({dosis:{[PB]:6}},extra))});app.w.openRoutine(E);
        expect(app.w.doseHoy(E,PB).sets).toBe(6);expect(app.w.cambiaEj(E,PB,PD,true)).toBe(true);
        expect([duele,app.w.doseHoy(E,PD).sets]).toEqual([duele,n]);}
      app.reiniciarMemoria();});
    test("«Más» dice de dónde salen, y «Volver a las sugeridas» vuelve a las del puesto",async app=>{
      await abre(app,{rp_swaps:{[P]:{[PR]:GO}},rp_doses:{[P]:{[PR]:{sets:4}}}},P,GO);
      const pie=()=>app.$$("#guided .stepper").concat([app.mas(".stepper.sunk")]).map(txt).find(t=>/^Series/.test(t));
      expect(pie()).toContain("Las mismas que en Prensa inclinada: 4\u00a0series".replace(/\s+/g," "));expect(pie()).not.toContain("Volver");
      app.w.gAdjSets(-1);app.calma();expect(app.leer("rp_doses")[P][GO]).toEqual({sets:3});expect(pie()).toContain("Volver a las sugeridas · 4");
      app.w.gResetSets();app.calma();expect([app.w.dose(P,GO).sets,series(app)]).toEqual([4,4]);
      /* sin relevo, lo de siempre */
      await abre(app,{},P,PR);expect(pie()).toContain("Sugeridas por el programa: 3 series");app.reiniciarMemoria();});
    test("copiar la rutina, o fijar su lista, no le quita al relevo las series que hacía",app=>{
      siembra(app,{rp_swaps:{[T]:{[RM]:RP}}});const k=app.w.guardaRutina({name:"Mi tirón",de:T});expect(k).toMatch(/^r_/);expect(app.w.dose(k,RP).sets).toBe(5);
      expect(app.leer("rp_doses")).toEqual({[k]:{[RP]:{sets:5}}});
      expect(app.w.mueveEnRutina(T,EL,4).ok).toBe(true);expect(app.w.dose(T,RP).sets).toBe(5);
      /* el original vuelve aparte: el puesto pasa a ser del relevo, con sus series */
      siembra(app,{rp_swaps:{[T]:{[RM]:RP}}});expect(app.w.ponEnRutina(T,RM).ok).toBe(true);expect([app.w.dose(T,RP).sets,app.w.dose(T,RM).sets]).toEqual([5,5]);app.reiniciarMemoria();});
    test("lo que dice el entrenador antes de cambiarlo es lo que queda",async app=>{
      siembra(app,{});await app.w.entCarga();const c={tipo:"cambiar_ejercicio",rutina:T,ejercicio_id:RM,por_id:RP,series:null},V=app.ev("ENT_TIPOS").cambiar_ejercicio;
      expect(V.v(c).l).toEqual([["Ejercicio","Remo sentado en máquina","Remo en polea baja"]]);expect(V.h(c)).toBe(true);expect(app.w.dose(T,RP,true).sets).toBe(5);
      siembra(app,{});expect(V.v(Object.assign({},c,{series:3})).l[1]).toEqual(["Series","5","3"]);expect(V.h(Object.assign({},c,{series:3}))).toBe(true);expect(app.w.dose(T,RP,true).sets).toBe(3);
      /* y volver a las del programa se guarda, aunque en el puesto hubiera otras */
      siembra(app,{rp_doses:{[T]:{[RM]:{sets:3}}},rp_swaps:{[T]:{[RM]:RP}}});expect(app.w.crDosis(T,RP,{series:5})).toBe(true);expect(app.w.dose(T,RP).sets).toBe(5);app.reiniciarMemoria();});
  });

  const reg=(n,k,...l)=>({date:F.fecha(n),k:k,t:9e11-n*864e5,sets:l.map(x=>({w:x[0],reps:x[1]}))}),RX="rotacion_externa_db";
  const lw=app=>app.texto("#lw"),pie=app=>app.texto("#guided .gpie .gbtn.go"),hechas=app=>app.ev("(sessionLog[steps[stepi].id]||[]).map(x=>[x.w,x.reps])"),
    ayuda=app=>app.texto("#guided .gayuda"),
    /* la barra oye otra vez, como tras esperar a que pase el toque doble */
    pulsa=async app=>{app.ev("barraT=-Infinity");await app.espera(320);app.calma();app.$("#guided .gpie .gbtn.go").click();},
    escribe=(app,v)=>{const i=app.$("#numin");i.value=v;i.dispatchEvent(new app.w.Event("input",{bubbles:true}));return i;};

  escenario("Peso · sin historial, por elegir (HU-101)",F.vacio,()=>{
    test("en el gimnasio no se propone ninguno; lo que dice startKg, sí; y lo que se hace con el propio peso arranca sin lastre",async app=>{
      const w=(id,k,D)=>{siembra(app,D);return app.w.suggestLoad(id,k).w;};
      for(const [k,id] of [[E,PB],[E,RX],[P,PR],[P,GO],[T,RM],[E,PD]])for(const D of [{},{rp_prefs:{goal:"salud"}},{rp_inc:{[id]:5}},{rp_prefs:{pesosDB:[4,6,20]}}])expect([k,id,JSON.stringify(D),w(id,k,D)]).toEqual([k,id,JSON.stringify(D),null]);
      expect(w(FO,E,{})).toBe(0);expect(w(FO,E,{rp_inc:{[FO]:5}})).toBe(0);
      const C={u_k:{name:"Prensa mía",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"cuadriceps",eq:"maquina",startKg:60},u_m:{name:"Remo mío",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"espalda",eq:"maquina",de:T},
        u_b:{name:"Dominada mía",type:"reps",sets:3,reps:6,rest:60,load:true,zona:"espalda",eq:"pullbar"}};
      expect(["u_k","u_m","u_b"].map(id=>w(id,T,{rp_custom:C}))).toEqual([60,null,0]);
      siembra(app,{});await app.w.bibCarga();const con=["weighted-pull-up","weighted-dip","weighted-chin-up"].map(f=>app.w.creaEjercicio({fig:f,de:T}));expect(con.map(id=>app.w.suggestLoad(id,T).w)).toEqual([0,0,0]);
      /* y en la pantalla, con 0 se puede registrar sin mas */
      await abre(app,{},E,FO);expect([lw(app),pie(app)]).toEqual(["0","Registrar serie"]);app.reiniciarMemoria();});
    test("en Casa siempre hay uno, y ligero: nada de lo que está o se ofrece ahí se queda por elegir",app=>{
      const R=app.ev("ROUTINES"),EX=app.ev("EX"),mal=[];let n=0;
      for(const pr of [{goal:"salud"},{goal:"masa"},{goal:"salud",pesosDB:[1,2,3]}])for(const k of Object.keys(R).filter(k=>R[k].group==="Casa")){siembra(app,{rp_prefs:pr,rp_custom:{u_v:{name:"De antes",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"biceps",eq:"mancuerna"}}});
        const l=app.w.effList(k);l.concat(...l.map(id=>app.w.candidatosCambio(k,id)),"u_v").filter(id=>EX[id].load===true).forEach(id=>{n++;const w=app.w.suggestLoad(id,k).w;if(typeof w!=="number"||w>5)mal.push([k,id,w]);});}
      expect(mal).toEqual([]);expect(n).toBeGreaterThan(20);app.reiniciarMemoria();});
    test("sin elegir no se registra: el botón pide el peso, se escribe y entonces sí",async app=>{
      await abre(app,{},P,PR);expect([lw(app),pie(app)]).toEqual(["Elige","Elige el peso"]);expect(app.$("#lw").getAttribute("aria-label")).toBe("Peso: por elegir. Escribir el peso");
      await pulsa(app);expect([app.doc.activeElement.id,app.$("#numin").value,hechas(app)]).toEqual(["numin","",[]]);expect(app.leer("rp_session")).toBe(null);
      /* salir del campo sin escribir lo deja como estaba, y volver a tocar lo vuelve a pedir */
      app.$("#numin").dispatchEvent(new app.w.Event("blur"));expect([lw(app),app.ev("curW"),pie(app)]).toEqual(["Elige",null,"Elige el peso"]);
      app.w.logSet();expect([hechas(app),app.doc.activeElement.id]).toEqual([[],"numin"]);
      /* con lo escrito, el boton ya dice lo que hace; borrarlo lo devuelve */
      escribe(app,"60");expect(pie(app)).toBe("Registrar serie");escribe(app,"");expect(pie(app)).toBe("Elige el peso");escribe(app,"60").dispatchEvent(new app.w.Event("blur"));
      expect([lw(app),app.ev("curW"),pie(app)]).toEqual(["60",60,"Registrar serie"]);
      await pulsa(app);expect(hechas(app)).toEqual([[60,app.ev("curReps")]]);await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");app.w.skipRest();
      expect([lw(app),pie(app)]).toEqual(["60","Registrar serie"]);app.reiniciarMemoria();});
    /* HU-110: el segundo toque no contaba, pero al bajar el dedo le quitaba el foco al campo: se abria y se cerraba solo */
    test("dos toques seguidos en «Elige el peso» dejan el campo abierto y no registran; con el peso escrito, el toque lo cierra y registra",async app=>{
      const go=()=>app.$("#guided .gpie .gbtn.go"),
        /* lo que hace el navegador: al apretar, el foco se va del campo salvo que alguien lo impida; luego, el click */
        dedo=()=>{const a=app.doc.activeElement,sigue=go().dispatchEvent(new app.w.MouseEvent("mousedown",{bubbles:true,cancelable:true,detail:1}));if(sigue&&a!==go())a.blur();go().click();return sigue;};
      await abre(app,{},P,PR);app.ev("barraT=-Infinity");await app.espera(320);app.calma();dedo();const i=app.$("#numin");expect(app.doc.activeElement===i).toBe(true);
      for(const ms of [0,60,250,800]){await app.espera(ms);dedo();expect([ms,app.$("#numin")===i,app.doc.activeElement===i,pie(app),hechas(app)]).toEqual([ms,true,true,"Elige el peso",[]]);}
      expect(app.leer("rp_session")).toBe(null);
      escribe(app,"60");app.ev("barraT=-Infinity");await app.espera(320);expect(dedo()).toBe(true);expect([!!app.$("#numin"),hechas(app)]).toEqual([false,[[60,app.ev("curReps")]]]);
      /* escribiendo las repeticiones, el toque si cierra ese campo y abre el del peso */
      await abre(app,{},P,PR);app.w.editNum("r");escribe(app,"12");app.ev("barraT=-Infinity");await app.espera(320);dedo();
      expect([app.ev("curReps"),app.texto("#lr"),app.$("#numin").inputMode,hechas(app)]).toEqual([12,"12","decimal",[]]);app.reiniciarMemoria();});
    test("− y + empiezan en lo más ligero que hay y desde ahí se puede dejar sin peso; con la lista, en la más ligera",async app=>{
      const van=async(D,k,id,...d)=>{await abre(app,D,k,id);return d.map(x=>{app.w.adjW(x);return app.ev("curW");});};
      expect(await van({},P,PR,1,1)).toEqual([2.5,5]);expect(await van({},P,PR,-1,-1,-1)).toEqual([2.5,0,0]);
      expect([lw(app),pie(app)]).toEqual(["0","Registrar serie"]);await pulsa(app);expect(hechas(app).map(x=>x[0])).toEqual([0]);
      expect(await van({rp_inc:{[PR]:10}},P,PR,-1,-1)).toEqual([10,0]);expect(await van({rp_inc:{[PR]:10}},P,PR,1,1)).toEqual([10,20]);
      expect(await van({rp_prefs:{pesosDB:[4,6,20]}},E,PB,-1,-1)).toEqual([4,4]);expect(await van({rp_prefs:{pesosDB:[4,6,20]}},E,PB,1,1)).toEqual([4,6]);
      app.reiniciarMemoria();});
    test("cambiar las series, las reps o el salto no elige un peso por la persona, y elegido no se pierde",async app=>{
      await abre(app,{},P,PR);app.w.adjR(1);app.w.gAdjSets(1);app.calma();app.w.setInc(5);app.calma();expect([lw(app),pie(app),app.ev("curW")]).toEqual(["Elige","Elige el peso",null]);
      app.ev("curW=80");app.w.pintaW();app.w.gAdjSets(-1);app.calma();expect([lw(app),pie(app)]).toEqual(["80","Registrar serie"]);
      app.w.setInc(10);app.calma();expect(app.ev("curW")).toBe(80);app.reiniciarMemoria();});
    test("la pista del relevo: lo que se mueve en el que sustituye, sin convertirlo; con historial propio, su peso",async app=>{
      const L={[PR]:[reg(4,P,[140,12],[140,11],[140,10])],[PB]:[reg(4,E,[31,10],[29,10])],[RM]:[reg(4,T,[55,10])]};
      await abre(app,{rp_logs:L},P,PR);await releva(app,GO);expect([lw(app),app.ev("curW"),series(app)]).toEqual(["Elige",null,3]);
      expect(ayuda(app)).toBe("En Prensa inclinada mueves 140 kg. Aquí, elige uno cómodo");
      await abre(app,{rp_logs:L,rp_swaps:{[E]:{[PB]:PD}}},E,PD);expect(ayuda(app)).toMatch(/^En Press .*mueves 31 kg c\/u\. Aquí, elige uno cómodo$/);expect(app.ev("curW")).toBe(null);
      /* elegido el peso, sigue siendo la primera vez y la pista sigue ahi */
      app.w.adjW(1);app.w.renderStep(true);expect(ayuda(app)).toContain("31 kg c/u");
      await abre(app,{rp_logs:Object.assign({[RP]:[reg(20,T,[40,10],[40,10])]},L),rp_swaps:{[T]:{[RM]:RP}}},T,RP);expect(app.ev("curW")).toBeGreaterThan(29);expect(ayuda(app)).not.toContain("Remo sentado");
      /* sin nada que decir, lo de siempre: no sustituye, el otro no tiene historial o no lleva peso, o este no lo lleva */
      await abre(app,{rp_logs:L},E,PD);await abre(app,{},P,PR);expect(ayuda(app)).toBe("Primera vez: elige un peso cómodo");
      await abre(app,{rp_swaps:{[P]:{[PR]:GO}}},P,GO);expect(ayuda(app)).toBe("Primera vez: elige un peso cómodo");
      await abre(app,{rp_logs:L,rp_swaps:{[E]:{[PB]:FL}}},E,FL);expect(ayuda(app)).toBe("Primera vez: haz las que salgan limpias");
      await abre(app,{rp_logs:{[PR]:[reg(4,P,[0,12])]},rp_swaps:{[P]:{[PR]:GO}}},P,GO);expect(ayuda(app)).toBe("Primera vez: elige un peso cómodo");app.reiniciarMemoria();});
    test("lo que sale del peso espera a que se elija: la aproximación aparece entonces, el primer día no es récord y el siguiente progresa",async app=>{
      const D={rp_rutinas:{v:1,r:{r_uno:{name:"Pierna corta",group:"Gimnasio",propia:true,list:[PR],warm:[]}}}};await abre(app,D,"r_uno",PR);
      expect(app.masTexto()).not.toContain("aproximación");app.ev("curW=80");app.w.pintaW();expect(app.masTexto()).toContain("aproximación");expect(app.masTexto()).toContain("40 kg");
      for(let i=0;i<3;i++){app.ev("curReps=12");app.w.pintaR();await pulsa(app);await app.hasta(()=>app.$("#guided .ring.rest")||!app.$("#lw"),3000,"el paso siguiente");if(app.$("#guided .ring.rest"))app.w.skipRest();}
      expect((app.leer("rp_session")||{pr:[]}).pr||[]).toEqual([]);
      siembra(app,Object.assign({rp_logs:{[PR]:[reg(3,"r_uno",[80,8],[80,8],[80,8])]}},D));const s=app.w.suggestLoad(PR,"r_uno");expect([s.w,s.reps]).toEqual([80,9]);app.reiniciarMemoria();});
  });
})();
