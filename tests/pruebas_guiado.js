/* Sprint 4 · El gimnasio real, en el modo guiado: la misma serie de la ultima
   vez y copiarla (HU-24).
   Que la pantalla quepa sin cortes ni solapes a 320, 375 y 430 px, con la
   letra de serie y al 130 %, lo mira el humo de tests/pruebas_letra.js. */
(function(){
  const F=Fixtures;
  const K="gym_empuje",PB="press_banca_db";
  /* el guiado de la rutina k abierto en el ejercicio id, con esa semilla */
  const abre=(app,semilla,k,id)=>{app.reiniciarMemoria();app.sembrar(semilla||F.dueno);
    app.w.openRoutine(k||K);app.w.startRoutine(id||PB);};
  /* registra la serie de ahora (con w kg y r reps, si llegan) y salta el descanso */
  const registra=async(app,w,r)=>{if(w!=null)app.ev("curW="+w);if(r!=null)app.ev("curReps="+r);
    app.w.renderStep(true);await app.espera(320);const i=app.ev("stepi");app.$("#guided .gbtn.go").click();
    await app.hasta(()=>app.$("#guided .ring.rest")||app.ev("stepi")!==i,3000,"el descanso o el paso siguiente");
    if(app.$("#guided .ring.rest"))app.w.skipRest();};
  const paso=app=>[app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")];

  /* ==== HU-24: la misma serie de la ultima vez ==== */
  escenario("Guiado · la misma serie de la última vez (HU-24)",F.dueno,()=>{
    const previo=app=>app.$("#guided .previo");
    /* remo en dos rutinas: 3 series suaves en Empuje y 5 en Tiron, la mas nueva */
    const RM="remo_maquina",dos=()=>{const D=F.dueno();D.rp_logs[RM]=[
      {date:F.fecha(9),k:"gym_empuje",t:1,sets:[{w:50,reps:12},{w:52.5,reps:11},{w:55,reps:9}]},
      {date:F.fecha(4),k:"gym_tiron",t:2,sets:[{w:70,reps:10},{w:70,reps:9},{w:70,reps:8},{w:67.5,reps:8},{w:65,reps:7}]}];return D;};
    test("con el ejercicio en dos rutinas, la pastilla usa el último registro de la rutina en curso",async app=>{
      abre(app,dos,"gym_empuje",RM);
      expect(app.texto("#guided .previo")).toBe("Serie 1 la última vez: 50 kg × 12 · usar");
      await registra(app);expect(paso(app)).toEqual([RM,2]);
      expect(app.texto("#guided .previo")).toBe("Serie 2 la última vez: 52,5 kg × 11 · usar");
      /* la linea dice las de esa misma sesion, con la serie en curso en negrita */
      expect(app.texto("#guided .last.tap")).toBe("La última vez: 50 kg × 12, 52,5 kg × 11, 55 kg × 9");
      expect(app.$$("#guided .last.tap b").map(b=>b.textContent)).toEqual(["52,5 kg × 11"]);
      abre(app,dos,"gym_tiron",RM);
      expect(app.texto("#guided .previo")).toBe("Serie 1 la última vez: 70 kg × 10 · usar");
      expect(app.$$("#guided .last.tap b").map(b=>b.textContent)).toEqual(["70 kg × 10"]);
      app.reiniciarMemoria();});
    test("sin registro de esa rutina usa el último de cualquiera y dice de cuál; sin ninguno no hay pastilla",app=>{
      abre(app,()=>{const D=dos();D.rp_logs[RM].shift();return D;},"gym_empuje",RM);
      expect(app.texto("#guided .previo")).toBe("Serie 1 la última vez: 70 kg × 10 (en Tirón) · usar");
      abre(app,()=>{const D=dos();D.rp_logs[RM]=[];return D;},"gym_empuje",RM);
      expect(previo(app)).toBe(null);
      expect(app.texto("#guided .last")).toBe("Primera vez — registra tu peso");
      /* un visto sin series no es una marca */
      abre(app,()=>{const D=dos();D.rp_logs[RM]=[{date:F.fecha(3),k:"gym_empuje",t:3,sets:[]}];return D;},"gym_empuje",RM);
      expect(previo(app)).toBe(null);
      app.reiniciarMemoria();});
    test("«usar» copia el peso y las reps a la pantalla y no registra nada",app=>{
      abre(app,dos,"gym_empuje",RM);
      app.ev("curW=20;curReps=5");app.w.renderStep(true);
      const antes=app.foto();
      expect(previo(app).tagName).toBe("BUTTON");previo(app).click();
      expect([app.texto("#lw"),app.texto("#lr")]).toEqual(["50","12"]);
      expect([app.ev("curW"),app.ev("curReps")]).toEqual([50,12]);
      expect(app.foto()).toEqual(antes);
      expect(app.ev("sessionLog")[RM]||[]).toHaveLength(0);
      expect(paso(app)).toEqual([RM,1]);
      /* escribiendo el peso a mano: manda lo ultimo que se toca */
      app.w.editNum("w");app.$("#numin").value="33";app.$("#numin").dispatchEvent(new app.w.Event("blur"));previo(app).click();
      expect([app.texto("#lw"),app.ev("curW")]).toEqual(["50",50]);
      app.reiniciarMemoria();});
    test("sin carga copia solo las repeticiones, y no habla de kg",app=>{
      const FP="flexiones_pared",A="salud_fuerza_a";
      abre(app,()=>{const D=F.madre();D.rp_session=null;D.rp_logs[FP]=[{date:F.fecha(7),k:A,t:1,sets:[{w:0,reps:13},{w:0,reps:11}]}];return D;},A,FP);
      expect(app.texto("#guided .previo")).toBe("Serie 1 la última vez: 13 reps · usar");
      app.ev("curReps=4");app.w.renderStep(true);const w=app.ev("curW");
      previo(app).click();
      expect(app.texto("#lr")).toBe("13");expect(app.ev("curReps")).toBe(13);
      expect(app.ev("curW")).toBe(w);expect(app.$("#lw")).toBe(null);
      app.reiniciarMemoria();});
    test("si la última vez hubo menos series, en las de más no hay pastilla ni negrita",async app=>{
      abre(app,()=>{const D=dos();D.rp_logs[RM][0].sets.pop();return D;},"gym_empuje",RM);
      await registra(app);expect(!!previo(app)).toBe(true);
      await registra(app);expect(paso(app)).toEqual([RM,3]);
      expect(previo(app)).toBe(null);
      expect(app.texto("#guided .last.tap")).toContain("La última vez: 50 kg × 12");
      expect(app.$$("#guided .last.tap b")).toHaveLength(0);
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
      expect(app.texto("#guided .previo")).toBe("Serie 1 la última vez: 70 kg × 10 · usar");
      /* con uno de esta rutina, manda el suyo aunque sea mas viejo */
      abre(app,()=>{const D=viejos();D.rp_logs[RM][0].k="gym_empuje";return D;},"gym_empuje",RM);
      expect(app.texto("#guided .previo")).toBe("Serie 1 la última vez: 50 kg × 12 · usar");
      /* una rutina que ya no existe no se nombra, y una serie sin reps no se ofrece */
      abre(app,()=>{const D=viejos();D.rp_logs[RM]=[{date:F.fecha(5),k:"ya_no_existe",sets:[{w:40,reps:8}]}];return D;},"gym_empuje",RM);
      expect(app.texto("#guided .previo")).toBe("Serie 1 la última vez: 40 kg × 8 · usar");
      abre(app,()=>{const D=viejos();D.rp_logs[RM]=[{date:F.fecha(5),sets:[{w:40}]}];return D;},"gym_empuje",RM);
      expect(previo(app)).toBe(null);
      const antes=app.foto();app.w.renderStep();app.w.renderStep(true);expect(app.foto()).toEqual(antes);
      app.reiniciarMemoria();});
    test("a 320 px la pastilla no aleja «Registrar serie»: la línea con todas las series baja y ocupa más que ella",app=>{
      try{app.frame.style.width="320px";app.frame.style.height="568px";
        abre(app,dos,"gym_empuje",RM);
        const y=el=>el.getBoundingClientRect(),bt=app.$("#guided .gbtn.go"),l=app.$("#guided .last.tap");
        expect(y(previo(app)).top).not.toBeLessThan(y(app.$("#guided .logrow")).bottom);
        expect(y(previo(app)).bottom).not.toBeGreaterThan(y(bt).top);
        expect(y(l).top).not.toBeLessThan(y(bt).bottom);
        expect(y(previo(app)).height).not.toBeLessThan(44);
        const alto=el=>{const c=app.w.getComputedStyle(el);return y(el).height+parseFloat(c.marginTop)+parseFloat(c.marginBottom);};
        expect(alto(previo(app))).not.toBeGreaterThan(alto(l));}
      finally{app.frame.style.width="400px";app.frame.style.height="800px";}
      app.reiniciarMemoria();});
  });
})();
