/* Pruebas de la ficha de cada ejercicio desde Progreso (HU-30): la lista «Tus
   ejercicios hechos», la hoja que abre cada fila (tambien desde «Récords
   recientes» y «Estancado») y que nada de eso escriba. Lo que se espera se
   calcula aqui desde rp_logs, no con las funciones de la app. */
(function(){
  const F=Fixtures;
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const oye=app=>app.ev("sordoT=-Infinity");
  const hoja=app=>app.$("#planov").classList.contains("show");
  const cerrada=app=>app.hasta(()=>!hoja(app)&&!app.ev("ficha"),3000,"que se cierre la ficha");
  const filas=app=>app.$$("#ejHechos .prrow");
  const fila=(app,id)=>filas(app).find(f=>f.dataset.ex===id);
  const cuerpo=app=>txt(app.$("#planBody"));
  /* paginas apiladas y atras pedidos mientras corre fn (history.length tiene un tope de 50) */
  async function pasos(app,fn){const h=app.w.history,n={mas:0,menos:0};
    h.pushState=function(){n.mas++;return app.w.History.prototype.pushState.apply(h,arguments);};
    h.back=function(){n.menos++;return app.w.History.prototype.back.call(h);};
    try{await fn(n);}finally{delete h.pushState;delete h.back;}}
  /* Progreso recien pintado con estos datos, en Ejercicios si no se dice otra vista (HU-81) */
  function ir(app,D,v){if(hoja(app)){app.$("#planov").classList.remove("show");app.ev("fichaCierra()");}
    app.reiniciarMemoria();oye(app);app.ev("ejTodos=false");app.sembrar(D);app.ev("mergeCustom()");
    tab(app,"settings");tab(app,"progress");app.progreso(v||"ejercicios");}
  /* la lista entera y la ficha de ese ejercicio, tocando como la persona */
  function abre(app,id){if(!fila(app,id)){app.$("#ejHechos .vertodas").click();oye(app);}
    fila(app,id).click();oye(app);expect(hoja(app)).toBe(true);}
  async function cierra(app){oye(app);app.$("#planov .ovpie button").click();await cerrada(app);oye(app);}
  const dm=f=>{const p=f.split("-");return +p[2]+"/"+(+p[1])+(p[0]===F.fecha(0).slice(0,4)?"":"/"+p[0].slice(2));};
  const num=x=>String(Math.round(x*10)/10).replace(".",",");
  const conSeries=l=>l.filter(r=>(r.sets||[]).length);
  const orden=l=>l.slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
  /* mas peso y, con el mismo, mas repeticiones */
  const mejor=ss=>ss.slice().sort((a,b)=>b.w-a.w||b.reps-a.reps)[0];
  /* HU-42: con mancuernas, el peso de cada una; en lo de un lado, las reps de cada lado */
  const serie=(app,id,s)=>(s.w>0?num(s.w)+(app.w.porMancuerna(id)?" kg c/u × ":" kg × ")+s.reps:s.reps+(s.reps===1?" rep":" reps"))+(app.ev("EX")[id].type==="reps_side"?" por lado":"");
  const reg=(n,...s)=>({date:F.fecha(n),k:"gym_empuje",t:F.momento(n,18,30).getTime(),sets:s.map(x=>({w:x[0],reps:x[1]}))});
  const visto=n=>({date:F.fecha(n),k:"gym_empuje",sets:[],checked:true});
  const masa=(L,x)=>Object.assign({rp_logs:L,rp_prefs:{goal:"masa"}},x),salud=(L,x)=>masa(L,Object.assign({rp_prefs:{goal:"salud"}},x));
  const tabla=app=>app.$$("#planBody .ftabla tbody tr").map(r=>Array.from(r.children).map(txt));
  const cifras=app=>app.$$("#planBody .fcifras .mscell").map(txt);

  escenario("Ficha · la lista en Progreso (HU-30)",F.dueno,()=>{
    test("todos los que tienen historial, del más reciente al más antiguo, con su última marca y su mini curva",app=>{
      ir(app,F.dueno());app.$("#ejHechos .vertodas").click();
      const L=app.leer("rp_logs"),ids=Object.keys(L).filter(id=>L[id].length),ult=id=>orden(L[id]).pop().date;
      expect(filas(app).map(f=>f.dataset.ex).sort()).toEqual(ids.slice().sort());
      const fechas=filas(app).map(f=>ult(f.dataset.ex));
      expect(fechas).toEqual(fechas.slice().sort().reverse());
      expect(new Set(fechas).size).toBeGreaterThan(2);
      let vistos=0,curvas=0;
      filas(app).forEach(f=>{const l=orden(L[f.dataset.ex]),s=conSeries(l);
        expect(txt(f.querySelector(".prn"))).toBe(app.ev("EX")[f.dataset.ex].name);
        expect(txt(f.querySelector(".ejd b"))).toBe(s.length?serie(app,f.dataset.ex,mejor(s[s.length-1].sets)):l.length+(l.length===1?" vez":" veces"));
        expect(!!f.querySelector("svg.spk, .spk")).toBe(s.length>1);
        if(!s.length)vistos++;if(s.length>1)curvas++;});
      expect(vistos).toBeGreaterThan(1);expect(curvas).toBeGreaterThan(5);
      expect(txt(app.$("#ejHechos").previousElementSibling)).toBe("Tus ejercicios hechos");});

    test("con las sesiones guardadas en otro orden, manda la fecha",app=>{
      ir(app,masa({press_banca_db:[reg(2,[22,10]),reg(9,[20,10])],prensa_inclinada:[reg(1,[100,10]),reg(30,[90,10])]}));
      expect(filas(app).map(f=>[f.dataset.ex,txt(f.querySelector(".ejd b"))])).toEqual([["prensa_inclinada","100 kg × 10"],["press_banca_db","22 kg c/u × 10"]]);
      abre(app,"press_banca_db");
      expect(app.$$("#planBody .fses li span").map(txt)).toEqual([dm(F.fecha(2)),dm(F.fecha(9))]);});

    test("el cambio en 8 semanas: en peso, en repeticiones con el mismo peso, a menos, igual, y nada si no hay con qué comparar",app=>{
      ir(app,masa({press_banca_db:[reg(70,[10,10]),reg(50,[20,10]),reg(3,[22.5,8])],
        prensa_inclinada:[reg(40,[100,10]),reg(4,[100,12])],hack_squat:[reg(40,[60,8]),reg(5,[55,8])],
        curl_barra:[reg(40,[20,10]),reg(6,[20,10])],pec_deck:[reg(80,[30,10]),reg(7,[40,10])],caminadora:[visto(9),visto(1)]}));
      const cambio=id=>{const s=fila(app,id).querySelector(".ejd span:not(.prd)");return txt(s);};
      expect(["press_banca_db","prensa_inclinada","hack_squat","curl_barra","pec_deck","caminadora"].map(cambio))
        .toEqual(["+2,5 kg en 8 semanas","+2 reps en 8 semanas","−5 kg en 8 semanas","igual en 8 semanas","",""]);});

    test("salen 6 y «Ver los N» enseña el resto; al volver, los 6, y nada se guarda",app=>{
      ir(app,F.dueno());const antes=app.foto(),n=Object.keys(app.leer("rp_logs")).length,b=()=>app.$("#ejHechos .vertodas");
      expect(n).toBeGreaterThan(6);
      expect(filas(app)).toHaveLength(6);expect(txt(b())).toBe("Ver los "+n);
      const seis=filas(app).map(f=>f.dataset.ex);
      b().focus();b().click();
      expect(filas(app)).toHaveLength(n);expect(filas(app).slice(0,6).map(f=>f.dataset.ex)).toEqual(seis);
      expect(app.doc.activeElement===filas(app)[6]).toBe(true);
      /* el segundo toque de uno doble no abre la fila que sale debajo del dedo */
      filas(app)[6].click();expect(hoja(app)).toBe(false);
      oye(app);b().click();expect(filas(app)).toHaveLength(6);expect(app.doc.activeElement===b()).toBe(true);
      expect(app.foto()).toEqual(antes);});

    test("con 6 o menos no hay botón, y sin historial no hay lista",app=>{
      ir(app,masa({press_banca_db:[reg(2,[20,10])]}));
      expect(filas(app)).toHaveLength(1);expect(app.$("#ejHechos .vertodas")).toBe(null);
      ir(app,F.vacio);expect(app.$("#ejHechos")).toBe(null);
      ir(app,masa({press_banca_db:[]}));expect(app.$("#ejHechos")).toBe(null);});

    test("con dos series del mismo peso cuenta la de más repeticiones, en la lista, en la curva y en la ficha",app=>{
      ir(app,masa({press_banca_db:[reg(9,[20,8],[20,11],[20,9]),reg(2,[20,8],[20,12],[18,15])]}));
      expect(txt(fila(app,"press_banca_db").querySelector(".ejd b"))).toBe("20 kg c/u × 12");
      abre(app,"press_banca_db");expect(txt(app.$("#planBody .exprog"))).toContain("última 20 kg c/u × 12");});
  });

  escenario("Ficha · lo que enseña (HU-30)",F.dueno,()=>{
    /* 12 sesiones: el peso maximo en la segunda, el mejor 1RM en otra */
    const doce=()=>{const l=[];for(let i=0;i<12;i++)l.push(reg(5+i*4,[20,10],[20,9]));
      l[1]=reg(9,[30,6],[28,8]);l[4]=reg(21,[26,12],[26,12]);l[7]=reg(33,[24,12],[26,12]);return l;};

    test("en masa: peso máximo, mejor 1RM estimado, la curva, el mejor peso por repeticiones y 10 sesiones como mucho",app=>{
      const l=doce();ir(app,masa({press_banca_db:l}));abre(app,"press_banca_db");
      expect(txt(app.$("#planTitle"))).toBe(app.ev("EX").press_banca_db.name);
      /* el 1RM, con bestE1: solo las series dentro del rango. 26 × 12 es el
         mejor y cuenta la primera vez que se hizo */
      const e1=Math.max(...l.map(r=>app.w.bestE1("press_banca_db",r)));expect(e1).toBeCloseTo(26*(1+12/30),5);
      expect(cifras(app)).toEqual(["30 kgPeso máximo"+dm(F.fecha(9)),num(e1)+" kgFuerza estimada"+dm(F.fecha(33)),"12 vecesEn totalúltima hace 5 días"]);
      expect(app.$$("#planBody .fcifras .rec")).toHaveLength(2);
      expect(txt(app.$("#planBody .exprog .ct"))).toBe("Tu progreso");expect(!!app.$("#planBody .exprog svg")).toBe(true);
      /* solo repeticiones registradas, con el peso mas alto de cada una y la primera fecha en que se hizo */
      expect(tabla(app)).toEqual([["6","30 kg",dm(F.fecha(9))],["8","28 kg",dm(F.fecha(9))],["9","20 kg",dm(F.fecha(49))],
        ["10","20 kg",dm(F.fecha(49))],["12","26 kg",dm(F.fecha(33))]]);
      const s=app.$$("#planBody .fses li").map(txt);
      expect(s).toHaveLength(10);expect(s[0]).toBe(dm(F.fecha(5))+" 20 kg c/u × 10, 20 kg c/u × 9");expect(s[9]).toBe(dm(F.fecha(41))+" 20 kg c/u × 10, 20 kg c/u × 9");
      expect(cuerpo(app)).toContain("Últimos 10 entrenos");});

    test("la tabla lleva título y encabezados para el lector, y la hoja el nombre del ejercicio",app=>{
      ir(app,masa({press_banca_db:doce()}));abre(app,"press_banca_db");
      const t=app.$("#planBody table");
      expect(txt(t.caption)).toBe("Tu mejor peso por repeticiones");
      expect(Array.from(t.querySelectorAll("thead th")).map(h=>[txt(h),h.getAttribute("scope")])).toEqual([["Reps","col"],["Peso","col"],["Fecha","col"]]);
      expect(Array.from(t.querySelectorAll("tbody tr")).every(r=>r.firstElementChild.getAttribute("scope")==="row")).toBe(true);
      const c=app.$("#planov .ovcard");expect(c.getAttribute("role")).toBe("dialog");
      expect(txt(app.doc.getElementById(c.getAttribute("aria-labelledby")))).toBe(app.ev("EX").press_banca_db.name);});

    test("en salud van primero las veces, sin ámbar, y el 1RM estimado al final como un dato más",app=>{
      const L={press_banca_db:[reg(40,[4,10]),reg(20,[4,12]),reg(3,[5,10])]};
      ir(app,salud(L));abre(app,"press_banca_db");
      expect(cifras(app)).toEqual(["2 vecesEn los últimos 28 días","3 vecesEn totalúltima hace 3 días","5 kgPeso máximo"+dm(F.fecha(3))]);
      expect(app.$$("#planBody .rec")).toHaveLength(0);
      const t=cuerpo(app);expect(t.indexOf("Fuerza estimada")).toBeGreaterThan(t.indexOf("Tu mejor peso por repeticiones"));
      expect(t).toContain("Fuerza estimada: 6,7 kg.");});

    test("sin peso: «Más repeticiones», la curva en reps, y ni 1RM ni tabla",app=>{
      ir(app,masa({fondos_paralelas:[reg(20,[0,8],[0,7]),reg(6,[0,11],[0,9]),reg(2,[0,10])]}));abre(app,"fondos_paralelas");
      expect(cifras(app)[0]).toBe("11 repsMás repeticiones"+dm(F.fecha(6)));
      expect(cuerpo(app)).not.toMatch(/1RM|uerza estimada/);expect(app.$("#planBody table")).toBe(null);
      expect(txt(app.$("#planBody .exprog"))).toContain("Récord 11 reps");});

    test("solo con visto: «N veces», sin curva, sin récords y sin tabla",app=>{
      ir(app,F.dueno());const n=app.leer("rp_logs").caminadora.length;
      abre(app,"caminadora");
      expect(cifras(app).join(" · ")).toContain(n+" vecesEn total");
      expect(app.$("#planBody .exprog")).toBe(null);expect(app.$("#planBody svg")).toBe(null);expect(app.$("#planBody table")).toBe(null);
      expect(cuerpo(app)).not.toContain("máximo");
      expect(app.$$("#planBody .fses li").length).toBe(Math.min(10,n));expect(cuerpo(app)).toContain("hecho, sin series");});

    test("un calentamiento con series no presume de récords ni lleva tabla",app=>{
      const id=Object.keys(app.w.warmIds()).find(x=>app.ev("EX")[x].type==="reps");expect(!!id).toBe(true);
      ir(app,masa({[id]:[reg(20,[5,10]),reg(3,[6,10])]}));abre(app,id);
      expect(app.$("#planBody table")).toBe(null);expect(app.$$("#planBody .rec")).toHaveLength(0);
      expect(cuerpo(app)).not.toMatch(/1RM|uerza estimada/);expect(app.$$("#planBody .fses li")).toHaveLength(2);});

    test("un ejercicio propio borrado conserva su nombre, su lista y su ficha",app=>{
      const D=F.dueno(),l=D.rp_logs.u_l8k2x1;D.rp_custom.u_l8k2x1.del=true;D.rp_extras={};ir(app,D);
      abre(app,"u_l8k2x1");expect(txt(app.$("#planTitle"))).toBe("Remo en T");
      expect(txt(fila(app,"u_l8k2x1").querySelector(".prn"))).toBe("Remo en T");
      expect(cuerpo(app)).toContain(num(Math.max(...l.map(r=>mejor(r.sets).w)))+" kgPeso máximo");});

    test("un id que la app no conoce sale con un nombre legible, y uno con comillas o etiquetas no ejecuta nada",async app=>{
      const raro="x');window.__colado=1;('<img src=x onerror=window.__colado=1>\"";
      const L={remo_antiguo_polea:[reg(9,[20,10]),reg(2,[25,10])],u_perdido:[reg(3,[10,10])],[raro]:[reg(9,[20,10]),reg(4,[22,10])]};
      ir(app,masa(L));
      expect(filas(app).slice(0,2).map(f=>txt(f.querySelector(".prn")))).toEqual(["Remo antiguo polea","Ejercicio propio"]);
      abre(app,"remo_antiguo_polea");expect(txt(app.$("#planTitle"))).toBe("Remo antiguo polea");expect(!!app.$("#planBody .exprog svg")).toBe(true);await cierra(app);
      abre(app,raro);app.$$("#planBody .mchip")[1].click();app.$$("#planBody .mchip")[3].click();
      expect(txt(app.$("#planBody .mchip.on"))).toBe("Reps");
      expect(app.$$("#planov img, #ejHechos img")).toHaveLength(0);expect(app.w.__colado).toBe(undefined);await cierra(app);});

    test("una copia con texto donde van repeticiones, kilos o fechas no ejecuta nada en la lista, la ficha, el calendario ni la sesión",async app=>{
      const malo="'\"><img src=x onerror=window.__colado=1>",dia=F.fecha(2),limpio=()=>{expect(app.$$('img[src="x"]')).toHaveLength(0);expect(app.w.__colado).toBe(undefined);};
      const con=o=>({date:dia,k:"gym_empuje",t:1,sets:[Object.assign({w:20,reps:10},o)]});
      for(const l of [[con({reps:malo})],[con({w:0,reps:malo})],[con({w:malo})],[Object.assign(con(),{date:malo})],[Object.assign(con(),{date:"2026-10-"+malo})],
        [Object.assign(con(),{date:malo}),Object.assign(con({w:25}),{date:malo+"9"})]]){
        ir(app,masa({press_banca_db:l.concat([reg(1,[20,10])]),remo_maquina:l},{rp_history:[{key:"gym_empuje",name:"Empuje",iso:F.momento(2,18,0).toISOString(),day:"lunes",date:dia.split("-").reverse().join("/"),time:"18:00",sets:1,vol:1,exDone:1,exTotal:1,dur:1,ids:["press_banca_db"]}]}));limpio();
        abre(app,"press_banca_db");app.$$("#planBody .mchip").forEach(b=>{oye(app);b.click();limpio();});await cierra(app);
        tab(app,"history");app.w.calPick(dia);limpio();
        app.w.openRoutine("gym_empuje");limpio();app.w.startRoutine();app.ev("stepi=Math.max(0,steps.findIndex(s=>s.id==='press_banca_db'))");app.w.renderStep();limpio();
        app.w.openSwap("gym_empuje","press_banca_db");limpio();app.$("#swapov").classList.remove("show");
        app.reiniciarMemoria();tab(app,"home");}
      /* y en la sesion abierta: el final y la hoja de finalizar */
      app.sembrar({rp_session:{v:1,key:"gym_empuje",date:F.fecha(0),startedAt:Date.now()-6e5,lastAt:Date.now(),stepi:0,src:"guided",log:{press_banca_db:[{w:0,reps:malo,t:Date.now()}]},pr:[{id:"press_banca_db",w:0,reps:malo,kind:"x"}]}});
      app.w.openRoutine("gym_empuje");app.w.openFinish();limpio();app.w.confirmFinish();limpio();
      await app.hasta(()=>!app.$("#finov").classList.contains("show"),3000,"que se cierre la hoja");
      app.reiniciarMemoria();app.sembrar({});tab(app,"home");});

    test("la nota fija y las molestias de los últimos 28 días, solo si las hay",async app=>{
      const D=masa({press_banca_db:[reg(2,[20,10])],prensa_inclinada:[reg(2,[90,10])]},
        {rp_notes:{press_banca_db:"Banco <b>3</b>"},rp_pain:{press_banca_db:[F.fecha(60),F.fecha(9),F.fecha(2)]}});
      ir(app,D);abre(app,"press_banca_db");
      expect(cuerpo(app)).toContain("Tu nota fija");expect(cuerpo(app)).toContain("Banco <b>3</b>");
      expect(cuerpo(app)).toContain("La anotaste 2 veces en los últimos 28 días.");await cierra(app);
      abre(app,"prensa_inclinada");expect(cuerpo(app)).not.toContain("Tu nota fija");expect(cuerpo(app)).not.toContain("Molestias");});

    test("las fechas de otro año dicen el año",app=>{
      ir(app,masa({press_banca_db:[reg(800,[40,10]),reg(2,[20,10])]}));abre(app,"press_banca_db");
      const f=F.fecha(800).split("-");
      expect(cifras(app)[0]).toBe("40 kgPeso máximo"+(+f[2])+"/"+(+f[1])+"/"+f[0].slice(2));});
  });

  escenario("Ficha · abrir y cerrar (HU-30)",F.dueno,()=>{
    test("las filas de la lista, de «Récords recientes» y de «Estancado» abren la ficha con el dedo, Enter y Espacio",async app=>{
      ir(app,F.dueno());
      const bloque=t=>Array.from(app.$("#"+t).querySelectorAll(".prrow"));
      const EX=app.ev("EX");
      for(const [t,v] of [["pgRecords","ejercicios"],["pgAhora","resumen"],["pgSobrecarga","ejercicios"],["ejHechos","ejercicios"]]){app.progreso(v);
        app.$$("#progBody details").forEach(d=>{d.open=true;});
        expect(bloque(t).length).toBeGreaterThan(0);
        bloque(t).forEach(f=>{expect([f.getAttribute("role"),f.getAttribute("tabindex"),f.getAttribute("aria-haspopup")]).toEqual(["button","0","dialog"]);});
        for(const como of ["toque","Enter"," "]){const f=bloque(t)[0],nom=EX[f.dataset.ex].name;
          expect(txt(f)).toContain(nom);f.focus();
          if(como==="toque")f.click();else f.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:como,bubbles:true,cancelable:true}));
          expect(hoja(app)).toBe(true);expect(txt(app.$("#planTitle"))).toBe(nom);
          await cierra(app);expect(app.doc.activeElement===f).toBe(true);}}});

    test("el consejo de «Estancado» no remite a la ficha: dice dónde se cambia el ejercicio, y la ficha no lleva controles que cambien nada",app=>{
      ir(app,F.dueno());
      const c=txt(app.progreso("resumen").querySelector("#pgAhora .callout"));
      expect(c).not.toContain("ficha");expect(c).toContain("al entrenar, con «Cambiar ejercicio» en su serie");app.progreso("ejercicios");
      abre(app,"press_banca_db");
      expect(app.$$("#planov button, #planov [role=button], #planov input").filter(b=>!b.classList.contains("mchip")).map(b=>txt(b)||b.getAttribute("aria-label"))).toEqual(["Cerrar","Cerrar"]);});

    test("abrir y cerrar la ficha de todos los ejercicios no escribe ninguna clave, también con datos de v35 y sin rp_pain ni rp_notes",async app=>{
      for(const juego of [F.dueno,F.madre])for(const falta of ["","sin","vacias"]){
        const D=juego();["rp_pain","rp_notes"].forEach(k=>{if(falta)D[k]=falta==="sin"?undefined:{};if(D[k]===undefined)delete D[k];});
        ir(app,D);const antes=app.foto(),n=Object.keys(D.rp_logs).length;
        if(app.$("#ejHechos .vertodas"))app.$("#ejHechos .vertodas").click();oye(app);
        expect(filas(app)).toHaveLength(n);
        for(const id of Object.keys(D.rp_logs)){fila(app,id).click();
          expect(txt(app.$("#planTitle"))).toBe(app.ev("EX")[id].name);
          expect(cuerpo(app)).toContain(D.rp_logs[id].length===1?"1 vez":D.rp_logs[id].length+" veces");
          expect(cuerpo(app)).not.toMatch(/undefined|NaN|null|Infinity/);
          app.$("#planov").classList.remove("show");app.ev("fichaCierra()");oye(app);}
        expect(app.foto()).toEqual(antes);}});

    test("la ficha y «Ver los N» leen rp_logs una sola vez",app=>{
      ir(app,F.dueno());const S=app.w.Storage.prototype,og=S.getItem;let n=0;
      const cuenta=fn=>{n=0;S.getItem=function(k){if(k==="rp_logs")n++;return og.apply(this,arguments);};try{fn();}finally{S.getItem=og;}return n;};
      expect(cuenta(()=>app.$("#ejHechos .vertodas").click())).toBe(1);oye(app);
      expect(cuenta(()=>fila(app,"press_banca_db").click())).toBe(1);expect(hoja(app)).toBe(true);});

    test("se cierra con «Cerrar», la X, Escape y el atrás: el foco vuelve a la fila y Progreso sigue donde estaba",async app=>{
      ir(app,F.dueno());app.$("#ejHechos .vertodas").click();oye(app);
      const f=fila(app,"press_banca_db");f.scrollIntoView({block:"center",behavior:"instant"});await app.espera(60);
      const y=app.w.scrollY;expect(y).toBeGreaterThan(200);
      const formas={cerrar:()=>app.$("#planov .ovpie button").click(),x:()=>app.$("#planov .ovhead .x").click(),
        escape:()=>app.doc.activeElement.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true})),
        atras:()=>app.w.history.back()};
      app.w.history.scrollRestoration="manual";
      try{for(const k of Object.keys(formas))await pasos(app,async n=>{f.click();oye(app);
        expect(app.doc.activeElement===app.$("#planTitle")).toBe(true);
        /* lo de debajo no se alcanza mientras tanto */
        expect([app.$(".app").inert,app.$("#nav").inert]).toEqual([true,true]);
        /* y si un arrastre mueve Progreso por debajo de la hoja, se deshace al
           cerrar, tambien donde el navegador no lo recuerda al volver atras */
        app.w.scrollTo({top:y-150,behavior:"instant"});expect(Math.abs(app.w.scrollY-y)).toBeGreaterThan(100);
        formas[k]();await cerrada(app);
        expect(app.activa()).toBe("progress");expect([app.$(".app").inert,app.$("#nav").inert]).toEqual([false,false]);
        expect(app.doc.activeElement===f).toBe(true);expect(Math.abs(app.w.scrollY-y)).toBeLessThan(2);oye(app);
        /* la ficha apilo una pagina y su cierre la quito */
        expect(n).toEqual({mas:1,menos:1});});}finally{app.w.history.scrollRestoration="auto";}});

    /* hasta v46 Escape solo cerraba la ficha; desde HU-59, cualquier hoja (las demas, en pruebas_accesibilidad.js) */
    test("Escape sin ninguna hoja abierta no hace nada, y en otra hoja la cierra a ella sola",async app=>{
      ir(app,F.dueno());const esc=()=>app.doc.body.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true}));
      esc();await app.espera(80);expect(app.activa()).toBe("progress");
      tab(app,"home");app.w.openPlan(0);oye(app);esc();await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja del plan");expect(app.activa()).toBe("home");});

    test("un toque doble en la fila abre una ficha, y en «Cerrar» no vuelve una pantalla más ni abre la de debajo",async app=>{
      ir(app,F.dueno());const f=filas(app)[0];await pasos(app,async n=>{
      f.click();f.click();expect(n.mas).toBe(1);
      app.$("#planov .ovpie button").click();expect(hoja(app)).toBe(true);   /* el segundo toque, que cae en la hoja recien abierta */
      oye(app);const b=app.$("#planov .ovpie button");
      b.click();b.click();app.w.closePlan();await cerrada(app);
      expect(n).toEqual({mas:1,menos:1});
      filas(app)[1].click();await app.espera(120);
      expect(app.activa()).toBe("progress");expect(hoja(app)).toBe(false);
      /* y pasado ese momento, la ficha se vuelve a abrir */
      oye(app);filas(app)[1].click();expect(hoja(app)).toBe(true);});});

    /* deudas: por encima de 12 repeticiones no se estima, y la curva las pintaba como 0 kg */
    test("«Fuerza est.»: una sesión de más de 12 repeticiones no baja la curva a cero, y se dice cuántas no salen",app=>{
      const L=[reg(20,[20,8]),reg(15,[16,15],[16,14]),reg(10,[20,10]),reg(2,[20,12])],e=(w,r)=>Math.round(w*(1+r/30)*10)/10,
        x=()=>txt(app.$("#planBody .exprog")),ve=l=>{ir(app,masa({press_banca_db:l},{rp_prefs:{goal:"masa",chartMetric:"e1rm"}}));abre(app,"press_banca_db");};
      ve(L);
      expect(app.w.exSeries("press_banca_db","e1rm").data).toEqual([{date:F.fecha(20),v:e(20,8)},{date:F.fecha(10),v:e(20,10)},{date:F.fecha(2),v:e(20,12)}]);
      expect(app.$$("#planBody .exprog svg text").map(txt)).not.toContain("0 kg");
      expect(x()).toContain("1 entreno no sale aquí: la fuerza se estima con series con peso de 12 repeticiones o menos.");
      expect(x()).toContain("4 entrenos");
      /* en las otras medidas salen todas y no hay nada que explicar */
      app.w.setMetric("press_banca_db","w");expect(app.w.exSeries("press_banca_db","w").data).toHaveLength(4);expect(x()).not.toContain("no sale");
      /* todas se estiman: sin aviso */
      ve([L[0],L[2]]);expect(x()).not.toContain("no sale");expect(!!app.$("#planBody .exprog svg")).toBe(true);
      /* con una sola estimada no hay curva, y con ninguna se dice por que */
      ve([L[0],L[1]]);expect(app.$("#planBody .exprog svg")).toBe(null);expect(x()).toContain("Registra otro entreno y aparecerá la curva.");expect(x()).toContain("1 entreno no sale aquí");
      ve([L[1],reg(5,[16,20])]);expect(app.$("#planBody .exprog svg")).toBe(null);
      expect(x()).toContain("Ningún entreno sale aquí: la fuerza se estima con series con peso de 12 repeticiones o menos.");
      expect(x()).not.toMatch(/Infinity|NaN|undefined|Récord/);expect(app.$$("#planBody .mchip")).toHaveLength(4);});
    test("una sola repetición se dice «1 rep», también en la curva",app=>{
      ir(app,masa({fondos_paralelas:[reg(20,[0,1]),reg(2,[0,3])]}));abre(app,"fondos_paralelas");
      expect(app.w.fmtSet({w:0,reps:1},"fondos_paralelas")).toBe("1 rep");
      expect(app.$$("#planBody .exprog svg text").map(txt).filter(t=>/rep/.test(t))).toEqual(["3 reps","1 rep"]);
      ir(app,masa({fondos_paralelas:[reg(20,[0,1])]}));abre(app,"fondos_paralelas");
      expect(txt(app.$("#planBody .exprog"))).toContain("Récord 1 rep ·");expect(cuerpo(app)).not.toMatch(/\b1 reps/);});
    test("otra medida en la curva: el foco sigue en su chip y, al cerrar, las mini curvas van con ella",async app=>{
      ir(app,masa({press_banca_db:[reg(20,[20,8]),reg(10,[20,10]),reg(2,[20,12])]}));
      const mini=()=>fila(app,"press_banca_db").querySelector(".spk").innerHTML,antes=mini();
      abre(app,"press_banca_db");const c=app.$$("#planBody .mchip").find(x=>txt(x)==="Reps");c.focus();c.click();
      const on=app.$("#planBody .mchip.on");expect(txt(on)).toBe("Reps");expect(app.doc.activeElement===on).toBe(true);
      expect(txt(app.$("#planBody .exprog"))).toContain("Récord 12 reps");
      await cierra(app);expect(mini()===antes).toBe(false);
      expect(app.doc.activeElement===fila(app,"press_banca_db")).toBe(true);
      expect(app.leer("rp_prefs")).toEqual({goal:"masa",chartMetric:"reps"});});
  });

  /* HU-48: un periodo para todas las curvas, en rp_prefs.chartRange */
  escenario("Curvas · 3 meses, 1 año o todo (HU-48)",F.dueno,()=>{
    const PB="press_banca_db",NOM=["3 m","1 año","Todo"],caja=(app,s)=>app.$(s),
      bot=(app,s)=>app.$$(s+" .rango .mchip"),marcado=(app,s)=>bot(app,s).map(b=>b.getAttribute("aria-pressed")).join(),
      puntos=(app,s)=>app.$$(s+' svg[aria-label^="Curva de evolución"] polyline').map(p=>p.getAttribute("points").trim().split(/\s+/).length)[0]||0,
      fechas=(app,s)=>app.$$(s+" svg text").slice(-2).map(txt),dia=n=>{const p=F.fecha(n).split("-");return +p[2]+"/"+(+p[1])+(p[0]===F.fecha(0).slice(0,4)?"":"/"+p[0].slice(2));},
      L=()=>({[PB]:[reg(500,[14,10]),reg(200,[16,10]),reg(150,[18,10]),reg(40,[20,10]),reg(20,[21,10]),reg(2,[22,10])]});
    const pesos=l=>l.map(([n,kg])=>({date:F.fecha(n),kg:kg}));
    /* tres pesajes seguidos cada vez: la media de 7 dias sale del tercero */
    const BW=()=>pesos([].concat(...[420,300,200,120,60,50,40,30,20,10,0].map((n,i)=>[[n+2,70+i],[n+1,70+i],[n,70+i]])));

    test("la ficha: por defecto 3 m, y con cada uno se ve lo suyo; el récord no cambia y el cambio es el de lo que se ve",async app=>{
      ir(app,masa(L()));abre(app,PB);const s="#planBody";
      expect(bot(app,s).map(txt)).toEqual(NOM);expect(marcado(app,s)).toBe("true,false,false");expect(caja(app,s+" .rango").getAttribute("role")).toBe("group");
      const ve=()=>[puntos(app,s),fechas(app,s),txt(app.$(s+" .delta"))],rec=()=>txt(app.$(s+" .exprog .cs"));
      expect(ve()).toEqual([3,[dia(40),dia(2)],"↑ +2"]);const r=rec();expect(r).toContain("Récord 22 kg");expect(r).toContain("6 entrenos");
      bot(app,s)[1].click();expect(ve()).toEqual([5,[dia(200),dia(2)],"↑ +6"]);expect(marcado(app,s)).toBe("false,true,false");expect(app.leer("rp_prefs").chartRange).toBe("1a");
      bot(app,s)[2].click();expect(ve()).toEqual([6,[dia(500),dia(2)],"↑ +8"]);expect(marcado(app,s)).toBe("false,false,true");expect(app.leer("rp_prefs").chartRange).toBe("todo");
      expect(rec()).toBe(r);
      /* lo de fuera no se pinta, pero sigue ahi */
      bot(app,s)[0].click();expect(app.leer("rp_logs")[PB]).toHaveLength(6);await cierra(app);});
    test("sin nada en el periodo, o con una sola sesión, lo dice y deja elegir otro",async app=>{
      const s="#planBody",aviso=()=>txt(app.$(s+" .exprog .exempty"));
      ir(app,masa({[PB]:[reg(300,[20,10]),reg(200,[22,10])]}));abre(app,PB);
      expect([aviso(),puntos(app,s),!!app.$(s+" .delta")]).toEqual(["Nada en los últimos 3 meses. Elige un periodo más largo para ver lo anterior.",0,false]);
      bot(app,s)[1].click();expect([aviso(),puntos(app,s)]).toEqual(["",2]);await cierra(app);
      ir(app,masa({[PB]:[reg(500,[20,10]),reg(2,[22,10])]},{rp_prefs:{goal:"masa",chartRange:"1a"}}));abre(app,PB);
      expect(aviso()).toBe("Solo un entreno en el último año. Elige un periodo más largo para ver lo anterior.");await cierra(app);
      /* con una sesion en total no hay curva que elegir */
      ir(app,masa({[PB]:[reg(2,[22,10])]}));abre(app,PB);expect(bot(app,s)).toHaveLength(0);expect(aviso()).toBe("Registra otro entreno y aparecerá la curva.");await cierra(app);});
    test("la ficha y el peso corporal comparten el periodo: elegir en una cambia la otra, y lo tecleado en el peso no se pierde",async app=>{
      ir(app,masa(L(),{rp_bw:BW()}),"cuerpo");const p="#bwcurva";
      expect([marcado(app,p),puntos(app,p),fechas(app,p)]).toEqual(["true,false,false",7,[dia(60),dia(0)]]);
      app.$("#bwin").value="71.5";bot(app,p)[1].focus();bot(app,p)[1].click();
      expect([marcado(app,p),puntos(app,p)]).toEqual(["false,true,false",10]);expect(app.doc.activeElement===bot(app,p)[1]).toBe(true);expect(app.$("#bwin").value).toBe("71.5");
      app.progreso("ejercicios");abre(app,PB);expect(marcado(app,"#planBody")).toBe("false,true,false");
      const c=bot(app,"#planBody")[2];c.focus();c.click();
      expect(app.doc.activeElement===bot(app,"#planBody")[2]).toBe(true);await cierra(app);
      app.progreso("cuerpo");expect([marcado(app,p),puntos(app,p),fechas(app,p)]).toEqual(["false,false,true",11,[dia(420),dia(0)]]);
      expect(app.leer("rp_bw")).toEqual(BW());});
    test("el peso: la media de 7 días de cada pesaje, y con más de 60 puntos uno por semana",app=>{
      const l=[];for(let n=80;n>=0;n--)l.push([n,70+((n*7)%10)/10]);ir(app,masa({},{rp_bw:pesos(l)}),"cuerpo");
      const n=puntos(app,"#bwcurva");expect(n>=11&&n<=13).toBe(true);expect(txt(app.$("#bwcurva"))).toContain("Un punto por semana: el más alto.");
      ir(app,masa({},{rp_bw:pesos(l.slice(-50))}),"cuerpo");expect(puntos(app,"#bwcurva")).toBe(48);expect(txt(app.$("#bwcurva"))).not.toContain("por semana");
      /* todas las medias de estos diez dias son la misma cifra: 70 y 73 a partes iguales no salen nunca sueltas */
      const y=app.w.curvaPeso(pesos([[3,70],[2,71],[1,72],[0,73]]).map(x=>x));expect(y).toContain("71,5 kg");expect(y).toContain("71 kg");expect(y).not.toContain("73 kg");
      /* con pocos pesajes no hay curva, ni botones */
      ir(app,masa({},{rp_bw:pesos([[1,70],[0,71]])}),"cuerpo");expect(!!app.$("#bwcurva")).toBe(false);});
    test("en el guiado es la misma curva, y el foco sigue en su botón",app=>{
      ir(app,masa(L()));app.w.openRoutine("gym_empuje");app.w.startRoutine(PB);app.abreMas().querySelector(".last.tap").click();const s="#masBody #gchart";
      expect([marcado(app,s),puntos(app,s)]).toEqual(["true,false,false",3]);bot(app,s)[2].focus();bot(app,s)[2].click();
      expect([marcado(app,s),puntos(app,s)]).toEqual(["false,false,true",6]);expect(app.doc.activeElement===bot(app,s)[2]).toBe(true);
      const m=app.$(s+" .mchip");m.focus();m.click();expect(app.doc.activeElement===app.$(s+" .mchip.on")).toBe(true);app.reiniciarMemoria();});
    test("cada botón tiene 44 px para el dedo, sin pisar los de la medida",async app=>{
      ir(app,masa(L()));app.frame.style.width="320px";
      try{await app.espera(40);abre(app,PB);app.$("#planov .ovcard").getAnimations().forEach(a=>a.finish());const f=app.$("#planBody .rango");f.scrollIntoView({block:"center",behavior:"instant"});
        const toca=(b,dy)=>{const r=b.getBoundingClientRect();return app.doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2+dy)===b;};
        const met=app.$$("#planBody .mchips:not(.rango) .mchip"),abajo=Math.max(...met.map(b=>b.getBoundingClientRect().bottom));
        bot(app,"#planBody").forEach(b=>{expect([txt(b),toca(b,-21),toca(b,21),b.getBoundingClientRect().width>=43.9]).toEqual([txt(b),true,true,true]);});
        met.filter(b=>b.getBoundingClientRect().bottom===abajo).forEach(b=>expect([txt(b),toca(b,21)]).toEqual([txt(b),true]));
      }finally{app.frame.style.width="";}
      await cierra(app);});
    test("con datos de v35, sin chartRange, no se escribe nada al mirar; la copia lo conserva, y uno raro no rompe la curva",async app=>{
      for(const juego of [F.dueno,F.madre]){const D=juego();expect("chartRange" in D.rp_prefs).toBe(false);ir(app,D);const antes=app.foto();
        const id=Object.keys(D.rp_logs).find(x=>conSeries(D.rp_logs[x]).length>2);abre(app,id);
        expect(marcado(app,"#planBody")).toBe("true,false,false");expect(cuerpo(app)).not.toMatch(/undefined|NaN|null|Infinity/);expect(app.foto()).toEqual(antes);await cierra(app);}
      for(const r of [7,"<img src=x>",{a:1}]){ir(app,masa(L(),{rp_prefs:{goal:"masa",chartRange:r},rp_bw:BW()}));abre(app,PB);
        expect([marcado(app,"#planBody"),app.$$("#planBody img").length]).toEqual(["true,false,false",0]);await cierra(app);
        app.progreso("cuerpo");expect(marcado(app,"#bwcurva")).toBe("true,false,false");}});
  });

  escenario("Ficha · 320 px con la letra al 200 % (HU-30)",F.dueno,()=>{
    /* nada de dentro sale de su caja ni queda recortado: vale con cualquier fuente */
    const sale=(caja,raiz)=>Array.from(raiz.querySelectorAll("*")).filter(e=>!e.closest("svg")&&e.getClientRects().length).filter(e=>{
      const r=e.getBoundingClientRect(),c=caja.getBoundingClientRect();
      return r.right>c.right+1||r.left<c.left-1||(e.scrollWidth>e.clientWidth+1&&e.clientWidth>0);}).map(e=>e.className+": "+txt(e).slice(0,40));
    ["masa","salud"].forEach(g=>test("la lista y la ficha caben enteras ("+g+")",async app=>{
      const D=F.dueno();D.rp_prefs=Object.assign({},D.rp_prefs,{goal:g});ir(app,D);
      app.frame.style.width="320px";app.doc.documentElement.style.fontSize="200%";
      try{await app.espera(40);app.$("#ejHechos .vertodas").click();oye(app);
        expect(sale(app.$("#ejHechos"),app.$("#ejHechos"))).toEqual([]);
        filas(app).forEach(f=>{expect(f.getBoundingClientRect().height).toBeGreaterThan(43.9);
          /* la flecha no pisa el texto */
          const x=f.querySelector(".ir").getBoundingClientRect().left;
          Array.from(f.children).filter(h=>!h.classList.contains("ir")).forEach(h=>expect(h.getBoundingClientRect().right).toBeLessThan(x+1));});
        for(const id of ["press_banca_db","caminadora","u_l8k2x1"]){fila(app,id).click();
          expect(sale(app.$("#planov .ovcard"),app.$("#planBody"))).toEqual([]);
          expect(app.$("#planov .ovcard").scrollWidth).toBeLessThan(app.$("#planov .ovcard").clientWidth+1);await cierra(app);}
      }finally{app.frame.style.width="400px";app.doc.documentElement.style.fontSize="";}}));
  });
})();
