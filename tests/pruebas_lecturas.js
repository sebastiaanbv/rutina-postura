/* Pruebas del Sprint 11, «Lecturas que deciden»: por que esta cada ejercicio en
   la rutina (HU-35), del punto debil a sumar una serie (HU-36), tu
   material (HU-37), la ficha y los aparatos al agregar (HU-38) y la
   fuerza por zonas (HU-39). */
(function(){
  /* lo que la rutina k tiene de mas sobre la de la app: agregados y propios */
  const deMas=(app,k)=>{const f=app.ev("FABRICA")[k].list;return app.w.puestosFijos(k).filter(x=>f.indexOf(x.o)<0).map(x=>x.id);};
  const F=Fixtures;
  const FUERZA=["gym_empuje","gym_tiron","gym_pierna","salud_fuerza_a","salud_fuerza_b","salud_equilibrio"];
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const oye=app=>app.ev("sordoT=-Infinity");
  /* cada juego de datos, tal cual y sin nada guardado */
  const JUEGOS={vacio:F.vacio,dueno:F.dueno,madre:F.madre};
  const limpio=(app,semilla)=>{["planov","swapov","finov"].forEach(id=>app.$("#"+id).classList.remove("show"));app.ev("fichaCierra()");
    app.reiniciarMemoria();oye(app);app.sembrar(semilla);
    /* sin recargar, los ejercicios propios de la prueba anterior siguen en EX */
    app.ev("Object.keys(EX).forEach(id=>{if(EX[id].custom)delete EX[id];});mergeCustom()");};

  /* ==== HU-35: por que esta en tu rutina ==== */
  const principales=(app,k)=>{const r=app.ev("ROUTINES")[k];return r.list.filter(id=>(r.warm||[]).indexOf(id)<0);};
  const guiado=(app,k,id)=>{app.w.openRoutine(k);app.w.startRoutine(id);};
  /* va con «Cómo se hace», en «Más» (HU-83) */
  const linea=app=>Array.from(app.mas().querySelectorAll(".porque"));

  escenario("Lecturas · por qué está en tu rutina (HU-35)",F.dueno,()=>{
    /* los que la app saco de la lista (HU-144) la conservan: quien los agrega, o edito su rutina, la sigue leyendo */
    test("cada ejercicio de fuerza que no es calentamiento tiene su frase, y ninguna frase es de otro",app=>{
      const R=app.ev("ROUTINES"),GK=app.ev("GYMKEYS");expect(GK.slice().sort()).toEqual(FUERZA.slice().sort());
      FUERZA.forEach(k=>expect(Object.keys(R[k].why).filter(id=>(R[k].extras||[]).indexOf(id)<0).sort()).toEqual(principales(app,k).slice().sort()));
      Object.keys(R).forEach(k=>Object.keys(R[k].why||{}).forEach(id=>{expect(R[k].list.concat(R[k].extras||[])).toContain(id);expect((R[k].warm||[]).indexOf(id)).toBe(-1);}));});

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
      expect(est("elevaciones_laterales")).toEqual(["Está en: Empuje, Tirón, Casa — Fuerza B"]);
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
  /* con una sesion de hace dos meses: ya hay cuatro semanas completas que mirar */
  const espalda=(...ks)=>Object.assign({rp_prefs:{goal:"masa"},rp_plan:plan(...ks),
    rp_logs:{remo_maquina:[serie(60,"remo_maquina","gym_tiron"),serie(8,"remo_maquina","gym_tiron")].map(x=>x.remo_maquina[0])}});
  /* la misma, recien empezada: sin dos semanas enteras no se sabe si completa su plan, y se le ofrece sumar (HU-103) */
  const espaldaNueva=()=>Object.assign(espalda("gym_tiron"),{rp_logs:serie(8,"remo_maquina","gym_tiron")});
  const EL="elevaciones_laterales",EMP="gym_empuje",TIR="gym_tiron";
  async function idaYVuelta(app){const n=app.w.__descargas.length,antes=app.foto();app.w.exportData();
    await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
    const t=app.w.__descargas[n].texto;app.sembrar({});app.reiniciarMemoria();
    app.w.importData({files:[new app.w.File([t],"copia.json",{type:"application/json"})],value:"copia.json"});await app.cargo();await app.espera(60);
    const desp=app.foto();return Object.keys(antes).filter(k=>k!=="rp_lastexport"&&k!=="rp_weekgoal"&&antes[k]!==desp[k]);}

  escenario("Lecturas · del punto débil a sumar una serie (HU-36)",Fixtures.largo(F.vacio),()=>{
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

    test("con un plan que ya cumple, el déficit es de entrenos no hechos y no hay botón",app=>{
      limpio(app,()=>espalda(TIR,null,TIR));app.w.renderProgress();
      expect(app.w.plannedSets("espalda")>=app.ev("MUSCGOAL").espalda).toBe(true);
      expect(txt(debil(app))).toMatch(/^Tu punto débil: Espalda 0,3 de 16 series\/semana\./);
      expect(mas(app)).toEqual(["Tu programa ya cubre Espalda; lo que falta viene de entrenos no hechos."]);expect(boton(app)).toBe(null);});

    test("no culpa a las sesiones si se hicieron todas: o faltan semanas, o la de hoy va a medias",app=>{
      const dice=x=>["Tu programa ya cubre Espalda; lo que falta viene "+x+"."],W=app.w;
      /* todo lo del plan, cada dia de Tiron de las semanas ds (0 es esta) */
      const todo=(ns,falta,hist)=>{limpio(app,()=>espalda(TIR,null,TIR));const logs={};
        ns.forEach(n=>[0,2].forEach(d=>{const f=W.masDias(W.weekStart(n),d);if(f>W.today()||(falta||[]).indexOf(n)>=0)return;
          W.effList(TIR).forEach(id=>{if(W.dose(TIR,id).sets&&app.ev("EX")[id].load===true)(logs[id]=logs[id]||[]).push({date:f,k:TIR,t:F.inicio(1),sets:Array(W.dose(TIR,id).sets).fill({w:20,reps:10})});});}));
        Object.values(logs).forEach(l=>l.sort((a,b)=>a.date<b.date?-1:1));
        app.w.localStorage.setItem("rp_logs",JSON.stringify(logs));app.reiniciarMemoria();
        if(hist)app.w.localStorage.setItem("rp_history",JSON.stringify([].concat(...ns.map(n=>[0,2].map(d=>Object.assign({key:TIR,name:"Tirón",iso:W.dlocal(W.masDias(W.weekStart(n),d)).toISOString()},hist))))));
        return W.porQueDebil({key:"espalda",name:"Espalda",goal:app.ev("MUSCGOAL").espalda},W.loadLogs()).replace(/<[^>]+>/g,"");};
      expect([todo([0])]).toEqual(dice("de que aún no hay cuatro semanas completas"));
      expect([todo([1,2])]).toEqual(dice("de que aún no hay cuatro semanas completas"));
      /* tres semanas enteras y la de hoy por empezar siguen sin ser cuatro */
      expect([todo([1,2,3])]).toEqual(dice("de que aún no hay cuatro semanas completas"));
      expect([todo([1,2,3,4,5,6])]).toEqual(dice("de que esta semana va a medias"));
      expect([todo([1,2,3,4,5,6],[2,3])]).toEqual(dice("de entrenos no hechos"));
      /* con todas las sesiones en el historial y menos series: la causa no son las sesiones */
      expect([todo([1,2,3,4,5,6],[2,3],{recorte:30})]).toEqual(dice("de entrenos cortos o adaptados"));
      expect([todo([1,2,3,4,5,6],[2,3],{adaptada:true})]).toEqual(dice("de entrenos cortos o adaptados"));
      expect([todo([1,2,3,4,5,6],[2,3],{})]).toEqual(dice("de series que quedaron sin hacer"));});

    test("con un plan por debajo, el botón suma una serie a uno de ese músculo, con carga y del entrenamiento; un toque doble suma una sola",app=>{
      const M=app.ev("MUSC"),EX=app.ev("EX");
      [["espalda",espaldaNueva],["delt_lateral",lateral()]].forEach(([m,semilla])=>{limpio(app,semilla);app.w.irA("progress");app.w.renderProgress();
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
      limpio(app,espaldaNueva);app.w.renderProgress();pulsa(app);pulsa(app);
      expect(Object.keys(app.leer("rp_doses").gym_tiron)).toEqual(["jalon_pecho","remo_maquina"]);});

    test("con las series ya sumadas, el déficit puede ser de antes, y lo dice",app=>{
      limpio(app,espaldaNueva);app.w.renderProgress();for(let i=0;i<3&&boton(app);i++)pulsa(app);
      expect(app.w.plannedSets("espalda")).toBe(16.5);const sumadas=app.leer("rp_doses");expect(boton(app)).toBe(null);
      /* lo mismo, con cuatro semanas que mirar */
      limpio(app,()=>Object.assign(espalda(TIR),{rp_doses:sumadas}));app.w.renderProgress();expect(app.w.plannedSets("espalda")).toBe(16.5);
      expect(mas(app)).toEqual(["Tu programa ya cubre Espalda; lo que falta viene de entrenos no hechos o de antes de sumar series."]);expect(boton(app)).toBe(null);});

    test("con la semana de descarga: el plan se cuenta entero, no se ofrece sumar durante ella, y después se dice que parte del déficit es suyo",app=>{
      const viva={from:F.fecha(1),to:F.fecha(-5)},pasada={from:F.fecha(12),to:F.fecha(6)};
      limpio(app,()=>espalda(TIR));const n=app.w.plannedSets("espalda");
      limpio(app,()=>Object.assign(espalda(TIR),{rp_deload:viva}));app.w.renderProgress();
      expect(app.w.plannedSets("espalda")).toBe(n);expect(app.w.dose(TIR,"jalon_pecho").sets<app.w.dose(TIR,"jalon_pecho",true).sets).toBe(true);
      expect(mas(app)).toHaveLength(1);expect(boton(app)).toBe(null);
      const s=app.w.dose(TIR,"jalon_pecho",true).sets;app.w.sumaSerie(TIR,"jalon_pecho");oye(app);expect(app.leer("rp_doses")).toEqual({[TIR]:{jalon_pecho:{sets:s+1}}});
      limpio(app,()=>Object.assign(espalda(TIR,null,TIR),{rp_deload:pasada}));app.w.renderProgress();
      expect(mas(app)).toEqual(["Tu programa ya cubre Espalda; lo que falta viene de entrenos no hechos o de la semana de descarga."]);});

    test("una semana de descanso (HU-115) entre las cuatro no es un entreno sin hacer: se dice con su nombre",app=>{
      const W=app.w,sem=n=>W.weekStart(n),con=g=>{limpio(app,()=>Object.assign(espalda(TIR,null,TIR),{rp_weekgoal:g}));const h=[];
        [1,2,3,4].filter(n=>n!==2).forEach(n=>app.ev("DIAS7").slice(0,W.weekGoal()).forEach(i=>{const f=W.masDias(sem(n),i);h.push({key:TIR,name:"Tirón",iso:W.dlocal(f).toISOString(),day:"",date:f.split("-").reverse().join("/"),time:"18:00",sets:10,vol:0,exDone:10,exTotal:10,dur:40,ids:[]});}));
        app.w.localStorage.setItem("rp_history",JSON.stringify(h));return W.faltaPorque({key:"espalda",goal:99},app.leer("rp_logs"));};
      expect(con({})).toContain("de entrenos no hechos");expect(con({})).not.toContain("de una semana de descanso");
      expect(con({[sem(2)]:0})).toEqual(["de una semana de descanso"]);});

    test("no suma al que está probando una salida de «Estancado»: su serie temporal no se vuelve fija",app=>{
      const con=(id,n)=>()=>Object.assign(espalda(TIR),{rp_reset:{[id]:{accion:"serie",date:F.fecha(n)}}});
      limpio(app,con("jalon_pecho",3));expect(app.w.queSumar("espalda").id).toBe("remo_maquina");
      limpio(app,con("jalon_pecho",28));expect(app.w.queSumar("espalda").id).toBe("jalon_pecho");});

    test("nunca propone un ejercicio que no haces, ni uno con molestias repetidas",app=>{
      limpio(app,()=>Object.assign(espalda(TIR),{rp_excluidos:{jalon_pecho:{date:F.fecha(3),motivo:"gusto"}},rp_pain:{remo_maquina:[F.fecha(9),F.fecha(2)]}}));
      expect(app.w.queSumar("espalda")).toBe(null);
      /* y sin la molestia, uno que si haces */
      limpio(app,()=>Object.assign(espalda(TIR),{rp_excluidos:{jalon_pecho:{date:F.fecha(3),motivo:"gusto"}}}));
      const q=app.w.queSumar("espalda");expect(q.id).not.toBe("jalon_pecho");expect(app.ev("MUSC")[q.id].espalda).toBe(1);
      limpio(app,lateral({rp_pain:{elevaciones_laterales:[F.fecha(9),F.fecha(2)]}}));app.w.renderProgress();
      expect(boton(app)).toBe(null);expect(app.texto("#debil")).toContain("Con molestia: no sumes aún");});

    test("con una molestia anotada en otro ejercicio de ese músculo tampoco propone sumarle, y dice por qué; pasado un mes, sí",app=>{
      limpio(app,lateral({rp_pain:{press_hombro_db:[F.fecha(2)]}}));app.w.renderProgress();
      expect(boton(app)).toBe(null);const r=app.$("#debil");
      expect([r.classList.contains("corta"),r.getAttribute("role"),txt(r.querySelector(".mplan"))]).toEqual([true,null,"Con molestia: no sumes aún"]);expect(app.texto("#musBloque")).not.toContain("Tu punto débil");
      limpio(app,lateral({rp_pain:{press_hombro_db:[F.fecha(40)]}}));app.w.renderProgress();
      expect(!!boton(app)).toBe(true);expect(app.texto("#debil")).not.toContain("molestia");});

    test("la misma pantalla no se contradice: si un músculo dice «con molestia», nada que lo trabaje de frente ofrece otra serie",app=>{
      const Z=app.ev("ZONAS"),sin=id=>app.ev("sinDolor")(id),con=(id,n)=>limpio(app,()=>{const D=F.dueno();D.rp_pain=id?{[id]:[F.fecha(n)]}:{};return D;}),
        T=app.ev("GYMKEYS").reduce((a,k)=>a.concat(app.w.effList(k)),[]).filter((x,i,l)=>Z[x]&&l.indexOf(x)===i),mal=[];
      /* el press de hombro carga el hombro lateral de paso: las elevaciones, que lo trabajan de frente, esperan */
      con("press_hombro_db",1);expect([sin("elevaciones_laterales"),sin("elevacion_pantorrilla")]).toEqual([false,true]);
      con("press_hombro_db",40);expect(sin("elevaciones_laterales")).toBe(true);
      con();expect(T.filter(x=>!sin(x))).toEqual([]);
      T.forEach(d=>{con(d,1);T.forEach(x=>{if(sin(x)&&Z[x].p.some(m=>app.ev("dueleEn")(m,[d])))mal.push(d+" → "+x);});});
      expect(mal).toEqual([]);});

    test("ni uno que carga de paso la zona con molestia, por ningún camino: completar, punto débil, estancado y el techo del guiado",app=>{
      const Z=app.ev("ZONAS"),GY=["gym_empuje",null,"gym_tiron",null,"gym_pierna",null,null],con=p=>limpio(app,()=>Object.assign(F.vacio(),{rp_prefs:{goal:"masa"},rp_plan:GY,rp_pain:p})),mal=[];
      con({});expect(app.w.queSumar("cuadriceps").id).toBe("hack_squat");
      con({maquina_gluteo:[F.fecha(0)]});const q=app.w.queSumar("cuadriceps");expect(q.id).not.toBe("hack_squat");expect(Z[q.id].p.concat(Z[q.id].s||[])).not.toContain("gluteo");
      /* todas las molestias, una a una, con todos los musculos */
      Object.keys(app.ev("MUSCGOAL")).forEach(m=>app.ev("GYMKEYS").forEach(k=>app.w.effList(k).forEach(d=>{con({[d]:[F.fecha(1)]});const x=app.w.queSumar(m);
        if(x&&Z[d].p.some(z=>Z[x.id].p.concat(Z[x.id].s||[]).indexOf(z)>=0))mal.push([m,d,x.id]);})));
      expect(mal).toEqual([]);
      const sube=()=>[app.w.salidasHTML({id:"hack_squat",m:"e1"},{},[{k:"gym_pierna",ids:["hack_squat"]}]).indexOf("Una serie más")>=0,!!app.w.escalon("gym_pierna","hack_squat",{sets:1}).serie];
      con({});expect(sube()).toEqual([true,true]);con({maquina_gluteo:[F.fecha(0)]});expect(sube()).toEqual([false,false]);con({hack_squat:[F.fecha(5)]});expect(sube()).toEqual([false,false]);
      con({});});

    test("una rutina llena no recibe otro: con 40 puestos no se ofrece completar en ella",app=>{
      limpio(app,()=>Object.assign(F.vacio(),{rp_prefs:{goal:"masa"},rp_plan:["gym_pierna",null,null,null,null,null,null]}));expect(app.ev("dondeSumar")()).toEqual(["gym_pierna"]);
      const no=app.w.puestosFijos("gym_pierna").map(x=>x.id),l=Object.keys(app.ev("EX")).filter(i=>app.ev("esEj")(i)&&no.indexOf(i)<0).slice(0,app.ev("RUTMAX")-no.length);l.forEach(i=>app.w.ponEnRutina("gym_pierna",i));
      expect(app.w.puestosFijos("gym_pierna").length).toBe(app.ev("RUTMAX"));expect(app.ev("dondeSumar")()).toEqual([]);expect(app.w.planMus("pecho").suma).toBe(false);limpio(app,F.vacio);});

    test("en salud nunca se suben series: se agrega un opcional de la rutina que trabaje el músculo",app=>{
      const EX=app.ev("EX"),M=app.ev("MUSC"),R=app.ev("ROUTINES"),K="salud_fuerza_b",X="extension_triceps_db",
        S=()=>({rp_prefs:{goal:"salud"},rp_plan:plan(K),rp_logs:serie(8,X,K)});
      limpio(app,S);app.w.renderProgress();
      expect(txt(debil(app))).toContain("Tu punto débil Tríceps");expect(txt(boton(app))).toBe("Agregar "+EX[X].name+" a Fuerza B");
      expect(R[K].extras).toContain(X);expect(app.w.effList(K)).not.toContain(X);
      oye(app);boton(app).click();if(boton(app))boton(app).click();
      expect(deMas(app,K)).toEqual([X]);expect(app.leer("rp_doses")).toBe(null);expect(app.w.effList(K)).toContain(X);
      oye(app);app.$("#toast .tact").click();expect([app.leer("rp_extras"),app.leer("rp_rutinas"),deMas(app,K)]).toEqual([null,null,[]]);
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
      const v=Array.from(app.abreMas().querySelectorAll("button")).find(b=>/^Volver a las sugeridas/.test(txt(b)));expect(txt(v)).toBe("Volver a las sugeridas · "+(n-1));
      oye(app);app.calma();v.click();expect(app.leer("rp_doses")).toEqual({});expect(app.w.dose(EMP,EL).sets).toBe(n-1);app.reiniciarMemoria();
      limpio(app,{rp_prefs:{goal:"salud"},rp_plan:plan("salud_fuerza_b"),rp_logs:serie(8,"extension_triceps_db","salud_fuerza_b")});
      app.w.renderProgress();pulsa(app);expect(await idaYVuelta(app)).toEqual([]);
      expect(deMas(app,"salud_fuerza_b")).toEqual(["extension_triceps_db"]);});

    test("sin plan el aviso se queda como estaba, sin botón; con los datos de v35 Progreso se pinta entero",app=>{
      [null,[],plan(),plan("rest","rest"),plan("no_existe")].forEach(p=>{limpio(app,()=>{const D=lateral()();if(p)D.rp_plan=p;else delete D.rp_plan;return D;});
        app.w.renderProgress();expect(txt(debil(app))).toBe("Tu punto débil: Hombro lateral 0,3 de 12 series/semana.");expect(boton(app)).toBe(null);});
      [F.dueno,F.madre,F.dosAnos].forEach(j=>["masa","salud"].forEach(g=>{limpio(app,()=>{const D=j();D.rp_prefs=Object.assign({},D.rp_prefs,{goal:g});return D;});
        const antes=app.foto(),t=app.progresoEntero();expect(t.querySelectorAll("h1,h2,.pgfila").length).toBeGreaterThan(8);
        expect(txt(app.$("#progBody"))).not.toMatch(/undefined|NaN|null/);
        ["rp_doses","rp_extras","rp_plan"].forEach(k=>expect(app.foto()[k]).toBe(antes[k]));}));});

    test("si no cupo, lo dice y las series siguen igual",app=>{
      limpio(app,lateral());app.w.renderProgress();const antes=txt(debil(app)),S=app.w.Storage.prototype,orig=S.setItem;
      S.setItem=function(k,v){if(k==="rp_doses")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{pulsa(app);}finally{S.setItem=orig;}
      expect(txt(app.$("#toast"))).toBe("No cupo en el teléfono: libera espacio y vuelve a intentarlo.");
      expect(app.leer("rp_doses")).toBe(null);expect(txt(debil(app))).toBe(antes);});
  });

  /* ==== HU-97: lo que el plan no da ==== */
  const PCASA=["salud_fuerza_a",null,"salud_fuerza_b",null,"salud_equilibrio",null,null],PGYM=[EMP,null,TIR,null,"gym_pierna",null,null];
  /* todo lo del plan hecho en las semanas de ns (0 es esta), con los dias que ya pasaron */
  const semana=(app,D,ns)=>{limpio(app,D);const W=app.w,EX=app.ev("EX"),L={};ns.forEach(n=>D.rp_plan.forEach((k,i)=>{const f=W.masDias(W.weekStart(n),i);if(!k||f>W.today())return;
      W.effList(k,app.ev("SIEMPRE")).forEach(id=>{if(EX[id].load!=null)(L[id]=L[id]||[]).push({date:f,k:k,t:F.inicio(1),sets:Array(W.dose(k,id,true).sets).fill({w:EX[id].load?2:0,reps:10})});});}));
    Object.values(L).forEach(l=>l.sort((a,b)=>a.date<b.date?-1:1));limpio(app,Object.assign({rp_logs:L},D));};
  const DCASA=x=>Object.assign({rp_prefs:{goal:"salud",material:"casa",equipo:["mancuerna","banda","silla","wall"]},rp_plan:PCASA},x),DGYM=x=>Object.assign({rp_prefs:{goal:"masa",material:"gimnasio"},rp_plan:PGYM},x);
  /* el mismo plan con menos series: ni haciendolo entero llega a pecho, espalda, biceps y hombro posterior */
  const DFLOJA=x=>DCASA(Object.assign({rp_doses:{salud_fuerza_a:{flexiones_pared:{sets:1}},salud_equilibrio:{flexiones_pared:{sets:1}},salud_fuerza_b:{remo_banda:{sets:1},remo_db:{sets:1}}}},x));
  const ve=app=>{app.w.irA("progress");app.w.renderProgress();},cortas=app=>app.$$("#musBloque .mrow.corta"),fila=(app,m)=>cortas(app).find(r=>txt(r.querySelector(".mn"))===app.ev("MUSCNAME")[m]);
  const abreMus=async(app,m)=>{oye(app);await app.w.completaMus(m);oye(app);},deApp=app=>app.$$('#addList .planopt[onclick^="addExTo"]').map(f=>/','([^']+)'/.exec(f.getAttribute("onclick"))[1]),
    deBib=app=>app.$$("#addBib .planopt").map(f=>/','([^']+)'/.exec(f.getAttribute("onclick"))[1]);
  const elige=async(app,b)=>{oye(app);b.click();await app.hasta(()=>!app.$("#swapov").classList.contains("show")&&/agregad|series en/.test(txt(app.$("#toast"))),3000,"que se cierre la hoja y avise");oye(app);};
  /* lo que decide que se entrena: ni mirar ni deshacer pueden cambiarlo */
  const rutinas=app=>{const f=app.foto();return ["rp_rutinas","rp_extras","rp_swaps","rp_custom","rp_doses","rp_plan","rp_logs"].map(q=>[q,f[q]]);};
  const enProgreso=app=>app.$("#progress").classList.contains("active");

  escenario("Lecturas · completar el plan que no llega (HU-97)",Fixtures.largo(F.vacio),()=>{
    test("con todo el plan hecho, Casa y Gimnasio: el músculo al que el plan no llega dice lo que da y se puede tocar",app=>{
      [[DFLOJA(),"salud"],[DGYM(),"masa"]].forEach(([D,g])=>{semana(app,D,[1,2,3,4]);const antes=rutinas(app);ve(app);const W=app.w,G=W.muscGoal(),N=app.ev("MUSCNAME");
        expect(cortas(app).length).toBeGreaterThan(0);let cortosDePlan=0;
        cortas(app).forEach(r=>{const m=Object.keys(N).find(k=>N[k]===txt(r.querySelector(".mn"))),n=W.plannedSets(m),falta=n<G[m];if(falta)cortosDePlan++;
          expect([g,m,txt(r.querySelector(".mplan"))]).toEqual([g,m,falta?"Tu plan da "+W.fmtC(Math.round(n*10)/10)+" · Completar":"Con tu plan completo llegas"]);
          expect([m,r.getAttribute("role"),r.dataset.mas||null]).toEqual([m,falta?"button":null,falta?m:null]);
          if(falta){expect(r.getBoundingClientRect().height).toBeGreaterThan(43.9);expect(r.getAttribute("aria-label")).toMatch(/ series\. Tu plan da .*\. Completar$/);}});
        expect([g,cortosDePlan>0]).toEqual([g,true]);
        /* la meta orienta: nadie falla por no llegar */
        expect(txt(app.$("#musBloque"))).toContain(g==="salud"?"No hace falta llegar a todas, y pasarte también suma.":"La meta busca el máximo: desde unas 4 series ya se nota.");
        /* mirar no guarda nada */
        expect(rutinas(app)).toEqual(antes);});});

    test("si el plan sí llega y lo que falta son sesiones, lo dice y no ofrece sumar; sin plan, ni una cosa ni la otra",app=>{
      /* espalda con dos dias de Tiron: el plan cubre de sobra y solo hay una serie hecha */
      limpio(app,()=>espalda(TIR,null,TIR));ve(app);let r=fila(app,"espalda");
      expect([txt(r.querySelector(".mplan")),r.getAttribute("role"),!!r.querySelector("svg")]).toEqual(["Con tu plan completo llegas",null,false]);
      limpio(app,espaldaNueva);ve(app);r=fila(app,"espalda");expect(r.dataset.mas).toBe("espalda");
      /* con un solo dia no llega, pero de 13,5 hizo una serie: primero, hacerlo (HU-103) */
      limpio(app,()=>espalda(TIR));ve(app);r=fila(app,"espalda");
      expect([txt(r.querySelector(".mplan")),r.getAttribute("role"),r.dataset.mas,!!r.querySelector("svg")]).toEqual(["Con tu plan completo haces 13,5",null,undefined,false]);
      limpio(app,()=>{const D=espalda(TIR);delete D.rp_plan;return D;});ve(app);r=fila(app,"espalda");
      expect([r.querySelector(".mplan"),r.getAttribute("role"),app.$("#musTodos [data-mas]")]).toEqual([null,null,null]);});

    test("en el plegado, los demás a los que el plan no llega, también los que no toca; ni uno repetido ni uno que ya llegue",app=>{
      [DFLOJA(),DGYM()].forEach(D=>{semana(app,D,[1,2,3,4]);ve(app);const W=app.w,G=W.muscGoal(),mus=W.musculosHoy(W.loadLogs()),llega=mus.filter(x=>x.avg>=x.goal).map(x=>x.key),
          arriba=cortas(app).map(r=>r.dataset.mas).filter(Boolean),chips=app.$$("#musTodos [data-mas]").map(b=>b.dataset.mas);
        expect(chips.concat(arriba).sort()).toEqual(Object.keys(G).filter(m=>(G[m]?W.plannedSets(m)<G[m]:!W.plannedSets(m))&&llega.indexOf(m)<0).sort());
        expect(chips).toContain("aductores");expect(W.plannedSets("aductores")).toBe(0);
        /* en salud no tiene meta: sin cifra (HU-100) */
        expect(txt(app.$('#musTodos [data-mas="aductores"]'))).toBe("Aductores"+(G.aductores?" 0 de "+G.aductores:""));
        /* es de lo que da el plan, no de otra semana */
        app.$("#musAntes").click();expect(app.$("#musTodos [data-mas]")).toBe(null);app.w.cambiaSemanaMus(-1);expect(app.$$("#musTodos [data-mas]").length).toBe(chips.length);});});

    test("la rutina en la que mejor encaja cada músculo",async app=>{
      await app.w.bibCarga();const de=(D,l)=>{limpio(app,D);return l.map(m=>[m,app.w.rutinaPara(m)]);};
      const A="salud_fuerza_a",B="salud_fuerza_b",P="gym_pierna";
      expect(de(DCASA(),["pecho","espalda","biceps","triceps","delt_posterior","gemelo","aductores","trapecio_cuello"])).toEqual(
        [["pecho",A],["espalda",B],["biceps",B],["triceps",A],["delt_posterior",B],["gemelo",A],["aductores",A],["trapecio_cuello",B]]);
      /* elevaciones laterales ya esta en B y no hay otra con lo de casa: a la que no la tiene */
      expect(app.w.effList(B)).toContain(EL);expect(app.w.rutinaPara("delt_lateral")).toBe(A);
      /* Empuje ya lleva diez de pecho: tres mas ese dia casi no sumarian */
      expect(de(DGYM(),["pecho","cuadriceps","delt_lateral","delt_posterior","aductores","trapecio_cuello"])).toEqual(
        [["pecho",TIR],["cuadriceps",P],["delt_lateral",EMP],["delt_posterior",TIR],["aductores",P],["trapecio_cuello",TIR]]);
      /* solo las de su plan, y ninguna si no hay de fuerza */
      expect(de(DGYM({rp_plan:plan(EMP)}),["espalda","cuadriceps"])).toEqual([["espalda",EMP],["cuadriceps",EMP]]);
      expect(de(DGYM({rp_plan:plan("postura_completa")}),["espalda"])).toEqual([["espalda",null]]);});

    test("un toque abre la hoja de agregar solo con lo que lo trabaja y con su material; la de siempre sigue igual",async app=>{
      semana(app,DFLOJA(),[1,2,3,4]);ve(app);const W=app.w,M=app.ev("MUSC"),Z=app.ev("ZONAS"),EX=app.ev("EX"),B=await W.bibCarga();
      oye(app);fila(app,"espalda").click();await app.hasta(()=>app.$("#swapov").classList.contains("show"),3000,"la hoja");
      expect(app.texto("#swapTitle")).toBe("Completar espalda");const antes=rutinas(app);expect(txt(app.$("#swapBody .finhead"))).toBe("Se agrega a Fuerza B, que ahora dura unos "+W.estMinutes("salud_fuerza_b")+" min. Tu plan da 2 de 4 series por semana.");
      cierra(app);expect(rutinas(app)).toEqual(antes);let vistos=0;
      for(const [D,l] of [[DCASA(),["pecho","espalda","biceps","triceps","delt_lateral","delt_posterior","isquios","gemelo","aductores","trapecio_cuello"]],[DGYM(),["pecho","cuadriceps","delt_posterior","aductores","trapecio_cuello"]]])for(const m of l){
        limpio(app,D);ve(app);await abreMus(app,m);const k=app.ev("addMus").k,casa=app.ev("ROUTINES")[k].group==="Casa",a=deApp(app),b=deBib(app),on=W.effList(k);vistos+=a.length+b.length;
        expect([m,a.length+b.length>0,app.$("#addNueva").hidden,app.texto("#addEq")]).toEqual([m,true,true,""]);
        a.forEach(id=>expect([m,id,M[id][m],EX[id].load!=null,on.indexOf(id),W.vetoGym(k,id),!casa||["mancuerna","banda","silla","wall","",undefined].indexOf(Z[id].eq)>=0]).toEqual([m,id,1,true,-1,false,true]));
        b.forEach(s=>{const x=B.find(y=>y.s===s);expect([m,s,x.p.map(app.ev("zonaDe")).filter(Boolean)[0],["estiramiento","movilidad","cardio","equilibrio","core"].indexOf(x.pat),!casa||(x.dif||1)<2&&["mancuerna","banda","silla","wall","",undefined].indexOf(x.eq)>=0]).toEqual([m,s,m,-1,true]);});cierra(app);}
      expect(vistos).toBeGreaterThan(60);limpio(app,DCASA());agregar(app,"salud_fuerza_b");expect([app.texto("#swapTitle"),app.$("#swapBody .finhead"),app.$("#addNueva").hidden]).toEqual(["Agregar ejercicio",null,false]);expect(filas(app).length).toBeGreaterThan(30);cierra(app);});

    test("elegir uno de la app lo pone en esa rutina sin salir de Progreso, la fila se pone al día y «Deshacer» lo deja como estaba",async app=>{
      /* en casa y ganando músculo: con uno más sigue sin llegar */
      semana(app,DCASA({rp_prefs:{goal:"masa",material:"casa",equipo:["mancuerna","banda","silla","wall"]}}),[1,2,3,4]);ve(app);const antes=rutinas(app),K="salud_fuerza_b",X="remo_inclinado",n=app.w.plannedSets("espalda");await abreMus(app,"espalda");
      await elige(app,app.$$('#addList .planopt').find(f=>f.getAttribute("onclick").indexOf(X)>0));
      expect(enProgreso(app)).toBe(true);expect(app.w.effList(K)).toContain(X);expect(txt(app.$("#toast .tmsg"))).toBe(app.ev("EX")[X].name+" agregado a Fuerza B");
      const da=app.w.plannedSets("espalda");expect(da).toBe(n+app.w.dose(K,X,true).sets);expect(txt(fila(app,"espalda").querySelector(".mplan"))).toBe("Con tu plan completo haces "+da);
      /* recien agregado, lo que toca es hacerlo: la fila ya no pide otro (HU-103) y el foco va a su bloque */
      expect(fila(app,"espalda").getAttribute("role")).toBe(null);expect(app.doc.activeElement).toBe(app.$("#musBloque"));expect(app.leer("rp_doses")).toBe(null);
      app.$("#toast .tact").click();expect(app.w.effList(K)).not.toContain(X);expect(rutinas(app)).toEqual(antes);
      expect(txt(fila(app,"espalda").querySelector(".mplan"))).toBe("Tu plan da "+n+" · Completar");
      /* por salud, con uno ya llega: lo dice, deja de ofrecerlo y el foco no se pierde */
      semana(app,DFLOJA(),[1,2,3,4]);ve(app);expect(app.w.plannedSets("espalda")).toBe(2);await abreMus(app,"espalda");await elige(app,app.$$('#addList .planopt').find(f=>f.getAttribute("onclick").indexOf(X)>0));
      const r=fila(app,"espalda");expect([txt(r.querySelector(".mplan")),r.getAttribute("role")]).toEqual(["Con tu plan completo llegas",null]);expect(app.$("#progress").contains(app.doc.activeElement)).toBe(true);});

    test("elegir uno de la biblioteca lo crea entero y suma a ese músculo; «Deshacer» no deja ni el ejercicio",async app=>{
      semana(app,DCASA(),[1,2,3,4]);ve(app);const n=app.w.plannedSets("espalda"),K="salud_fuerza_b";await abreMus(app,"espalda");
      await elige(app,app.$$("#addBib .planopt").find(f=>f.getAttribute("onclick").indexOf("banded-row")>0));
      const ids=Object.keys(app.leer("rp_custom"));expect(ids.length).toBe(1);expect([enProgreso(app),app.w.effList(K).indexOf(ids[0])>=0]).toEqual([true,true]);
      expect(app.w.plannedSets("espalda")).toBe(n+app.w.dose(K,ids[0],true).sets);
      app.$("#toast .tact").click();expect([app.leer("rp_custom"),app.leer("rp_rutinas"),app.w.plannedSets("espalda")]).toEqual([null,null,n]);});

    test("ganando músculo, lo primero es sumar una serie a lo que ya hace; en salud no se ofrece",async app=>{
      semana(app,DGYM(),[1,2,3,4]);ve(app);await abreMus(app,"cuadriceps");const q=app.w.queSumar("cuadriceps"),b=app.$("#addList .planopt"),s=app.w.dose(q.k,q.id,true).sets;
      expect([...b.querySelector(".fdat").children].map(txt)).toEqual(["Sumar 1 serie a "+app.ev("EX")[q.id].name,"Ya lo haces en Pierna"]);await elige(app,b);
      expect(app.leer("rp_doses")).toEqual({[q.k]:{[q.id]:{sets:s+1}}});expect(enProgreso(app)).toBe(true);app.$("#toast .tact").click();expect(app.leer("rp_doses")).toBe(null);
      semana(app,DCASA(),[1,2,3,4]);ve(app);for(const m of ["triceps","espalda"]){await abreMus(app,m);expect(app.texto("#addList")).not.toContain("Sumar 1 serie");cierra(app);}});

    test("con una molestia anotada en ese músculo, o en descarga, dice lo que da el plan y no ofrece sumar",app=>{
      const con=x=>{semana(app,DFLOJA(x),[1,2,3,4]);ve(app);const r=fila(app,"espalda");return [txt(r.querySelector(".mplan")),r.getAttribute("role"),app.$$("#musBloque [data-mas]").map(b=>b.dataset.mas)];};
      const sano=con({});expect(sano[1]).toBe("button");expect(sano[2]).toContain("biceps");
      const duele=con({rp_pain:{remo_db:[F.fecha(3)]}});expect(duele.slice(0,2)).toEqual(["Con molestia: no sumes aún",null]);
      /* ni los que ese ejercicio trabaja de paso; los demas, si */
      ["espalda","biceps","delt_posterior"].forEach(m=>expect(duele[2]).not.toContain(m));expect(duele[2]).toContain("pecho");
      /* pasadas cuatro semanas, otra vez */
      expect(con({rp_pain:{remo_db:[F.fecha(40)]}})[1]).toBe("button");
      expect(con({rp_deload:{from:F.fecha(1),to:F.fecha(-5)}})).toEqual(["Tu plan da 2",null,[]]);});

    test("lo que no haces y lo que carga una zona con molestia no salen entre las opciones",async app=>{
      const ver=async(x,m)=>{limpio(app,DCASA(x));ve(app);await abreMus(app,m);const l=deApp(app).concat(deBib(app));cierra(app);return l;};
      expect(await ver({},"espalda")).toContain("remo_inclinado");
      expect(await ver({rp_excluidos:{remo_inclinado:{date:F.fecha(3),motivo:"gusto"}}},"espalda")).not.toContain("remo_inclinado");
      /* el curl duele: un remo tira del bíceps; el jalon a la cara, no */
      const l=await ver({rp_pain:{curl_biceps_db:[F.fecha(3)]}},"espalda");expect(l).not.toContain("remo_inclinado");expect(l).not.toContain("banded-row");});

    test("en un teléfono bajo, donde el plegado abierto no cabe entero, su título queda separado del borde de arriba",app=>{
      const fr=app.frame,al=fr.style.height;semana(app,DCASA(),[1,2,3,4]);
      try{fr.style.height="560px";app.w.show("home");app.w.irA("progress","musTodos");const d=app.$("#musTodos");expect(d.getBoundingClientRect().height).toBeGreaterThan(560);
        const y=d.querySelector("summary").getBoundingClientRect().top;expect([y>4,y<60]).toEqual([true,true]);}
      finally{fr.style.height=al;app.reiniciarMemoria();}});

    test("si con lo que tiene no queda ninguno, lo dice en vez de una hoja vacía",async app=>{
      limpio(app,DCASA({rp_prefs:{goal:"salud",material:"casa",equipo:["silla"]}}));ve(app);await abreMus(app,"biceps");
      expect(deApp(app).concat(deBib(app))).toEqual([]);expect(app.texto("#addList")).toBe("Con lo que tienes no queda ninguno por agregar. Mira en «Ver todos».");
      botonDe(app,"#addFil","Ver todos").click();expect(deApp(app)).toContain("curl_biceps_db");cierra(app);});
  });

  /* ==== HU-100: en salud, las metas no suspenden el plan ==== */
  const GRANDES=["pecho","espalda","cuadriceps","gluteo"],SINMETA=["gemelo","aductores","trapecio_cuello"];

  escenario("Lecturas · en salud las metas no suspenden el plan (HU-100)",F.vacio,()=>{
    test("quien cumple su semana de Casa cumple todas las metas, cualquier día de la semana, y nada le dice que no llega",app=>{
      const W=app.w,G=app.ev("MUSCGOAL_SALUD");
      [PCASA,["next:casa",null,"next:casa",null,"next:casa",null,null]].forEach(p=>{limpio(app,DCASA({rp_plan:p}));
        expect(Object.keys(G).filter(m=>W.plannedSets(m)<G[m])).toEqual([]);});
      /* desde unas 4 en los grandes, y ninguna en el gemelo, los aductores ni el trapecio */
      GRANDES.forEach(m=>expect([m,G[m]]).toEqual([m,4]));SINMETA.forEach(m=>expect([m,!!G[m]]).toEqual([m,false]));
      /* con la semana de hoy sin empezar o a medias: las cuatro de antes, enteras, valen */
      [[1,2,3,4],[0,1,2,3,4]].forEach(ns=>{semana(app,DCASA(),ns);ve(app);
        expect(txt(app.$("#musBloque .cifra"))).toBe("10 de 10 en su objetivo");expect(cortas(app)).toHaveLength(0);
        expect(app.$$("#musTodos .mfill").every(x=>x.classList.contains("ok"))).toBe(true);
        expect(txt(app.$("#progBody"))).not.toMatch(/punto débil|no llega|Bajo objetivo/i);});
      /* lo que se deja de hacer si se nota: faltan dos de las cuatro */
      semana(app,DCASA(),[1,2]);ve(app);expect(cortas(app)).toHaveLength(3);expect(txt(fila(app,"pecho").querySelector(".mplan"))).toBe("Con tu plan completo llegas");
      expect(txt(app.$("#musBloque"))).not.toContain("punto débil");});

    test("la revisión de la semana mide igual que Progreso: donde da la meta por cumplida, no deja sumar",app=>{
      const W=app.w,vale=()=>{const D=W.iaRevDatos();return {D:D,l:D.filas.filter(y=>W.iaRevVale({k:y.k,id:y.id,de:y.sets,a:y.sets+1},D)).map(y=>y.id)};};
      /* la semana de hoy sin empezar o a medias, tras cuatro enteras */
      [[1,2,3,4],[0,1,2,3,4]].forEach(ns=>{semana(app,DCASA(),ns);const r=vale();expect(r.D.filas.length).toBeGreaterThan(5);
        GRANDES.forEach(m=>expect([m,r.D.media(m)>=4]).toEqual([m,true]));expect(r.l).toEqual([]);});
      /* y donde de verdad falta, si */
      semana(app,DFLOJA(),[1,2,3,4]);expect(vale().l.length).toBeGreaterThan(0);});

    test("si el plan da menos, lo dice la fila una vez y ofrece completarlo; ni párrafo debajo ni «no llega»",app=>{
      semana(app,DFLOJA(),[1,2,3,4]);ve(app);const r=fila(app,"espalda");
      expect([txt(r.querySelector(".mv")),txt(r.querySelector(".mplan")),r.getAttribute("role")]).toEqual(["2 de 4","Tu plan da 2 · Completar","button"]);
      expect(txt(app.$("#progBody"))).not.toMatch(/punto débil|no llega/i);
      /* sin plan, tampoco */
      const L=app.leer("rp_logs");limpio(app,DFLOJA({rp_logs:L,rp_plan:plan()}));ve(app);
      expect(cortas(app).length).toBeGreaterThan(0);expect(txt(app.$("#progBody"))).not.toMatch(/punto débil|no llega/i);
      /* una molestia sigue mandando */
      semana(app,DFLOJA({rp_pain:{remo_db:[F.fecha(3)]}}),[1,2,3,4]);ve(app);expect(txt(fila(app,"espalda").querySelector(".mplan"))).toBe("Con molestia: no sumes aún");
      expect(fila(app,"espalda").getAttribute("role")).toBe(null);});

    test("con un opcional que agregar, «Qué hacer ahora» lo ofrece sin decir que no llega, y no se repite debajo",app=>{
      const K="salud_fuerza_b",X="extension_triceps_db";limpio(app,{rp_prefs:{goal:"salud"},rp_plan:plan(K),rp_logs:serie(8,X,K)});ve(app);
      expect(txt(boton(app))).toBe("Agregar "+app.ev("EX")[X].name+" a Fuerza B");expect(txt(app.$("#pgAhora"))).not.toContain("no llega");expect(txt(app.$("#musBloque"))).not.toContain("punto débil");
      /* al agregarlo, el foco no se pierde */
      oye(app);boton(app).click();expect(app.doc.activeElement===app.doc.body).toBe(false);oye(app);});

    test("quien quiere más lo encuentra en el plegado: los que no tienen meta, como opcionales y sin cifra, y cualquiera, al abrirlo",async app=>{
      semana(app,DCASA(),[1,2,3,4]);ve(app);const chips=()=>app.$$("#musTodos .filtros [data-mas]").map(b=>[b.dataset.mas,txt(b)]),det=()=>app.$("#musTodos .musdet [data-mas]");
      expect(chips()).toEqual([["gemelo","Gemelo"],["aductores","Aductores"],["trapecio_cuello","Trapecio/cuello"]]);
      const pie=txt(app.$("#musTodos"));expect(pie).toContain("Si quieres más, toca uno para agregarlo a tu plan:");expect(pie).not.toMatch(/tampoco llega|0 de/);
      expect(pie).toContain("No hace falta llegar a todas, y pasarte también suma.");
      app.$("#musTodos").open=true;app.w.abreMusculo("espalda");oye(app);expect(txt(app.$("#musTodos .musdet .cs"))).toMatch(/^Media [\d,]+ · objetivo 4$/);expect([txt(det()),det().getAttribute("aria-label"),det().dataset.mas]).toEqual(["Agregar otro ejercicio","Agregar otro ejercicio: Espalda","espalda"]);expect(det().getBoundingClientRect().height).toBeGreaterThan(43.9);
      det().click();await app.hasta(()=>app.$("#swapov").classList.contains("show"),3000,"la hoja");expect(txt(app.$("#swapBody .finhead"))).toMatch(/Tu plan da 4 de 4 series por semana\.$/);
      const X="remo_inclinado",K="salud_fuerza_b";await elige(app,app.$$('#addList .planopt').find(f=>f.getAttribute("onclick").indexOf(X)>0));expect(app.w.effList(K)).toContain(X);expect(app.doc.activeElement).toBe(det());
      app.$("#toast .tact").click();expect(app.w.effList(K)).not.toContain(X);
      await abreMus(app,"gemelo");expect(txt(app.$("#swapBody .finhead"))).toMatch(/Tu plan da 0 series por semana\.$/);cierra(app);
      /* donde duele no se ofrece nada, ni en la semana de descarga */
      semana(app,DCASA({rp_pain:{remo_db:[F.fecha(3)],elevacion_pantorrilla:[F.fecha(3)]}}),[1,2,3,4]);ve(app);expect(det()).toBe(null);expect(chips().map(x=>x[0])).toEqual(["aductores","trapecio_cuello"]);
      semana(app,DCASA({rp_deload:{from:F.fecha(1),to:F.fecha(-5)}}),[1,2,3,4]);ve(app);expect(app.$("#musTodos [data-mas]")).toBe(null);app.w.abreMusculo("espalda");oye(app);});

    test("lo que hace de un músculo sin meta se ve, con sus 12 semanas y sin marca ni objetivo",app=>{
      const P="elevacion_pantorrilla",L={[P]:[4,3,2,1].map(n=>({date:app.w.masDias(app.w.weekStart(n),1),k:"salud_fuerza_a",t:F.inicio(9),sets:Array(3).fill({w:2,reps:12})}))};
      limpio(app,DCASA({rp_logs:L}));ve(app);const r=app.$('#musTodos .mrow[data-mus="gemelo"]');
      expect([!!r.querySelector(".mgoal"),r.querySelector(".mfill").classList.contains("ok"),/objetivo/.test(r.getAttribute("aria-label"))]).toEqual([false,true,false]);
      /* solo eso: ninguna cuenta de objetivos que no hay */
      expect(app.$("#musBloque .cifra")).toBe(null);
      expect(cortas(app)).toHaveLength(0);app.w.abreMusculo("gemelo");oye(app);const d=app.$("#musTodos .musdet");expect(txt(d)).toMatch(/Media 1 serie por semana/);expect(d.innerHTML).not.toMatch(/objetivo|Infinity|NaN|undefined/);app.w.abreMusculo("gemelo");oye(app);});

    test("ganando músculo todo sigue como estaba: las metas, la media con la semana a medias y lo que ofrece",app=>{
      expect(app.ev("MUSCGOAL")).toEqual({pecho:14,espalda:16,cuadriceps:12,delt_lateral:12,delt_posterior:10,delt_anterior:4,biceps:12,triceps:12,gluteo:8,isquios:8,gemelo:6,aductores:3,trapecio_cuello:6});
      semana(app,DGYM(),[1,2,3,4]);const W=app.w,L=W.loadLogs();expect(W.musculosHoy(L).find(x=>x.key==="pecho").avg).toBe([0,1,2,3].reduce((s,n)=>s+(W.seriesSemana(n,L).pecho||0),0)/4);
      ve(app);expect(txt(app.$("#musTodos"))).toContain("Tu plan tampoco llega en estos. Toca uno para completarlo:");});
  });

  /* ==== HU-37: tu material ==== */
  const CASA=["mancuerna","banda","silla","wall"];
  /* las filas de la hoja, por el ejercicio que agregan, en su orden */
  const filas=app=>app.$$("#addList .planopt").map(f=>(/addExTo\('[^']*','([^']*)'\)/.exec(f.getAttribute("onclick"))||[])[1]);
  const eqDe=(app,id)=>(app.ev("ZONAS")[id]||{}).eq||"";
  const conEquipo=(j,l)=>()=>{const D=j();D.rp_prefs=Object.assign({},D.rp_prefs);if(l)D.rp_prefs.equipo=l;return D;};
  const agregar=(app,k)=>{app.w.openRoutine(k);oye(app);app.w.openAddEx(k);oye(app);};
  const botonDe=(app,sel,t)=>app.$$(sel+" button").find(b=>txt(b)===t);
  const busca=(app,k,t)=>{app.$("#addq").value=t;app.$("#addq").dispatchEvent(new app.w.Event("input",{bubbles:true}));};
  const cierra=app=>{app.$("#swapov").classList.remove("show");app.reiniciarMemoria();oye(app);};
  const PROPIOS={u_remo:{name:"Remo de prueba",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"espalda",eq:"maquina",steps:[]},
    u_banda:{name:"Banda de prueba",type:"reps",sets:3,reps:10,rest:60,load:false,zona:"espalda",eq:"banda",steps:[]},
    u_raro:{name:"Aparato raro",type:"reps",sets:3,reps:10,rest:60,load:false,zona:"espalda",eq:"otro",steps:[]}};

  escenario("Lecturas · tu material (HU-37)",F.dueno,()=>{
    test("con el material de casa, agregar solo ofrece lo que se puede hacer; también con los ejercicios propios",app=>{
      const K="salud_fuerza_a";limpio(app,()=>Object.assign(conEquipo(F.vacio,CASA)(),{rp_custom:PROPIOS}));agregar(app,K);
      const l=filas(app),EX=app.ev("EX");expect(l.length).toBeGreaterThan(30);
      expect(l.filter(id=>["maquina","polea","barra","pullbar","banco"].indexOf(eqDe(app,id))>=0)).toEqual([]);
      /* todo lo que no lleva aparato y no esta ya en la rutina, y lo de casa */
      const on=app.w.effList(K),toca=q=>Object.keys(EX).filter(id=>eqDe(app,id)===q&&on.indexOf(id)<0).sort();
      ["","mancuerna","banda","silla","wall"].forEach(q=>expect(l.filter(id=>eqDe(app,id)===q).sort()).toEqual(toca(q)));
      expect(toca("").length).toBeGreaterThan(15);
      expect(l).toContain("u_banda");expect(l).not.toContain("u_remo");
      /* un aparato que no se conoce no se da por que falta */
      expect(l).toContain("u_raro");cierra(app);});

    test("«Ver todos» enseña el catálogo entero sin tocar lo guardado, y la hoja vuelve a abrir con lo tuyo",app=>{
      const K="salud_fuerza_a",D=conEquipo(F.vacio,CASA);
      limpio(app,F.vacio);agregar(app,K);const todo=filas(app);expect(botonDe(app,"#addFil","Ver todos")).toBe(undefined);cierra(app);
      limpio(app,D);const antes=app.foto();agregar(app,K);const pocos=filas(app);expect(pocos.length<todo.length).toBe(true);
      botonDe(app,"#addFil","Ver todos").click();expect(filas(app)).toEqual(todo);
      const p=botonDe(app,"#addFil","Ver todos");expect(p.getAttribute("aria-pressed")).toBe("true");expect(app.doc.activeElement===p).toBe(true);
      expect(app.leer("rp_prefs").equipo).toEqual(CASA);expect(app.foto()).toEqual(antes);
      botonDe(app,"#addFil","Solo mi material").click();expect(filas(app)).toEqual(pocos);
      botonDe(app,"#addFil","Ver todos").click();cierra(app);agregar(app,K);expect(filas(app)).toEqual(pocos);cierra(app);});

    test("buscar uno que pide otro material dice dónde está, en vez de «Nada con»",async app=>{
      const K="salud_fuerza_a";limpio(app,conEquipo(F.vacio,CASA));await app.w.bibCarga();agregar(app,K);
      busca(app,K,"hack");expect(filas(app)).toEqual([]);expect(txt(app.$("#addList"))).toBe("Hay 2 más que piden otro material: búscalos en «Ver todos».");
      /* el de la app y, detras, el de la biblioteca, que no tiene id */
      botonDe(app,"#addFil","Ver todos").click();expect(filas(app)).toEqual(["hack_squat",null]);
      botonDe(app,"#addFil","Solo mi material").click();busca(app,K,"zzzz");expect(txt(app.$("#addList"))).toContain("Nada con «zzzz»");cierra(app);});

    test("las rutinas no cambian: la misma lista con y sin material, sea cual sea",app=>{
      const R=Object.keys(app.ev("ROUTINES")),de=(j,l)=>{limpio(app,conEquipo(j,l));return R.map(k=>[k,app.w.effList(k)]);};
      [F.dueno,F.madre].forEach(j=>{const antes=de(j);[CASA,[],["polea"]].forEach(l=>expect(de(j,l)).toEqual(antes));});
      /* ni con un excluido, que entra con su alternativa declarada */
      const ex=()=>Object.assign(F.dueno(),{rp_excluidos:{jalon_pecho:{date:F.fecha(3),motivo:"gusto"}}});
      const sin=de(ex);expect(de(ex,CASA)).toEqual(sin);});

    test("al cambiar un ejercicio, lo que la rutina declara sale siempre y lo demás, solo si lo puedes hacer",app=>{
      const R=app.ev("ROUTINES"),k0=F.vacio;let quitados=0;
      FUERZA.forEach(k=>{limpio(app,k0);const antes={};R[k].list.forEach(o=>antes[o]=app.w.candidatosCambio(k,o));
        limpio(app,conEquipo(k0,CASA));R[k].list.forEach(o=>{const l=app.w.candidatosCambio(k,o),dec=(R[k].swaps||{})[o]||[];
          expect(l.filter(id=>dec.indexOf(id)>=0)).toEqual(antes[o].filter(id=>dec.indexOf(id)>=0));
          expect(l.filter(id=>dec.indexOf(id)<0&&eqDe(app,id)&&CASA.indexOf(eqDe(app,id))<0)).toEqual([]);
          quitados+=antes[o].filter(id=>l.indexOf(id)<0).length;});});
      expect(quitados).toBeGreaterThan(5);});

    test("en salud, el punto débil no ofrece un opcional que pide un aparato que no tienes",app=>{
      const D=()=>({rp_prefs:{goal:"salud"},rp_plan:plan("salud_fuerza_a")});limpio(app,D);
      expect(app.w.queSumar("gemelo")).toEqual({k:"salud_fuerza_a",id:"elevacion_pantorrilla",extra:true,o:-1});
      limpio(app,conEquipo(D,CASA));expect(app.w.queSumar("gemelo")).toBe(null);});

    test("Ajustes: dos atajos y una casilla por aparato, que se guardan al tocarlos",app=>{
      const E=app.ev("EQ"),casillas=()=>app.$$("#setEquipo [role=checkbox]"),puestas=()=>casillas().filter(b=>b.getAttribute("aria-checked")==="true").map(b=>b.dataset.q);
      limpio(app,F.dueno);app.ajuste("material");const campo=()=>app.$("#setBody");
      expect(casillas().map(txt)).toEqual(Object.keys(E).map(q=>E[q][1]));expect(campo().contains(app.$("#setEquipo"))).toBe(true);
      /* sin nada guardado, todo; y mirarlo no escribe */
      expect(puestas()).toEqual(Object.keys(E));expect("equipo" in app.leer("rp_prefs")).toBe(false);
      const pulsa=t=>{Array.from(campo().querySelectorAll("button")).find(b=>txt(b.querySelector(".bvn")||b)===t).click();};
      pulsa("En casa");expect(app.leer("rp_prefs").equipo).toEqual(CASA);expect(app.leer("rp_prefs").material).toBe("casa");expect(puestas()).toEqual(CASA);
      pulsa("Banco");expect(app.leer("rp_prefs").equipo).toEqual(["mancuerna","banda","banco","silla","wall"]);expect(puestas()).toContain("banco");
      pulsa("Banda elástica");expect(puestas()).not.toContain("banda");expect(app.leer("rp_prefs").equipo).toEqual(["mancuerna","banco","silla","wall"]);
      app.w.renderSettings();expect(puestas()).toEqual(["mancuerna","banco","silla","wall"]);
      /* el gimnasio lo tiene todo: sin filtro, y sin el campo */
      pulsa("Gimnasio");expect(puestas()).toEqual(Object.keys(E));expect(app.leer("rp_prefs").material).toBe("gimnasio");expect("equipo" in app.leer("rp_prefs")).toBe(false);
      Object.keys(E).forEach(q=>pulsa(E[q][1]));expect(app.leer("rp_prefs").equipo).toEqual([]);
      Object.keys(E).forEach(q=>pulsa(E[q][1]));expect("equipo" in app.leer("rp_prefs")).toBe(false);
      /* lo demas de rp_prefs sigue */
      expect(app.leer("rp_prefs")).toEqual(Object.assign(F.dueno().rp_prefs,{material:"gimnasio"}));});

    test("si no cupo, lo dice y las casillas siguen como estaban",app=>{
      limpio(app,conEquipo(F.dueno,CASA));app.ajuste("material");const S=app.w.Storage.prototype,orig=S.setItem,antes=app.$("#setEquipo").innerHTML;
      S.setItem=function(k,v){if(k==="rp_prefs")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{app.$('#setEquipo [data-q="barra"]').click();}finally{S.setItem=orig;}
      expect(txt(app.$("#toast"))).toContain("No cupo en el teléfono");expect(app.$("#setEquipo").innerHTML).toBe(antes);expect(app.leer("rp_prefs").equipo).toEqual(CASA);});

    test("exportar → importar conserva tu material",async app=>{
      limpio(app,conEquipo(F.dueno,CASA));expect(await idaYVuelta(app)).toEqual([]);
      expect(app.leer("rp_prefs").equipo).toEqual(CASA);expect(app.w.aptoEquipo("hack_squat")).toBe(false);expect(app.w.aptoEquipo("flexiones")).toBe(true);});

    test("sin el campo (v35), o con uno que no se entiende, se ofrece todo y no hay nada que elegir",app=>{
      [F.dueno,F.madre].forEach(j=>{const k=j===F.madre?"salud_fuerza_a":"gym_empuje",semilla=()=>{const D=j();delete D.rp_session;return D;};
        limpio(app,semilla);agregar(app,k);const EX=app.ev("EX"),on=app.w.effList(k),l=filas(app);
        expect(l.slice().sort()).toEqual(Object.keys(EX).filter(id=>on.indexOf(id)<0&&!EX[id].del).sort());expect(txt(app.$("#addFil"))).toBe("");cierra(app);
        ["casa",{a:1},7,null,Object.keys(app.ev("EQ"))].forEach(v=>{limpio(app,()=>{const D=semilla();D.rp_prefs.equipo=v;return D;});agregar(app,k);
          expect(filas(app)).toEqual(l);expect(txt(app.$("#addFil"))).toBe("");app.w.renderSettings();cierra(app);});});
      limpio(app,conEquipo(F.dueno,["zzz","mancuerna",3]));expect(app.w.equipo()).toEqual(["mancuerna"]);});
  });

  /* ==== HU-38: ver la ficha antes de agregar, y filtrar por aparato ==== */
  const visible=(app,id)=>app.$("#"+id).classList.contains("show");
  const chips=app=>app.$$("#addEq button").map(txt);
  const chip=(app,t)=>botonDe(app,"#addEq",t);
  const ver=(app,id)=>{oye(app);app.$$("#addList .chip").find(b=>b.dataset.ex===id).click();expect(visible(app,"planov")).toBe(true);oye(app);};
  /* el atras de verdad: el popstate llega despues */
  const seCierra=(app,id)=>app.hasta(()=>!visible(app,id),3000,"cerrar "+id);

  escenario("Lecturas · ver la ficha antes de agregar y filtrar por aparato (HU-38)",F.vacio,()=>{
    test("cada aparato enseña solo lo suyo, «Sin material» lo que no lleva ninguno, y se suman a la búsqueda",app=>{
      const K="gym_empuje",E=app.ev("EQ");limpio(app,()=>({rp_prefs:{goal:"masa"},rp_custom:PROPIOS}));agregar(app,K);
      const todo=filas(app),antes=app.foto();expect(chips(app)).toEqual(Object.keys(E).map(q=>E[q][1]).concat("Sin material"));
      Object.keys(E).concat("").forEach(q=>{const t=q?E[q][1]:"Sin material";chip(app,t).click();
        expect(filas(app)).toEqual(todo.filter(id=>eqDe(app,id)===q));expect(filas(app).length).toBeGreaterThan(0);
        expect(app.$$("#addEq [aria-pressed=true]").map(txt)).toEqual([t]);expect(app.doc.activeElement===chip(app,t)).toBe(true);});
      expect(filas(app)).not.toContain("u_banda");
      /* con la busqueda, los dos a la vez y en cualquier orden */
      chip(app,"Banda elástica").click();expect(filas(app)).toContain("u_banda");busca(app,K,"remo");const dos=filas(app);expect(dos.length).toBeGreaterThan(0);
      expect(dos.filter(id=>eqDe(app,id)!=="banda")).toEqual([]);chip(app,"Banda elástica").click();const remo=filas(app);
      expect(remo.length).toBeGreaterThan(dos.length);expect(remo.filter(id=>eqDe(app,id)==="banda")).toEqual(dos);
      /* el mismo otra vez lo habia quitado */
      expect(app.$$("#addEq [aria-pressed=true]")).toHaveLength(0);busca(app,K,"");expect(filas(app)).toEqual(todo);
      /* nada de esto se guarda, y la hoja vuelve a abrir sin filtro */
      chip(app,"Polea").click();expect(app.foto()).toEqual(antes);cierra(app);agregar(app,K);expect(filas(app)).toEqual(todo);cierra(app);});

    test("si el aparato elegido deja fuera lo que buscas, lo dice en vez de invitar a crearlo",async app=>{
      const K="gym_empuje";limpio(app,F.vacio);await app.w.bibCarga();agregar(app,K);
      chip(app,"Pared").click();busca(app,K,"hack");expect(filas(app)).toEqual([]);
      expect(txt(app.$("#addList"))).toBe("Hay 2 más con otro aparato: quita el filtro «Pared» para verlos.");
      busca(app,K,"zzzz");expect(txt(app.$("#addList"))).toBe("Nada con «zzzz». Créalo con el botón de arriba.");busca(app,K,"");
      /* sin nada que agregar con ese aparato no queda un hueco */
      const n=filas(app);cierra(app);limpio(app,()=>({rp_prefs:{goal:"masa"},rp_extras:{[K]:n}}));agregar(app,K);chip(app,"Pared").click();
      /* con la biblioteca (HU-88) aun quedan otros de pared; sin ella, se dice */
      const B=app.w.BIB;app.w.BIB=undefined;
      try{app.w.addExList(K);expect(txt(app.$("#addList"))).toBe("Con «Pared» no queda ninguno por agregar. Prueba con otro aparato.");}finally{app.w.BIB=B;}cierra(app);});

    test("con tu material solo salen tus aparatos; con «Ver todos», todos, y sin material puesto no hay nada que elegir",app=>{
      const K="salud_fuerza_a",E=app.ev("EQ"),todos=Object.keys(E).map(q=>E[q][1]).concat("Sin material");
      limpio(app,F.vacio);agregar(app,K);expect(txt(app.$("#addFil"))).toBe("");expect(chips(app)).toEqual(todos);cierra(app);
      limpio(app,conEquipo(F.vacio,CASA));agregar(app,K);expect(txt(app.$("#addFil"))).toContain("Solo mi material");
      const mios=["Mancuerna","Banda elástica","Silla","Pared","Sin material"];expect(chips(app)).toEqual(mios);
      botonDe(app,"#addFil","Ver todos").click();expect(chips(app)).toEqual(todos);chip(app,"Banda elástica").click();const l=filas(app);
      /* el elegido se queda si es de los tuyos, y se va si no */
      botonDe(app,"#addFil","Solo mi material").click();expect(filas(app)).toEqual(l);expect(app.$$("#addEq .on").map(txt)).toEqual(["Banda elástica"]);
      botonDe(app,"#addFil","Ver todos").click();chip(app,"Polea").click();expect(filas(app).every(id=>eqDe(app,id)==="polea")).toBe(true);
      botonDe(app,"#addFil","Solo mi material").click();expect(app.$$("#addEq .on")).toHaveLength(0);expect(filas(app).length).toBeGreaterThan(30);cierra(app);});

    test("«Ver» abre la ficha sin agregar nada, y al cerrarla sigue la lista como estaba",async app=>{
      const K="gym_empuje",EX=app.ev("EX");limpio(app,F.vacio);agregar(app,K);busca(app,K,"cuadriceps");chip(app,"Máquina").click();
      /* los dibujos de las filas siguen llegando mientras tanto (HU-88): se compara lo que se lee */
      const lista=txt(app.$("#swapBody")),antes=app.foto(),id="hack_squat";ver(app,id);const b=app.$("#planBody");
      expect(app.foto()).toEqual(antes);expect(app.texto("#planTitle")).toBe(EX[id].name);
      /* el mapa chico va junto a la figura, que llega un poco despues (HU-85) */
      await app.w.figuraLista(app.w.figuraDe(id));expect(!!b.querySelector(".gdiag .gmap svg")).toBe(true);expect(txt(b.querySelector(".coachtip"))).toBe(EX[id].coach);
      expect(Array.from(b.querySelectorAll(".glist li")).map(txt)).toEqual(EX[id].steps);
      expect(b.querySelector(".ytlink").getAttribute("href")).toBe(app.w.watch(app.w.vidInfo(id)));
      expect(txt(b)).toContain("Está en: Pierna");expect(txt(b)).not.toMatch(/undefined|NaN|null/);
      /* sin haberlo hecho nunca, ni cifras ni curva vacias */
      expect(b.querySelectorAll(".fcifras,.exprog,.exempty")).toHaveLength(0);
      /* se ve por encima de la lista, y la lista no recibe nada mientras */
      expect(app.$("#swapov").inert).toBe(true);
      /* elementFromPoint se salta lo inerte: para saber cual se pinta encima hay que quitarlo un momento */
      app.quieto();app.$("#swapov").inert=false;const c=app.$("#planTitle").getBoundingClientRect(),arriba=app.doc.elementFromPoint(c.left+4,c.top+4);app.$("#swapov").inert=true;
      expect(arriba===app.$("#planTitle")).toBe(true);expect(app.doc.activeElement===app.$("#planTitle")).toBe(true);
      app.$("#planov .ovpie button").click();await seCierra(app,"planov");
      expect(visible(app,"swapov")).toBe(true);expect(app.$("#swapov").inert).toBe(false);expect(txt(app.$("#swapBody"))).toBe(lista);
      expect(app.$("#addq").value).toBe("cuadriceps");expect(app.doc.activeElement.dataset.ex).toBe(id);expect(app.foto()).toEqual(antes);
      /* y con otro atras, la rutina */
      app.w.closeSwap();await seCierra(app,"swapov");expect(app.$("#routine").classList.contains("active")).toBe(true);expect(app.foto()).toEqual(antes);});

    test("la ficha abierta desde Progreso no despierta la hoja de agregar, que sigue cerrada (HU-75)",async app=>{
      const K="gym_empuje",swap=app.$("#swapov"),cerrada=()=>[swap.inert,swap.classList.contains("show"),swap.classList.contains("sale")];
      limpio(app,F.dueno);agregar(app,K);expect(swap.inert).toBe(false);app.w.closeSwap();await seCierra(app,"swapov");
      app.quieto();await null;await app.espera(0);expect(cerrada()).toEqual([true,false,false]);
      app.progreso("ejercicios");app.w.openFicha(app.$("#ejHechos .prrow"));expect(visible(app,"planov")).toBe(true);expect(cerrada()).toEqual([true,false,false]);
      app.w.closePlan();await seCierra(app,"planov");expect(cerrada()).toEqual([true,false,false]);
      agregar(app,K);expect(cerrada()).toEqual([false,true,false]);app.w.closeSwap();await seCierra(app,"swapov");});

    test("«Agregar a esta rutina» desde la ficha deja lo mismo que tocar la fila, una vez aunque se toque dos",async app=>{
      const K="gym_empuje",id="hack_squat",fila=()=>app.$$("#addList .planopt").find(f=>f.getAttribute("onclick").indexOf("'"+id+"'")>=0);
      /* los recortes de los mapas llevan un numero que sube con cada uno; y lo que se esta deslizando a su sitio, un desplazamiento.
         Los dibujos llegan cuando llegan (HU-85): se compara lo demas */
      const rutina=()=>app.$("#routine").innerHTML.replace(/<div class="diag[^>]*>[\s\S]*?<\/div>/g,"").replace(/class="[^"]*"/g,c=>c.replace(/ +/g," ").replace(' "','"')).replace(/\bmz\d+/g,"mz").replace(/ style="(transform:[^"]*)?"/g,"").replace(/ sobre\b/g,"");
      const semilla=()=>({rp_prefs:{goal:"masa"},rp_extras:{[K]:["press_frances"],gym_tiron:["encogimientos"]}});
      limpio(app,semilla);agregar(app,K);fila().click();await seCierra(app,"swapov");await app.espera(30);
      const como=app.foto(),aviso=txt(app.$("#toast")),pinta=rutina();expect(deMas(app,K).sort()).toEqual([id,"press_frances"]);expect(app.leer("rp_extras")).toEqual({gym_tiron:["encogimientos"]});
      limpio(app,semilla);agregar(app,K);ver(app,id);const b=botonDe(app,"#planBody","Agregar a esta rutina");b.click();oye(app);b.click();
      await seCierra(app,"planov");await seCierra(app,"swapov");await app.espera(30);
      expect(app.foto()).toEqual(como);expect(txt(app.$("#toast"))).toBe(aviso);expect(rutina()).toBe(pinta);
      expect(app.$("#routine").classList.contains("active")).toBe(true);
      /* la app, viva; la lista, cerrada y sin foco (HU-75) */
      expect([app.$(".app").inert,app.$("#nav").inert,app.$("#swapov").inert]).toEqual([false,false,true]);
      /* lo que se toca justo despues, en la rutina que sale debajo, no cuenta */
      limpio(app,semilla);agregar(app,K);ver(app,id);botonDe(app,"#planBody","Agregar a esta rutina").click();await seCierra(app,"swapov");
      app.$("#routine .addexbtn").click();expect(visible(app,"swapov")).toBe(false);});

    test("si no cupo, lo dice: ni la fila ni la ficha avisan de algo que no se agregó",async app=>{
      const K="gym_empuje",id="hack_squat",S=app.w.Storage.prototype,orig=S.setItem;
      for(const desde of ["fila","ficha"]){limpio(app,F.vacio);agregar(app,K);if(desde==="ficha")ver(app,id);
        S.setItem=function(k,v){if(k==="rp_rutinas")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
        try{if(desde==="ficha")botonDe(app,"#planBody","Agregar a esta rutina").click();else app.$$("#addList .planopt")[0].click();await seCierra(app,"swapov");}finally{S.setItem=orig;}
        expect({desde,t:txt(app.$("#toast"))}).toEqual({desde,t:"No cupo en el teléfono: no se cambió nada. Libera espacio y vuelve a intentarlo."});expect([app.leer("rp_extras"),app.leer("rp_rutinas"),deMas(app,K)]).toEqual([null,null,[]]);}});

    test("«No volver a proponer» desde la ficha: se puede volver a la lista, y al confirmar deja de salir",async app=>{
      const K="gym_empuje",id="hack_squat";limpio(app,F.vacio);agregar(app,K);chip(app,"Máquina").click();const l=filas(app),antes=app.foto();
      const quita=async()=>{ver(app,id);botonDe(app,"#planBody","No volver a proponer").click();await seCierra(app,"planov");oye(app);};
      await quita();expect(visible(app,"swapov")).toBe(true);expect(app.texto("#swapTitle")).toBe("No volver a proponer");expect(app.texto("#swapBody .finhead")).toBe(app.ev("EX")[id].name);
      expect(app.foto()).toEqual(antes);const v=botonDe(app,"#swapBody","Volver");v.click();
      expect(app.texto("#swapTitle")).toBe("Agregar ejercicio");expect(filas(app)).toEqual(l);
      /* el segundo toque de uno doble cae en una fila de la lista: no agrega */
      app.$$("#addList .planopt")[0].click();expect(app.foto()).toEqual(antes);app.ev("pintadoT=-Infinity");
      await quita();botonDe(app,"#swapBody","No volver a proponer").click();await seCierra(app,"swapov");await app.espera(30);
      expect(Object.keys(app.leer("rp_excluidos"))).toEqual([id]);expect([app.leer("rp_extras"),app.leer("rp_rutinas")]).toEqual([null,null]);
      agregar(app,K);expect(filas(app)).not.toContain(id);cierra(app);});

    test("el video se abre dentro de la ficha y se va al cerrarla, sin entradas de más en el atrás",async app=>{
      const K="gym_empuje",orig=app.w.embed;limpio(app,F.vacio);agregar(app,K);ver(app,"hack_squat");let pedido=null;
      app.w.embed=v=>{pedido=v;return "about:blank";};
      try{const n=app.w.history.length,b=botonDe(app,"#planBody","Ver video"),marco=()=>app.$("#fvid iframe");
        expect(marco()).toBe(null);b.click();expect(pedido).toEqual(app.w.vidInfo("hack_squat"));expect(!!marco()).toBe(true);expect(app.$("#fvid").classList.contains("show")).toBe(true);
        b.click();expect(marco()).toBe(null);b.click();await app.espera(30);expect(app.w.history.length).toBe(n);
        app.$("#planov .ovhead .x").click();await seCierra(app,"planov");expect(marco()).toBe(null);expect(visible(app,"swapov")).toBe(true);
      }finally{app.w.embed=orig;cierra(app);}});

    test("uno que ya has hecho enseña también lo que llevas, después del botón; todo el catálogo tiene su ficha",app=>{
      limpio(app,()=>{const D=F.dueno();D.rp_custom=PROPIOS;return D;});const EX=app.ev("EX"),L=app.leer("rp_logs");
      agregar(app,"postura_movilidad");let con=0,sin=0;
      filas(app).forEach(id=>{const c=app.doc.createElement("div");c.innerHTML=app.w.fichaAgregar("postura_movilidad",id,L);const t=txt(c),hecho=(L[id]||[]).length>0;
        expect(!!c.querySelector(".gdiag")?"":id).toBe("");expect(/undefined|NaN|null/.test(t)?id+": "+t:"").toBe("");
        expect(!!c.querySelector(".coachtip")).toBe(!!EX[id].coach);expect(!!c.querySelector(".caveatbox")).toBe(!!EX[id].caveat);
        expect({id,v:!!c.querySelector(".vbtn")}).toEqual({id,v:!!app.w.vidInfo(id)});
        expect({id,h:t.indexOf("Lo que llevas hecho")>t.indexOf("Agregar a esta rutina")}).toEqual({id,h:hecho});
        expect(c.querySelectorAll(".hint").length<=2).toBe(true);expect((t.match(/Está en:/g)||[]).length<=1).toBe(true);hecho?con++:sin++;});
      expect(con).toBeGreaterThan(5);expect(sin).toBeGreaterThan(20);cierra(app);});

    test("con los datos de v35 la hoja abre, busca, enseña y agrega, sin claves nuevas y con ida y vuelta",async app=>{
      for(const [j,k] of [[F.dueno,"gym_empuje"],[F.madre,"salud_fuerza_a"]]){
        limpio(app,()=>{const D=j();delete D.rp_session;return D;});agregar(app,k);const claves=Object.keys(app.foto()),l=app.w.effList(k);
        busca(app,k,"gluteo");chip(app,"Sin material").click();const id=filas(app)[0];expect(eqDe(app,id)).toBe("");ver(app,id);
        botonDe(app,"#planBody","Agregar a esta rutina").click();await seCierra(app,"planov");await seCierra(app,"swapov");await app.espera(30);
        /* entra en su sitio, y los demas siguen en su orden */
        const q=app.w.effList(k);expect(q).toContain(id);expect(q.filter(x=>x!==id)).toEqual(l);
        expect(Object.keys(app.foto()).filter(c=>claves.indexOf(c)<0)).toEqual(["rp_rutinas"]);
        const guardado=app.leer("rp_rutinas");expect(await idaYVuelta(app)).toEqual([]);expect(app.leer("rp_rutinas")).toEqual(guardado);expect(app.w.effList(k)).toEqual(q);}});
  });

  /* ==== HU-39: el indice de fuerza por zonas ==== */
  const ZONA={empuje:["pecho","triceps","delt_anterior","delt_lateral"],tiron:["espalda","biceps","delt_posterior","trapecio_cuello"],
    pierna:["cuadriceps","isquios","gluteo","gemelo","aductores"]};
  const conPeso=(app,z)=>{const EX=app.ev("EX"),Z=app.ev("ZONAS"),w=app.w.warmIds();
    return Object.keys(EX).filter(id=>EX[id].load===true&&!w[id]&&!EX[id].custom&&ZONA[z].indexOf(Z[id].p[0])>=0);};
  /* un ejercicio que hace 28 dias iba en a y hoy en b, contra 100 en sus dos primeras sesiones */
  const va=(a,b)=>[[70,100],[63,100],[35,a],[2,b]].map(([d,v])=>({date:F.fecha(d),routine:"gym_empuje",sets:[{w:v/2,reps:8}]}));
  /* {empuje:[[a,b],…]}: un ejercicio distinto por cada par */
  const porZonas=(app,m)=>{const L={};Object.keys(m).forEach(z=>m[z].forEach((p,i)=>{L[conPeso(app,z)[i]]=va(p[0],p[1]);}));return L;};
  const tarjeta=app=>app.$("#pgFuerza");
  /* con salud va plegada, con la cifra en su fila (HU-81) */
  const numero=el=>el.querySelector(".hbig,.pgv b");
  const fuerzaDe=(app,L,g,mas)=>{limpio(app,()=>Object.assign({rp_prefs:{goal:g||"masa"},rp_logs:L},mas||{}));app.w.renderProgress();return tarjeta(app);};
  const cifras=el=>Array.from(el.querySelectorAll(".fzonas>div")).map(txt);
  const detras=el=>(/La (\S+) va por detrás de la media, hoy y hace 4 semanas\./.exec(txt(el.querySelector(".hverd")))||[])[1]||null;

  escenario("Lecturas · la fuerza por empuje, tirón y pierna (HU-39)",F.vacio,()=>{
    test("cada zona es la media de los suyos, con su cambio en 4 semanas, y el número grande no cambia",app=>{
      const L=porZonas(app,{empuje:[[104,110],[106,114]],tiron:[[108,104],[106,102]],pierna:[[100,99],[101,102],[102,102]]});
      ["masa","salud"].forEach(g=>{const el=fuerzaDe(app,L,g);expect(cifras(el)).toEqual(["Empuje 112 ↑ +7","Tirón 103 ↓ −4","Pierna 101 igual"]);
        expect(txt(numero(el))).toBe(String(Math.round((110+114+104+102+99+102+102)/7)));
        expect(txt(el)).toContain("Media de 7 ejercicios con peso.");expect(txt(el)).toContain("Con su cambio en 4 semanas. Las elevaciones laterales cuentan en empuje.");
        expect(txt(el)).not.toContain("Donde sale «—»");});});

    test("con un solo ejercicio la zona es «—», y sin ninguna con dos no salen las tres cifras",app=>{
      let el=fuerzaDe(app,porZonas(app,{empuje:[[104,110],[106,114]],tiron:[[108,104]]}));
      expect(cifras(el)).toEqual(["Empuje 112 ↑ +7","Tirón —","Pierna —"]);expect(txt(el)).toContain("Donde sale «—» hacen falta dos ejercicios con peso");
      el=fuerzaDe(app,porZonas(app,{empuje:[[104,110]],tiron:[[108,104]],pierna:[[100,99]]}));
      expect(cifras(el)).toEqual([]);expect(txt(el)).toContain("Media de 3 ejercicios con peso.");expect(txt(el)).not.toContain("elevaciones laterales");
      /* si hace 28 dias no llegaba a dos, hoy hay cifra y no se inventa el cambio */
      const L=porZonas(app,{empuje:[[104,110],[106,114]]}),id=Object.keys(L)[1];L[id]=L[id].slice(1).map((r,i)=>Object.assign({},r,{date:F.fecha([30,10,2][i])}));
      el=fuerzaDe(app,L);expect(cifras(el)[0]).toMatch(/^Empuje \d+$/);expect(txt(el)).not.toContain("Con su cambio");});

    test("la zona que va por detrás se dice solo si lo está 8 puntos hoy y también hace 28 días",app=>{
      /* las otras dos zonas van en 112 y pesan el doble: a pierna le quedan dos tercios de lo que le falta */
      const caso=(p28,p0)=>detras(fuerzaDe(app,porZonas(app,{empuje:[[112,112],[112,112]],tiron:[[112,112],[112,112]],pierna:[[p28,p0],[p28,p0]]})));
      expect(app.ev("FUERZA_DETRAS")).toBe(8);
      expect(caso(100,100)).toBe("pierna");       /* 8 y 8, justos */
      expect(caso(100.2,100)).toBe(null);         /* hace 28 dias, 7,9 */
      expect(caso(100,100.2)).toBe(null);         /* hoy, 7,9 */
      expect(caso(112,80)).toBe(null);            /* solo hoy: puede ser una mala semana */
      expect(caso(80,112)).toBe(null);            /* ya se recupero */
      /* con dos por detras, la que mas; y sin datos de hace 28 dias, ninguna */
      const L=porZonas(app,{empuje:[[150,150],[150,150]],tiron:[[110,110],[110,110]],pierna:[[100,105],[100,105]]});expect(detras(fuerzaDe(app,L))).toBe("pierna");
      Object.keys(L).forEach(id=>{L[id]=L[id].map((r,i)=>Object.assign({},r,{date:F.fecha([20,15,10,2][i])}));});expect(detras(fuerzaDe(app,L))).toBe(null);
      /* la frase de siempre va delante, tal cual */
      const el=fuerzaDe(app,porZonas(app,{empuje:[[112,112],[112,112]],tiron:[[112,112],[112,112]],pierna:[[100,100],[100,100]]}));
      expect(txt(el.querySelector(".hverd"))).toBe(app.w.veredictoFuerza({idx:108},{idx:108},null,"masa")+" La pierna va por detrás de la media, hoy y hace 4 semanas.");});

    test("cada músculo está en una sola zona, y las elevaciones laterales cuentan en empuje",app=>{
      const Z=app.ev("FUERZA_ZONAS"),l=[].concat(...Object.keys(Z).map(z=>Z[z][2]));expect(l.length).toBe(new Set(l).size);
      expect(Object.keys(Z)).toEqual(Object.keys(ZONA));Object.keys(ZONA).forEach(z=>expect(Z[z][2].slice().sort()).toEqual(ZONA[z].slice().sort()));
      expect(app.w.zonaFuerza("elevaciones_laterales")).toBe("empuje");["no_existe","chin_tuck"].forEach(id=>expect(app.w.zonaFuerza(id)).toBe(null));});

    test("con los datos de v35 el índice es el de siempre y Progreso no escribe nada; en Casa, sin el desglose",app=>{
      [[F.dueno,3],[F.madre,0],[F.dosAnos,3]].forEach(([j,n])=>["masa","salud"].forEach(g=>{
        limpio(app,()=>{const d=j();d.rp_prefs=Object.assign({},d.rp_prefs,{goal:g});return d;});
        const antes=app.foto(),i=app.w.strengthIdx(null),z=["empuje","tiron","pierna"].map(x=>app.w.strengthIdx(null,undefined,x)).filter(Boolean);app.w.renderProgress();
        const el=tarjeta(app);expect(txt(numero(el))).toBe(String(Math.round(i.idx)));expect(cifras(el)).toHaveLength(n);expect(txt(el)).not.toMatch(/undefined|NaN|null/);
        /* las tres juntas dan la media: ninguno se pierde ni cuenta dos veces */
        expect(z.reduce((a,x)=>a+x.n,0)).toBe(i.n);expect(z.reduce((a,x)=>a+x.idx*x.n,0)/i.n).toBeCloseTo(i.idx,6);
        /* rp_weekgoal la escribe la app al pintarse, desde siempre */
        const b=app.foto();expect(Object.keys(b).filter(k=>b[k]!==antes[k]&&k!=="rp_weekgoal")).toEqual([]);}));
      /* uno propio sin musculo cuenta en la media y en ninguna zona */
      const L=porZonas(app,{empuje:[[104,110],[106,114]]});L.u_x=va(100,100);
      const el=fuerzaDe(app,L,"masa",{rp_custom:{u_x:{name:"Propio",type:"reps",sets:3,reps:8,rest:60,load:true,zona:"",eq:"",steps:[]}}});
      expect(txt(el)).toContain("Media de 3 ejercicios con peso.");expect(cifras(el)).toEqual(["Empuje 112 ↑ +7","Tirón —","Pierna —"]);});
  });
})();
