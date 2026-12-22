/* Pruebas del Sprint 11, «Lecturas que deciden»: por que esta cada ejercicio en
   la rutina (HU-35) y del punto debil a sumar una serie (HU-36). */
(function(){
  const F=Fixtures;
  const FUERZA=["gym_empuje","gym_tiron","gym_pierna","salud_fuerza_a","salud_fuerza_b","salud_equilibrio"];
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const oye=app=>app.ev("sordoT=-Infinity");
  /* cada juego de datos, tal cual y sin nada guardado */
  const JUEGOS={vacio:F.vacio,dueno:F.dueno,madre:F.madre};
  const limpio=(app,semilla)=>{["planov","swapov","finov"].forEach(id=>app.$("#"+id).classList.remove("show"));app.ev("fichaCierra()");
    app.reiniciarMemoria();oye(app);app.sembrar(semilla);app.ev("mergeCustom()");};

  /* ==== HU-35: por que esta en tu rutina ==== */
  const principales=(app,k)=>{const r=app.ev("ROUTINES")[k];return r.list.filter(id=>(r.warm||[]).indexOf(id)<0);};
  const guiado=(app,k,id)=>{app.w.openRoutine(k);app.w.startRoutine(id);};
  const linea=app=>app.$$("#guided .porque");

  escenario("Lecturas · por qué está en tu rutina (HU-35)",F.dueno,()=>{
    test("cada ejercicio de fuerza que no es calentamiento tiene su frase, y ninguna frase es de otro",app=>{
      const R=app.ev("ROUTINES"),GK=app.ev("GYMKEYS");expect(GK.slice().sort()).toEqual(FUERZA.slice().sort());
      FUERZA.forEach(k=>expect(Object.keys(R[k].why).sort()).toEqual(principales(app,k).slice().sort()));
      Object.keys(R).forEach(k=>Object.keys(R[k].why||{}).forEach(id=>{expect(R[k].list).toContain(id);expect((R[k].warm||[]).indexOf(id)).toBe(-1);}));});

    test("las frases son cortas, sin exclamaciones y sin motivos de salud; las de Casa dicen para qué sirven",app=>{
      const R=app.ev("ROUTINES"),no=/salud|lesi[oó]n|dolor|duel|molest|manguito|hernia|opera|cirug|m[eé]dic|terap|rehab|recuper|artr|protes|v[eé]rtig|ca[ií]da|sano|cuid|proteg|veto|perfil|lumbar|cuello|cervical|postura|[!¡]/i;
      FUERZA.forEach(k=>Object.keys(R[k].why).forEach(id=>{const w=R[k].why[id],q=k+" · "+id+": "+w;
        expect(no.test(w)?q:"").toBe("");expect(w.length<=80?"":q).toBe("");expect(/^[a-záéíóú]/.test(w)&&!/\.$/.test(w)?"":q).toBe("");
        expect(/^para /.test(w)===(R[k].group==="Casa")?"":q).toBe("");}));});

    test("lo que dice cada frase sale en el catálogo y en la rutina: sus músculos, el que va primero y las otras rutinas",app=>{
      const R=app.ev("ROUTINES"),Z=app.ev("ZONAS"),de=id=>Z[id].p.concat(Z[id].s),
        M={pecho:["pecho"],espalda:["espalda"],bíceps:["biceps"],tríceps:["triceps"],glúteo:["gluteo"],cuádriceps:["cuadriceps"],isquios:["isquios"],
          gemelo:["gemelo"],antebrazo:["antebrazo"],hombro:["delt_anterior","delt_lateral","delt_posterior"]};let vistos=0;
      FUERZA.filter(k=>R[k].group==="Gimnasio").forEach(k=>Object.keys(R[k].why).forEach(id=>{const w=R[k].why[id],q=k+" · "+id+": "+w;
        Object.keys(M).forEach(m=>{if(!new RegExp("(^|[^a-záéíóú])"+m+"([^a-záéíóú]|$)").test(w.replace(/press de hombro/g,"press")))return;vistos++;
          const tiene=M[m].some(z=>de(id).indexOf(z)>=0),sin=new RegExp("sin ayuda del "+m).test(w);
          expect(tiene!==sin?"":q+" ("+m+")").toBe("");});
        if(/va primero/.test(w))expect(principales(app,k)[0]).toBe(id);
        /* la otra rutina que nombra trabaja el mismo músculo */
        ["Empuje","Tirón","Pierna"].forEach(n=>{if(w.indexOf(n)<0)return;const o=FUERZA.find(x=>R[x].name===n);expect(o===k).toBe(false);
          expect(principales(app,o).some(x=>Z[x].p[0]===Z[id].p[0])?"":q).toBe("");});}));
      expect(vistos).toBeGreaterThan(20);});

    test("en el guiado sale bajo el consejo del entrenador, con el nombre de la rutina",app=>{
      const R=app.ev("ROUTINES"),EX=app.ev("EX");limpio(app,F.vacio);
      [["gym_empuje","Empuje"],["gym_tiron","Tirón"],["gym_pierna","Pierna"],["salud_fuerza_a","Fuerza A"],["salud_fuerza_b","Fuerza B"],["salud_equilibrio","Equilibrio"]]
        .forEach(([k,n])=>principales(app,k).forEach(id=>{guiado(app,k,id);
          expect(linea(app).map(txt)).toEqual(["Por qué en tu "+n+": "+R[k].why[id]]);
          const antes=linea(app)[0].previousElementSibling;
          if(EX[id].coach){expect(antes.classList.contains("coachtip")).toBe(true);expect(txt(antes)).toBe(EX[id].coach);}
          app.reiniciarMemoria();}));});

    test("un calentamiento, uno agregado o una rutina sin frases no enseñan nada ni dejan hueco",app=>{
      limpio(app,()=>{const D=F.dueno();D.rp_extras={gym_empuje:["press_frances"]};return D;});
      [["gym_empuje","wall_angels"],["gym_empuje","press_frances"],["postura_movilidad","wall_angels"]].forEach(([k,id])=>{
        guiado(app,k,id);expect(app.ev("steps[stepi].id")).toBe(id);expect(linea(app)).toHaveLength(0);
        expect(app.w.porQue(k,id)).toBe("");app.reiniciarMemoria();});});

    test("cambiado para siempre o solo por hoy dice a quién sustituye, y no la frase del original",app=>{
      const EX=app.ev("EX"),K="gym_empuje";limpio(app,F.dueno);
      /* el dueño cambio cruce_poleas por aperturas_db */
      guiado(app,K,"aperturas_db");expect(linea(app).map(txt)).toEqual(["Sustituye a "+EX.cruce_poleas.name]);
      app.reiniciarMemoria();
      const S=F.inicio(10);
      limpio(app,()=>Object.assign(F.dueno(),{rp_session:{v:1,key:K,date:F.fecha(0),startedAt:S,lastAt:S,stepi:0,src:"guided",swapHoy:{press_banca_db:"pec_deck"},log:{}}}));
      guiado(app,K,"pec_deck");expect(app.ev("steps[stepi].id")).toBe("pec_deck");
      expect(linea(app).map(txt)).toEqual(["Sustituye a "+EX.press_banca_db.name]);
      /* deshecho el cambio, vuelve la frase del original */
      limpio(app,()=>Object.assign(F.dueno(),{rp_swaps:{}}));guiado(app,K,"cruce_poleas");
      expect(linea(app).map(txt)).toEqual(["Por qué en tu Empuje: "+app.ev("ROUTINES")[K].why.cruce_poleas]);app.reiniciarMemoria();});

    test("el que entra por un excluido también dice a quién sustituye",app=>{
      const EX=app.ev("EX");limpio(app,()=>Object.assign(F.dueno(),{rp_swaps:{},rp_excluidos:{press_banca_db:{date:F.fecha(3),motivo:"gusto"}}}));
      guiado(app,"gym_empuje","flexiones");expect(linea(app).map(txt)).toEqual(["Sustituye a "+EX.press_banca_db.name]);app.reiniciarMemoria();});

    test("la ficha dice en qué rutinas está, y a quién sustituye",app=>{
      const EX=app.ev("EX"),est=id=>{const d=app.doc.createElement("div");d.innerHTML=app.w.fichaHTML(id,app.w.loadLogs());
        return Array.from(d.querySelectorAll(".hint")).map(h=>h.innerHTML.replace(/<br>/g,"|")).filter(t=>/^Está en/.test(t));};
      limpio(app,F.dueno);
      expect(est("remo_maquina")).toEqual(["Está en: Empuje, Tirón"]);
      expect(est("elevaciones_laterales")).toEqual(["Está en: Empuje, Pierna, Tirón, Casa — Fuerza B"]);
      expect(est("aperturas_db")).toEqual(["Está en: Empuje|Sustituye a "+EX.cruce_poleas.name+" en Empuje"]);
      expect(est("u_l8k2x1")).toEqual(["Está en: Tirón"]);
      /* cambiado para siempre ya no esta, y lo que no esta en ninguna no dice nada */
      expect(est("cruce_poleas")).toEqual([]);expect(est("sentadilla_bulgara")).toEqual([]);});

    test("un nombre propio con etiquetas sale tal cual en la línea y en la ficha",app=>{
      const malo='<img src=x onerror="window.__colado=1">';
      limpio(app,()=>{const D=F.dueno();D.rp_custom.u_l8k2x1.name=malo;D.rp_swaps={gym_tiron:{u_l8k2x1:"remo_polea"}};return D;});
      expect(app.w.porQue("gym_tiron","remo_polea")).toBe('<div class="porque">Sustituye a '+app.w.esc(malo)+"</div>");
      expect(app.w.dondeEsta("remo_polea")).toContain("Sustituye a "+app.w.esc(malo));expect(app.w.__colado).toBe(undefined);limpio(app,F.dueno);});

    Object.keys(JUEGOS).forEach(j=>test("con los datos de «"+j+"» el guiado entero y las fichas se pintan sin errores y sin escribir nada nuevo",app=>{
      limpio(app,JUEGOS[j]);const claves=Object.keys(app.foto()).sort();
      FUERZA.forEach(k=>{app.w.openRoutine(k);app.w.startRoutine();const n=app.ev("steps.length");
        for(let i=0;i<n;i++){app.ev("stepi="+i);app.w.renderStep();expect(txt(app.$("#guided"))).not.toMatch(/undefined|NaN|\bnull\b/);expect(linea(app).length<2).toBe(true);}
        app.reiniciarMemoria();});
      Object.keys(app.ev("EX")).forEach(id=>expect(app.w.fichaHTML(id,app.w.loadLogs())).not.toMatch(/undefined|NaN|\bnull\b/));
      expect(Object.keys(app.foto()).filter(c=>claves.indexOf(c)<0&&c!=="rp_schema"&&c!=="rp_weekgoal"&&c!=="rp_session")).toEqual([]);}));
  });

  /* ==== HU-36: del punto debil a sumar una serie ==== */
  const plan=(...ks)=>ks.concat(Array(7-ks.length).fill(null));
  const serie=(d,id,k)=>({[id]:[{date:F.fecha(d),k:k||"gym_empuje",t:F.inicio(d),sets:[{w:8,reps:12,rir:2}]}]});
  const debil=app=>app.$("#debil"),boton=app=>app.$("#debil button"),mas=app=>app.$$("#debil .cmas").map(txt);
  const pulsa=app=>{oye(app);boton(app).click();oye(app);};
  /* un dia de Empuje y solo el hombro lateral registrado: elevaciones es el unico
     ejercicio que lo tiene de principal en el bloque de entrenamiento */
  const lateral=(extra)=>()=>Object.assign({rp_prefs:{goal:"masa"},rp_plan:plan("gym_empuje"),rp_logs:serie(8,"elevaciones_laterales")},extra||{});
  const espalda=(...ks)=>Object.assign({rp_prefs:{goal:"masa"},rp_plan:plan(...ks),rp_logs:serie(8,"remo_maquina","gym_tiron")});
  const EL="elevaciones_laterales",EMP="gym_empuje",TIR="gym_tiron";
  async function idaYVuelta(app){const n=app.w.__descargas.length,antes=app.foto();app.w.exportData();
    await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
    const t=app.w.__descargas[n].texto;app.sembrar({});app.reiniciarMemoria();
    app.w.importData({files:[new app.w.File([t],"copia.json",{type:"application/json"})],value:"copia.json"});await app.cargo();await app.espera(60);
    const desp=app.foto();return Object.keys(antes).filter(k=>k!=="rp_lastexport"&&k!=="rp_weekgoal"&&antes[k]!==desp[k]);}

  escenario("Lecturas · del punto débil a sumar una serie (HU-36)",F.vacio,()=>{
    test("plannedSets suma las series de cada rutina del plan por su parte en el músculo, sin calentamientos",app=>{
      const M=app.ev("MUSC"),W=app.w,cuenta=(k,m)=>{const w=W.warmIds();
        return W.effList(k).reduce((n,id)=>n+(w[id]?0:((M[id]||{})[m]||0)*W.dose(k,id).sets),0);};
      const ver=(p,extra)=>{limpio(app,Object.assign({rp_prefs:{goal:"masa"},rp_plan:p},extra||{}));let suma=0;
        Object.keys(app.ev("MUSCGOAL")).forEach(m=>{const n=W.plannedSets(m);suma+=n;
          expect(n).toBeCloseTo(p.reduce((a,k)=>a+(k&&k!=="rest"?cuenta(k,m):0),0),2);});return suma;};
      FUERZA.forEach(k=>expect(ver(plan(k))).toBeGreaterThan(3));
      const una=ver(plan(EMP)),dos=ver([EMP,null,TIR,"rest",EMP,null,"rest"]);expect(dos).toBeGreaterThan(una*2);
      /* con las series y los cambios del usuario */
      const D={rp_doses:{gym_empuje:{elevaciones_laterales:{sets:6}}},rp_swaps:{gym_empuje:{cruce_poleas:"flexiones"}},rp_extras:{gym_empuje:["curl_barra"]}};
      expect(ver(plan(EMP),D)).toBeGreaterThan(una+4);expect(W.plannedSets("delt_lateral")).toBe(6+3*.5);
      /* un calentamiento no cuenta aunque trabaje el musculo */
      const r=app.ev("ROUTINES")[EMP],antes=W.plannedSets("delt_lateral");r.warm.push(EL);
      try{expect(W.plannedSets("delt_lateral")).toBeCloseTo(antes-6,5);}finally{r.warm.pop();}});

    test("un día «Siguiente» suma la media de su grupo; tres seguidos, la vuelta entera, y uno que no existe, nada",app=>{
      const W=app.w,de=(m,...p)=>{limpio(app,{rp_prefs:{goal:"masa"},rp_plan:plan(...p)});return W.plannedSets(m);};
      [["next:gym",["gym_empuje","gym_tiron","gym_pierna"]],["next:casa",["salud_fuerza_a","salud_fuerza_b","salud_equilibrio"]]].forEach(([n,ks])=>
        ["espalda","pecho","cuadriceps","gluteo"].forEach(m=>{const todas=de(m,...ks);
          expect(todas).toBeGreaterThan(0);expect(de(m,n)).toBeCloseTo(todas/3,2);expect(de(m,n,n,n)).toBe(todas);}));
      expect(de("espalda","next:otra","no_existe","rest")).toBe(0);
      limpio(app,{rp_prefs:{goal:"masa"},rp_plan:[]});expect(W.plannedSets("espalda")).toBe(0);});

    test("no cuenta lo que no registra series: Progreso nunca lo vería hecho",app=>{
      const M=app.ev("MUSC"),EX=app.ev("EX");limpio(app,{rp_prefs:{goal:"masa"},rp_plan:plan("postura_completa")});
      expect(app.w.effList("postura_completa")).toContain("reverse_fly");expect(EX.reverse_fly.load==null).toBe(true);expect(M.reverse_fly.delt_posterior).toBe(1);
      expect(app.w.plannedSets("delt_posterior")).toBe(app.w.dose("postura_completa","remo_inclinado").sets*.5);});

    test("con un plan que ya cumple, el déficit es de sesiones no hechas y no hay botón",app=>{
      limpio(app,()=>espalda(TIR,null,TIR));app.w.renderProgress();
      expect(app.w.plannedSets("espalda")>=app.ev("MUSCGOAL").espalda).toBe(true);
      expect(txt(debil(app))).toMatch(/^Tu punto débil: Espalda — 0,3 series\/semana, objetivo 16\./);
      expect(mas(app)).toEqual(["Tu programa ya cubre Espalda; el déficit viene de sesiones no hechas."]);expect(boton(app)).toBe(null);});

    test("con un plan por debajo, el botón suma una serie a uno de ese músculo, con carga y del entrenamiento; un toque doble suma una sola",app=>{
      const M=app.ev("MUSC"),EX=app.ev("EX");
      [["espalda",()=>espalda(TIR)],["delt_lateral",lateral()]].forEach(([m,semilla])=>{limpio(app,semilla);app.w.irA("progress");app.w.renderProgress();
        const q=app.w.queSumar(m),b=boton(app),antes=app.w.dose(q.k,q.id).sets,n=app.w.plannedSets(m);
        expect(txt(b)).toBe("Sumar 1 serie a "+EX[q.id].name+" en "+(q.k===TIR?"Tirón":"Empuje"));
        expect(M[q.id][m]).toBe(1);expect(EX[q.id].load).toBe(true);
        expect(app.w.routineBuckets(q.k).ent.map(x=>x.id)).toContain(q.id);
        oye(app);b.click();const otro=boton(app);if(otro)otro.click();
        expect(app.leer("rp_doses")).toEqual({[q.k]:{[q.id]:{sets:antes+1}}});
        expect(app.w.plannedSets(m)).toBe(n+1);
        expect(txt(app.$("#toast .tmsg"))).toBe(EX[q.id].name+": "+(antes+1)+" series en "+(q.k===TIR?"Tirón":"Empuje"));
        expect(debil(app).contains(app.doc.activeElement)).toBe(true);oye(app);});});

    test("«Deshacer» deja las series como estaban, también las que el usuario ya tenía",app=>{
      const D={gym_empuje:{elevaciones_laterales:{sets:3,rest:75}},gym_tiron:{remo_maquina:{reps:8}}};
      limpio(app,lateral({rp_doses:D}));app.w.renderProgress();const antes=txt(debil(app));pulsa(app);
      expect(app.leer("rp_doses").gym_empuje).toEqual({elevaciones_laterales:{sets:4,rest:75}});expect(txt(debil(app))).not.toBe(antes);
      app.$("#toast .tact").click();expect(app.leer("rp_doses")).toEqual(D);expect(txt(debil(app))).toBe(antes);
      limpio(app,lateral());app.w.renderProgress();pulsa(app);app.$("#toast .tact").click();expect(app.leer("rp_doses")).toBe(null);});

    test("como mucho dos sobre las del programa: después se propone otro, y si no queda ninguno no hay botón",app=>{
      limpio(app,lateral());app.w.renderProgress();const base=app.w.progDose(EMP,EL).sets;
      pulsa(app);pulsa(app);expect(app.leer("rp_doses")).toEqual({gym_empuje:{elevaciones_laterales:{sets:base+2}}});
      expect(boton(app)).toBe(null);expect(mas(app)).toEqual(["Tu programa pone 7,5 series/semana: no llega al objetivo."]);
      /* espalda: con dos al tope queda el tercero, y con los tres, ninguno */
      const tope=ids=>({gym_tiron:Object.assign({},...ids.map(id=>({[id]:{sets:app.w.progDose(TIR,id).sets+2}})))}),
        con=ids=>{limpio(app,()=>Object.assign(espalda(TIR),{rp_doses:tope(ids)}));return app.w.queSumar("espalda");};
      const T=["jalon_pecho","remo_maquina","pullover_polea"];
      expect(con([]).id).toBe("jalon_pecho");expect(con(T.slice(0,1)).id).toBe("remo_maquina");
      expect(con(T.slice(0,2)).id).toBe("pullover_polea");expect(con(T.slice(1)).id).toBe("jalon_pecho");expect(con(T)).toBe(null);
      /* sumando de una en una se reparten antes de repetir */
      limpio(app,()=>espalda(TIR));app.w.renderProgress();pulsa(app);pulsa(app);
      expect(Object.keys(app.leer("rp_doses").gym_tiron)).toEqual(["jalon_pecho","remo_maquina"]);});

    test("con las series ya sumadas, el déficit puede ser de antes, y lo dice",app=>{
      limpio(app,()=>espalda(TIR));app.w.renderProgress();for(let i=0;i<3&&boton(app);i++)pulsa(app);
      expect(app.w.plannedSets("espalda")).toBe(16.5);
      expect(mas(app)).toEqual(["Tu programa ya cubre Espalda; el déficit viene de sesiones no hechas o de antes de sumar series."]);expect(boton(app)).toBe(null);});

    test("nunca propone un ejercicio que no haces, ni uno con molestias repetidas",app=>{
      limpio(app,()=>Object.assign(espalda(TIR),{rp_excluidos:{jalon_pecho:{date:F.fecha(3),motivo:"gusto"}},rp_pain:{remo_maquina:[F.fecha(9),F.fecha(2)]}}));
      const q=app.w.queSumar("espalda");expect(["jalon_pecho","remo_maquina"]).not.toContain(q.id);expect(app.ev("MUSC")[q.id].espalda).toBe(1);
      limpio(app,lateral({rp_pain:{elevaciones_laterales:[F.fecha(9),F.fecha(2)]}}));app.w.renderProgress();
      expect(boton(app)).toBe(null);expect(mas(app)).toHaveLength(1);});

    test("en salud nunca se suben series: se agrega un opcional de la rutina que trabaje el músculo",app=>{
      const EX=app.ev("EX"),M=app.ev("MUSC"),R=app.ev("ROUTINES"),K="salud_fuerza_b",X="extension_triceps_db",
        S=()=>({rp_prefs:{goal:"salud"},rp_plan:plan("salud_fuerza_a",null,K,null,"salud_equilibrio"),rp_logs:serie(8,X,K)});
      limpio(app,S);app.w.renderProgress();
      expect(txt(debil(app))).toContain("Tu punto débil: Tríceps");expect(txt(boton(app))).toBe("Agregar "+EX[X].name+" a Fuerza B");
      expect(R[K].extras).toContain(X);expect(app.w.effList(K)).not.toContain(X);
      oye(app);boton(app).click();if(boton(app))boton(app).click();
      expect(app.leer("rp_extras")).toEqual({[K]:[X]});expect(app.leer("rp_doses")).toBe(null);expect(app.w.effList(K)).toContain(X);
      oye(app);app.$("#toast .tact").click();expect(app.leer("rp_extras")).toBe(null);
      /* ningún músculo, con ningún plan de Casa o de gimnasio, sube series en salud */
      [plan("salud_fuerza_a",K),plan(EMP,TIR,"gym_pierna"),plan("next:casa")].forEach(p=>{limpio(app,()=>Object.assign(S(),{rp_plan:p}));
        Object.keys(app.ev("MUSCGOAL_SALUD")).forEach(m=>{const q=app.w.queSumar(m);if(!q)return;
          expect(q.extra).toBe(true);expect(R[q.k].extras).toContain(q.id);expect(M[q.id][m]>0).toBe(true);});});
      /* excluido, ya no se ofrece */
      limpio(app,()=>Object.assign(S(),{rp_excluidos:{[X]:{date:F.fecha(3),motivo:"gusto"}}}));app.w.renderProgress();expect(boton(app)).toBe(null);});

    test("exportar → importar conserva la serie sumada y el opcional, y «Volver a las sugeridas» la deshace",async app=>{
      limpio(app,lateral());app.w.renderProgress();pulsa(app);const n=app.w.progDose(EMP,EL).sets+1;
      expect(await idaYVuelta(app)).toEqual([]);expect(app.leer("rp_doses")).toEqual({gym_empuje:{elevaciones_laterales:{sets:n}}});
      app.reiniciarMemoria();oye(app);app.w.openRoutine(EMP);app.w.startRoutine(EL);
      const v=app.$$("#guided button").find(b=>/^Volver a las sugeridas/.test(txt(b)));expect(txt(v)).toBe("Volver a las sugeridas · "+(n-1));
      oye(app);app.calma();v.click();expect(app.leer("rp_doses")).toEqual({});expect(app.w.dose(EMP,EL).sets).toBe(n-1);app.reiniciarMemoria();
      limpio(app,{rp_prefs:{goal:"salud"},rp_plan:plan("salud_fuerza_b"),rp_logs:serie(8,"extension_triceps_db","salud_fuerza_b")});
      app.w.renderProgress();pulsa(app);expect(await idaYVuelta(app)).toEqual([]);
      expect(app.leer("rp_extras")).toEqual({salud_fuerza_b:["extension_triceps_db"]});});

    test("sin plan el aviso se queda como estaba, sin botón; con los datos de v35 Progreso se pinta entero",app=>{
      [null,[],plan(),plan("rest","rest"),plan("no_existe")].forEach(p=>{limpio(app,()=>{const D=lateral()();if(p)D.rp_plan=p;else delete D.rp_plan;return D;});
        app.w.renderProgress();expect(txt(debil(app))).toBe("Tu punto débil: Hombro lateral — 0,3 series/semana, objetivo 12.");expect(boton(app)).toBe(null);});
      [F.dueno,F.madre,F.dosAnos].forEach(j=>["masa","salud"].forEach(g=>{limpio(app,()=>{const D=j();D.rp_prefs=Object.assign({},D.rp_prefs,{goal:g});return D;});
        const antes=app.foto();app.w.renderProgress();expect(app.$$("#progBody .grouptitle").length).toBeGreaterThan(8);
        expect(txt(app.$("#progBody"))).not.toMatch(/undefined|NaN|null/);
        ["rp_doses","rp_extras","rp_plan"].forEach(k=>expect(app.foto()[k]).toBe(antes[k]));}));});

    test("si no cupo, lo dice y las series siguen igual",app=>{
      limpio(app,lateral());app.w.renderProgress();const antes=txt(debil(app)),S=app.w.Storage.prototype,orig=S.setItem;
      S.setItem=function(k,v){if(k==="rp_doses")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{pulsa(app);}finally{S.setItem=orig;}
      expect(txt(app.$("#toast"))).toBe("No cupo en el teléfono: libera espacio y vuelve a intentarlo.");
      expect(app.leer("rp_doses")).toBe(null);expect(txt(debil(app))).toBe(antes);});
  });
})();
