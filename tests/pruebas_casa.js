/* Sprint 12 · Casa y material ligero, en la pantalla: que sigue cuando ya no se
   puede subir mas (HU-40). Las reglas de la propuesta, en pruebas_logica.js. */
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
})();
