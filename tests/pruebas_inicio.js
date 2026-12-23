/* Sprint 3 · Inicio y confirmaciones.
   HU-64: «Empezar» empieza (de la tarjeta de hoy al primer ejercicio en un
   toque) y «Otra rutina hoy» cambia la tarjeta solo hoy (rp_hoy), sin tocar
   el plan de la semana.
   HU-67: recordatorio, copia y registro a mano que confirman lo hecho. */
(function(){
  const F=Fixtures;
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  const hoja=app=>app.$("#planov").classList.contains("show");
  const boton=(app,raiz,txt)=>app.$$(raiz+" button").find(b=>b.textContent.trim()===txt);
  const opciones=app=>app.$$("#planBody .planopt").map(o=>(/'([^']+)'/.exec(o.getAttribute("onclick"))||[])[1]);
  /* como tras mirar la hoja: el segundo toque de un toque doble no elige (sordo) */
  const opcion=(app,k)=>{app.ev("sordoT=-Infinity");return laOpcion(app,k);};
  const laOpcion=(app,k)=>app.$$("#planBody .planopt").find(o=>o.getAttribute("onclick").indexOf("'"+k+"'")>=0);
  const nombre=(app,k)=>app.ev("ROUTINES")[k].name;
  const titulo=app=>app.texto("#todayCard .tt");
  const cierra=async app=>{await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
    /* lo que se toca despues es otro toque, no el segundo de uno doble (sordo) */
    app.ev("typeof sordoT!=='undefined'&&(sordoT=-Infinity)");};
  async function atras(app,v){app.w.history.back();await app.hasta(()=>app.activa()===v,3000,"volver a "+v);}
  /* la app con estos datos, en Inicio y sin nada en memoria */
  function pon(app,datos){app.reiniciarMemoria();app.sembrar(datos);app.w.renderHome();}
  const ZONA=Intl.DateTimeFormat().resolvedOptions().timeZone;
  /* el telefono: px de ancho util, sin barra de scroll que ocupe sitio */
  function sinBarras(app){const st=app.doc.createElement("style");st.textContent="*{scrollbar-width:none}";app.doc.head.appendChild(st);return st;}

  /* los dos perfiles: que rutina toca hoy, otra de su lista y una que no es suya */
  const PERFILES=[["gimnasio, masa",F.dueno,"gym_tiron","gym_pierna","salud_fuerza_a"],
    ["casa, salud",F.madre,"salud_fuerza_a","salud_equilibrio","gym_empuje"]];

  PERFILES.forEach(([perfil,base,k,otra,ajena])=>{
    const con=o=>()=>F.conHoy(base(),o);
    escenario("Inicio · Empezar y otra rutina hoy ("+perfil+")",con({plan:k}),()=>{
      test("con plan: un solo botón sólido, «Empezar», y dos enlaces de texto de 44 px",app=>{
        expect(titulo(app)).toBe(nombre(app,k));
        expect(app.$$("#todayCard .today-go:not(.sec)").map(b=>b.textContent.trim())).toEqual(["Empezar"]);
        expect(app.$$("#todayCard .today-go.sec")).toHaveLength(0);
        const en=app.$$("#todayCard .tlink");
        expect(en.map(b=>b.textContent)).toEqual(["Ver ejercicios","Otra rutina hoy"]);
        /* a mitad de la entrada, una caja de 44 mide 43,99998 */
        app.quieto();en.forEach(b=>{expect(b.getBoundingClientRect().height>=44).toBe(true);
          expect(app.w.getComputedStyle(b).backgroundColor).toBe("rgba(0, 0, 0, 0)");});});

      test("un toque en «Empezar» abre el guiado en el primer ejercicio; atrás, a la lista, y otro atrás, a Inicio",async app=>{
        const antes=app.foto();
        app.$("#todayCard .today-go").click();
        expect([app.activa(),app.ev("curRoutine")]).toEqual(["guided",k]);
        expect(app.ev("steps[stepi].id")).toBe(app.w.effList(k)[0]);
        expect(app.ev("steps[stepi].setNo")).toBe(1);
        await atras(app,"routine");
        expect(app.ev("curRoutine")).toBe(k);
        expect(app.texto("#routine .ttl")).toBe(nombre(app,k));
        await atras(app,"home");
        /* mirar no deja rastro (HU-63) */
        expect(app.foto()).toEqual(antes);
        app.reiniciarMemoria();});

      /* lo resuelve HU-62 (pasoContinuar, en el grupo del guiado). Mientras no
         este en esta rama sale omitida; al unirlas, exige sola */
      test("con los tres primeros marcados en la lista, «Continuar» abre el primero sin hacer, no uno ya hecho",async app=>{
        if(typeof app.w.pasoContinuar!=="function")test.omitir("depende de HU-62 (pasoContinuar): se exige al unir hu/s3-guiado");
        pon(app,con({plan:k}));const ids=app.w.effList(k);
        boton(app,"#todayCard","Ver ejercicios").click();
        ids.slice(0,3).forEach(id=>app.$('#routine .ex[data-ex="'+id+'"] .exck').click());
        await atras(app,"home");
        expect(app.texto("#todayCard")).toContain("3 de "+ids.length+" hechos");
        app.$("#todayCard .today-go").click();
        expect([app.activa(),app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")]).toEqual(["guided",ids[3],1]);
        await atras(app,"routine");await atras(app,"home");app.reiniciarMemoria();});

      test("«Ver ejercicios» abre la lista sin empezar nada",async app=>{
        const antes=app.foto();
        boton(app,"#todayCard","Ver ejercicios").click();
        expect([app.activa(),app.ev("curRoutine")]).toEqual(["routine",k]);
        await atras(app,"home");
        expect(app.foto()).toEqual(antes);
        app.reiniciarMemoria();});

      test("«Otra rutina hoy»: dos toques, rp_plan igual byte a byte, sigue tras recargar y mañana vuelve el plan",async app=>{
        /* el mismo plan todos los dias: mañana toca k otra vez */
        const D=con({plan:k})();D.rp_plan=[k,k,k,k,k,k,k];pon(app,D);
        const plan=localStorage.getItem("rp_plan"),semana=app.$("#weekCard").innerHTML,antes=app.foto();
        boton(app,"#todayCard","Otra rutina hoy").click();
        expect(hoja(app)).toBe(true);
        expect(app.texto("#planTitle")).toBe("Otra rutina hoy");
        expect(app.foto()).toEqual(antes);
        opcion(app,otra).click();await cierra(app);
        expect(app.activa()).toBe("home");
        expect(titulo(app)).toBe(nombre(app,otra));
        expect(app.texto("#todayCard .today-go")).toBe("Empezar");
        expect(localStorage.getItem("rp_plan")).toBe(plan);
        expect(app.$("#weekCard").innerHTML).toBe(semana);
        const f=app.foto();expect(JSON.parse(f.rp_hoy)).toEqual({date:F.fecha(0),key:otra});
        delete f.rp_hoy;expect(f).toEqual(antes);
        /* y empieza la elegida, no la del plan */
        app.$("#todayCard .today-go").click();
        expect([app.activa(),app.ev("curRoutine")]).toEqual(["guided",otra]);
        await atras(app,"routine");await atras(app,"home");
        expect(titulo(app)).toBe(nombre(app,otra));
        await app.recargar();
        expect(titulo(app)).toBe(nombre(app,otra));
        /* mañana, con la app abierta desde ayer: al volver a ella, el plan */
        await app.enZona(ZONA,()=>{app.doc.dispatchEvent(new app.w.Event("visibilitychange"));
          expect(titulo(app)).toBe(nombre(app,k));
          expect(app.w.rutinaHoy()).toBe(null);},F.momento(-1,12,0).toISOString());
        expect(localStorage.getItem("rp_plan")).toBe(plan);
        app.reiniciarMemoria();});

      test("con Inicio a la vista a medianoche, la elegida ayer deja paso al plan sin tocar nada",async app=>{
        const D=con({plan:k})();D.rp_plan=[k,k,k,k,k,k,k];D.rp_hoy={date:F.fecha(0),key:otra};
        const w=app.w,orig=w.setTimeout,puestos=[];
        /* 23:59:50 de hoy, y se apunta lo que la app deja programado */
        const noche=F.momento(0,23,59);noche.setSeconds(50);
        w.setTimeout=(f,ms)=>{puestos.push({f:f,ms:ms});return 0;};
        try{await app.enZona(ZONA,()=>{pon(app,D);expect(titulo(app)).toBe(nombre(app,otra));},noche.toISOString());
          /* nada lo repinta antes de tiempo, y salta al poco de cambiar el dia */
          const m=puestos.filter(t=>t.ms>=10000&&t.ms<=15000);
          expect(m).toHaveLength(1);
          await app.enZona(ZONA,()=>{m[0].f();expect(titulo(app)).toBe(nombre(app,k));
            /* y queda puesto para la medianoche siguiente */
            const sig=puestos[puestos.length-1].ms;
            expect(sig>22*3600e3&&sig<=25*3600e3+5000).toBe(true);},new Date(noche.getTime()+m[0].ms).toISOString());
        }finally{w.setTimeout=orig;}
        app.reiniciarMemoria();app.w.renderHome();});

      test("la hoja trae tus rutinas, marca la de la tarjeta y no ofrece las de otro material",app=>{
        pon(app,con({plan:k}));app.w.openHoy();const ks=opciones(app);
        expect(ks).toContain(k);expect(ks).toContain(otra);expect(ks).toContain("postura_movilidad");expect(ks).toContain("cuello_rostro");
        expect(ks).not.toContain(ajena);
        expect(app.$$("#planBody .planopt.sel").map(o=>o.textContent.trim())).toEqual([nombre(app,k)]);
        /* el material elegido manda sobre el objetivo, y lo que ya esta en tu
           semana es tuyo aunque sea del otro grupo */
        const D=con({})();D.rp_prefs.material=ajena.indexOf("gym")===0?"gimnasio":"casa";D.rp_plan=[k,"rest",null,null,null,null,null];
        pon(app,D);app.w.openHoy();
        expect(opciones(app)).toContain(ajena);expect(opciones(app)).toContain(k);
        expect(opciones(app)).not.toContain(otra);
        app.$("#planov").classList.remove("show");});

      test("sin plan: la tarjeta propone una, «Empezar» la abre y «Otra rutina hoy» no crea plan",async app=>{
        const D=con({plan:null})();delete D.rp_plan;pon(app,D);
        const sug=app.w.suggestion();
        expect(titulo(app)).toBe(nombre(app,sug));
        app.$("#todayCard .today-go").click();
        expect([app.activa(),app.ev("curRoutine"),app.ev("steps[stepi].id")]).toEqual(["guided",sug,app.w.effList(sug)[0]]);
        await atras(app,"routine");await atras(app,"home");
        boton(app,"#todayCard","Otra rutina hoy").click();opcion(app,otra).click();await cierra(app);
        expect(titulo(app)).toBe(nombre(app,otra));
        expect(localStorage.getItem("rp_plan")).toBe(null);
        app.reiniciarMemoria();});

      test("día de descanso: «Entrenar igual» empieza la movilidad, y otra elegida ocupa la tarjeta sin quitar el descanso del plan",async app=>{
        pon(app,con({plan:"rest"}));const plan=localStorage.getItem("rp_plan");
        expect(titulo(app)).toBe("Día de descanso");
        expect(app.$$("#todayCard .tlink").map(b=>b.textContent)).toEqual(["Ver ejercicios","Otra rutina hoy"]);
        app.$("#todayCard .today-go").click();
        expect([app.activa(),app.ev("curRoutine")]).toEqual(["guided","postura_movilidad"]);
        await atras(app,"routine");await atras(app,"home");
        boton(app,"#todayCard","Otra rutina hoy").click();
        /* un dia de descanso no hay ninguna puesta que marcar */
        expect(app.$$("#planBody .planopt.sel")).toHaveLength(0);
        opcion(app,otra).click();await cierra(app);
        expect(titulo(app)).toBe(nombre(app,otra));
        expect(app.texto("#todayCard .today-go")).toBe("Empezar");
        expect(localStorage.getItem("rp_plan")).toBe(plan);
        app.reiniciarMemoria();});

      test("día de descanso con otra elegida: «Volver a mi plan» devuelve el descanso y no deja rastro; si no hay otra elegida, no sale",async app=>{
        pon(app,con({plan:"rest"}));const antes=app.foto(),vuelta=()=>app.$$("#planBody .planopt").find(o=>o.textContent.trim()==="Volver a mi plan");
        boton(app,"#todayCard","Otra rutina hoy").click();
        expect(!!vuelta()).toBe(false);
        opcion(app,otra).click();await cierra(app);
        expect(titulo(app)).toBe(nombre(app,otra));
        /* dos toques, y la primera de la hoja */
        boton(app,"#todayCard","Otra rutina hoy").click();
        expect(app.$("#planBody .planopt")).toBe(vuelta());
        app.ev("sordoT=-Infinity");vuelta().click();await cierra(app);
        expect(titulo(app)).toBe("Día de descanso");
        expect(app.foto()).toEqual(antes);
        /* con una rutina en el plan basta con tocarla en la lista */
        pon(app,Object.assign(con({plan:k})(),{rp_hoy:{date:F.fecha(0),key:otra}}));app.w.openHoy();
        expect(!!vuelta()).toBe(false);expect(opciones(app)).toContain(k);
        app.$("#planov").classList.remove("show");app.reiniciarMemoria();});

      test("tras entrenar: «Listo por hoy» sin exclamación y «Hacer otra rutina» abre la misma hoja, sin la que ya se hizo",async app=>{
        pon(app,con({plan:k,hecha:[k,"La de hoy"]}));
        expect(titulo(app)).toBe("Listo por hoy");
        expect(app.texto("#todayCard")).not.toMatch(/[¡!]/);
        const b=app.$("#todayCard .today-go");
        expect(b.textContent).toBe("Hacer otra rutina");b.click();
        expect([app.activa(),hoja(app),app.texto("#planTitle")]).toEqual(["home",true,"Otra rutina hoy"]);
        expect(opciones(app)).not.toContain(k);expect(opciones(app)).toContain(otra);
        opcion(app,otra).click();await cierra(app);
        expect(titulo(app)).toBe(nombre(app,otra));
        expect(app.texto("#todayCard .today-go")).toBe("Empezar");
        await app.recargar();
        expect(titulo(app)).toBe(nombre(app,otra));
        /* hecha tambien la elegida, vuelve «Listo por hoy» */
        const h=app.leer("rp_history");h.unshift(Object.assign({},h[0],{key:otra,name:"La otra"}));
        localStorage.setItem("rp_history",JSON.stringify(h));app.w.renderHome();
        expect(titulo(app)).toBe("Listo por hoy");
        expect(app.texto("#todayCard")).toContain("Completaste La otra");
        app.reiniciarMemoria();});
    });
  });

  escenario("Inicio · tarjeta en curso y sesión de otro día",Fixtures.largo(F.aMedias),()=>{
    test("en curso: «3 de 14 hechos · sin cerrar», «Continuar» y «Ver ejercicios», sin «Otra rutina hoy»",app=>{
      const t=app.texto("#todayCard");
      expect(t).toContain("3 de 14 hechos · sin cerrar");
      expect(t).not.toContain("ejercicios sin cerrar");
      expect(app.texto("#todayCard .today-go")).toBe("Continuar");
      expect(app.$$("#todayCard .tlink").map(b=>b.textContent)).toEqual(["Ver ejercicios"]);
      /* una elegida para hoy no esconde la que esta a medias */
      localStorage.setItem("rp_hoy",JSON.stringify({date:F.fecha(0),key:"gym_pierna"}));app.w.renderHome();
      expect(titulo(app)).toBe("Empuje");localStorage.removeItem("rp_hoy");app.w.renderHome();});
    test("«Continuar» abre el guiado en el mismo paso que el «Continuar» de la lista",async app=>{
      boton(app,"#todayCard","Ver ejercicios").click();app.$("#routCta .btn:not(.sec)").click();
      expect(app.activa()).toBe("guided");const paso=app.ev("stepi");
      await atras(app,"routine");await atras(app,"home");
      app.reiniciarMemoria();app.sembrar(F.aMedias);app.w.renderHome();
      app.$("#todayCard .today-go").click();
      expect([app.activa(),app.ev("curRoutine"),app.ev("stepi")]).toEqual(["guided","gym_empuje",paso]);
      await atras(app,"routine");await atras(app,"home");app.reiniciarMemoria();});
    test("con todo marcado y sin cerrar, «Continuar» lleva a la lista, donde se finaliza",async app=>{
      const D=F.aMedias(),c={};app.w.effList("gym_empuje").forEach(id=>{c[id]=true;});
      D.rp_checks={[F.fecha(0)]:{gym_empuje:c}};pon(app,D);
      const n=app.w.effList("gym_empuje").length;
      expect(app.texto("#todayCard")).toContain(n+" de "+n+" hechos · sin cerrar");
      app.$("#todayCard .today-go").click();
      expect(app.activa()).toBe("routine");
      await atras(app,"home");app.reiniciarMemoria();});
    test("con la de ayer sin cerrar, «Empezar» la guarda con su fecha y lo de ayer no cuenta como hecho hoy",async app=>{
      pon(app,Object.assign(F.sinCerrar(),{rp_plan:Array(7).fill("gym_empuje")}));
      expect(app.texto("#todayCard .today-go")).toBe("Empezar");
      app.$("#todayCard .today-go").click();
      expect([app.activa(),app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")]).toEqual(["guided",app.w.effList("gym_empuje")[0],1]);
      const h=app.leer("rp_history");
      expect(h.map(x=>[x.key,x.sets,app.w.ds(new Date(x.iso))])).toEqual([["gym_empuje",2,F.fecha(1)]]);
      expect(app.leer("rp_session")).toBe(null);
      expect(app.leer("rp_logs").press_banca_db.map(r=>r.date)).toEqual([F.fecha(1)]);
      /* la lista que hay detras se pinto ya sin lo de ayer */
      expect(app.texto("#routProg")).toBe("0/"+app.w.effList("gym_empuje").length);
      expect(app.texto("#routCta .btn")).toContain("Empezar");
      await atras(app,"routine");await atras(app,"home");app.reiniciarMemoria();});
  });

  escenario("Inicio · riel, márgenes y rp_hoy dañado",()=>F.conHoy(F.dueno(),{plan:"gym_tiron"}),()=>{
    test("la hoja del riel dice «Todos los <día>» y cómo cambiar solo hoy; tocar una rutina sigue cambiando ese día",async app=>{
      const dias=["lunes","martes","miércoles","jueves","viernes","sábados","domingos"];
      /* un dia que paso y quedo vacio lleva a ese dia en el Calendario (HU-133, pruebas_ayer.js): su hoja, por openPlan */
      const hoy=app.w.todayDow(),abre=d=>{const b=app.$$("#weekCard .day")[d];if(/Ver en el calendario$/.test(b.getAttribute("aria-label"))){expect(d<hoy).toBe(true);app.w.openPlan(d);}else b.click();};
      for(let d=0;d<7;d++){abre(d);
        expect(app.texto("#planTitle")).toBe("Todos los "+dias[d]);
        expect(app.texto("#planBody")).toContain("Para cambiar solo hoy, usa «Otra rutina hoy»");
        expect(app.$$("#planBody .planopt").length).toBe(13);   /* las 9, descanso, sin asignar y los dos «Siguiente de…» (HU-27) */
        app.w.closePlan();await cierra(app);}
      abre(2);opcion(app,"cuello_rostro").click();await cierra(app);
      expect(app.leer("rp_plan")[2]).toBe("cuello_rostro");
      expect(localStorage.getItem("rp_hoy")).toBe(null);});
    /* la pista vive dentro de la tarjeta de la semana (HU-84), de filo a filo */
    test("el aviso de copia y la tarjeta de la pista del riel vacío: 16 px de margen a cada lado, de 320 a 430 px",async app=>{
      const st=sinBarras(app),mal=[];let vistos=0;
      try{const D=F.dueno();delete D.rp_plan;D.rp_plan=[null,null,null,null,null,null,null];pon(app,D);
        for(const w of [320,375,390,430]){app.frame.style.width=w+"px";
          const p=app.$("#weekCard .hint").getBoundingClientRect(),t=app.$("#home .semcard").getBoundingClientRect();
          if(p.left-t.left!==1||t.right-p.right!==1||app.$("#weekCard .hint").getAttribute("style"))mal.push("la pista en su tarjeta a "+w+" px: "+[p.left-t.left,t.right-p.right]);
          ["#copiaCard .bknag","#home .semcard"].forEach(sel=>{const r=app.$(sel).getBoundingClientRect(),g=[r.left,w-r.right,r.width];vistos++;
            if(JSON.stringify(g)!==JSON.stringify([16,16,w-32]))mal.push(sel+" a "+w+" px: "+g);
            if(app.$(sel).getAttribute("style"))mal.push(sel+" con estilo en linea");});}}
      finally{st.remove();app.frame.style.width="400px";}
      expect(vistos).toBe(8);expect(mal).toEqual([]);});
    test("rp_hoy de otro día, de una rutina que no existe o con otra forma no cambia la tarjeta",app=>{
      ["{\"date\":\""+F.fecha(1)+"\",\"key\":\"gym_pierna\"}","{\"date\":\""+F.fecha(0)+"\",\"key\":\"no_existe\"}","[]","{roto","{}","5"].forEach(v=>{
        pon(app,Object.assign(F.conHoy(F.dueno(),{plan:"gym_tiron"}),{__crudo:{rp_hoy:v}}));
        expect({[v]:titulo(app)}).toEqual({[v]:"Tirón"});});});
    test("un toque doble al abrir el riel o «Otra rutina hoy» no elige una opción: la hoja espera al siguiente",async app=>{
      for(const abre of [()=>app.$("#weekCard .day.on").click(),()=>app.w.openPlan(3),()=>app.w.openHoy()]){
        pon(app,F.conHoy(F.dueno(),{plan:"gym_tiron"}));const antes=app.foto();abre();
        laOpcion(app,"gym_pierna").click();
        expect(app.foto()).toEqual(antes);expect(app.$("#planov").classList.contains("show")).toBe(true);
        opcion(app,"gym_pierna").click();await cierra(app);
        expect(JSON.stringify(app.foto())===JSON.stringify(antes)).toBe(false);}});
    test("con el teléfono lleno «Otra rutina hoy» avisa y la tarjeta se queda como estaba",async app=>{
      pon(app,F.conHoy(F.dueno(),{plan:"gym_tiron"}));const S=app.w.Storage.prototype,orig=S.setItem;
      app.w.openHoy();
      S.setItem=function(k,v){if(k==="rp_hoy")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{opcion(app,"gym_pierna").click();}finally{S.setItem=orig;}
      await cierra(app);
      expect(titulo(app)).toBe("Tirón");
      expect(app.texto("#toast")).toContain("No cupo en el teléfono");});
  });

  /* ---- HU-67 ---- */
  const aviso=app=>app.$("#toast").classList.contains("show")?app.texto("#toast"):"";
  /* el permiso de avisos: el del navegador sin interfaz esta denegado y no se
     puede conceder. alPedir: lo que contesta la persona */
  function permiso(app,p,alPedir){const N=function(){};N.permission=p;N.pedidos=0;
    N.requestPermission=()=>{N.pedidos++;if(alPedir)N.permission=alPedir;return Promise.resolve(N.permission);};
    app.w.Notification=N;return N;}
  const encendido=app=>{const t=app.$("#remTog"),on=t.classList.contains("on");
    expect(t.getAttribute("aria-checked")).toBe(on?"true":"false");return on;};
  const horas=app=>app.$$("#timeList .timepill").map(p=>p.textContent.trim());
  const EMOJI=/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;

  escenario("Recordatorios que dicen lo que hacen (HU-67)",()=>{const D=F.dueno();delete D.rp_rem;return D;},()=>{
    test("activar y conceder deja una hora en la lista, la habitual, sin «Añadir»; y dice que hace falta la app abierta",async app=>{
      const N=permiso(app,"default","granted");
      app.ajuste("recordatorios");
      expect([encendido(app),horas(app)]).toEqual([false,[]]);
      expect(app.texto("#setBody")).toContain("solo con la app abierta");
      expect(app.texto("#remTxt")).toBe("Al activarlos te avisaré a la hora en que más entrenas, si tienes la app abierta.");
      app.$("#remTog").click();
      await app.hasta(()=>horas(app).length,3000,"la hora puesta");
      /* todas las sesiones de este juego son de las 18:30 */
      expect([encendido(app),horas(app),N.pedidos]).toEqual([true,["18:00"],1]);
      expect(app.leer("rp_rem")).toEqual({enabled:true,times:["18:00"],mode:"plan"});
      expect(app.texto("#remTxt")).toBe("Los días de entreno te avisaré a las 18:00 si tienes la app abierta. Para un aviso seguro, pon también una alarma.");
      expect(app.ev("remTimers.length")).toBe(1);
      /* sigue asi al volver a Ajustes; apagarlo no borra la hora ni pregunta */
      tab(app,"home");app.ajuste("recordatorios");
      expect([encendido(app),horas(app)]).toEqual([true,["18:00"]]);
      app.$("#remTog").click();
      expect([encendido(app),horas(app),N.pedidos]).toEqual([false,["18:00"],1]);
      expect(app.ev("remTimers.length")).toBe(0);});
    test("sin historial, a las 19:00",async app=>{
      const D=F.dueno();delete D.rp_rem;D.rp_history=[];pon(app,D);permiso(app,"default","granted");
      app.ajuste("recordatorios");app.$("#remTog").click();
      await app.hasta(()=>horas(app).length,3000,"la hora puesta");
      expect(horas(app)).toEqual(["19:00"]);
      expect(app.texto("#remTxt")).toBe("Los días de entreno te avisaré a las 19:00 si tienes la app abierta. Para un aviso seguro, pon también una alarma.");});
    test("la hora habitual: la que más se repite, la más reciente si empatan, sin contar lo añadido a mano",app=>{
      const h=ts=>{localStorage.setItem("rp_history",JSON.stringify(ts.map(t=>({key:"gym_tiron",name:"Tirón",time:t}))));return app.w.horaHabitual();};
      expect(h(["20:05","07:10","07:50"])).toBe("07:00");
      expect(h(["20:05","07:10","20:59","07:50"])).toBe("20:00");
      expect(h(["07:10","20:05","20:59","07:50"])).toBe("07:00");
      expect(h(["","",undefined,"","06:15"])).toBe("06:00");
      expect(h(["",undefined])).toBe("19:00");});
    test("si se deniega: interruptor apagado, lista vacía y nada guardado",async app=>{
      const D=F.dueno();delete D.rp_rem;pon(app,D);permiso(app,"default","denied");
      app.ajuste("recordatorios");const antes=app.foto();app.$("#remTog").click();
      await app.hasta(()=>aviso(app).indexOf("Hay que permitir")>=0,3000,"el aviso");
      expect([encendido(app),horas(app)]).toEqual([false,[]]);
      expect(app.foto()).toEqual(antes);
      expect(app.texto("#remTxt")).toContain("bloqueadas");});
    test("las horas que ya había se respetan, y la frase las dice todas",async app=>{
      const con=async ts=>{const D=F.dueno();D.rp_rem={enabled:false,times:ts};pon(app,D);permiso(app,"granted");
        app.ajuste("recordatorios");expect(app.texto("#remTxt")).toBe("Al activarlos te avisaré a esas horas, si tienes la app abierta.");
        app.$("#remTog").click();await app.hasta(()=>encendido(app),3000,"encendido");
        expect(app.leer("rp_rem")).toEqual({enabled:true,times:ts,mode:"plan"});return app.texto("#remTxt").split(" si tienes")[0];};
      expect(await con(["07:00","19:00"])).toBe("Los días de entreno te avisaré a las 07:00 y a las 19:00");
      expect(await con(["01:30","07:00","19:00"])).toBe("Los días de entreno te avisaré a la 01:30, a las 07:00 y a las 19:00");
      /* quitadas todas, no promete ninguna */
      while(horas(app).length)app.$("#timeList .x").click();
      expect(app.texto("#remTxt")).toBe("Añade una hora y te avisaré si tienes la app abierta.");
      /* una copia editada a mano no mete etiquetas por aqui */
      const mala=F.dueno();mala.rp_rem={enabled:true,times:["<img src=x>"]};pon(app,mala);permiso(app,"granted");app.ajuste("recordatorios");
      expect(horas(app)).toEqual(["<img src=x>"]);
      expect(app.$$("#timeList img,#remTxt img")).toHaveLength(0);});
    test("guardado como activo pero sin permiso: sale apagado y no programa nada",app=>{
      const D=F.dueno();D.rp_rem={enabled:true,times:["08:00"]};
      ["denied","default"].forEach(p=>{pon(app,D);permiso(app,p);app.w.scheduleRem();
        expect(app.ev("remTimers.length")).toBe(0);
        app.ajuste("recordatorios");expect(encendido(app)).toBe(false);
        expect(app.texto("#remTxt")).not.toMatch(/te avisaré a las/i);});
      delete app.w.Notification;app.w.scheduleRem();
      expect(app.w.remPermitido()).toBe(false);
      permiso(app,"granted");app.w.scheduleRem();expect(app.ev("remTimers.length")).toBe(1);
      D.rp_rem.enabled=false;pon(app,D);app.w.scheduleRem();tab(app,"home");});
    test("ningún aviso lleva emojis, ni en el título ni en el texto",async app=>{
      const w=app.w,vistos=[],o=[w.showNotif,w.setTimeout],D=F.conHoy(F.dueno(),{plan:"gym_tiron"});
      D.rp_rem={enabled:true,times:["08:00"]};D.rp_prefs.restNotify=true;pon(app,D);permiso(app,"granted");
      let alarma=null;w.showNotif=(t,b)=>{vistos.push(t+" · "+b);};
      Object.defineProperty(app.doc,"hidden",{value:true,configurable:true});
      try{w.setTimeout=f=>{alarma=f;return 0;};w.scheduleRem();alarma();
        w.testNotif();await app.espera(20);w.restDone();
      }finally{w.showNotif=o[0];w.setTimeout=o[1];delete app.doc.hidden;}
      expect(vistos.map(x=>x.split(" · ")[0])).toEqual(["Hoy toca Tirón","Recordatorio de prueba","Descanso terminado"]);
      vistos.forEach(x=>expect(x).not.toMatch(EMOJI));
      /* y los que programa el navegador, que aqui no se disparan */
      [w.scheduleRem,w.remText,w.scheduleRestNotif].forEach(f=>expect(String(f)).not.toMatch(EMOJI));
      expect(EMOJI.test("Hora \u{1F9CD}")).toBe(true);
      app.sembrar(F.dueno);w.scheduleRem();});
  });

  escenario("Copia que confirma (HU-67)",F.dueno,()=>{
    const archivo=app=>"mi-rutina-"+app.w.today()+".json";
    /* un telefono con menu de compartir; share contesta lo que diga la prueba */
    function compartir(app,share){const w=app.w,n=w.navigator,mm=w.matchMedia;
      w.matchMedia=function(q){return /pointer/.test(q)?{matches:true,media:q}:mm.call(w,q);};
      Object.defineProperty(n,"canShare",{value:()=>true,configurable:true});
      Object.defineProperty(n,"share",{value:share,configurable:true});
      return ()=>{w.matchMedia=mm;delete n.canShare;delete n.share;};}
    test("al descargarla dice el nombre del archivo, a la vista al menos 4 s",async app=>{
      const n=app.w.__descargas.length;app.w.exportData();
      expect(aviso(app)).toBe("Copia lista: "+archivo(app));
      expect(archivo(app)).toMatch(/^mi-rutina-\d{4}-\d\d-\d\d\.json$/);
      await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo");
      expect(app.w.__descargas[n].nombre).toBe(archivo(app));
      expect(JSON.parse(app.w.__descargas[n].texto)._app).toBe("rutina-postura");
      await app.espera(4000);
      expect(aviso(app)).toBe("Copia lista: "+archivo(app));});
    test("al compartirla, el aviso espera a que termine; si se cancela lo dice y no cuenta como copia hecha",async app=>{
      pon(app,F.dueno);const antes=app.leer("rp_lastexport");let acaba=null,no=null,mandado=null;
      const vuelve=compartir(app,o=>{mandado=o.files[0].name;return new Promise((s,n)=>{acaba=s;no=n;});});
      try{app.$("#toast").classList.remove("show");
        app.w.exportData();await app.espera(20);
        expect([mandado,aviso(app)]).toEqual([archivo(app),""]);
        no(new app.w.DOMException("cancelado","AbortError"));await app.espera(20);
        expect(aviso(app)).toBe("No se guardó la copia");
        expect(app.leer("rp_lastexport")).toBe(antes);
        await app.espera(4000);expect(aviso(app)).toBe("No se guardó la copia");
        app.w.exportData();await app.espera(20);acaba();await app.espera(20);
        expect(aviso(app)).toBe("Copia lista: "+archivo(app));
        expect(app.leer("rp_lastexport")).toBe(app.w.today());
        await app.espera(4000);expect(aviso(app)).toBe("Copia lista: "+archivo(app));
      }finally{vuelve();}});
    /* abre la hoja con una copia de n entrenos; fecha: la del archivo, si la trae */
    async function hojaCopia(app,aqui,n,fecha){const D=F.dueno(),h=D.rp_history;
      D.rp_history=h.slice(0,aqui);pon(app,D);
      const data={_app:"rutina-postura",store:{rp_history:JSON.stringify(h.slice(0,n))}};if(fecha!=null)data._date=fecha;
      app.w.importData({files:[new app.w.File([JSON.stringify(data)],"c.json")],value:"c.json"});
      await app.hasta(()=>hoja(app)&&app.texto("#planTitle")==="Restaurar una copia",3000,"la hoja de importar");
      const m=app.$("#planBody .copiamenos");
      return {t:app.texto("#planBody"),menos:m?m.textContent.trim():"",m:m,
        cifras:app.$$("#planBody .fs").map(x=>Array.from(x.children).map(c=>c.textContent).join(" "))};}
    /* history.back() lo resuelve el navegador, en tiempo real */
    const cierraCopia=app=>Pruebas.tiempoReal(async()=>{app.w.closePlan();await cierra(app);});
    test("la hoja de importar dice con cifras qué se pierde y qué entra, y que solo toca los datos de esta app",async app=>{
      expect(F.dueno().rp_history.length>15).toBe(true);
      let r=await hojaCopia(app,15,3,"2019-10-28T12:00:00.000Z");
      expect(r.t).toContain("Se borran los 15 entrenos que tiene esta app aquí y quedan los 3 de la copia del 28 de octubre de 2019. No se puede deshacer.");
      expect(r.t).toContain("Solo cambian los datos de Mi Rutina; el resto de tu teléfono no se toca.");
      expect(r.cifras).toEqual(["15 entrenos aquí","3 en la copia"]);
      expect(app.$$("#planBody button").map(b=>b.textContent.trim())).toEqual(["Reemplazar con la copia","Conservar lo de este teléfono"]);
      expect(app.leer("rp_history")).toHaveLength(15);await cierraCopia(app);
      /* de este año, sin el año */
      const d=F.momento(0,12,0);r=await hojaCopia(app,15,3,d.toISOString());
      expect(r.t).toContain("de la copia del "+d.getDate()+" de "+app.ev("MONTHS")[d.getMonth()]+". No se puede");await cierraCopia(app);
      /* sin fecha, o con una que no se entiende, no se inventa */
      for(const x of [null,"ayer",0,{}]){r=await hojaCopia(app,15,3,x);
        expect(r.t).toContain("quedan los 3 de la copia. No se puede deshacer.");await cierraCopia(app);}});
    test("restaurar con una rutina a medias dice que también se pierde, aunque aquí no haya entrenos",async app=>{
      const D={rp_prefs:{goal:"salud",material:"casa"}};pon(app,D);
      app.w.openRoutine("salud_fuerza_a");const id=app.w.effList("salud_fuerza_a").find(x=>app.ev("EX."+x+".load")===true);
      app.w.apuntaSerie(id,5,10,null,null);app.w.apuntaSerie(id,5,10,null,null);
      const abreCopia=async()=>{const data={_app:"rutina-postura",store:{rp_history:"[]"}};
        app.w.importData({files:[new app.w.File([JSON.stringify(data)],"c.json")],value:"c.json"});
        await app.hasta(()=>hoja(app)&&app.texto("#planTitle")==="Restaurar una copia",3000,"la hoja de importar");
        const m=app.$("#planBody .copiamedias");return m?m.textContent.trim():"";};
      expect(await abreCopia()).toBe("También se pierde "+app.ev("ROUTINES").salud_fuerza_a.name+", que tienes a medias (2 series apuntadas)");
      await cierraCopia(app);
      expect(app.leer("rp_session").log[id]).toHaveLength(2);
      /* sin nada a medias no se dice */
      app.reiniciarMemoria();pon(app,Object.assign({rp_history:F.dueno().rp_history.slice(0,2)},D));
      expect(await abreCopia()).toBe("");await cierraCopia(app);app.reiniciarMemoria();});
    test("si la copia trae menos entrenos se nota: la diferencia va destacada, sin rojo; si trae igual o más, no sale",async app=>{
      let r=await hojaCopia(app,15,3);
      expect(r.menos).toBe("La copia trae 12 entrenos menos");
      const c=app.w.getComputedStyle(r.m),p=app.doc.createElement("i");app.$("#planBody").appendChild(p);
      const tono=v=>{p.style.color="var("+v+")";return app.w.getComputedStyle(p).color;};
      expect(c.color).toBe(tono("--tx"));
      expect(Number(c.fontWeight)>=600).toBe(true);
      ["--danger","--danger-ink","--danger-tint"].forEach(v=>{expect(c.color).not.toBe(tono(v));expect(c.backgroundColor).not.toBe(tono(v));});
      await cierraCopia(app);
      for(const n of [15,16]){r=await hojaCopia(app,15,n);expect(r.menos).toBe("");await cierraCopia(app);}});
    test("la frase de importar también se lee bien con uno o con ninguno",async app=>{
      const frase=async(a,n)=>{const r=await hojaCopia(app,a,n);await cierraCopia(app);return r.t;};
      expect(await frase(1,3)).toContain("Se borra el entreno que tiene esta app aquí y quedan los 3 de la copia. No se");
      expect(await frase(3,1)).toContain("Se borran los 3 entrenos que tiene esta app aquí y queda el de la copia. No se");
      expect(await frase(2,0)).toContain("Se borran los 2 entrenos que tiene esta app aquí y la copia no trae ninguno. No se");
      expect(await frase(2,1)).toContain("La copia trae 1 entreno menos");
      expect(await frase(0,3)).toContain("Esta app no tiene entrenos aquí y quedan los 3 de la copia. No se");});
    test("el aviso de copia en Inicio va en tinta neutra con su icono, sin rojo, en los dos temas",app=>{
      ["light","dark"].forEach(t=>{pon(app,Object.assign(F.dueno(),{rp_theme:t}));app.doc.documentElement.setAttribute("data-theme",t);
        const n=app.$("#copiaCard .bknag"),c=app.w.getComputedStyle(n);
        const p=app.doc.createElement("i");n.appendChild(p);
        const tono=v=>{p.style.color="var("+v+")";return app.w.getComputedStyle(p).color;};
        expect(c.color).toBe(tono("--tx"));expect(c.backgroundColor).toBe(tono("--card"));
        [c.color,c.backgroundColor,app.w.getComputedStyle(n.querySelector("svg")).color].forEach(x=>
          ["--danger","--danger-ink","--danger-tint"].forEach(v=>expect(x).not.toBe(tono(v))));
        expect(n.querySelector("svg").innerHTML).toBe(app.ev('(()=>{const d=document.createElement("div");d.innerHTML=ic("alert","sm");return d.firstChild.innerHTML;})()'));
        p.remove();});
      app.sembrar(F.dueno);app.doc.documentElement.setAttribute("data-theme","dark");});
  });

  escenario("Registrar en el calendario se confirma y se deshace (HU-67)",()=>F.conHoy(F.dueno(),{}),()=>{
    const CONTROLES=".view.active button,.view.active [role=button],.view.active input,.view.active a,#nav .tab";
    /* otro toque, no el segundo de uno doble en el «Deshacer» de antes (sordo, HU-109) */
    const registra=(app,dia,k)=>{app.ev("sordoT=-Infinity");app.w.calPick(dia);app.$("#histBody .calladd").click();opcion(app,k||"gym_pierna").click();};
    const deshacer=app=>app.$("#toast.show .tact");
    /* ayer: las rutinas de mas que ya habia ayer, anadidas a mano */
    const enCal=(app,ayer)=>{const D=F.conHoy(F.dueno(),{}),d=F.momento(1,12,0);
      (ayer||[]).forEach((k,i)=>D.rp_history.unshift({key:k,name:nombre(app,k),iso:d.toISOString(),day:"",
        date:F.fecha(1).split("-").reverse().join("/"),time:"",manual:true,mid:i+1}));
      pon(app,D);app.ev("calY=null;calSel=null");tab(app,"history");};
    test("dice «Registrada» 5 s con «Deshacer», que la quita sin preguntar y deja todo byte a byte",async app=>{
      enCal(app);const antes=app.foto(),n=app.w.__dialogos.length;
      for(const d of [0,1,9]){registra(app,F.fecha(d));await cierra(app);
        expect(aviso(app)).toBe("RegistradaDeshacer");
        expect(app.leer("rp_history").filter(x=>x.manual)).toHaveLength(1);
        expect(app.texto("#histBody")).toContain("Añadida a mano");
        deshacer(app).click();
        expect(app.foto()).toEqual(antes);
        expect(app.texto("#histBody")).not.toContain("Añadida a mano");
        expect(aviso(app)).toBe("Registro quitado");}
      expect(app.w.__dialogos.length).toBe(n);
      /* sin tocarlo se queda registrada, y el aviso se va solo */
      registra(app,F.fecha(1));await cierra(app);await app.espera(4000);
      expect(!!deshacer(app)).toBe(true);
      await app.hasta(()=>!deshacer(app),3000,"que se vaya el aviso");
      app.w.calLogDeshace();
      expect(app.leer("rp_history").filter(x=>x.manual)).toHaveLength(1);});
    test("un toque doble al elegir la rutina no la deshace; un momento después, «Deshacer» funciona",async app=>{
      enCal(app);registra(app,F.fecha(1));await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
      const manual=()=>app.leer("rp_history").filter(x=>x.manual).length;
      deshacer(app).click();expect(manual()).toBe(1);
      await app.espera(650);deshacer(app).click();expect(manual()).toBe(0);});
    test("si no cupo no lo confirma: avisa y no queda nada a medias",async app=>{
      enCal(app);const antes=app.foto(),S=app.w.Storage.prototype,orig=S.setItem;
      S.setItem=function(k,v){if(k==="rp_history")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{registra(app,F.fecha(1));}finally{S.setItem=orig;}
      await cierra(app);
      expect(aviso(app)).toContain("no quedó registrada");expect(aviso(app)).not.toContain("Deshacer");
      expect(app.foto()).toEqual(antes);});
    test("abrir una hoja, cambiar de pestaña o quitarla a mano retira el aviso, y su Deshacer ya no hace nada",async app=>{
      const salidas=[async a=>{a.$("#histBody .calladd").click();expect(hoja(a)).toBe(true);expect(aviso(a)).toBe("");a.w.closePlan();await cierra(a);},
        async a=>{tab(a,"progress");},
        async a=>{a.w.__respuestaConfirm=true;a.$$("#histBody .mdel").find(b=>b.textContent==="Quitar").click();a.w.__respuestaConfirm=false;}];
      for(const sal of salidas){enCal(app);registra(app,F.fecha(1));await cierra(app);
        await sal(app);expect(aviso(app)).not.toContain("Registrada");
        /* quitarla a mano trae el suyo (HU-135); en las otras dos no queda ninguno */
        expect(aviso(app)).toBe(sal===salidas[2]?"Rutina quitadaDeshacer":"");
        const f=app.foto();app.w.calLogDeshace();expect(app.foto()).toEqual(f);}});
    test("con teclado, al deshacer el foco pasa a «Registrar rutina»",async app=>{
      enCal(app);registra(app,F.fecha(1));await cierra(app);
      deshacer(app).focus();deshacer(app).click();
      expect(app.doc.activeElement.classList.contains("calladd")).toBe(true);});
    /* el bloqueante: abajo, el aviso caia sobre «Registrar rutina» */
    [100,130].forEach(pct=>test("el aviso no tapa ningún control, de 320x568 a 412x915, con la letra al "+pct+" %",async app=>{
      const st=sinBarras(app),mal=[];let n=0;
      /* donde queda todo ya quieto: las vistas entran con una animacion */
      const tapa=()=>{app.doc.getAnimations().forEach(a=>{try{a.finish();}catch(e){/* las que no acaban */}});
        const t=app.$("#toast").getBoundingClientRect(),y0=app.$("#toast").offsetTop;
        return app.$$(CONTROLES).filter(c=>{const q=c.getBoundingClientRect();
          return q.width>0&&q.left<t.right&&q.right>t.left&&q.top<y0+t.height&&q.bottom>y0;}).map(c=>c.className);};
      /* history.back() lo resuelve el navegador, en tiempo real */
      try{app.doc.documentElement.style.fontSize=pct===100?"":pct+"%";
        await Pruebas.tiempoReal(async()=>{for(const [w,h] of [[320,568],[375,667],[412,915]]){app.frame.style.width=w+"px";app.frame.style.height=h+"px";
          /* hoy vacio, y ayer con cuatro sesiones: la lista llena la pantalla */
          for(const dia of [0,1])for(const pos of ["start","center","end"]){
            enCal(app,["gym_tiron","gym_empuje","cuello_rostro","postura_completa"]);
            app.w.calPick(F.fecha(dia));
            app.$("#histBody .calladd").scrollIntoView({block:pos});
            app.w.openCalLog();app.w.calLogPick("gym_pierna");n++;
            expect(!!deshacer(app)).toBe(true);
            const t=tapa();if(t.length)mal.push([w,h,dia,pos,t.join("|")].join(" "));
            /* y al desplegar una sesion, que mueve lo de debajo */
            app.$("#histBody .hitem").click();
            const t2=tapa();if(t2.length)mal.push([w,h,dia,pos,"desplegada",t2.join("|")].join(" "));
            await cierra(app);app.w.calLogDeshace();}}});
      }finally{st.remove();app.frame.style.width="400px";app.frame.style.height="800px";app.doc.documentElement.style.fontSize="";}
      expect(n).toBe(18);expect(mal).toEqual([]);}));
  });
})();
