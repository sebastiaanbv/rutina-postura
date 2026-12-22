/* Pruebas del Sprint 11, «Lecturas que deciden»: por que esta cada ejercicio en
   la rutina (HU-35). */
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
})();
