/* Nota de hoy por ejercicio (HU-33): se guarda segun se escribe, al finalizar
   pasa a note en rp_logs, la proxima vez sale con «La ultima vez» y se corrige
   desde el Calendario. Que dictar series no la borra ni la envia lo mira
   tests/pruebas_asistente.js, y que cabe, el humo de tests/pruebas_letra.js. */
(function(){
  const F=Fixtures;
  /* PB, con peso; GC y WA, solo con visto (tiempo o repeticiones sin registro) */
  const K="gym_empuje",PB="press_banca_db",PD="fondos_paralelas",HOY=F.fecha(0),AYER=F.fecha(1);
  const abre=(app,semilla,k,id)=>{app.reiniciarMemoria();app.sembrar(semilla||F.dueno);app.w.openRoutine(k||K);app.w.startRoutine(id||PB);};
  /* el campo esta en «Más» (HU-83): se abre como la persona */
  const campo=app=>app.abreMas().querySelector("#notaHoy"),pie=app=>{app.abreMas();return app.texto("#masBody #notaPie");};
  const escribe=(app,t,el)=>{const x=el||campo(app);x.value=t;x.dispatchEvent(new app.w.Event("input",{bubbles:true}));};
  const notas=app=>(app.leer("rp_session")||{}).notes;
  const serie=(app,id,w,r)=>app.w.apuntaSerie(id,w,r,null,app.ev("stepi"));
  const ultimo=(app,id)=>(app.leer("rp_logs")[id]||[]).slice(-1)[0];
  const guion=t=>"«"+t+"»";
  const ultimaVez=app=>[...app.mas().querySelectorAll(".last")].map(x=>x.textContent.replace(/\s+/g," ").trim()).find(t=>/^(La última|Primera) vez/.test(t))||"";
  const cierra=app=>app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre la hoja");
  const boton=(app,raiz,txt)=>app.$$(raiz+" button").find(b=>b.textContent.replace(/\s+/g," ").trim()===txt);
  /* un registro de hace n dias */
  const rec=(n,sets,o)=>Object.assign({date:F.fecha(n),sets:sets,k:K,t:F.momento(n,18,30).getTime()},o||{});
  const conLogs=(id,recs)=>{const D=F.dueno();D.rp_logs[id]=recs;return D;};
  /* el dia y la fila de un ejercicio en el Calendario, con su detalle abierto */
  const enCalendario=(app,dia,id)=>{app.$('.nav .tab[data-v="history"]').click();const [a,m]=dia.split("-").map(Number);
    app.ev("calY="+a+";calM="+(m-1));app.w.calPick(dia);app.$$("#histBody .daydet").forEach(d=>d.classList.add("open"));
    return app.$$("#histBody .ddrow").find(f=>f.querySelector(".dn").textContent===app.ev("sinParentesis")(id));};
  const notaFila=f=>f.nextElementSibling&&f.nextElementSibling.classList.contains("ddnota")?f.nextElementSibling:null;

  /* ==== escribirla ==== */
  escenario("Nota de hoy · escribirla en el guiado (HU-33)",F.dueno,()=>{
    test("se guarda según se escribe y sigue ahí al salir y volver, y al recargar",async app=>{
      await app.arrancar(F.dueno);abre(app);
      expect(campo(app).value).toBe("");expect(app.texto('#masBody label[for="notaHoy"]')).toBe("Nota de hoy");
      /* mirar no crea la sesion (HU-63); escribir, si */
      expect(!!app.leer("rp_session")).toBe(false);
      escribe(app,"asiento");expect(notas(app)).toEqual({[PB]:"asiento"});
      escribe(app,"  asiento   en 4 ");expect(notas(app)).toEqual({[PB]:"asiento en 4"});
      app.w.guidedExit();app.w.startRoutine(PB);expect(campo(app).value).toBe("asiento en 4");
      /* cada ejercicio, la suya */
      app.w.guidedExit();app.w.startRoutine(PD);expect(campo(app).value).toBe("");
      escribe(app,"con lastre");expect(notas(app)).toEqual({[PB]:"asiento en 4",[PD]:"con lastre"});
      /* una serie, un visto o cambiar las series reescriben la sesion: la nota sigue */
      serie(app,PD,0,9);app.w.gAdjSets(1);expect(notas(app)).toEqual({[PB]:"asiento en 4",[PD]:"con lastre"});
      await app.recargar();app.w.openRoutine(K);app.w.startRoutine(PB);
      expect(campo(app).value).toBe("asiento en 4");
      /* vaciarla la quita, y sin ninguna la sesion queda como en v35 */
      escribe(app,"");escribe(app,"   ");expect(notas(app)).toEqual({[PD]:"con lastre"});
      app.w.guidedExit();app.w.startRoutine(PD);escribe(app,"");
      expect("notes" in app.leer("rp_session")).toBe(false);
      app.reiniciarMemoria();});
    test("como mucho 120 caracteres, en una sola línea",app=>{
      abre(app);expect(campo(app).maxLength).toBe(120);
      escribe(app,"x".repeat(300));expect(notas(app)[PB]).toBe("x".repeat(120));
      escribe(app,"asiento en 4\nagarre\r\nancho");
      expect(notas(app)[PB]).toBe("asiento en 4 agarre ancho");expect(campo(app).value).toBe("asiento en 4 agarre ancho");
      /* Intro cierra el teclado, no baja de linea */
      campo(app).focus();const e=new app.w.KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true});campo(app).dispatchEvent(e);
      expect(e.defaultPrevented).toBe(true);expect(app.doc.activeElement===campo(app)).toBe(false);
      app.reiniciarMemoria();});
    test("escribir no repinta el paso, no mueve la hora de lo último hecho y no toca la nota fija",app=>{
      abre(app);const fija=app.leer("rp_notes");serie(app,PB,30,8);const antes=app.leer("rp_session").lastAt,el=campo(app),st=app.$("#guided .stage");
      app.ev("curW=33;curReps=5");escribe(app,"asiento en 4");
      expect(campo(app)===el&&app.$("#guided .stage")===st).toBe(true);
      expect([app.ev("curW"),app.ev("curReps")]).toEqual([33,5]);
      expect(app.leer("rp_session").lastAt).toBe(antes);
      expect(app.leer("rp_notes")).toEqual(fija);
      expect(app.texto('#masBody .exnote[onclick^="editExNote"]')).toContain(fija[PB]);
      /* y la fija se edita sin tocar la de hoy */
      app.w.editExNote(PB);app.$("#notaTxt").value="Banco en la 2";app.w.guardaNota(PB);
      expect(app.leer("rp_notes")[PB]).toBe("Banco en la 2");expect(notas(app)).toEqual({[PB]:"asiento en 4"});
      app.reiniciarMemoria();});
    test("el campo dice si así no se guardaría: sin series ni visto, y con lo de hoy ya guardado",async app=>{
      abre(app);expect(pie(app)).toBe("");
      escribe(app,"asiento en 4");expect(pie(app)).toMatch(/sin series ni visto.*no se guarda/i);
      serie(app,PB,30,8);app.w.renderStep();expect(pie(app)).toMatch(/^Guardada/);
      app.w.delSet(PB,"s",-1,0,-1);expect(pie(app)).toMatch(/sin series ni visto.*no se guarda/i);
      app.w.markCheck(K,PB);app.w.renderStep();expect(pie(app)).toMatch(/^Guardada/);
      escribe(app,"");expect(pie(app)).toBe("");
      /* ya finalizada: otra vuelta el mismo dia solo con el visto no crea registro */
      app.w.finishSession(K,"sheet");app.reiniciarMemoria();app.w.openRoutine(K);app.w.startRoutine(PB);
      expect(campo(app).value).toBe("");escribe(app,"otra cosa");expect(pie(app)).toMatch(/ya se guardó.*no se guarda/);
      serie(app,PB,30,8);app.w.renderStep();expect(pie(app)).toMatch(/^Guardada/);
      app.reiniciarMemoria();});
    test("sin sitio en el teléfono lo dice en el campo, y al haberlo se guarda",app=>{
      abre(app);const S=app.w.Storage.prototype,orig=S.setItem;
      S.setItem=function(){throw new app.w.DOMException("sin espacio","QuotaExceededError");};
      try{escribe(app,"asiento en 4");}finally{S.setItem=orig;}
      expect(pie(app)).toContain("No cupo");expect(!!notas(app)).toBe(false);expect(campo(app).value).toBe("asiento en 4");
      escribe(app,"asiento en 4.");expect(notas(app)).toEqual({[PB]:"asiento en 4."});
      app.reiniciarMemoria();});
    test("no sale en el descanso, y una nota con otra forma en la sesión no rompe el guiado",app=>{
      [{notes:"texto"},{notes:[1]},{notes:{[PB]:{a:1}}},{notes:{[PB]:7}},{notes:null}].forEach(x=>{
        const D=F.dueno(),t=Date.now();D.rp_session=Object.assign({v:1,key:K,date:HOY,startedAt:t-60000,lastAt:t,stepi:0,src:"guided",log:{}},x);
        abre(app,D);expect(campo(app).value).toBe("");serie(app,PB,30,8);escribe(app,"bien");expect(notas(app)).toEqual({[PB]:"bien"});});
      app.w.renderRest(60);expect(app.$("#guided #notaHoy,#masBtn,#masov.show")).toBe(null);
      app.reiniciarMemoria();});
  });

  /* ==== al finalizar ==== */
  escenario("Nota de hoy · al finalizar (HU-33)",F.dueno,()=>{
    test("va en el registro con series y en el de solo visto; sin nada hecho no se guarda",app=>{
      abre(app);const WA="wall_angels",CP="press_hombro_db",n=app.leer("rp_logs")[CP].length;
      serie(app,PB,30,8);escribe(app,"asiento en 4");
      app.w.markCheck(K,WA);app.w.guidedExit();app.w.startRoutine(WA);escribe(app,"talones a un palmo");
      app.w.guidedExit();app.w.startRoutine(CP);escribe(app,"no lo hice");expect(pie(app)).toMatch(/no se guarda/);
      app.w.finishSession(K,"sheet");
      expect([ultimo(app,PB).date,ultimo(app,PB).sets.length,ultimo(app,PB).note]).toEqual([HOY,1,"asiento en 4"]);
      expect([ultimo(app,WA).date,ultimo(app,WA).checked,ultimo(app,WA).sets,ultimo(app,WA).note]).toEqual([HOY,true,[],"talones a un palmo"]);
      expect(app.leer("rp_logs")[CP].length).toBe(n);
      expect(JSON.stringify(app.leer("rp_logs"))).not.toContain("no lo hice");
      /* la sesion se fue y la siguiente empieza sin notas */
      expect(!!app.leer("rp_session")).toBe(false);
      app.reiniciarMemoria();app.w.openRoutine(K);app.w.startRoutine(PB);expect(campo(app).value).toBe("");
      app.reiniciarMemoria();});
    test("sin notas, el registro queda como en v35, sin el campo",app=>{
      abre(app);serie(app,PB,30,8);app.w.finishSession(K,"sheet");
      expect(Object.keys(ultimo(app,PB)).sort()).toEqual(["date","k","sets","t"]);
      app.reiniciarMemoria();});
    test("escrita pasada la medianoche, va con la sesión de ayer, que se cierra con la serie siguiente",async app=>{
      await app.arrancar(F.dueno);
      const D=F.dueno(),t=F.momento(1,23,40).getTime();
      abre(app);app.w.jset("rp_session",{v:1,key:K,date:AYER,startedAt:t,lastAt:t+60000,stepi:app.ev("stepi"),src:"guided",log:{}});
      expect(D.rp_logs[PB].length>0).toBe(true);
      escribe(app,"asiento en 4");
      expect([app.leer("rp_session").date,notas(app)]).toEqual([AYER,{[PB]:"asiento en 4"}]);
      serie(app,PB,30,8);
      const r=app.leer("rp_logs")[PB].filter(x=>x.t===t);
      expect(r.map(x=>[x.date,x.note])).toEqual([[AYER,"asiento en 4"]]);
      app.reiniciarMemoria();});
    test("cambiado por otro solo hoy, cada uno guarda la suya",app=>{
      abre(app);serie(app,PB,30,8);escribe(app,"asiento en 4");
      const alt=app.w.candidatosCambio(K,PB).find(x=>x!==PB);
      expect(app.w.cambiaEj(K,PB,alt,true)).toBe(true);expect(notas(app)).toEqual({[PB]:"asiento en 4"});
      app.w.openRoutine(K);app.w.startRoutine(alt);escribe(app,"mejor que el otro");serie(app,alt,10,8);
      app.w.finishSession(K,"sheet");
      expect([ultimo(app,PB).note,ultimo(app,alt).note]).toEqual(["asiento en 4","mejor que el otro"]);
      app.reiniciarMemoria();});
  });

  /* ==== la proxima vez ==== */
  escenario("Nota de hoy · la próxima vez (HU-33)",F.dueno,()=>{
    test("sale junto a «La última vez», con su texto tal cual",app=>{
      abre(app,conLogs(PB,[rec(9,[{w:38,reps:10}],{note:"de otro día"}),rec(3,[{w:40,reps:10},{w:40,reps:9}],{note:"asiento en 4"})]));
      expect(ultimaVez(app)).toBe("La última vez: 40 kg c/u × 10, 40 kg c/u × 9 · «asiento en 4»");
      const X='<b>x</b> & "y"';
      abre(app,conLogs(PB,[rec(3,[{w:40,reps:10}],{note:X})]));
      expect(ultimaVez(app)).toBe("La última vez: 40 kg c/u × 10 · "+guion(X));
      expect(app.mas(".last .nh").children.length).toBe(0);
      app.reiniciarMemoria();});
    test("la de una vez hecha solo con visto también sale, con su fecha",app=>{
      abre(app,conLogs(PB,[rec(5,[{w:40,reps:10}],{note:"asiento en 4"}),rec(2,[],{checked:true,note:"con prisa"})]));
      expect(ultimaVez(app)).toBe("La última vez: 40 kg c/u × 10 · «asiento en 4» · el "+app.w.diaFicha(F.fecha(2))+", sin series: «con prisa»");
      /* y si despues hubo una con series, la del visto ya no es la ultima */
      abre(app,conLogs(PB,[rec(5,[],{checked:true,note:"con prisa"}),rec(2,[{w:40,reps:10}])]));
      expect(ultimaVez(app)).toBe("La última vez: 40 kg c/u × 10");
      app.reiniciarMemoria();});
    test("en lo que se hace por tiempo o sin registrar, la nota sale sola; sin nota, nada",app=>{
      const l=app.w.effList(K),EX=app.ev("EX"),tiempo=l.find(id=>EX[id].type==="cardio"||EX[id].type.indexOf("hold")===0),
        haz=l.find(id=>/^reps/.test(EX[id].type)&&EX[id].load!==true&&EX[id].load!==false);
      [tiempo,haz].forEach(id=>{expect(!!id).toBe(true);
        abre(app,conLogs(id,[rec(3,[],{checked:true})]),K,id);expect(ultimaVez(app)).toBe("");
        abre(app,conLogs(id,[rec(3,[],{checked:true,note:"<b>x</b>"})]),K,id);expect(ultimaVez(app)).toBe("La última vez: «<b>x</b>»");});
      app.reiniciarMemoria();});
    /* compatibilidad: con los datos de v35, ni un texto distinto */
    [["dueño",F.dueno,["gym_empuje","gym_tiron","gym_pierna"]],["madre",F.madre,["salud_fuerza_a","salud_fuerza_b","salud_equilibrio"]]].forEach(([quien,semilla,rutinas])=>{
      test("con los datos de v35 ("+quien+"), «La última vez» y el Calendario se ven como hasta ahora",app=>{
        let vistas=0,filas=0;
        rutinas.forEach(k=>{app.reiniciarMemoria();app.sembrar(semilla);const s0=app.leer("rp_session");if(s0){delete s0.log;app.w.localStorage.removeItem("rp_session");}
          app.w.openRoutine(k);app.w.effList(k).forEach(id=>{app.w.startRoutine(id);
            if(app.ev("steps[stepi].id")!==id)throw new Error("no abre "+id);
            const ll=app.w.ultimaDe(k,id),con=[true,false].indexOf(app.ev("EX")[id].load)>=0&&/^reps/.test(app.ev("EX")[id].type);
            const esp=!con?"":ll?"La última vez: "+ll.sets.map(x=>app.w.fmtSet(x,id)).join(", "):app.ev("EX")[id].load?"Primera vez — registra tu peso":"Primera vez — registra tus repeticiones";
            expect(ultimaVez(app)).toBe(esp);if(ll)vistas++;
            expect(app.mas(".nh")).toBe(null);expect(app.$("#guided .stage").innerHTML+app.mas().innerHTML).not.toMatch(/undefined|NaN/);app.w.guidedExit();});});
        expect(vistas).toBeGreaterThan(3);
        app.reiniciarMemoria();app.sembrar(semilla);const h=app.leer("rp_history").slice(0,6);
        h.forEach(e=>{const p=e.date.split("/");enCalendario(app,p[2]+"-"+p[1]+"-"+p[0],e.ids[0]);
          app.$$("#histBody .ddrow").forEach(f=>{filas++;
            /* solo se corrigen los que tienen series */
            expect(!!f.querySelector(".ddfix")).toBe(!/hecho/.test(f.querySelector(".dv").textContent));});
          expect(app.$$("#histBody .ddnota").length).toBe(0);});
        expect(filas).toBeGreaterThan(6);
        app.$('.nav .tab[data-v="home"]').click();app.reiniciarMemoria();});});
    test("una nota con otra forma en el historial no se pinta ni rompe nada",app=>{
      [{a:1},7,["x"],null,"   ",true].forEach(n=>{abre(app,conLogs(PB,[rec(3,[{w:40,reps:10}],{note:n})]));
        expect(ultimaVez(app)).toBe("La última vez: 40 kg c/u × 10");
        expect(!!notaFila(enCalendario(app,F.fecha(3),PB)||app.$("#histBody"))).toBe(false);});
      app.reiniciarMemoria();});
  });

  /* ==== corregirla desde el Calendario ==== */
  escenario("Nota de hoy · corregirla en el Calendario (HU-33)",F.dueno,()=>{
    const X="<b>x</b>",DIA=F.fecha(3);
    const conEntrada=(recs)=>{const D=F.vacio();D.rp_logs={[PB]:recs};
      const p=DIA.split("-");D.rp_history=[{key:K,name:"Empuje",iso:F.momento(3,18,30).toISOString(),day:"",date:p[2]+"/"+p[1]+"/"+p[0],time:"18:30",ids:[PB]}];return D;};
    const abreHoja=(app,recs)=>{app.reiniciarMemoria();app.sembrar(conEntrada(recs));const f=enCalendario(app,DIA,PB);
      if(!f)throw new Error("sin fila en el día");const b=f.querySelector(".ddfix");if(!b)throw new Error("sin Corregir");b.click();return f;};
    const dice=(app,v,fn)=>{const c=app.w.confirm,q=[];app.w.confirm=t=>{q.push(t);return v;};try{fn();}finally{app.w.confirm=c;}return q;};
    test("el día enseña la nota tal cual, y se edita o se borra sin tocar las series",async app=>{
      const f=abreHoja(app,[rec(3,[{w:40,reps:10,rir:1},{w:40,reps:9}],{note:X})]);
      expect(notaFila(f).textContent).toBe(guion(X));expect(notaFila(f).children.length).toBe(0);
      const sets=app.leer("rp_logs")[PB][0].sets,t=app.$("#sefix #sefNota");
      expect(t.value).toBe(X);expect(t.maxLength).toBe(120);
      t.value="  asiento\nen 5 ";boton(app,"#planBody","Guardar corrección").click();await cierra(app);
      expect(app.leer("rp_logs")[PB]).toEqual([rec(3,sets,{note:"asiento en 5"})]);
      expect(app.texto("#toast")).toContain("Nota guardada");
      await app.hasta(()=>/asiento en 5/.test(app.texto("#histBody")),2000,"el día repintado");
      app.w.openSetEdit(PB,0);app.$("#sefNota").value="";app.w.saveSetEdit(PB,0);await cierra(app);
      expect(app.leer("rp_logs")[PB]).toEqual([rec(3,sets)]);expect(app.texto("#toast")).toContain("Nota borrada");
      app.reiniciarMemoria();});
    test("sin sitio en el teléfono, corregir la nota no dice «guardada»: la hoja se queda con lo escrito",async app=>{
      abreHoja(app,[rec(3,[{w:40,reps:10}],{note:"asiento en 4"})]);
      const S=app.w.Storage.prototype,o=S.setItem;app.$("#sefNota").value="agarre ancho";
      S.setItem=function(k,v){if(k==="rp_logs")throw new app.w.DOMException("sin espacio","QuotaExceededError");return o.call(this,k,v);};
      try{boton(app,"#planov","Guardar corrección").click();}finally{S.setItem=o;}
      expect(app.texto("#toast")).toContain("no se guardó");await app.espera(400);
      expect(app.$("#planov").classList.contains("show")).toBe(true);expect(app.$("#sefNota").value).toBe("agarre ancho");
      expect(ultimo(app,PB).note).toBe("asiento en 4");
      app.ev("sordoT=-Infinity");boton(app,"#planov","Guardar corrección").click();await cierra(app);
      expect(ultimo(app,PB).note).toBe("agarre ancho");app.$('.nav .tab[data-v="home"]').click();app.reiniciarMemoria();});
    test("en el detalle del día el nombre del ejercicio no queda en una letra por renglón, a 320 px y con muchas series",app=>{
      app.frame.style.width="320px";
      try{const f=abreHoja(app,[rec(3,Array.from({length:6},()=>({w:42.5,reps:10})))]),n=f.querySelector(".dn").getBoundingClientRect(),c=f.getBoundingClientRect();
        expect(n.width).toBeGreaterThan(c.width*0.4);expect(app.$("#histBody").scrollWidth<=app.$("#histBody").clientWidth).toBe(true);}
      finally{app.frame.style.width="400px";app.$("#planov").classList.remove("show");app.$('.nav .tab[data-v="home"]').click();app.reiniciarMemoria();}});
    test("corregir las series conserva la nota",async app=>{
      abreHoja(app,[rec(3,[{w:100,reps:10,rir:2},{w:40,reps:9}],{note:"asiento en 4"})]);
      app.$("#sefix .sefrow input").value="40";app.w.saveSetEdit(PB,0);await cierra(app);
      expect(app.leer("rp_logs")[PB]).toEqual([rec(3,[{w:40,reps:10,rir:2},{w:40,reps:9}],{note:"asiento en 4"})]);
      expect(app.texto("#toast")).toContain("Series corregidas");
      app.reiniciarMemoria();});
    /* 600 por 60: al corregirlo, el dia seguia con 6.000 kg y su «récord» */
    test("corregir o borrar series a mano rehace el resumen y los récords de ese día, y se deshace (v59)",async app=>{
      const EL="elevaciones_laterales",t=F.momento(3,18,30).getTime(),D=conEntrada([]),fila=()=>app.leer("rp_history")[0],
        L={[PB]:[{date:F.fecha(9),k:K,t:F.momento(9,18,30).getTime(),sets:[{w:60,reps:10,t:1}]},{date:DIA,k:K,t:t,sets:[{w:600,reps:10,t:t},{w:60,reps:9,t:t+1}]}],
           [EL]:[{date:DIA,k:K,t:t,sets:[{w:8,reps:12,t:t+2}]}]};
      Object.assign(D.rp_history[0],{ids:[PB,EL],exDone:2,exTotal:14,sets:3,vol:6636,dur:50,exBase:12,exBaseDone:2,serBase:36,serBaseDone:3,pr:[{id:PB,tipo:"peso",w:600,reps:10}]});D.rp_logs=L;
      app.reiniciarMemoria();app.sembrar(D);enCalendario(app,DIA,PB).querySelector(".ddfix").click();
      const antes=app.foto(),v=app.$("#sefix .sefrow input");v.value="60";boton(app,"#planBody","Guardar corrección").click();await cierra(app);
      expect([fila().sets,fila().vol,fila().exDone,fila().serBase,fila().serBaseDone]).toEqual([3,1236,2,36,3]);expect(fila().pr).toBe(undefined);
      await app.hasta(()=>/1\.?236 kg/.test(app.texto("#histBody")),2000,"el día repintado");expect(app.texto("#histBody")).not.toContain("600");
      expect(app.texto("#toast")).toContain("Series corregidas");boton(app,"#toast","Deshacer").click();
      expect([app.leer("rp_logs"),app.leer("rp_history")]).toEqual([JSON.parse(antes.rp_logs),JSON.parse(antes.rp_history)]);
      /* borrar un ejercicio entero lo saca de la cuenta */
      dice(app,true,()=>app.w.eval("openSetEdit('"+PB+"',1);saveSetEdit('"+PB+"',1,true)"));await cierra(app);
      expect([fila().ids,fila().sets,fila().vol,fila().exDone,fila().exTotal]).toEqual([[EL],1,96,1,14]);
      /* un registro sin sello (de antes) no se sabe de que entreno es: el dia se queda como estaba */
      const h0=app.leer("rp_history");app.ev("logsWrite(l=>{delete l."+EL+"[0].t;})");
      app.w.openSetEdit(EL,0);app.$("#sefix .sefrow input").value="6";app.w.saveSetEdit(EL,0);await cierra(app);
      expect(app.leer("rp_history")).toEqual(h0);expect(app.leer("rp_logs")[EL][0].sets[0].w).toBe(6);
      app.reiniciarMemoria();});
    /* se volvia a contar con la rutina de hoy, sin el recorte de aquel dia: 10 por 9 repeticiones dejaba «A medias» un
       entreno de 30 minutos que ya contaba, y la racha en cero */
    test("corregir una errata no cambia cuántos ejercicios tocaban aquel día: si la semana contaba, sigue contando (v59)",async app=>{
      const L=app.w.effList(K).filter(i=>app.ev("EX")[i].load===true&&app.w.cuentaBase(K,[i],DIA).exBaseDone).slice(0,3),t=F.momento(3,18,30).getTime(),
        D=conEntrada([]),fila=()=>app.leer("rp_history")[0],cuenta=()=>!!app.w.histRows()[0].cuenta,B=x=>[x.exBase,x.exBaseDone];expect(L).toHaveLength(3);
      const siembra=x=>{app.reiniciarMemoria();const d=JSON.parse(JSON.stringify(D));Object.assign(d.rp_history[0],{ids:L,exDone:3,exTotal:9,sets:9,vol:2700,dur:30},x);
          d.rp_logs={};L.forEach((id,i)=>{d.rp_logs[id]=[{date:DIA,k:K,t:t,sets:[1,2,3].map(j=>({w:30,reps:10,t:t+i*9+j}))}];});app.sembrar(d);},
        cambia=async(id,n)=>{app.w.openSetEdit(id,0);app.$$("#sefix .sefrow input")[1].value=n;app.w.saveSetEdit(id,0);await cierra(app);};
      /* v58, recortada a 30 min: 3 de 4 */
      siembra({exBase:4,exBaseDone:3,recorte:30});expect(cuenta()).toBe(true);await cambia(L[0],"9");
      expect([B(fila()),fila().vol,cuenta()]).toEqual([[4,3],2670,true]);
      /* borrar uno entero resta ese, y solo ese */
      dice(app,true,()=>app.w.eval("openSetEdit('"+L[1]+"',0);saveSetEdit('"+L[1]+"',0,true)"));await cierra(app);expect([B(fila()),fila().sets,cuenta()]).toEqual([[4,2],6,false]);
      /* la rutina era de otro tamaño, y uno de los hechos ya no esta en ella */
      siembra({exBase:5,exBaseDone:3});app.w.localStorage.setItem("rp_excluidos",JSON.stringify({[L[2]]:{date:F.fecha(1),motivo:"gusto"}}));app.w.mergeCustom();await cambia(L[2],"8");
      expect([B(fila()),cuenta()]).toEqual([[5,3],true]);
      /* con las series que tocaban (HU-121): cambian solo las de ese ejercicio */
      siembra({exBase:12,exBaseDone:3,serBase:15,serBaseDone:9});expect(cuenta()).toBe(true);await cambia(L[0],"9");expect([B(fila()),fila().serBase,fila().serBaseDone,cuenta()]).toEqual([[12,3],15,9,true]);
      app.w.openSetEdit(L[0],0);app.$("#sefix .sefrow .danger").click();app.w.saveSetEdit(L[0],0);await cierra(app);expect([B(fila()),fila().serBase,fila().serBaseDone,cuenta()]).toEqual([[12,3],15,8,false]);
      app.reiniciarMemoria();});
    test("la hoja avisa de que sin series se va el registro entero, y la nota con él",async app=>{
      abreHoja(app,[rec(3,[{w:40,reps:10}],{note:"asiento en 4"})]);
      expect(app.texto("#planBody .hint")).toMatch(/todas las series.*registro entero.*nota/);
      /* «Borrar todo este registro» pregunta nombrando la nota; decir que no, no toca nada */
      const antes=app.foto();
      const q=dice(app,false,()=>boton(app,"#planBody","Borrar todo este registro").click());
      expect(q).toHaveLength(1);expect(q[0]).toContain("nota");expect(app.foto()).toEqual(antes);
      /* quitarlas de una en una hace lo mismo */
      app.$("#sefix .sefrow .danger").click();boton(app,"#planBody","Guardar corrección").click();await cierra(app);
      expect((app.leer("rp_logs")[PB]||[]).length).toBe(0);expect(app.texto("#toast")).toContain("Registro borrado");
      /* sin nota, la pregunta es la de siempre */
      abreHoja(app,[rec(3,[{w:40,reps:10}])]);
      expect(dice(app,true,()=>app.w.saveSetEdit(PB,0,true))).toEqual(["¿Borrar todas las series de este ejercicio ese día?"]);await cierra(app);
      expect((app.leer("rp_logs")[PB]||[]).length).toBe(0);
      app.reiniciarMemoria();});
    test("la nota de un registro solo con visto se corrige y se borra, y el visto se queda",async app=>{
      const f=abreHoja(app,[rec(3,[],{checked:true,note:"con prisa"})]);
      expect(f.querySelector(".ddfix").getAttribute("aria-label")).toContain("la nota");
      expect(!!boton(app,"#planBody","Borrar todo este registro")).toBe(false);
      app.$("#sefNota").value="con calma";boton(app,"#planBody","Guardar nota").click();await cierra(app);
      expect(app.leer("rp_logs")[PB]).toEqual([rec(3,[],{checked:true,note:"con calma"})]);
      app.w.openSetEdit(PB,0);app.$("#sefNota").value=" ";app.w.saveSetEdit(PB,0);await cierra(app);
      expect(app.leer("rp_logs")[PB]).toEqual([rec(3,[],{checked:true})]);
      app.reiniciarMemoria();});
  });

  /* ==== la copia ==== */
  escenario("Nota de hoy · la copia de seguridad (HU-33)",F.dueno,()=>{
    test("exportar e importar conserva las del historial y las de la sesión en curso, letra por letra",async app=>{
      const X='<b>x</b> & "comillas" 1<2',D=conLogs(PB,[rec(3,[{w:40,reps:10}],{note:X}),rec(2,[],{checked:true,note:"solo visto"})]);
      abre(app,D);serie(app,PB,40,10);escribe(app,X);
      const antes=app.foto(),n=app.w.__descargas.length;app.w.exportData();
      await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
      const texto=app.w.__descargas[n].texto;app.sembrar({});app.reiniciarMemoria();
      app.w.importData({files:[new app.w.File([texto],"copia.json",{type:"application/json"})],value:"copia.json"});await app.cargo();await app.espera(60);
      expect(app.leer("rp_logs")[PB].map(r=>r.note)).toEqual([X,"solo visto"]);
      expect(notas(app)).toEqual({[PB]:X});
      expect(app.foto().rp_logs).toBe(antes.rp_logs);expect(app.foto().rp_session).toBe(antes.rp_session);
      /* y se siguen pintando como texto */
      app.w.openRoutine(K);app.w.startRoutine(PB);expect(campo(app).value).toBe(X);expect(ultimaVez(app)).toContain(guion(X));
      app.reiniciarMemoria();});
  });
})();
