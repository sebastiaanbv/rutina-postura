/* «Que la app la arme» (HU-117): sin clave, sin permiso y sin red, la app elige los ejercicios de
   una rutina o de la semana entera. Se mira lo que se ve (la hoja, la tarjeta, aplicar, deshacer, otra
   propuesta) y, en muchas combinaciones, si lo que arma lo firmaria un entrenador. Datos inventados. */
(function(){
  const F=Fixtures,CLAVE="prueba-0000-no-es-una-clave-abcd",SIN=["rp_ui_racha"];
  const masa=(o)=>Object.assign({rp_prefs:{goal:"masa",material:"gimnasio",visto:true}},o||{}),salud=o=>Object.assign({rp_prefs:{goal:"salud",material:"casa",visto:true}},o||{});
  const llano=t=>t.replace(/\s+/g," ").trim(),suelta=app=>app.ev("sordoT=hojaT=-Infinity;typeof entToque==='undefined'||(entToque=-Infinity)"),hoja=app=>app.$("#planBody");
  const boton=(app,t,en)=>app.$$((en||"#planov")+" button, "+(en||"#planov")+" [role=button]").filter(x=>!x.closest("[hidden]")&&llano(x.textContent).indexOf(t)===0)[0];
  const toca=(app,t,en)=>{suelta(app);const b=boton(app,t,en);if(!b)throw new Error("no hay «"+t+"» en: "+llano((app.$(en||"#planBody")||{textContent:"(nada)"}).textContent).slice(0,600));b.click();};
  const rp=()=>{const o={};Object.keys(localStorage).filter(k=>/^(rp_|ia_)/.test(k)&&SIN.indexOf(k)<0).sort().forEach(k=>{o[k]=localStorage.getItem(k);});return o;};
  /* de Inicio a lo que se pregunta */
  async function abre(app,semilla){if(semilla)await app.arrancar(semilla);suelta(app);app.$('#nav .tab[data-v="home"]').click();suelta(app);app.$("#routines .nuevar").click();toca(app,"Que la app la arme");
    await app.hasta(()=>boton(app,"Armar"),5000,"las preguntas");suelta(app);}
  const pide=(app,...l)=>l.forEach(t=>toca(app,t)),carta=app=>app.$("#planBody .entcard"),dice=app=>llano(carta(app).textContent);
  const arma=app=>{toca(app,"Armar");if(!carta(app))throw new Error("no salio la tarjeta: "+llano(hoja(app).textContent));};
  const elegido=app=>app.$$("#planBody [aria-pressed=true]").filter(b=>!b.closest("[hidden]")).map(b=>llano(b.textContent));
  const nuevas=app=>{const r=(app.leer("rp_rutinas")||{r:{}}).r;return Object.keys(r).filter(k=>/^r_/.test(k)&&!r[k].del);};
  const libresDe=app=>DIAS.filter(i=>!app.w.esFuerza((app.leer("rp_plan")||[])[i])),DIAS=[0,1,2,3,4,5,6];
  const carga=async app=>{if(app.ev("typeof arArma")!=="function")await app.w.entCarga();};

  escenario("Armar sin clave · la hoja (HU-117)",Fixtures.largo(masa),()=>{
    test("con molestia en el pullover tampoco sale estirar el pecho en la puerta ni colgarse: es el mismo hombro (HU-131)",async app=>{await carga(app);
      for(const d of [masa(),salud()]){app.sembrar(d);for(const x of ["pec_puerta","wall_angels","colgado_escapular"])expect([x,app.ev("arSano("+JSON.stringify(x)+",['pullover_polea'])")]).toEqual([x,false]);
        for(const x of ["remo_maquina","pec_deck_inverso","extension_triceps_polea"])expect([x,app.ev("arSano("+JSON.stringify(x)+",['pullover_polea'])")]).toEqual([x,true]);}
      app.reiniciarMemoria();});
    test("los días que la semana armada deja libres son de descanso: Inicio no propone otra rutina, tampoco con una armada antes; la de postura sigue (HU-131)",async app=>{await carga(app);
      for(const [d,g] of [[masa(),"gym_empuje"],[salud(),"salud_fuerza_a"]]){
        app.sembrar(Object.assign({},d,{rp_plan:[null,null,null,null,null,"cuello_rostro",null]}));
        app.ev("(()=>{entS=null;mergeCustom();const c=arArma({que:'semana',dias:3,min:60,mas:null},0,[]).card.c[0];if(entTipo(c).h(c)!==true)throw new Error('no se aplica');})()");
        const p=app.leer("rp_plan");expect([libresDe(app).length>3,p.filter(v=>v==null).length]).toEqual([true,0]);
        for(const i of DIAS)await app.enZona("America/Bogota",()=>{const v=p[i];expect([i,app.w.rutinaTarjeta()]).toEqual([i,v==="rest"?null:v]);},"2026-10-"+String(12+i).padStart(2,"0")+"T17:00:00Z");
        /* la que se armo con una version de antes dejo esos dias sin nada puesto */
        app.w.jset("rp_plan",p.map(v=>v==="rest"?null:v));
        for(const i of libresDe(app))await app.enZona("America/Bogota",()=>{if(!app.leer("rp_plan")[i])expect([i,app.w.rutinaTarjeta()]).toEqual([i,null]);},"2026-10-"+String(12+i).padStart(2,"0")+"T17:00:00Z");
        /* sin semana armada, un dia sin nada puesto sigue proponiendo */
        app.w.jset("rp_plan",Array(7).fill(null));expect(app.w.rutinaTarjeta()).toBe(g);}
      app.reiniciarMemoria();});
    test("sin clave ni red: pregunta lo justo con algo ya elegido, no escribe nada hasta aplicar, y al deshacer todo queda como estaba",async app=>{
      await app.arrancar(masa({rp_plan:["gym_empuje","rest","gym_tiron","postura_movilidad","gym_pierna","rest","rest"]}));
      const antes=rp(),red=[],f0=app.w.fetch;app.w.fetch=(...a)=>{red.push(String(a[0]));return Promise.reject(new Error("sin red"));};
      try{await abre(app);app.ev("iaEnLinea=()=>false");
        /* tres preguntas y ya contestadas: los tres dias de su plan y lo que dura lo suyo */
        expect(elegido(app)).toEqual(["Mi semana","3","75","Nada en especial"]);
        expect(llano(hoja(app).textContent)).toContain("ganar músculo");expect(rp()).toEqual(antes);
        pide(app,"4","60");arma(app);expect(rp()).toEqual(antes);
        expect([app.$("#planov .ovpie").offsetParent,app.$("#planov .ovhead .x").offsetParent!==null]).toEqual([null,true]);   /* HU-128: abajo va «Aplicar», y se cierra sin aplicar con la × */
        const t=dice(app);expect(t).toContain("Tu semana, con 4 rutinas nuevas");expect(t).toContain("Las rutinas que ya tenías siguen guardadas.");expect(t).toContain("La meta pasa a 4 días de fuerza por semana.");
        expect(t).toContain("Torso 1");expect(t).toContain("Pierna 2");
        toca(app,"Aplicar");expect(dice(app)).toContain("Hecho");expect(red).toEqual([]);
        const p=app.leer("rp_plan"),n=nuevas(app);expect(n.length).toBe(4);expect(p.filter(k=>n.indexOf(k)>=0).length).toBe(4);
        /* las de fabrica siguen, y la postura del jueves solo se mueve si ese dia toca fuerza */
        ["gym_empuje","gym_tiron","gym_pierna"].forEach(k=>expect(app.w.hayRutina(k)).toBe(true));
        expect(p.filter(k=>/^gym_/.test(k||""))).toEqual([]);
        toca(app,"Deshacer");expect(dice(app)).toContain("Deshecho");const q=rp();delete q.ia_cambios;expect(q).toEqual(antes);
      }finally{app.w.fetch=f0;}});

    /* v58: con los tres del plan hechos, armar cuatro un domingo dejaba «3 de 4», y el lunes la racha en cero */
    test("un domingo, con la semana cumplida: los días nuevos que ya pasaron no se deben, la tarjeta lo dice y deshacer lo deja igual",async app=>{
      const h=[5,7,9,12,14,16].map((n,i)=>{const d="2026-10-"+String(n).padStart(2,"0"),k=["gym_empuje","gym_tiron","gym_pierna"][i%3];return {iso:d+"T20:00:00.000Z",day:"",date:d.slice(8)+"/"+d.slice(5,7)+"/"+d.slice(0,4),key:k,name:k,sets:12,vol:100,exDone:5,exTotal:5,dur:40,id:d+"_"+k};});
      await app.enZona("America/Bogota",async()=>{
        /* arrancar cambiaria de ventana, y con ella el reloj */
        app.sembrar(masa({rp_plan:["gym_empuje",null,"gym_tiron",null,"gym_pierna",null,null],rp_history:h,rp_weekgoal:{"2026-10-05":3}}));app.reiniciarMemoria();app.w.mergeCustom();app.w.apuntaPlan();app.w.renderHome();await abre(app);const w=()=>{const x=app.w.weekStats();return [x.hechas,x.goal,x.racha];},antes=w(),A=rp();expect(antes.slice(0,2)).toEqual([3,3]);
        pide(app,"4","60");arma(app);expect(dice(app)).toContain("La meta pasa a 4 días de fuerza por semana.Esta semana no se debe el que ya pasó.");expect(rp()).toEqual(A);
        toca(app,"Aplicar");expect(app.w.weekGoal()).toBe(4);expect(w()).toEqual(antes);
        toca(app,"Deshacer");expect(w()).toEqual(antes);const q=rp();delete q.ia_cambios;expect(q).toEqual(A);
      },"2026-10-18T15:00:00Z");app.reiniciarMemoria();});
    /* armar cinco un viernes con los tres hechos deja la semana en «3 de 4», y la racha en el aire hasta el sabado */
    test("con la semana cumplida, si armar más días la deja pendiente, la tarjeta dice en cuánto queda y qué falta (HU-120)",async app=>{
      const h=[5,7,9,12,14,16].map((n,i)=>{const d="2026-10-"+String(n).padStart(2,"0"),k=["gym_empuje","gym_tiron","gym_pierna"][i%3];return {iso:d+"T20:00:00.000Z",day:"",date:d.slice(8)+"/"+d.slice(5,7)+"/"+d.slice(0,4),key:k,name:k,sets:12,vol:100,exDone:5,exTotal:5,dur:40,id:d+"_"+k};});
      for(const [dia,n,queda] of [["16","5","Esta semana queda en 3 de 4: falta el sábado."],["16","6","Esta semana queda en 3 de 4: falta el sábado."],["17","6","Esta semana queda en 3 de 4: falta el de hoy."],["17","4",""],["18","5",""],["16","3",""]])await app.enZona("America/Bogota",async()=>{
        app.sembrar(masa({rp_plan:["gym_empuje",null,"gym_tiron",null,"gym_pierna",null,null],rp_history:h,rp_weekgoal:{"2026-10-05":3}}));app.reiniciarMemoria();app.w.mergeCustom();app.w.renderHome();await abre(app);const w=()=>{const x=app.w.weekStats();return x.hechas+" de "+x.goal;};expect(w()).toBe("3 de 3");
        pide(app,n,"60");arma(app);const t=dice(app);if(queda)expect([dia,n,t]).toEqual([dia,n,t.indexOf(queda)>=0?t:"… "+queda]);else expect([dia,n,/Esta semana queda/.test(t)]).toEqual([dia,n,false]);
        toca(app,"Aplicar");expect([dia,n,w()]).toEqual([dia,n,queda?"3 de 4":"3 de 3"]);
      },"2026-10-"+dia+"T15:00:00Z");app.reiniciarMemoria();});
    /* armar dos semanas seguidas dejaba diez rutinas en Gimnasio: Empuje, Empuje 2, Torso 1… */
    test("armar otra vez no las acumula: las que armó la app y nadie hizo ni tocó salen, la tarjeta dice cuáles y Deshacer las devuelve (HU-120)",async app=>{
      await app.arrancar(masa());const P=["gym_empuje","gym_tiron","gym_pierna"],nom=()=>nuevas(app).map(k=>app.ev("ROUTINES")[k].name).sort(),vez=async(...l)=>{await abre(app);pide(app,...l);arma(app);const t=dice(app);return t;};
      let t=await vez("4","60");expect(t).toContain("Las rutinas que ya tenías siguen guardadas.");expect(t).not.toContain("Salen ");toca(app,"Aplicar");expect(nom()).toEqual(["Pierna 1","Pierna 2","Torso 1","Torso 2"]);
      const antes=rp();t=await vez("4","75");expect(rp()).toEqual(antes);
      expect(t).toContain("Salen las que te armó la app y no llegaste a hacer ni a cambiar: Torso 1, Pierna 1, Torso 2 y Pierna 2. Las demás siguen guardadas.");
      /* los mismos nombres, y en los dias se ve cual es cual */
      expect(t).toContain("Torso 1 (la de antes)");toca(app,"Aplicar");expect(dice(app)).toContain("Hecho");expect(nom()).toEqual(["Pierna 1","Pierna 2","Torso 1","Torso 2"]);expect(app.ev("Object.keys(ROUTINES).some(k=>/la de antes/.test(ROUTINES[k].name))")).toBe(false);
      ["rp_doses","rp_swaps","rp_extras"].forEach(q=>expect(Object.keys(app.leer(q)||{}).filter(k=>/^r_/.test(k)&&nuevas(app).indexOf(k)<0)).toEqual([]));
      toca(app,"Deshacer");expect(dice(app)).toContain("Deshecho");const q=rp();[q,antes].forEach(o=>delete o.ia_cambios);expect(q).toEqual(antes);expect(nom()).toEqual(["Pierna 1","Pierna 2","Torso 1","Torso 2"]);
      /* y otra vez, y otra: nunca hay mas que las de la ultima */
      for(const [d,m] of [["3","75"],["5","60"],["2","45"]]){await vez(d,m);toca(app,"Aplicar");expect([d,nuevas(app).length,app.w.weekGoal()]).toEqual([d,+d,+d]);}
      P.forEach(k=>expect(app.w.hayRutina(k)).toBe(true));});
    test("solo salen esas: la hecha, la empezada, la que cambiaste en algo, la que pusiste en otro día, la suelta y las tuyas se quedan (HU-120)",async app=>{
      const TOCA={hecha:k=>app.w.jset("rp_history",[{iso:F.fecha(1)+"T20:00:00.000Z",date:F.fecha(1),key:k,name:"x",sets:9,vol:1,exDone:4,exTotal:5,dur:30,id:F.fecha(1)+"_"+k}]),
        "con series":k=>app.w.jset("rp_logs",{hack_squat:[{date:F.fecha(3),sets:[{w:40,reps:8}],k:k,t:1}]}),empezada:k=>app.w.jset("rp_session",{v:1,key:k,date:app.w.today(),startedAt:Date.now(),lastAt:Date.now(),log:{hack_squat:[{w:40,reps:8}]}}),
        "con un visto":k=>app.w.jset("rp_checks",{[app.w.today()]:{[k]:{hack_squat:true}}}),"con otro nombre":k=>expect(app.w.guardaRutina({k:k,name:"La mía"})).toBe(k),
        "con otras series":k=>{const id=app.ev("puestosFijos('"+k+"').filter(x=>!x.w)[0].id"),d=app.w.loadDoses();d[k]=d[k]||{};d[k][id]=Object.assign({},d[k][id],{sets:5});app.w.jset("rp_doses",d);},
        "con uno menos":k=>{const l=app.ev("puestosFijos('"+k+"').map(x=>x.id)");expect(app.w.guardaRutina({k:k,list:l.slice(0,-1)})).toBe(k);},"en otra fecha":k=>app.w.jset("rp_semana",{[app.w.dOffset(-2)]:k}),"para hoy":k=>app.w.jset("rp_hoy",{date:app.w.today(),key:k})};
      for(const q of Object.keys(TOCA)){await abre(app,masa());pide(app,"3","75");arma(app);toca(app,"Aplicar");const l=nuevas(app),k=l[0],n=app.ev("ROUTINES")[k].name;TOCA[q](k);app.w.mergeCustom();app.reiniciarMemoria();const suya=app.ev("ROUTINES")[k].name;
        await abre(app);pide(app,"4","60");arma(app);const t=dice(app);expect([q,/Salen las que/.test(t),t.split("Salen las que")[1].split("Las demás")[0].indexOf(n)>=0]).toEqual([q,true,false]);toca(app,"Aplicar");
        expect([q,dice(app).indexOf("Hecho")>=0,app.w.hayRutina(k)&&app.ev("ROUTINES")[k].name,l.slice(1).some(x=>app.w.hayRutina(x)),nuevas(app).length]).toEqual([q,true,suya,false,5]);}
      /* una suelta que pidio aparte, y una suya, aunque esten en la semana */
      await abre(app,masa());pide(app,"Una rutina","Torso");arma(app);toca(app,"Aplicar");const s=nuevas(app)[0],m=app.w.guardaRutina({name:"Mía",de:"gym_pierna"});app.w.ponPlan([s,null,m,null,null,null,null]);
      await abre(app);pide(app,"4","60");arma(app);expect(dice(app)).not.toContain("Salen las que");expect(dice(app)).toContain("Las rutinas que ya tenías siguen guardadas.");toca(app,"Aplicar");expect([s,m].every(k=>app.w.hayRutina(k))).toBe(true);
      app.reiniciarMemoria();});
    /* una propuesta vieja, en la charla o en otra pestaña, borraba las de la que se aplico despues y dejaba dias apuntando a nada */
    test("una propuesta de antes no borra lo que se armó después: si la semana ya no es la que dice, lo dice y no toca nada (HU-120)",async app=>{
      const con=()=>masa({__crudo:{ia_clave:CLAVE},ia_ajustes:{consentimiento:{v:3,fecha:"2026-12-01"}}}),huerfanos=()=>(app.leer("rp_plan")||[]).filter(k=>/^r_/.test(k||"")&&!app.w.hayRutina(k)),cierra=async q=>{suelta(app);app.w.history.back();await app.hasta(()=>!app.$("#"+q+".show"),3000,"cerrar "+q);await app.espera(60);},NO="Ya no se puede: tu semana o esas rutinas cambiaron desde esta propuesta. Ármala otra vez.";
      await app.arrancar(con());await abre(app);pide(app,"3","75");arma(app);toca(app,"Cámbialo hablando");await app.hasta(()=>app.$("#entov.show")&&app.$("#entLog .entcard"),5000,"el entrenador con la tarjeta");
      await cierra("entov");await abre(app);pide(app,"6","60");arma(app);toca(app,"Aplicar");const seis=nuevas(app),antes=rp();expect(seis.length).toBe(6);
      await cierra("planov");app.ev("entS=null");await app.w.entHabla();await app.hasta(()=>app.$("#entov.show")&&app.$("#entLog .entcard"),5000,"la charla");
      for(let i=0;i<2;i++){toca(app,"Aplicar","#entov");await app.espera(40);const q=rp();["ia_charla","ia_cambios"].forEach(k=>{delete q[k];});const z=Object.assign({},antes);["ia_charla","ia_cambios"].forEach(k=>{delete z[k];});
        expect(huerfanos()).toEqual([]);expect(nuevas(app)).toEqual(seis);expect(q).toEqual(z);expect(llano(app.$("#entLog").textContent)).toContain(NO);}
      /* deshecha la de seis, la semana vuelve a ser la que decia la primera: ahora si */
      await cierra("entov");expect(app.w.entDeshace(app.leer("ia_cambios")[0].id)).toEqual({});await app.w.entHabla();await app.hasta(()=>app.$("#entLog .entcard"),5000,"la charla");toca(app,"Aplicar","#entov");await app.hasta(()=>/Hecho/.test(app.$("#entLog").textContent),3000,"aplicada");
      expect([nuevas(app).length,huerfanos()]).toEqual([3,[]]);
      /* dos pestañas: la otra aplica, o hace o cambia una de las que esta iba a quitar. Ni al primer toque ni al segundo */
      const OTRA={"cambia la semana":ks=>{localStorage.setItem("rp_plan",JSON.stringify([ks[0],null,"gym_tiron",null,ks[1],null,null]));},
        "hace una":ks=>app.w.jset("rp_history",[{iso:F.fecha(1)+"T20:00:00.000Z",date:F.fecha(1),key:ks[0],name:"x",sets:9,vol:1,exDone:4,exTotal:5,dur:30,id:F.fecha(1)+"_"+ks[0]}]),
        "cambia una":ks=>{const d=app.w.loadDoses(),id=app.ev("puestosFijos('"+ks[0]+"').filter(x=>!x.w)[0].id");d[ks[0]]=d[ks[0]]||{};d[ks[0]][id]=Object.assign({},d[ks[0]][id],{sets:5});localStorage.setItem("rp_doses",JSON.stringify(d));}};
      for(const q of Object.keys(OTRA)){await abre(app,masa());pide(app,"3","75");arma(app);toca(app,"Aplicar");const ks=nuevas(app);await abre(app);pide(app,"4","60");arma(app);expect(dice(app)).toContain("Salen las que");OTRA[q](ks);const a=rp();
        for(let i=0;i<2;i++){toca(app,"Aplicar");await app.espera(40);expect([q,dice(app).indexOf(NO)>=0,JSON.stringify(rp())===JSON.stringify(a),huerfanos()]).toEqual([q,true,true,[]]);}
        /* armada otra vez, si */
        toca(app,"Cambiar lo que pedí");arma(app);toca(app,"Aplicar");expect([q,dice(app).indexOf("Hecho")>=0,huerfanos()]).toEqual([q,true,[]]);}
      app.reiniciarMemoria();});
    test("la marca de «la armó la app» se limpia si viene mal en una copia, y una sin marca nunca sale sola (HU-120)",async app=>{
      const L=x=>app.w.limpia("rp_rutinas",{v:1,r:{r_a:{name:"A",group:"Gimnasio",list:["hack_squat"],arma:x}}}).r.r_a.arma;expect([L("ab.3"),L(5),L({}),L(null)]).toEqual(["ab.3",undefined,undefined,undefined]);
      await abre(app,masa());pide(app,"3","75");arma(app);toca(app,"Aplicar");const o=app.leer("rp_rutinas");Object.keys(o.r).forEach(k=>{expect(typeof o.r[k].arma).toBe("string");delete o.r[k].arma;});app.w.jset("rp_rutinas",o);app.w.mergeCustom();
      await abre(app);pide(app,"4","60");arma(app);expect(dice(app)).not.toContain("Salen las que");});
    test("una rutina suelta: dice de qué, no toca la semana y lleva a verla",async app=>{
      await abre(app,masa());pide(app,"Una rutina");expect(elegido(app)).toEqual(["Una rutina","Cuerpo entero","60","Nada en especial"]);
      pide(app,"Torso","45","Espalda");arma(app);const t=dice(app);
      expect(t).toContain("Rutina nueva: Torso");expect(t).toContain("No va en tu semana");expect(t).not.toContain("dime");expect(app.leer("rp_plan")).toBe(null);
      toca(app,"Aplicar");expect(app.leer("rp_plan")).toBe(null);const k=nuevas(app)[0];expect(app.ev("ROUTINES")[k].name).toBe("Torso");
      /* lo que pidio priorizar va primero */
      expect(app.ev("musculoDe(puestosFijos('"+k+"').filter(x=>!x.w)[0].id)")).toBe("espalda");
      toca(app,"Ver la rutina");await app.hasta(()=>app.activa()==="routine",3000,"la rutina");expect(app.ev("curRoutine")).toBe(k);});

    test("«Otra propuesta» da otra distinta y con lo mismo cubierto; cuando se acaban, vuelve a la primera y lo dice",async app=>{
      await abre(app,masa());pide(app,"4","60");arma(app);const vistas=[],lleva=()=>app.ev("JSON.stringify(arX.c[0].rutinas.map(r=>r.lista.map(x=>x.ejercicio)))"),cubre=()=>app.ev("crEnsaya(()=>{entTipo(arX.c[0]).h(arX.c[0]);return ['pecho','espalda','cuadriceps','isquios'].map(m=>plannedSets(m)/muscGoal()[m]);})");
      vistas.push(lleva());const c0=cubre();toca(app,"Otra propuesta");expect(lleva()).not.toBe(vistas[0]);const a=JSON.parse(vistas[0]),b=JSON.parse(lleva());
      /* cambia de verdad: al menos tres ejercicios de fuerza en la semana */
      expect(b.flat().filter((x,i,l)=>l.indexOf(x)===i&&a.flat().indexOf(x)<0||b[0].indexOf(x)>=0&&a[0].indexOf(x)<0).length>=3).toBe(true);
      cubre().forEach((x,i)=>expect(x>=Math.min(1,c0[i])*.8).toBe(true));expect(rp().rp_rutinas).toBe(undefined);
      let vuelta=false;for(let i=0;i<8&&!vuelta;i++){toca(app,"Otra propuesta");vuelta=lleva()===vistas[0];}
      expect(vuelta).toBe(true);expect(llano(app.$("#toast").textContent)).toContain("vuelvo a la primera");});

    test("desde los días de la semana: usa los marcados, y con «Cambiar lo que pedí» vuelve a las preguntas",async app=>{
      await app.arrancar(masa({rp_plan:["rest","gym_empuje","rest","gym_tiron","rest","gym_pierna","rest"]}));suelta(app);app.w.pideSemana();toca(app,"Que la app arme las rutinas");
      await app.hasta(()=>boton(app,"Armar"),5000,"las preguntas");expect(elegido(app)[1]).toBe("3");arma(app);toca(app,"Aplicar");
      const n=nuevas(app),p=app.leer("rp_plan");expect([1,3,5].every(i=>n.indexOf(p[i])>=0)).toBe(true);expect([0,2,4,6].map(i=>p[i])).toEqual(["rest","rest","rest","rest"]);
      toca(app,"Deshacer");toca(app,"Cambiar lo que pedí");expect(elegido(app)[1]).toBe("3");});

    test("«Cámbialo hablando» sale solo con el entrenador activo, y le lleva la propuesta entera",async app=>{
      await abre(app,masa());arma(app);expect(boton(app,"Cámbialo hablando")).toBe(undefined);
      await app.arrancar(masa({__crudo:{ia_clave:CLAVE},ia_ajustes:{consentimiento:{v:3,fecha:"2026-12-01"}}}));const f={ll:[],APIError:class extends Error{}};
      const crea=async b=>{f.ll.push(JSON.parse(JSON.stringify(b)));return {content:[{type:"text",text:"Dime qué cambio."}],stop_reason:"end_turn",usage:{input_tokens:3,output_tokens:4}};};
      app.w.__iaFalsa={Anthropic:{APIError:f.APIError},cliente:{messages:{create:crea},beta:{messages:{create:crea}},models:{list:async()=>({data:[]})}}};
      try{await abre(app);arma(app);const uno=app.ev("arX.c[0].rutinas[0]");toca(app,"Cámbialo hablando");
        await app.hasta(()=>app.$("#entov.show")&&app.$("#entLog .entcard"),5000,"el entrenador con la tarjeta");suelta(app);
        expect(llano(app.$("#entLog").textContent)).toContain("Tu semana, con 3 rutinas nuevas");expect(boton(app,"Aplicar","#entov")!==undefined).toBe(true);expect(boton(app,"Otra propuesta","#entov")).toBe(undefined);
        const el=app.$("#entTxt");el.value="menos pierna";el.dispatchEvent(new app.w.Event("input"));app.$("#entGo").click();await app.hasta(()=>f.ll.length&&!app.ev("entS.fase"),8000,"la respuesta");
        const va=JSON.stringify(f.ll[0].messages);expect(va).toContain(uno.nombre);uno.lista.forEach(x=>expect(va).toContain(x.ejercicio));
      }finally{delete app.w.__iaFalsa;}});

    test("con una molestia anotada, lo pregunta ahí mismo, ya contestado con lo prudente; «Ya no» la trae de vuelta sin borrar lo anotado, y se aplica (HU-120)",async app=>{
      /* dos veces en cuatro semanas: con «Sigue» la app ni la propone */
      const s=masa({rp_plan:["gym_empuje","rest","gym_tiron","rest","gym_pierna","rest","rest"],rp_pain:{press_hombro_db:[F.fecha(9),F.fecha(2)],chin_tuck:[F.fecha(3)]}}),lleva=()=>app.ev("JSON.stringify(arX.c[0].rutinas.map(r=>r.lista))");
      const sin=Object.assign({},s);delete sin.rp_pain;await abre(app,sin);expect(llano(hoja(app).textContent)).not.toContain("molestando");arma(app);const normal=lleva();
      await abre(app,s);const t=llano(hoja(app).textContent);expect(t).toContain("Press de hombro con mancuernas, hace 2 días: ¿sigue molestando?");
      /* la del cuello no cambia nada de lo que se arma: no se pregunta */
      expect((t.match(/¿sigue molestando\?/g)||[]).length).toBe(1);expect(elegido(app)).toContain("Sigue");
      const antes=rp();arma(app);expect(lleva()).not.toContain("press_hombro_db");expect(dice(app)).toContain("Press de hombro con mancuernas");expect(dice(app)).toContain("consúltalo");
      toca(app,"Cambiar lo que pedí");toca(app,"Ya no");expect(elegido(app)).toContain("Ya no");expect(elegido(app)).not.toContain("Sigue");arma(app);
      expect(lleva()).toBe(normal);expect(dice(app)).toContain("Ya no molesta y cuenta como siempre: Press de hombro");expect(dice(app)).not.toContain("consúltalo");expect(rp()).toEqual(antes);
      toca(app,"Otra propuesta");toca(app,"Aplicar");expect(dice(app)).toContain("Hecho");expect(app.leer("rp_pain")).toEqual(s.rp_pain);
      toca(app,"Deshacer");const q=rp();delete q.ia_cambios;expect(q).toEqual(antes);});

    test("aplicada, dice dónde se deshace más tarde, y ahí se deshace sin clave; si oculto ese botón, no lo nombra",async app=>{
      await abre(app,masa());const antes=rp();arma(app);toca(app,"Aplicar");expect(llano(hoja(app).textContent)).toContain("Para deshacerlo más tarde: Entrenador, «Cambios».");
      await app.arrancar(Object.assign({__crudo:Object.assign({},rp())}));suelta(app);await app.w.entHabla();await app.hasta(()=>boton(app,"Cambios","#entov"),5000,"el entrenador");toca(app,"Cambios","#entov");toca(app,"Deshacer","#entov");
      const q=rp();delete q.ia_cambios;expect(q).toEqual(antes);
      await abre(app,masa({ia_ajustes:{sinBoton:true}}));arma(app);toca(app,"Aplicar");const t=llano(hoja(app).textContent);expect(t).not.toContain("Entrenador");expect(t).toContain("Para deshacerlo más tarde: Ajustes, «Últimos cambios».");});

    test("con esta semana en descanso, la semana nueva empieza después: lo dice antes de aplicar, también en otra propuesta, y al deshacer vuelve todo (HU-115)",async app=>{
      const hoy=(new Date().getDay()+6)%7,plan=Array(7).fill(null);[hoy,(hoy+2)%7].forEach(i=>{plan[i]="gym_empuje";});const F0=n=>F.fecha(-n),LEMA="Esta semana sigue de descanso.";
      await abre(app,masa({rp_plan:plan}));pide(app,"4","45");arma(app);expect(dice(app)).not.toContain(LEMA);
      await app.arrancar(masa({rp_plan:plan}));app.w.ponSemana(Object.fromEntries([0,1,2,3,4,5,6].filter(i=>i>=hoy).map(i=>[F0(i-hoy),"rest"])));app.w.renderHome();expect(app.w.semDescanso(F0(0))).toBe(true);
      await abre(app);const antes=rp();pide(app,"6","45");arma(app);expect(dice(app)).toContain(LEMA);toca(app,"Otra propuesta");expect(dice(app)).toContain(LEMA);expect(rp()).toEqual(antes);
      toca(app,"Aplicar");expect(dice(app)).toContain("Hecho");expect(app.w.semDescanso(F0(0))).toBe(true);
      /* de hoy al domingo, nada de fuerza; desde el lunes, los seis dias nuevos */
      const n=nuevas(app),dias=[];for(let i=0;i<14-hoy;i++){const v=app.w.planDe(F0(i));dias.push(i<7-hoy?n.indexOf(v)<0:v);}
      expect(dias.slice(0,7-hoy)).toEqual(Array(7-hoy).fill(true));expect(dias.slice(7-hoy).filter(v=>n.indexOf(v)>=0).length).toBe(6);
      toca(app,"Deshacer");const q=rp();delete q.ia_cambios;expect(q).toEqual(antes);expect(app.w.semDescanso(F0(0))).toBe(true);});

    test("si no se pudo bajar lo que hace falta, lo dice y deja reintentar",async app=>{
      await app.arrancar(masa());const c0=app.w.entCarga;app.w.entCarga=()=>Promise.reject(new Error("sin red"));
      try{suelta(app);app.$("#routines .nuevar").click();toca(app,"Que la app la arme");await app.hasta(()=>app.$("#planBody [role=alert]"),3000,"el aviso");expect(llano(hoja(app).textContent)).toContain("No se pudo abrir");}finally{app.w.entCarga=c0;}
      app.w.closePlan();await app.hasta(()=>!app.$("#planov.show"),3000,"que cierre");await abre(app);expect(boton(app,"Armar")!==undefined).toBe(true);});

    test("con el teléfono lleno, o con la propuesta de otro día, no se guarda nada y lo dice",async app=>{
      await abre(app,masa());arma(app);const antes=rp(),S=app.w.Storage.prototype,s0=S.setItem;
      S.setItem=function(k){if(/^rp_/.test(k)){const e=new Error("lleno");e.name="QuotaExceededError";throw e;}return s0.apply(this,arguments);};
      try{toca(app,"Aplicar");}finally{S.setItem=s0;}
      expect(app.$("#planBody [role=alert]")!==null).toBe(true);expect(rp()).toEqual(antes);
      app.ev("arX.dia='2020-01-01'");toca(app,"Aplicar");expect(dice(app)).toContain("de otro día");expect(rp()).toEqual(antes);});

    test("«Nueva rutina» sigue corta, y a 320 px con la letra al 200 % nada se sale y todo se toca",async app=>{
      const r=app.doc.documentElement,w0=app.frame.style.width;
      try{app.frame.style.width="320px";for(const s of [masa,salud]){await app.arrancar(s());app.frame.style.width="320px";app.doc.documentElement.style.fontSize="200%";suelta(app);app.$("#routines .nuevar").click();
        const mide=que=>{const b=hoja(app);expect([que,b.scrollWidth<=b.clientWidth+1]).toEqual([que,true]);
          app.$$("#planBody button,#planBody [role=button],#planBody summary").filter(x=>x.offsetParent).forEach(x=>{const q=x.getBoundingClientRect();expect([que,llano(x.textContent),q.height>=43.5&&q.width>=43.5,q.right<=321]).toEqual([que,llano(x.textContent),true,true]);});};
        expect(app.$$("#planBody > *").length<=3).toBe(true);mide("nueva");toca(app,"Que la app la arme");await app.hasta(()=>boton(app,"Armar"),5000,"las preguntas");mide("preguntas");arma(app);app.$$("#planBody details").forEach(d=>{d.open=true;});mide("tarjeta");toca(app,"Aplicar");mide("hecho");}}
      finally{r.style.fontSize="";app.frame.style.width=w0;}});
  });

  /* ---- una rutina larga, mas corta para siempre (HU-120) ---- */
  escenario("Dejarla en 60 min · acortar una rutina para siempre (HU-120)",Fixtures.largo(masa),()=>{
    const SOBRA="Solo sale lo que le sobra a tu semana: a ningún músculo le falta por esto.",P=["gym_empuje","rest","gym_tiron","rest","gym_pierna","rest","rest"],edita=async(app,k,d)=>{
        /* la hoja, cerrada: con ella abierta de antes no se veia que se pintaba antes de abrirla */
        if(app.$("#planov").classList.contains("show")){app.w.closePlan();await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"la hoja cerrada");}app.sembrar(d||masa({rp_plan:P}));app.reiniciarMemoria();app.w.mergeCustom();app.w.weekStats();app.w.openRoutine(k);suelta(app);app.w.openEditor(k);suelta(app);},
      min=(app,k)=>app.ev("minutosCon('"+k+"',null,true)"),corta=async(app,t)=>{toca(app,t||"Dejarla en 60 min","#editor");await app.hasta(()=>carta(app)||app.$("#planBody .caveatbox,#planBody .finempty"),5000,"la tarjeta");suelta(app);};
    test("en «Editar rutina» de una larga: la tarjeta dice cuánto dura, qué sale y a qué metas no llega; aplica y deshace, sin red y sin tocar las demás",async app=>{
      const red=[],f0=app.w.fetch;try{for(const k of P.filter(x=>x!=="rest")){await edita(app,k);const antes=rp(),n=app.ev("ROUTINES")[k].name,M=min(app,k),ids=app.ev("puestosFijos('"+k+"').map(x=>x.id)");expect(M>60).toBe(true);
        app.w.fetch=(...a)=>{red.push(String(a[0]));return Promise.reject(new Error("sin red"));};
        await corta(app);const t=dice(app);expect(t).toContain("Más corta: "+n);expect(t).toContain("Dura"+M+" min");expect(t).toMatch(/Sale: /);expect([k,/no llegan? a su meta/.test(t),t.indexOf(SOBRA)>=0]).toEqual([k,true,false]);expect(t).toContain("Para siempre. Lo que ya registraste se queda.");expect(t).toContain("Cómo queda");expect(rp()).toEqual(antes);
        expect(app.$("#planBody").textContent).toContain("«¿Menos tiempo?»");
        expect(boton(app,"Otra propuesta")).toBe(undefined);toca(app,"Dejarla así");await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"la hoja cerrada");expect(rp()).toEqual(antes);await corta(app);toca(app,"Aplicar");expect(dice(app)).toContain("Hecho");expect(red).toEqual([]);
        const T=app.ev("puestosFijos('"+k+"').filter(x=>!x.w).map(x=>x.id)"),m=min(app,k);expect([k,m<=60&&m>=50,T.length>=6&&T.length<=9]).toEqual([k,true,true]);
        /* los dos primeros no se van, y lo que queda sigue en su orden */
        expect(T.slice(0,2)).toEqual(app.ev("FABRICA['"+k+"'].list").filter(id=>ids.indexOf(id)>=0&&!app.ev("puestosFijos").call(null,k).some(x=>x.w&&x.id===id)&&T.indexOf(id)>=0).slice(0,2));expect(T.map(id=>ids.indexOf(id)).every((x,i,l)=>!i||x>l[i-1])).toBe(true);
        /* el editor, detras, ya la enseña corta */
        expect(app.$$("#editor .ex").length).toBe(app.ev("puestosFijos('"+k+"').length"));expect(boton(app,"Dejarla en","#editor")).toBe(undefined);
        P.filter(x=>x!=="rest"&&x!==k).forEach(x=>expect((app.leer("rp_rutinas")||{r:{}}).r[x]).toBe(undefined));
        toca(app,"Deshacer");expect(dice(app)).toContain("Deshecho");const q=rp();delete q.ia_cambios;expect(q).toEqual(antes);expect([min(app,k),app.$$("#editor .ex").length]).toEqual([M,ids.length]);app.w.fetch=f0;}
      }finally{app.w.fetch=f0;}});
    test("con 45 en la misma hoja, y nunca deja en cero un músculo grande que la rutina ya trabajaba si cabe",async app=>{
      for(const k of ["gym_empuje","gym_tiron","gym_pierna"]){await edita(app,k);const A=await app.ev("(async()=>{await entCarga();return crSuma('"+k+"');})()");await corta(app);toca(app,"45");const t=dice(app);toca(app,"Aplicar");expect(min(app,k)<=45).toBe(true);
        const B=app.ev("crSuma('"+k+"')");
        const G={gym_empuje:["pecho","triceps"],gym_tiron:["espalda","biceps"],gym_pierna:["cuadriceps","isquios","gluteo"]}[k];G.forEach(m=>expect([k,m,B[m]>=Math.min(4,A[m]*.5)]).toEqual([k,m,true]));expect(t).toContain("Sale: ");
        /* lo que manda es la semana: a 45, ninguno de los que la semana trabaja se queda en menos de la mitad de su meta */
        const S=app.ev("Object.keys(muscGoal()).filter(m=>AR_PESO[m]>.2).map(m=>[m,plannedSets(m)>=muscGoal()[m]/2])");expect([k].concat(S)).toEqual([k].concat(S.map(x=>[x[0],true])));}});
    /* quitaba las laterales y la contractora, que no llegaban a su meta, y dejaba cuatro curls con el biceps en 17 de 12 */
    const SEM="Object.fromEntries(Object.keys(muscGoal()).map(m=>[m,[plannedSets(m),muscGoal()[m]]]))",
      /* [ejercicio, series, musculo, basico] de los que no calientan */
      LOS=k=>"puestosFijos('"+k+"').filter(x=>!x.w).map(x=>[x.id,dose('"+k+"',x.id,true).sets,musculoDe(x.id),esGrande(x.id)])";
    test("sale lo que a la semana le sobra y no lo que le falta: ninguna meta cumplida se pierde, ni acortando las tres, y la tarjeta dice lo que pierde cada músculo",async app=>{
      for(const d of ["dueno","dosAnos"])for(const todas of [false,true]){const ks=["gym_empuje","gym_tiron","gym_pierna"];
        for(const k of ks){if(!todas||k===ks[0])await edita(app,k,F[d]());else{app.w.closePlan();await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"la hoja cerrada");app.w.openEditor(k);suelta(app);}
          const A=app.ev(SEM),L=app.ev(LOS(k)),es=[d,todas,k];await corta(app);const t=dice(app);toca(app,"Aplicar");expect(dice(app)).toContain("Hecho");
          const B=app.ev(SEM),Q=Object.fromEntries(app.ev(LOS(k)).map(x=>[x[0],x[1]]));expect([es,min(app,k)<=60]).toEqual([es,true]);
          Object.keys(A).forEach(m=>{const [a,g]=A[m],b=B[m][0];expect([es,m,a>=g&&b<g]).toEqual([es,m,false]);
            if(b<a&&b<g){const q=app.ev("crMus('"+m+"')+' de '+fmtC("+a+")+' a '+fmtC("+b+")+' (meta "+g+")'");expect([es,t.indexOf(q)>=0?q:t]).toEqual([es,q]);}});
          /* un basico no pierde nada mientras a un suelto de su musculo le quede que perder */
          L.filter(x=>x[3]&&(Q[x[0]]||0)<x[1]).forEach(x=>L.filter(y=>!y[3]&&y[2]===x[2]).forEach(y=>expect([es,x[0],y[0],(Q[y[0]]||0)<=(Q[x[0]]?2:0)]).toEqual([es,x[0],y[0],true])));
          if(!todas&&k==="gym_tiron"){expect([es,Q.elevaciones_laterales,!!Q.pec_deck]).toEqual([es,3,true]);expect(B.biceps[0]<=13&&B.biceps[0]>=12).toBe(true);expect(B.delt_lateral[0]).toBe(A.delt_lateral[0]);}
          if(!todas&&k==="gym_pierna")expect([es,Q.elevaciones_laterales,B.delt_lateral[0]]).toEqual([es,2,A.delt_lateral[0]]);}}});
    /* lo que no sale nunca, por mucho que se acorte: se mira en lo que decide arRecorta, con cada uno puesto de primero */
    test("nunca saca uno de los dos primeros; en casa, tampoco el calentamiento ni los de equilibrio; y cuenta las veces que la rutina toca por semana",async app=>{
      const L=["curl_barra","curl_predicador","press_banca_db","jalon_pecho","remo_maquina","elevaciones_laterales","curl_biceps_db","curl_concentrado","curl_femoral_sentado","extension_cuadriceps","elevacion_pantorrilla"],
        corte=(k,n)=>app.ev("(()=>{const T=puestosFijos('"+k+"').filter(x=>!x.w).map(x=>x.id),r=arRecorta('"+k+"',"+n+");return r?[T.slice(0,2).filter(x=>r.quitar.indexOf(x)>=0),r.quitar.filter(x=>NO_SE_QUITAN.indexOf(x)>=0||puestosFijos('"+k+"').some(y=>y.w&&y.id===x)),r.quitar.length]:null;})()");
      await app.w.entCarga();let n=0,q=0;
      for(let i=0;i<L.length;i++){app.sembrar(masa({rp_plan:P}));app.reiniciarMemoria();app.w.mergeCustom();const k=app.w.guardaRutina({name:"R"+i,group:"Gimnasio",list:L.slice(i).concat(L.slice(0,i)),ordena:false});
        for(const m of [45,35,25]){const r=corte(k,m);if(r){n++;q+=r[2];expect([i,m,r[0]]).toEqual([i,m,[]]);}}}
      expect([n>L.length,q>n]).toEqual([true,true]);n=q=0;
      /* y con el calentamiento largo, que es cuando tienta quitarlo */
      for(const largo of [false,true])for(const k of ["salud_fuerza_a","salud_fuerza_b","salud_equilibrio"]){app.sembrar(F.madre());app.reiniciarMemoria();app.w.mergeCustom();
        if(largo)app.w.jset("rp_doses",{[k]:Object.fromEntries(app.ev("puestosFijos('"+k+"').filter(x=>x.w).map(x=>x.id)").map(x=>[x,{sets:4}]))});
        for(const f of [.9,.8,.7,.6,.5,.4]){const m=Math.round(min(app,k)*f),r=corte(k,m);if(r){n++;q+=r[2];expect([k,largo,m,r[0],r[1]]).toEqual([k,largo,m,[],[]]);}}}
      expect([n>8,q>n]).toEqual([true,true]);
      /* dos dias de Tiron: cada serie que sale falta dos veces */
      for(const k of ["gym_tiron","gym_empuje","gym_pierna"])for(const m of [60,45]){await edita(app,k,masa({rp_plan:[k,"rest","gym_empuje",k,"gym_pierna","rest","rest"]}));const A=app.ev(SEM);await corta(app);if(m===45)toca(app,"45");toca(app,"Aplicar");const B=app.ev(SEM);
        expect([k,m,Object.keys(A).filter(x=>A[x][0]>=A[x][1]&&B[x][0]<B[x][1])]).toEqual([k,m,[]]);}
      app.reiniciarMemoria();});
    test("si no cabe sin bajar de una meta que se cumplía, la tarjeta lo dice; y si solo sale lo que sobra, también",async app=>{
      const k="gym_pierna";await edita(app,k,F.dueno());const A=app.ev(SEM);await corta(app);toca(app,"45");const t=dice(app);toca(app,"Aplicar");const B=app.ev(SEM),de=Object.keys(A).filter(m=>A[m][0]>=A[m][1]&&B[m][0]<B[m][1]);
      expect(de.length>0).toBe(true);expect(t).toMatch(/Dejan? de llegar a su meta, porque sin eso no cabe: /);de.forEach(m=>expect(t.split("sin eso no cabe: ")[1].split(").")[0]).toContain(app.ev("crMus('"+m+"')")));
      /* con los dos grandes a 90 s de descanso: a 120, y descansando tambien entre ejercicios (HU-132), ya no sobra tanto */
      const q="gym_tiron";await edita(app,q,Object.assign(F.dosAnos(),{rp_doses:{[q]:{jalon_pecho:{rest:90},remo_maquina:{rest:90}}}}));const a=app.ev(SEM);await corta(app);const z=dice(app);toca(app,"Aplicar");const b=app.ev(SEM);
      expect([min(app,q)<=60,Object.keys(a).filter(x=>b[x][0]<a[x][0]&&b[x][0]<b[x][1])]).toEqual([true,[]]);expect(z).toContain(SOBRA);expect(z).not.toMatch(/no llegan? a su meta/);app.reiniciarMemoria();});
    test("solo se ofrece si pasa de 60 min y es de fuerza; a medias hoy no se acorta, y lo dice; una tuya también, y lo de solo hoy no cuenta",async app=>{
      await edita(app,"postura_movilidad");expect(boton(app,"Dejarla en","#editor")).toBe(undefined);
      const k="gym_empuje",id=app.ev("puestosFijos('gym_empuje').filter(x=>!x.w)[0].id"),s={v:1,key:k,date:F.fecha(0),startedAt:Date.now()-6e5,lastAt:Date.now(),stepi:6,src:"guided",log:{[id]:[{w:30,reps:8,t:Date.now()}]}};
      await edita(app,k,masa({rp_plan:P,rp_session:s}));const antes=rp();await corta(app);expect(app.$("#planBody").textContent).toContain("a medias");expect(carta(app)).toBe(null);expect(rp()).toEqual(antes);
      /* recortada solo por hoy a 30: la de siempre sigue larga y se ofrece igual, sobre la entera */
      await app.w.entCarga();await edita(app,k);const M=min(app,k),entera=app.ev("JSON.stringify(arRecorta('gym_empuje',60))");expect(app.w.ponRecorte(k,30)).toBe(true);app.w.pintaEditor();expect(min(app,k)).toBe(M);expect(app.ev("JSON.stringify(arRecorta('gym_empuje',60))")).toBe(entera);expect(!!boton(app,"Dejarla en 60 min","#editor")).toBe(true);
      const l=["hack_squat","prensa_inclinada","press_banca_db","fondos_paralelas","jalon_pecho","remo_maquina","press_hombro_db","elevaciones_laterales","curl_barra","curl_predicador","extension_triceps_polea","curl_femoral_sentado","elevacion_pantorrilla"];
      app.sembrar(masa());app.reiniciarMemoria();app.w.mergeCustom();const m=app.w.guardaRutina({name:"Todo",group:"Gimnasio",list:l,ordena:true});await edita(app,m,masa({rp_rutinas:app.leer("rp_rutinas")}));expect(min(app,m)>75).toBe(true);await corta(app);expect(dice(app)).toContain("Más corta: Todo");toca(app,"Aplicar");
      expect(min(app,m)<=60).toBe(true);expect(app.ev("puestosFijos('"+m+"')").length>=6).toBe(true);app.reiniciarMemoria();});
    test("a una de 61 o 62 min no se le ofrece dejarla en 60: la que ya se acortó sumó uno o dos con el descanso entre ejercicios (HU-132)",async app=>{
      const f=app.w.minutosCon;try{for(const [m,sale] of [[60,false],[62,false],[63,true]]){app.w.minutosCon=(k,c,s,l)=>k==="gym_empuje"&&!c&&!l?m:f(k,c,s,l);await edita(app,"gym_empuje");
        const h=app.w.mediasHTML([{k:"gym_empuje",m:5,de:6}]).h;expect([m,!!boton(app,"Dejarla en","#editor"),/60 min/.test(h),/Quita lo que casi nunca haces/.test(h)]).toEqual([m,sale,sale,!sale]);}}finally{app.w.minutosCon=f;}app.reiniciarMemoria();});
    test("si otra pestaña cambió la rutina con la propuesta a la vista, no la pisa: lo dice, y al volver a pedirla sale con lo nuevo",async app=>{
      const k="gym_empuje";await edita(app,k);await corta(app);const id=app.ev("puestosFijos('gym_empuje').filter(x=>!x.w)[0].id");localStorage.setItem("rp_doses",JSON.stringify({[k]:{[id]:{sets:5}}}));const a=rp();
      for(let i=0;i<2;i++){toca(app,"Aplicar");await app.espera(40);expect(dice(app)).toContain("Ya no se puede: la rutina cambió desde esta propuesta. Cierra y vuelve a abrirla.");expect(rp()).toEqual(a);}
      toca(app,"45");toca(app,"60");toca(app,"Aplicar");expect(dice(app)).toContain("Hecho");expect(min(app,k)<=60).toBe(true);app.reiniciarMemoria();});
    test("a 320 px con la letra al 200 % nada se sale y todo se toca",async app=>{const w0=app.frame.style.width,r=app.doc.documentElement;
      try{app.frame.style.width="320px";await edita(app,"gym_pierna");r.style.fontSize="200%";await corta(app);const b=hoja(app);app.$$("#planBody details").forEach(d=>{d.open=true;});expect(b.scrollWidth<=b.clientWidth+1).toBe(true);
        app.$$("#planBody button,#planBody summary").concat(app.$$("#editor .edpie button")).filter(x=>x.offsetParent).forEach(x=>{const q=x.getBoundingClientRect();expect([llano(x.textContent),q.height>=43.5&&q.width>=43.5,q.right<=321]).toEqual([llano(x.textContent),true,true]);});}
      finally{r.style.fontSize="";app.frame.style.width=w0;app.reiniciarMemoria();}});
  });

  /* ---- lo que arma, mirado como un entrenador ---- */
  /* {t: titulo, n: todo lo que se dice, d: los dias, R: [{n, M, T: los que no calientan, su: series}], g: {musculo: [series, meta]}} o {e} */
  const MIRA=`(function(o,v){entS=null;mergeCustom();const r=arArma(o,v||0,[]);if(!r.card)return r;const x=r.card,c=x.c[0];return crEnsaya(()=>{const ya=Object.keys(ROUTINES);if(entTipo(c).h(c)!==true)return {e:"no se aplica: "+entPorque};
    const ks=Object.keys(ROUTINES).filter(k=>ya.indexOf(k)<0),G=muscGoal();
    return {t:x.v[0].t,n:x.v[0].n.concat(x.cu||[]).join(" "),d:loadPlan(),nom:ks.map(k=>ROUTINES[k].name),ya:ya.map(k=>ROUTINES[k].name),R:ks.map(k=>{const l=puestosFijos(k);return {k:k,n:ROUTINES[k].name,g:ROUTINES[k].group,M:crMin(k),W:l.filter(y=>y.w).map(y=>y.id),T:l.filter(y=>!y.w).map(y=>y.id),P:l.filter(y=>!y.w).map(y=>patronDe(y.id)),su:crSuma(k),
        al:[].concat(...l.map(y=>misAlt(k,y.o))),alt:l.filter(y=>!y.w&&CR_OCUPA.indexOf(crEq(y.id))>=0).map(y=>[y.id,misAlt(k,y.o).length])};}),g:Object.fromEntries(Object.keys(G).map(m=>[m,[plannedSets(m),G[m]]]))};});})`;
  const mira=(app,o,v)=>app.ev(MIRA+"("+JSON.stringify(o)+","+(v||0)+")"),GRANDES=["pecho","espalda","cuadriceps","isquios","gluteo"];
  const sem=(dias,min,mas)=>({que:"semana",dias:dias,min:min,mas:mas||null}),rut=(de,min,mas)=>({que:"rutina",de:de,min:min,mas:mas||null});
  const pon=(app,d)=>{app.sembrar(d);app.reiniciarMemoria();app.w.mergeCustom();};
  /* HU-120: lo que un entrenador quitaria con cada cosa que duele (no) y lo que, compartiendo musculo, si dejaria (si). Escrito
     aqui a mano, sin mirar la tabla de la app: fuera de esas dos listas manda la regla de siempre */
  const DUELE={press_hombro_db:{si:"extension_triceps_polea",no:"press_hombro_db press_banca_db fondos_paralelas flexiones flexiones_inclinadas aperturas_db cruce_poleas elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_db press_frances pullover_polea colgado_escapular circulos_brazos"},
    press_banca_db:{si:"extension_triceps_polea",no:"press_banca_db fondos_paralelas flexiones flexiones_pared flexiones_inclinadas aperturas_db cruce_poleas pec_deck press_hombro_db press_frances extension_triceps_sobrecabeza_polea pullover_polea colgado_escapular"},
    /* el hombro, y no solo el musculo que lo mueve: apoyarse en el, llevarlo arriba o estirarlo con peso */
    elevaciones_laterales:{si:"",no:"elevaciones_laterales press_hombro_db fondos_paralelas fondos_banco press_frances extension_triceps_sobrecabeza_polea extension_triceps_db pullover_polea aperturas_db colgado_escapular wall_angels circulos_brazos"},
    rotacion_externa_db:{si:"jalon_pecho remo_maquina remo_polea remo_db remo_banda",no:"rotacion_externa_db elevaciones_laterales press_hombro_db fondos_paralelas fondos_banco press_frances extension_triceps_sobrecabeza_polea extension_triceps_db pullover_polea aperturas_db colgado_escapular wall_angels"},
    pec_deck:{si:"extension_triceps_polea",no:"pec_deck cruce_poleas aperturas_db press_banca_db fondos_paralelas flexiones press_hombro_db press_frances extension_triceps_sobrecabeza_polea colgado_escapular"},
    jalon_pecho:{si:"remo_maquina remo_polea remo_db pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado curl_biceps_db curl_concentrado",no:"jalon_pecho pullover_polea colgado_escapular press_hombro_db remo_invertido extension_triceps_sobrecabeza_polea press_frances fondos_paralelas fondos_banco"},
    hack_squat:{si:"maquina_gluteo hip_thrust_db abductores_maquina",no:"hack_squat prensa_inclinada sentadilla_smith sentadilla_goblet sentadilla_bulgara zancadas_db zancada_estatica extension_cuadriceps sentadilla_aire"},
    curl_barra:{si:"remo_maquina remo_polea",no:"curl_barra curl_predicador curl_martillo_cruzado curl_biceps_db curl_concentrado jalon_pecho remo_invertido colgado_escapular caminata_granjero"},
    peso_muerto_rumano_db:{si:"curl_femoral curl_femoral_sentado maquina_gluteo abductores_maquina abduccion_banda",no:"peso_muerto_rumano_db hiperextension_banco hip_thrust_db puente_gluteo_banda remo_inclinado remo_polea sentadilla_smith bisagra_cadera_pie"},
    maquina_gluteo:{si:"curl_femoral curl_femoral_sentado",no:"maquina_gluteo hip_thrust_db hack_squat prensa_inclinada sentadilla_bulgara zancadas_db peso_muerto_rumano_db aductores_maquina"},
    extension_triceps_polea:{si:"",no:"extension_triceps_polea extension_triceps_sobrecabeza_polea press_frances fondos_paralelas press_banca_db press_hombro_db flexiones"}};
  const duele=(app,id,l)=>(l||app.ev("dolidos()")).find(d=>{const D=DUELE[d],en=q=>!!D&&D[q].split(" ").indexOf(id)>=0;return en("no")||!en("si")&&!app.ev("sinDolor('"+id+"',['"+d+"'])");});
  /* lo que tiene que cumplir cualquiera de ellas. Devuelve lo que falla */
  function falla(app,o,x){const GR=app.ev("id=>esGrande(id)"),MU=app.ev("id=>musculoDe(id)"),mal=[],di=t=>mal.push([o.que,o.dias||o.de,o.min,o.mas||"-"].join(" ")+": "+t);if(x.e){di(x.e);return mal;}
    x.R.forEach(r=>{if(r.M>o.min)di(r.n+" dura "+r.M);if(o.min>=30&&!r.W.length)di(r.n+" no calienta");if(x.ya.some(n=>n.toLowerCase()===r.n.toLowerCase()))di("nombre repetido "+r.n);
      Object.keys(r.su).forEach(m=>{if(r.su[m]>10.5)di(r.n+" lleva "+r.su[m]+" series de "+m);});
      r.T.concat(r.W,r.al).forEach(id=>{if(app.w.noHaces()[id])di(r.n+" lleva "+id+", que no hace");if(duele(app,id))di(r.n+" lleva "+id+", que carga lo que duele");if(!app.w.aptoEquipo(id))di(r.n+" pide un aparato que no tiene: "+id);});
      let suelto="";r.T.forEach((id,i)=>{const p=r.P[i];if(/^aisla|gemelo|aductores/.test(p))suelto=id;else if(GR(id)&&suelto)di(r.n+": "+id+" va detrás de "+suelto);
        if(i&&p===r.P[i-1]&&["core","estiramiento"].indexOf(p)<0&&MU(id)===MU(r.T[i-1]))di(r.n+": casi lo mismo dos veces seguidas, "+r.T[i-1]+" y "+id);});
      const e=r.P.indexOf("estiramiento");if(e>=0&&r.P.slice(e).some(p=>p!=="estiramiento"))di(r.n+" estira a mitad");const q=r.P.indexOf("equilibrio");if(q>0)di(r.n+": el equilibrio no va primero");});
    if(o.que==="semana"){const S=x.R.reduce((m,r)=>(m[r.k]=r,m),{});
      x.d.forEach((k,i)=>{const a=S[k],b=S[x.d[(i+1)%7]];if(a&&b)GRANDES.forEach(m=>{if((a.su[m]||0)>3&&(b.su[m]||0)>3)di("dos días seguidos de "+m);});});
      Object.keys(x.g).forEach(m=>{const [n,g]=x.g[m];if(n>20.5)di(m+" suma "+n+" en la semana");
        if(g&&n<g-1&&["delt_anterior","aductores","trapecio_cuello"].indexOf(m)<0&&!/No llegan? a su meta|Bajan? sus series|Sin series para/.test(x.n))di(m+" se queda en "+n+" de "+g+" y no lo dice");});}
    return mal;}

  /* ---- los minutos que se le dan (HU-126) ---- */
  escenario("Armar sin clave · usa los minutos que se le dan (HU-126)",masa,()=>{
    /* los que la semana puede completar: sin aparato, el gemelo no; y los de paso no cuentan */
    const DE="pecho espalda cuadriceps isquios gluteo delt_lateral delt_posterior biceps triceps gemelo".split(" "),falta=(x,tol)=>DE.filter(m=>x.g[m][1]&&x.g[m][0]<x.g[m][1]-(tol||1)),
      dias=x=>x.d.map(k=>x.R.find(r=>r.k===k)).filter(Boolean),LLEGA="tu semana ya llega a sus metas";
    test("cuatro días de una hora en gimnasio: el segundo de pierna no se queda en 34 minutos con hombro y brazo sin llegar",async app=>{await app.ev("entCarga()");
      pon(app,masa());const x=mira(app,sem(4,60)),D=dias(x);expect(D.length).toBe(4);D.forEach(r=>expect([r.n,r.M>=48&&r.M<=60]).toEqual([r.n,true]));expect(falla(app,sem(4,60),x)).toEqual([]);
      /* al pecho le falta, y solo se puede el dia de torso, que va lleno: lo dice */
      expect(falta(x)).toEqual(["pecho"]);expect(x.n).toContain("lo que falta (pecho) toca la víspera o al otro día, y necesita descanso");});
    test("en casa, pidiendo 45, ningún día se queda en 20 con la espalda y el pecho a la mitad",async app=>{await app.ev("entCarga()");
      for(const n of [3,4]){pon(app,masa({rp_prefs:{goal:"masa",material:"casa",visto:true}}));const x=mira(app,sem(n,45));dias(x).forEach(r=>expect([n,r.n,r.M>=25&&r.M<=45]).toEqual([n,r.n,true]));
        ["pecho","espalda"].forEach(m=>expect([n,m,x.g[m][0]>=x.g[m][1]*.75]).toEqual([n,m,true]));expect(falla(app,sem(n,45),x)).toEqual([]);}});
    test("se para al llegar a las metas, y entonces lo dice; si algo no llega, no lo dice",async app=>{await app.ev("entCarga()");let si=0;
      pon(app,masa());for(const n of [2,4,5,6])for(const min of [45,60,75]){const x=mira(app,sem(n,min)),es=[n,min],corta=dias(x).some(r=>r.M<min*.88),llega=Object.keys(x.g).filter(m=>m!=="trapecio_cuello").every(m=>!x.g[m][1]||x.g[m][0]>=x.g[m][1]-1);
        expect([es,x.n.indexOf(LLEGA)>=0]).toEqual([es,corta&&llega]);si+=corta&&llega?1:0;if(corta&&!llega)expect(x.n).toMatch(/Si alguna dura menos de \d+ min, es porque /);
        /* sin rellenar: nada pasa de su meta en mas de lo que da un ejercicio de los grandes de paso */
        DE.forEach(m=>expect([es,m,x.g[m][0]<=x.g[m][1]+4]).toEqual([es,m,true]));}
      expect(si>=3).toBe(true);});
    test("en salud, lo que sobra va a marcha, equilibrio y movilidad, sin una serie más de fuerza de la que tope el día, y sin pasar de los minutos",async app=>{await app.ev("entCarga()");
      for(const n of [2,3,5])for(const min of [20,30,45,60]){pon(app,salud());const x=mira(app,sem(n,min)),D=dias(x);
        D.forEach(r=>{const es=[n,min,r.n];expect([es,r.M<=min&&r.M>=Math.min(min*.75,34)]).toEqual([es,true]);Object.keys(r.su).forEach(m=>expect([es,m,r.su[m]<=6]).toEqual([es,m,true]));
          expect(r.W.indexOf("marcha_sitio")>=0||r.W.indexOf("caminadora")>=0).toBe(true);});
        expect(falla(app,sem(n,min),x)).toEqual([]);
        if(min===60)expect(x.n).toMatch(/(ya|cada día) trae equilibrio, marcha y movilidad/);}
      app.reiniciarMemoria();});
    test("la razón de que dure menos es la de verdad: ni «la víspera» para lo que no hay con qué, ni «no queda otro» si lo que frena es el máximo o el rato",async app=>{await app.ev("entCarga()");
      const con=(m,id,n,min)=>{pon(app,masa(Object.assign({rp_prefs:{goal:"masa",material:m,visto:true}},id?{rp_pain:{[id]:[F.fecha(0)]}}:{})));const x=mira(app,sem(n,min));return (x.n.match(/Si alguna dura menos[^.]*\./)||[""])[0];};
      /* con la rodilla mal no hay con que hacer cuadriceps, toque el dia que toque; al hombro posterior le faltan, y la contractora inversa pasaria la espalda de 20 */
      const a=con("gimnasio","hack_squat",6,60);expect(a).not.toContain("cuádriceps");expect(a).toContain("lo que queda para hombro posterior también carga espalda, que ya está en su máximo");expect(a.replace(/\(.*?\)/,"()")).toContain("lo que falta () toca la víspera");
      /* en 30 minutos falta y hay con que: lo que no hay es rato */
      const b=con("casa","press_hombro_db",4,30);expect(b).toContain("en lo que queda no cabe otro ejercicio");
      /* y donde de verdad no hay otro, se sigue diciendo */
      expect(con("casa","",4,45)).toContain("no queda otro ejercicio distinto que sume");
      /* contado aparte, dia por dia: cada razon sale si le pasa a alguno, y solo entonces */
      const VE=`(function(o){const N=arNotas;let U;arNotas=function(){U=[].slice.call(arguments);return N.apply(this,arguments);};let r;try{r=arArma(o,0,[]);}finally{arNotas=N;}
        const S=U[2],Q=U[3],va={},hay={tope:false,rato:false,otro:false,lleno:false},T=[].concat(...Object.keys(Q.ej).map(p=>Q.ej[p])).filter(sinRepetir);
        S.forEach(s=>{const h=arSuma(s.l);Object.keys(h).forEach(m=>{va[m]=(va[m]||0)+h[m]*s.toca.length;});});
        S.filter(s=>s.M<o.min*.88&&s.falta.length).forEach(s=>{if(s.lleno){hay.lleno=true;return;}const h=arSuma(s.l),F=s.l.filter(x=>!x.w);s.falta.forEach(m=>{
          const L=T.filter(id=>(MUSC[id]||{})[m]===1&&!F.some(x=>x.id===id||arIgual(x.id,id))),pasa=id=>Object.keys(MUSC[id]).some(z=>(h[z]||0)+2*MUSC[id][z]>10||(va[z]||0)+2*MUSC[id][z]*s.toca.length>20);
          if(!L.length)hay.otro=true;else if(L.every(pasa))hay.tope=true;else hay.rato=true;});});
        return {n:(r.card.v[0].n.join(" ").match(/Si alguna dura menos[^.]*\\./)||[""])[0],hay:hay};})`;
      for(const m of ["gimnasio","casa"])for(const id of ["","hack_squat","press_hombro_db"])for(const n of [2,4,5,6])for(const min of [30,60]){pon(app,masa(Object.assign({rp_prefs:{goal:"masa",material:m,visto:true}},id?{rp_pain:{[id]:[F.fecha(0)]}}:{})));
        const v=app.ev(VE+"("+JSON.stringify(sem(n,min))+")"),es=[m,id,n,min];if(!v.n||v.n.indexOf(LLEGA)>=0)continue;
        expect([es,v.n,{tope:/en su máximo/.test(v.n),rato:/no cabe otro/.test(v.n),otro:/no queda otro/.test(v.n),lleno:/ya lleva \d+ ejercicios/.test(v.n)}]).toEqual([es,v.n,v.hay]);}});
    test("con objetivo salud, lo suave tampoco va donde duele: con el cuello no pone nada de cuello, pregunta si sigue y lo dice en la tarjeta (HU-126)",async app=>{await app.ev("entCarga()");
      const mal=[],CUELLO="movilidad_cervical trapecio_superior chin_tuck cuello_flexion_supina cuello_extension_manual cuello_lateral_manual isometricos_cervicales".split(" "),L=CUELLO.concat(app.ev("AR_MOVIL").split(" "),"flexor_cadera","respiracion_diafragmatica","encogimientos_db").filter((x,i,a)=>a.indexOf(x)===i);
      for(const m of ["casa","gimnasio"])for(const id of L){const d=salud();d.rp_prefs=Object.assign({},d.rp_prefs,{material:m});d.rp_pain={[id]:[F.fecha(0)]};pon(app,d);if(app.ev("arDuelen()").indexOf(id)<0)mal.push([m,id,"no pregunta"]);
        for(const n of [2,3,5])for(const min of [30,45,60]){const x=mira(app,sem(n,min));if(x.e){mal.push([m,id,n,min,x.e]);continue;}
          x.R.forEach(r=>r.T.concat(r.W).forEach(y=>{if(y===id||!app.ev("arSano("+JSON.stringify(y)+",["+JSON.stringify(id)+"])")||CUELLO.indexOf(id)>=0&&CUELLO.indexOf(y)>=0)mal.push([m,id,n,min,r.n,y]);}));}}
      expect(mal).toEqual([]);
      const d=salud();d.rp_pain={movilidad_cervical:[F.fecha(0)]};await abre(app,d);expect(llano(hoja(app).textContent)).toContain("Movilidad cervical, hoy: ¿sigue molestando?");
      pide(app,"3","45");arma(app);const t=dice(app);expect(t).toContain("consúltalo");expect(t).toContain("Movilidad cervical");expect(t).not.toContain("trapecio");
      toca(app,"Aplicar");expect(Object.keys(app.leer("rp_rutinas")||{}).filter(k=>/cervical|trapecio/.test(JSON.stringify(app.leer("rp_rutinas")[k].list||[])))).toEqual([]);app.reiniciarMemoria();});
    test("con la pierna o la cadera mal, la marcha se queda en lo de calentar y lo dice; sin molestia no pasa de 10 min en el sitio, que va antes del equilibrio; y nada de rodillas en el suelo con la rodilla mal (HU-126)",async app=>{await app.ev("entCarga()");
      const mal=[],ANDA=(n,min)=>app.ev("(function(){entS=null;mergeCustom();const r=arArma("+JSON.stringify(sem(n,min))+",0,[]);return r.card?{s:r.card.c[0].rutinas.map(r=>r.lista.filter(y=>/marcha_sitio|caminadora/.test(y.ejercicio)).map(y=>[y.ejercicio,y.segundos||EX[y.ejercicio].holdSec])),i:[].concat(...r.card.c[0].rutinas.map(r=>r.lista.map(y=>y.ejercicio))),f:r.card.c[0].rutinas.map(r=>r.lista.filter(y=>!/marcha_sitio|caminadora/.test(y.ejercicio)).length),n:r.card.v[0].n.concat(r.card.cu||[]).join(' ')}:{e:r.e};})()"),FRASE="La marcha se queda en lo de calentar";
      let larga=0,granjero=0;for(const m of ["casa","gimnasio"])for(const id of ["","abduccion_banda","puente_gluteo_banda","sentadilla_silla","zancada_estatica","elevacion_talones_pie","press_hombro_db"])for(const n of [2,3,5])for(const min of [30,45,60]){const d=salud(),pierna=id&&id!=="press_hombro_db",es=[m,id,n,min];
        d.rp_prefs=Object.assign({},d.rp_prefs,{material:m});if(id)d.rp_pain={[id]:[F.fecha(0)]};pon(app,d);const x=ANDA(n,min);if(x.e){mal.push(es.concat(x.e));continue;}
        [].concat(...x.s).forEach(([y,s])=>{if(s>(pierna?y==="caminadora"?300:120:y==="caminadora"?1200:600))mal.push(es.concat(y,s));if(s>=600)larga++;});
        if(x.n.indexOf(FRASE)>=0!==!!(pierna&&min>=30&&[].concat(...x.s).length))mal.push(es.concat("lo dice",x.n.indexOf(FRASE)>=0));
        if(/^(sentadilla_silla|zancada_estatica)$/.test(id)&&x.i.some(y=>/^(gato_camello|bird_dog)$/.test(y)))mal.push(es.concat("de rodillas"));
        /* ni caminar con una mancuerna en cada mano; y el dia no se queda sin nada que hacer */
        if(pierna&&x.i.indexOf("caminata_granjero")>=0)mal.push(es.concat("camina con peso"));if(!id&&n>2&&x.i.indexOf("caminata_granjero")>=0)granjero++;if(pierna&&x.f.some(k=>k<3))mal.push(es.concat("casi vacío",x.f));}
      expect(mal).toEqual([]);expect([larga>5,granjero>0]).toEqual([true,true]);
      /* el rato lo pone el reloj, no el paso escrito */
      for(const y of ["marcha_sitio","caminadora"])expect([y,/minutos/.test(app.ev("EX")[y].steps.join(" "))]).toEqual([y,false]);app.reiniciarMemoria();});
    test("en casa, para ganar músculo, el hombro posterior tiene con qué: no dice que no queda otro ejercicio cuando faltan los pájaros (HU-126)",async app=>{await app.ev("entCarga()");
      let van=0;for(const n of [3,4,5])for(const min of [45,60]){pon(app,masa({rp_prefs:{goal:"masa",material:"casa",visto:true}}));const x=mira(app,sem(n,min)),p=x.R.some(r=>r.T.indexOf("reverse_fly")>=0);if(p)van++;
        if(!p&&x.g.delt_posterior[0]<x.g.delt_posterior[1]-1)expect([n,min,x.n]).toEqual([n,min,x.n.replace("no queda otro ejercicio distinto que sume","")]);expect([n,min,falla(app,sem(n,min),x)]).toEqual([n,min,[]]);}
      expect(van>0).toBe(true);
      /* inclinado con peso: ni con la espalda baja mal, ni con objetivo salud si no lo viene haciendo */
      pon(app,masa({rp_prefs:{goal:"masa",material:"casa",visto:true},rp_pain:{peso_muerto_rumano_db:[F.fecha(0)]}}));expect(mira(app,sem(4,60)).R.some(r=>r.T.indexOf("reverse_fly")>=0)).toBe(false);
      const s=salud();delete s.rp_logs;pon(app,s);expect(mira(app,sem(3,60)).R.some(r=>r.T.indexOf("reverse_fly")>=0)).toBe(false);app.reiniciarMemoria();});
    test("con algo que duele arma lo que se pueda: el texto que es para el modelo no sale nunca, y un día sin equilibrio no se llama así",async app=>{await app.ev("entCarga()");
      for(const lado of ["abduccion_banda","elevaciones_laterales","curl_martillo_cruzado","curl_biceps_db"])for(const n of [3,4,5,6])for(const min of [20,30]){const d=salud();d.rp_pain=Object.assign({},...["abduccion_banda",lado].map(id=>({[id]:[F.fecha(0)]})));pon(app,d);
        const x=mira(app,sem(n,min)),es=[lado,n,min];expect([es,x.e||""]).toEqual([es,""]);
        x.R.forEach(r=>{expect([es,r.n,r.M<=min&&r.T.length>0]).toEqual([es,r.n,true]);if(/^Equilibrio/.test(r.n))expect([es,r.n,r.T.concat(r.W).some(id=>app.ev("patronDe('"+id+"')")==="equilibrio")]).toEqual([es,r.n,true]);
          if(DUELE[lado])r.T.concat(r.W).forEach(id=>expect([es,id,duele(app,id)||""]).toEqual([es,id,""]));});}
      /* y si la puerta de siempre la rechazara por lo que fuera, se dice con palabras de persona */
      pon(app,salud());const y=app.ev("(function(){const E=entMira;entMira=()=>({e:'No se enseñó nada. Falla:\\n- 1 (crear_semana): algo'});try{return arArma({que:'semana',dias:3,min:30,mas:null},0,[]);}finally{entMira=E;}})()");
      expect(y.e).toContain("no queda con qué armarla");expect(y.e).not.toMatch(/crear_semana|Falla/);app.reiniciarMemoria();});
  });

  escenario("Armar sin clave · lo que arma (HU-117)",Fixtures.largo(masa),()=>{
    test("masa en gimnasio, de 1 a 6 días y de 20 a 75 minutos: cabe, va en orden, no deja un grande en cero y cubre más cuanto más tiempo hay",async app=>{
      await carga(app);const mal=[],cubre={};for(let d=1;d<=6;d++)for(const m of [20,30,45,60,75]){pon(app,masa());const o=sem(d,m),x=mira(app,o);mal.push(...falla(app,o,x));if(x.e)continue;
          if(d*m>=60)GRANDES.forEach(z=>{if(!(x.g[z][0]>0))mal.push(d+" días de "+m+": "+z+" en cero");});if(d*m>=180)GRANDES.concat("delt_lateral","biceps","triceps").forEach(z=>{if(!(x.g[z][0]>=2))mal.push(d+" días de "+m+": "+z+" casi en cero");});
          cubre[d+"/"+m]=GRANDES.reduce((a,z)=>a+Math.min(1,x.g[z][0]/x.g[z][1]),0)/5;if(x.d.filter(k=>x.R.some(r=>r.k===k)).length!==d)mal.push(d+" días de "+m+": salen otros");}
      expect(mal).toEqual([]);[[1,45,.2],[2,45,.5],[3,45,.65],[3,60,.75],[4,60,.9],[5,60,.95],[6,45,.95]].forEach(([d,m,n])=>expect([d,m,cubre[d+"/"+m]>=n]).toEqual([d,m,true]));});

    test("con tres días y una hora larga no queda peor que Empuje, Tirón y Pierna de fábrica, en no más tiempo",async app=>{
      await carga(app);pon(app,masa({rp_plan:["gym_empuje","rest","gym_tiron","rest","gym_pierna","rest","rest"]}));const P="Object.keys(muscGoal()).reduce((a,m)=>a+(AR_PESO[m]||0)*Math.min(1,plannedSets(m)/muscGoal()[m]),0)",fab=app.ev(P),min=app.ev("['gym_empuje','gym_tiron','gym_pierna'].reduce((a,k)=>a+crMin(k),0)");
      const x=mira(app,sem(3,75)),mia=app.ev("Object.keys(muscGoal()).reduce((a,m)=>a+(AR_PESO[m]||0)*Math.min(1,"+JSON.stringify(x.g)+"[m][0]/muscGoal()[m]),0)");
      expect(mia>=fab-.05).toBe(true);expect(x.R.reduce((a,r)=>a+r.M,0)<=min).toBe(true);expect(x.nom).toEqual(["Empuje 2","Tirón 2","Pierna 2"]);});

    test("salud, en casa y en gimnasio: equilibrio primero, sentarse y levantarse, fuerza en días no seguidos y nada avanzado",async app=>{
      await carga(app);const mal=[];for(const mat of ["casa","gimnasio"])for(let d=1;d<=6;d++)for(const m of [20,30,45]){pon(app,salud({rp_prefs:{goal:"salud",material:mat,visto:true}}));const o=sem(d,m),x=mira(app,o),q=mat+" "+d+"/"+m+": ";mal.push(...falla(app,o,x));if(x.e)continue;
          const S=x.R.reduce((z,r)=>(z[r.k]=r,z),{}),dias=x.d.map((k,i)=>S[k]?i:-1).filter(i=>i>=0),fu=dias.filter(i=>S[x.d[i]].T.indexOf("sentadilla_silla")>=0&&S[x.d[i]].P.some(p=>/^traccion/.test(p)));
          if(!dias.every(i=>S[x.d[i]].P[0]==="equilibrio"))mal.push(q+"sin equilibrio al empezar");if(d>1&&fu.length<2)mal.push(q+"menos de dos días de fuerza");if(fu.some(i=>fu.indexOf((i+1)%7)>=0))mal.push(q+"fuerza dos días seguidos");
          ["hack_squat","fondos_paralelas","sentadilla_bulgara","sentadilla_smith"].forEach(id=>{if(x.R.some(r=>r.T.indexOf(id)>=0))mal.push(q+id);});
          if(d>1&&m>=(mat==="casa"?30:45))GRANDES.concat("delt_lateral").forEach(z=>{if(!(x.g[z][0]>=Math.min(2,x.g[z][1])))mal.push(q+z+" "+x.g[z][0]);});}
      expect(mal).toEqual([]);});

    test("en casa para ganar músculo, y cada rutina suelta, con y sin músculo pedido",async app=>{
      await carga(app);const mal=[];for(let d=1;d<=6;d++)for(const m of [30,45]){pon(app,masa({rp_prefs:{goal:"masa",material:"casa",visto:true}}));const o=sem(d,m),x=mira(app,o);mal.push(...falla(app,o,x));if(!x.e&&x.R.some(r=>r.g!=="Casa"))mal.push("no sale en Casa");}
      for(const mat of ["gimnasio","casa"])for(const de of ["todo","torso","pierna","empuje","tiron"])for(const mas of [null,"espalda"]){pon(app,masa({rp_prefs:{goal:"masa",material:mat,visto:true}}));const o=rut(de,45,mas);mal.push(...falla(app,o,mira(app,o)));}
      expect(mal).toEqual([]);});

    test("lo que pide priorizar sube de verdad, sin dejar a los demás en nada",async app=>{
      await carga(app);const M={pecho:["pecho"],espalda:["espalda"],hombro:["delt_lateral","delt_posterior"],brazos:["biceps","triceps"],pierna:["cuadriceps","isquios"],gluteo:["gluteo"]},mal=[];
      for(const [d,m] of [[3,60],[4,60],[2,45]]){pon(app,masa());const b=mira(app,sem(d,m));Object.keys(M).forEach(q=>{const o=sem(d,m,q),x=mira(app,o),s=g=>M[q].reduce((a,z)=>a+g[z][0],0);mal.push(...falla(app,o,x));if(!(s(x.g)>s(b.g)))mal.push([d,m,q,s(b.g),s(x.g)].join(" "));if(GRANDES.some(z=>!(x.g[z][0]>=2)))mal.push([d,m,q,"deja uno en nada"].join(" "));});}
      expect(mal).toEqual([]);});

    test("nada de lo que no hace, ni lo que carga una molestia, ni lo que pide un aparato que no tiene; y si algo se queda sin series, lo dice",async app=>{
      await carga(app);const hace=[F.fecha(3),F.fecha(9)],no=l=>Object.fromEntries(l.map(i=>[i,{date:F.fecha(40),motivo:""}])),mal=[];
      const C=[masa({rp_excluidos:no(["press_banca_db","hack_squat","jalon_pecho","curl_femoral_sentado","maquina_gluteo"])}),masa({rp_pain:{hack_squat:[hace[0]]}}),masa({rp_pain:{press_hombro_db:hace}}),masa({rp_prefs:{goal:"masa",material:"gimnasio",visto:true,equipo:["mancuerna","polea","banco"]}}),
        salud({rp_pain:{peso_muerto_rumano_db:[hace[0]]}}),salud({rp_excluidos:no(["sentadilla_silla","remo_db"])}),salud({rp_prefs:{goal:"salud",material:"casa",visto:true,equipo:["silla","banda"]}})];
      C.forEach((s,i)=>{for(const [d,m] of [[2,45],[3,60],[4,45],[5,60]]){pon(app,s);const o=sem(d,m),x=mira(app,o);mal.push(...falla(app,o,x).map(t=>"caso "+i+", "+t));
        if(!x.e)GRANDES.forEach(z=>{if(x.g[z][0]<1&&!/Sin series para/.test(x.n))mal.push("caso "+i+", "+d+"/"+m+": "+z+" en cero y no lo dice");});}});
      expect(mal).toEqual([]);
      pon(app,masa({rp_pain:{hack_squat:[hace[0]]}}));const x=mira(app,sem(4,60));expect(x.n).toContain("Sin series para cuádriceps");expect(x.n).toContain("No lleva lo que te molesta ni lo que carga igual esa zona: Sentadilla en máquina inclinada");
      /* en casa, sin pierna que entrenar, un dia de pierna no es un entreno: van menos dias y lo dice */
      pon(app,masa({rp_prefs:{goal:"masa",material:"casa",visto:true},rp_pain:{sentadilla_goblet:[hace[0]]}}));const y=mira(app,sem(4,45));expect(y.n).toContain("Van 3 días y no 4");expect(y.d.filter(k=>/^r_/.test(k||"")).length).toBe(3);});

    test("la tabla de lo que carga cada zona, por cualquiera de los que pueden doler: el hombro no lleva fondos ni nada por encima de la cabeza, ni la espalda baja una barra encima (HU-120)",async app=>{
      await carga(app);pon(app,masa());const sano=(id,d)=>app.ev("arSano('"+id+"',['"+d+"'])"),mal=[],l=t=>t.split(" ");
      const HOMBRO=l("press_hombro_db elevaciones_laterales rotacion_externa_db pec_deck_inverso vuelos_posteriores_ligeros reverse_fly banda_pull_apart circulos_brazos wall_angels"),ARRIBA=l("press_hombro_db press_frances extension_triceps_sobrecabeza_polea extension_triceps_db colgado_escapular pullover_polea"),APOYO=l("fondos_paralelas fondos_banco");
      const NO=[[HOMBRO,ARRIBA.concat(APOYO,"aperturas_db")],[l("jalon_pecho colgado_escapular"),ARRIBA.concat(APOYO)],[["pullover_polea"],ARRIBA.concat(APOYO,"jalon_pecho")],[l("pec_deck cruce_poleas aperturas_db press_banca_db fondos_paralelas fondos_banco flexiones flexiones_pared"),ARRIBA.concat(APOYO,"flexiones")],
        [l("peso_muerto_rumano_db hiperextension_banco bisagra_cadera_pie gato_camello_pie gato_camello bird_dog"),l("peso_muerto_rumano_db hiperextension_banco remo_inclinado remo_polea sentadilla_smith")],[["remo_inclinado"],l("peso_muerto_rumano_db hiperextension_banco")],
        [l("maquina_gluteo hip_thrust_db puente_gluteo_banda abductores_maquina abduccion_banda"),["aductores_maquina"]],[["aductores_maquina"],l("abductores_maquina zancadas_db zancada_estatica sentadilla_bulgara")],
        [l("curl_barra curl_predicador curl_martillo_cruzado curl_biceps_db curl_concentrado"),l("jalon_pecho remo_invertido colgado_escapular caminata_granjero")],[l("extension_triceps_polea press_frances extension_triceps_db extension_triceps_sobrecabeza_polea"),APOYO.concat(l("press_banca_db press_hombro_db colgado_escapular"))]];
      NO.forEach(([D,L])=>D.forEach(d=>L.forEach(id=>{if(sano(id,d))mal.push(d+" deja "+id);})));
      /* y no se pasa: con cada zona queda con que entrenar lo demas */
      const SI=[[l("press_hombro_db elevaciones_laterales rotacion_externa_db pec_deck_inverso"),l("jalon_pecho remo_maquina remo_polea extension_triceps_polea pec_deck curl_barra")],[["jalon_pecho"],l("press_banca_db remo_maquina extension_triceps_polea elevaciones_laterales")],[["peso_muerto_rumano_db"],l("prensa_inclinada hack_squat curl_femoral_sentado maquina_gluteo remo_maquina jalon_pecho")],
        [["elevaciones_laterales"],["press_banca_db"]],[l("jalon_pecho pullover_polea rotacion_externa_db pec_deck_inverso press_hombro_db"),["remo_db"]],[["maquina_gluteo"],l("curl_femoral_sentado extension_cuadriceps")],[["hack_squat"],l("maquina_gluteo curl_femoral_sentado aductores_maquina")]];
      SI.forEach(([D,L])=>D.forEach(d=>L.forEach(id=>{if(!sano(id,d))mal.push(d+" quita "+id);})));
      /* uno suyo, por su gesto: su press por encima de la cabeza no vale con el hombro mal */
      pon(app,masa({rp_custom:{u_mio:{name:"Press militar de pie",type:"reps",sets:3,reps:10,rest:90,load:true,zona:"delt_anterior",eq:"barra",steps:["Uno"]}}}));if(app.ev("patronDe('u_mio')")!=="empuje_v")mal.push("el suyo no se leyó: "+app.ev("patronDe('u_mio')"));if(sano("u_mio","elevaciones_laterales"))mal.push("deja uno suyo de hombro");
      expect(mal).toEqual([]);});

    const duelen=(l,n)=>({rp_pain:Object.fromEntries(l.map(id=>[id,[F.fecha(n||2)]]))}),DE_CASA=["flexiones_pared","sentadilla_silla","remo_banda","puente_gluteo_banda","abduccion_banda"];
    /* lo que duele o no se firmaria. Devuelve lo que falla */
    const mala=(app,l,x)=>{const mal=[];x.R.forEach(r=>r.T.concat(r.W,r.al).forEach(id=>{const d=duele(app,id,l);if(d)mal.push(d+": "+r.n+" lleva "+id);}));
      x.R.forEach(r=>{r.T.filter(id=>DE_CASA.indexOf(id)>=0).forEach(id=>mal.push(l+": "+id+" en un gimnasio"));
        if(/^Empuje/.test(r.n)&&!r.P.some(p=>/^empuje/.test(p)))mal.push(l+": «"+r.n+"» sin un empuje");if(/^Tirón/.test(r.n)&&!r.P.some(p=>/^traccion/.test(p)))mal.push(l+": «"+r.n+"» sin remo ni jalón");});
      return mal;};

    test("con algo que duele, la semana sigue siendo una semana: nada que lo cargue, ningún día hueco ni con el nombre de lo que no lleva, y de una o dos zonas (HU-120)",async app=>{
      await carga(app);const mal=[],K=Object.keys(DUELE),casos=K.map(d=>[d]).concat([["press_hombro_db","hack_squat"],["jalon_pecho","peso_muerto_rumano_db"],["press_banca_db","curl_barra"],["maquina_gluteo","press_hombro_db"]]);
      for(const l of casos)for(const [d,m] of [[2,60],[3,60],[3,75],[4,60],[5,60],[6,45]]){pon(app,masa(duelen(l)));const o=sem(d,m),x=mira(app,o),q=l.join("+")+" "+d+"/"+m+": ";if(x.e){mal.push(q+x.e);continue;}
        mal.push(...mala(app,l,x).map(t=>q+t));
        /* corto solo vale si lo que se trabaja ese dia ya cumple su semana, o si asi salen los dias que pidio */
        x.R.forEach(r=>{const falta=Object.keys(r.su).some(z=>r.su[z]>=2&&x.g[z][0]<x.g[z][1]-1.5);if(r.M>m)mal.push(q+r.n+" dura "+r.M);if(r.T.length<4||r.M<Math.min(m*(falta&&x.R.length<d?.6:.5),40))mal.push(q+r.n+" se queda en "+r.T.length+" ejercicios y "+r.M+" min");});}
      expect(mal).toEqual([]);});
    /* con la rodilla mal decia «Van 3 días y no 4: un día de pierna se queda casi vacío», y enseñaba un «Pierna 2» lleno de brazo y hombro */
    test("lo que se enseña y la razón del reparto dicen lo mismo, y no se quita un día si repartiendo de otra forma salen los que pidió (HU-120)",async app=>{
      await carga(app);const mal=[],N={empuje:"Empuje",tirón:"Tirón",pierna:"Pierna",torso:"Torso","cuerpo entero":"Cuerpo entero"},CUANTOS={"un día":1,"dos días":2,"tres días":3},menos={};
      for(const l of Object.keys(DUELE).map(d=>[d]).concat([["press_hombro_db","hack_squat"],["jalon_pecho","peso_muerto_rumano_db"]]))for(const [d,m,v,casa] of [[3,60,0],[4,60,0],[4,60,1],[5,60,0],[5,60,1],[6,60,0],[3,60,0,1]]){pon(app,masa(Object.assign(duelen(l),casa?{rp_prefs:{goal:"masa",material:"casa",visto:true}}:{})));const x=mira(app,sem(d,m),v),q=l.join("+")+" "+d+"/"+m+" v"+v+(casa?" casa":"")+": ";if(x.e){mal.push(q+x.e);continue;}
        const hay=t=>x.nom.filter(n=>n.replace(/ \d+$/,"")===N[t]).length,a=/Van (\d) días y no (\d)/.exec(x.n),b=/un día de (cuerpo entero|\S+) se queda/.exec(x.n),c=/lo que queda de (cuerpo entero|\S+) no da para (un día|dos días|tres días)/.exec(x.n);
        if(a?+a[1]!==x.R.length||+a[2]!==d:x.R.length!==d)mal.push(q+"salen "+x.R.length+" y dice: "+x.n.slice(0,120));if(a)menos[l.join("+")]=1;
        if(b&&hay(b[1]))mal.push(q+"«"+b[0]+"», y enseña "+x.nom);if(c&&!(hay(c[1])>0&&hay(c[1])<CUANTOS[c[2]]))mal.push(q+"«"+c[0]+"», y enseña "+x.nom);
        const e=/Van de ([^:]+): [^.]*repartido en (.+?), un día/.exec(x.n);if(e&&e[1]===e[2])mal.push(q+e[0]);
        if((a||/Van de /.test(x.n))&&!/se queda |no da para|así se cubre más/.test(x.n))mal.push(q+"no dice por qué: "+x.n.slice(0,160));}
      expect(mal).toEqual([]);
      pon(app,masa(duelen(["hack_squat"])));const x=mira(app,sem(4,60)),p=x.R.filter(r=>/^Pierna/.test(r.n));expect(x.R.length).toBe(4);expect(p.length).toBe(1);
      /* y ese dia de pierna es de pierna */
      expect(Object.keys(p[0].su).filter(z=>["cuadriceps","isquios","gluteo","gemelo","aductores"].indexOf(z)<0)).toEqual([]);expect(x.n).toContain("Van de empuje, tirón, pierna y torso: con lo que te molesta, lo que queda de pierna no da para dos días.");});
    /* con 20 minutos, en casa y con el gluteo mal, el «Pierna 2» traia hombro, brazo, marcha y equilibrio */
    test("un día que se llama Pierna lleva pierna, también con poco tiempo, cuatro días seguidos y sin máquinas (HU-120)",async app=>{
      await carga(app);const mal=[],PI=/^(rodilla|cadera|zancada|aisla_(cuadriceps|isquios|gluteo)|aductores)/;let n=0;
      for(const [mat,eq] of [["casa",null],["gimnasio",["mancuerna","banda","silla","wall"]]])for(const d of ["puente_gluteo_banda","abduccion_banda","sentadilla_goblet","peso_muerto_rumano_db"])for(const q of [[2,3,4,5],[0,1,2,3]])for(const min of [20,30])for(let v=0;v<3;v++){
        pon(app,{rp_prefs:Object.assign({goal:"masa",material:mat,visto:true},eq?{equipo:eq}:{}),rp_pain:{[d]:[F.fecha(0)]}});
        const r=app.w.arArma({que:"semana",dias:4,quiere:q,min:min,mas:"",["d_"+d]:"si"},v,[]);if(r.e)continue;
        r.card.c[0].rutinas.filter(x=>/^Pierna/.test(x.nombre)).forEach(x=>{n++;if(!x.lista.some(y=>y.series&&PI.test(app.w.patronDe(y.ejercicio))))mal.push([mat,d,q.join(""),min,v,x.nombre,x.lista.map(y=>y.ejercicio).join(" ")].join(" "));});}
      expect(n).toBeGreaterThan(20);expect(mal).toEqual([]);});
    test("una molestia quita lo que la carga y no el músculo entero: con el press de hombro queda tríceps, y con el jalón, espalda y bíceps (HU-120)",async app=>{
      await carga(app);const g=(l,d,m)=>{pon(app,masa(duelen(l)));return mira(app,sem(d,m));};
      const a=g(["press_hombro_db"],3,75);expect(a.nom.some(n=>/^Empuje/.test(n))).toBe(false);expect(a.g.triceps[0]>=6).toBe(true);expect(a.g.pecho[0]>=9).toBe(true);expect(a.g.espalda[0]>=12).toBe(true);
      const b=g(["jalon_pecho"],3,60);expect(b.g.espalda[0]>=9).toBe(true);expect(b.g.biceps[0]>=6).toBe(true);
      const c=g(["press_banca_db"],3,60);expect(c.nom.some(n=>/^Empuje/.test(n))).toBe(false);expect(c.g.triceps[0]>=4).toBe(true);
      /* sin molestias no cambia nada: la de tres dias sigue siendo Empuje, Tiron y Pierna */
      pon(app,masa());expect(mira(app,sem(3,75)).nom).toEqual(["Empuje 2","Tirón 2","Pierna 2"]);});
    test("las razones que da la tarjeta son ciertas: con una molestia no dice que ya tiene sus series un día al que le faltan, ni que falte tiempo (HU-120)",async app=>{
      await carga(app);const mal=[];
      for(const l of [["press_hombro_db"],["jalon_pecho"],["press_banca_db"],["hack_squat"]])for(const [d,m] of [[3,75],[3,60],[4,75],[6,60]]){pon(app,masa(duelen(l)));const x=mira(app,sem(d,m)),q=l+" "+d+"/"+m+": ";
        const corto=x.R.some(r=>r.M<m*.88),faltan=Object.keys(x.g).filter(z=>["delt_anterior","aductores","trapecio_cuello"].indexOf(z)<0&&x.g[z][0]<x.g[z][1]-1);
        if(corto&&faltan.length>2&&/ya tiene sus series\./.test(x.n))mal.push(q+"dice que ya tiene sus series, y faltan "+faltan);if(/ya no suman/.test(x.n))mal.push(q+"dice que más series ya no suman");
        faltan.filter(z=>x.g[z][0]<1).forEach(z=>{const n=app.ev("crMus('"+z+"')");if(!new RegExp("Sin series para [^.:]*"+n).test(x.n))mal.push(q+n+" en cero y no lo dice: "+x.n);});
        if(/hace falta más tiempo/.test(x.n)&&faltan.some(z=>x.g[z][0]<1))mal.push(q+"pide más tiempo para lo que duele");}
      expect(mal).toEqual([]);});
    test("una rutina suelta de lo que duele sale de otra cosa y lo dice (HU-120)",async app=>{
      await carga(app);pon(app,masa(duelen(["press_hombro_db"])));const x=mira(app,rut("empuje",60));expect(mala(app,["press_hombro_db"],x)).toEqual([]);expect(x.nom).toEqual(["Torso"]);expect(x.n).toContain("un día de empuje se queda sin empujes");
      pon(app,masa(duelen(["press_hombro_db"])));expect(mira(app,rut("tiron",60)).nom).toEqual(["Tirón"].map(n=>n+" 2"));});

    /* «Más de: Brazos», 45 min, cuerpo entero: salía tríceps 2 × 15 y nada de bíceps */
    test("«Más de» trae un ejercicio de cada músculo que pide, si ese día lo lleva: en brazos, bíceps y tríceps; y sigue siendo de cuerpo entero (HU-120)",async app=>{
      await carga(app);const M={pecho:["pecho"],espalda:["espalda"],hombro:["delt_lateral","delt_posterior"],brazos:["biceps","triceps"],pierna:["cuadriceps","isquios"],gluteo:["gluteo"]},LLEVA={todo:/./,torso:/pecho|espalda|delt|ceps$/,pierna:/cuad|isq|glu/,empuje:/pecho|lateral|triceps/,tiron:/espalda|posterior|biceps/},mal=[];
      const MU=app.ev("MUSC"),dir=(x,m)=>x.R.reduce((a,r)=>a+r.T.filter(id=>(MU[id]||{})[m]===1).length,0),P=q=>masa({rp_prefs:{goal:"masa",material:q,visto:true}});
      for(const mas of Object.keys(M))for(const m of [30,45,60,75])for(const v of [0,1]){for(const de of Object.keys(LLEVA)){pon(app,P("gimnasio"));const o=rut(de,m,mas),x=mira(app,o,v),q=[de,m,mas,"v"+v].join(" ")+": ";mal.push(...falla(app,o,x));if(x.e)continue;
          M[mas].filter(z=>LLEVA[de].test(z)&&z!=="cuadriceps"||z==="cuadriceps"&&/todo|pierna/.test(de)).filter(z=>!dir(x,z)).forEach(z=>mal.push(q+"sin "+z));
          if(de==="todo"){const p=x.R[0].P.join(" ");if([/rodilla|cadera|zancada/,/empuje/,/traccion/].filter(r=>r.test(p)).length<(m>=45?3:2))mal.push(q+"ya no es de cuerpo entero: "+p);}}
        for(const d of [1,2,3,4]){pon(app,P("gimnasio"));const o=sem(d,m,mas),x=mira(app,o,v);mal.push(...falla(app,o,x));if(!x.e)M[mas].filter(z=>!dir(x,z)).forEach(z=>mal.push(d+" días de "+m+" "+mas+" v"+v+": sin "+z));}
        if(mas==="brazos"){pon(app,P("casa"));const o=rut("todo",m,mas),x=mira(app,o,v);mal.push(...falla(app,o,x));M[mas].filter(z=>!dir(x,z)).forEach(z=>mal.push("casa "+m+" v"+v+": sin "+z));}}
      expect(mal).toEqual([]);
      /* si no cabe o no hay con que, lo dice */
      pon(app,P("gimnasio"));expect(mira(app,rut("todo",20,"hombro")).n).toContain("En 20 min no cupo uno propio para hombro posterior.");pon(app,Object.assign(P("casa"),{rp_excluidos:{reverse_fly:{date:F.fecha(5),motivo:""}}}));expect(mira(app,rut("torso",45,"hombro")).n).toContain("No queda con qué hacer uno propio para hombro posterior.");
      pon(app,P("gimnasio"));expect(mira(app,rut("todo",45,"brazos")).n).not.toContain("propio");});
    /* los dias que marco en «¿Qué días entrenas?»: marcaba lunes y martes y salian miercoles y sabado sin decirlo */
    test("los días marcados se respetan, también seguidos, sin repetir músculo de un día al otro; si el reparto cambia por eso, lo dice (HU-120)",async app=>{
      await carga(app);const mal=[],L=[[3],[0,1],[5,6],[0,6],[1,4],[0,1,2],[4,5,6],[0,1,6],[1,3,4],[0,1,2,3],[0,3,5,6],[2,3,4,5],[0,1,2,3,4],[0,1,2,4,6],[0,2,3,5,6],[1,2,3,4,5,6],[0,1,3,4,5,6]],CASOS={masa:[()=>masa(),[45,75]],casa:[()=>masa({rp_prefs:{goal:"masa",material:"casa",visto:true}}),[45]],salud:[()=>salud(),[30]]},D="LMXJVSD";
      for(const q of Object.keys(CASOS))for(const m of CASOS[q][1])for(const l of L)for(const v of [0,1]){pon(app,CASOS[q][0]());const o=Object.assign(sem(l.length,m),{quiere:l}),x=mira(app,o,v),t=q+" "+m+" v"+v+" "+l.map(i=>D[i]).join("")+": ";if(x.e){mal.push(t+x.e);continue;}
        const S=x.R.reduce((z,r)=>(z[r.k]=r,z),{}),van=x.d.map((k,i)=>S[k]?i:-1).filter(i=>i>=0);if(van.join()!==l.join())mal.push(t+"sale "+van.map(i=>D[i]).join(""));mal.push(...falla(app,o,x).map(y=>t+y));
        if(q==="salud"){const fu=van.filter(i=>S[x.d[i]].P.some(p=>/^traccion/.test(p)));if(fu.some(i=>fu.indexOf((i+1)%7)>=0))mal.push(t+"fuerza dos días seguidos");if(l.length>2&&fu.length<2)mal.push(t+"un solo día de fuerza");}}
      expect(mal).toEqual([]);
      const n=(d,o)=>{pon(app,d);return mira(app,o).n;},seg=/seguidos/;
      expect(n(masa(),Object.assign(sem(3,45),{quiere:[4,5,6]}))).toContain("Van de torso y pierna: marcaste días seguidos, y de cuerpo entero repetirían músculo sin descanso.");
      expect(n(salud(),Object.assign(sem(2,30),{quiere:[0,1]}))).toContain("Un día es de equilibrio: marcaste días seguidos, y la fuerza necesita uno de descanso en medio.");
      expect(n(masa(),Object.assign(sem(3,45),{quiere:[0,2,4]}))).not.toMatch(seg);});
    test("si luego pide menos días, salen de los que marcó; con más, están todos; y si marcó los siete, dice cuál queda libre (HU-120)",async app=>{
      await carga(app);const van=(n,l,m)=>{pon(app,masa());const x=mira(app,Object.assign(sem(n,m||60),{quiere:l}));if(x.e)throw new Error(x.e);const ks=x.R.map(r=>r.k);return [x.d.map((k,i)=>ks.indexOf(k)>=0?i:-1).filter(i=>i>=0),x.n];};
      expect(van(2,[1,2,5])[0].every(i=>[1,2,5].indexOf(i)>=0)).toBe(true);expect(van(3,[1,3,5,6])[0]).toEqual([1,3,5]);expect([5,6].every(i=>van(4,[5,6])[0].indexOf(i)>=0)).toBe(true);
      const [d,t]=van(6,[0,1,2,3,4,5,6]);expect(d.length).toBe(6);expect(t).toContain("Marcaste los siete: "+app.ev("DOWLONG")[[0,1,2,3,4,5,6].find(i=>d.indexOf(i)<0)]+" queda libre para descansar.");});
    test("sin marcar nada, tampoco junta dos días con lo mismo porque su plan de antes los tuviera seguidos (HU-120)",async app=>{
      await carga(app);const mal=[];for(const p of [[1,1,1,0,0,0,0],[0,0,0,0,1,1,1],[1,1,0,0,0,0,0],[1,0,0,0,0,0,1]]){pon(app,masa({rp_plan:p.map(x=>x?"gym_empuje":"rest")}));const o=sem(p.filter(x=>x).length,45),x=mira(app,o);mal.push(...falla(app,o,x));}
      expect(mal).toEqual([]);});

    test("cada máquina lleva con qué cambiarla si está ocupada, cuando la app tiene otra que hace lo mismo",async app=>{
      await carga(app);pon(app,masa());const x=mira(app,sem(4,60)),l=[].concat(...x.R.map(r=>r.alt)),con=l.filter(a=>a[1]);expect(con.length>=l.length*.5).toBe(true);
      ["remo_maquina","curl_barra","cruce_poleas","pec_deck"].forEach(id=>{const a=l.find(y=>y[0]===id);if(a)expect([id,a[1]>0]).toEqual([id,true]);});});

    test("lo que ya hace va delante, que su peso se conoce; y en el riel, con letra grande, «Empuje 2» no se lee solo «2»",async app=>{
      await carga(app);const s=(w,n)=>[{date:F.fecha(n),sets:[{w:w,reps:10}],k:"gym_pierna",t:1}];pon(app,masa({rp_logs:{prensa_inclinada:s(80,4),remo_polea:s(40,5)}}));
      const x=mira(app,sem(2,60));expect(x.R[0].T.indexOf("prensa_inclinada")>=0).toBe(true);expect(x.R[0].T.concat(x.R[1].T).indexOf("remo_polea")>=0).toBe(true);
      app.w.guardaRutina({name:"Empuje 2",group:"Gimnasio",list:["press_banca_db"],ordena:true});const k=app.ev("Object.keys(ROUTINES).find(k=>ROUTINES[k].name==='Empuje 2')");expect(app.w.planSigla(k)).toBe("Em2");app.ev("ROUTINES")[k].name="Cuerpo entero 1";expect(app.w.planSigla(k)).toBe("Cu1");expect(app.w.planSigla("gym_empuje")).toBe("Emp");});
  });
})();
