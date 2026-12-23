/* HU-21 · Ver solo tus rutinas en este telefono.
   rp_prefs.grupos dice que grupos se ven en Inicio y en las hojas de elegir
   rutina. Ocultar uno no borra nada ni deja sin alcance lo del plan de hoy, lo
   empezado, lo elegido para hoy o lo ya hecho. */
(function(){
  const F=Fixtures;
  const TODOS=["Postura","Cuello y rostro","Gimnasio","Casa"];
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const boton=(app,raiz,t)=>app.$$(raiz+" button").find(b=>txt(b)===t);
  const hoja=app=>app.$("#planov").classList.contains("show");
  const cierra=app=>app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
  const R=app=>app.ev("ROUTINES"),grupo=(app,k)=>R(app)[k].group;
  /* las rutinas que se ven, por su nombre y en orden */
  const deInicio=app=>app.$$("#routines .rcard .nm").map(txt);
  /* los titulos de grupo de Inicio: el de cada plegable, y el de la fila suelta del
     grupo de una sola rutina, que va sin plegar (HU-84) */
  const grupos=app=>app.$$("#routines .rlist>*").map(e=>e.classList.contains("rgrupo")?txt(e.querySelector("h3")):
    app.ev("GROUPS").find(g=>g.keys.some(k=>R(app)[k].name===txt(e.querySelector(".nm")))).title.split(" (")[0]);
  const deHoja=app=>app.$$("#planBody .planopt").map(txt);
  const nombres=(app,gs)=>[].concat(...app.ev("GROUPS").map(g=>g.keys)).filter(k=>gs.indexOf(grupo(app,k))>=0).map(k=>R(app)[k].name);
  /* la hoja del plan entera: primero lo de su sitio, con su «Siguiente de…» (HU-27) y el descanso, luego
     la postura y al final lo del otro sitio (HU-108). Aqui siempre es la de casa */
  const delPlan=(app,gs)=>{const de=g=>gs.indexOf(g)<0?[]:["Siguiente de "+g].concat(g==="Casa"?"Descanso":[],nombres(app,[g]));
    return de("Casa").concat(nombres(app,gs.filter(g=>g!=="Casa"&&g!=="Gimnasio")),de("Gimnasio"),"Sin asignar");};
  const con=(D,grupos,p)=>{D.rp_prefs=Object.assign({},D.rp_prefs,{grupos:grupos},p);return D;};
  /* el lunes de esta semana es 0; se pone en el dia de hoy */
  const planHoy=(app,D,v)=>{const p=(D.rp_plan||[null,null,null,null,null,null,null]).slice();p[app.w.todayDow()]=v;D.rp_plan=p;return D;};
  function inicio(app,D){app.reiniciarMemoria();app.ev("verTodas=false");app.sembrar(D);app.ajuste();tab(app,"home");}
  const interr=app=>app.$$("#setGrupos [role=switch]");
  const estado=app=>interr(app).map(t=>t.getAttribute("aria-checked")+(t.classList.contains("on")?" on":""));
  const exportar=async app=>{const n=app.w.__descargas.length;app.w.exportData();
    await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
    return app.w.__descargas[n].texto;};

  escenario("Rutinas que usas · Inicio y tu semana (HU-21)",F.madre,()=>{
    test("con ['Casa','Postura'] Inicio pinta solo esos dos grupos y el enlace, y la hoja del plan solo ofrece esas rutinas",async app=>{
      inicio(app,con(F.madre(),["Casa","Postura"]));
      expect(app.$$("#routines .rgrupo h3").map(txt)).toEqual(["Postura","Casa"]);
      expect(deInicio(app)).toEqual(nombres(app,["Casa","Postura"]));
      expect(app.$$("#routines button").map(txt)).toEqual(["Ver todas las rutinas","Nueva rutina"]);
      app.w.openPlan(2);
      expect(deHoja(app)).toEqual(delPlan(app,["Casa","Postura"]));
      /* y elegir una de ellas la pone en ese dia, como siempre */
      app.ev("sordoT=-Infinity");app.$$("#planBody .planopt").find(o=>txt(o)===R(app).salud_fuerza_b.name).click();await cierra(app);
      expect(app.leer("rp_plan")[2]).toBe("salud_fuerza_b");});
    test("«Ver todas las rutinas» muestra los cuatro grupos y vuelve, en Inicio y en la hoja del plan, sin escribir nada",async app=>{
      inicio(app,con(F.madre(),["Casa","Postura"]));const f=app.foto();
      const b=boton(app,"#routines","Ver todas las rutinas");b.focus();b.click();
      expect(deInicio(app)).toEqual(nombres(app,TODOS));
      expect(grupos(app)).toEqual(TODOS);
      expect(txt(app.doc.activeElement)).toBe("Ver solo las que uso");   /* el foco no se pierde */
      /* se abre una oculta y se vuelve: la lista sigue como estaba */
      app.$$("#routines .rcard").find(c=>txt(c.querySelector(".nm"))===R(app).gym_pierna.name).click();
      expect(app.activa()).toBe("routine");tab(app,"home");
      expect(deInicio(app)).toEqual(nombres(app,TODOS));
      boton(app,"#routines","Ver solo las que uso").click();expect(deInicio(app)).toEqual(nombres(app,["Casa","Postura"]));
      app.w.openPlan(2);app.ev("sordoT=-Infinity");boton(app,"#planBody","Ver todas las rutinas").click();
      expect(hoja(app)).toBe(true);expect(deHoja(app)).toEqual(delPlan(app,TODOS));
      expect(app.$("#planBody").contains(app.doc.activeElement)).toBe(true);
      app.w.closePlan();await cierra(app);
      /* la hoja vuelve a abrir con las suyas */
      app.w.openPlan(3);expect(deHoja(app)).toEqual(delPlan(app,["Casa","Postura"]));
      app.w.closePlan();await cierra(app);
      expect(app.foto()).toEqual(f);});
    test("con rp_prefs de v35, sin 'grupos', o con un valor que no vale, salen los cuatro y ningún enlace",async app=>{
      for(const v of [undefined,null,[],"Casa",{Casa:1},["Yoga"],[null,5],TODOS]){
        const D=F.madre();D.rp_prefs=Object.assign({},D.rp_prefs);if(v!==undefined)D.rp_prefs.grupos=v;
        inicio(app,D);expect([v,deInicio(app)]).toEqual([v,nombres(app,TODOS)]);
        expect(app.$$("#routines button").map(x=>x.textContent.trim())).toEqual(["Nueva rutina"]);
        app.w.openPlan(0);expect(deHoja(app)).toEqual(delPlan(app,TODOS));
        expect(app.$$("#planBody button").map(txt)).toEqual(["Cambiar mis días de entreno"]);   /* HU-108 */
        app.w.closePlan();await cierra(app);
        app.w.openHoy();expect(app.$$("#planBody button")).toHaveLength(0);app.w.closePlan();await cierra(app);}});
    test("sin 'grupos', lo que se propone y se ofrece hoy es lo de siempre, con cada objetivo y material",app=>{
      /* la regla de v38, escrita aqui aparte */
      const G={gimnasio:"Gimnasio",casa:"Casa"};
      ["masa","salud"].forEach(goal=>[undefined,"gimnasio","casa"].forEach(mat=>{
        const D={rp_prefs:{goal:goal}};if(mat)D.rp_prefs.material=mat;inicio(app,D);
        const keys=Object.keys(R(app)),prim=g=>keys.find(k=>grupo(app,k)===g&&app.ev("GYMKEYS").indexOf(k)>=0);
        const sug=app.w.suggestion();
        if(!mat)expect(sug).toBe("postura_movilidad");
        else expect(sug).toBe(app.ev("GROUPS").find(g=>g.keys.indexOf(prim(G[mat]))>=0).keys[0]);
        const m=G[mat]||(goal==="salud"?"Casa":"Gimnasio");
        expect(app.w.rutinasParaHoy().map(k=>grupo(app,k)).filter((g,i,a)=>a.indexOf(g)===i).sort()).toEqual([m,"Cuello y rostro","Postura"].sort());
        expect(app.w.rutinaSuave()).toBe("postura_movilidad");}));});
  });

  escenario("Rutinas que usas · nada queda fuera de alcance (HU-21)",F.dueno,()=>{
    const card=app=>app.texto("#todayCard");
    test("la rutina del plan de hoy se abre desde la tarjeta aunque su grupo esté oculto, y sigue en «Otra rutina hoy»",async app=>{
      const D=planHoy(app,con(F.dueno(),["Postura"]),"gym_tiron");inicio(app,D);
      expect(deInicio(app)).toEqual(nombres(app,["Postura"]));
      expect(card(app)).toContain(R(app).gym_tiron.name);
      app.w.openHoy();app.ev("sordoT=-Infinity");expect(deHoja(app)).toContain(R(app).gym_tiron.name);app.w.closePlan();await cierra(app);
      expect(app.$$("#weekBox .day, .week .day").length).toBeGreaterThan(6);
      boton(app,"#todayCard","Empezar").click();
      expect(app.activa()).toBe("guided");expect(app.ev("curRoutine")).toBe("gym_tiron");app.reiniciarMemoria();});
    test("la elegida para hoy (rp_hoy) sigue en la tarjeta y marcada en la hoja aunque se oculte su grupo",async app=>{
      const D=con(F.dueno(),["Postura"]);D.rp_hoy={date:F.fecha(0),key:"salud_fuerza_a"};inicio(app,D);
      expect(card(app)).toContain(R(app).salud_fuerza_a.name);
      expect(app.w.rutinaParaLlenar()).toEqual({k:"salud_fuerza_a",txt:"Empezar la de hoy"});   /* y desde Progreso */
      app.w.openHoy();expect(app.$$("#planBody .planopt.sel").map(txt)).toEqual([R(app).salud_fuerza_a.name]);
      app.w.closePlan();await cierra(app);});
    test("una sesión a medias de un grupo oculto sale «En curso» y se continúa; el calendario y Progreso no pierden nada",app=>{
      const D=F.aMedias(),k=D.rp_session.key,g=grupo(app,k),otros=TODOS.filter(x=>x!==g);
      const mira=()=>{app.ev("calY=null;calM=null;calSel=null");tab(app,"home");const c=card(app);tab(app,"history");
        const dias=app.w.loadHist().map(h=>h.date.split("/").reverse().join("-")).slice(0,3).map(d=>{app.w.calPick(d);return app.texto("#histBody");});
        tab(app,"progress");return [c,dias,app.progresoEntero().innerHTML];};
      inicio(app,D);const antes=mira(),f=app.foto();
      /* los mismos datos, no otros generados: llevan la hora de cuando se crean */
      inicio(app,con(JSON.parse(JSON.stringify(D)),otros));
      tab(app,"home");expect(deInicio(app)).not.toContain(R(app)[k].name);
      const luego=mira();
      expect(luego[0]).toBe(antes[0]);expect(luego[0]).toContain("En curso");expect(luego[1]).toEqual(antes[1]);expect(luego[2]).toBe(antes[2]);
      ["rp_history","rp_logs","rp_session","rp_streak"].forEach(x=>expect(app.foto()[x]).toBe(f[x]));
      tab(app,"home");boton(app,"#todayCard","Continuar").click();expect(app.ev("curRoutine")).toBe(k);app.reiniciarMemoria();});
    test("con cualquier combinación de grupos, material y objetivo siempre hay una rutina que proponer, y visible salvo la del plan",app=>{
      const mal=[];
      for(let m=1;m<16;m++)["masa","salud"].forEach(goal=>[undefined,"gimnasio","casa"].forEach(mat=>{
        const gs=TODOS.filter((g,i)=>m&(1<<i)),D={rp_prefs:{goal:goal,grupos:gs}};if(mat)D.rp_prefs.material=mat;
        app.sembrar(D);const q=gs.join("+")+"/"+goal+"/"+mat,ve=k=>gs.indexOf(grupo(app,k))>=0,w=app.w;
        const s=w.suggestion(),l=w.rutinasParaHoy(),p=w.rutinaParaLlenar();
        if(!R(app)[s]||!ve(s))mal.push(q+": propone "+s);
        if(!l.length||!l.every(ve))mal.push(q+": hoy "+l);
        /* Progreso pide una de fuerza: visible si alguna lo es */
        if(!p||!R(app)[p.k]||app.ev("GYMKEYS").indexOf(p.k)<0||((gs.indexOf("Gimnasio")>=0||gs.indexOf("Casa")>=0)&&!ve(p.k)))mal.push(q+": Progreso "+(p&&p.k));}));
      expect(mal).toEqual([]);});
    test("si ya se hizo todo lo que se ve, «Otra rutina hoy» no es un callejón: deja ver las demás",async app=>{
      const D=con({rp_history:[],rp_bw:[]},["Cuello y rostro"],{goal:"salud"});
      D.rp_history.push(F.conHoy(F.madre(),{hecha:["cuello_rostro","Cuello y rostro"]}).rp_history[0]);inicio(app,D);
      app.w.openHoy();app.ev("sordoT=-Infinity");expect(deHoja(app)).toEqual([]);
      boton(app,"#planBody","Ver todas las rutinas").click();
      expect(deHoja(app)).toEqual(nombres(app,TODOS).filter(n=>n!==R(app).cuello_rostro.name));
      app.$$("#planBody .planopt")[0].click();await cierra(app);
      expect(card(app)).toContain(app.ev("ROUTINES")[app.leer("rp_hoy").key].name);});
    test("«Registrar rutina» del calendario ofrece todas: lo hecho se anota aunque su grupo esté oculto",async app=>{
      inicio(app,con({rp_bw:[]},["Postura"]));tab(app,"history");app.w.calPick(F.fecha(0));app.w.openCalLog();
      expect(deHoja(app)).toEqual(nombres(app,TODOS));app.w.closePlan();await cierra(app);});
    test("el asistente sigue pudiendo apuntar lo hecho: su lista no cambia al ocultar grupos",app=>{
      [["dueño",F.dueno],["madre",F.madre],["sin historial",()=>({rp_prefs:{goal:"salud"}})]].forEach(([n,j])=>{
        app.sembrar(j());const ks=app.w.rutinasDelTelefono(),base=ks.map(k=>app.w.iaCandidatos(k));
        TODOS.forEach(g=>{app.sembrar(con(j(),TODOS.filter(x=>x!==g)));
          expect([n,g,app.w.rutinasDelTelefono()]).toEqual([n,g,ks]);
          expect(ks.map(k=>app.w.iaCandidatos(k))).toEqual(base);});});
      /* y la de hoy, oculta y sin historial, trae todos sus ejercicios */
      app.sembrar({rp_prefs:{goal:"salud",grupos:["Casa"]}});const p=app.w.iaCandidatos("gym_pierna");
      app.w.effList("gym_pierna").forEach(id=>expect(app.w.iaMotivoId(id,p)).toBe(null));});
  });

  escenario("Rutinas que usas · Ajustes y copia (HU-21)",F.dueno,()=>{
    test("cuatro interruptores que guardan al tocar; apagar Gimnasio lo quita de Inicio y encenderlo todo deja rp_prefs como estaba",app=>{
      inicio(app,F.dueno());const antes=app.foto();app.ajuste("grupos");
      expect(interr(app).map(t=>t.getAttribute("aria-label"))).toEqual(TODOS);expect(estado(app)).toEqual(Array(4).fill("true on"));
      const t=interr(app)[2];t.focus();t.click();
      expect(estado(app)).toEqual(["true on","true on","false","true on"]);expect(app.doc.activeElement===interr(app)[2]).toBe(true);
      expect(app.leer("rp_prefs").grupos).toEqual(["Postura","Cuello y rostro","Casa"]);
      const p=app.leer("rp_prefs");delete p.grupos;expect(p).toEqual(JSON.parse(antes.rp_prefs));
      tab(app,"home");expect(deInicio(app)).toEqual(nombres(app,["Postura","Cuello y rostro","Casa"]));
      app.ajuste("grupos");expect(estado(app)[2]).toBe("false");
      /* con el teclado, como los demas interruptores */
      interr(app)[2].dispatchEvent(new app.w.KeyboardEvent("keydown",{key:" ",bubbles:true,cancelable:true}));
      expect(estado(app)).toEqual(Array(4).fill("true on"));expect(app.foto()).toEqual(antes);});
    test("el último grupo encendido no se puede apagar: lo dice y no cambia nada",app=>{
      inicio(app,F.dueno());app.ajuste("grupos");[0,1,2].forEach(i=>interr(app)[i].click());
      expect(app.leer("rp_prefs").grupos).toEqual(["Casa"]);const f=app.foto();
      interr(app)[3].click();
      expect(estado(app)).toEqual(["false","false","false","true on"]);expect(app.foto()).toEqual(f);
      expect(app.texto("#toast")).toContain("al menos un grupo");
      tab(app,"home");expect(deInicio(app)).toEqual(nombres(app,["Casa"]));});
    test("cambiar los grupos en Ajustes manda sobre un «Ver todas» que estuviera abierto",app=>{
      inicio(app,con(F.dueno(),["Casa","Gimnasio"]));boton(app,"#routines","Ver todas las rutinas").click();
      app.ajuste("grupos");interr(app)[2].click();tab(app,"home");
      expect(deInicio(app)).toEqual(nombres(app,["Casa"]));});
    test("si no cabe en el teléfono, el interruptor se queda como estaba y avisa",app=>{
      inicio(app,F.dueno());app.ajuste("grupos");const f=app.foto(),S=app.w.Storage.prototype,orig=S.setItem;
      S.setItem=function(k,v){if(k==="rp_prefs")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{interr(app)[2].click();}finally{S.setItem=orig;}
      expect(estado(app)).toEqual(Array(4).fill("true on"));expect(app.foto()).toEqual(f);expect(app.texto("#toast")).toContain("No cupo");});
    test("exportar → importar conserva rp_prefs.grupos junto al objetivo y las mancuernas",async app=>{
      app.sembrar(con(F.madre(),["Casa","Postura"],{goal:"salud",pesosDB:[1,2,3]}));const antes=app.foto(),t=await exportar(app);
      localStorage.clear();const r=app.cargo();
      app.w.importData({files:[new app.w.File([t],"copia.json")],value:"copia.json"});await r;await app.listo();
      expect(app.foto().rp_prefs).toBe(antes.rp_prefs);const p=app.leer("rp_prefs");
      expect([p.grupos,p.goal,p.pesosDB]).toEqual([["Casa","Postura"],"salud",[1,2,3]]);
      tab(app,"home");expect(deInicio(app)).toEqual(nombres(app,["Casa","Postura"]));});
    test("los interruptores y el enlace se tocan con 44 px sin pisarse, a 320 px y con la letra al 130 %",async app=>{
      app.frame.style.width="320px";app.frame.style.height="568px";
      try{for(const pct of [100,130]){app.doc.documentElement.style.fontSize=pct+"%";inicio(app,con(F.madre(),["Casa","Postura"]));await app.espera(300);
          const b=boton(app,"#routines","Ver todas las rutinas").getBoundingClientRect();
          expect(b.height).toBeGreaterThan(43);expect(b.left>=0&&b.right<=320).toBe(true);
          app.ajuste("grupos");await app.espera(300);
          const c=interr(app).map(t=>{const r=t.getBoundingClientRect();return r.top+r.height/2;});
          c.slice(1).forEach((y,i)=>expect(y-c[i]).toBeGreaterThan(43));}
      }finally{app.frame.style.width="400px";app.frame.style.height="800px";app.doc.documentElement.style.fontSize="";}});
  });
})();
