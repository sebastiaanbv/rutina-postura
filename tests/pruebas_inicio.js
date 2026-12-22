/* Sprint 3 · Inicio y confirmaciones.
   HU-64: «Empezar» empieza (de la tarjeta de hoy al primer ejercicio en un
   toque) y «Otra rutina hoy» cambia la tarjeta solo hoy (rp_hoy), sin tocar
   el plan de la semana. */
(function(){
  const F=Fixtures;
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  const hoja=app=>app.$("#planov").classList.contains("show");
  const boton=(app,raiz,txt)=>app.$$(raiz+" button").find(b=>b.textContent.trim()===txt);
  const opciones=app=>app.$$("#planBody .planopt").map(o=>(/'([^']+)'/.exec(o.getAttribute("onclick"))||[])[1]);
  const opcion=(app,k)=>app.$$("#planBody .planopt").find(o=>o.getAttribute("onclick").indexOf("'"+k+"'")>=0);
  const nombre=(app,k)=>app.ev("ROUTINES")[k].name;
  const titulo=app=>app.texto("#todayCard .tt");
  const cierra=app=>app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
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
        en.forEach(b=>{expect(b.getBoundingClientRect().height>=44).toBe(true);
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

  escenario("Inicio · tarjeta en curso y sesión de otro día",F.aMedias,()=>{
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
      for(let d=0;d<7;d++){app.$$("#weekCard .day")[d].click();
        expect(app.texto("#planTitle")).toBe("Todos los "+dias[d]);
        expect(app.texto("#planBody")).toContain("Para cambiar solo hoy, usa «Otra rutina hoy»");
        expect(app.$$("#planBody .planopt").length).toBe(11);
        app.w.closePlan();await cierra(app);}
      app.$$("#weekCard .day")[2].click();opcion(app,"cuello_rostro").click();await cierra(app);
      expect(app.leer("rp_plan")[2]).toBe("cuello_rostro");
      expect(localStorage.getItem("rp_hoy")).toBe(null);});
    test("el aviso de copia y la pista del riel vacío: 16 px de margen a cada lado, de 320 a 430 px",async app=>{
      const st=sinBarras(app),mal=[];let vistos=0;
      try{const D=F.dueno();delete D.rp_plan;D.rp_plan=[null,null,null,null,null,null,null];pon(app,D);
        for(const w of [320,375,390,430]){app.frame.style.width=w+"px";
          ["#routines .bknag","#weekCard .hint"].forEach(sel=>{const r=app.$(sel).getBoundingClientRect(),g=[r.left,w-r.right,r.width];vistos++;
            if(JSON.stringify(g)!==JSON.stringify([16,16,w-32]))mal.push(sel+" a "+w+" px: "+g);
            if(app.$(sel).getAttribute("style"))mal.push(sel+" con estilo en linea");});}}
      finally{st.remove();app.frame.style.width="400px";}
      expect(vistos).toBe(8);expect(mal).toEqual([]);});
    test("rp_hoy de otro día, de una rutina que no existe o con otra forma no cambia la tarjeta",app=>{
      ["{\"date\":\""+F.fecha(1)+"\",\"key\":\"gym_pierna\"}","{\"date\":\""+F.fecha(0)+"\",\"key\":\"no_existe\"}","[]","{roto","{}","5"].forEach(v=>{
        pon(app,Object.assign(F.conHoy(F.dueno(),{plan:"gym_tiron"}),{__crudo:{rp_hoy:v}}));
        expect({[v]:titulo(app)}).toEqual({[v]:"Tirón"});});});
    test("con el teléfono lleno «Otra rutina hoy» avisa y la tarjeta se queda como estaba",async app=>{
      pon(app,F.conHoy(F.dueno(),{plan:"gym_tiron"}));const S=app.w.Storage.prototype,orig=S.setItem;
      app.w.openHoy();
      S.setItem=function(k,v){if(k==="rp_hoy")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{opcion(app,"gym_pierna").click();}finally{S.setItem=orig;}
      await cierra(app);
      expect(titulo(app)).toBe("Tirón");
      expect(app.texto("#toast")).toContain("No cupo en el teléfono");});
  });
})();
