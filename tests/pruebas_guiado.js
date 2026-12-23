/* Sprint 4 · El gimnasio real, en el modo guiado: la misma serie de la ultima
   vez y copiarla (HU-24).
   Que la pantalla quepa sin cortes ni solapes a 320, 375 y 430 px, con la
   letra de serie y al 130 %, lo mira el humo de tests/pruebas_letra.js. */
(function(){
  const F=Fixtures;
  const K="gym_empuje",PB="press_banca_db",PD="pec_deck",HOY=F.fecha(0),AYER=F.fecha(1);
  /* el guiado de la rutina k abierto en el ejercicio id, con esa semilla */
  const abre=(app,semilla,k,id)=>{app.reiniciarMemoria();app.sembrar(semilla||F.dueno);app.w.mergeCustom();
    app.w.openRoutine(k||K);app.w.startRoutine(id||PB);};
  /* registra la serie de ahora (con w kg y r reps, si llegan) y salta el descanso */
  const registra=async(app,w,r)=>{if(w!=null)app.ev("curW="+w);if(r!=null)app.ev("curReps="+r);
    app.w.renderStep(true);await app.espera(320);app.calma();const i=app.ev("stepi");app.$("#guided .gbtn.go").click();
    await app.hasta(()=>app.$("#guided .ring.rest")||app.ev("stepi")!==i,3000,"el descanso o el paso siguiente");app.calma();
    if(app.$("#guided .ring.rest"))app.w.skipRest();};
  const paso=app=>[app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")];
  const boton=(app,txt,raiz)=>app.$$((raiz||"#guided")+" button").find(b=>b.textContent.replace(/\s+/g," ").trim()===txt);
  /* lo que vive en «Más» (HU-83). hay: si la hoja lo tiene para el paso de ahora,
     sin abrirla; enMas la abre y devuelve el boton */
  const rot=b=>b.textContent.replace(/\s+/g," ").trim(),
    hay=(app,txt)=>[...app.mas().querySelectorAll("button")].some(b=>rot(b)===txt),
    enMas=(app,txt)=>{app.abreMas();return boton(app,txt,"#masBody");};
  const sinHoja=app=>app.hasta(()=>!app.$("#swapov.show"),3000,"que se cierre la hoja");
  /* en la hoja de cambiar: hasta cuando vale (como) y, de un toque, el ejercicio */
  const elige=async(app,alt,como)=>{await app.espera(320);const b=boton(app,como,"#swapBody");if(!b)throw new Error("no está el botón "+como);b.click();
    const f=app.$('#swapBody .planopt[data-ex="'+alt+'"]');if(!f)throw new Error("no se ofrece "+alt);f.click();await sinHoja(app);};
  /* «Cambiar ejercicio» en la serie: elige alt */
  const cambia=async(app,alt,como)=>{await app.espera(320);boton(app,"Cambiar ejercicio").click();
    expect(app.$("#swapov").classList.contains("show")).toBe(true);await elige(app,alt,como);};
  const SOLO="Solo hoy",SIEMPRE="Siempre en esta rutina";
  const ids=(app,k,t)=>app.ev("effList("+JSON.stringify(k)+(t?","+JSON.stringify(t):"")+")");
  const reps=(app,id)=>((app.leer("rp_session")||{log:{}}).log[id]||[]).map(x=>x.w+"x"+x.reps);
  async function exportar(app){const n=app.w.__descargas.length;app.w.exportData();
    await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
    return app.w.__descargas[n].texto;}
  /* exporta, vacia el telefono e importa con las funciones reales: las claves
     que no vuelven iguales (rp_weekgoal la recalcula la app al abrir) */
  async function idaYVuelta(app){const antes=app.foto(),t=await exportar(app);app.sembrar({});app.reiniciarMemoria();
    app.w.importData({files:[new app.w.File([t],"copia.json",{type:"application/json"})],value:"copia.json"});await app.cargo();await app.espera(60);
    const desp=app.foto();return Object.keys(antes).filter(k=>k!=="rp_lastexport"&&k!=="rp_weekgoal"&&antes[k]!==desp[k]);}

  /* ==== borrar una serie, el repaso y la medianoche ==== */
  escenario("Guiado · borrar una serie, el repaso y la medianoche (v40)",F.dueno,()=>{
    const quita=(app,i)=>app.w.delSet(PB,"s",-1,i,-1),n=app=>reps(app,PB).length;
    const hasta=async(app,k)=>{abre(app);for(let i=0;i<k;i++)await registra(app);};
    test("borrar una, registrar otra y deshacer en el descanso no salta la serie que falta ni da el ejercicio por hecho",async app=>{
      const D=app.w.dose(K,PB).sets;await hasta(app,D-2);quita(app,0);
      await app.espera(320);app.calma();app.$("#guided .gbtn.go").click();
      await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
      app.w.deshacerSerie();expect(n(app)).toBe(D-1);app.w.skipRest();
      expect(paso(app)).toEqual([PB,D]);expect(app.w.isChecked(K,PB)).toBe(false);
      app.reiniciarMemoria();});
    test("dos toques seguidos en la × borran una sola serie, aunque la de abajo suba a su sitio (v59)",async app=>{
      await hasta(app,3);const k=n(app),x=app.$("#guided .setline .del");expect([k,!!x]).toEqual([3,true]);x.scrollIntoView({block:"center"});app.calma();
      const r=x.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height/2,toca=d=>{const el=app.doc.elementFromPoint(X,Y);el.dispatchEvent(new app.w.MouseEvent("click",{bubbles:true,cancelable:true,clientX:X,clientY:Y,detail:d}));};
      toca(1);expect(n(app)).toBe(2);toca(2);expect(n(app)).toBe(2);
      /* otro toque, ya aparte, si */
      app.calma();const y=app.$("#guided .setline .del");const q=y.getBoundingClientRect();y.dispatchEvent(new app.w.MouseEvent("click",{bubbles:true,cancelable:true,clientX:q.left+5,clientY:q.top+5,detail:1}));expect(n(app)).toBe(1);
      app.reiniciarMemoria();});
    test("borrada una, salir y «Continuar» abre esa misma serie",async app=>{
      const D=app.w.dose(K,PB).sets;await hasta(app,D-1);quita(app,0);quita(app,0);
      app.w.guidedExit();app.w.startRoutine();expect(paso(app)).toEqual([PB,D-2]);
      /* y al recargar dentro del guiado, tambien */
      app.w.resumeGuided(K);expect(paso(app)).toEqual([PB,D-2]);
      app.reiniciarMemoria();});
    test("con todas hechas, borrar la última y deshacer sigue corrigiéndola: «Registrar» no anota una de más",async app=>{
      abre(app);const n=app.ev("steps").filter(x=>x.id===PB).length;for(let i=0;i<n;i++)await registra(app,20,10);
      expect(paso(app)[0]).not.toBe(PB);await app.espera(320);app.calma();app.w.guidedBack();expect(paso(app)).toEqual([PB,n]);
      await app.espera(320);app.calma();app.$("#sl_"+PB+"_"+(n-1)+" .del").click();expect(app.$("#guided .corrige")).toBe(null);
      app.$("#toast .tact").click();expect(paso(app)).toEqual([PB,n]);
      expect(app.texto("#guided .corrige")).toContain("Corrigiendo la serie "+n);
      await app.espera(700);app.calma();app.$("#guided .gbtn.go").click();await app.hasta(()=>paso(app)[0]!==PB||app.$("#guided .ring.rest"),3000,"el paso siguiente");
      expect(reps(app,PB)).toHaveLength(n);app.w.clearTimer();app.reiniciarMemoria();});
    test("corrigiendo una anterior, borrar otra no cambia la que se corrige",async app=>{
      await hasta(app,2);app.w.guidedBack();app.w.guidedBack();expect(paso(app)).toEqual([PB,1]);
      expect(app.texto("#guided .corrige")).toContain("Corrigiendo la serie 1");
      quita(app,1);expect(paso(app)).toEqual([PB,1]);
      expect(app.texto("#guided .corrige")).toContain("Corrigiendo la serie 1");
      app.reiniciarMemoria();});
    test("en el repaso, la lista señala el que se abre, no el que se saltó",async app=>{
      abre(app,null,K,ids(app,K)[0]);const l=ids(app,K);
      app.w.useSessionLog(K);app.w.ensureSess(K,"guided");
      app.ev("sessSaltados=["+JSON.stringify(l[0])+"];sessRepaso="+JSON.stringify([l[2],l[3]]));app.w.touchSess(0);
      const dice=app.w.siguienteEj(K);app.w.startRoutine();
      expect(dice).toBe(l[2]);expect(paso(app)[0]).toBe(l[2]);
      app.reiniciarMemoria();});
    test("pasada la medianoche, la lista señala el primero: la sesión de ayer se cierra al entrar",async app=>{
      await hasta(app,2);const s=app.leer("rp_session");s.date=AYER;app.w.localStorage.setItem("rp_session",JSON.stringify(s));
      const dice=app.w.siguienteEj(K);expect(dice).toBe(ids(app,K)[0]);
      app.w.startRoutine();expect(paso(app)[0]).toBe(dice);
      app.reiniciarMemoria();});
  });

  /* ==== HU-24: la misma serie de la ultima vez ==== */
  escenario("Guiado · la misma serie de la última vez (HU-24)",F.dueno,()=>{
    /* antes de la primera serie esta en «Más»: la pantalla dice de donde sale la
       propuesta. Desde la segunda es la linea de ayuda de la serie (HU-83) */
    const previo=app=>app.$("#guided .previo")||app.mas(".previo"),
      dicePrevio=app=>{const p=previo(app);return p?rot(p):"";},
      negritas=app=>[...app.mas().querySelectorAll(".last.tap b")].map(b=>b.textContent.replace(/\u00a0/g," "));
    /* remo en dos rutinas: 3 series suaves en Empuje y 5 en Tiron, la mas nueva */
    const RM="remo_maquina",dos=()=>{const D=F.dueno();D.rp_logs[RM]=[
      {date:F.fecha(9),k:"gym_empuje",t:1,sets:[{w:50,reps:12},{w:52.5,reps:11},{w:55,reps:9}]},
      {date:F.fecha(4),k:"gym_tiron",t:2,sets:[{w:70,reps:10},{w:70,reps:9},{w:70,reps:8},{w:67.5,reps:8},{w:65,reps:7}]}];return D;};
    test("con el ejercicio en dos rutinas, la pastilla usa el último registro de la rutina en curso",async app=>{
      abre(app,dos,"gym_empuje",RM);
      expect(dicePrevio(app)).toBe("Serie 1 la última vez: 50 kg × 12 · usar");
      expect(app.$("#guided .previo")).toBe(null);
      await registra(app);expect(paso(app)).toEqual([RM,2]);
      expect(!!app.$("#guided .previo")).toBe(true);expect(app.mas(".previo")).toBe(null);
      expect(dicePrevio(app)).toBe("Serie 2 la última vez: 52,5 kg × 11 · usar");
      /* la linea dice las de esa misma sesion, con la serie en curso en negrita */
      expect(app.masTexto(".last.tap")).toBe("La última vez aquí: 50 kg × 12, 52,5 kg × 11, 55 kg × 9");
      expect(negritas(app)).toEqual(["52,5 kg × 11"]);
      abre(app,dos,"gym_tiron",RM);
      expect(dicePrevio(app)).toBe("Serie 1 la última vez: 70 kg × 10 · usar");
      expect(negritas(app)).toEqual(["70 kg × 10"]);
      app.reiniciarMemoria();});
    test("sin registro de esa rutina usa el último de cualquiera y dice de cuál; sin ninguno no hay pastilla",app=>{
      abre(app,()=>{const D=dos();D.rp_logs[RM].shift();return D;},"gym_empuje",RM);
      expect(dicePrevio(app)).toBe("Serie 1 la última vez: 70 kg × 10 (en Tirón) · usar");
      abre(app,()=>{const D=dos();D.rp_logs[RM]=[];return D;},"gym_empuje",RM);
      expect(previo(app)).toBe(null);
      expect(app.masTexto(".last")).toBe("Primera vez — registra tu peso");
      expect(app.texto("#guided .gayuda")).toBe("Primera vez: elige un peso cómodo");
      /* un visto sin series no es una marca */
      abre(app,()=>{const D=dos();D.rp_logs[RM]=[{date:F.fecha(3),k:"gym_empuje",t:3,sets:[]}];return D;},"gym_empuje",RM);
      expect(previo(app)).toBe(null);
      app.reiniciarMemoria();});
    test("si el peso propuesto sale de otra rutina, la explicación dice de cuál; en la misma, no añade nada",async app=>{
      const con=(n)=>()=>{const D=dos();D.rp_logs[RM]=D.rp_logs[RM].slice(0,n);return D;};
      /* en Empuje, lo ultimo fue en Tiron: el peso sale de ahi y «La última vez» es la de Empuje */
      abre(app,dos,"gym_empuje",RM);
      expect(app.texto("#lw")).toBe("70");
      expect(app.masTexto(".qwhy")).toBe("En Tirón, 70 kg × 10: hoy 11 con el mismo peso");
      await registra(app);expect(app.texto("#guided")+app.masTexto()).not.toContain("Lo último fue");
      abre(app,dos,"gym_tiron",RM);expect(app.texto("#guided .gayuda")+app.masTexto()).not.toContain("Lo último fue");
      abre(app,con(1),"gym_empuje",RM);expect(app.texto("#guided .gayuda")+app.masTexto()).not.toContain("Lo último fue");
      /* solo en otra rutina: ya lo dice la pastilla */
      abre(app,con(1),"gym_tiron",RM);expect(app.texto("#guided .gayuda")+app.masTexto()).not.toContain("Lo último fue");
      app.reiniciarMemoria();});
    test("«usar» copia el peso y las reps a la pantalla y no registra nada",async app=>{
      abre(app,dos,"gym_empuje",RM);
      app.ev("curW=20;curReps=5");app.w.renderStep(true);
      const antes=app.foto(),b=app.abreMas().querySelector(".previo");
      expect(b.tagName).toBe("BUTTON");b.click();expect(app.$("#masov.show")).toBe(null);
      expect([app.texto("#lw"),app.texto("#lr")]).toEqual(["50","12"]);
      expect([app.ev("curW"),app.ev("curReps")]).toEqual([50,12]);
      expect(app.foto()).toEqual(antes);
      expect(app.ev("sessionLog")[RM]||[]).toHaveLength(0);
      expect(paso(app)).toEqual([RM,1]);
      /* y desde la segunda, sin salir de la serie. Escribiendo el peso a mano: manda lo ultimo que se toca */
      await registra(app);expect(paso(app)).toEqual([RM,2]);
      app.w.editNum("w");app.$("#numin").value="33";app.$("#numin").dispatchEvent(new app.w.Event("blur"));app.$("#guided .previo").click();
      expect([app.texto("#lw"),app.ev("curW")]).toEqual(["52,5",52.5]);
      app.reiniciarMemoria();});
    test("sin carga copia solo las repeticiones, y no habla de kg",async app=>{
      const FP="flexiones_pared",A="salud_fuerza_a";
      abre(app,()=>{const D=F.madre();D.rp_session=null;D.rp_logs[FP]=[{date:F.fecha(7),k:A,t:1,sets:[{w:0,reps:13},{w:0,reps:11}]}];return D;},A,FP);
      expect(dicePrevio(app)).toBe("Serie 1 la última vez: 13 reps · usar");
      app.ev("curReps=4");app.w.renderStep(true);const w=app.ev("curW");
      app.abreMas().querySelector(".previo").click();
      expect(app.texto("#lr")).toBe("13");expect(app.ev("curReps")).toBe(13);
      expect(app.ev("curW")).toBe(w);expect(app.$("#lw")).toBe(null);
      await app.hasta(()=>app.ev("!masPend"),3000,"que se gaste la entrada de la hoja");
      app.reiniciarMemoria();});
    test("si la última vez hubo menos series, en las de más no hay pastilla ni negrita",async app=>{
      abre(app,()=>{const D=dos();D.rp_logs[RM][0].sets.pop();return D;},"gym_empuje",RM);
      await registra(app);expect(!!previo(app)).toBe(true);
      await registra(app);expect(paso(app)).toEqual([RM,3]);
      expect(previo(app)).toBe(null);
      expect(app.masTexto(".last.tap")).toContain("La última vez aquí: 50 kg × 12");
      expect(negritas(app)).toHaveLength(0);
      app.reiniciarMemoria();});
    test("la propuesta por defecto sigue siendo la de siempre: la pastilla no la cambia",app=>{
      [["gym_empuje",RM],["gym_tiron",RM],[K,PB]].forEach(([k,id])=>{abre(app,dos,k,id);
        const sg=app.w.suggestLoad(id);
        expect([app.ev("curW"),app.ev("curReps")]).toEqual([sg.w,sg.reps]);
        expect(app.texto("#lr")).toBe(String(sg.reps));});
      app.reiniciarMemoria();});
    test("los registros de v35 sin rutina cuentan como de cualquiera, y mirar no escribe datos",app=>{
      const viejos=()=>{const D=dos();D.rp_logs[RM]=D.rp_logs[RM].map(r=>({date:r.date,sets:r.sets}));return D;};
      abre(app,viejos,"gym_empuje",RM);
      expect(dicePrevio(app)).toBe("Serie 1 la última vez: 70 kg × 10 · usar");
      /* con uno de esta rutina, manda el suyo aunque sea mas viejo */
      abre(app,()=>{const D=viejos();D.rp_logs[RM][0].k="gym_empuje";return D;},"gym_empuje",RM);
      expect(dicePrevio(app)).toBe("Serie 1 la última vez: 50 kg × 12 · usar");
      /* una rutina que ya no existe no se nombra, y una serie sin reps no se ofrece */
      abre(app,()=>{const D=viejos();D.rp_logs[RM]=[{date:F.fecha(5),k:"ya_no_existe",sets:[{w:40,reps:8}]}];return D;},"gym_empuje",RM);
      expect(dicePrevio(app)).toBe("Serie 1 la última vez: 40 kg × 8 · usar");
      abre(app,()=>{const D=viejos();D.rp_logs[RM]=[{date:F.fecha(5),sets:[{w:40}]}];return D;},"gym_empuje",RM);
      expect(previo(app)).toBe(null);
      const antes=app.foto();app.w.renderStep();app.w.renderStep(true);expect(app.foto()).toEqual(antes);
      app.reiniciarMemoria();});
    test("a 320 px la pastilla no aleja «Registrar serie»: ocupa el sitio de la línea de ayuda, bajo los números, y se ve entera sobre el botón",async app=>{
      try{app.frame.style.width="320px";app.frame.style.height="568px";
        abre(app,dos,"gym_empuje",RM);
        const y=el=>el.getBoundingClientRect(),bt=()=>y(app.$("#guided .gbtn.go"));
        const antes=bt().top,otra=app.$("#guided .gayuda"),alto=el=>{const c=app.w.getComputedStyle(el);return y(el).height+parseFloat(c.marginTop)+parseFloat(c.marginBottom);},ao=alto(otra);
        await registra(app);const p=app.$("#guided .previo");expect(app.$("#guided .gayuda")).toBe(null);
        expect(y(p).top).not.toBeLessThan(y(app.$("#guided .logrow")).bottom);
        expect(y(p).height).not.toBeLessThan(44);expect(alto(p)).not.toBeGreaterThan(ao+1);
        /* el boton sigue en su sitio, y la pastilla nunca queda bajo el pie */
        expect(Math.abs(bt().top-antes)<=1).toBe(true);expect(bt().bottom).not.toBeGreaterThan(568);
        p.scrollIntoView({block:"nearest"});expect(y(p).bottom).not.toBeGreaterThan(y(app.$("#guided .gpie")).top);}
      finally{app.frame.style.width="400px";app.frame.style.height="800px";}
      app.reiniciarMemoria();});
  });

  /* ==== HU-19: cambiar el ejercicio desde la serie ==== */
  escenario("Guiado · cambiar el ejercicio, solo hoy o para siempre (HU-19)",Fixtures.largo(F.dueno),()=>{
    const VETOS=["remo_db","remo_inclinado","peso_muerto_rumano_db","encogimientos_db"];
    const GYM=["gym_empuje","gym_tiron","gym_pierna"];
    test("«Solo hoy» vive en la sesión de hoy: la lista da el sustituto solo con ella viva, y rp_swaps no cambia",async app=>{
      abre(app);const swaps=app.leer("rp_swaps"),antes=ids(app,K),i=antes.indexOf(PB);
      await cambia(app,PD,SOLO);
      const s=app.leer("rp_session");
      expect([s.key,s.date,s.swapHoy]).toEqual([K,HOY,{[PB]:PD}]);
      expect(app.leer("rp_swaps")).toEqual(swaps);
      const con=antes.slice();con[i]=PD;expect(ids(app,K)).toEqual(con);
      /* otra rutina con los mismos ejercicios no se entera */
      expect(ids(app,"gym_tiron").indexOf("remo_maquina")>=0).toBe(true);
      /* de otro dia, de otra rutina o sin sesion: el original */
      app.w.jset("rp_session",Object.assign({},s,{date:AYER}));expect(ids(app,K)).toEqual(antes);
      app.w.jset("rp_session",Object.assign({},s,{key:"gym_tiron"}));expect(ids(app,K)).toEqual(antes);
      app.w.clearSess();expect(ids(app,K)).toEqual(antes);
      app.reiniciarMemoria();});
    test("«Siempre en esta rutina» lo guarda como cambio de la rutina, se ve en su lista y se puede volver al original",async app=>{
      abre(app);const antes=ids(app,K);
      await cambia(app,"flexiones",SIEMPRE);
      expect(app.leer("rp_swaps")[K][PB]).toBe("flexiones");
      expect((app.leer("rp_session")||{}).swapHoy).toBeFalsy();
      expect(paso(app)).toEqual(["flexiones",1]);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      const fila=app.$('#routine .ex[data-ex="flexiones"]');expect(!!fila).toBe(true);expect(app.$('#routine .ex[data-ex="'+PB+'"]')).toBe(null);
      expect(fila.textContent).not.toContain("solo hoy");
      /* desde la lista, la misma hoja: el original primero */
      [...fila.querySelectorAll(".chip")].find(c=>c.textContent.indexOf("Cambiar")>=0).click();await app.espera(320);
      const o=app.$('#swapBody .planopt[data-ex="'+PB+'"]');expect(o.textContent).toContain("Ejercicio principal");
      expect(app.$("#swapBody .planopt")).toBe(o);await elige(app,PB,SIEMPRE);
      expect((app.leer("rp_swaps")[K]||{})[PB]).toBe(undefined);
      await app.hasta(()=>app.$('#routine .ex[data-ex="'+PB+'"]'),3000,"la lista repintada");
      expect(ids(app,K)).toEqual(antes);
      app.reiniciarMemoria();});
    test("en el gimnasio nunca se propone lo vetado, lo excluido ni espalda con mancuernas",app=>{
      const EX=app.ev("EX"),Z=app.ev("ZONAS"),R=app.ev("ROUTINES");let vistos=0;
      const fuera=["remo_polea","aperturas_db","press_frances"],LADO=["sentadilla_bulgara cuadriceps","zancadas_db cuadriceps","curl_concentrado biceps"];   /* los unicos que relevan por lado a uno que no lo es */
      [null,fuera].forEach(ex=>{app.reiniciarMemoria();const D=F.dueno();D.rp_swaps={};if(ex)D.rp_excluidos=Object.fromEntries(ex.map(id=>[id,{date:AYER,motivo:"gusto"}]));app.sembrar(D);
        GYM.forEach(k=>R[k].list.concat(app.w.extrasOn(k)).forEach(o=>{const c=app.w.candidatosCambio(k,o),lista=ids(app,k),decl=(R[k].swaps||{})[o]||[];vistos+=c.length;
          const mal=c.filter(id=>VETOS.indexOf(id)>=0||(ex||[]).indexOf(id)>=0||(Z[id].eq==="mancuerna"&&Z[id].p[0]==="espalda")||lista.indexOf(id)>=0||!EX[id]||EX[id].del);
          expect([k,o,mal]).toEqual([k,o,[]]);
          /* primero los de la rutina, y como mucho cinco mas: mismo musculo, conteo y carga */
          const d=decl.filter(id=>c.indexOf(id)>=0),resto=c.slice(d.length);
          expect(c.slice(0,d.length)).toEqual(d);expect(resto.length).toBeLessThan(6);
          /* y de esos, delante los que hacen el mismo movimiento (HU-87) o valen por el: la búlgara y la zancada en una prensa (HU-108) */
          const mf=resto.map(id=>!!app.ev("releva")(id,o)),no=mf.indexOf(false);expect([k,o,no>=0&&mf.lastIndexOf(true)>no]).toEqual([k,o,false]);
          resto.forEach(id=>expect([id,Z[id].p[0],EX[id].type,EX[id].load]).toEqual([id,Z[o].p[0],LADO.includes(id+" "+Z[o].p[0])?EX[o].type+"_side":EX[o].type,EX[o].load]));}));});
      expect(vistos).toBeGreaterThan(20);
      app.reiniciarMemoria();});
    test("en casa no se proponen máquinas, poleas ni barras",app=>{
      app.reiniciarMemoria();app.sembrar(F.madre);const Z=app.ev("ZONAS"),R=app.ev("ROUTINES");
      ["salud_fuerza_a","salud_fuerza_b","salud_equilibrio"].forEach(k=>R[k].list.forEach(o=>{
        const mal=app.w.candidatosCambio(k,o).filter(id=>["maquina","polea","barra","pullbar","banco"].indexOf(Z[id].eq)>=0);expect([k,o,mal]).toEqual([k,o,[]]);}));
      app.reiniciarMemoria();});
    test("la hoja ofrece primero los de la rutina y cada uno dice su última vez o «Nuevo para ti»",async app=>{
      abre(app,()=>{const D=F.dueno();D.rp_logs[PD]=[{date:F.fecha(6),k:"gym_tiron",t:1,sets:[{w:42.5,reps:12},{w:45,reps:10}]}];return D;});
      await app.espera(320);boton(app,"Cambiar ejercicio").click();
      const filas=app.$$("#swapBody .planopt[data-ex]");
      expect(filas.map(f=>f.dataset.ex)).toEqual([PB].concat(app.w.candidatosCambio(K,PB)));
      expect(filas[1].dataset.ex).toBe("flexiones");
      /* los que solo se le parecen, aparte y plegados; cada fila, con su figura y su aparato */
      expect(filas.filter(f=>f.closest("details")).map(f=>f.dataset.ex)).toEqual(filas.slice(2).map(f=>f.dataset.ex));expect(filas[2].closest("details").open).toBe(false);
      filas.forEach(f=>expect(!!f.querySelector(".diag").firstElementChild).toBe(true));
      expect(app.texto('#swapBody .planopt[data-ex="'+PD+'"] .optsub')).toContain("Máquina");
      const sub=id=>app.texto('#swapBody .planopt[data-ex="'+id+'"] .optsub');
      expect(sub(PD)).toContain("Última vez 45 kg × 10");
      filas.slice(1).forEach(f=>expect(sub(f.dataset.ex)).toMatch(/Última vez \d|Nuevo para ti/));
      expect(sub("flexiones")).toContain("Nuevo para ti");
      app.w.closeSwap();await sinHoja(app);
      /* mirar no cambia nada ni deja sesion */
      expect(app.leer("rp_session")).toBe(null);expect(paso(app)).toEqual([PB,1]);
      app.reiniciarMemoria();});
    test("con series hechas, la hoja avisa de que se quedan en el original y el guiado queda en la serie 1 del nuevo",async app=>{
      abre(app);await registra(app,30,8);await registra(app,30,7);expect(paso(app)).toEqual([PB,3]);
      await app.espera(320);boton(app,"Cambiar ejercicio").click();
      expect(app.texto("#swapBody")).toContain("Las 2 series ya hechas se quedan en "+app.ev("EX."+PB+".name"));
      await elige(app,PD,SOLO);
      expect(paso(app)).toEqual([PD,1]);
      expect([reps(app,PB),reps(app,PD)]).toEqual([["30x8","30x7"],[]]);
      expect([app.texto("#lw"),app.texto("#lr")]).toEqual([app.w.fmtC(app.w.suggestLoad(PD).w),String(app.w.suggestLoad(PD).reps)]);
      await registra(app,40,12);
      expect([reps(app,PB),reps(app,PD)]).toEqual([["30x8","30x7"],["40x12"]]);
      /* las dos salen en la lista, el original hecho y antes, y «X de Y» no se pasa */
      const l=ids(app,K);expect(l.indexOf(PB)).toBe(l.indexOf(PD)-1);
      let st=app.w.sessStats(K);expect([st.exDone,st.exTotal,st.sets]).toEqual([2,l.length,3]);
      expect(app.w.pendientes(K)).not.toContain(PB);
      app.w.openFinish();const fin=app.texto("#finov .finlist");
      expect(fin).toContain("30 kg c/u × 8 · 30 kg c/u × 7");expect(fin).toContain("40 kg × 12");
      app.$("#finov").classList.remove("show");
      app.w.finish();
      const de=id=>app.leer("rp_logs")[id].filter(r=>r.date===HOY).map(r=>[r.k,r.sets.map(x=>x.w+"x"+x.reps)]);
      expect([de(PB),de(PD)]).toEqual([[[K,["30x8","30x7"]]],[[K,["40x12"]]]]);
      const h=app.leer("rp_history")[0];expect([h.exDone<=h.exTotal,h.exBaseDone,h.sets]).toEqual([true,2,3]);
      app.reiniciarMemoria();});
    test("lo que otro hueco hace hoy o tiene en el programa no se ofrece: ningún ejercicio desaparece mañana",async app=>{
      /* curl con barra por el de mancuernas, solo hoy; el predicador no puede quedarse con la barra */
      const T="gym_tiron",CB="curl_barra",CM="curl_biceps_db",CP="curl_predicador";
      abre(app,null,T,CB);await cambia(app,CM,SOLO);
      const ofrece=o=>app.w.opcionesCambio(T,o);
      expect(ofrece(CP)).not.toContain(CB);expect(ofrece(CP)).not.toContain(CM);
      /* para siempre: si el original del primero lo ocupa el segundo, no se le ofrece al primero */
      app.reiniciarMemoria();app.sembrar(()=>{const D=F.dueno();D.rp_swaps={[T]:{[CB]:CM,[CP]:CB}};return D;});
      expect(ids(app,T)).toContain(CB);expect(ids(app,T)).toContain(CM);
      expect(ofrece(CB)).not.toContain(CB);
      app.reiniciarMemoria();});
    test("con cambios cruzados ya guardados, cada hueco de la rutina sigue teniendo su ejercicio",app=>{
      const T="gym_tiron",CB="curl_barra",CP="curl_predicador";
      const con=w=>{app.sembrar(()=>{const D=F.dueno();D.rp_swaps=w?{[T]:w}:{};return D;});return ids(app,T);},total=con().length;
      /* el predicador por la barra, que sigue en su sitio: vuelve el predicador */
      let l=con({[CP]:CB});expect(l).toHaveLength(total);expect(l).toContain(CP);expect(l).toContain(CB);
      /* dos por el mismo: el segundo vuelve al suyo */
      expect(con({[CB]:"curl_biceps_db",[CP]:"curl_biceps_db"})).toHaveLength(total);
      /* un sustituto que ya no existe deja el original */
      l=con({[CB]:"no_existe"});expect(l).toHaveLength(total);expect(l).toContain(CB);
      app.reiniciarMemoria();});
    test("un ejercicio propio borrado deja de sustituir al de la rutina",app=>{
      app.sembrar(()=>{const D=F.dueno();D.rp_custom={u_x:{name:"Prensa mía",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"pecho",eq:"maquina",steps:[]}};
        D.rp_swaps={[K]:{[PB]:"u_x"}};return D;});
      app.w.mergeCustom();expect(ids(app,K)).toContain("u_x");expect(ids(app,K)).not.toContain(PB);
      app.w.__respuestaConfirm=true;app.w.delCustom(K,"u_x");app.w.__respuestaConfirm=false;
      expect(ids(app,K)).toContain(PB);expect(ids(app,K)).not.toContain("u_x");
      app.sembrar({});app.w.mergeCustom();app.reiniciarMemoria();});
    test("cambiado a medias con el nuevo sin hacer, el aviso de la semana pide lo mismo que contará al cerrar",async app=>{
      abre(app);await registra(app,30,8);await cambia(app,PD,SOLO);
      const c=app.w.cuentaBase(K,[PB]);expect(c.exBaseDone).toBe(1);
      app.w.finish();const h=app.leer("rp_history")[0];expect([h.exBase,h.exBaseDone]).toEqual([c.exBase,1]);
      app.reiniciarMemoria();app.sembrar(F.dueno);expect(app.w.cuentaBase(K,[PB]).exBase).toBe(c.exBase);});
    test("borrada la única serie del original cambiado, sigue el botón para ir al nuevo",async app=>{
      abre(app);await registra(app,30,8);await cambia(app,PD,SOLO);app.w.guidedBack();expect(paso(app)[0]).toBe(PB);
      app.w.delSet(PB,"s",-1,0,-1);
      const b=app.$$("#guided .exact").find(x=>x.textContent.indexOf("Seguir con")>=0);expect(!!b).toBe(true);
      await app.espera(320);b.click();expect(paso(app)[0]).toBe(PD);app.reiniciarMemoria();});
    test("si la versión corta deja fuera al nuevo, no se ofrece «Seguir con» él; al volver a la completa, sí",async app=>{
      const sigue=()=>app.$$("#guided .exact").find(x=>x.textContent.indexOf("Seguir con")>=0),
        corrige=()=>{app.w.startRoutine(PB);expect([paso(app)[0],app.texto("#guided .hechonota")]).toEqual([PB,"Hoy lo cambiaste por otro: estas series se quedan aquí."]);};
      abre(app);await registra(app,30,8);await cambia(app,PD,SOLO);
      const s=app.leer("rp_session");s.recorte={min:30,quitar:[PB],series:{}};localStorage.setItem("rp_session",JSON.stringify(s));
      expect(ids(app,K)).not.toContain(PD);corrige();expect(!!sigue()).toBe(false);
      expect(app.w.ponRecorte(K,0)).toBe(true);corrige();const b=sigue();expect(!!b).toBe(true);
      await app.espera(320);b.click();expect(paso(app)[0]).toBe(PD);app.reiniciarMemoria();});
    test("cambiar dos veces y volver al original: cada serie sigue en el suyo y se sigue donde se iba",async app=>{
      abre(app);await registra(app,30,8);await cambia(app,PD,SOLO);await registra(app,40,12);
      await cambia(app,"flexiones",SOLO);expect(paso(app)).toEqual(["flexiones",1]);
      let l=ids(app,K);expect(l.filter(x=>[PB,PD,"flexiones"].indexOf(x)>=0)).toEqual([PB,PD,"flexiones"]);
      expect(new Set(l).size).toBe(l.length);
      await cambia(app,PB,SOLO);
      expect(paso(app)).toEqual([PB,2]);expect(app.leer("rp_session").swapHoy).toBeFalsy();
      expect([reps(app,PB),reps(app,PD)]).toEqual([["30x8"],["40x12"]]);
      l=ids(app,K);expect(l.filter(x=>[PB,PD,"flexiones"].indexOf(x)>=0)).toEqual([PD,PB]);
      await registra(app,30,7);expect(reps(app,PB)).toEqual(["30x8","30x7"]);
      app.reiniciarMemoria();});
    test("la flecha desde el sustituto corrige la última serie del original, sin duplicarla, y se vuelve al sustituto",async app=>{
      abre(app);await registra(app,30,8);await registra(app,30,7);await cambia(app,PD,SOLO);await app.espera(320);
      app.$('#guided .gtop .icbtn[aria-label="Paso anterior"]').click();
      expect(paso(app)).toEqual([PB,2]);expect(app.texto("#guided .last.corrige")).toContain("Corrigiendo la serie 2");
      expect(boton(app,"Cambiar ejercicio")).toBeFalsy();
      await registra(app,30,9);
      expect(reps(app,PB)).toEqual(["30x8","30x9"]);expect(paso(app)).toEqual([PD,1]);
      /* desde la lista, tocar el original tambien corrige y no anade */
      app.w.startRoutine(PB);expect(paso(app)).toEqual([PB,1]);await registra(app,31,8);
      expect(reps(app,PB)).toEqual(["31x8","30x9"]);
      app.w.clearTimer();app.reiniciarMemoria();});
    test("al volver a la rutina o recargar se sigue en el sustituto, y «solo hoy» se ve en la lista",async app=>{
      abre(app);await registra(app,30,8);await cambia(app,PD,SOLO);await registra(app,40,12);expect(paso(app)).toEqual([PD,2]);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(app.$('#routine .ex[data-ex="'+PD+'"]').textContent).toContain("solo hoy");
      expect(app.$('#routine .ex[data-ex="'+PB+'"]').textContent).toContain("cambiado");
      app.reiniciarMemoria();app.w.openRoutine(K);app.$("#routCta .btn").click();expect(paso(app)).toEqual([PD,2]);
      app.reiniciarMemoria();app.w.resumeGuided(K);expect(paso(app)).toEqual([PD,2]);
      app.reiniciarMemoria();});
    test("cambiado desde la lista a mitad del ejercicio, «Continuar» abre la serie 1 del nuevo",async app=>{
      abre(app);await registra(app,30,8);await registra(app,30,8);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      [...app.$$('#routine .ex[data-ex="'+PB+'"] .chip')].find(c=>c.textContent.indexOf("Cambiar")>=0).click();await elige(app,PD,SOLO);
      await app.hasta(()=>app.$('#routine .ex[data-ex="'+PD+'"]'),3000,"la lista repintada");
      app.$("#routCta .btn").click();expect(paso(app)).toEqual([PD,1]);
      expect(reps(app,PB)).toEqual(["30x8","30x8"]);
      app.reiniciarMemoria();});
    test("cambiado con series a medias, «Continuar» sigue en el sustituto y nunca vuelve a pedir el original",async app=>{
      /* salir guarda el paso; aqui sin el atras del historial, que se repite */
      const continua=()=>{app.w.touchSess(app.ev("stepi"));app.reiniciarMemoria();app.w.openRoutine(K);app.$("#routCta .btn").click();return paso(app);};
      abre(app);await registra(app,30,8);await cambia(app,PD,SOLO);await registra(app,40,12);
      /* se mira otro sin anotar nada: lo que quedo a medias es el sustituto, no el original */
      app.w.startRoutine("fondos_paralelas");expect(continua()).toEqual([PD,2]);
      app.w.markCheck(K,PD,true);app.w.startRoutine("fondos_paralelas");
      const p=continua();expect([PB,PD].indexOf(p[0])).toBe(-1);
      expect([reps(app,PB),reps(app,PD)]).toEqual([["30x8"],["40x12"]]);
      app.reiniciarMemoria();});
    test("la sesión de ayer que se rescata cierra con su sustituto: ni se pierde el visto ni cambia la lista de hoy",app=>{
      app.reiniciarMemoria();const D=F.dueno();
      D.rp_session={v:1,key:K,date:AYER,startedAt:F.momento(1,18,0).getTime(),lastAt:1,stepi:9,src:"guided",swapHoy:{[PB]:PD,cruce_poleas:"cruce_poleas"},log:{}};
      D.rp_checks={[AYER]:{[K]:{[PD]:true}}};app.sembrar(D);
      expect(app.w.sessStats(K,AYER).ids).toEqual([PD]);
      expect(ids(app,K)).toContain(PB);
      const r=app.w.finishSession(K,"sheet");expect(!!r&&!r.lleno).toBe(true);
      const u=app.leer("rp_logs")[PD].slice(-1)[0];expect([u.date,u.k,u.checked]).toEqual([AYER,K,true]);
      expect(app.leer("rp_history")[0].exBaseDone).toBe(1);
      expect(ids(app,K)).not.toContain(PD);
      app.reiniciarMemoria();});
    test("al cruzar la medianoche seguido, «Solo hoy» dura lo que el entreno: todas las series en el sustituto y en su día (HU-136)",async app=>{
      abre(app,F.vacio);const RD=app.w.Date;let t=0;
      app.w.Date=class extends RD{constructor(...a){if(a.length)super(...a);else super(t);}static now(){return t;}};
      try{
        const noche=new Date(),madrugada=new Date();noche.setHours(23,59,50,0);madrugada.setDate(madrugada.getDate()+1);madrugada.setHours(0,0,10,0);
        t=noche.getTime();abre(app,F.vacio);await cambia(app,PD,SOLO);await registra(app,40,12);t=madrugada.getTime();await registra(app,40,11);
        await app.espera(320);app.w.gAdjSets(1);expect(ids(app,K)).toContain(PD);expect(ids(app,K)).not.toContain(PB);app.w.finish();
        expect((app.leer("rp_logs")||{})[PD].map(r=>[r.date,r.k,r.sets.map(x=>x.w+"x"+x.reps)])).toEqual([[F.ds(noche),K,["40x12","40x11"]]]);expect((app.leer("rp_logs")||{})[PB]).toBeFalsy();
      }finally{app.w.Date=RD;app.reiniciarMemoria();}});
    test("dejado más de tres horas y seguido pasada la medianoche con «Solo hoy», cada serie se guarda una vez, en el sustituto y en su día, y la lista vuelve al programa",async app=>{
      abre(app,F.vacio);const RD=app.w.Date;let t=0;
      app.w.Date=class extends RD{constructor(...a){if(a.length)super(...a);else super(t);}static now(){return t;}};
      try{
        const noche=new Date(),madrugada=new Date();noche.setHours(20,59,50,0)
        madrugada.setDate(madrugada.getDate()+1);madrugada.setHours(0,0,10,0);
        t=noche.getTime();abre(app,F.vacio);await cambia(app,PD,SOLO);await registra(app,40,12);
        t=madrugada.getTime();await registra(app,40,11);await registra(app,40,10);
        /* rehacer los pasos con el cambio ya caducado no pierde ni mueve nada */
        await app.espera(320);app.w.gAdjSets(1);
        expect(ids(app,K)).toContain(PB);expect(ids(app,K)).not.toContain(PD);
        const l=()=>(app.leer("rp_logs")||{})[PD].map(r=>[r.date,r.k,r.sets.map(x=>x.w+"x"+x.reps)]);
        expect(l()).toEqual([[F.ds(noche),K,["40x12","40x11"]]]);expect(reps(app,PD)).toEqual(["40x10"]);
        app.w.finish();
        expect(l()).toEqual([[F.ds(noche),K,["40x12","40x11"]],[F.ds(madrugada),K,["40x10"]]]);
        expect((app.leer("rp_logs")||{})[PB]).toBeFalsy();
      }finally{app.w.Date=RD;}
      app.reiniciarMemoria();});
    test("tras cerrar, el original cuenta como hecho hoy si se hizo su sustituto",async app=>{
      abre(app);await cambia(app,PD,SOLO);await registra(app,40,12);app.w.finish();
      app.w.openRoutine(K);expect(app.w.hechosVista(K)).toContain(PB);
      expect(app.w.pendientes(K)).not.toContain(PB);
      expect(app.leer("rp_session")).toBe(null);
      app.reiniciarMemoria();});
    test("«Siempre» con el ejercicio ya terminado hoy vale desde la próxima vez",async app=>{
      abre(app);const n=app.w.dose(K,PB).sets;for(let i=0;i<n;i++)await registra(app,30,8);
      app.w.openRoutine(K);const total=ids(app,K).length;
      app.w.openSwap(K,PB);await elige(app,"flexiones",SIEMPRE);
      expect(app.leer("rp_swaps")[K][PB]).toBe("flexiones");
      expect(ids(app,K)).toHaveLength(total);expect(ids(app,K)).toContain(PB);
      app.w.clearSess();expect(ids(app,K)).toContain("flexiones");
      app.reiniciarMemoria();});
    test("un opcional agregado también se cambia, y quitarlo sigue quitando el suyo",async app=>{
      const T="gym_tiron",U="u_l8k2x1";abre(app,F.dueno,T,U);const alt=app.w.candidatosCambio(T,U)[0];expect(!!alt).toBe(true);
      await cambia(app,alt,SOLO);
      expect(paso(app)).toEqual([alt,1]);expect(app.leer("rp_extras")[T]).toContain(U);expect(ids(app,T)).not.toContain(U);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      [...app.$$('#routine .ex[data-ex="'+alt+'"] .chip')].find(c=>c.textContent.indexOf("Quitar")>=0).click();
      expect(app.w.puestosFijos(T).some(x=>x.o===U||x.id===U)).toBe(false);expect(ids(app,T)).not.toContain(alt);expect(ids(app,T)).not.toContain(U);
      app.reiniciarMemoria();});
    test("un original cambiado para siempre que se vuelve a agregar es él mismo, y quitarlo no deshace el cambio",async app=>{
      const CP="cruce_poleas",AP="aperturas_db",dos=()=>ids(app,K).filter(x=>x===CP||x===AP).sort();app.reiniciarMemoria();app.sembrar(F.dueno);
      const l=(app.w.mergeCustom(),ids(app,K));expect(app.leer("rp_swaps")[K][CP]).toBe(AP);app.w.openRoutine(K);app.w.agregaYPinta(K,CP);
      expect(dos()).toEqual([AP,CP]);
      app.w.startRoutine(CP);expect(paso(app)[0]).toBe(CP);
      /* cada uno en su puesto: cambiar uno no toca al otro */
      await cambia(app,"pec_deck",SOLO);expect(ids(app,K)).toContain(AP);expect(ids(app,K)).not.toContain(CP);
      app.w.openRoutine(K);app.w.quitaYPinta(K,CP);
      expect(dos()).toEqual([AP]);expect(app.$('#routine .ex[data-ex="pec_deck"]')).toBe(null);expect(ids(app,K)).toEqual(l);
      app.reiniciarMemoria();});
    test("el asistente ve el sustituto: lo permite, no lo agrega otra vez, y lo dictado del original de hoy se queda en el original",async app=>{
      const D=F.dueno();D.__crudo={ia_clave:"prueba-0000-no-es-una-clave-abcd"};D.ia_ajustes={consentimiento:{v:3,fecha:"2026-12-01"}};
      abre(app,D);await cambia(app,PD,SOLO);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      const extras=[app.leer("rp_extras"),app.leer("rp_rutinas")],dicta=async f=>{app.w.iaDictarAbrir();
        app.ev("Object.assign(iaD,{fase:'confirmar',perm:iaCandidatos(iaD.k),filas:"+JSON.stringify(f)+"});iaPinta()");
        const t=app.texto("#iaBody");app.w.iaGuardar();await app.hasta(()=>!app.$("#iaov.show"),3000,"que se cierre la hoja");await app.espera(320);return t;};
      expect(app.w.iaCandidatos(K)).toContain(PD);
      const t1=await dicta([{ejercicio_id:PD,peso_kg:40,reps:12,segundos:null,rir:null}]);
      expect(t1).not.toContain("al guardar se agrega");
      expect([reps(app,PD),reps(app,PB)]).toEqual([["40x12"],[]]);
      const t2=await dicta([{ejercicio_id:PB,peso_kg:30,reps:8,segundos:null,rir:null}]);
      expect(t2).not.toContain("al guardar se agrega");
      expect([reps(app,PD),reps(app,PB)]).toEqual([["40x12"],["30x8"]]);
      expect([app.leer("rp_extras"),app.leer("rp_rutinas")]).toEqual(extras);
      const l=ids(app,K);expect(l.filter(x=>x===PB||x===PD)).toEqual([PB,PD]);
      const st=app.w.sessStats(K);expect([st.exDone,st.sets,st.exTotal]).toEqual([2,2,l.length]);
      app.reiniciarMemoria();});
    test("con el teléfono lleno no cambia a medias: avisa y sigue el original, con sus series",async app=>{
      abre(app);await registra(app,30,8);const S=app.w.Storage.prototype,orig=S.setItem,antes=app.foto(),l=ids(app,K);
      S.setItem=function(){throw new app.w.DOMException("sin espacio","QuotaExceededError");};
      try{await cambia(app,PD,SOLO);expect(app.texto("#toast")).toContain("No cupo");
        await cambia(app,"flexiones",SIEMPRE);}finally{S.setItem=orig;}
      expect(app.foto()).toEqual(antes);expect(ids(app,K)).toEqual(l);expect(paso(app)[0]).toBe(PB);
      app.reiniciarMemoria();});
    test("un toque doble en «Cambiar ejercicio» o en la opción no hace nada más",async app=>{
      const abierta=()=>app.$("#swapov").classList.contains("show");
      abre(app);await app.espera(320);boton(app,"Cambiar ejercicio").click();
      const f=app.$('#swapBody .planopt[data-ex="'+PD+'"]');f.click();
      expect(abierta()).toBe(true);expect(app.leer("rp_session")).toBe(null);expect(ids(app,K)).toContain(PB);
      await app.espera(320);f.click();f.click();app.$("#guided .gbtn.go").click();
      await sinHoja(app);expect(paso(app)).toEqual([PD,1]);expect(reps(app,PD)).toEqual([]);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");await app.espera(620);
      /* y en la lista, igual */
      [...app.$$('#routine .ex[data-ex="'+PD+'"] .chip')].find(c=>c.textContent.indexOf("Cambiar")>=0).click();
      app.$('#swapBody .planopt[data-ex="flexiones"]').click();expect(ids(app,K)).toContain(PD);expect(abierta()).toBe(true);
      app.w.closeSwap();await sinHoja(app);
      app.reiniciarMemoria();});
    test("con otra rutina a medias, desde la lista se cambia para siempre pero no solo hoy: la otra sigue entera",async app=>{
      abre(app,F.dueno,"gym_tiron","jalon_pecho");await registra(app,50,10);const s=app.leer("rp_session");
      app.w.openRoutine(K);app.w.openSwap(K,PB);
      expect(boton(app,SOLO,"#swapBody")).toBeFalsy();expect(app.texto("#swapBody")).toContain("a medias");
      await app.espera(320);app.$('#swapBody .planopt[data-ex="flexiones"]').click();await sinHoja(app);
      expect(app.leer("rp_swaps")[K][PB]).toBe("flexiones");expect(app.leer("rp_session")).toEqual(s);
      app.reiniciarMemoria();});
    test("exportar e importar con la sesión en curso conserva el cambio de hoy, y se sigue en él",async app=>{
      abre(app);await registra(app,30,8);await cambia(app,PD,SOLO);await registra(app,40,12);const l=ids(app,K),s=app.leer("rp_session");
      expect(await idaYVuelta(app)).toEqual([]);
      expect(app.leer("rp_session").swapHoy).toEqual({[PB]:PD});expect(app.leer("rp_session")).toEqual(s);
      expect(ids(app,K)).toEqual(l);
      app.w.resumeGuided(K);expect(paso(app)).toEqual([PD,2]);
      app.reiniciarMemoria();});
    test("con datos de v35, la lista, la cuenta de la sesión y el guiado son los de siempre, y los minutos, los de esa lista",app=>{
      const R=app.ev("ROUTINES"),EX=app.ev("EX");
      /* la lista de siempre, escrita aparte: los cambios de rp_swaps y los agregados al final del entrenamiento */
      const lista=(k,D)=>{const r=R[k],sw=(D.rp_swaps||{})[k]||{},w=r.warm||[],se=r.secondary||[],b=[[],[],[]],v={};
        r.list.forEach(o=>{const id=sw[o]||o;if(v[id])return;v[id]=1;b[(w.indexOf(o)>=0||EX[id].tag==="calent")?0:se.indexOf(o)>=0?2:1].push(id);});
        ((D.rp_extras||{})[k]||[]).forEach(id=>{if(EX[id]&&!v[id]){v[id]=1;b[1].push(id);}});return b[0].concat(b[1],b[2]);};
      [F.dueno,F.madre,F.sinCerrar].forEach(f=>{const D=f();app.reiniciarMemoria();app.sembrar(D);app.w.mergeCustom();
        Object.keys(R).forEach(k=>{const l=lista(k,D);expect([k,ids(app,k)]).toEqual([k,l]);
          /* HU-97: en el gimnasio, 30 s mas por llegar al primer ejercicio con peso y la aproximacion de cada uno:
             dos en el primero (95 y 47,5 s), una en el primero de un musculo nuevo (51 s). HU-132: entre dos de fuerza, en vez de los 15 s,
             90 si comparten musculo o 45 si no, sin pasar del descanso del que viene */
          const Z=app.ev("ZONAS"),MU=app.ev("MUSC"),gym=R[k].group==="Gimnasio",ya=[];let van=0,antes=null;
          const mas=id=>{const o=Object.entries((D.rp_swaps||{})[k]||{}).find(x=>x[1]===id),z=(Z[id]||{p:[]}).p.concat((Z[id]||{}).s||[]),a=antes;antes=null;
            if((EX[id].load!==true&&EX[id].tag!=="carga")||EX[id].tag==="calent"||(R[k].warm||[]).indexOf(o?o[0]:id)>=0)return 0;
            const suyo=x=>Object.keys(MU[x]||{}).filter(m=>MU[x][m]===1).concat((Z[x]||{p:[]}).p[0]||[]),e=a?Math.min(suyo(a).some(m=>suyo(id).indexOf(m)>=0)?90:45,app.w.dose(k,id).rest)-15:gym&&EX[id].load===true?30:0;antes=id;
            if(!gym||EX[id].load!==true)return e;
            const s=!van?10*3.5+30+5*3.5+30:!z.length||z.some(m=>ya.indexOf(m)>=0)?0:6*3.5+30;van++;ya.push(...z);return e+s;};
          const seg=l.reduce((a,id)=>{const e=EX[id],d=app.w.dose(k,id),n=d.sets||1,ld=/_side$/.test(e.type)?2:1;
            return a+mas(id)+(e.type==="cardio"?(d.holdSec||0)+10:n*(/^hold/.test(e.type)?(d.holdSec||30)*ld:(d.reps||10)*3.5*ld)+(n>1?(n-1)*d.rest:0)+15);},0);
          expect([k,app.w.estMinutes(k)]).toEqual([k,Math.max(1,Math.round(seg/60))]);
          expect([k,[...new Set(app.w.buildSteps(k).map(s=>s.id))],app.w.sessStats(k).exTotal]).toEqual([k,l,l.length]);});});
      app.reiniciarMemoria();});
  });

  /* ==== HU-107: lo que cambia la rutina en pleno descanso no para el reloj ==== */
  escenario("Guiado · nada de lo que cambia descansando borra el reloj (HU-107)",F.dueno,()=>{
    const descansa=async(app,w,r)=>{await app.espera(320);app.calma();app.ev("curW="+w+";curReps="+r+";curRir=null");app.w.logSet();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");app.calma();};
    const reloj=app=>[app.ev("restEnds"),app.ev("tId"),app.$("#guided .ring.rest")],mismo=(app,a)=>reloj(app).map((x,i)=>x===a[i]),T=[true,true,true],sigue=app=>app.texto("#guided .gsig .nextup").replace(/\s+/g," ");
    test("«Cambiar ejercicio» y «Deshacer» del aviso: el descanso sigue y anuncia el nuevo, y el de antes al deshacer",async app=>{
      abre(app);const D=app.w.doseHoy(K,PB).sets;await descansa(app,30,8);let a=reloj(app);
      app.w.openSwap(K,PB);await elige(app,PD,SOLO);expect(mismo(app,a)).toEqual(T);expect(sigue(app)).toMatch(new RegExp("^Después: "+app.ev("sinParentesis")(PD)+", \\d+ kg × \\d+$"));
      app.w.skipRest();expect(paso(app)).toEqual([PD,1]);expect([app.w.isChecked(K,PB),reps(app,PB)]).toEqual([false,["30x8"]]);
      /* no volver a proponer uno, registrar la primera del que entra y arrepentirse a tiempo */
      abre(app);const o=ids(app,K);app.w.openExcluir(PB);await app.espera(320);boton(app,"No volver a proponer","#swapBody").click();await sinHoja(app);const en=paso(app)[0];expect(en).not.toBe(PB);
      await descansa(app,20,9);a=reloj(app);const t=app.$("#toast .tact");expect(t.textContent).toBe("Deshacer");t.click();
      expect(mismo(app,a)).toEqual(T);expect(sigue(app)).toMatch(new RegExp("^Después: "+app.ev("sinParentesis")(PB)+", "));app.w.skipRest();expect(paso(app)).toEqual([PB,1]);expect(reps(app,en).map(x=>x.split("x")[1])).toEqual(["9"]);app.reiniciarMemoria();});
    /* HU-119: se decia «Sigue: Serie 3 de 3» y al acabar el descanso se pasaba a otro ejercicio. Lo destapo un paseo al azar */
    test("con series dictadas al entrenador delante de la serie abierta, el descanso anuncia adonde va de verdad (HU-119)",async app=>{
      abre(app);const D=app.w.doseHoy(K,PB).sets,va=()=>app.ev("sinParentesis(steps[stepi].id)"),dicta=n=>{for(let i=0;i<n;i++)app.w.apuntaSerie(PB,30,8,null,null);app.w.repinta();};
      /* quedan menos: con la segunda y la tercera ya dichas, la que viene es la cuarta y no la tercera */
      expect(D).toBe(4);await descansa(app,30,8);app.w.skipRest();dicta(1);await descansa(app,30,8);
      expect(sigue(app)).toMatch(/^Sigue: Serie 4 de 4/);app.w.skipRest();expect(paso(app)).toEqual([PB,4]);
      /* ya no queda ninguna: viene otro ejercicio, y se anuncia ese */
      abre(app);await descansa(app,30,8);app.w.skipRest();dicta(2);await descansa(app,30,8);const s=sigue(app);
      expect(s).toMatch(/^Después: /);expect(app.leer("rp_session").paso.id).not.toBe(PB);app.w.skipRest();expect(paso(app)[0]).not.toBe(PB);expect(s).toContain(va());app.reiniciarMemoria();});
    test("con «Más» abierta escribiendo la nota: series, salto y molestia no paran el descanso ni la cierran",async app=>{
      abre(app);const D=app.w.doseHoy(K,PB).sets;app.abreMas();const n=app.$("#masBody #notaHoy");n.focus();n.value="codo a 45";n.dispatchEvent(new app.w.Event("input",{bubbles:true}));
      app.ev("curW=30;curReps=8");app.w.logSet();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");n.blur();app.calma();const a=reloj(app),Q=q=>app.$("#masBody "+q);
      expect(!!app.$("#masov.show")).toBe(true);Q('[aria-label="Una serie menos"]').click();expect(mismo(app,a)).toEqual(T);expect(sigue(app)).toContain("Serie 2 de "+(D-1));expect(Q(".stepper b").textContent).toBe(String(D-1));
      app.calma();Q('[onclick*="togglePain"]').click();expect(mismo(app,a)).toEqual(T);expect(Q('[onclick*="togglePain"]').getAttribute("aria-pressed")).toBe("true");
      app.calma();app.w.setInc(5);expect(mismo(app,a)).toEqual(T);expect(app.leer("rp_inc")[PB]).toBe(5);
      expect(!!app.$("#masov.show")).toBe(true);await app.cierraMas();expect(mismo(app,a)).toEqual(T);app.w.skipRest();expect(paso(app)).toEqual([PB,2]);app.reiniciarMemoria();});
    test("lo que se guarda para la notificación con la app fuera dice lo que viene ahora",async app=>{
      abre(app);await descansa(app,30,8);app.w.openSwap(K,PB);await elige(app,PD,SOLO);expect(!!app.$("#guided .ring.rest")).toBe(true);const t=app.w.sigueTexto();
      expect(t).toContain(app.w.shortName(PD));const sg=app.w.suggestLoad(PD);expect(t).toContain(app.w.fmtSet({w:sg.w,reps:sg.reps},PD));
      /* salir en ese descanso guarda ese paso */
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");app.w.startRoutine();expect(paso(app)).toEqual([PD,1]);app.reiniciarMemoria();});
  });

  /* ==== HU-22 y HU-107: dejar un ejercicio para despues del siguiente ==== */
  escenario("Guiado · dejar un ejercicio para después del siguiente (HU-22, HU-107)",F.dueno,()=>{
    const DEJAR="Dejar para después",SEIS="prueba_seis",
      L=[PB,"fondos_paralelas","press_hombro_db","elevaciones_laterales","extension_triceps_polea","elevacion_pantorrilla"];
    /* una rutina de 6 ejercicios con carga, solo mientras dura la prueba */
    const conSeis=async(app,fn)=>{app.ev("ROUTINES."+SEIS+"={name:'Prueba',group:'Gimnasio',cls:'g',desc:'',list:"+JSON.stringify(L)+"}");
      try{await fn();}finally{app.w.clearTimer();app.reiniciarMemoria();app.sembrar(F.dueno);app.ev("delete ROUTINES."+SEIS);}};
    const deja=async app=>{await app.espera(320);const b=enMas(app,DEJAR);if(!b)throw new Error("no está «"+DEJAR+"»");b.click();await app.espera(320);};
    const todas=async(app,w,r)=>{const id=paso(app)[0];while(app.ev("stepi<steps.length&&!!steps[stepi]&&steps[stepi].id")===id&&app.$("#guided .gbtn.go")&&!app.$("#guided .done"))await registra(app,w,r);};
    const orden=app=>app.ev("steps.map(s=>s.id).filter((x,i,a)=>a.indexOf(x)===i)");
    /* l con id justo detras de tras */
    const mueve=(l,id,tras)=>{const q=l.filter(x=>x!==id);q.splice(q.indexOf(tras)+1,0,id);return q;};
    const nom=(app,id)=>app.ev("sinParentesis("+JSON.stringify(id)+")"),vuelve=(app,tras)=>"Vuelve después de "+nom(app,tras);

    test("un nombre largo se lee entero, sin puntos suspensivos, antes y después de dejarlo",async app=>{
      const A="salud_fuerza_a",Z="Zancada estática con apoyo";abre(app,F.vacio,A,"sentadilla_silla");expect(app.masTexto(".vuelve")).toBe("Si lo dejas, vuelve después de "+Z+".");
      await deja(app);expect(app.texto("#toast")).toContain("Vuelve después de "+Z);app.reiniciarMemoria();});
    test("en una rutina de 6, dejar el 2.º lo pone entero detrás del 3.º, lo dice, y vuelve solo al acabarlo; la sesión guarda el orden",app=>conSeis(app,async()=>{
      abre(app,F.dueno,SEIS,L[0]);await todas(app,30,8);expect(paso(app)).toEqual([L[1],1]);
      const n=app.ev("steps.length"),sw=app.leer("rp_swaps"),R=JSON.stringify(app.ev("ROUTINES."+SEIS)),o=mueve(L,L[1],L[2]);
      expect(app.masTexto(".vuelve")).toBe("Si lo dejas, vuelve después de "+nom(app,L[2])+".");
      await deja(app);
      expect(paso(app)).toEqual([L[2],1]);expect(app.texto("#toast")).toContain(vuelve(app,L[2]));
      expect(app.leer("rp_session").order).toEqual(o);
      expect(orden(app)).toEqual(o);expect(ids(app,SEIS)).toEqual(o);
      const d=app.w.dose(SEIS,L[1]).sets;expect(app.ev("steps.length")).toBe(n);
      expect(app.ev("steps.filter(s=>s.id==="+JSON.stringify(L[1])+").map(s=>s.exI+'.'+s.setNo)")).toEqual(Array.from({length:d},(x,i)=>"3."+(i+1)));
      /* el contador va con el orden de hoy, y nada mas cambia */
      expect(app.ev("[steps[stepi].exI,steps[steps.length-1].exI]")).toEqual([2,6]);
      expect(app.leer("rp_swaps")).toEqual(sw);expect(JSON.stringify(app.ev("ROUTINES."+SEIS))).toBe(R);
      await todas(app,20,10);expect(paso(app)).toEqual([L[1],1]);await todas(app,20,10);expect(paso(app)).toEqual([L[3],1]);}));
    test("otro toque lo aplaza uno más, y sigue sin irse al final",app=>conSeis(app,async()=>{
      abre(app,F.dueno,SEIS,L[0]);await deja(app);await todas(app,20,10);expect(paso(app)).toEqual([L[0],1]);
      await deja(app);expect(paso(app)).toEqual([L[2],1]);expect(ids(app,SEIS)).toEqual([L[1],L[2],L[0],L[3],L[4],L[5]]);
      expect(app.texto("#toast")).toContain(vuelve(app,L[2]));}));
    test("con series ya hechas, se conservan y al volver solo salen las que faltan, una vez cada una",app=>conSeis(app,async()=>{
      abre(app,F.dueno,SEIS,L[0]);await registra(app,30,8);await registra(app,30,7);await deja(app);
      expect(paso(app)).toEqual([L[1],1]);expect(reps(app,L[0])).toEqual(["30x8","30x7"]);
      await todas(app,20,10);expect(paso(app)).toEqual([L[0],3]);await todas(app,30,6);
      for(let i=2;i<6;i++){expect(paso(app)[0]).toBe(L[i]);await todas(app,20,10);}
      expect(!!app.$("#guided .done")).toBe(true);
      const n=app.w.dose(SEIS,L[0]).sets,u=app.leer("rp_logs")[L[0]].filter(r=>r.date===HOY);
      expect(u.map(r=>r.sets.map(x=>x.w+"x"+x.reps))).toEqual([["30x8","30x7"].concat(Array.from({length:n-2},()=>"30x6"))]);
      expect(app.leer("rp_history")[0].exDone).toBe(6);expect(app.leer("rp_session")).toBe(null);}));
    test("salir y volver, cambiar las series o recargar deja en el mismo paso y con el mismo orden",app=>conSeis(app,async()=>{
      abre(app,F.dueno,SEIS,L[0]);await registra(app,30,8);await deja(app);await registra(app,20,9);
      const o=mueve(L,L[0],L[1]),mismo=()=>expect([paso(app),orden(app)]).toEqual([[L[1],2],o]);mismo();
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");app.w.resumeGuided(SEIS);mismo();
      await app.espera(320);app.w.gAdjSets(1);mismo();app.w.gAdjSets(-1);mismo();
      app.reiniciarMemoria();app.w.resumeGuided(SEIS);mismo();
      app.reiniciarMemoria();app.w.openRoutine(SEIS);app.$("#routCta .btn").click();mismo();}));
    test("«Continuar» no devuelve al que se acaba de posponer con series a medias: antes el que lo separa, y después sus series que faltan",app=>conSeis(app,async()=>{
      /* salir guarda el paso; aqui sin el atras del historial, que se repite */
      const continua=()=>{app.w.touchSess(app.ev("stepi"));app.reiniciarMemoria();app.w.openRoutine(SEIS);app.$("#routCta .btn").click();return paso(app);};
      abre(app,F.dueno,SEIS,L[0]);await registra(app,30,8);await registra(app,30,7);await deja(app);
      expect(continua()).toEqual([L[1],1]);
      /* otro a medias que no se pospuso si va delante */
      await registra(app,10,10);app.w.startRoutine(L[3]);expect(continua()).toEqual([L[1],2]);
      await todas(app,20,10);expect(continua()).toEqual([L[0],3]);
      expect(reps(app,L[0])).toEqual(["30x8","30x7"]);}));
    test("la lista de la rutina lo enseña en su sitio de hoy, y lo dice; si queda el último, en su propio bloque; y Finalizar también",async app=>{
      const filas=()=>app.$$("#routine .ex[data-ex]").map(x=>x.dataset.ex).slice(0,ids(app,K).length),fila=id=>app.$('#routine .ex[data-ex="'+id+'"]'),
        titulo=id=>fila(id).closest(".exgroup").querySelector(".btit").textContent.trim();
      abre(app);const l0=ids(app,K),sig=l0[l0.indexOf(PB)+1];await registra(app,30,8);await deja(app);app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(filas()).toEqual(ids(app,K));expect(ids(app,K)).toEqual(mueve(l0,PB,sig));
      expect([titulo(PB),fila(PB).textContent.indexOf("aplazado hoy")>=0,fila(sig).textContent.indexOf("aplazado hoy")>=0]).toEqual(["Entrenamiento",true,false]);
      /* tocarlo alli lleva a la serie que falta */
      app.w.startRoutine(PB);expect(paso(app)).toEqual([PB,2]);
      app.w.openFinish();expect(app.texto("#finBody")).toContain(app.ev("sinParentesis")(PB));app.$("#finov").classList.remove("show");
      expect(app.w.cuentaBase(K,[PB]).exBaseDone).toBe(1);
      const [a,b]=l0.slice(-2);app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine(K);app.w.startRoutine(a);await deja(app);expect(paso(app)[0]).toBe(b);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");expect(filas()).toEqual(mueve(l0,a,b));expect(titulo(a)).toContain("Para el final");
      app.reiniciarMemoria();});
    test("dos ocupados seguidos: no se vuelve al que se acaba de dejar, y cada uno sale después del que se dijo; agregar o quitar uno no los mueve",app=>conSeis(app,async()=>{
      abre(app,F.dueno,SEIS,L[1]);await deja(app);expect(paso(app)).toEqual([L[2],1]);await deja(app);
      expect(paso(app)).toEqual([L[3],1]);expect(app.texto("#toast")).toContain(vuelve(app,L[3]));
      expect(ids(app,SEIS)).toEqual([L[0],L[3],L[2],L[1],L[4],L[5]]);
      app.w.jset("rp_extras",{[SEIS]:["pec_deck"]});
      expect(ids(app,SEIS)).toEqual([L[0],L[3],L[2],L[1],L[4],L[5],"pec_deck"]);
      app.w.jset("rp_extras",{[SEIS]:[]});
      /* y dejar todos da la vuelta, sin perder ninguno ni rebotar entre dos */
      const v=[];for(let i=0;i<8;i++){await deja(app);v.push(paso(app)[0]);}
      expect([...new Set(v)].sort()).toEqual(L.slice(1).sort());expect(ids(app,SEIS).slice().sort()).toEqual(L.slice().sort());
      /* con algo hecho por medio ya no son «recien dejados»: el siguiente es el que va detras */
      abre(app,F.dueno,SEIS,L[0]);await deja(app);await registra(app,20,10);await deja(app);expect(paso(app)).toEqual([L[0],1]);
      expect(ids(app,SEIS)).toEqual(L);}));
    test("no sale en el último que queda por hacer, ni en uno ya terminado",app=>conSeis(app,async()=>{
      abre(app,F.dueno,SEIS,L[5]);expect(hay(app,DEJAR)).toBe(false);expect(hay(app,"Saltar ejercicio")).toBe(true);
      /* y dice por que no esta */
      expect(app.masTexto(".vuelve")).toBe("Es el último de la lista: detrás no hay otro para hacer antes.");
      /* y solo si no queda ninguno mas dice que es el ultimo que queda */
      L.slice(0,5).forEach(id=>app.w.markCheck(SEIS,id,true));app.w.startRoutine(L[5]);expect(app.masTexto(".vuelve")).toBe("Es el último que queda: no hay otro para hacer antes.");
      L.slice(0,5).forEach(id=>app.w.markCheck(SEIS,id,false));
      app.w.markCheck(SEIS,L[5],true);app.w.startRoutine(L[4]);expect(hay(app,DEJAR)).toBe(false);
      app.w.startRoutine(L[3]);expect(hay(app,DEJAR)).toBe(true);
      const n=app.w.dose(SEIS,L[3]).sets;for(let i=0;i<n;i++)await registra(app,10,12);
      expect(paso(app)[0]).toBe(L[4]);app.w.guidedBack();expect(paso(app)[0]).toBe(L[3]);expect([hay(app,DEJAR),app.masTexto(".vuelve")]).toEqual([false,""]);}));
    test("otra sesión empieza con el orden del programa: otro día, otra rutina o tras cerrar",app=>conSeis(app,async()=>{
      abre(app,F.dueno,SEIS,L[0]);await registra(app,30,8);await deja(app);
      const s=app.leer("rp_session"),gt=ids(app,"gym_tiron");
      app.w.jset("rp_session",Object.assign({},s,{date:AYER}));app.reiniciarMemoria();
      expect(ids(app,SEIS)).toEqual(L);expect(ids(app,SEIS,AYER)).toEqual(mueve(L,L[0],L[1]));
      app.w.jset("rp_session",s);expect(ids(app,"gym_tiron")).toEqual(gt);expect(ids(app,SEIS)).toEqual(mueve(L,L[0],L[1]));
      app.w.finishSession(SEIS,"sheet");expect(ids(app,SEIS)).toEqual(L);}));
    test("en el repaso de lo que faltó también se puede dejar para después, y vuelve a salir",app=>conSeis(app,async()=>{
      abre(app,F.dueno,SEIS,L[3]);for(let i=3;i<6;i++)await todas(app,20,10);
      expect(app.texto("#guided")).toContain("Te faltan 3 ejercicios");await app.espera(320);app.calma();boton(app,"Hacerlos ahora").click();
      expect(paso(app)).toEqual([L[0],1]);await registra(app,30,8);await deja(app);
      expect(paso(app)).toEqual([L[1],1]);await todas(app,20,10);expect(paso(app)).toEqual([L[0],2]);await deja(app);
      expect(paso(app)).toEqual([L[2],1]);await todas(app,20,10);
      expect(paso(app)).toEqual([L[0],2]);expect(hay(app,DEJAR)).toBe(false);await todas(app,30,8);
      expect(!!app.$("#guided .done")).toBe(true);expect(app.leer("rp_history")[0].exDone).toBe(6);}));
    test("lo pospuesto a medias cuenta como pendiente, y «Terminar así» guarda lo hecho en el suyo",app=>conSeis(app,async()=>{
      abre(app,F.dueno,SEIS,L[4]);await registra(app,20,10);await deja(app);expect(paso(app)).toEqual([L[5],1]);
      expect(app.w.pendientes(SEIS)).toEqual([L[0],L[1],L[2],L[3],L[5],L[4]]);
      app.w.finish();const u=app.leer("rp_logs")[L[4]].slice(-1)[0];
      expect([u.date,u.sets.map(x=>x.w+"x"+x.reps)]).toEqual([HOY,["20x10"]]);}));
    test("pospuesto y cambiado: el nuevo ocupa su sitio de hoy y cada serie sigue en su ejercicio",async app=>{
      abre(app);const l0=ids(app,K),sig=l0[l0.indexOf(PB)+1],tras=l=>l[l.indexOf(sig)+1];await registra(app,30,8);await deja(app);
      app.w.startRoutine(PB);await cambia(app,PD,SOLO);
      let l=ids(app,K);expect(paso(app)).toEqual([PD,1]);expect(tras(l)).toBe(PD);expect(l.filter(x=>x===PB)).toEqual([PB]);
      expect(app.leer("rp_session").order.indexOf(PB)).toBe(-1);
      expect([reps(app,PB),reps(app,PD)]).toEqual([["30x8"],[]]);
      /* y al reves: cambiado y despues pospuesto */
      abre(app);await registra(app,30,8);await cambia(app,PD,SOLO);await registra(app,40,12);await deja(app);
      l=ids(app,K);expect(tras(l)).toBe(PD);expect(l.indexOf(PB)>=0&&l.indexOf(PB)<l.indexOf(sig)).toBe(true);
      expect([reps(app,PB),reps(app,PD)]).toEqual([["30x8"],["40x12"]]);
      app.w.startRoutine(PD);expect(paso(app)).toEqual([PD,2]);
      app.reiniciarMemoria();});
    test("en cada rutina, dejar uno cualquiera: lo que se ve y lo que se hace van en el mismo orden, y la semana cuenta lo mismo",app=>{
      const R=app.ev("Object.keys(ROUTINES)");let n=0;
      R.forEach(k=>{app.reiniciarMemoria();app.sembrar(F.vacio);const l=ids(app,k),base=app.w.cuentaBase(k,[]).exBase;
        l.slice(0,-1).forEach((id,i)=>{app.reiniciarMemoria();app.sembrar(F.vacio);app.w.openRoutine(k);app.w.startRoutine(id);app.w.guidedDejar();n++;
          const q=mueve(l,id,l[i+1]);expect([k,id,ids(app,k)]).toEqual([k,id,q]);expect([k,id,orden(app)]).toEqual([k,id,q]);
          app.w.openRoutine(k,true);expect([k,id,app.$$("#routine .ex[data-ex]").map(x=>x.dataset.ex).slice(0,q.length)]).toEqual([k,id,q]);
          expect([k,id,app.w.cuentaBase(k,[]).exBase]).toEqual([k,id,base]);});});
      expect(n).toBeGreaterThan(60);app.reiniciarMemoria();app.sembrar(F.dueno);});
    test("saltar desde «Lo que queda» a uno de más adelante: el que se deja vuelve justo después, y lo dice; hacia atrás no mueve nada",app=>conSeis(app,async()=>{
      const va=async id=>{await app.espera(320);app.$("#guided .gcount").click();app.calma();app.$('#planBody .planopt[onclick*="'+id+'"]').click();await app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre «Lo que queda»");await app.espera(320);};
      abre(app,F.dueno,SEIS,L[0]);await registra(app,30,8);await va(L[3]);
      const o=[L[3],L[0],L[1],L[2],L[4],L[5]];expect(paso(app)).toEqual([L[3],1]);expect(ids(app,SEIS)).toEqual(o);
      expect(app.texto("#toast")).toBe("Luego, el que dejaste");
      /* cerrada a la fuerza, sigue igual */
      app.reiniciarMemoria();app.w.resumeGuided(SEIS);expect([paso(app),orden(app)]).toEqual([[L[3],1],o]);
      await todas(app,20,10);expect(paso(app)).toEqual([L[0],2]);await todas(app,30,8);expect(paso(app)).toEqual([L[1],1]);
      /* desde L4 hacia atras: lo de en medio sigue saliendo solo */
      app.w.startRoutine(L[4]);await va(L[2]);expect([paso(app),ids(app,SEIS)]).toEqual([[L[2],1],o]);await todas(app,20,10);expect(paso(app)).toEqual([L[4],1]);}));
    test("saltar del calentamiento a un ejercicio no deja el calentamiento para después de la carga",async app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine(K);const l=ids(app,K);app.w.startRoutine(l[0]);
      app.w.quedaIr(PB,true);expect(paso(app)).toEqual([PB,1]);expect(ids(app,K)).toEqual(l);
      app.w.startRoutine(l[0]);const w=l[l.indexOf(PB)+2];app.w.quedaIr(w,true);
      expect(ids(app,K)).toEqual(mueve(l,w,l[l.indexOf(PB)-1]));app.reiniciarMemoria();});
    test("aplazar y «Terminar y guardar»: guarda lo hecho, y la próxima empieza con el orden de siempre",app=>conSeis(app,async()=>{
      abre(app,F.dueno,SEIS,L[0]);await registra(app,30,8);await deja(app);await registra(app,20,10);
      app.w.openQueda();app.w.quedaTerminar();expect(!!app.$("#guided .done")).toBe(true);
      const h=app.leer("rp_history")[0];expect([h.exDone,h.exTotal,app.leer("rp_session")]).toEqual([2,6,null]);
      expect(app.leer("rp_logs")[L[0]].slice(-1)[0].sets.map(x=>x.w+"x"+x.reps)).toEqual(["30x8"]);expect(ids(app,SEIS)).toEqual(L);}));
    test("lo dictado de un pospuesto se apunta en él, sin agregarlo ni moverlo",async app=>{
      const D=F.dueno();D.__crudo={ia_clave:"prueba-0000-no-es-una-clave-abcd"};D.ia_ajustes={consentimiento:{v:3,fecha:"2026-12-01"}};
      abre(app,D);await deja(app);app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      const l=ids(app,K),ex=app.leer("rp_extras");expect(app.w.iaCandidatos(K)).toContain(PB);
      app.w.iaDictarAbrir();app.ev("Object.assign(iaD,{fase:'confirmar',perm:iaCandidatos(iaD.k),filas:"+JSON.stringify([{ejercicio_id:PB,peso_kg:30,reps:8,segundos:null,rir:null}])+"});iaPinta()");
      expect(app.texto("#iaBody")).not.toContain("al guardar se agrega");
      app.w.iaGuardar();await app.hasta(()=>!app.$("#iaov.show"),3000,"que se cierre la hoja");await app.espera(320);
      expect(reps(app,PB)).toEqual(["30x8"]);expect(ids(app,K)).toEqual(l);expect(app.leer("rp_extras")).toEqual(ex);expect(app.leer("rp_rutinas")).toBe(null);
      app.w.startRoutine(PB);expect(paso(app)).toEqual([PB,2]);
      app.reiniciarMemoria();});
    test("un toque doble no deja también el siguiente, y con el teléfono lleno no cambia nada",app=>conSeis(app,async()=>{
      abre(app,F.dueno,SEIS,L[0]);await app.espera(320);
      /* el segundo toque cae donde el primero: la hoja ya se fue y debajo esta la serie */
      const b=enMas(app,DEJAR);app.quieto();const c=b.getBoundingClientRect(),toca=()=>app.doc.elementFromPoint(c.left+c.width/2,c.top+c.height/2).click();
      toca();expect(app.$("#masov.show")).toBe(null);const reps=app.ev("curReps"),rir=app.ev("curRir");toca();
      expect([app.ev("curReps"),app.ev("curRir"),!!app.$(".overlay.show")]).toEqual([reps,rir,false]);
      expect(paso(app)).toEqual([L[1],1]);expect(ids(app,SEIS)).toEqual(mueve(L,L[0],L[1]));
      const S=app.w.Storage.prototype,orig=S.setItem,antes=app.foto();
      S.setItem=function(){throw new app.w.DOMException("sin espacio","QuotaExceededError");};
      try{await deja(app);expect(app.texto("#toast")).toContain("No cupo");}finally{S.setItem=orig;}
      expect(app.foto()).toEqual(antes);expect(paso(app)).toEqual([L[1],1]);}));
    test("exportar e importar con la sesión en curso conserva el orden, y se retoma en su paso",async app=>{
      abre(app);await registra(app,30,8);await deja(app);const s=app.leer("rp_session"),l=ids(app,K),p=paso(app);
      expect(await idaYVuelta(app)).toEqual([]);expect(app.leer("rp_session")).toEqual(s);expect(s.order).toEqual(l);
      expect(ids(app,K)).toEqual(l);app.w.resumeGuided(K);expect(paso(app)).toEqual(p);
      app.reiniciarMemoria();});
    test("una sesión de v35, sin orden, o con uno roto sigue el del programa",app=>{
      [F.madre,F.sinCerrar].forEach(f=>{app.reiniciarMemoria();const D=f(),s=D.rp_session;app.sembrar(D);expect(!!s&&!("order" in s)).toBe(true);
        const l=ids(app,s.key),st=()=>app.w.buildSteps(s.key).map(x=>x.id).filter((x,i,a)=>a.indexOf(x)===i);expect(st()).toEqual(l);
        [null,"x",{},[],[null,3,"no_existe"]].forEach(o=>{app.w.jset("rp_session",Object.assign({},s,{order:o}));
          expect([ids(app,s.key),ids(app,s.key,s.date),st()]).toEqual([l,l,l]);});});
      app.reiniciarMemoria();});
  });

  escenario("Guiado · recuperar una serie borrada en pleno descanso",Fixtures.largo(F.dueno),()=>{
    test("lo que se anuncia es lo que viene, y el reloj sigue",async app=>{
      const E="extension_triceps_polea";abre(app,F.dueno,"gym_empuje",E);const n=app.w.doseHoy("gym_empuje",E).sets,serie=async()=>{await app.espera(320);app.calma();app.ev("curW=20;curReps=10;curRir=null");app.w.logSet();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");app.calma();};
      for(let i=0;i<n-1;i++){await serie();app.w.skipRest();}
      await app.espera(320);app.calma();app.$("#guided .setline .del").click();app.calma();await serie();
      const fin=app.ev("restEnds"),sig=()=>app.texto("#guided .gsig .nextup").replace(/\s+/g," ");expect(sig()).toMatch(new RegExp("^Sigue: Serie "+n+" de "+n));
      app.$("#toast .tact").click();expect(reps(app,E).length).toBe(n);expect([app.ev("restEnds"),!!app.$("#guided .ring.rest")]).toEqual([fin,true]);expect(sig()).toMatch(/^Después: /);
      app.w.skipRest();expect(paso(app)[0]).not.toBe(E);app.reiniciarMemoria();});
  });

  /* ==== HU-107: una molestia manda ya hoy ==== */
  escenario("Guiado · una molestia quita la subida de hoy (HU-107)",Fixtures.largo(F.dueno),()=>{
    const G="gym_pierna",PI="prensa_inclinada",HK="hack_squat",EC="extension_cuadriceps",CF="curl_femoral",EL="elevaciones_laterales",E="salud_equilibrio",UN="equilibrio_unipodal",A="salud_fuerza_a",FP="flexiones_pared";
    const reg=(k,dias,n,w,r)=>({date:F.fecha(dias),k:k,t:F.momento(dias,9,0).getTime(),sets:Array.from({length:n},()=>({w:w,reps:r}))});
    /* logs {id:[[dias,series,peso,reps]…]}, pain {id:[dias…]} */
    const con=(k,logs,pain,extra)=>()=>{const D=F.vacio();D.rp_logs={};D.rp_pain={};Object.keys(logs).forEach(id=>D.rp_logs[id]=logs[id].map(x=>reg(k,...x)));
        Object.keys(pain||{}).forEach(id=>D.rp_pain[id]=pain[id].map(d=>F.fecha(d)));return Object.assign(D,extra||{});};
    const anota=async app=>{await app.espera(320);const b=()=>app.$('#masBody [onclick*="togglePain"]');app.abreMas();b().click();const t=b().textContent.replace(/\s+/g," ").trim();await app.cierraMas();return t;},
      pide=app=>[app.texto("#lw"),app.texto("#lr")],aviso=app=>app.texto("#guided .duele span"),salta=app=>app.$("#guided .duele button"),sigue=app=>app.texto("#guided .gsig .nextup").replace(/\s+/g," ");
    test("al anotarla se quita la repetición de más, se lee «Si te duele, para aquí» y se puede saltar; al quitarla, vuelve lo de antes",async app=>{
      for(const [k,id,w,r] of [[G,PI,40,8],[A,FP,0,9]]){
        abre(app,con(k,{[id]:[[7,3,w,r]]}),k,id);const antes=[pide(app),app.texto("#guided .gayuda")],sube=app.w.todayTarget(k,id);expect([id,sube.w>w||sube.reps>r]).toEqual([id,true]);expect(aviso(app)).toBe("");
        expect(await anota(app)).toMatch(/^Molestia anotada hoy: hoy sin subir; la próxima vez, (una serie menos y )?sin subir · quitar$/);
        expect([id,app.texto("#lr"),aviso(app)]).toEqual([id,String(r),"Si te duele, para aquí"]);if(w)expect(app.texto("#lw")).toBe(String(w));
        const b=salta(app);expect(b.textContent.trim()).toBe("Saltar por hoy");expect(b.getBoundingClientRect().height>=44).toBe(true);expect(app.texto("#guided .gayuda")).toBe("");
        const t=app.w.todayTarget(k,id);expect([t.w,t.reps,!!t.dolor]).toEqual([w,r,false]);expect(t.why).toContain("Molestia anotada hoy");expect(t.why).not.toMatch(/hoy \d+$/);
        await anota(app);expect([pide(app),app.texto("#guided .gayuda")]).toEqual(antes);expect(aviso(app)).toBe("");
        /* y saltar pasa al siguiente sin pedirlo al final */
        await anota(app);await app.espera(320);salta(app).click();expect(paso(app)[0]).not.toBe(id);expect(app.w.pendientes(k,true)).not.toContain(id);expect(app.ev("sessSaltados")).toEqual([id]);}
      app.reiniciarMemoria();});
    test("si ya tocaba bajar el peso, con molestia tampoco pide más repeticiones que la última vez",app=>{
      const L={[PI]:[[9,3,40,4],[2,3,40,4]]};app.sembrar(con(G,L)());const t=app.w.todayTarget(G,PI);expect([t.w<40,t.reps>4]).toEqual([true,true]);
      app.sembrar(con(G,L,{[PI]:[0]})());const d=app.w.todayTarget(G,PI);expect([d.w,d.reps,d.fallos]).toEqual([t.w,4,true]);expect(d.why).toBe("Molestia anotada hoy: "+app.w.fmtW(t.w)+" kg × 4, sin subir");
      app.reiniciarMemoria();});
    test("lo que se había puesto a mano se queda, y con series hechas también se puede parar",async app=>{
      abre(app,con(G,{[PI]:[[7,3,40,8]]}),G,PI);app.w.adjR(1);const v=pide(app);await anota(app);expect(pide(app)).toEqual(v);await anota(app);expect(pide(app)).toEqual(v);
      await registra(app,40,8);await anota(app);expect([pide(app),aviso(app)]).toEqual([["40","8"],"Si te duele, para aquí"]);await app.espera(320);salta(app).click();
      expect(paso(app)[0]).not.toBe(PI);expect(reps(app,PI)).toEqual(["40x8"]);expect(app.w.pendientes(G,true)).not.toContain(PI);
      /* corrigiendo una serie manda la correccion */
      abre(app,con(G,{[PI]:[[7,3,40,8]]}),G,PI);await registra(app,40,8);await anota(app);app.w.guidedBack();expect(app.texto("#guided .corrige")).toContain("Corrigiendo la serie 1");expect(aviso(app)).toBe("");app.reiniciarMemoria();});
    test("también en los que cargan esa zona, con la regla de siempre, y en los demás no",async app=>{
      const L={};[PI,HK,EC,CF,EL].forEach(id=>L[id]=[[7,3,20,8]]);abre(app,con(G,L),G,PI);const sin=id=>app.ev("sinDolor("+JSON.stringify(id)+")"),l=[HK,EC,CF,EL],t0=l.map(id=>app.w.todayTarget(G,id));
      await anota(app);l.forEach((id,i)=>{const t=app.w.todayTarget(G,id),toca=!sin(id);if(!toca){expect([id,t]).toEqual([id,t0[i]]);return;}
        expect([id,t.w<=20,t.reps<=8,t.why.indexOf("Molestia anotada hoy")]).toEqual([id,true,true,0]);});
      expect([HK,EC,EL].map(sin)).toEqual([false,false,true]);
      app.w.startRoutine(HK);expect(aviso(app)).toBe("Si te duele, para aquí");app.w.startRoutine(EL);expect(aviso(app)).toBe("");
      /* la de otro dia no manda hoy en los demas */
      app.sembrar(con(G,L,{[PI]:[3]})());expect(app.w.todayTarget(G,HK)).toEqual(t0[0]);app.reiniciarMemoria();});
    test("con molestia hoy nunca se pide más que la última vez, en ningún ejercicio ni objetivo, y lo que ya bajaba sigue bajando",app=>{
      const EX=app.ev("EX"),de=[0,0,0,0];let n=0,b=0;
      [K,"gym_tiron",G,A,"salud_fuerza_b"].forEach(k=>ids(app,k).filter(id=>EX[id].load===true||EX[id].load===false).forEach(id=>["masa","salud"].forEach(g=>[[7,4],[7,8],[7,12],[7,20],[40,12]].forEach(([d,r])=>{
        const w=EX[id].load?20:0,D=con(k,{[id]:[[d+7,5,w,r],[d,5,w,r]]},{},{rp_prefs:{goal:g}})();app.sembrar(D);const a=app.w.todayTarget(k,id);D.rp_pain={[id]:[HOY]};app.sembrar(D);const t=app.w.todayTarget(k,id);n++;
        expect([id,g,d,r,t.w<=w,t.reps<=r,!!(t.subeCarga||t.extiende||t.serie||t.alt||t.banda||t.masDificil)]).toEqual([id,g,d,r,true,true,false]);
        if(a.w<w){b++;expect([id,t.w,t.reps]).toEqual([id,a.w,Math.min(r,a.reps)]);}
        /* por que bajaba se sigue sabiendo, y el radar (normal) mira la de siempre, sin lo de hoy */
        const son=x=>["dolor","vuelta","descarga","fallos"].map(m=>!!x[m]);expect([id,g,d,r,son(t)]).toEqual([id,g,d,r,son(a)]);son(t).forEach((v,i)=>{if(v)de[i]=1;});
        const s=app.w.todayTarget(k,id,undefined,true);expect([id,!!s.hoyDuele,/anotada hoy/.test(s.why)]).toEqual([id,false,false]);}))));
      expect(de).toEqual([0,1,0,1]);
      expect(n).toBeGreaterThan(100);expect(b).toBeGreaterThan(5);app.reiniciarMemoria();});
    test("la primera vez y la semana de descarga dicen lo mismo de siempre, sin inventar cifras",app=>{
      app.sembrar(con(G,{},{[PI]:[0]})());expect(app.w.todayTarget(G,PI).nuevo).toBe(true);abre(app,con(G,{},{[PI]:[0]}),G,PI);expect(aviso(app)).toBe("Si te duele, para aquí");app.reiniciarMemoria();});
    test("parar o saltar por molestia no es fallar: ni estancado, ni dos fallos, ni progreso perdido",async app=>{
      const n=[[40,3,40,10],[33,3,40,10],[26,3,40,12],[20,3,40,10],[13,3,40,10],[6,1,40,8]];
      /* sin molestia, tres sin superar la marca es estancarse; si la ultima fue con molestia (en la zona), son dos */
      const D={[EC]:n};app.sembrar(con(G,D,{},{rp_prefs:{goal:"masa"}})());expect(app.w.stalled().map(x=>x.id)).toEqual([EC]);expect(app.w.overloadIndex(9).total).toBe(1);
      app.sembrar(con(G,D,{[PI]:[6]},{rp_prefs:{goal:"masa"}})());expect(app.w.stalled()).toEqual([]);expect(app.w.overloadIndex(9).total).toBe(0);
      /* y si aun asi se supero, se cuenta */
      app.sembrar(con(G,{[EC]:[[13,3,40,10],[6,3,40,12]]},{[PI]:[6]},{rp_prefs:{goal:"masa"}})());expect([app.w.overloadIndex(9).prog,app.w.overloadIndex(9).total]).toEqual([1,1]);
      const m=app.w.repRange(EC)[0],F2={[EC]:[[20,3,40,m+1],[13,3,40,m-2],[6,1,40,m-2]]};
      app.sembrar(con(G,F2)());expect(app.w.todayTarget(G,EC).fallos).toBe(true);
      app.sembrar(con(G,F2,{[PI]:[6]})());const t=app.w.todayTarget(G,EC);expect([!!t.fallos,t.w]).toEqual([false,40]);
      /* la propia, como siempre: mismo peso y sin forzar */
      app.sembrar(con(G,F2,{[EC]:[13]})());expect(app.w.todayTarget(G,EC).dolor).toBe(true);
      /* saltado sin series: no queda registro ni se cuenta como pendiente */
      abre(app,con(G,{[PI]:[[7,3,40,8]]}),G,PI);await anota(app);await app.espera(320);salta(app).click();await registra(app,20,9);app.w.finish();expect(app.leer("rp_logs")[PI]).toHaveLength(1);
      app.reiniciarMemoria();});
    test("en los de tiempo y en los que solo se marcan también se lee y se salta; el equilibrio no estrena los segundos de más",async app=>{
      const H=(d,s)=>["izq","der","izq","der"].map(side=>({date:F.fecha(d),sec:s,ok:true,side:side})),D=(pain)=>con(E,{},pain,{rp_holds:{[UN]:H(9,20).concat(H(4,20))},rp_doses:{[E]:{[UN]:{holdSec:25}}}});
      abre(app,D({}),E,UN);const seg=()=>app.ev("steps[stepi].seconds");expect([seg(),aviso(app)]).toEqual([25,""]);expect(app.texto("#guided .gayuda")).toContain("ahora 25 s");
      const otro=Object.keys(app.ev("EX")).find(id=>/^reps/.test(app.ev("EX")[id].type)&&(app.ev("ZONAS")[id]||{p:[]}).p[0]==="core");
      abre(app,D({[otro]:[0]}),E,UN);expect([seg(),aviso(app)]).toEqual([20,"Si te duele, para aquí"]);expect(app.leer("rp_doses")[E][UN].holdSec).toBe(25);
      await app.espera(320);app.$("#startT").click();app.calma();salta(app).click();expect([paso(app)[0]===UN,app.ev("tId")]).toEqual([false,null]);
      const wu=app.w.buildSteps(E).find(x=>x.kind==="count"&&x.load==null);app.w.jset("rp_pain",{[wu.id]:[HOY]});app.w.startRoutine(wu.id);expect(aviso(app)).toBe("Si te duele, para aquí");
      app.reiniciarMemoria();});
    test("anotada descansando, el reloj sigue y la serie que viene no sube; retomada la app, igual",async app=>{
      abre(app,con(G,{[PI]:[[7,3,40,8]],[HK]:[[7,3,20,8]]}),G,PI);
      app.abreMas();const n=app.$("#masBody #notaHoy");n.focus();app.ev("curW=40;curReps=8");app.w.logSet();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");n.blur();const a=app.ev("restEnds");app.calma();
      app.$('#masBody [onclick*="togglePain"]').click();expect([app.ev("restEnds"),!!app.$("#guided .ring.rest"),sigue(app)]).toEqual([a,true,"Sigue: Serie 2 de 3 · 40 kg × 8"]);await app.cierraMas();
      app.w.startRoutine(HK);expect([pide(app),aviso(app)]).toEqual([["20","8"],"Si te duele, para aquí"]);await registra(app,20,8);
      app.reiniciarMemoria();app.w.resumeGuided(G);expect([paso(app)[0],pide(app),aviso(app)]).toEqual([HK,["20","8"],"Si te duele, para aquí"]);app.reiniciarMemoria();});
    test("cabe a 360×740 con la letra al 130 %, con el botón de 44 px y sin partirse, para la segunda persona",async app=>{
      const pantalla=async(w,h,pct)=>{app.frame.style.width=w+"px";app.frame.style.height=h+"px";app.doc.documentElement.style.fontSize=pct?pct+"%":"";await app.espera(60);};
      try{await pantalla(360,740,130);for(const [k,id] of [[A,FP],[A,"sentadilla_silla"],[E,UN]]){const D=F.madre();delete D.rp_session;D.rp_pain={[id]:[HOY]};abre(app,D,k,id);app.quieto();
          const d=app.$("#guided .duele"),r=d.getBoundingClientRect(),b=salta(app).getBoundingClientRect(),go=app.$("#guided .gbtn.go").getBoundingClientRect();
          expect([id,r.left>=0,r.right<=360,b.height>=44,b.right<=360,b.bottom<=go.top+.5,d.scrollWidth<=d.clientWidth+1]).toEqual([id,true,true,true,true,true,true]);}
      }finally{app.frame.style.width=app.frame.style.height="";app.doc.documentElement.style.fontSize="";}app.reiniciarMemoria();});
  });

  /* ==== HU-20: molestias en cualquier ejercicio de repeticiones ==== */
  escenario("Guiado · molestia en cualquier ejercicio y cambiarlo (HU-20)",F.dueno,()=>{
    const A="salud_fuerza_a",B="salud_fuerza_b",RBa="remo_banda",FP="flexiones_pared",EL="elevaciones_laterales",SS="sentadilla_silla",PU="puente_gluteo_banda";
    const molestia=app=>[...app.abreMas().querySelectorAll(".exnote")].find(b=>/Molestia/i.test(b.textContent)),
      cambiaPor=(app,raiz)=>[...(raiz||app.mas()).querySelectorAll("button")].find(b=>/^Cambiar por /.test(b.textContent.trim())),
      reg=(k,dias,n,w,r)=>({date:F.fecha(dias),k:k,t:F.momento(dias,9,0).getTime(),sets:Array.from({length:n},()=>({w:w,reps:r}))}),
      /* los registros que se digan (id: dias) y las molestias (id: dias) */
      con=(k,logs,pain,extra)=>()=>{const D=F.vacio();D.rp_logs={};D.rp_pain={};
        Object.keys(logs).forEach(id=>D.rp_logs[id]=logs[id].map(d=>reg(k,d,3,id===PB?30:0,9)));
        Object.keys(pain).forEach(id=>D.rp_pain[id]=pain[id].map(d=>F.fecha(d)));return Object.assign(D,extra||{});},
      series=(app,id)=>app.ev("steps.filter(s=>s.id==="+JSON.stringify(id)+").length");

    test("se puede anotar en los de repeticiones, con carga y sin ella, y no en los cronometrados",async app=>{
      const EX=app.ev("EX"),mal=Object.keys(EX).filter(id=>!!app.w.painHTML(id)!==/^reps/.test(EX[id].type));expect(mal).toEqual([]);
      for(const [k,id] of [[A,FP],[B,RBa],[K,PB]]){
        abre(app,F.vacio,k,id);await app.espera(320);const b=molestia(app);expect(b.textContent).toContain("¿Molestia en alguna articulación? Anótala");b.click();
        expect(app.leer("rp_pain")[id]).toEqual([HOY]);
        expect(molestia(app).textContent).toContain("la próxima vez, una serie menos y sin subir");
        expect(molestia(app).getAttribute("aria-pressed")).toBe("true");
        await app.espera(320);molestia(app).click();expect((app.leer("rp_pain")||{})[id]).toBeFalsy();}
      abre(app,F.vacio,A,app.ev("effList('"+A+"').find(id=>/^hold/.test(EX[id].type))"));expect(molestia(app)).toBeFalsy();
      app.reiniciarMemoria();});
    test("la sesión siguiente pide una serie menos, sin tocar la dosis; la otra vuelve a la normal",async app=>{
      for(const [k,id] of [[K,PB],[B,RBa]]){
        abre(app,con(k,{[id]:[9,2]},{[id]:[2]}),k,id);const n=app.w.dose(k,id).sets;expect(n).toBeGreaterThan(1);
        expect(series(app,id)).toBe(n-1);expect(app.w.doseHoy(k,id).sets).toBe(n-1);
        expect(app.masTexto()).toContain("una serie menos por la molestia de la última vez");
        expect(app.texto("#guided .gayuda")).toContain("molestia");
        for(let i=0;i<n-1;i++){expect(paso(app)).toEqual([id,i+1]);await registra(app,20,9);}
        expect(paso(app)[0]).not.toBe(id);expect(app.w.pendientes(k,true)).not.toContain(id);
        expect(app.leer("rp_doses")).toBeFalsy();
        app.w.finish();expect(app.leer("rp_logs")[id].slice(-1)[0].sets).toHaveLength(n-1);
        /* cerrada sin molestia: la dosis de siempre */
        expect(app.w.doseHoy(k,id).sets).toBe(n);expect(app.w.dose(k,id).sets).toBe(n);expect(app.leer("rp_doses")).toBeFalsy();}
      app.reiniciarMemoria();});
    test("anotada sin llegar a hacer ninguna serie, también cuenta la próxima vez: una menos y sin subir",app=>{
      /* p: hace cuantos dias se anoto; la ultima vez con series fue hace 7, con el rango lleno */
      const con=p=>()=>{const D=F.dueno();D.rp_pain={};if(p!=null)D.rp_pain[PB]=[F.fecha(p)];
        D.rp_logs[PB]=[{date:F.fecha(7),k:K,t:1,sets:Array.from({length:6},()=>({w:40,reps:12}))}];return D;};
      app.sembrar(con());const n=app.w.dose(K,PB).sets,dol=()=>!!app.w.todayTarget(K,PB).dolor;
      expect([app.w.doseHoy(K,PB).sets,dol()]).toEqual([n,false]);
      app.sembrar(con(3));expect([app.w.doseHoy(K,PB).sets,dol(),app.w.todayTarget(K,PB).w]).toEqual([n-1,true,40]);
      /* recien anotada hoy, sin nada hecho hoy: la serie de menos es la proxima vez */
      app.sembrar(con(0));expect([app.w.doseHoy(K,PB).sets,dol()]).toEqual([n,false]);
      /* y una de antes del ultimo registro ya paso */
      app.sembrar(con(9));expect([app.w.doseHoy(K,PB).sets,dol()]).toEqual([n,false]);
      app.reiniciarMemoria();});
    test("hecha la serie de menos con el rango lleno, la progresión sigue y no pide menos que la vez pasada",app=>{
      app.sembrar(F.dueno);const n=app.w.dose(K,PB).sets,s=(c,r)=>Array.from({length:c},()=>({w:40,reps:r}));
      const con=(p,c)=>()=>{const D=F.dueno();D.rp_pain={};if(p)D.rp_pain[PB]=[F.fecha(9)];
        D.rp_logs[PB]=[{date:F.fecha(9),k:K,t:1,sets:s(n,12)},{date:F.fecha(5),k:K,t:2,sets:s(c,15)}];return D;};
      app.sembrar(con(false,n));const llena=app.w.todayTarget(K,PB);
      app.sembrar(con(true,n-1));expect(app.w.todayTarget(K,PB)).toEqual(llena);
      app.reiniciarMemoria();});
    test("nunca baja de una serie, y una molestia que no es de la última sesión no quita ninguna",app=>{
      app.reiniciarMemoria();app.sembrar(con(K,{[PB]:[9,2]},{[PB]:[2]},{rp_doses:{[K]:{[PB]:{sets:1}}}})());
      expect(app.w.doseHoy(K,PB).sets).toBe(1);
      app.sembrar(con(K,{[PB]:[9,2]},{[PB]:[9]})());expect(app.w.doseHoy(K,PB).sets).toBe(app.w.dose(K,PB).sets);
      /* la ultima vez, solo con el visto y sin molestia: ya es otra sesion */
      const D=con(K,{[PB]:[9]},{[PB]:[9]})();D.rp_logs[PB].push({date:F.fecha(2),k:K,t:1,sets:[],checked:true});app.sembrar(D);
      expect(app.w.doseHoy(K,PB).sets).toBe(app.w.dose(K,PB).sets);});
    test("con una serie menos, + y − valen solo hoy: se guardan en la sesión y no en la dosis",async app=>{
      abre(app,con(K,{[PB]:[2]},{[PB]:[2]}));const n=app.w.dose(K,PB).sets;
      app.w.gAdjSets(1);expect(series(app,PB)).toBe(n);expect(app.leer("rp_doses")).toBeFalsy();
      await registra(app,30,9);app.reiniciarMemoria();app.w.resumeGuided(K);expect(series(app,PB)).toBe(n);expect(paso(app)).toEqual([PB,2]);
      app.w.gAdjSets(-1);app.w.gAdjSets(-1);expect(series(app,PB)).toBe(Math.max(2,n-2));expect(app.leer("rp_doses")).toBeFalsy();
      app.w.finish();expect(app.w.doseHoy(K,PB).sets).toBe(n);expect(app.leer("rp_doses")).toBeFalsy();
      /* sin molestia, como siempre: queda en la dosis */
      abre(app,con(K,{[PB]:[2]},{}));app.w.gAdjSets(1);expect(app.leer("rp_doses")[K][PB].sets).toBe(n+1);
      app.reiniciarMemoria();});
    test("la lista dice las mismas series que el guiado, y lo dictado completa con ellas",async app=>{
      app.reiniciarMemoria();app.sembrar(con(K,{[PB]:[2]},{[PB]:[2]})());app.w.openRoutine(K);
      const d=app.w.doseHoy(K,PB);expect(app.$('#routine .ex[data-ex="'+PB+'"] .meta').textContent).toContain(d.sets+" × "+d.reps);
      app.sembrar(Object.assign(con(K,{[PB]:[2]},{[PB]:[2]})(),{__crudo:{ia_clave:"prueba-0000-no-es-una-clave-abcd"},ia_ajustes:{consentimiento:{v:3,fecha:"2026-12-01"}}}));
      app.w.openRoutine(K);app.w.iaDictarAbrir();
      app.ev("Object.assign(iaD,{fase:'confirmar',perm:iaCandidatos(iaD.k),filas:"+JSON.stringify(Array.from({length:d.sets},()=>({ejercicio_id:PB,peso_kg:30,reps:8,segundos:null,rir:null})))+"});iaPinta()");
      app.w.iaGuardar();await app.hasta(()=>!app.$("#iaov.show"),3000,"que se cierre la hoja");await app.espera(320);
      expect(reps(app,PB)).toHaveLength(d.sets);expect(app.w.isChecked(K,PB)).toBe(true);
      app.reiniciarMemoria();});
    test("con dos molestias en 28 días sale «Cambiar por …», que abre la hoja con ese cambio; con una, vieja o sin alternativas, no",async app=>{
      const alt=app.ev("ROUTINES."+K+".swaps."+PB)[0];
      abre(app,con(K,{[PB]:[9,2]},{[PB]:[9,2]}));await app.espera(320);
      const b=cambiaPor(app,app.abreMas());expect(b.textContent.trim()).toBe("Cambiar por "+app.ev("sinParentesis")(alt));b.click();
      expect(app.$("#swapov").classList.contains("show")).toBe(true);expect(app.texto("#swapBody")).toContain(app.ev("EX."+alt+".name"));
      await app.espera(320);boton(app,SOLO,"#swapBody").click();await sinHoja(app);
      expect(paso(app)).toEqual([alt,1]);expect(ids(app,K)).not.toContain(PB);
      /* la segunda, anotada ahora mismo, tambien cuenta */
      abre(app,con(K,{[PB]:[9]},{[PB]:[9]}));expect(cambiaPor(app)).toBeFalsy();await app.espera(320);molestia(app).click();expect(!!cambiaPor(app,app.$("#masBody"))).toBe(true);await app.cierraMas();
      abre(app,con(K,{[PB]:[40,2]},{[PB]:[40,2]}));expect(cambiaPor(app)).toBeFalsy();
      expect((app.ev("ROUTINES."+K+".swaps")||{})[EL]).toBeFalsy();
      abre(app,con(K,{[EL]:[9,2]},{[EL]:[9,2]}),K,EL);expect(cambiaPor(app)).toBeFalsy();
      /* en casa, sin carga: de la pared al suelo es la misma articulacion con mas peso, y no se ofrece (HU-127) */
      abre(app,con(A,{[FP]:[9,2]},{[FP]:[9,2]}),A,FP);expect(cambiaPor(app)).toBeFalsy();await app.cierraMas();
      abre(app,con(A,{[SS]:[9,2]},{[SS]:[9,2]}),A,SS);await app.w.entCarga();expect(cambiaPor(app).textContent.trim()).toBe("Cambiar por "+app.ev("sinParentesis")(PU));
      app.reiniciarMemoria();});
    test("al anotar la molestia se ofrece otro que no carga esa zona, si lo hay, y se hace hoy de dos toques (HU-127)",async app=>{
      abre(app,F.vacio,A,SS);await app.espera(320);expect(cambiaPor(app)).toBeFalsy();molestia(app).click();
      const b=await app.hasta(()=>cambiaPor(app,app.$("#masBody")),4000,"que se ofrezca otro");expect(b.textContent.trim()).toBe("Cambiar por "+app.ev("sinParentesis")(PU));
      expect(app.texto("#masBody")).toContain("No le pide lo mismo a esa articulación. Si también te molesta, para.");expect(b.getBoundingClientRect().height>=44).toBe(true);
      /* quitarla lo quita. Si entrenador.js acaba de llegar, «Molestia» no se toca en 700 ms (DOBLE_MS) */
      await app.espera(720);molestia(app).click();expect(cambiaPor(app,app.$("#masBody"))).toBeFalsy();await app.espera(320);molestia(app).click();
      await app.espera(620);cambiaPor(app,app.$("#masBody")).click();await app.espera(620);boton(app,SOLO,"#swapBody").click();await sinHoja(app);
      expect(paso(app)[0]).toBe(PU);expect(ids(app,A)).not.toContain(SS);expect(app.leer("rp_swaps")).toBeFalsy();app.reiniciarMemoria();});
    test("lo que se ofrece por una molestia no carga esa zona ni otra anotada, trabaja lo mismo, y en casa no pide más (HU-127)",async app=>{
      await app.w.entCarga();app.reiniciarMemoria();app.sembrar(F.vacio);const R=app.ev("ROUTINES"),Z=app.ev("ZONAS"),EX=app.ev("EX"),da={},mus=id=>Z[id].p.concat(Z[id].s||[]);
      Object.keys(R).forEach(k=>ids(app,k).forEach(id=>{app.w.jset("rp_pain",{[id]:[HOY]});const x=app.w.sanaDe(k,id);if(!x)return;da[k+" "+id]=x;
        expect([k,id,x,app.ev("arSano")(x,[id]),ids(app,k).includes(x),mus(x).includes(Z[id].p[0])||mus(id).includes(Z[x].p[0]),EX[x].tag]).toEqual([k,id,x,true,false,true,EX[x].tag==="calent"?"trabajo":EX[x].tag]);
        const casa=R[k].group!=="Gimnasio";expect([k,id,x,casa&&(!!EX[x].load&&!EX[id].load||app.w.sinAparatos(k).includes(Z[x].eq))]).toEqual([k,id,x,false]);
        /* sin molestia o con una de otro dia, nada; y si el que se ofrece tambien molesta, o esta excluido, otro o ninguno */
        app.w.jset("rp_pain",{[id]:[F.fecha(3)]});expect(app.w.sanaDe(k,id)).toBe(null);
        app.w.jset("rp_pain",{[id]:[HOY],[x]:[HOY]});expect(app.w.sanaDe(k,id)).not.toBe(x);
        app.w.jset("rp_pain",{[id]:[HOY]});app.w.jset("rp_excluidos",{[x]:{date:HOY,motivo:"x"}});expect(app.w.sanaDe(k,id)).not.toBe(x);app.w.jset("rp_excluidos",{});}));
      expect([da[A+" "+SS],da[A+" zancada_estatica"],da["gym_pierna hack_squat"],da["gym_tiron jalon_pecho"],da["gym_empuje remo_maquina"]]).toEqual([PU,PU,"hip_thrust_db","remo_polea","jalon_pecho"]);
      /* donde no hay, no se inventa: ni el curl por un remo, ni el tríceps por un press */
      for(const q of [A+" "+FP,A+" press_hombro_db",B+" remo_db",B+" "+EL,B+" peso_muerto_rumano_db","gym_empuje "+PB,"gym_empuje caminadora","gym_empuje rotacion_externa_db"])expect([q,da[q]]).toEqual([q,undefined]);
      app.w.jset("rp_pain",{});app.sembrar(F.dueno);});
    test("en el gimnasio la alternativa nunca es algo vetado, excluido, guardado en «No proponer» ni con molestias",app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);const R=app.ev("ROUTINES"),Z=app.ev("ZONAS"),V=["remo_db","remo_inclinado","peso_muerto_rumano_db","encogimientos_db"];let n=0;
      Object.keys(R).filter(k=>R[k].group==="Gimnasio").forEach(k=>{
        Object.keys(R[k].swaps||{}).forEach(o=>(R[k].swaps[o]).forEach(a=>expect([k,o,a,V.indexOf(a)]).toEqual([k,o,a,-1])));
        const l=ids(app,k),P={};l.forEach(id=>P[id]=[F.fecha(3),F.fecha(10)]);app.w.jset("rp_pain",P);
        l.forEach(id=>{const a=app.w.alternaDe(k,id);if(!a)return;n++;
          expect([a,V.indexOf(a)]).toEqual([a,-1]);expect([a,Z[a].eq==="mancuerna"&&Z[a].p[0]==="espalda"]).toEqual([a,false]);
          expect(l).not.toContain(a);
          const pf=app.leer("rp_prefs");app.w.jset("rp_prefs",Object.assign({},pf,{evitar:[a]}));expect(app.w.alternaDe(k,id)).not.toBe(a);app.w.jset("rp_prefs",pf);
          app.w.jset("rp_excluidos",{[a]:{date:HOY,motivo:"x"}});expect(app.w.alternaDe(k,id)).not.toBe(a);app.w.jset("rp_excluidos",{});});});
      expect(n).toBeGreaterThan(3);app.sembrar(F.dueno);});
    test("con molestia la última vez nunca se propone subir, con carga ni sin ella, tampoco con el rango lleno",app=>{
      app.reiniciarMemoria();const EX=app.ev("EX");let n=0;
      [K,"gym_tiron","gym_pierna",A,B].forEach(k=>ids(app,k).filter(id=>EX[id].load===true||EX[id].load===false).forEach(id=>["masa","salud"].forEach(g=>[8,12,20].forEach(r=>{
        const w=EX[id].load?20:0,D=F.vacio();D.rp_prefs={goal:g};D.rp_logs={[id]:[reg(k,9,5,w,r),reg(k,2,5,w,r)]};D.rp_pain={[id]:[F.fecha(2)]};app.sembrar(D);
        const t=app.w.todayTarget(k,id);n++;expect([id,g,r,t.w<=w,t.reps<=r]).toEqual([id,g,r,true,true]);}))));
      expect(n).toBeGreaterThan(60);});
    test("exportar e importar conserva las molestias también sin carga, y las series de hoy",async app=>{
      abre(app,con(B,{[RBa]:[2]},{[RBa]:[2],[FP]:[12,3]}),B,RBa);app.w.gAdjSets(1);const s=app.leer("rp_session"),p=app.leer("rp_pain");
      expect(await idaYVuelta(app)).toEqual([]);expect(app.leer("rp_pain")).toEqual(p);expect(app.leer("rp_session")).toEqual(s);
      app.reiniciarMemoria();});
    test("con datos de v35, rp_pain sigue igual: listas de fechas, y sin molestia la dosis es la de siempre",async app=>{
      for(const f of [F.dueno,F.madre,F.sinCerrar]){app.reiniciarMemoria();const D=f();app.sembrar(D);
        Object.keys(app.ev("ROUTINES")).forEach(k=>ids(app,k).filter(id=>!(D.rp_pain||{})[id]).forEach(id=>expect(app.w.doseHoy(k,id)).toEqual(app.w.dose(k,id))));
        expect(app.foto().rp_pain).toEqual(D.rp_pain&&JSON.stringify(D.rp_pain));}
      const D=F.dueno(),id="press_hombro_db",antes=D.rp_pain[id].slice();abre(app,D,K,id);
      app.w.togglePain(id);expect(app.leer("rp_pain")[id]).toEqual(antes.concat(HOY));app.w.togglePain(id);expect(app.leer("rp_pain")).toEqual(D.rp_pain);
      /* una entrada rota no rompe el guiado */
      app.w.jset("rp_pain",{[PB]:"x",[id]:null});app.w.startRoutine(PB);expect(paso(app)[0]).toBe(PB);
      app.reiniciarMemoria();});
  });

  /* ==== HU-23: aproximacion cuando entra un musculo nuevo ==== */
  escenario("Guiado · series de aproximación por músculo (HU-23)",Fixtures.largo(F.vacio),()=>{
    const P="gym_pierna",HS="hack_squat",GL="maquina_gluteo",EL="elevaciones_laterales",CF="curl_femoral";
    /* lo que dice la aproximacion del ejercicio id con w kg: ["10x20","5x27.5"] */
    const aprox=(app,k,id,w)=>{app.ev("curRoutine="+JSON.stringify(k));const t=app.w.warmupHTML(id,w).replace(/<[^>]*>/g," ").replace(/,/g,".");
        return (t.match(/\d+×\d+ con [\d.]+ kg/g)||[]).map(x=>{const m=/1×(\d+) con ([\d.]+)/.exec(x);return m[1]+"x"+m[2];});},
      limpia=(app,D)=>{app.reiniciarMemoria();app.sembrar(D||F.vacio());},
      musc=(app,id)=>{const z=app.ev("ZONAS")[id]||{};return (z.p||[]).concat(z.s||[]);};

    test("en pierna, el primero con carga pide dos (50 % × 10 y 70 % × 5) y el primero de un músculo nuevo, una (60 % × 6)",app=>{
      limpia(app);expect(aprox(app,P,HS,60)).toEqual(["10x30","5x42.5"]);expect(aprox(app,P,EL,20)).toEqual(["6x12.5"]);
      /* el femoral, detras de la maquina de gluteo, ya trabajo; sin ella, entra nuevo */
      expect(aprox(app,P,CF,40)).toEqual([]);
      app.ev("ROUTINES.prueba_pierna={name:'Prueba',group:'Gimnasio',cls:'g',desc:'',list:['hack_squat','curl_femoral','extension_cuadriceps']}");
      try{expect(aprox(app,"prueba_pierna",HS,60)).toEqual(["10x30","5x42.5"]);expect(aprox(app,"prueba_pierna",CF,40)).toEqual(["6x25"]);
        expect(aprox(app,"prueba_pierna","extension_cuadriceps",40)).toEqual([]);}
      finally{app.reiniciarMemoria();app.ev("delete ROUTINES.prueba_pierna;curRoutine=null");}});
    test("en todas las rutinas: nada si algún músculo suyo ya salió con carga, y una si entra nuevo",app=>{
      limpia(app);const R=app.ev("ROUTINES"),EX=app.ev("EX");let n=[0,0,0];
      Object.keys(R).forEach(k=>{const v={},warm=R[k].warm||[];let hay=false;
        ids(app,k).filter(id=>EX[id].load===true&&EX[id].tag!=="calent"&&warm.indexOf(id)<0).forEach(id=>{const m=musc(app,id),ya=m.some(z=>v[z]),a=aprox(app,k,id,40).length;
          const espera=!hay?2:ya?0:1;n[espera]++;expect([k,id,a]).toEqual([k,id,espera]);hay=true;m.forEach(z=>v[z]=1);});
        /* ni en los calentamientos ni en lo que va sin carga */
        ids(app,k).filter(id=>EX[id].load!==true||EX[id].tag==="calent"||warm.indexOf(id)>=0).forEach(id=>expect([k,id,aprox(app,k,id,40)]).toEqual([k,id,[]]));});
      expect(n.every(x=>x>=3)).toBe(true);app.ev("curRoutine=null");});
    test("con menos de 8 kg no sale nada",app=>{
      limpia(app);[0,2,7.5].forEach(w=>[HS,EL].forEach(id=>expect([id,w,aprox(app,P,id,w)]).toEqual([id,w,[]])));
      expect(aprox(app,P,HS,8)).toEqual(["10x4","5x6"]);app.ev("curRoutine=null");});
    test("fuera la que repite la anterior y la que queda a un salto o menos del peso de hoy",app=>{
      const A="salud_fuerza_a",SS="sentadilla_silla",EP="elevacion_pantorrilla",con=l=>limpia(app,{rp_prefs:{pesosDB:l}});
      con([2,4,6]);expect(aprox(app,A,SS,8)).toEqual(["10x4"]);
      con([3,5,8]);expect(aprox(app,A,SS,8)).toEqual(["10x3"]);
      con([8,10]);expect(aprox(app,A,SS,10)).toEqual([]);
      con([2,4,6,8,10,12]);expect(aprox(app,A,SS,12)).toEqual(["10x6","5x8"]);
      /* en maquina, con el salto declarado */
      limpia(app,{rp_inc:{[HS]:10,[EL]:10}});
      expect(aprox(app,P,HS,60)).toEqual(["10x30","5x40"]);expect(aprox(app,P,HS,30)).toEqual(["10x10"]);expect(aprox(app,P,HS,15)).toEqual([]);
      expect(aprox(app,P,EL,20)).toEqual([]);expect(aprox(app,P,EL,30)).toEqual(["6x10"]);
      app.ev("curRoutine=null");});
    test("sigue el orden de hoy: lo pospuesto, lo saltado y lo hecho antes de tiempo cuentan como fue",async app=>{
      const sale=app=>(app.masTexto(".warmup").match(/1×/g)||[]).length,
        pon=(app,w)=>{app.ev("curW="+w);app.w.renderStep(true);};
      /* el primero pasa al final: el siguiente es ahora el que calienta */
      abre(app,F.vacio,P,HS);pon(app,60);expect(sale(app)).toBe(2);await app.espera(320);enMas(app,"Dejar para después").click();
      expect(paso(app)[0]).toBe("prensa_inclinada");pon(app,60);expect(sale(app)).toBe(2);await registra(app,60,10);
      expect(sale(app)).toBe(0);app.w.startRoutine(HS);pon(app,60);expect(sale(app)).toBe(0);
      /* saltado: no trabajo nada */
      abre(app,F.vacio,P,HS);await app.espera(320);enMas(app,"Saltar ejercicio").click();pon(app,60);expect(sale(app)).toBe(2);
      /* empezar por el ultimo bloque y volver: pierna sigue sin trabajar */
      abre(app,F.vacio,P,EL);await registra(app,12,12);app.w.startRoutine(HS);pon(app,60);expect(sale(app)).toBe(1);
      /* y cambiar el ejercicio lo mira en el nuevo */
      abre(app,F.vacio,P,HS);await registra(app,60,10);await cambia(app,"sentadilla_smith",SOLO);pon(app,60);expect(sale(app)).toBe(0);
      app.reiniciarMemoria();});
    test("si hoy se pide una repetición menos por llegar al límite, la línea lo dice; repetir deja la aproximación (HU-116)",app=>{
      const B="press_banca_db",E="gym_empuje",ve=(...q)=>{abre(app,()=>{const D=F.vacio();D.rp_logs={[B]:[{date:F.fecha(3),k:E,t:1,sets:q.map(x=>({w:30,reps:9,rir:x}))}]};return D;},E,B);return [app.texto("#lr"),app.texto("#guided .gayuda"),app.masTexto(".qwhy"),/aproximación/.test(app.masTexto(".warmup"))];};
      const Q="Llegaste al límite con 9: hoy 30 kg × 8 y deja una o dos sin hacer",R="Solo te quedaba una más: repite 30 kg × 9 hasta que te sobren dos",C=/^Calienta antes: /;
      let r=ve(0,0,0,0);expect([r[0],r[1],r[2],r[3]]).toEqual(["8",Q,Q,true]);
      r=ve(1,1,1,1);expect([r[0],C.test(r[1]),r[2],r[3]]).toEqual(["9",true,R,true]);
      app.reiniciarMemoria();});
    test("nada de la aproximación se registra: ni series, ni récords, ni series por músculo",async app=>{
      const EL12=()=>{const D=F.vacio();D.rp_logs={[EL]:[{date:F.fecha(3),k:P,t:1,sets:[{w:12,reps:12},{w:12,reps:12}]}]};return D;};
      abre(app,EL12,P,EL);app.ev("curW=12;curReps=12");app.w.renderStep(true);
      expect(app.masTexto(".warmup")).toContain("aproximación (no se registra)");
      expect(app.texto("#guided .gayuda")).toContain("Calienta antes: ");
      expect([app.leer("rp_session"),app.leer("rp_logs")]).toEqual([null,EL12().rp_logs]);
      const n=app.w.dose(P,EL).sets;for(let i=0;i<n;i++)await registra(app,12,12);app.w.finish();
      const l=app.leer("rp_logs");expect(Object.keys(l)).toEqual([EL]);expect(l[EL].slice(-1)[0].sets.map(x=>x.w+"x"+x.reps)).toEqual(Array.from({length:n},()=>"12x12"));
      expect(app.leer("rp_history")[0].sets).toBe(n);expect(app.leer("rp_history")[0].pr||[]).toEqual([]);
      app.reiniciarMemoria();});
    test("un ejercicio propio sin zona y los datos de v35 siguen la regla de siempre, sin errores",app=>{
      const U="u_prueba23";
      limpia(app,{rp_custom:{[U]:{name:"Propio",type:"reps",sets:3,reps:10,rest:60,load:true}},rp_extras:{[P]:[U]}});app.w.mergeCustom();
      expect(ids(app,P)).toContain(U);expect(musc(app,U)).toEqual([]);expect(aprox(app,P,U,40)).toEqual([]);
      app.ev("ROUTINES.prueba_propio={name:'Prueba',group:'Gimnasio',cls:'g',desc:'',list:['"+U+"','"+HS+"','"+EL+"']}");
      try{expect(aprox(app,"prueba_propio",U,40)).toEqual(["10x20","5x27.5"]);expect(aprox(app,"prueba_propio",HS,40)).toEqual(["6x25"]);}
      finally{app.ev("delete ROUTINES.prueba_propio");}
      [F.dueno,F.madre,F.sinCerrar].forEach(f=>{limpia(app,f());app.w.mergeCustom();const EX=app.ev("EX");
        Object.keys(app.ev("ROUTINES")).forEach(k=>ids(app,k).forEach(id=>{const a=aprox(app,k,id,30);expect(a.length<=2&&(EX[id].load===true||!a.length)).toBe(true);}));});
      expect(aprox(app,P,"no_existe",40)).toEqual([]);
      app.ev("curRoutine=null");app.reiniciarMemoria();app.sembrar(F.vacio());app.w.mergeCustom();});
  });

  /* ==== HU-132: entre dos ejercicios, «Continuar» sigue en el que tocaba ==== */
  const PI="gym_pierna",SQ="hack_squat",PR="prensa_inclinada",GL="maquina_gluteo";
  const sinHoy=()=>{const D=F.dueno();delete D.rp_session;delete D.rp_checks;return D;};
  const hazlo=async(app,k,id)=>{for(let i=app.w.doseHoy(k,id).sets;i>0;i--)await registra(app,60,8);};
  const sale=async app=>{app.calma();app.$("#guided .gtop .gsalir").click();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");};
  const continua=app=>{app.$$("#routCta button").find(b=>/Continuar|Seguir/.test(b.textContent)).click();return paso(app);};
  /* la app recargada, sin nada en memoria: desde Inicio con «Continuar», y con el guiado abierto */
  const recarga=app=>{const s=app.leer("rp_session"),va=()=>[app.ev("curRoutine"),...paso(app)];app.reiniciarMemoria();app.w.renderState({v:"home"});app.$("#todayCard .today-go").click();const a=va();
    app.w.jset("rp_session",s);app.reiniciarMemoria();app.w.renderState({v:"guided",k:s.key});return [a,va()];};
  const siguiente=app=>app.$("#routine .ex.next").dataset.ex;
  escenario("Guiado · se sigue donde ibas, también entre dos ejercicios (HU-132)",F.dueno,()=>{
    test("empezando por la sentadilla sin apuntar el calentamiento, salir o recargar ya en la prensa vuelve a la prensa",async app=>{
      abre(app,sinHoy,PI,SQ);await hazlo(app,PI,SQ);expect(paso(app)).toEqual([PR,1]);
      await sale(app);expect(siguiente(app)).toBe(PR);expect(continua(app)).toEqual([PR,1]);
      expect(recarga(app)).toEqual([[PI,PR,1],[PI,PR,1]]);
      /* lo de atras no se olvida: lo dice el final */
      expect(app.w.pendientes(PI).slice(0,6)).toEqual(ids(app,PI).slice(0,6));app.w.alFinal();
      expect(app.texto("#guided h2")).toMatch(/^Te faltan \d+ ejercicios$/);app.reiniciarMemoria();});
    test("el que tocaba, visto desde la lista: se sigue por el de detrás, y no por el calentamiento",async app=>{
      abre(app,sinHoy,PI,SQ);await hazlo(app,PI,SQ);await sale(app);
      app.$('#routine .ex[data-ex="'+PR+'"] .exck').click();expect(siguiente(app)).toBe(GL);expect(continua(app)).toEqual([GL,1]);
      /* y con todo lo de detras visto, lo que falte, desde el principio */
      await sale(app);const l=ids(app,PI);l.slice(l.indexOf(GL)).forEach(id=>app.w.markCheck(PI,id,true));app.w.openRoutine(PI);
      expect(continua(app)).toEqual([l[0],1]);app.reiniciarMemoria();});
    test("abrir otro solo para mirarlo y salir no mueve el sitio; en cuanto se registra algo, sí",async app=>{
      abre(app,sinHoy,PI,SQ);await hazlo(app,PI,SQ);await sale(app);const u=ids(app,PI).slice(-1)[0];
      app.w.startRoutine(u);expect(paso(app)).toEqual([u,1]);await sale(app);expect(siguiente(app)).toBe(PR);
      app.w.startRoutine(SQ);await sale(app);expect(continua(app)).toEqual([PR,1]);await sale(app);
      app.w.startRoutine(u);await registra(app,5,15);await sale(app);expect(continua(app)).toEqual([u,2]);app.reiniciarMemoria();});
    test("sin nada de fuerza hecho se empieza por el calentamiento, y lo saltado a propósito no se vuelve a pedir",async app=>{
      const l=(abre(app,sinHoy,PI,"balanceo_pierna_frontal"),ids(app,PI));
      /* un calentamiento suelto no es haber empezado: quedan los de delante */
      app.$("#guided .gbtn.go").click();await sale(app);expect(continua(app)).toEqual([l[0],1]);
      /* el primero hecho y los demas saltados: se iba por la sentadilla */
      abre(app,sinHoy,PI,l[1]);await registra(app,0,15);while(paso(app)[0]!==SQ)app.w.guidedSkipExercise();app.w.markCheck(PI,l[0],true);
      await sale(app);expect(continua(app)).toEqual([SQ,1]);expect(recarga(app)).toEqual([[PI,SQ,1],[PI,SQ,1]]);app.reiniciarMemoria();});
    test("el que quedó atrás con series de menos va antes que empezar otro; el que se dejó para luego, después",async app=>{
      abre(app,sinHoy,PI,SQ);await registra(app,60,8);await sale(app);app.w.startRoutine(PR);await hazlo(app,PI,PR);expect(paso(app)).toEqual([GL,1]);
      await sale(app);expect(continua(app)).toEqual([SQ,2]);
      /* desde «Lo que queda» se elige la prensa con la sentadilla a medias: esa espera detras */
      abre(app,sinHoy,PI,SQ);await registra(app,60,8);app.w.quedaIr(PR,true);expect(paso(app)).toEqual([PR,1]);
      await sale(app);expect(continua(app)).toEqual([PR,1]);app.reiniciarMemoria();});
  });

  /* ==== HU-132: el descanso entre un ejercicio y el siguiente ==== */
  escenario("Guiado · un descanso entre un ejercicio y el siguiente (HU-132)",Fixtures.largo(F.dueno),()=>{
    const CUERPO="elevacion_pantorrilla",anillo=app=>!!app.$("#guided .ring.rest"),dura=app=>anillo(app)?app.ev("restSec"):0,sig=app=>app.texto("#guided .gsig .nextup").replace(/\s+/g," ");
    const junto=s=>s.replace(/\u00a0/g," "),toca=(app,id)=>{const g=app.w.suggestLoad(id);return junto(app.w.fmtSet({w:g.w,reps:g.reps},id));};
    /* registra la serie de ahora y se queda en lo que salga: el descanso o el paso siguiente */
    const una=async(app,w,r)=>{app.ev("curW="+w+";curReps="+r+";curRir=null");app.w.renderStep(true);await app.espera(320);app.calma();const i=app.ev("stepi");app.$("#guided .gbtn.go").click();
      await app.hasta(()=>anillo(app)||app.ev("stepi")!==i,3000,"el descanso o el paso siguiente");app.calma();};
    /* id entero desde cero, parado en lo que sale tras su ultima serie */
    const acaba=async(app,k,id,d)=>{abre(app,()=>Object.assign(sinHoy(),d),k,id);for(let i=app.w.doseHoy(k,id).sets;i>0;i--){await una(app,50,9);if(i>1&&anillo(app))app.w.skipRest();}};
    test("tras la última serie sale el descanso y dice qué viene, con su peso y su dibujo; al acabar, el siguiente trae lo suyo",async app=>{
      await acaba(app,PI,SQ);expect([dura(app),sig(app)]).toEqual([90,"Después: Prensa inclinada, "+toca(app,PR)]);expect(sig(app)).toMatch(/, \d+(,\d)? kg × \d+$/);
      expect(app.$("#guided .gsig .gver").dataset.ex).toBe(PR);expect(app.texto("#dice")).toBe("Descanso de 90 segundos. Después: Prensa inclinada");
      const fin=app.ev("restEnds");app.$("#guided .mas30").click();expect(app.ev("restEnds")).toBe(fin+30000);app.calma();
      app.$("#guided .gbtn.rest").click();expect(paso(app)).toEqual([PR,1]);const g=app.w.suggestLoad(PR);expect([app.ev("curW"),app.ev("curReps")]).toEqual([g.w,g.reps]);expect(g.w===50&&g.reps===9).toBe(false);
      /* y si se agota solo */
      await acaba(app,PI,SQ);app.ev("restEnds=Date.now()-1;tickFn()");expect([paso(app),app.ev("curW"),app.ev("curReps")]).toEqual([[PR,1],g.w,g.reps]);app.reiniciarMemoria();});
    test("90 s si carga el mismo músculo, 45 si no, y nunca más que el descanso del siguiente: con 0, ninguno",async app=>{
      await acaba(app,PI,PR);expect([dura(app),sig(app).split(",")[0]]).toEqual([45,"Después: Empuje de cadera en máquina"]);
      const con=async(id,o)=>{await acaba(app,PI,id,{rp_doses:{[PI]:o}});return [dura(app),paso(app)[0]];};
      expect(await con(SQ,{[PR]:{rest:60}})).toEqual([60,SQ]);expect(await con(PR,{[GL]:{rest:30}})).toEqual([30,PR]);expect(await con(PR,{[GL]:{rest:0}})).toEqual([0,GL]);app.reiniciarMemoria();});
    /* el recorrido entero de cada rutina: donde para la guia y cuanto, y lo que suma la cuenta de minutos */
    const recorre=(app,k)=>{const l=[],w=app.w;app.w.openRoutine(k);w.enterGuided();let n=0;while(app.$("#guided .stage")&&n++<200){const a=app.ev("steps[stepi].id");w.afterAction();const r=dura(app);if(r)w.skipRest();
        const b=app.$("#guided .stage")&&app.ev("steps[stepi].id");if(b!==a)l.push([a,b||"fin",r]);w.clearTimer();}return l;};
    const cuenta=(app,k)=>{const l=[],o=app.w.descansoEntre;app.w.descansoEntre=(q,a,b)=>{const r=o(q,a,b);l.push([a.id,b.id,r]);return r;};try{app.w.estMinutes(k);}finally{app.w.descansoEntre=o;}return l;};
    test("en todas las rutinas la guía descansa lo que suman los minutos, y nada al calentar, moverse, estirar ni acabar",app=>{
      const EX=app.ev("EX"),R=Object.keys(app.ev("ROUTINES")),casos=[["dueño",sinHoy],["casa",()=>{const D=F.madre();delete D.rp_session;delete D.rp_checks;return D;}],["vacío",F.vacio]];
      casos.forEach(([c,D])=>R.forEach(k=>[null,30].forEach(corta=>{app.reiniciarMemoria();app.sembrar(D);app.w.mergeCustom();if(corta&&!app.w.ponRecorte(k,corta))return;
        const suma=cuenta(app,k),cal=app.w.routineBuckets(k).cal.map(x=>x.id),n=ids(app,k).length,suyo=Object.fromEntries(ids(app,k).map(id=>[id,app.w.doseHoy(k,id).rest])),l=recorre(app,k),fin=l.pop();
        expect([c,k,corta,l]).toEqual([c,k,corta,suma]);expect(fin.slice(1)).toEqual(["fin",0]);expect(l.length).toBe(n-1);
        l.forEach(([x,y,s])=>{if(cal.indexOf(x)>=0||cal.indexOf(y)>=0||[x,y].some(z=>/movilidad|estiramiento|cardio|equilibrio/.test(app.w.patronDe(z))))expect([k,x,y,s]).toEqual([k,x,y,0]);});
        const f=l.filter(x=>x[2]);if(!corta&&["Gimnasio","Casa"].indexOf(app.ev("ROUTINES")[k].group)>=0)expect([k,f.length>2,f.every(x=>x[2]<=90&&x[2]<=suyo[x[1]])]).toEqual([k,true,true]);})));
      app.reiniciarMemoria();});
    test("salir y volver, o recargar, en ese descanso: el que se acabó queda hecho y se sigue por el que venía",async app=>{
      await acaba(app,PI,SQ);expect([app.w.isChecked(PI,SQ),app.leer("rp_session").paso]).toEqual([true,{id:PR,setNo:1}]);
      await sale(app);expect([app.w.isChecked(PI,SQ),siguiente(app)]).toEqual([true,PR]);expect(app.texto("#routCta .btn:not(.sec)")).toContain("1 de 16");expect(continua(app)).toEqual([PR,1]);
      await acaba(app,PI,SQ);expect(recarga(app)).toEqual([[PI,PR,1],[PI,PR,1]]);
      /* con el siguiente ya hecho (dictado), se anuncia y se guarda el de detras */
      abre(app,sinHoy,PI,SQ);for(let i=app.w.doseHoy(PI,PR).sets;i>0;i--)app.w.apuntaSerie(PR,100,9,null,null);
      for(let i=app.w.doseHoy(PI,SQ).sets;i>0;i--){await una(app,50,9);if(i>1)app.w.skipRest();}
      expect([dura(app),sig(app).split(",")[0],app.leer("rp_session").paso.id]).toEqual([45,"Después: Empuje de cadera en máquina",GL]);await sale(app);expect(continua(app)).toEqual([GL,1]);app.reiniciarMemoria();});
    test("corregida la última serie en ese descanso, se sigue por donde se iba: ni a uno ya hecho ni a la serie 1 de uno empezado, que se pisaba",async app=>{
      const corrige=async(w,r)=>{app.w.guidedBack();app.calma();expect(app.ev("!!corrige")).toBe(true);await una(app,w,r);},log=id=>app.leer("rp_session").log[id].map(s=>[s.w,s.reps]);
      /* el que viene lleva dos series: se vuelve a su tercera, y lo que se registre es la tercera */
      abre(app,sinHoy,PI,SQ);await una(app,60,10);app.w.skipRest();await una(app,60,9);app.w.skipRest();app.w.guidedDejar();app.calma();expect(paso(app)[0]).toBe(PR);
      for(let i=app.w.doseHoy(PI,PR).sets;i>0;i--){await una(app,100,12);if(i>1)app.w.skipRest();}
      const va=sig(app);expect(va).toContain("Después: Sentadilla");await corrige(100,11);expect([sig(app),log(PR).pop()]).toEqual([va,[100,11]]);
      app.w.skipRest();expect([paso(app),app.ev("!!corrige")]).toEqual([[SQ,3],false]);await una(app,60,8);expect(log(SQ)).toEqual([[60,10],[60,9],[60,8]]);
      /* el de detras ya esta hecho: se anuncia el siguiente que falta, igual que sin corregir */
      abre(app,sinHoy,PI,SQ);for(let i=app.w.doseHoy(PI,PR).sets;i>0;i--)app.w.apuntaSerie(PR,100,9,null,null);
      for(let i=app.w.doseHoy(PI,SQ).sets;i>0;i--){await una(app,50,9);if(i>1)app.w.skipRest();}
      const v2=sig(app),n=log(PR).length;expect(v2).toContain("Después: Empuje de cadera");await corrige(50,8);expect(sig(app)).toBe(v2);app.w.skipRest();expect([paso(app),app.ev("!!corrige"),log(PR).length]).toEqual([[GL,1],false,n]);
      /* dentro del mismo ejercicio, corregir una de antes sigue llevando a la que va detras */
      abre(app,sinHoy,PI,SQ);await una(app,60,10);await corrige(60,9);expect(sig(app)).toContain("Sigue: Serie 2");app.w.skipRest();expect(paso(app)).toEqual([SQ,2]);app.reiniciarMemoria();});
    test("la sesión no se alarga con un descanso que se agota horas después con la app fuera",async app=>{
      await acaba(app,PI,SQ);const t=app.leer("rp_session").lastAt,D=app.w.Date,n=D.now;try{D.now=()=>n.call(D)+4*3600e3;app.w.eval("tickFn()");}finally{D.now=n;}
      expect(paso(app)).toEqual([PR,1]);expect([app.leer("rp_session").lastAt,app.w.isChecked(PI,SQ)]).toEqual([t,true]);app.reiniciarMemoria();});
    test("la flecha desde ese descanso corrige la última serie y no anota otra",async app=>{
      await acaba(app,PI,SQ);const N=app.w.doseHoy(PI,SQ).sets;app.w.guidedBack();expect(paso(app)).toEqual([SQ,N]);expect(app.texto("#guided .corrige")).toContain("Corrigiendo la serie "+N);expect([app.ev("curW"),app.ev("curReps")]).toEqual([50,9]);
      await una(app,55,7);expect(reps(app,SQ)).toEqual(Array(N-1).fill("50x9").concat("55x7"));expect([dura(app),sig(app)]).toEqual([90,"Después: Prensa inclinada, "+toca(app,PR)]);
      app.w.skipRest();expect(paso(app)).toEqual([PR,1]);expect(app.ev("curW")).toBe(app.w.suggestLoad(PR).w);app.reiniciarMemoria();});
    test("si en ese descanso se pide una serie más del que se acabó, o cambia el que venía, se anuncia y se abre eso",async app=>{
      await acaba(app,PI,SQ);const N=app.w.doseHoy(PI,SQ).sets,fin=app.ev("restEnds");
      app.w.setDose(PI,SQ,{sets:N+1});app.w.repinta();expect(sig(app)).toContain("Sigue: Serie "+(N+1)+" de "+(N+1));expect([app.ev("restEnds"),app.w.isChecked(PI,SQ)]).toEqual([fin,false]);
      app.w.skipRest();expect(paso(app)).toEqual([SQ,N+1]);await sale(app);expect(continua(app)).toEqual([SQ,N+1]);
      await acaba(app,PI,PR);const o=app.w.candidatosCambio(PI,GL)[0];expect(app.w.cambiaEj(PI,GL,o,true)).toBe(true);app.w.repinta();expect(sig(app)).toBe("Después: "+app.ev("sinParentesis")(o)+", "+toca(app,o));
      app.w.skipRest();expect(paso(app)).toEqual([o,1]);expect(app.w.isChecked(PI,PR)).toBe(true);app.reiniciarMemoria();});
    test("repasando lo pendiente se descansa y se anuncia el que toca en el repaso; en «Lo que queda» se elige otro",async app=>{
      abre(app,sinHoy,PI,PR);const l=ids(app,PI);l.forEach(id=>{if([PR,CUERPO,SQ].indexOf(id)<0)app.w.markCheck(PI,id,true);});app.w.alFinal();app.w.hacerPendientes();expect(paso(app)).toEqual([SQ,1]);
      for(let i=app.w.doseHoy(PI,SQ).sets;i>0;i--){await una(app,50,9);if(i>1)app.w.skipRest();}
      expect([dura(app),sig(app).split(",")[0],app.leer("rp_session").paso.id]).toEqual([90,"Después: Prensa inclinada",PR]);app.w.markCheck(PI,PR,true);app.w.guiadoAlDia();expect(sig(app).split(",")[0]).toBe("Después: Elevación de gemelos");
      app.w.skipRest();expect(paso(app)).toEqual([CUERPO,1]);
      await acaba(app,PI,SQ);app.w.quedaIr(CUERPO,true);expect([anillo(app),paso(app)]).toEqual([false,[CUERPO,1]]);app.reiniciarMemoria();});
    test("el aviso de fin de ese descanso dice con cuál se sigue; entre series, el de siempre",async app=>{
      const W=app.w,o={a:W.showNotif,b:W.restNotifyOn,c:W.remPermitido},d=[];W.showNotif=(t,b)=>d.push(b);W.restNotifyOn=()=>true;W.remPermitido=()=>true;
      const fuera=fn=>{Object.defineProperty(app.doc,"hidden",{configurable:true,get:()=>true});try{fn();}finally{delete app.doc.hidden;}};
      try{await acaba(app,PI,SQ);fuera(()=>app.ev("restEnds=Date.now()-1;tickFn()"));expect(W.sigueTexto()).toContain("Prensa inclinada");await una(app,60,8);fuera(()=>app.ev("restEnds=Date.now()-1;tickFn()"));}
      finally{W.showNotif=o.a;W.restNotifyOn=o.b;W.remPermitido=o.c;}
      expect(d).toEqual(["Sigue con Prensa inclinada.","Vuelve a la serie."]);app.reiniciarMemoria();});
  });
})();
