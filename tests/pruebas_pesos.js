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

  escenario("Relevo · conserva las series del puesto (HU-101)",F.vacio,()=>{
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
})();
