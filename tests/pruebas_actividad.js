/* HU-26 · Paseos y otras actividades hechas fuera de la app.
   Se anotan en el Calendario con sus minutos, van en su propia clave (rp_act) y
   solo suman minutos a la semana: ni sesiones, ni racha, ni series, ni records,
   ni propuesta de peso. */
(function(){
  const F=Fixtures;
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const hoja=app=>app.$("#planov").classList.contains("show");
  const cierra=async app=>{await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
    /* lo que se toca despues es otro toque, no el segundo de uno doble (sordo) */
    app.ev("typeof sordoT!=='undefined'&&(sordoT=-Infinity)");};
  const aviso=app=>app.$("#toast").classList.contains("show")?app.texto("#toast"):"";
  const deshacer=app=>app.$("#toast.show .tact");
  const boton=(app,raiz,t)=>app.$$(raiz+" button").find(b=>txt(b)===t);
  /* la app con estos datos, en Calendario y sin nada en memoria */
  function enCal(app,datos){app.reiniciarMemoria();app.sembrar(datos);app.ev("calY=null;calM=null;calSel=null");
    app.$("#toast").classList.remove("show");tab(app,"history");}
  function abre(app,dia){app.w.calPick(dia);boton(app,"#histBody","Registrar actividad").click();expect(hoja(app)).toBe(true);}
  /* lo que hace la persona: elegir, escribir los minutos y guardar */
  function rellena(app,tipo,min,intensa){boton(app,"#planBody",tipo).click();app.$("#actMin").value=min;
    if(intensa)boton(app,"#planBody","Me costaba").click();}
  const guarda=app=>boton(app,"#planBody","Guardar").click();
  async function registra(app,dia,tipo,min,intensa){abre(app,dia);rellena(app,tipo,min,intensa);guarda(app);await cierra(app);}
  const act=(n,tipo,min,o)=>Object.assign({date:F.fecha(n),tipo:tipo,min:min,t:1e12-n*1000},o||{});
  const sin=(o,k)=>{const x=Object.assign({},o);delete x[k];return x;};
  async function exportar(app){const n=app.w.__descargas.length;app.w.exportData();
    await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
    return app.w.__descargas[n].texto;}
  const elige=(app,texto)=>app.w.importData({files:[new app.w.File([texto],"copia.json")],value:"copia.json"});
  const preguntando=app=>hoja(app)&&app.texto("#planTitle")==="Restaurar una copia";

  escenario("Actividad · se guarda (HU-26)",F.dueno,()=>{
    test("registrarla guarda {date, tipo, min, int?, t} en rp_act y no toca ninguna otra clave",async app=>{
      enCal(app,F.dueno);const antes=app.foto();
      await registra(app,F.fecha(0),"Caminar","40");
      let l=app.leer("rp_act");expect(l).toHaveLength(1);
      expect(Object.keys(l[0]).sort()).toEqual(["date","min","t","tipo"]);
      expect(sin(l[0],"t")).toEqual({date:F.fecha(0),tipo:"caminar",min:40});
      expect(Number.isInteger(l[0].t)).toBe(true);
      await registra(app,F.fecha(3),"Bici","25",true);
      l=app.leer("rp_act");expect(l).toHaveLength(2);
      expect(sin(l[1],"t")).toEqual({date:F.fecha(3),tipo:"bici",min:25,int:"intensa"});
      expect(l[0].t!==l[1].t).toBe(true);
      ["rp_history","rp_logs","rp_streak"].forEach(k=>expect(app.foto()[k]).toBe(antes[k]));
      expect(sin(app.foto(),"rp_act")).toEqual(antes);});
    test("la hoja dice el día, viene en «Caminar» sin intensidad, y cada tipo se guarda con el suyo",async app=>{
      enCal(app,{});abre(app,F.fecha(1));
      expect(app.texto("#planTitle")).toBe("Registrar actividad");
      expect(app.texto("#planBody").toLowerCase()).toContain(app.w.diaLargo(F.fecha(1)));
      const on=()=>app.$$('#planBody [aria-pressed="true"]').map(txt);
      expect(on()).toEqual(["Caminar","Sí"]);expect(app.$("#actMin").value).toBe("");
      app.w.closePlan();await cierra(app);expect(app.leer("rp_act")).toBe(null);
      for(const [t,k] of [["Caminar","caminar"],["Bici","bici"],["Natación","natacion"],["Baile","baile"],["Yoga","yoga"],["Otra actividad","otra"]]){
        await registra(app,F.fecha(0),t,"30");expect(app.leer("rp_act")[0].tipo).toBe(k);}
      /* los atajos escriben el campo */
      abre(app,F.fecha(0));boton(app,"#planBody","45").click();expect(app.$("#actMin").value).toBe("45");
      app.w.closePlan();await cierra(app);});
    test("los minutos fuera de 5 a 300 (o que no son enteros) no se guardan: avisa y deja la hoja como estaba",async app=>{
      enCal(app,F.dueno);const antes=app.foto();abre(app,F.fecha(0));
      const err=app.$("#actErr");expect(txt(err)).toBe("");expect(err.getAttribute("role")).toBe("alert");
      for(const v of ["","0","4","-10","301","1000","40.5"]){err.textContent="";
        rellena(app,"Baile",v);guarda(app);
        expect(txt(err)).toContain("de 5 a 300");expect(err.offsetHeight).toBeGreaterThan(0);expect(hoja(app)).toBe(true);
        expect(aviso(app)).toBe("");   /* un aviso flotante taparia «Guardar» */
        expect(app.doc.activeElement===app.$("#actMin")).toBe(true);
        expect(app.foto()).toEqual(antes);}
      expect(app.$$('#planBody [aria-pressed="true"]').map(txt)).toEqual(["Baile","Sí"]);
      expect(app.$("#actMin").getAttribute("aria-invalid")).toBe("true");
      boton(app,"#planBody","30").click();expect(txt(err)).toBe("");expect(app.$("#actMin").hasAttribute("aria-invalid")).toBe(false);
      app.w.closePlan();await cierra(app);
      await registra(app,F.fecha(0),"Caminar","5");await registra(app,F.fecha(0),"Caminar","300");
      expect(app.leer("rp_act").map(x=>x.min)).toEqual([300,5]);});
    test("el tope conserva lo más reciente, y lo que no cabría en él no se da por guardado",async app=>{
      const M=app.ev("ACTMAX");expect(M>=1000).toBe(true);
      const l=[];for(let i=0;i<M;i++)l.push(act(1+Math.floor(i/2),"caminar",30,{t:9e11-i}));
      enCal(app,{rp_act:l});await registra(app,F.fecha(0),"Yoga","50");
      let g=app.leer("rp_act");expect(g).toHaveLength(M);
      expect(sin(g[0],"t")).toEqual({date:F.fecha(0),tipo:"yoga",min:50});
      expect(g.slice(1)).toEqual(l.slice(0,M-1));
      /* mas vieja que todas las que caben */
      const f=app.foto();expect(app.w.addAct(F.fecha(M),"caminar",30)).toBe(false);expect(app.foto()).toEqual(f);});
    test("van de la más nueva a la más vieja, se anoten en el orden que se anoten",async app=>{
      enCal(app,{});
      for(const [n,m] of [[4,10],[0,20],[9,30],[4,40]])await registra(app,F.fecha(n),"Caminar",String(m));
      expect(app.leer("rp_act").map(x=>[x.date,x.min])).toEqual([[F.fecha(0),20],[F.fecha(4),40],[F.fecha(4),10],[F.fecha(9),30]]);});
    test("un día que no ha llegado o una fecha que no existe no se registran",app=>{
      enCal(app,{});const f=app.foto();
      app.w.calPick(F.fecha(-1));expect(!!boton(app,"#histBody","Registrar actividad")).toBe(false);
      app.w.openActLog();expect(hoja(app)).toBe(false);
      [F.fecha(-1),"2026-02-30","ayer","",null,undefined].forEach(d=>expect(app.w.addAct(d,"caminar",30)).toBe(false));
      expect(app.foto()).toEqual(f);});
    test("se confirma con «Registrada» y «Deshacer», que deja todo byte a byte; dos toques en «Guardar» anotan una",async app=>{
      enCal(app,Object.assign(F.dueno(),{rp_act:[act(2,"baile",60)]}));const antes=app.foto();
      abre(app,F.fecha(1));rellena(app,"Caminar","30");const b=boton(app,"#planBody","Guardar");b.click();b.click();await cierra(app);
      expect(app.leer("rp_act")).toHaveLength(2);expect(aviso(app)).toBe("RegistradaDeshacer");
      deshacer(app).focus();deshacer(app).click();
      expect(app.foto()).toEqual(antes);expect(aviso(app)).toBe("Registro quitado");
      expect(txt(app.doc.activeElement)).toBe("Registrar actividad");
      expect(app.activa()).toBe("history");});
    test("si no cupo no lo confirma: avisa y no queda nada a medias",async app=>{
      enCal(app,F.dueno);const antes=app.foto(),S=app.w.Storage.prototype,orig=S.setItem;
      S.setItem=function(k,v){if(k==="rp_act")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{await registra(app,F.fecha(1),"Caminar","30");}finally{S.setItem=orig;}
      expect(aviso(app)).toContain("no quedó registrada");expect(!!deshacer(app)).toBe(false);
      expect(app.foto()).toEqual(antes);});
    test("lo dañado o de otra forma no rompe ninguna pantalla, no suma y no se pierde al anotar otra",async app=>{
      const malas=[null,5,"x",[],{},{date:"2026-02-30",tipo:"caminar",min:30,t:1},{date:F.fecha(0),tipo:"caminar",min:9999,t:2},
        {date:F.fecha(0),tipo:"caminar",min:"40",t:3},{date:F.fecha(0),tipo:"caminar",t:4},{date:5,min:30}],
        rara={date:F.fecha(0),tipo:"<b>remar</b>",min:20,t:5,nuevo:"campo de otra versión"};
      enCal(app,Object.assign(F.madre(),{rp_act:malas.concat([rara])}));
      ["home","history","progress","settings"].forEach(v=>{tab(app,v);if(v==="progress")app.progresoEntero();});
      expect(app.w.loadAct()).toEqual([rara]);
      tab(app,"history");expect(app.$$("#histBody .actblock .nm").map(txt)).toEqual(["Otra actividad"]);
      await registra(app,F.fecha(0),"Caminar","30");
      const l=app.leer("rp_act");expect(l).toHaveLength(malas.length+2);
      malas.concat([rara]).forEach(x=>expect(l.some(y=>JSON.stringify(y)===JSON.stringify(x))).toBe(true));
      /* y con la clave entera rota, como sin ella */
      ['{"a":1}',"{roto",'"x"',"7"].forEach(c=>{app.sembrar({__crudo:{rp_act:c}});expect(app.w.loadAct()).toEqual([]);
        ["home","history","progress","settings"].forEach(v=>{tab(app,v);if(v==="progress")app.progresoEntero();});});});
  });

  escenario("Actividad · copia de seguridad y borrado (HU-26)",()=>Object.assign(F.madre(),{rp_act:[act(0,"caminar",40),act(2,"bici",25,{int:"intensa"})]}),()=>{
    test("exportar → importar conserva rp_act, y «Borrar todos mis datos» la elimina",async app=>{
      const antes=app.foto(),t=await exportar(app);
      expect(JSON.parse(t).store.rp_act).toBe(antes.rp_act);
      app.w.__respuestaConfirm=true;app.w.wipe();app.w.__respuestaConfirm=false;
      expect(app.leer("rp_act")).toBe(null);expect(app.claves().filter(k=>k!=="rp_schema"&&k!=="rp_weekgoal")).toEqual([]);
      localStorage.clear();const r=app.cargo();elige(app,t);await r;await app.listo();
      expect(app.foto().rp_act).toBe(antes.rp_act);
      expect(app.w.loadAct()).toHaveLength(2);
      expect(sin(app.foto(),"rp_lastexport")).toEqual(sin(antes,"rp_lastexport"));});
    test("restaurar una copia de v35 a v38, sin rp_act, dice las actividades que se borran, y entra igual",async app=>{
      const D=F.madre();app.sembrar(Object.assign(F.madre(),{rp_act:[act(0,"caminar",40),act(2,"bici",25)]}));
      const vieja=JSON.stringify({_app:"rutina-postura",store:Object.fromEntries(Object.keys(D).map(k=>[k,JSON.stringify(D[k])]))});
      elige(app,vieja);await app.hasta(()=>preguntando(app),3000,"la hoja de importar");
      expect(app.texto("#planBody")).toContain("Actividades anotadas: 2 aquí y ninguna en la copia.");
      expect(app.$$("#planBody .copiamenos:not(.copiamedias)").map(txt)).toEqual(["La copia trae 2 actividades menos"]);
      expect(app.$$("#planBody .copiamedias")).toHaveLength(1);   /* la que este juego tiene a medias */
      const r=app.cargo();boton(app,"#planBody","Reemplazar con la copia").click();await r;await app.listo();
      expect(app.leer("rp_act")).toBe(null);expect(app.leer("rp_history")).toEqual(D.rp_history);
      ["home","history","progress","settings"].forEach(v=>{tab(app,v);if(v==="progress")app.progresoEntero();});});
    test("con una rutina a medias y actividades, la hoja dice las dos cosas que se pierden",async app=>{
      app.sembrar(Object.assign(F.aMedias(),{rp_act:[act(0,"caminar",40)]}));app.reiniciarMemoria();
      elige(app,JSON.stringify({store:{rp_history:JSON.stringify(F.aMedias().rp_history)}}));await app.hasta(()=>preguntando(app),3000,"la hoja de importar");
      const m=app.$$("#planBody .copiamenos").map(txt);expect(m).toHaveLength(2);
      expect(m[0]).toBe("La copia trae 1 actividad menos");expect(m[1]).toContain("También se pierde Empuje, que tienes a medias");
      app.w.closePlan();await cierra(app);app.reiniciarMemoria();});
    test("sin actividades en ningún lado, la hoja de restaurar no las nombra; con más en la copia, dice cuántas entran",async app=>{
      const abreHoja=async(aqui,copia)=>{app.sembrar(aqui);elige(app,JSON.stringify({store:copia}));
        await app.hasta(()=>preguntando(app),3000,"la hoja de importar");const t=app.texto("#planBody"),m=app.$$("#planBody .copiamenos").map(txt);
        app.w.closePlan();await cierra(app);return [t,m];};
      let [t,m]=await abreHoja(F.madre(),{rp_history:"[]"});expect(t).not.toContain("ctividad");
      [t,m]=await abreHoja({rp_bw:[]},{rp_history:"[]",rp_act:JSON.stringify([act(0,"yoga",30)])});
      expect(t).toContain("Actividades anotadas: ninguna aquí y 1 en la copia.");expect(m).toEqual([]);});
    test("una copia con rp_act de otra forma se rechaza entera",async app=>{
      app.sembrar(F.madre);const antes=app.foto();elige(app,JSON.stringify({store:{rp_act:'{"a":1}'}}));
      await app.hasta(()=>app.texto("#toast").indexOf("no es una copia válida")>=0,3000,"el aviso");
      expect(app.foto()).toEqual(antes);});
  });

  /* todo lo que sale de las sesiones, con la app tal cual */
  const calculos=app=>{const w=app.w;return {sem:w.weekStats(),porSemana:w.gymSessionsByWeek(),adh:w.adherence(),
    mus:w.muscleSets(w.weekStart(3),w.today()),racha:w.recalcStreak(),pr:w.prFeed(70),postura:w.posturaSemana(),mes:w.monthSummary(w.histRows(),w.loadLogs()),
    hora:w.horaHabitual(),sug:w.suggestion(),llenar:w.rutinaParaLlenar(),idx:w.strengthIdx(null),est:w.stalled(),rutinas:w.rutinasDelTelefono(),
    objetivos:["gym_empuje","gym_tiron","salud_fuerza_a","salud_fuerza_b"].map(k=>w.effList(k).map(id=>w.todayTarget(id,k)))};};
  /* el resumen de la semana pasada (HU-29): sus minutos si las suman, como los de
     Progreso; todo lo demas sale igual. Sin nada hecho, el resumen es a ceros */
  const lunesPasado=app=>app.w.masDias(app.w.wkKey(new app.w.Date()),-7);
  const recapSinMin=app=>{const r=app.w.weekRecap(lunesPasado(app))||{hechas:0,sesiones:0,postura:0,kg:0,series:0,records:0,musculo:null};
    return ["hechas","sesiones","postura","kg","series","dSeries","records","dRecords","musculo","peso"].map(k=>[k,r[k]==null?null:r[k]]);};
  escenario("Actividad · no es una sesión (HU-26)",F.vacio,()=>{
    [["dueño",F.dueno],["madre",F.madre],["dos años",F.dosAnos],["sin datos",F.vacio]].forEach(([nombre,juego])=>{
      test("semana, racha, adherencia, series por músculo, récords y propuesta dan lo mismo con y sin actividades ("+nombre+")",app=>{
        /* con la copia al dia: ese aviso si cuenta las actividades */
        const base=()=>Object.assign(juego(),{rp_lastexport:F.fecha(0)});
        app.sembrar(base);const a=calculos(app),fa=app.foto(),ra=recapSinMin(app);
        const D=base();D.rp_act=[];for(let i=0;i<60;i++)D.rp_act.push(act(i,i%2?"caminar":"bici",60,i%3?{}:{int:"intensa"}));
        app.sembrar(D);const b=calculos(app);
        Object.keys(a).forEach(k=>expect({[k]:b[k]}).toEqual({[k]:a[k]}));
        expect(sin(app.foto(),"rp_act")).toEqual(fa);
        expect(recapSinMin(app)).toEqual(ra);
        /* y las demas pantallas, letra por letra, con ese resumen ya cerrado */
        const pinta=()=>{app.w.prefSet("weekRecap",lunesPasado(app));tab(app,"home");expect(app.texto("#recapCard")).toBe("");const h=app.texto("#home");app.ajuste("datos");return h+app.texto("#dataInfo");};
        const con=pinta();app.sembrar(base);expect(pinta()).toBe(con);});});
  });

  /* ---- los minutos de la semana ---- */
  /* miercoles 14 de octubre de 2026, 12:30 en Madrid; la semana empezo el 12 */
  const ZONA="Europe/Madrid",MIE="2026-10-14T10:30:00Z",
    sesion=(key,dia,dur)=>{const d=dia.split("-");return {key:key,name:key,iso:dia+"T08:00:00Z",day:"",date:d[2]+"/"+d[1]+"/"+d[0],time:"10:00",
      sets:10,vol:100,exDone:8,exTotal:10,dur:dur,ids:[]};},
    A=(date,min,int)=>Object.assign({date:date,tipo:"caminar",min:min,t:Date.parse(date)+min},int?{int:"intensa"}:{}),
    PLAN=["salud_fuerza_a",null,"salud_fuerza_b",null,"salud_equilibrio",null,"rest"],
    /* 95 minutos de rutinas: 40 + 35 de fuerza y 20 de postura */
    H=[sesion("salud_fuerza_b","2026-10-14",35),sesion("postura_movilidad","2026-10-13",20),sesion("salud_fuerza_a","2026-10-12",40),sesion("salud_equilibrio","2026-10-11",33)],
    datos=(goal,acts,h)=>Object.assign({rp_prefs:{goal:goal},rp_plan:PLAN,rp_history:h||H},acts?{rp_act:acts}:{}),
    hero=app=>{const [t,...l]=[...app.$("#progBody .heroP .hsem").children].map(txt);return t+": "+l.join(" · ");},subs=app=>app.$$("#progBody .heroP .hsub").map(txt),
    constancia=app=>txt(app.$("#pgConstancia"));
  escenario("Actividad · minutos de la semana (HU-26)",F.vacio,()=>{
    const pinta=(app,D)=>{app.sembrar(D);app.w.renderProgress();};
    test("en salud, la tarjeta de la semana suma rutinas y actividades una sola vez, y el texto dice de dónde sale",async app=>{
      await app.enZona(ZONA,()=>{
        pinta(app,datos("salud",[A("2026-10-14",40)]));
        expect(hero(app)).toBe("Esta semana: 2 de 3 entrenos · 135 de 150 minutos");
        expect(subs(app)).toEqual(["Postura y cuello suman minutos; la meta cuenta los entrenos de fuerza.",
          "40 minutos son de actividades que anotaste: suman minutos, no entrenos.",
          "La OMS recomienda 150 minutos de actividad moderada a la semana."]);
        /* sin anotar nada: se dice donde se anota, y ya no que no se puede */
        pinta(app,datos("salud"));
        expect(hero(app)).toBe("Esta semana: 2 de 3 entrenos · 95 de 150 minutos");
        expect(subs(app).slice(-1)[0]).toBe("La OMS recomienda 150 minutos de actividad moderada a la semana. Caminar a buen paso también suma: anótalo en Calendario, con «Registrar actividad».");
        expect(app.texto("#progBody")).not.toContain("no se anote");
        /* solo un paseo y ninguna rutina */
        pinta(app,datos("salud",[A("2026-10-13",30)],[]));
        expect(hero(app)).toBe("Esta semana: 0 de 3 entrenos · 30 de 150 minutos");
        expect(subs(app)[0]).toBe("30 minutos son de actividades que anotaste: suman minutos, no entrenos.");},MIE);
      app.reiniciarMemoria();});
    test("la intensa cuenta doble y se dice; las de otra semana y las de mañana no entran",async app=>{
      await app.enZona(ZONA,()=>{
        const l=[A("2026-10-15",100),A("2026-10-14",10),A("2026-10-12",15,true),A("2026-10-11",200),A("2026-10-05",200,true)];
        const m=app.w.minutosSemana([],l);expect([m.ses,m.fuera,m.total]).toEqual([0,40,40]);
        pinta(app,datos("salud",l));
        expect(hero(app)).toBe("Esta semana: 2 de 3 entrenos · 135 de 150 minutos");
        expect(subs(app)[1]).toBe("40 minutos son de actividades que anotaste (las intensas cuentan doble): suman minutos, no entrenos.");},MIE);
      app.reiniciarMemoria();});
    test("en masa, Constancia dice «Actividad: 135 de 150 min…» solo si hay actividades anotadas; en salud va en la tarjeta de la semana",async app=>{
      await app.enZona(ZONA,()=>{
        pinta(app,datos("masa",[A("2026-10-14",10),A("2026-10-12",15,true)]));
        expect(constancia(app)).toContain("Actividad: 135 de 150 min esta semana (referencia OMS: 150 min moderados)");
        expect(constancia(app)).toContain("95 de tus rutinas y 40 de lo que anotaste (lo intenso cuenta doble)");
        /* solo lo de otra semana: la linea sigue, con lo de esta */
        pinta(app,datos("masa",[A("2026-10-05",200)]));
        expect(constancia(app)).toContain("Actividad: 95 de 150 min esta semana");
        /* sin ninguna, Progreso queda como siempre */
        pinta(app,datos("masa"));const limpio=app.$("#progBody").innerHTML;
        expect(constancia(app)).not.toContain("Actividad");expect(constancia(app)).not.toContain("actividad");
        pinta(app,datos("masa",[]));expect(app.$("#progBody").innerHTML).toBe(limpio);
        /* en salud el dato ya manda arriba: no se repite abajo */
        pinta(app,datos("salud",[A("2026-10-14",40)]));
        expect(constancia(app)).not.toContain("de 150 min");
        expect(txt(app.progresoEntero()).split("de 150").length).toBe(2);},MIE);
      app.reiniciarMemoria();});
    test("«Tu historial» y las sesiones partidas en un día no cambian con actividades, y los minutos se suman una vez",async app=>{
      await app.enZona(ZONA,()=>{
        const FA="salud_fuerza_a",b=app.w.routineBuckets(FA),ids=b.ent.concat(b.se).map(x=>x.id),m=Math.floor(ids.length/2),
          mitad=l=>Object.assign(sesion(FA,"2026-10-13",12),{exDone:l.length,exTotal:ids.length,exBase:ids.length,exBaseDone:l.length,ids:l}),
          h=[mitad(ids.slice(m)),mitad(ids.slice(0,m))],
          historial=()=>txt(app.$("#pgHistorial"));
        ["salud","masa"].forEach(g=>{
          pinta(app,datos(g,null,h));const antes=historial();expect(antes).toContain("2 entrenos de fuerza");
          pinta(app,datos(g,[A("2026-10-13",40),A("2026-10-13",20),A("2026-10-12",30)],h));expect(historial()).toBe(antes);});
        pinta(app,datos("salud",[A("2026-10-13",40)],h));
        expect(hero(app)).toBe("Esta semana: 1 de 3 entrenos · 64 de 150 minutos");
        expect(subs(app).join(" ")).not.toContain("a medias");
        /* solo actividades: no hay historial de sesiones que enseñar */
        pinta(app,datos("salud",[A("2026-10-13",40)],[]));expect(txt(app.progresoEntero())).not.toContain("Tu historial");},MIE);
      app.reiniciarMemoria();});
    test("un día sin medianoche (Santiago de Chile, 6 de septiembre) también vale como fecha",async app=>{
      await app.enZona("America/Santiago",()=>{app.sembrar({});
        expect(app.w.addAct("2026-09-06","caminar",30)).toBe(true);
        expect(app.w.loadAct()).toHaveLength(1);
        expect(app.w.minutosSemana([],app.w.loadAct()).total).toBe(30);},"2026-09-06T20:00:00Z");
      app.reiniciarMemoria();});
  });

  /* ---- lo que se ve ---- */
  const lum=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(x=>{x=x/255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);});
    return .2126*v[0]+.7152*v[1]+.0722*v[2];};
  const contraste=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  escenario("Actividad · calendario y mapa (HU-26)",F.vacio,()=>{
    test("el día enseña sus actividades y se quitan solo tras confirmar, sin tocar lo demás",async app=>{
      enCal(app,Object.assign(F.madre(),{rp_act:[act(1,"caminar",40),act(1,"bici",25,{int:"intensa",t:7}),act(5,"yoga",30)]}));
      const antes=app.foto();app.w.calPick(F.fecha(1));
      const filas=()=>app.$$("#histBody .actblock").map(b=>txt(b.querySelector(".nm"))+" · "+txt(b.querySelector(".dt")));
      expect(filas()).toEqual(["Caminar · 40 min","Bici · 25 min · intensa, cuenta 50"]);
      const quita=()=>Array.from(app.$$("#histBody .actblock")[1].querySelectorAll("button")).find(b=>txt(b)==="Quitar");
      const n=app.w.__dialogos.length;app.w.__respuestaConfirm=false;quita().click();
      expect(app.w.__dialogos.slice(n).map(x=>x.tipo)).toEqual(["confirm"]);expect(app.foto()).toEqual(antes);
      app.w.__respuestaConfirm=true;quita().click();app.w.__respuestaConfirm=false;
      expect(filas()).toEqual(["Caminar · 40 min"]);expect(app.leer("rp_act").map(x=>x.tipo)).toEqual(["caminar","yoga"]);
      expect(sin(app.foto(),"rp_act")).toEqual(sin(antes,"rp_act"));});
    test("con datos sin rp_act el Calendario sigue igual: dos entradas en la leyenda, ningún punto nuevo y nada escrito",app=>{
      [F.dueno,F.madre,F.vacio].forEach(j=>{enCal(app,j);const f=app.foto();
        app.w.calPick(F.fecha(0));app.w.calShift(-1);app.w.calShift(1);
        expect(app.$$("#histBody .callegend span").map(txt)).toEqual(["Postura y cuello","Fuerza"]);
        expect(app.$$("#histBody .cdot.a, #histBody .actblock")).toHaveLength(0);
        expect(app.texto("#histBody .calsum")).not.toContain("actividad");
        expect(app.foto()).toEqual(f);});});
    test("la actividad tiene su punto, su entrada en la leyenda y su cuenta en el mes, sin sumar sesiones",app=>{
      const D={rp_history:[],rp_act:[act(0,"caminar",40),act(0,"yoga",20)]};
      D.rp_history.push(Object.assign(F.conHoy(F.madre(),{hecha:["salud_fuerza_a","Casa — Fuerza A"]}).rp_history[0]));
      enCal(app,D);
      expect(app.texto("#histBody .calsum")).toMatch(/: 1 entreno de fuerza · 2 actividades$/);
      expect(app.$$("#histBody .callegend span").map(txt)).toEqual(["Postura y cuello","Fuerza","Actividad"]);
      const col=e=>app.w.getComputedStyle(e).backgroundColor,ley=app.$$("#histBody .callegend .cdot").map(col);
      expect(new Set(ley).size).toBe(3);
      expect(app.$$("#histBody .calcell.istoday .cdot").map(col)).toEqual([ley[1],ley[2]]);
      enCal(app,{rp_act:[act(0,"caminar",40)]});
      expect(app.texto("#histBody .calsum")).toMatch(/: 0 entrenos · 1 actividad$/);
      expect(app.$(".calcell.istoday").classList.contains("has")).toBe(true);});
    test("en el mapa de calor, el día con solo actividad va en su propio color; con entreno manda el entreno",app=>{
      const D={rp_history:[],rp_act:[act(0,"caminar",40),act(1,"caminar",40)]};
      D.rp_history.push(F.conHoy(F.madre(),{hecha:["salud_fuerza_a","Casa — Fuerza A"]}).rp_history[0]);
      app.sembrar(D);const t=app.w.heatCells().slice(-3).map(c=>c.t);expect(t).toEqual(["","a","g"]);
      tab(app,"progress");
      const col=s=>app.w.getComputedStyle(app.$("#progBody "+s)).backgroundColor;
      const cs=[".heat .h-a",".heat .h-g",".heat .h-n",".hleg.h-c"].map(col);expect(new Set(cs).size).toBe(4);
      expect(col(".hleg.h-a")).toBe(cs[0]);
      expect(app.texto("#progBody")).toContain("solo actividad");
      /* sin actividades la leyenda no la nombra */
      app.sembrar(sin(D,"rp_act"));tab(app,"history");tab(app,"progress");
      expect(!!app.$("#progBody .h-a")).toBe(false);expect(app.texto("#progBody")).not.toContain("solo actividad");});
    test("el color nuevo se ve en los dos temas: 3:1 el relleno con lo que tiene detrás y 4,5:1 el icono con su fondo",app=>{
      app.sembrar({rp_act:[act(0,"caminar",40),act(1,"caminar",40)]});const mal=[];
      ["light","dark"].forEach(t=>{app.doc.documentElement.setAttribute("data-theme",t);app.ev("calY=null;calM=null;calSel=null");tab(app,"history");
        const c=(s,p)=>app.w.getComputedStyle(app.$(s))[p||"backgroundColor"],mira=(q,a,b,min)=>{const r=contraste(a,b);if(r<min)mal.push(t+" "+q+" "+r.toFixed(2));};
        mira("punto",c("#histBody .cdot.a"),c("#histBody .cal"),3);
        mira("icono",c("#histBody .actblock .dot","color"),c("#histBody .actblock .dot"),4.5);
        tab(app,"progress");mira("mapa",c("#progBody .heat .h-a"),c("#progBody .chartcard"),3);mira("mapa, vacío",c("#progBody .heat .h-a"),c("#progBody .heat .h-n"),3);});
      app.w.applyTheme("auto");expect(mal).toEqual([]);});
    test("los dos botones del día y los de la hoja se tocan con 44 px sin pisarse, a 320 px",async app=>{
      const st=app.doc.createElement("style");st.textContent="*{scrollbar-width:none}";app.doc.head.appendChild(st);
      app.frame.style.width="320px";app.frame.style.height="568px";
      try{for(const pct of [100,130]){app.doc.documentElement.style.fontSize=pct+"%";enCal(app,{});await app.espera(300);
          const zona=b=>{const r=b.getBoundingClientRect(),h=Math.max(44,r.height),y=r.top+r.height/2;return {l:r.left,r:r.right,t:y-h/2,b:y+h/2,n:txt(b)};};
          const pisan=l=>{const m=[];l.forEach((a,i)=>l.slice(i+1).forEach(b=>{if(a.l<b.r-1&&b.l<a.r-1&&a.t<b.b-1&&b.t<a.b-1)m.push(a.n+" / "+b.n);}));return m;};
          const dos=app.$$("#histBody .calladd").map(zona);
          expect(dos.map(x=>x.n)).toEqual(["Registrar rutina","Registrar actividad"]);expect(pisan(dos)).toEqual([]);
          dos.forEach(x=>expect(x.l>=0&&x.r<=320).toBe(true));
          abre(app,F.fecha(0));await app.espera(50);const c=app.$("#planov .ovcard");c.scrollTop=c.scrollHeight;   /* «Guardar» va fijo abajo (HU-128): se mira donde la lista acaba */
          const l=app.$$("#planBody button").map(zona);expect(l.length).toBeGreaterThan(12);expect(pisan(l)).toEqual([]);
          app.w.closePlan();await cierra(app);}
      }finally{st.remove();app.frame.style.width="400px";app.frame.style.height="800px";app.doc.documentElement.style.fontSize="";}});
    test("un toque doble en «Guardar» no deshace ni pregunta por quitar lo guardado; un momento después, «Deshacer» funciona",async app=>{
      enCal(app,{});abre(app,F.fecha(0));rellena(app,"Caminar","30");guarda(app);
      await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
      const n=app.w.__dialogos.length;deshacer(app).click();
      boton(app,"#histBody .actblock","Quitar").click();
      expect(app.leer("rp_act")).toHaveLength(1);expect(app.w.__dialogos.length).toBe(n);expect(!!deshacer(app)).toBe(true);
      await app.espera(650);deshacer(app).click();expect(app.leer("rp_act")||[]).toEqual([]);});
    test("la actividad cuenta para el aviso de hacer una copia",app=>{
      const l=[0,1,2,3,4].map(d=>act(d,"caminar",30));
      app.sembrar({rp_act:l.slice(0,4)});expect(app.w.backupNag()).toBe("");
      app.sembrar({rp_act:l});expect(app.w.backupNag()).toContain("Aún no tienes copia de seguridad");
      app.sembrar({});});
    test("el día vacío no repite sus botones, y con lo que toca puesto no dice nada más (HU-115)",app=>{
      const pie=f=>{app.w.calPick(f);return app.$$("#calDay .empty").map(e=>e.textContent);};
      enCal(app,{});expect(pie(F.fecha(0))).toEqual(["Sin actividad este día."]);expect(app.$$("#calDay .calladd").map(b=>b.textContent.trim())).toEqual(["Registrar rutina","Registrar actividad"]);
      expect(pie(F.fecha(-2))).toEqual(["Todavía no ha llegado."]);
      enCal(app,{rp_plan:Array(7).fill("gym_empuje")});expect(pie(F.fecha(0))).toEqual([]);expect(app.texto("#calDay .tocablock")).toContain("Toca hoy");expect(pie(F.fecha(-2))).toEqual([]);app.sembrar({});});
    test("con el día vacío se dice cómo anotarlo, y quitar o cambiar de pestaña retira el «Deshacer»",async app=>{
      enCal(app,{});expect(app.texto("#calDay")).toContain("Sin actividad este día.");
      expect(app.texto("#calDay")).toContain("Registrar actividad");
      await registra(app,F.fecha(0),"Caminar","30");expect(app.texto("#calDay")).not.toContain("Sin actividad");
      app.w.__respuestaConfirm=true;boton(app,"#histBody .actblock","Quitar").click();app.w.__respuestaConfirm=false;
      expect(!!deshacer(app)).toBe(false);expect(app.leer("rp_act")).toEqual([]);
      const f=app.foto();app.w.calLogDeshace();expect(app.foto()).toEqual(f);
      expect(app.texto("#calDay")).toContain("Sin actividad este día.");});
  });
})();
