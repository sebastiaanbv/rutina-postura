/* Pruebas del plan semanal con "Siguiente de..." y los recordatorios (HU-27 y HU-28). */
(function(){
  const F=Fixtures,GE="gym_empuje",GT="gym_tiron",GP="gym_pierna",FA="salud_fuerza_a",FB="salud_fuerza_b",EQ="salud_equilibrio",PM="postura_movilidad",
    NG="next:gym",NC="next:casa",GYM=[GE,GT,GP],CASA=[FA,FB,EQ],p2=n=>String(n).padStart(2,"0");
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  const pon=(app,D)=>{app.reiniciarMemoria();app.sembrar(D);app.w.show("home");app.w.renderHome();};
  const riel=app=>app.$$("#weekCard .day .tx").map(txt),titulo=app=>app.texto("#todayCard .tt"),corto=(app,k)=>app.w.planShort(k);
  const hoja=app=>app.$("#planov").classList.contains("show");
  const cierra=app=>app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
  /* una semana fija, en una zona con cambio de hora: lunes 12 de octubre de
     2026 a domingo 18. dia: 12 = lunes */
  const Z="Europe/Madrid",dia=n=>"2026-10-"+p2(n),alas=(n,h)=>dia(n)+"T"+(h||"10:00")+":00Z";
  const en=(app,n,fn,h)=>app.enZona(Z,fn,alas(n,h));
  /* una sesion guardada, de las de antes de v38: solo trae el total */
  const ses=(k,n,hechos,h)=>{const f=dia(n);return {key:k,name:k,iso:f+"T"+(h||"08:00")+":00.000Z",day:"",date:f.slice(8)+"/"+f.slice(5,7)+"/"+f.slice(0,4),
    time:"10:00",sets:10,vol:100,exDone:hechos==null?10:hechos,exTotal:10,dur:40,ids:[]};};
  const LMV=v=>[v,null,v,null,v,null,"rest"];
  const D=(plan,h,o)=>Object.assign({rp_prefs:{goal:"masa",material:"gimnasio"},rp_plan:plan,rp_history:h||[]},o);

  escenario("Siguiente de… · qué toca (HU-27)",F.vacio,()=>{
    test("next:gym y next:casa dan la que sigue a la última del grupo, y sin historial la primera",async app=>{
      await en(app,14,()=>{
        [[NG,"gym",GYM],[NC,"casa",CASA]].forEach(([v,g,ks])=>{
          pon(app,D(Array(7).fill(v)));expect(app.w.resolveNext(g,dia(14))).toBe(ks[0]);
          ks.forEach((k,i)=>{pon(app,D(Array(7).fill(v),[ses(k,12)]));
            expect([k,app.w.resolveNext(g,dia(14))]).toEqual([k,ks[(i+1)%3]]);
            /* sin fecha es hoy, y la tarjeta ofrece esa */
            expect(app.w.resolveNext(g)).toBe(ks[(i+1)%3]);
            expect(titulo(app)).toBe(app.ev("ROUTINES")[ks[(i+1)%3]].name);});
          /* manda la ultima, no la primera de la lista ni la del otro grupo */
          pon(app,D(Array(7).fill(v),[ses(g==="gym"?FB:GT,13),ses(ks[0],10),ses(ks[1],12)]));
          expect(app.w.resolveNext(g,dia(14))).toBe(ks[2]);
          /* ni la postura */
          pon(app,D(Array(7).fill(v),[ses(PM,14),ses(PM,13),ses(ks[1],12)]));
          expect(app.w.resolveNext(g,dia(14))).toBe(ks[2]);});});
      app.reiniciarMemoria();});
    test("una sesión por debajo del 60 % no avanza; dos a medias del mismo día que juntas llegan, sí",async app=>{
      await en(app,14,()=>{const P=Array(7).fill(NG),r=()=>app.w.resolveNext("gym",dia(14));
        pon(app,D(P,[ses(GT,13,5),ses(GE,12)]));expect(r()).toBe(GT);
        pon(app,D(P,[ses(GT,13,6),ses(GE,12)]));expect(r()).toBe(GP);
        /* las partidas traen los principales y que ejercicios */
        const b=app.w.routineBuckets(GT),ids=b.ent.concat(b.se).map(x=>x.id),m=Math.floor(ids.length/2),
          parte=(n,l,h)=>Object.assign(ses(GT,n,l.length,h),{exTotal:ids.length,exBase:ids.length,exBaseDone:l.length,ids:l});
        const uno=parte(13,ids.slice(0,m)),dos=parte(13,ids.slice(m,ids.length-1),"17:00");
        expect([app.w.aMedias(uno),app.w.aMedias(dos)]).toEqual([true,true]);
        pon(app,D(P,[dos,uno,ses(GE,12)]));expect(r()).toBe(GP);
        pon(app,D(P,[uno,ses(GE,12)]));expect(r()).toBe(GT);
        /* de dos dias distintos no se juntan */
        pon(app,D(P,[dos,parte(12,ids.slice(0,m)),ses(GE,11)]));expect(r()).toBe(GT);});
      app.reiniciarMemoria();});
    test("un día fijo también mueve la rueda, y lo que manda es lo último hecho, no el plan",async app=>{
      const P=[GE,null,NG,null,NG,null,null];
      await en(app,14,()=>{
        pon(app,D(P,[ses(GE,12)]));expect(riel(app)).toEqual(["Empuje","+","Tirón","+","Pierna","+","+"]);
        /* el lunes tocaba Empuje y se hizo Pierna: el miercoles vuelve a Empuje. HU-103: el lunes,
           ya cumplido, dice lo que se hizo, que es lo que lleva el visto; el plan guardado no cambia */
        pon(app,D(P,[ses(GP,12)]));expect(riel(app)).toEqual(["Pierna","+","Empuje","+","Tirón","+","+"]);
        expect(app.$$("#weekCard .day").map(x=>/, hecho\. Cambiar$/.test(x.getAttribute("aria-label")))).toEqual([true,false,false,false,false,false,false]);
        expect(app.leer("rp_plan")).toEqual(P);
        /* y si no se fue, la que seguia a la ultima de la semana pasada */
        pon(app,D(P,[ses(GE,9)]));expect(titulo(app)).toBe(app.ev("ROUTINES")[GT].name);});
      /* visto desde el lunes, el fijo aun sin hacer ya cuenta para lo de despues */
      await en(app,12,()=>{pon(app,D(P,[ses(GT,9)]));expect(riel(app)).toEqual(["Empuje","+","Tirón","+","Pierna","+","+"]);});
      app.reiniciarMemoria();});
    test("la elegida con «Otra rutina hoy» cuenta al hacerla; antes, la semana se queda como está",async app=>{
      await en(app,14,()=>{const P=LMV(NG),hoy={rp_hoy:{date:dia(14),key:GP}};
        pon(app,D(P,[ses(GE,12)],hoy));
        expect(titulo(app)).toBe(app.ev("ROUTINES")[GP].name);
        expect(riel(app)).toEqual(["Empuje","+","Tirón","+","Pierna","+","Descanso"]);
        pon(app,D(P,[ses(GP,14),ses(GE,12)],hoy));
        expect(riel(app)).toEqual(["Empuje","+","Pierna","+","Empuje","+","Descanso"]);});
      app.reiniciarMemoria();});
    test("con la hora cambiando (25 de octubre) y a un minuto de medianoche, cada fecha es la suya",async app=>{
      const P=Array(7).fill(NG),fechas=[24,25,26,27].map(dia);
      for(const h of ["10:00","21:59"])await app.enZona(Z,()=>{
        pon(app,D(P,[ses(GP,23)]));expect([h,fechas.map(f=>app.w.resolveNext("gym",f))]).toEqual([h,[GE,GT,GP,GE]]);},alas(24,h));
      /* pasada la medianoche del dia entrenado ya toca la siguiente */
      const H=[ses(GE,24,10,"20:00")];
      await app.enZona(Z,()=>{pon(app,D(P,H));expect(app.w.planDe(app.w.today())).toBe(GE);},alas(24,"21:59"));
      await app.enZona(Z,()=>{pon(app,D(P,H));expect(app.w.today()).toBe(dia(25));expect(titulo(app)).toBe(app.ev("ROUTINES")[GT].name);},alas(24,"22:01"));
      app.reiniciarMemoria();});
  });

  escenario("Siguiente de… · la semana y la tarjeta de hoy (HU-27)",F.vacio,()=>{
    test("el riel proyecta Empuje, Tirón y Pierna en orden; lo hecho sale por su nombre y el día perdido se aplaza",async app=>{
      const P=LMV(NG),color=(app,d)=>[...app.$$("#weekCard .day")[d].classList].filter(c=>/^d-|rest/.test(c));
      await en(app,12,()=>{pon(app,D(P));
        expect(riel(app)).toEqual(["Empuje","+","Tirón","+","Pierna","+","Descanso"]);
        expect(titulo(app)).toBe(app.ev("ROUTINES")[GE].name);
        [0,2,4].forEach((d,i)=>{expect(color(app,d)).toEqual(["d-g"]);
          expect(app.$$("#weekCard .day")[d].querySelector(".ab").textContent).toBe(["Emp","Tir","Pie"][i]);});});
      /* el miercoles, con el lunes hecho */
      await en(app,14,()=>{pon(app,D(P,[ses(GE,12)]));
        expect(riel(app)).toEqual(["Empuje","+","Tirón","+","Pierna","+","Descanso"]);
        expect(titulo(app)).toBe(app.ev("ROUTINES")[GT].name);});
      /* el viernes, sin haber ido el miercoles: Tiron no se salta */
      await en(app,16,()=>{pon(app,D(P,[ses(GE,12)]));
        expect(riel(app)).toEqual(["Empuje","+","Siguiente","+","Tirón","+","Descanso"]);
        expect(titulo(app)).toBe(app.ev("ROUTINES")[GT].name);
        /* «Empezar» abre esa */
        app.calma();app.$("#todayCard .today-go").click();expect([app.activa(),app.ev("curRoutine")]).toEqual(["guided",GT]);});
      /* un dia pasado en el que se hizo otra cosa dice lo que se hizo */
      await en(app,16,()=>{pon(app,D(P,[ses(FA,14),ses(PM,12)]));
        expect(riel(app).slice(0,5)).toEqual(["Movilidad","+","Fuerza A","+","Empuje"]);});
      app.reiniciarMemoria();app.w.show("home");});
    test("a 320 px y con la letra al 200 %, el riel y la hoja del plan caben: ni desplazamiento lateral ni opciones cortadas",async app=>{
      const h=app.doc.documentElement,mal=[],st=app.doc.createElement("style");st.textContent="*{scrollbar-width:none}";app.doc.head.appendChild(st);
      try{for(const [an,pct] of [[320,100],[375,100],[430,100],[320,130],[320,200]]){
        app.frame.style.width=an+"px";h.style.fontSize=pct===100?"":pct+"%";await app.espera(60);
        await en(app,16,()=>{pon(app,D(LMV(NG),[ses(GE,12)]));
          const q=an+"/"+pct,ds=app.$$("#weekCard .day");expect(ds).toHaveLength(7);
          /* «Siguiente» (el miercoles que no se fue) no pide mas sitio que «Descanso», y con letra grande hay icono */
          const ve=(d,q)=>ds[d].querySelector(q).getClientRects().length>0;
          expect([q,ve(2,".tx"),ve(2,".ic")]).toEqual([q,pct<200,pct===200]);
          if(ds[2].querySelector(".tag").scrollWidth>ds[6].querySelector(".tag").scrollWidth+2)mal.push(q+" Siguiente");
          if(h.scrollWidth>h.clientWidth)mal.push(q+" inicio "+h.scrollWidth);
          app.w.openPlan(0);
          [app.$("#planBody .hint")].concat(app.$$("#planBody .planopt")).forEach(o=>{if(o.scrollWidth>o.clientWidth+1)mal.push(q+" "+txt(o));});
          app.$("#planov").classList.remove("show");});}}
      finally{app.frame.style.width="400px";h.style.fontSize="";st.remove();app.reiniciarMemoria();}
      expect(mal).toEqual([]);});
    test("dos grupos en la misma semana giran cada uno por su lado",async app=>{
      await en(app,12,()=>{pon(app,D([NG,NC,NG,NC,NG,NC,NG],[ses(FA,10),ses(GT,9)]));
        expect(riel(app)).toEqual(["Pierna","Fuerza B","Empuje",corto(app,EQ),"Tirón","Fuerza A","Pierna"]);});
      app.reiniciarMemoria();});
    test("hoy ya entrenado no propone la siguiente: al recargar, tras medianoche y con media sesión",async app=>{
      const P=Array(7).fill(NG);
      await en(app,14,()=>{pon(app,D(P,[ses(GE,14)]));
        expect(riel(app).slice(2)).toEqual(["Empuje","Tirón","Pierna","Empuje","Tirón"]);
        expect(titulo(app)).toBe("Listo por hoy");expect(app.w.rutinaTarjeta()).toBe(GE);
        /* a medias y cerrada: hoy es lo que se hizo y manana se repite */
        pon(app,D(P,[ses(GE,14,3),ses(GP,12)]));expect(riel(app).slice(2,5)).toEqual(["Empuje","Empuje","Tirón"]);
        /* la postura de hoy no quita la de fuerza */
        pon(app,D(P,[ses(PM,14),ses(GP,12)]));expect(riel(app).slice(2,5)).toEqual(["Empuje","Tirón","Pierna"]);
        /* dos de fuerza hoy: la cuenta sigue desde la ultima */
        pon(app,D(P,[ses(GT,14,10,"09:30"),ses(GE,14)]));expect(riel(app).slice(2,5)).toEqual(["Tirón","Pierna","Empuje"]);});
      await en(app,15,()=>{pon(app,D(P,[ses(GE,14)]));expect(titulo(app)).toBe(app.ev("ROUTINES")[GT].name);});
      app.reiniciarMemoria();});
    test("la meta y la adherencia cuentan cada «Siguiente de…» como día de fuerza",async app=>{
      await en(app,14,()=>{const H=[ses(GE,12),ses(GT,10)];
        [[LMV(NG),3],[LMV(NC),3],[[GE,NG,PM,NC,null,"rest",null],3],[Array(7).fill(NG),7],[[NG,null,null,null,null,null,null],1]].forEach(([p,n])=>{
          pon(app,D(p,H));expect([p,app.w.weekGoal()]).toEqual([p,n]);
          expect([p,app.w.adherence()]).toEqual([p,{planned:4*n,done:2,pct:Math.round(100*2/(4*n))}]);});
        /* lo mismo que con dias fijos */
        pon(app,D(LMV(NG),H));const a=[app.w.weekStats(),app.w.adherence()];
        pon(app,D([GE,null,GT,null,GP,null,"rest"],H));expect([app.w.weekStats(),app.w.adherence()]).toEqual(a);});
      app.reiniciarMemoria();});
  });

  /* Empuje a medias hoy, con la semana en «Siguiente de Gimnasio» y Pierna la
     ultima hecha, caiga hoy en el dia que caiga */
  const enMarcha=()=>{const D=F.aMedias();D.rp_plan=Array(7).fill(NG);D.rp_history=D.rp_history.filter(h=>h.key===GP);return D;};
  escenario("Siguiente de… · terminar, retomar y descartar (HU-27)",enMarcha,()=>{
    const man=app=>app.w.dOffset(-1),hoy=app=>app.w.today(),par=app=>[app.w.planDe(hoy(app)),app.w.planDe(man(app))];
    test("en curso manda la que está a medias, y al cerrarla sin llegar al 60 % mañana se repite",async app=>{
      app.w.renderHome();
      expect(app.texto("#todayCard .kick")).toBe("En curso");expect(par(app)).toEqual([GE,GT]);
      expect(riel(app)[app.w.todayDow()]).toBe("Empuje");
      const f=app.foto();await app.recargar();expect(par(app)).toEqual([GE,GT]);expect(app.foto().rp_plan).toEqual(f.rp_plan);
      app.w.openRoutine(GE);app.w.openFinish(GE);app.w.confirmFinish();
      expect(app.leer("rp_history")[0].key).toBe(GE);expect(app.w.aMedias(app.leer("rp_history")[0])).toBe(true);
      app.w.show("home");app.w.renderHome();
      /* HU-106: y la tarjeta no la da por completa */
      expect([app.texto("#todayCard .kick"),titulo(app)]).toEqual(["Guardado a medias","Empuje"]);expect(app.texto("#todayCard")).toContain("no suma en la semana");expect(par(app)).toEqual([GE,GE]);
      await app.recargar();expect(par(app)).toEqual([GE,GE]);});
    test("terminada entera, hoy sigue siendo Empuje y mañana Tirón, también al recargar; borrarla lo devuelve",async app=>{
      pon(app,enMarcha());
      const ck={};app.w.effList(GE).forEach(id=>{ck[id]=true;});app.w.jset("rp_checks",{[hoy(app)]:{[GE]:ck}});
      app.w.openRoutine(GE);app.w.openFinish(GE);app.w.confirmFinish();
      const h=app.leer("rp_history")[0];expect([h.key,app.w.aMedias(h)]).toEqual([GE,false]);
      app.w.show("home");app.w.renderHome();expect(par(app)).toEqual([GE,GT]);expect(titulo(app)).toBe("Listo por hoy");
      expect(riel(app)[app.w.todayDow()]).toBe("Empuje");
      await app.recargar();expect(par(app)).toEqual([GE,GT]);
      /* borrada desde Calendario, vuelve a tocar lo de antes */
      const n=app.leer("rp_history").length,r=app.w.__respuestaConfirm;app.w.__respuestaConfirm=true;
      try{tab(app,"history");app.w.calSessDel(h.iso,GE);}finally{app.w.__respuestaConfirm=r;}
      tab(app,"home");expect(app.leer("rp_history")).toHaveLength(n-1);expect(par(app)).toEqual([GE,GT]);
      expect(titulo(app)).toBe(app.ev("ROUTINES")[GE].name);});
    test("la de ayer sin cerrar: descartarla desde Inicio repinta la semana y la tarjeta",async app=>{
      const D=F.sinCerrar();D.rp_plan=Array(7).fill(NG);
      const ck={};app.w.effList(GE).forEach(id=>{ck[id]=true;});D.rp_checks={[F.fecha(1)]:{[GE]:ck}};
      pon(app,D);
      /* cumplia: al guardarse contara, asi que hoy ya toca Tiron */
      expect(titulo(app)).toBe(app.ev("ROUTINES")[GT].name);
      app.w.resumeSessionCheck();expect(app.$("#finov").classList.contains("show")).toBe(true);
      app.w.pideDescartar();app.w.discardSession();
      await app.hasta(()=>!app.$("#finov").classList.contains("show")&&titulo(app)===app.ev("ROUTINES")[GE].name,3000,"la tarjeta con Empuje");
      expect(localStorage.getItem("rp_session")).toBe(null);expect(riel(app)[app.w.todayDow()]).toBe("Empuje");
      /* y a medias (2 de 14) no cuenta aunque siga abierta */
      const E=F.sinCerrar();E.rp_plan=Array(7).fill(NG);pon(app,E);expect(titulo(app)).toBe(app.ev("ROUTINES")[GE].name);
      app.reiniciarMemoria();});
  });

  escenario("Siguiente de… · la hoja del plan y quien lee el plan (HU-27)",F.dueno,()=>{
    const filas=app=>app.$$("#planBody .planopt").map(txt);
    test("la hoja empieza por la de su sitio; elegir una guarda next:gym, cambia riel y tarjeta y queda marcada",async app=>{
      const D=F.conHoy(F.dueno(),{plan:PM});pon(app,D);const antes=app.leer("rp_plan"),d=app.w.todayDow();
      app.$$("#weekCard .day")[d].click();
      expect(filas(app).slice(0,3)).toEqual(["Siguiente de Gimnasio","Descanso",app.ev("ROUTINES")[GE].name]);
      /* la que hay puesta, y solo esa, sale marcada */
      expect(app.$$("#planBody .planopt.sel").map(txt)).toEqual([app.ev("ROUTINES")[PM].name]);
      app.ev("sordoT=-Infinity");app.$$("#planBody .planopt")[0].click();await cierra(app);
      const p=app.leer("rp_plan");expect(p[d]).toBe(NG);
      expect(p.filter((v,i)=>i!==d)).toEqual(antes.filter((v,i)=>i!==d));expect(localStorage.getItem("rp_hoy")).toBe(null);
      const k=app.w.resolveNext("gym",app.w.today());expect(GYM.indexOf(k)>=0).toBe(true);
      expect(titulo(app)).toBe(app.ev("ROUTINES")[k].name);expect(riel(app)[d]).toBe(corto(app,k));
      app.w.openPlan(d);expect(app.$$("#planBody .planopt.sel").map(txt)).toEqual(["Siguiente de Gimnasio"]);
      expect(app.texto("#planBody .hint")).toContain("si un día no vas, no se salta");
      app.ev("sordoT=-Infinity");app.$$("#planBody .planopt").find(o=>txt(o)==="Siguiente de Casa").click();await cierra(app);
      expect(app.leer("rp_plan")[d]).toBe(NC);expect(CASA.map(k=>app.ev("ROUTINES")[k].name)).toContain(titulo(app));
      /* descanso y sin asignar siguen igual */
      for(const [t,v] of [["Descanso","rest"],["Sin asignar",null]]){app.w.openPlan(d);app.ev("sordoT=-Infinity");
        app.$$("#planBody .planopt").find(o=>txt(o)===t).click();await cierra(app);expect(app.leer("rp_plan")[d]).toBe(v);
        app.w.openPlan(d);expect(app.$$("#planBody .planopt.sel").map(txt)).toEqual([t]);app.w.closePlan();await cierra(app);}});
    test("un grupo oculto no ofrece su «Siguiente», pero si ya está en el plan sigue funcionando",async app=>{
      const con=(gs,plan)=>{const D=F.conHoy(F.dueno(),{plan:plan});D.rp_prefs=Object.assign({},D.rp_prefs,{grupos:gs});return D;};
      pon(app,con(["Casa","Postura"],NG));
      app.w.openPlan(0);expect(filas(app).slice(0,2)).toEqual(["Siguiente de Casa","Descanso"]);
      app.ev("sordoT=-Infinity");app.$$("#planBody button").find(b=>txt(b)==="Ver todas las rutinas").click();
      /* HU-108: con Gimnasio oculto, lo suyo es Casa; lo oculto sale debajo */
      expect(filas(app).slice(0,3)).toEqual(["Siguiente de Casa","Descanso",app.ev("ROUTINES")[FA].name]);expect(filas(app)).toContain("Siguiente de Gimnasio");
      app.w.closePlan();await cierra(app);
      const k=app.w.resolveNext("gym",app.w.today());
      expect(titulo(app)).toBe(app.ev("ROUTINES")[k].name);expect(riel(app)[app.w.todayDow()]).toBe(corto(app,k));
      /* y «Otra rutina hoy» ofrece las suyas, como con un dia fijo */
      expect(app.w.rutinasParaHoy().filter(x=>GYM.indexOf(x)>=0)).toEqual(GYM);
      pon(app,con(["Postura"],NG));app.w.openPlan(0);expect(filas(app)[0]).toBe("Descanso");
      expect(app.texto("#planBody .hint")).toBe("Para cambiar solo hoy, usa «Otra rutina hoy».");
      app.w.closePlan();await cierra(app);});
    test("el asistente, el botón de Progreso y las series que se van cuentan con las rutinas del grupo",async app=>{
      await en(app,14,()=>{
        pon(app,D(LMV(NC)));expect(app.w.rutinasDelTelefono()).toEqual(CASA);
        pon(app,D(LMV(NG)));expect(app.w.rutinasDelTelefono()).toEqual(GYM);
        /* hoy hecho, ninguna (HU-131); de descanso, la siguiente de la semana, no una fija */
        pon(app,D(LMV(NG),[ses(GT,14),ses(GE,12)]));expect(app.w.rutinaParaLlenar()).toBe(null);
        pon(app,D([NG,null,"rest",null,NG,null,null],[ses(GE,12),ses(GT,13)]));expect(app.w.rutinaParaLlenar()).toEqual({k:GP,txt:"Empezar Pierna"});
        pon(app,D([NC,null,"rest",null,NC,null,null],[ses(FA,12)]));expect(app.w.rutinaParaLlenar()).toEqual({k:FB,txt:"Empezar Fuerza B"});
        /* tres dias entre tres rutinas: una vez por semana cada una; seis, dos */
        const id=app.w.routineBuckets(GP).ent.map(x=>x.id).find(id=>app.w.seriesQueSeVan(GP,[id])),
          con=p=>{pon(app,D(p));return app.w.seriesQueSeVan(GP,[id]);};
        expect(con(LMV(NG))).toBe(con([GE,null,GT,null,GP,null,null]));
        expect(con([NG,NG,NG,NG,NG,NG,null])).toBe(con([GP,null,GP,null,null,null,null]));
        expect(con([NG,null,null,null,null,null,GP])===con([GP,null,GP,null,null,null,null])).toBe(false);
        expect(con(LMV(NC))).toBe(con(LMV(null)));});
      app.reiniciarMemoria();});
    test("exportar → importar conserva next:gym y next:casa en rp_plan",async app=>{
      const E=F.dueno();E.rp_plan=[NG,null,NC,"rest",GE,NG,null];pon(app,E);const f=app.foto(),s=riel(app);
      const n=app.w.__descargas.length;app.w.exportData();
      await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
      const t=app.w.__descargas[n].texto;app.sembrar({});const r=app.cargo();
      app.w.importData({files:[new app.w.File([t],"copia.json")],value:"copia.json"});await r;await app.listo();
      expect(app.leer("rp_plan")).toEqual([NG,null,NC,"rest",GE,NG,null]);expect(app.foto().rp_plan).toEqual(f.rp_plan);
      app.w.renderHome();expect(riel(app)).toEqual(s);});
  });

  /* ---- como era en v41: las cuatro funciones que leian el plan, tal cual. Aqui se
     mira el plan: adherence lleva ademas la regla de v47 (lo hecho a medias no cuenta) ---- */
  const V41={
    planShort:'function(v){if(v==="rest")return "Descanso";if(v&&ROUTINES[v]){let n=ROUTINES[v].name;if(n.indexOf("—")>=0)n=n.split("—")[1].trim();return n.replace(/^Tren\\s+/i,"");}return "+";}',
    renderWeek:'function(planShort){const p=loadPlan();let h=`<div class="week">`;'
      +'for(let d=0;d<7;d++){const v=p[d],cls=["day"];if(d===todayDow())cls.push("on");if(v==="rest")cls.push("rest");else if(v&&ROUTINES[v])cls.push("d-"+routColor(v));'
      +'const icn=v==="rest"?"moon":(v&&ROUTINES[v])?routIcon(v):"plus";'
      +'h+=`<div class="${cls.join(" ")}" onclick="openPlan(${d})" role="button" tabindex="0"${d===todayDow()?\' aria-current="date"\':""} aria-label="${mayus(DOWLONG[d])}: ${planShort(v)==="+"?"sin asignar":esc(planShort(v))}. Cambiar"><div class="d">${DOW[d]}</div><div class="tag"><span class="tx">${esc(planShort(v))}</span>${ic(icn,"xs")}</div></div>`;}'
      +'h+=`</div>`;if(!p.some(v=>v)) h+=`<div class="hint">Toca un día para asignarle una rutina o marcarlo como descanso. De aquí salen tu racha y tu constancia.</div>`;'
      +'const el=document.createElement("div");el.innerHTML=h;return el.innerHTML;}',
    weekGoal:'function(){const p=loadPlan();const n=p.filter(v=>v&&GYMKEYS.indexOf(v)>=0).length;return n||3;}',
    adherence:'function(){const rows=histRows(),from=dOffset(27),plan=loadPlan();const planned=plan.filter(v=>GYMKEYS.indexOf(v)>=0).length*4;'
      +'const seen={};rows.forEach(r=>{if(GYMKEYS.indexOf(r.key)>=0&&r.date>=from&&!r.media)seen[r.key+"|"+r.date]=1;});const done=Object.keys(seen).length;'
      +'return {planned:planned,done:done,pct:planned?Math.round(100*done/planned):null};}'};
  /* HU-103: el riel de ahora contra el de v41, letra a letra. Lo declarado, y nada mas: donde iba el icono
     de la rutina va su sigla (se comprueba cual y se vuelve al icono), y un dia ya hecho lleva su visto y
     dice lo que se hizo (se cuenta y se deja aparte; esos los mira pruebas_coherencia.js). Desde HU-133, uno que ya
     paso y quedo vacio lleva a ese dia en el Calendario: se comprueba que es de los que pasaron y se vuelve a lo de antes */
  const contraV41=(app,v41)=>{const a=app.$("#weekCard").cloneNode(true),b=app.doc.createElement("div"),p=app.w.loadPlan();let hechos=0;
    b.innerHTML=v41.renderWeek(v41.planShort);const B=[...b.querySelectorAll(".day")],A=[...a.querySelectorAll(".day")];expect([A.length,B.length]).toEqual([7,7]);
    A.forEach((d,i)=>{if(/, hecho\. Cambiar$/.test(d.getAttribute("aria-label"))){hechos++;d.replaceWith(B[i].cloneNode(true));return;}
      const va=/^verDia\('/.test(d.getAttribute("onclick")),l=d.getAttribute("aria-label");expect([i,va]).toEqual([i,/\. Ver en el calendario$/.test(l)]);
      if(va){expect(i<app.w.todayDow()).toBe(true);d.setAttribute("onclick","openPlan("+i+")");d.setAttribute("aria-label",l.replace("Ver en el calendario","Cambiar"));}
      const s=d.querySelector(".ab");if(!s)return;
      expect(s.textContent).toBe(app.w.planSigla(p[i]));s.outerHTML=app.w.ic(app.w.routIcon(p[i]),"xs");});
    return {igual:a.innerHTML===b.innerHTML,hechos:hechos};};
  escenario("Siguiente de… · los planes de antes (HU-27)",F.dueno,()=>{
    test("con un plan de v35 (rutinas, descanso o nada), planShort, renderWeek, weekGoal y adherence dan lo mismo que antes",app=>{
      const v41={};Object.keys(V41).forEach(k=>{v41[k]=app.ev("("+V41[k]+")");});
      const todas=[null,"rest"].concat(Object.keys(app.ev("ROUTINES")));
      todas.forEach(v=>expect([v,app.w.planShort(v)]).toEqual([v,v41.planShort(v)]));
      const planes=[F.dueno().rp_plan,F.madre().rp_plan,Array(7).fill(null),Array(7).fill("rest"),null,
        [GE,GT,GP,FA,FB,EQ,PM],[null,"rest","no_existe",GE,"next:yoga",undefined,"next:"]];
      [F.dueno,F.madre,F.aMedias,F.vacio].forEach(base=>planes.forEach(p=>{const E=base();delete E.rp_plan;if(p)E.rp_plan=p;pon(app,E);
        /* el titulo va fuera del riel desde HU-84, con la racha en medio */
        expect(app.texto("#home .hlado>h2")).toBe("Tu semana");
        expect([p,contraV41(app,v41).igual]).toEqual([p,true]);
        expect([p,app.w.weekGoal(),app.w.adherence()]).toEqual([p,v41.weekGoal(),v41.adherence()]);
        /* sin nada hecho esta semana, los siete dias son los de v41 y ninguno lleva visto */
        E.rp_history=(E.rp_history||[]).filter(h=>app.w.ds(new Date(h.iso))<app.w.weekStart(0));pon(app,E);
        expect([p,contraV41(app,v41)]).toEqual([p,{igual:true,hechos:0}]);}));});
    test("un next: que no se conoce sale como «+» y la tarjeta propone lo de siempre, sin errores; así vería next:gym una versión anterior",app=>{
      const v41={};Object.keys(V41).forEach(k=>{v41[k]=app.ev("("+V41[k]+")");});
      const E=F.conHoy(F.dueno(),{plan:null});pon(app,E);const libre=titulo(app);
      ["next:yoga","next:","next:toString","next:constructor"].forEach(v=>{const E=F.conHoy(F.dueno(),{plan:v});pon(app,E);
        expect([v,riel(app)[app.w.todayDow()],titulo(app)]).toEqual([v,"+",libre]);
        app.w.openPlan(app.w.todayDow());expect(app.$$("#planBody .planopt.sel")).toHaveLength(0);app.$("#planov").classList.remove("show");});
      /* la de antes, con lo que guarda la de ahora: un "+", y la meta de serie */
      pon(app,D([NG,null,NC,null,NG,null,null]));const el=app.doc.createElement("div");el.innerHTML=v41.renderWeek(v41.planShort);
      expect([...el.querySelectorAll(".tx")].map(txt)).toEqual(Array(7).fill("+"));expect(v41.weekGoal()).toBe(3);expect(v41.adherence().planned).toBe(0);});
    test("mirar Inicio y Progreso con «Siguiente de…» no escribe el plan ni activa nada",app=>{
      const E=F.dueno();E.rp_plan=LMV(NG);pon(app,E);const antes=localStorage.getItem("rp_plan");
      tab(app,"progress");tab(app,"history");tab(app,"home");expect(localStorage.getItem("rp_plan")).toBe(antes);
      /* un plan de antes se queda como estaba y sin nada puesto no se pone solo */
      const G=F.dueno();pon(app,G);tab(app,"progress");tab(app,"home");expect(app.leer("rp_plan")).toEqual(G.rp_plan);
      pon(app,{});expect(localStorage.getItem("rp_plan")).toBe(null);});
  });

  /* ==== HU-28: el recordatorio suena los dias que toca y dice que toca ==== */
  const EMOJI=/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;
  const toca=(app,k)=>"Hoy toca "+corto(app,k)+" · ~"+app.w.estMinutes(k)+" min";
  const rem=(mode,ts)=>({rp_rem:Object.assign({enabled:true,times:ts||["18:00"]},mode?{mode:mode}:{})});
  /* el permiso concedido y un service worker de mentira, que el navegador sin
     interfaz no da: guarda lo que se muestra y lo que queda programado para
     otra hora (showTrigger). La misma etiqueta sustituye, como en el de verdad */
  function avisos(app,sinTrigger){const w=app.w,l=[],N=function(){};N.permission="granted";N.requestPermission=()=>Promise.resolve(N.permission);
    if(!sinTrigger)N.prototype.showTrigger=null;
    w.Notification=N;w.TimestampTrigger=function(t){this.timestamp=t;};
    const espera=n=>!!n.showTrigger&&n.showTrigger.timestamp>w.Date.now();
    const reg={getNotifications:o=>Promise.resolve(l.filter(n=>(!(o&&o.tag)||n.tag===o.tag)&&((o&&o.includeTriggered)||!espera(n)))),
      showNotification:(t,o)=>{const i=l.findIndex(n=>n.tag&&n.tag===o.tag);if(i>=0)l.splice(i,1);
        const n=Object.assign({title:t,close:()=>{const j=l.indexOf(n);if(j>=0)l.splice(j,1);}},o);l.push(n);return Promise.resolve();}};
    Object.defineProperty(w.navigator,"serviceWorker",{value:{ready:Promise.resolve(reg)},configurable:true});
    const cuando=t=>{const d=new w.Date(t);return w.ds(d)+" "+p2(d.getHours())+":"+p2(d.getMinutes());};
    return {N:N,reg:reg,
      /* lo programado, por hora, y lo que esta en la bandeja */
      prog:async()=>{await app.espera(20);return l.filter(espera).sort((a,b)=>a.showTrigger.timestamp-b.showTrigger.timestamp).map(n=>{const c=cuando(n.showTrigger.timestamp);
        expect(n.tag).toBe("rp-"+c.replace(" ","-"));return [c,n.title];});},
      bandeja:async()=>{await app.espera(20);return l.filter(n=>!espera(n)).map(n=>n.title);}};}
  /* lo que hace el temporizador de la app abierta al llegar la hora */
  function suena(app){const w=app.w,o=w.setTimeout,fs=[];w.setTimeout=f=>{fs.push(f);return 0;};
    try{w.scheduleRem();fs.splice(0).forEach(f=>f());}finally{w.setTimeout=o;}}

  escenario("Recordatorios · qué dicen y qué días (HU-28)",F.vacio,()=>{
    test("con mode 'plan', remText da null en descanso, sin rutina y en un día ya entrenado, y no escribe nada",async app=>{
      await en(app,14,()=>{const P=[GE,null,GT,"rest",GP,"no_existe",PM],semana=()=>[12,13,14,15,16,17,18].map(n=>app.w.remText(dia(n)));
        pon(app,D(P,[],rem("plan")));const f=app.foto();
        expect(semana()).toEqual([toca(app,GE),null,toca(app,GT),null,toca(app,GP),null,toca(app,PM)]);
        expect(app.foto()).toEqual(f);
        /* con una de fuerza hoy, sea la del plan, otra o a medias, hoy ya no. La postura de la mañana no la calla */
        pon(app,D(P,[ses(PM,14)],rem("plan")));expect(semana()[2]).toBe(toca(app,GT));
        [ses(GT,14),ses(GE,14,2)].forEach(x=>{pon(app,D(P,[x],rem("plan")));
          expect([x.key,semana()]).toEqual([x.key,[toca(app,GE),null,null,null,toca(app,GP),null,toca(app,PM)]]);});
        /* la de ayer no cuenta para hoy */
        pon(app,D(P,[ses(GE,13)],rem("plan")));expect(app.w.remText(dia(14))).toBe(toca(app,GT));
        /* elegida solo para hoy en un dia de descanso: hoy toca esa, y manana no */
        pon(app,D(Array(7).fill("rest"),[],Object.assign(rem("plan"),{rp_hoy:{date:dia(14),key:GP}})));
        expect([14,15].map(n=>app.w.remText(dia(n)))).toEqual([toca(app,GP),null]);});
      app.reiniciarMemoria();});
    test("«Siguiente de…» sale ya resuelto, y para otro día dice lo que dirá Inicio si hasta entonces no se entrena",async app=>{
      const H=[ses(GP,9)],T=(h,n)=>{pon(app,D(LMV(NG),h,rem("plan")));return app.w.remText(dia(n));};
      await en(app,12,()=>{
        expect([T(H,12),T(H,13),T(H,14)]).toEqual([toca(app,GE),null,toca(app,GE)]);
        expect([T([ses(GE,12)].concat(H),12),T([ses(GE,12)].concat(H),14)]).toEqual([null,toca(app,GT)]);
        /* a medias por debajo del 60 % y cerrada: se repite */
        expect(T([ses(GE,12,3)].concat(H),14)).toBe(toca(app,GE));});
      await en(app,14,()=>{[H,[ses(GE,12)].concat(H)].forEach((h,i)=>{expect(T(h,14)).toBe(toca(app,i?GT:GE));
        expect(titulo(app)).toBe(app.ev("ROUTINES")[i?GT:GE].name);});});
      app.reiniciarMemoria();});
    test("los textos: lo que toca con sus minutos, la movilidad sin plan y lo que falta a medias; ninguno con emojis",async app=>{
      const vistos=[],di=()=>{const x=app.w.remText(app.w.today());vistos.push(x);return x;};
      /* a medias: 3 de 14, lo mismo que dice la tarjeta de hoy */
      const E=enMarcha();Object.assign(E,rem("plan"));pon(app,E);const st=app.w.sessStats(GE);
      expect(app.texto("#todayCard")).toContain(st.hechos+" de "+st.exTotal);
      expect(di()).toBe("Te quedan "+(st.exTotal-st.hechos)+" ejercicios de Empuje");
      const l=app.w.effList(GE),marca=n=>{const ck={};l.slice(0,n).concat("press_banca_db").forEach(id=>{ck[id]=true;});app.w.jset("rp_checks",{[app.w.today()]:{[GE]:ck}});};
      marca(l.length-1);expect(di()).toBe("Te queda 1 ejercicio de Empuje");
      marca(l.length);expect(di()).toBe("Te falta finalizar Empuje");
      await en(app,14,()=>{
        /* a diario suena siempre: sin plan o en descanso, la movilidad */
        [null,"rest"].forEach(v=>{pon(app,D(Array(7).fill(v),[],rem("diario")));const x=di();
          expect(x).toBe("Postura — Movilidad · "+app.w.estMinutes(PM)+" min");expect(x).toMatch(/^Postura — Movilidad · [1-9]\d? min$/);});
        pon(app,D(LMV(NG),[],rem("diario")));expect(di()).toBe(toca(app,GE));expect(di()).toMatch(/^Hoy toca Empuje · ~\d+ min$/);
        /* ya entrenado no dice que toque */
        pon(app,D(LMV(NG),[ses(GE,14)],rem("diario")));expect(di()).toBe("Hoy ya hiciste "+GE);});
      vistos.forEach(x=>expect(x).not.toMatch(EMOJI));expect(vistos.length).toBe(8);
      app.reiniciarMemoria();});
  });

  escenario("Recordatorios · programar, callar y cancelar (HU-28)",F.vacio,()=>{
    test("en segundo plano queda el próximo día que toca a cada hora; al entrenar, borrar la sesión y cambiar el plan se reprograma",async app=>{
      const P=[GE,null,GT,null,GP,"rest",null],H=ses(GT,14);
      await en(app,14,async()=>{const A=avisos(app);
        pon(app,D(P,[],rem("plan",["08:00","18:00"])));app.w.scheduleRem();
        /* son las 12:00: la de las 8 ya paso y la siguiente es el viernes */
        const hoy18=[dia(14)+" 18:00",toca(app,GT)],vie=h=>[dia(16)+" "+h,toca(app,GP)];
        expect(await A.prog()).toEqual([hoy18,vie("08:00")]);
        /* registrada hoy desde el calendario; y deshacer la devuelve */
        app.ev('calSel="'+dia(14)+'"');tab(app,"history");app.w.openCalLog();app.w.calLogPick(GT);await cierra(app);
        expect(await A.prog()).toEqual([vie("08:00"),vie("18:00")]);
        app.w.calLogDeshace();expect(await A.prog()).toEqual([hoy18,vie("08:00")]);
        /* hecha y borrada */
        pon(app,D(P,[H],rem("plan",["08:00","18:00"])));app.w.scheduleRem();expect(await A.prog()).toEqual([vie("08:00"),vie("18:00")]);
        const c=app.w.__respuestaConfirm;app.w.__respuestaConfirm=true;
        try{tab(app,"history");app.w.calSessDel(H.iso,GT);}finally{app.w.__respuestaConfirm=c;}
        expect(await A.prog()).toEqual([hoy18,vie("08:00")]);
        /* el miercoles pasa a descanso y el jueves a Fuerza A */
        tab(app,"home");app.w.openPlan(2);app.w.setPlan("rest");await cierra(app);
        expect(await A.prog()).toEqual([vie("08:00"),vie("18:00")]);
        app.w.openPlan(3);app.w.setPlan(FA);await cierra(app);
        expect(await A.prog()).toEqual([[dia(15)+" 08:00",toca(app,FA)],[dia(15)+" 18:00",toca(app,FA)]]);
        /* sin ningun dia de entreno no queda ninguno */
        app.w.jset("rp_plan",Array(7).fill("rest"));app.w.scheduleRem();expect(await A.prog()).toEqual([]);
        /* solo los miercoles, y el de hoy ya hecho: el que viene */
        pon(app,D([null,null,GT,null,null,null,null],[H],rem("plan")));app.w.scheduleRem();
        expect(await A.prog()).toEqual([[dia(21)+" 18:00",toca(app,GT)]]);});
      app.reiniciarMemoria();});
    test("quitar la hora o apagar los recordatorios cancela lo programado, y dos cambios seguidos dejan solo lo último",async app=>{
      await en(app,14,async()=>{const A=avisos(app),pr=async()=>(await A.prog()).map(x=>x[0]);
        pon(app,D(Array(7).fill(GE),[],rem("plan",["18:00","20:00"])));app.ajuste("recordatorios");app.w.scheduleRem();
        expect(await pr()).toEqual([dia(14)+" 18:00",dia(14)+" 20:00"]);
        await A.reg.showNotification("Descanso terminado",{tag:"rp-rest"});
        app.w.delTime(0);expect(await pr()).toEqual([dia(14)+" 20:00"]);
        app.w.scheduleRem();app.w.jset("rp_plan",Array(7).fill(GP));app.w.scheduleRem();
        expect(await A.prog()).toEqual([[dia(14)+" 20:00",toca(app,GP)]]);
        app.w.scheduleRem();app.w.jset("rp_plan",Array(7).fill("rest"));app.w.scheduleRem();expect(await pr()).toEqual([]);
        app.w.jset("rp_plan",Array(7).fill(GE));app.w.scheduleRem();expect(await pr()).toEqual([dia(14)+" 20:00"]);
        app.w.toggleRem();expect(app.leer("rp_rem").enabled).toBe(false);expect(await pr()).toEqual([]);
        /* el del descanso es otro aviso y no se toca */
        expect(await A.bandeja()).toEqual(["Descanso terminado"]);
        /* borrar todos los datos tampoco deja ninguno programado */
        app.w.toggleRem();await app.hasta(()=>app.leer("rp_rem").enabled,3000,"los recordatorios");expect(await pr()).toEqual([dia(14)+" 20:00"]);
        const c=app.w.__respuestaConfirm;app.w.__respuestaConfirm=true;try{app.w.wipe();}finally{app.w.__respuestaConfirm=c;}
        expect(await pr()).toEqual([]);});
      app.reiniciarMemoria();});
    test("al llegar la hora con la app abierta suena lo que toca en ese momento, se queda en la bandeja y en descanso calla",async app=>{
      await en(app,14,async()=>{const A=avisos(app,true),P=[GE,null,GT,null,GP,"rest",null];
        pon(app,D(P,[],rem("plan")));suena(app);
        /* sin showTrigger no se programa nada mas; el aviso que salio no se cierra al reprogramar */
        expect([await A.prog(),await A.bandeja()]).toEqual([[],[toca(app,GT)]]);
        app.w.scheduleRem();expect(await A.bandeja()).toEqual([toca(app,GT)]);
        /* entrena: el de la bandeja ya no vale */
        app.w.jset("rp_history",[ses(GT,14)]);app.w.scheduleRem();expect(await A.bandeja()).toEqual([]);
        suena(app);expect(await A.bandeja()).toEqual([]);
        pon(app,D([GE,null,"rest",null,GP,null,null],[],rem("plan")));suena(app);expect(await A.bandeja()).toEqual([]);
        /* a diario suena tambien en descanso, y ya entrenado */
        pon(app,D([GE,null,"rest",null,GP,null,null],[],rem()));suena(app);expect(await A.bandeja()).toEqual(["Postura — Movilidad · "+app.w.estMinutes(PM)+" min"]);
        app.w.jset("rp_history",[ses(PM,14)]);suena(app);expect(await A.bandeja()).toEqual(["Hoy ya hiciste "+PM]);});
      app.reiniciarMemoria();});
    test("al salir de la app con una rutina a medias, lo programado para hoy dice lo que falta",async app=>{
      const A=avisos(app),E=enMarcha();Object.assign(E,rem("plan",["23:30"]));const s=E.rp_session,ck=E.rp_checks;delete E.rp_session;delete E.rp_checks;
      pon(app,E);app.w.scheduleRem();expect((await A.prog()).map(x=>x[1])).toEqual([toca(app,GE)]);
      app.w.jset("rp_session",s);app.w.jset("rp_checks",ck);
      Object.defineProperty(app.doc,"hidden",{value:true,configurable:true});
      try{app.doc.dispatchEvent(new app.w.Event("visibilitychange"));
        const p=await A.prog();expect(p).toHaveLength(1);expect(p[0][0]).toBe(app.w.today()+" 23:30");expect(p[0][1]).toMatch(/^Te quedan \d+ ejercicios de Empuje$/);
      }finally{delete app.doc.hidden;}
      app.reiniciarMemoria();});
    test("el día del cambio de hora (25 h) la hora sigue siendo la elegida",async app=>{
      await app.enZona(Z,async()=>{const A=avisos(app);pon(app,D(Array(7).fill(GE),[],rem("plan")));app.w.scheduleRem();
        expect(app.ev("remTimers.length")).toBe(1);
        expect((await A.prog()).map(x=>x[0])).toEqual([dia(25)+" 18:00"]);},alas(24,"16:30"));
      app.reiniciarMemoria();});
    test("unas horas dañadas no impiden terminar una sesión",app=>{avisos(app);
      [undefined,null,"08:00",[null,7,{},"x"]].forEach(ts=>{const E=enMarcha();E.rp_rem={enabled:true,mode:"plan",times:ts};pon(app,E);
        const n=app.leer("rp_history").length;expect(!!app.w.finishSession(GE,"sheet").summary).toBe(true);expect(app.leer("rp_history")).toHaveLength(n+1);});
      app.reiniciarMemoria();});
  });

  escenario("Recordatorios · al terminar y en Ajustes (HU-28)",()=>Object.assign(enMarcha(),rem("plan",["08:00","23:30"])),()=>{
    test("tras finishSession se reprograma y se cierran los de hoy por su etiqueta: lo programado y lo que está en la bandeja",async app=>{
      for(const mode of ["plan","diario"]){const A=avisos(app);pon(app,Object.assign(enMarcha(),rem(mode,["08:00","23:30"])));
        const hoy=app.w.today(),man=app.w.dOffset(-1);
        /* en la bandeja, el de las 8 de hoy, el de ayer y uno con la etiqueta de v41: solo se queda el de hoy */
        for(const [t,g] of [["Hoy toca Empuje",hoy+"-08:00"],["Hoy toca Pierna",app.w.dOffset(1)+"-23:30"],["Hora de tu rutina","23:30"]])await A.reg.showNotification(t,{tag:"rp-"+g});
        app.w.scheduleRem();
        expect((await A.prog()).map(x=>x[0])).toEqual([hoy+" 23:30",man+" 08:00"]);
        expect(await A.bandeja()).toEqual(["Hoy toca Empuje"]);
        let n=0;const o=app.w.scheduleRem;app.w.scheduleRem=function(){n++;return o.apply(this,arguments);};
        try{app.w.openRoutine(GE);app.w.openFinish(GE);app.w.confirmFinish();}finally{app.w.scheduleRem=o;}
        expect(n>=1).toBe(true);
        const p=await A.prog();expect([mode,await A.bandeja()]).toEqual([mode,[]]);
        /* en los dias de entreno, hoy ya no suena; a diario, dice que ya esta */
        expect(p.map(x=>x[0])).toEqual(mode==="plan"?[man+" 08:00",man+" 23:30"]:[hoy+" 23:30",man+" 08:00"]);
        p.forEach(x=>{if(x[0].indexOf(hoy)===0)expect(x[1]).toContain("Hoy ya hiciste");else expect(x[1]).toBe(toca(app,GE));});}
      app.w.show("home");app.w.renderHome();});
    test("un rp_rem de v35 sin mode suena todos los días y al apagarlo y encenderlo queda en 'plan'; lo que se elige se respeta",async app=>{
      avisos(app);const nom=b=>txt(b.querySelector(".bvn")),pulsado=()=>app.$$("#remModo button").filter(b=>b.getAttribute("aria-pressed")==="true"&&b.classList.contains("on")).map(nom),
        modo=t=>app.$$("#remModo button").find(b=>nom(b)===t),tog=()=>app.$("#remTog"),pasa=on=>app.hasta(()=>tog().classList.contains("on")===on,3000,"el interruptor");
      const v35=()=>Object.assign(F.conHoy(F.dueno(),{plan:"rest"}),{rp_rem:{enabled:true,times:["18:00"]}});
      pon(app,v35());[0,1,2,3,4,5,6].forEach(i=>expect(typeof app.w.remText(app.w.dOffset(-i))).toBe("string"));
      app.ajuste("recordatorios");expect(app.$$("#remModo button").map(nom)).toEqual(["Todos los días","Solo días de entreno"]);expect(pulsado()).toEqual(["Todos los días"]);
      expect(app.texto("#remTxt")).toContain("Te avisaré a las 18:00");
      /* mirar o cambiar las horas no lo cambia */
      app.$("#newTime").value="07:00";app.w.addTime();app.w.delTime(0);expect(app.leer("rp_rem")).toEqual({enabled:true,times:["18:00"]});
      tog().click();await pasa(false);expect(app.leer("rp_rem")).toEqual({enabled:false,times:["18:00"]});expect(pulsado()).toEqual(["Solo días de entreno"]);
      tog().click();await pasa(true);expect(app.leer("rp_rem")).toEqual({enabled:true,times:["18:00"],mode:"plan"});
      expect(app.w.remText(app.w.today())).toBe(null);expect(app.texto("#remTxt")).toContain("Los días de entreno te avisaré a las 18:00");
      /* elegido a mano, apagar y encender no lo cambia; el foco no se pierde */
      const b=modo("Todos los días");b.focus();b.click();expect(app.doc.activeElement).toBe(b);expect([app.leer("rp_rem").mode,pulsado()]).toEqual(["diario",["Todos los días"]]);
      tog().click();await pasa(false);tog().click();await pasa(true);expect(app.leer("rp_rem").mode).toBe("diario");
      modo("Solo días de entreno").click();expect([app.leer("rp_rem").mode,pulsado()]).toEqual(["plan",["Solo días de entreno"]]);
      /* un valor que no se conoce es como a diario */
      const E=v35();E.rp_rem.mode="otro";pon(app,E);expect(typeof app.w.remText(app.w.today())).toBe("string");});
    test("Ajustes avisa de que con la app cerrada no es seguro, y de que sin días de entreno no sonará",app=>{
      avisos(app);pon(app,Object.assign(F.dueno(),rem("plan")));app.ajuste("recordatorios");
      const t=app.texto("#setBody");expect(t).toContain("solo con la app abierta");
      expect(t).toContain("con ella cerrada pueden no llegar, y funcionan mejor si está instalada y la abriste hace poco");
      [Array(7).fill(null),["rest",null,null,null,null,null,"no_existe"]].forEach(p=>{const E=Object.assign(F.dueno(),rem("plan"));E.rp_plan=p;pon(app,E);app.ajuste("recordatorios");
        expect(app.texto("#remTxt")).toBe("Tu semana no tiene días de entreno y no te avisaré. Ponlos en Inicio, en «Tu semana», o elige «Todos los días».");
        app.$$("#remModo button")[0].click();expect(app.texto("#remTxt")).toContain("Te avisaré a las 18:00");});
      const E=Object.assign(F.dueno(),rem("plan"));E.rp_plan=LMV(NC);pon(app,E);app.ajuste("recordatorios");expect(app.texto("#remTxt")).toContain("Los días de entreno te avisaré");});
    test("a 320 px y con la letra al 200 %, los dos botones caben y cada uno se toca en sus 44 px",async app=>{
      avisos(app);const h=app.doc.documentElement,mal=[],st=app.doc.createElement("style");st.textContent="*{scrollbar-width:none}";app.doc.head.appendChild(st);
      try{for(const [an,pct] of [[320,100],[375,100],[430,100],[320,130],[320,200]]){
        app.frame.style.width=an+"px";h.style.fontSize=pct===100?"":pct+"%";pon(app,Object.assign(F.dueno(),rem("plan")));app.ajuste("recordatorios");await app.espera(60);
        app.doc.getAnimations().forEach(a=>{if(isFinite(a.effect.getComputedTiming().endTime))a.finish();});
        const q=an+"/"+pct;if(h.scrollWidth>h.clientWidth)mal.push(q+" ancho "+h.scrollWidth);
        app.$$("#remModo button").forEach(b=>{b.scrollIntoView({block:"center"});const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
          if(b.scrollWidth>b.clientWidth+1||r.right>h.clientWidth)mal.push(q+" cortado "+txt(b));
          [[0,-21],[0,21],[-21,0],[21,0]].forEach(([dx,dy])=>{const e=app.doc.elementFromPoint(x+dx,y+dy);if(!e||!b.contains(e))mal.push(q+" toque "+txt(b)+" "+dx+","+dy);});});}}
      finally{app.frame.style.width="400px";h.style.fontSize="";st.remove();}
      expect(mal).toEqual([]);});
    test("exportar → importar conserva rp_rem.mode",async app=>{
      const E=Object.assign(F.dueno(),{rp_rem:{enabled:true,times:["07:00","18:00"],mode:"plan"}});pon(app,E);
      const n=app.w.__descargas.length;app.w.exportData();
      await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
      const t=app.w.__descargas[n].texto;app.sembrar({});const r=app.cargo();
      app.w.importData({files:[new app.w.File([t],"copia.json")],value:"copia.json"});await r;await app.listo();
      expect(app.leer("rp_rem")).toEqual({enabled:true,times:["07:00","18:00"],mode:"plan"});});
  });

  /* rp_semana: un dia distinto, solo en su fecha. Lo mismo a mano y con el entrenador */
  escenario("Pasar un entreno a otro día, solo esta vez (HU-96)",F.vacio,()=>{
    const FIJO=[GE,null,GT,null,GP,null,"rest"],lee=app=>app.leer("rp_semana")||null;
    /* con la fecha de verdad: hoy v, mañana descanso, pasado Pierna, y lo demás libre */
    const desdeHoy=(app,v,o)=>{const d=app.w.todayDow(),P=Array(7).fill(null);P[d]=v;P[(d+1)%7]="rest";P[(d+2)%7]=GP;return D(P,[],o);};
    const f=n=>F.fecha(-n),libre=app=>app.ev("sordoT=-Infinity");
    const pulsa=(app,sel,t)=>{libre(app);const x=app.$$(sel).filter(b=>txt(b).indexOf(t)===0).pop();if(!x)throw new Error("no hay «"+t+"» en "+app.$$(sel).map(txt).join(" | "));x.click();};
    const cal=(app,dia)=>{app.w.show("history");app.w.calPick(dia);return app.texto("#calDay").replace(/\s+/g," ");};
    test("Inicio, el Calendario y el recordatorio dicen lo mismo; el plan, la meta y la constancia no se mueven, y a la semana siguiente ya no está",async app=>{
      await en(app,14,()=>{
        pon(app,D(FIJO,[ses(GE,12)],rem("plan")));const plan=localStorage.getItem("rp_plan"),w=app.w.weekStats(),a=JSON.stringify(app.w.adherence());
        expect(titulo(app)).toBe(app.ev("ROUTINES")[GT].name);
        expect(app.w.ponSemana({[dia(14)]:"rest",[dia(15)]:GT})).toBe(true);app.w.renderHome();
        expect(riel(app)).toEqual(["Empuje","+","Descanso","Tirón","Pierna","+","Descanso"]);expect(titulo(app)).toBe("Día de descanso");
        expect([14,15,16].map(n=>app.w.remText(dia(n)))).toEqual([null,toca(app,GT),toca(app,GP)]);
        const y=app.w.calY,c=cal(app,dia(15));expect(c).toContain("Tirón");expect(c).toContain("solo esta vez");expect(cal(app,dia(14))).toContain("DescansoToca hoy · solo esta vez");
        expect(cal(app,dia(16))).toContain("PiernaToca este díaPasar");expect(cal(app,dia(22))).not.toContain("Tirón");
        expect(localStorage.getItem("rp_plan")).toBe(plan);const z=app.w.weekStats();expect([z.goal,z.hechas,z.racha]).toEqual([w.goal,w.hechas,w.racha]);expect(JSON.stringify(app.w.adherence())).toBe(a);});
      /* siete dias despues, el riel es el de siempre; lo viejo se va al guardar otra, pasadas cuatro semanas */
      await en(app,21,()=>{app.w.show("home");app.w.renderHome();expect(riel(app)).toEqual(["Empuje","+","Tirón","+","Pierna","+","Descanso"]);expect(titulo(app)).toBe(app.ev("ROUTINES")[GT].name);
        const v={[dia(14)]:"rest",[dia(15)]:GT};
        /* HU-115: lo de las cuatro ultimas semanas se queda, que lo mira la constancia */
        expect(app.w.ponSemana({[dia(22)]:GT})).toBe(true);expect(lee(app)).toEqual(Object.assign({[dia(22)]:GT},v));
        /* volver al de siempre no deja rastro */
        expect(app.w.ponSemana({[dia(22)]:null})).toBe(true);expect(lee(app)).toEqual(v);});
      await app.enZona(Z,()=>{expect(app.w.ponSemana({"2026-11-17":null})).toBe(true);expect(localStorage.getItem("rp_semana")).toBe(null);},"2026-11-16T10:00:00Z");
      app.reiniciarMemoria();});
    test("con «Siguiente de…» se pasa la que toca, y las de detrás corren un puesto sin saltarse ninguna",async app=>{
      await en(app,14,()=>{pon(app,D([NG,null,NG,null,NG,null,null],[ses(GE,12)]));expect(riel(app)).toEqual(["Empuje","+","Tirón","+","Pierna","+","+"]);
        app.w.ponSemana({[dia(14)]:"rest",[dia(15)]:NG});app.w.renderHome();expect(riel(app)).toEqual(["Empuje","+","Descanso","Tirón","Pierna","+","+"]);
        /* y un «Siguiente» solo en esa fecha, sin ninguno en el plan, tambien se resuelve */
        pon(app,D([GE,null,null,null,null,null,null],[ses(GE,12)],{rp_semana:{[dia(16)]:NG}}));expect(riel(app)[4]).toBe("Tirón");expect(app.w.remText(dia(16))).toBe(toca(app,GT));});
      app.reiniciarMemoria();});
    test("a mano desde «Otra rutina hoy»: «Hoy no puedo», mañana, y Deshacer lo deja byte a byte como estaba",async app=>{
      pon(app,desdeHoy(app,GT));const antes=app.foto(),d=app.w.todayDow();
      pulsa(app,"#todayCard .tlink","Otra rutina hoy");pulsa(app,"#planBody button","Hoy no puedo");
      expect(app.texto("#planTitle")).toBe("Pasar Tirón");const filas=app.$$("#planBody .planopt").map(txt);
      expect(filas.length).toBe(8);expect(filas[0]).toMatch(/^Mañana, .*Descanso/);expect(filas[1]).toContain("Toca Pierna: se cambian");expect(filas[2]).toContain("Libre");expect(filas[6]).toMatch(/^No pasarlo/);expect(filas[7]).toMatch(/^Descansar (toda|el resto de) la semana/);
      pulsa(app,"#planBody .planopt","Mañana");await cierra(app);
      expect(lee(app)).toEqual({[f(0)]:"rest",[f(1)]:GT});expect(titulo(app)).toBe("Día de descanso");expect(riel(app)[d]).toBe("Descanso");
      if(d<6)expect(riel(app)[d+1]).toBe("Tirón");
      expect(app.texto("#toast")).toContain("Tirón queda para mañana");
      pulsa(app,"#toast .tact","Deshacer");expect(app.foto()).toEqual(antes);expect(titulo(app)).toBe(app.ev("ROUTINES")[GT].name);
      app.reiniciarMemoria();});
    test("a un día que ya tiene entreno, se cambian; se mueve lo elegido solo para hoy, y «No pasarlo» deja descanso",async app=>{
      pon(app,desdeHoy(app,GT,{rp_hoy:{date:f(0),key:GE}}));app.w.pideDia(f(0));expect(app.texto("#planTitle")).toBe("Pasar Empuje");
      app.w.pasaA(f(2));await cierra(app);expect(lee(app)).toEqual({[f(0)]:GP,[f(2)]:GE});expect(localStorage.getItem("rp_hoy")).toBe(null);
      expect(titulo(app)).toBe(app.ev("ROUTINES")[GP].name);expect(app.texto("#toast")).toContain("Empuje queda para el "+app.w.diaLargo(f(2)).split(" de ")[0]+" y Pierna para hoy");
      app.w.semanaSiempre();expect(lee(app)).toBe(null);
      app.w.pideDia(f(2));app.w.pasaA(null);await cierra(app);expect(lee(app)).toEqual({[f(2)]:"rest"});
      app.reiniciarMemoria();});
    test("desde el Calendario y desde el riel, y «Volver a mi semana de siempre» lo quita",async app=>{
      pon(app,desdeHoy(app,GT));const plan=localStorage.getItem("rp_plan");
      expect(cal(app,f(2))).toContain("PiernaToca este día");pulsa(app,"#calDay button","Pasar a otro día");expect(hoja(app)).toBe(true);
      const l=app.$$("#planBody .planopt");libre(app);l.find(x=>/Descanso|Libre/.test(txt(x))).click();await cierra(app);
      expect(app.activa()).toBe("history");expect(lee(app)[f(2)]).toBe("rest");expect(app.texto("#calDay")).toContain("Descanso");
      pulsa(app,"#calDay button","Volver a mi semana");expect(lee(app)).toBe(null);expect(app.texto("#calDay")).toContain("Pierna");
      app.w.show("home");app.w.renderHome();const d=app.w.todayDow();libre(app);app.$$("#weekCard .day")[d].click();
      pulsa(app,"#planBody button","Hoy no puedo");pulsa(app,"#planBody .planopt","Mañana");await cierra(app);expect(lee(app)[f(1)]).toBe(GT);
      libre(app);app.$$("#weekCard .day")[d].click();pulsa(app,"#planBody button","Volver a mi semana");await cierra(app);
      expect(lee(app)).toBe(null);expect(localStorage.getItem("rp_plan")).toBe(plan);app.reiniciarMemoria();});
    test("no se ofrece en descanso, en un día que ya pasó ni si hoy ya se entrenó o está a medias; y hoy hecho no recibe otro",async app=>{
      const hoyNo=()=>app.w.filasPasar(f(0)).indexOf("no puedo")<0;
      pon(app,desdeHoy(app,"rest"));expect(hoyNo()).toBe(true);pon(app,desdeHoy(app,null));expect(hoyNo()).toBe(true);
      pon(app,desdeHoy(app,GT));expect(hoyNo()).toBe(false);expect(app.ev("sePasa")(F.fecha(1))).toBe(false);expect(app.w.diasPara(f(2)).indexOf(f(0))).toBe(0);
      const h=F.conHoy(F.dueno(),{plan:GT,hecha:[GT,"Tirón"]});h.rp_plan[(app.w.todayDow()+2)%7]=GP;pon(app,h);expect(hoyNo()).toBe(true);expect(app.ev("sePasa")(f(2))).toBe(true);expect(app.w.diasPara(f(2)).indexOf(f(0))).toBe(-1);
      pon(app,enMarcha());expect(hoyNo()).toBe(true);app.reiniciarMemoria();});
    test("con «Siguiente de…», el aviso dice qué sale de verdad y cuándo",async app=>{
      await en(app,12,async()=>{pon(app,D([NG,null,NG,null,NG,null,null],[ses(GP,11)]));app.w.pideDia(dia(12));app.w.pasaA(dia(15));await cierra(app);
        expect([12,14,15,16].map(n=>app.w.planShort(app.w.planDe(dia(n))))).toEqual(["Descanso","Empuje","Tirón","Pierna"]);
        expect(app.texto("#toast")).toContain("Empuje queda para el miércoles 14; el jueves 15, Tirón");
        /* si se cambia con otra, tambien dice la que llega a hoy */
        pon(app,D([NG,null,NG,null,GP,null,null],[ses(GP,11)]));app.w.pideDia(dia(12));app.w.pasaA(dia(16));await cierra(app);expect(app.texto("#toast")).toContain("; hoy, Pierna");
        /* si nada la adelanta, lo de siempre */
        pon(app,D([NG,null,NG,null,NG,null,null],[ses(GP,11)]));app.w.pideDia(dia(12));app.w.pasaA(dia(13));await cierra(app);expect(app.texto("#toast")).toContain("Empuje queda para mañana");expect(app.texto("#toast")).not.toContain(";");});
      app.reiniciarMemoria();});
    test("con la postura de la mañana hecha, hoy aún recibe un entreno de fuerza; otra postura, no",async app=>{
      const PO="postura_completa",da=(hoy,otro,h)=>{pon(app,D([null,null,hoy,otro,null,null,null],[ses(h,14,10,"06:00")]));return app.w.diasPara(dia(15)).indexOf(dia(14))>=0;};
      await en(app,14,async()=>{expect([da("rest",GE,PO),da(PO,GE,PO),da("rest",PO,PO),da("rest",GE,GT),da(GT,GE,PO)]).toEqual([true,true,false,false,true]);
        da("rest",GE,PO);app.w.pideDia(dia(15));app.w.pasaA(dia(14));await cierra(app);expect(titulo(app)).toBe(app.ev("ROUTINES")[GE].name);expect(lee(app)).toEqual({[dia(14)]:GE,[dia(15)]:"rest"});});
      app.reiniciarMemoria();});
    test("si pasa la medianoche con la hoja abierta, no manda el entreno a un día que ya pasó",async app=>{
      for(const [de,a] of [[16,14],[14,17]]){let antes;
        await en(app,14,()=>{pon(app,D([GE,null,GT,null,GP,null,null],[]));antes=app.foto();app.w.pideDia(dia(de));expect(hoja(app)).toBe(true);});
        await en(app,15,async()=>{app.w.pasaA(dia(a));await cierra(app);expect(app.foto()).toEqual(antes);expect(app.texto("#toast")).toContain("ya no se puede");});}
      app.reiniciarMemoria();});
    test("desde el Calendario el foco se queda en ese día; deshacer devuelve también lo elegido solo para hoy",async app=>{
      pon(app,desdeHoy(app,GT,{rp_hoy:{date:f(0),key:GE}}));const antes=app.foto();cal(app,f(0));
      /* cada toque en su turno, como con el dedo: el foco se coloca al acabar el de antes */
      await app.espera(30);pulsa(app,"#calDay button","Pasar a otro día");await app.espera(30);pulsa(app,"#planBody .planopt","Mañana");await cierra(app);
      await app.hasta(()=>app.$("#calDay").contains(app.doc.activeElement),2000,"el foco en el día");expect(localStorage.getItem("rp_hoy")).toBe(null);
      pulsa(app,"#toast .tact","Deshacer");expect(app.foto()).toEqual(antes);expect(app.leer("rp_hoy").key).toBe(GE);app.reiniciarMemoria();});
    test("borrar una rutina que esa semana se había cambiado con otra no deja la otra dos veces",async app=>{
      pon(app,desdeHoy(app,GT));const k=app.w.guardaRutina({name:"La mia",group:"Gimnasio",list:["press_banca_db"]}),p=app.leer("rp_plan");p[app.w.todayDow()]=k;app.w.jset("rp_plan",p);
      app.w.ponSemana({[f(0)]:GP,[f(2)]:k});expect(app.w.borraRutina(k).ok).toBe(true);expect([0,1,2].map(i=>app.w.planCrudo(f(i)))).toEqual([GP,"rest","rest"]);app.reiniciarMemoria();});
    test("cambiar el plan de ese día de la semana suelta lo de esa fecha y respeta lo demás; borrar la rutina, también",async app=>{
      pon(app,desdeHoy(app,GT));const d=app.w.todayDow();app.w.ponSemana({[f(0)]:"rest",[f(1)]:GT});app.w.renderHome();
      app.w.openPlan(d);libre(app);app.$$("#planBody .planopt").find(o=>txt(o)==="Empuje").click();await cierra(app);
      expect(titulo(app)).toBe(app.ev("ROUTINES")[GE].name);expect(lee(app)).toEqual({[f(1)]:GT});
      /* y tocar lo que ya tenia puesto tambien */
      app.w.ponSemana({[f(0)]:"rest"});app.w.openPlan(d);libre(app);app.$$("#planBody .planopt").find(o=>txt(o)==="Empuje").click();await cierra(app);expect(titulo(app)).toBe(app.ev("ROUTINES")[GE].name);
      const k=app.w.guardaRutina({name:"La mia",group:"Gimnasio",list:["press_banca_db"]});expect(typeof k).toBe("string");app.w.ponSemana({[f(1)]:k,[f(2)]:"rest"});
      expect(app.w.borraRutina(k).ok).toBe(true);expect(lee(app)).toEqual({[f(2)]:"rest"});app.reiniciarMemoria();});
    test("va en la copia y vuelve; al entrar se quita lo que no es una fecha o un texto, y una copia de antes no la inventa",async app=>{
      const E=Object.assign(F.dueno(),{rp_semana:{[f(0)]:"rest",[f(1)]:GT,[f(2)]:null}});pon(app,E);
      const importa=async t=>{app.sembrar({});const r=app.cargo();app.w.importData({files:[new app.w.File([t],"copia.json")],value:"copia.json"});await r;await app.listo();};
      const n=app.w.__descargas.length;app.w.exportData();await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
      const t=app.w.__descargas[n].texto;await importa(t);expect(app.leer("rp_semana")).toEqual(E.rp_semana);
      const mala=JSON.parse(t),vieja=JSON.parse(t);mala.store.rp_semana=JSON.stringify({ayer:GT,"2026-13-40":GT,[f(1)]:5,[f(2)]:GP});await importa(JSON.stringify(mala));
      expect(app.w.loadSemana()).toEqual({[f(2)]:GP});
      delete vieja.store.rp_semana;await importa(JSON.stringify(vieja));expect(localStorage.getItem("rp_semana")).toBe(null);});
    test("con el teléfono lleno avisa y no cambia nada",async app=>{
      pon(app,desdeHoy(app,GT));const antes=app.foto(),S=app.w.Storage.prototype,orig=S.setItem;
      S.setItem=function(k,v){if(k==="rp_semana")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{app.w.pideDia(f(0));app.w.pasaA(f(1));await cierra(app);}finally{S.setItem=orig;}
      expect(app.foto()).toEqual(antes);expect(app.texto("#toast")).toContain("No cupo en el teléfono");app.reiniciarMemoria();});
    test("la postura de la mañana no impide pasar la fuerza de hoy; la de fuerza ya hecha, sí",async app=>{
      const PO="postura_completa",hoy=(v,k)=>{pon(app,D([GE,null,v,null,GP,null,"rest"],[ses(k,14,10,"06:00")]));return [app.ev("sePasa")(dia(14)),cal(app,dia(14)).indexOf("Pasar a otro día")>=0];};
      await en(app,14,()=>{expect(hoy(GT,PO)).toEqual([true,true]);expect(hoy(GT,GT)).toEqual([false,false]);
        /* e Inicio la sigue ofreciendo */
        hoy(GT,PO);app.w.show("home");app.w.renderHome();expect(titulo(app)).toBe(app.ev("ROUTINES")[GT].name);hoy(GT,GT);app.w.show("home");app.w.renderHome();expect(titulo(app)).toBe("Listo por hoy");
        /* ni calla el recordatorio de la tarde */
        const rec=(v,k,m)=>{pon(app,D([GE,null,v,null,GP,null,"rest"],[ses(k,14,10,"06:00")],rem(m)));return app.w.remText(dia(14));};
        expect([rec(GT,PO,"plan"),rec(GT,GT,"plan"),rec(PO,PO,"plan"),rec(GT,PO,"diario")]).toEqual([toca(app,GT),null,null,toca(app,GT)]);expect(rec(GT,GT,"diario")).toContain("Hoy ya hiciste");
        /* si lo que toca es postura, haberla hecho sí cuenta */
        expect(hoy(PO,PO)).toEqual([false,false]);});
      app.reiniciarMemoria();});
    test("las hojas y el Calendario, de 320 px con la letra al 200 % a apaisado: nada se sale y los botones se tocan en 44 px",async app=>{
      const h=app.doc.documentElement,mal=[];
      try{for(const [an,pct] of [[320,100],[320,130],[320,200],[390,100],[844,100]]){app.frame.style.width=an+"px";h.style.fontSize=pct===100?"":pct+"%";pon(app,desdeHoy(app,GT));app.w.ponSemana({[f(2)]:GE});
        const mira=(q,l)=>l.forEach(b=>{const r=b.getBoundingClientRect();if(r.width<43.5||r.height<43.5||r.left<-.5||r.right>an+.5||b.scrollWidth>b.clientWidth+1)mal.push([an,pct,q,txt(b).slice(0,20),Math.round(r.width),Math.round(r.height)]);});
        app.w.openHoy();app.quieto();mira("hoy",app.$$("#planBody button"));app.w.pideDia(f(0));mira("dias",app.$$("#planBody .planopt"));app.w.closePlan();await cierra(app);
        cal(app,f(2));const bs=app.$$("#calDay .mrow.dos button");expect(bs.length).toBe(2);mira("cal",bs);const [x,y]=bs.map(b=>b.getBoundingClientRect());
        if(x.right>y.left+.5&&x.bottom>y.top+.5)mal.push([an,pct,"se pisan",x.bottom-y.top]);if(h.scrollWidth>h.clientWidth)mal.push([an,pct,"ancho"]);}}
      finally{app.frame.style.width="400px";h.style.fontSize="";}
      expect(mal).toEqual([]);app.reiniciarMemoria();});
  });

  /* ---- HU-108: la semana entera de una vez ---- */
  const LIBRE=[null,null,null,null,null,null,null],GIM={goal:"masa",material:"gimnasio"},CAS={goal:"salud",material:"casa"};
  const letras=app=>app.$$("#planBody .semdias button"),marcados=app=>letras(app).map((b,i)=>b.getAttribute("aria-pressed")==="true"?i:-1).filter(i=>i>=0);
  const lineas=app=>app.$$("#semQue p").map(txt),listo=app=>app.$("#semOk"),nombra=(app,...ks)=>ks.map(k=>app.ev("ROUTINES")[k].name);
  const marca=(app,...ds)=>{app.ev("sordoT=-Infinity");ds.forEach(d=>letras(app)[d].click());};
  const soloEstos=(app,...ds)=>marca(app,...[0,1,2,3,4,5,6].filter(i=>marcados(app).includes(i)!==ds.includes(i)));
  const acepta=async app=>{app.ev("sordoT=-Infinity");listo(app).click();await cierra(app);};
  escenario("Tu semana de una vez (HU-108)",F.vacio,()=>{
    test("el primer día de cada quien: de las dos preguntas a la semana puesta, con tres días sueltos ya marcados y dicho en palabras",async app=>{
      for(const [meta,sitio,v,grupo,ks] of [["masa","gimnasio",NG,"Gimnasio",GYM],["salud","casa",NC,"Casa",CASA]])for(const [hoy,dias,dice,debe] of [[14,[0,2,4],"Lunes, miércoles y viernes",2],[15,[1,3,5],"Martes, jueves y sábado",2],[18,[1,3,6],"Martes, jueves y domingo",1]])await en(app,hoy,async()=>{
        app.reiniciarMemoria();app.sembrar({});app.w.show("home");app.w.renderHome();
        app.w.bvElige("goal",meta);app.w.bvElige("material",sitio);app.$("#bvGo").click();const antes=app.foto();
        app.$("#todayCard .falta").click();
        expect([hoja(app),app.texto("#planTitle"),app.doc.activeElement===app.$("#planTitle")]).toEqual([true,"¿Qué días entrenas?",true]);
        expect(letras(app).map(b=>[txt(b),b.getAttribute("aria-label")].join())).toEqual("L,Lunes M,Martes X,Miércoles J,Jueves V,Viernes S,Sábado D,Domingo".split(" "));
        /* hoy es uno de los tres: el primer dia no acaba en «Día de descanso» */
        expect(marcados(app)).toEqual(dias);expect(lineas(app)).toEqual([dice+": la siguiente de "+grupo+".","Los demás días: descanso.",
          "Se turnan "+ks.slice(0,2).map(k=>corto(app,k)).join(", ")+" y "+corto(app,ks[2])+". Si un día no vas, esa queda para el siguiente."]);
        expect(app.foto()).toEqual(antes);await acepta(app);
        expect(app.leer("rp_plan")).toEqual(LIBRE.map((x,i)=>dias.includes(i)?v:"rest"));expect([localStorage.getItem("rp_semana"),localStorage.getItem("rp_hoy")]).toEqual([null,null]);
        expect(riel(app).filter(t=>t==="Descanso")).toHaveLength(4);expect(titulo(app)).toBe(app.ev("ROUTINES")[ks[0]].name);expect(app.$$("#todayCard .falta")).toEqual([]);
        expect(app.texto("#toast")).toContain("Semana puesta");expect(app.texto("#stWeek")).toBe("0 de "+debe+" esta semana");   /* HU-110: lo de antes de hoy no se debe */
        await app.hasta(()=>app.doc.activeElement===app.$("#weekCard .day.on"),1000,"el foco en hoy");
        app.ev("sordoT=-Infinity");app.$("#toast .tact").click();expect(app.leer("rp_plan")).toBe(null);expect(riel(app)).toEqual(Array(7).fill("+"));});
      app.reiniciarMemoria();});
    test("uno, dos, cinco o siete días: el texto, la meta y lo guardado dicen lo mismo; con ninguno no se puede aceptar",async app=>{
      await en(app,14,async()=>{
        for(const [ds,dice,otra] of [[[5],"Sábado","Con uno ya empiezas. Cuando puedas, suma otro."],[[0,3],"Lunes y jueves",null],[[0,1,2,3,4],"Lunes, martes, miércoles, jueves y viernes",null],
          [[0,1,2,3,4,5,6],"Todos los días","Con siete no descansas nunca. Deja uno libre: ahí es cuando el cuerpo mejora."]]){
          pon(app,{rp_prefs:CAS});app.w.ponerSemana();soloEstos(app,...ds);const l=lineas(app),n=ds.length;
          expect(l[0]).toBe(dice+": la siguiente de Casa.");expect(l.includes("Los demás días: descanso.")).toBe(n<7);
          expect(l.filter(t=>/meta/.test(t))).toEqual(["La meta pasa a "+n+(n===1?" día":" días")+" de fuerza por semana."]);
          expect(l.filter(t=>/^Con /.test(t))).toEqual(otra?[otra]:[]);
          await acepta(app);expect(app.leer("rp_plan")).toEqual(LIBRE.map((x,i)=>ds.includes(i)?NC:"rest"));
          expect(app.w.weekGoal()).toBe(n);expect(app.texto("#stWeek")).toBe("0 de "+ds.filter(i=>i>=2).length+" esta semana");}   /* es miercoles (HU-110) */
        pon(app,{rp_prefs:CAS});app.w.ponerSemana();const f=app.foto();soloEstos(app);expect([lineas(app),listo(app).disabled]).toEqual([["Marca al menos un día."],true]);
        app.w.guardaSem();expect([hoja(app),app.foto()]).toEqual([true,f]);marca(app,1);expect(listo(app).disabled).toBe(false);app.w.closePlan();await cierra(app);expect(app.foto()).toEqual(f);});
      app.reiniciarMemoria();});
    test("con un plan puesto parte de él: los días fijos y los de postura siguen, y lo que sale se dice antes",async app=>{
      const P=[GE,PM,null,"rest",NG,PM,null],[nE,nP]=nombra(app,GE,PM);
      await en(app,14,async()=>{pon(app,D(P));app.w.openPlan(2);const b=app.$$("#planBody button").find(x=>txt(x)==="Cambiar mis días de entreno");app.ev("sordoT=-Infinity");b.click();
        expect([app.texto("#planTitle"),marcados(app)]).toEqual(["¿Qué días entrenas?",[0,4]]);
        expect(lineas(app).slice(0,4)).toEqual(["Lunes: "+nE+", como está.","Martes y sábado: "+nP+", como está.","Viernes: la siguiente de Gimnasio.","Los demás días: descanso."]);
        /* se suma el miercoles; la postura que se marca y el fijo que se quita, dichos */
        marca(app,2);expect(lineas(app)).toContain("Miércoles y viernes: la siguiente de Gimnasio.");expect(lineas(app)).toContain("La meta pasa a 3 días de fuerza por semana.");expect(lineas(app).some(t=>/^Se quita/.test(t))).toBe(false);
        marca(app,0,5);expect(lineas(app)).toContain("Se quita: "+nE+" (lunes) y "+nP+" (sábado).");expect(lineas(app)).toContain("La meta pasa a 3 días de fuerza por semana.");
        const antes=app.foto();expect(app.leer("rp_plan")).toEqual(P);await acepta(app);expect(app.leer("rp_plan")).toEqual(["rest",PM,NG,"rest",NG,NG,"rest"]);
        app.ev("sordoT=-Infinity");app.$("#toast .tact").click();expect(app.leer("rp_plan")).toEqual(P);
        /* volver a marcar lo que se desmarco lo deja como estaba, y sin cambios no se escribe ni se avisa */
        app.$("#toast").classList.remove("show");app.w.ponerSemana();marca(app,0);marca(app,0);const f=app.foto();
        soloEstos(app,0,4);expect(app.ev("semPlan()")).toEqual([GE,PM,"rest","rest",NG,PM,"rest"]);app.w.closePlan();await cierra(app);expect(app.foto()).toEqual(f);
        pon(app,D([GE,PM,"rest","rest",NG,PM,"rest"]));app.$("#toast").classList.remove("show");app.w.ponerSemana();const g=app.foto();await acepta(app);expect(app.foto()).toEqual(g);expect(app.$("#toast").classList.contains("show")).toBe(false);});
      app.reiniciarMemoria();});
    test("la postura de cada día no se toca al abrir: lo que se marca es lo libre",async app=>{
      await en(app,14,async()=>{
        for(const [P,m] of [[Array(7).fill(PM),[]],[[PM,null,PM,null,PM,null,PM],[1,3,5]],[[null,null,PM,null,null,null,null],[1,3,5]],[[null,PM,null,PM,null,PM,PM],[0,2,4]]]){
          pon(app,D(P));app.w.ponerSemana();expect(marcados(app)).toEqual(m);expect(listo(app).disabled).toBe(!m.length);app.w.closePlan();await cierra(app);}});
      app.reiniciarMemoria();});
    test("con «Siguiente de…» del otro sitio en el plan, se conserva y un toque los pasa todos al suyo",async app=>{
      await en(app,14,async()=>{pon(app,{rp_prefs:CAS,rp_plan:[NG,"rest",NG,"rest",GE,"rest","rest"]});app.w.ponerSemana();marca(app,5);
        expect(lineas(app).slice(0,3)).toEqual(["Lunes y miércoles: la siguiente de Gimnasio.","Viernes: "+nombra(app,GE)[0]+", como está.","Sábado: la siguiente de Casa."]);
        const b=app.$("#semRueda");expect([txt(b),b.getAttribute("aria-pressed")]).toEqual(["Pasar las de Gimnasio a Casa","false"]);b.click();
        expect([b.getAttribute("aria-pressed"),lineas(app)[0]]).toEqual(["true","Lunes, miércoles y sábado: la siguiente de Casa."]);
        expect(lineas(app).some(t=>/^Se quita/.test(t))).toBe(false);marca(app,2);expect(lineas(app)).toContain("Se quita: la siguiente de Gimnasio (miércoles).");marca(app,2);await acepta(app);
        expect(app.leer("rp_plan")).toEqual([NC,"rest",NC,"rest",GE,NC,"rest"]);
        /* si todo es de lo suyo, no hay nada que pasar */
        app.w.ponerSemana();expect(app.$("#semRueda")).toBe(null);app.w.closePlan();await cierra(app);});
      app.reiniciarMemoria();});
    test("lo pasado a otro día esta semana sigue si su día no cambia, y si cambia se suelta",async app=>{
      await en(app,14,async()=>{pon(app,D([NG,"rest",NG,"rest",NG,"rest","rest"],[],{rp_semana:{[dia(15)]:NG,[dia(16)]:"rest"}}));
        app.w.ponerSemana();marca(app,3);await acepta(app);expect(app.leer("rp_semana")).toEqual({[dia(16)]:"rest"});});
      app.reiniciarMemoria();});
    test("en la hoja de cada día, primero lo de su sitio y al final lo del otro; siguen las trece",async app=>{
      for(const [prefs,mias,otras,suya,otra] of [[CAS,CASA,GYM,"Casa","Gimnasio"],[GIM,GYM,CASA,"Gimnasio","Casa"],[{goal:"salud"},CASA,GYM,"Casa","Gimnasio"],[{goal:"masa"},GYM,CASA,"Gimnasio","Casa"]]){
        pon(app,{rp_prefs:prefs});app.w.openPlan(0);
        expect(app.$$("#planBody .planopt").map(txt)).toEqual(["Siguiente de "+suya,"Descanso"].concat(nombra(app,...mias,"postura_completa",PM,"cuello_rostro"),"Siguiente de "+otra,nombra(app,...otras),"Sin asignar"));
        expect(app.$$("#planBody button").map(txt)).toEqual(["Poner todos mis días de una vez"]);app.w.closePlan();await cierra(app);}
      app.reiniciarMemoria();});
    test("cambiar un día suelto también pone al día el «N de M» de la semana",async app=>{
      await en(app,14,async()=>{pon(app,D([NG,"rest",NG,"rest",NG,"rest","rest"]));expect(app.texto("#stWeek")).toContain("0 de 3");
        for(const [v,n] of [[NG,4],["rest",3]]){app.w.openPlan(5);app.w.setPlan(v);await cierra(app);expect(app.texto("#stWeek")).toContain("0 de "+n);}});
      app.reiniciarMemoria();});
    test("con el teléfono lleno avisa y no cambia nada",async app=>{
      pon(app,{rp_prefs:CAS});const antes=app.foto(),S=app.w.Storage.prototype,orig=S.setItem;app.w.ponerSemana();
      S.setItem=function(k,v){if(k==="rp_plan")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{await acepta(app);}finally{S.setItem=orig;}
      expect(app.foto()).toEqual(antes);expect(app.texto("#toast")).toContain("No cupo en el teléfono");app.reiniciarMemoria();});
    test("de 320 px con la letra al 200 % a apaisado: los siete días y «Listo» se tocan en 44 px, nada se sale y los siete se ven iguales",async app=>{
      const h=app.doc.documentElement,mal=[];
      try{for(const [an,pct] of [[320,100],[320,130],[320,200],[360,130],[390,100],[844,100]]){app.frame.style.width=an+"px";h.style.fontSize=pct===100?"":pct+"%";pon(app,{rp_prefs:CAS,rp_plan:[NG,null,null,null,null,null,null]});app.w.ponerSemana();app.quieto();
        const l=letras(app);l.concat(listo(app),app.$("#semRueda")).forEach(b=>{const r=b.getBoundingClientRect();if(r.width<43.5||r.height<43.5||r.left<-.5||r.right>an+.5||b.scrollWidth>b.clientWidth+1)mal.push([an,pct,txt(b),Math.round(r.width),Math.round(r.height)]);});
        if(new Set(l.map(b=>Math.round(b.getBoundingClientRect().width))).size>1)mal.push([an,pct,"anchos distintos"]);
        const c=app.$("#planov .ovcard");if(c.scrollWidth>c.clientWidth+1)mal.push([an,pct,"ancho"]);app.w.closePlan();await cierra(app);}}
      finally{app.frame.style.width="400px";h.style.fontSize="";}
      expect(mal).toEqual([]);app.reiniciarMemoria();});
  });

  /* ---- HU-110: quien pone su semana un miercoles no debe el lunes ---- */
  escenario("La semana empezada a mitad (HU-110)",F.vacio,()=>{
    const GOAL=(app,n)=>expect(app.texto("#stWeek")).toBe(n+" esta semana"),pinta=app=>app.w.renderHome();
    test("de la semana en que se pone el plan solo se deben los días que quedan; con ellos hechos está cumplida, y desde el lunes, la de siempre",async app=>{
      for(const [prefs,ks] of [[GIM,GYM],[CAS,CASA]]){let H,P;
        const dia_=(n,h,fn)=>en(app,n,()=>{pon(app,{rp_prefs:P,rp_plan:[0,1,2,3,4,5,6].map(i=>i<5&&i%2===0?prefs===GIM?NG:NC:"rest"),rp_history:h,rp_weekgoal:H});fn();H=app.leer("rp_weekgoal");});
        await en(app,14,async()=>{pon(app,{rp_prefs:prefs});app.w.ponerSemana();soloEstos(app,0,2,4);
          /* la meta de siempre es tres: no se habla de otra */
          expect(lineas(app).some(t=>/meta/.test(t))).toBe(false);await acepta(app);GOAL(app,"0 de 2");
          /* el riel sigue enseñando los tres dias: es el plan */
          expect(riel(app).filter(t=>t!=="Descanso")).toHaveLength(3);expect(app.w.weekGoal()).toBe(3);P=app.leer("rp_prefs");H=app.leer("rp_weekgoal");});
        await dia_(14,[ses(ks[0],14)],()=>{GOAL(app,"1 de 2");expect(app.w.weekStats().racha).toBe(0);expect(app.w.adherence()).toEqual({planned:1,done:1,pct:100});});
        const dos=[ses(ks[1],16),ses(ks[0],14)];
        await dia_(16,dos,()=>{GOAL(app,"2 de 2");expect([app.w.weekStats().semanaOK,app.w.weekStats().racha]).toEqual([true,1]);});
        await dia_(19,dos,()=>{GOAL(app,"0 de 3");expect(app.w.weekStats().racha).toBe(1);expect(app.texto("#recapCard summary")).toBe("Semana pasada: 2 de 2 entrenos");
          expect(app.w.adherence()).toEqual({planned:3,done:2,pct:67});});}
      app.reiniciarMemoria();});
    test("Constancia y el entrenador tampoco piden lo de antes de ponerlo, y con el plan puesto no se pide otra vez",async app=>{
      const h=[ses(GT,8),ses(GE,6)];
      await en(app,14,async()=>{pon(app,{rp_prefs:GIM,rp_history:h});app.w.ponerSemana();soloEstos(app,3,4);await acepta(app);
        /* hoy no toca: aun no hay ninguno previsto, y lo hecho por su cuenta esta en los dos lados */
        expect(app.w.adherence()).toEqual({planned:2,done:2,pct:100});app.w.show("progress");app.w.renderProgress();expect(txt(app.bloqueProg("pgConstancia"))).toContain("28 días: 100 % de tu plan");
        const p=app.leer("rp_prefs");pon(app,{rp_prefs:p,rp_plan:["rest","rest","rest",NG,NG,"rest","rest"]});expect(app.w.adherence()).toEqual({planned:1,done:0,pct:0});
        app.w.show("progress");app.w.renderProgress();const c=txt(app.bloqueProg("pgConstancia"));expect(c).toContain("0 de 2 entrenos");expect(c).not.toContain("Pon tus días");
        await app.w.entCarga();const l=app.ev("entVerSemana()").split("\n");
        expect(l[1]).toBe("lunes "+dia(12)+": descanso; aún sin plan");expect(l[4]).toBe("jueves "+dia(15)+": siguiente_gimnasio (gym_empuje); por venir");expect(l[8]).toContain("Días de fuerza: 0 de 2.");});
      app.reiniciarMemoria();});
    /* HU-119: puesto el domingo se leia «0 de 1» sin ningun dia por delante, y el lunes la racha estaba cortada */
    test("puesto cuando ya no quedan días de esa semana: «Empiezas el lunes», y ni suma ni corta (HU-119)",async app=>{
      await app.w.entCarga();const v=app=>{const w=app.w.weekStats();return [w.hechas,w.goal,w.racha,w.semanaOK];},cons=app=>{app.w.show("progress");app.w.renderProgress();return txt(app.$("#progress"));};
      for(const [hoy,ds,dice] of [[18,[0,2,4],"Empiezas el lunes"],[17,[0,2,4],"Empiezas el lunes"],[18,[2,4],"Empiezas el miércoles"]])for(const meta of ["masa","salud"]){let P,R;
        const antes=[[5,GE],[6,GT],[7,GP]].map(([n,k])=>ses(k,n)).reverse(),q={goal:meta,material:"gimnasio"};
        await en(app,hoy,async()=>{pon(app,{rp_prefs:q,rp_history:antes});app.w.ponerSemana();soloEstos(app,...ds);await acepta(app);
          expect([hoy,ds,app.texto("#stWeek"),v(app)]).toEqual([hoy,ds,dice,[0,0,1,false]]);const t=cons(app);expect(t).toContain(dice);expect(t).not.toMatch(/0 de \d entreno|Descanso no corta/);
          expect(app.ev("entVerSemana()")).toContain("el plan empieza el "+dice.split(" ").pop()+": esta semana ni suma ni corta la racha");
          app.w.show("history");app.w.renderHistory();app.w.calPick(dia(13));expect(txt(app.$("#calDay"))).not.toContain("Semana de descanso");
          P=app.leer("rp_prefs");R=app.leer("rp_plan");expect(app.leer("rp_weekgoal")[dia(12)]).toBe(0);
          /* si aun asi entrena ese dia, cuenta: es la suya */
          pon(app,{rp_prefs:P,rp_plan:R,rp_history:[ses(GE,hoy)].concat(antes)});expect([v(app),app.texto("#stWeek")]).toEqual([[1,1,2,true],"1 de 1 esta semana"]);});
        await en(app,19,()=>{pon(app,{rp_prefs:P,rp_plan:R,rp_history:antes,rp_weekgoal:{[dia(12)]:0}});expect(v(app)).toEqual([0,ds.length,1,false]);GOAL(app,"0 de "+ds.length);});}
      app.reiniciarMemoria();});
    /* HU-121: puesto el sabado y entrenado el domingo seguia «Empiezas el lunes», y el lunes «Semana pasada: descanso, con 1 entreno» */
    test("puesto el sábado sin días por delante y entrenado el domingo: «1 de 1» y suma; quien no entrena, o lo deja a medias, no debe nada (HU-121)",async app=>{
      const v=app=>{const w=app.w.weekStats();return [w.hechas,w.goal,w.racha,w.semanaOK];},antes=[ses(GP,7),ses(GT,6),ses(GE,5)],L=dia(12),media=Object.assign(ses(GE,18),{exDone:2,exTotal:12,exBase:12,exBaseDone:2,sets:6,ids:[]});
      for(const g of ["masa","salud"]){let P,R;const q={goal:g,material:"gimnasio"},base=(h,m)=>pon(app,Object.assign({rp_prefs:P,rp_plan:R,rp_history:h.concat(antes)},m!=null?{rp_weekgoal:{[L]:m}}:{}));
        await en(app,17,async()=>{pon(app,{rp_prefs:q,rp_history:antes});app.w.ponerSemana();soloEstos(app,0,2,4);await acepta(app);expect([app.texto("#stWeek"),v(app)]).toEqual(["Empiezas el lunes",[0,0,1,false]]);P=app.leer("rp_prefs");R=app.leer("rp_plan");});
        await en(app,18,()=>{base([]);expect([app.texto("#stWeek"),v(app)]).toEqual(["Empiezas el lunes",[0,0,1,false]]);
          base([media]);expect([app.texto("#stWeek"),v(app)]).toEqual(["Empiezas el lunes",[0,0,1,false]]);
          base([ses(GE,18)]);expect([app.texto("#stWeek"),v(app)]).toEqual(["1 de 1 esta semana",[1,1,2,true]]);
          /* si se borra, vuelve a no deberse */
          app.w.jset("rp_history",antes);pinta(app);expect([app.texto("#stWeek"),v(app)]).toEqual(["Empiezas el lunes",[0,0,1,false]]);});
        await app.w.entCarga();await en(app,19,()=>{for(const m of [0,1]){base([ses(GE,18)],m);expect([m,v(app)]).toEqual([m,[0,3,2,false]]);expect(app.texto("#recapCard summary")).toContain("Semana pasada: 1 de 1 entreno");expect(app.texto("#recapCard")).toContain("Meta cumplida");}
          /* apuntado el lunes, o guardado con la v58, la foto de esa semana dice 0: se lee al vuelo y no se reescribe */
          base([ses(GE,18)],0);app.w.weekStats();expect(app.leer("rp_weekgoal")[L]).toBe(0);
          base([],0);expect(v(app)).toEqual([0,3,1,false]);GOAL(app,"0 de 3");
          /* contado al entrenador ese lunes: la tarjeta dice lo mismo que luego se lee */
          const T=app.ev("ENT_TIPOS").registrar_sesion,c={tipo:"registrar_sesion",rutina:GE,dia:dia(18),ejercicios:[],duracion_min:null,completa:true,otra_vez:false},t=T.v(c);expect(t.e).toBe(undefined);
          expect(app.w.entSemana([c],[t]).w).toEqual([[L,0,1,1]]);expect(app.leer("rp_history")).toHaveLength(3);
          /* una semana de descanso no es esto: entrenar en ella ni suma ni corta (HU-115) */
          pon(app,{rp_prefs:q,rp_plan:R,rp_history:[ses(GE,18)].concat(antes),rp_weekgoal:{[L]:0}});expect(v(app)).toEqual([0,3,1,false]);expect(app.texto("#recapCard summary")).toContain("descanso, con 1 entreno");});}
      app.reiniciarMemoria();});
    test("lo hecho antes de poner el plan cuenta, y la meta nunca pasa de la de siempre",async app=>{
      for(const [hoy,ds,h,n] of [[14,[0,2,4],[ses(GE,12)],"1 de 3"],[14,[1,3,5],[ses(GE,12)],"1 de 3"],[16,[0,2,4],[ses(GT,14),ses(GE,13),ses(GP,12)],"3 de 3"],[12,[0,2,4],[],"0 de 3"],[16,[4],[],"0 de 1"]])
        await en(app,hoy,async()=>{pon(app,{rp_prefs:GIM,rp_history:h});app.w.ponerSemana();soloEstos(app,...ds);await acepta(app);expect([hoy,ds,app.texto("#stWeek")]).toEqual([hoy,ds,n+" esta semana"]);});
      app.reiniciarMemoria();});
    test("un día suelto en el riel también es poner el plan; cambiarlo después no mueve la fecha, y deshacer la quita",async app=>{
      await en(app,14,async()=>{pon(app,{rp_prefs:GIM});const antes=app.foto();
        for(const [d,n] of [[2,1],[4,2],[0,2]]){app.w.openPlan(d);app.w.setPlan(GE);await cierra(app);GOAL(app,"0 de "+n);}
        app.w.jset("rp_plan",null);localStorage.removeItem("rp_plan");app.w.jset("rp_prefs",GIM);pinta(app);
        app.w.ponerSemana();await acepta(app);expect(app.leer("rp_prefs")).not.toEqual(GIM);app.ev("sordoT=-Infinity");app.$("#toast .tact").click();expect(app.leer("rp_prefs")).toEqual(antes.rp_prefs?JSON.parse(antes.rp_prefs):GIM);});
      /* al dia siguiente se quita un dia y se pone otro: sigue siendo la que empezo el miercoles */
      await en(app,15,async()=>{pon(app,D(["rest","rest",NG,"rest",NG,"rest","rest"],[],{rp_prefs:Object.assign({planDesde:dia(14)},GIM)}));
        app.w.ponerSemana();soloEstos(app,0,1,2,4);await acepta(app);expect(app.leer("rp_prefs").planDesde).toBe(dia(14));GOAL(app,"0 de 2");});
      app.reiniciarMemoria();});
    test("vaciar el plan y volver a ponerlo la misma semana no rebaja lo que se debe; a la siguiente, sí es ponerlo",async app=>{
      const P=[NG,"rest",NG,"rest",NG,"rest","rest"],vacia=async()=>{for(const d of [0,2,4]){app.w.openPlan(d);app.w.setPlan("rest");await cierra(app);}},
        llena=async()=>{for(const d of [0,2,4]){app.w.openPlan(d);app.w.setPlan(GE);await cierra(app);}};
      for(const prefs of [GIM,Object.assign({planDesde:dia(5)},GIM)]){let G;
        await en(app,18,async()=>{pon(app,D(P,[ses(GE,12)],{rp_prefs:prefs}));GOAL(app,"1 de 3");await vacia();await llena();GOAL(app,"1 de 3");G=app.leer("rp_prefs");expect(G.planDesde).toBe(prefs.planDesde);});
        /* vaciado una semana y puesto en la otra, es un plan nuevo */
        await en(app,18,async()=>{pon(app,D(P,[],{rp_prefs:prefs}));await vacia();G=app.leer("rp_prefs");});
        await en(app,21,async()=>{pon(app,D(["rest","rest","rest","rest","rest","rest","rest"],[],{rp_prefs:G}));await llena();GOAL(app,"0 de 2");});}
      app.reiniciarMemoria();});
    test("lo hecho hoy, en un día que no se pone, también cuenta en la meta de esta semana",async app=>{
      await en(app,14,async()=>{pon(app,{rp_prefs:GIM,rp_history:[ses(GE,14)]});app.w.ponerSemana();soloEstos(app,0,4);await acepta(app);GOAL(app,"1 de 2");
        pon(app,{rp_prefs:GIM,rp_history:[ses(GE,14)]});app.w.ponerSemana();soloEstos(app,0,2,4);await acepta(app);GOAL(app,"1 de 2");});
      app.reiniciarMemoria();});
    test("y en Constancia: cumplirlo todo es el cien por cien, nunca «2 de 1»",async app=>{
      await app.w.entCarga();
      for(const ds of [[0,4],[1,3],[0,2,4]]){let P,R;await en(app,14,async()=>{pon(app,{rp_prefs:GIM,rp_history:[ses(GE,14)]});app.w.ponerSemana();soloEstos(app,...ds);await acepta(app);P=app.leer("rp_prefs");R=app.leer("rp_plan");});
        /* el miercoles que se puso y todos los que tocaban desde entonces, cuatro semanas */
        const van=[14].concat(...[0,1,2,3].map(s=>ds.map(d=>12+7*s+d))).filter((n,i,l)=>n>=14&&l.indexOf(n)===i&&n<=31).sort((a,b)=>a-b);
        for(let i=1;i<=van.length;i++){const hoy=van[i-1];await en(app,hoy,()=>{pon(app,{rp_prefs:P,rp_plan:R,rp_history:van.slice(0,i).map(n=>ses(GE,n)).reverse()});
          expect([ds,hoy,app.w.adherence()]).toEqual([ds,hoy,{planned:i,done:i,pct:100}]);expect(app.ev("entVerSemana()")).not.toContain(i+" de "+(i-1));});}}
      app.reiniciarMemoria();});
    test("un plan de antes, sin esa fecha, se queda como estaba al cambiarlo; y una fecha rara o por venir no cuenta",async app=>{
      const P=[NG,"rest",NG,"rest",NG,"rest","rest"];
      await en(app,14,async()=>{pon(app,D(P));GOAL(app,"0 de 3");expect(app.w.adherence().planned).toBe(12);app.w.ponerSemana();soloEstos(app,0,2,4,5);await acepta(app);
        GOAL(app,"0 de 4");expect(app.leer("rp_prefs")).toEqual(GIM);expect(app.w.adherence().planned).toBe(16);
        for(const x of [dia(15),"ayer",5,null,{},dia(1)]){pon(app,D(P,[],{rp_prefs:Object.assign({planDesde:x},GIM)}));GOAL(app,"0 de 3");expect([x,app.w.adherence().planned]).toEqual([x,x===dia(1)?6:12]);}});
      app.reiniciarMemoria();});
  });
  /* ---- HU-115: las vacaciones no borran la racha. Una semana con todos sus días de fuerza en descanso, marcados
     a tiempo y solo para esas fechas, ni suma ni corta ---- */
  escenario("La semana de descanso (HU-115)",F.vacio,()=>{
    const P=[GE,null,GT,null,GP,null,"rest"],PC=[FA,PM,FB,null,EQ,null,"rest"],libre=app=>app.ev("sordoT=hojaT=-Infinity"),nada=l=>{const o={};l.forEach(f=>{o[f]="rest";});return o;};
    const mas=(f,n)=>{const d=new Date(f+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
    const el=(k,f,h)=>({key:k,name:k,iso:f+"T"+(h||"10:00")+":00.000Z",day:"",date:f.split("-").reverse().join("/"),time:"10:00",sets:10,vol:100,exDone:10,exTotal:10,dur:40,ids:[]});
    const junta=(...l)=>[].concat(...l).sort((a,b)=>a.iso<b.iso?1:-1);
    /* n semanas cumplidas antes del lunes lun */
    const antes=(lun,n,ks)=>junta(...Array.from({length:n},(x,i)=>[0,2,4].map((d,j)=>el((ks||GYM)[j],mas(lun,-7*(i+1)+d)))));
    const el_=(app,f,fn,h)=>app.enZona(Z,fn,f+"T"+(h||"10:00")+":00Z");
    /* la app se abre ese dia con lo que hubiera guardado, tal cual */
    const abre=app=>{app.reiniciarMemoria();app.w.show("home");app.w.renderHome();};
    const w=app=>{const x=app.w.weekStats();return [x.hechas,x.goal,x.racha,x.mejor];};
    const meta=app=>app.texto("#stWeek"),racha=app=>app.texto("#stCount");
    const pulsa=(app,sel,t)=>{libre(app);const x=app.$$(sel).filter(b=>txt(b).indexOf(t)===0).pop();if(!x)throw new Error("no hay «"+t+"» en "+app.$$(sel).map(txt).join(" | "));x.click();};
    const cal=(app,f)=>{app.w.show("history");app.ev("calY="+f.slice(0,4)+";calM="+(+f.slice(5,7)-1));app.w.calPick(f);return txt(app.$("#calDay"));};
    const VAC=["2026-12-21","2026-12-23","2026-12-25","2026-12-28","2026-12-30","2027-01-01"],L0="2026-12-21";

    test("dos semanas de vacaciones con el cambio de año en medio: la racha sigue donde iba, se abra la app esos días o no, y a la vuelta suma",async app=>{
      for(const mira of [[],["2026-12-22"],["2026-12-21","2026-12-24","2026-12-27","2026-12-31","2027-01-03"]]){
        await el_(app,"2026-12-19",()=>{pon(app,D(P,antes(L0,7)));expect(w(app)).toEqual([3,3,7,7]);expect(app.w.ponSemana(nada(VAC))).toBe(true);expect(w(app)).toEqual([3,3,7,7]);});
        for(const f of mira)await el_(app,f,()=>{abre(app);expect([f,w(app),racha(app),meta(app)]).toEqual([f,[0,0,7,7],"7","Semana de descanso"]);expect(app.w.weekStats().semanaOK).toBe(false);});
        await el_(app,"2027-01-04",()=>{abre(app);expect([mira.length,w(app),racha(app),meta(app)]).toEqual([mira.length,[0,3,7,7],"7","0 de 3 esta semana"]);
          expect(app.leer("rp_weekgoal")).toEqual({"2026-12-14":3,"2026-12-21":0,"2026-12-28":0,"2027-01-04":3});});
        await el_(app,"2027-01-08",()=>{app.w.jset("rp_history",junta(app.leer("rp_history"),["2027-01-04","2027-01-06","2027-01-08"].map((f,i)=>el(GYM[i],f,"06:00"))));abre(app);expect(w(app)).toEqual([3,3,8,8]);});}
      app.reiniciarMemoria();});
    test("una semana a medias en descanso pide lo que queda, y si no se hace, corta",async app=>{
      const caso=async(hechos,des,r,luego)=>{await en(app,12,()=>{pon(app,D(P,antes(dia(12),2)));app.w.ponSemana(nada(des.map(dia)));});
        await en(app,17,()=>{app.w.jset("rp_history",junta(app.leer("rp_history"),hechos.map(n=>ses(GE,n))));abre(app);expect([des,hechos,w(app).slice(0,3)]).toEqual([des,hechos,r]);expect(meta(app)).toBe(r[0]+" de "+r[1]+" esta semana");});
        await en(app,19,()=>{abre(app);expect([des,hechos,w(app)[2]]).toEqual([des,hechos,luego]);});};
      await caso([12],[14,16],[1,1,3],3);await caso([],[14,16],[0,1,2],0);await caso([12,14],[16],[2,2,3],3);await caso([12],[16],[1,2,2],0);
      /* entrenar en una semana de descanso tampoco suma ni corta */
      await en(app,12,()=>{pon(app,D(P,antes(dia(12),2)));app.w.ponSemana(nada([12,14,16].map(dia)));});
      await en(app,15,()=>{app.w.jset("rp_history",junta(app.leer("rp_history"),[ses(GE,15)]));abre(app);expect(w(app)).toEqual([1,0,2,2]);expect(meta(app)).toBe("Semana de descanso");});
      await en(app,19,()=>{abre(app);expect(w(app)).toEqual([0,3,2,2]);expect(app.texto("#recapCard summary")).toBe("Semana pasada: descanso, con 1 entreno");expect(app.texto("#recapCard p")).toBe("Era una semana de descanso. Esta semana: 3 entrenos.");
        /* ni se le echa en cara un musculo corto */
        expect(app.texto("#recapCard .tx")).not.toContain("se quedó");expect(app.w.weekShareText(dia(12))).toContain("\n1 entreno · ");});
      app.reiniciarMemoria();});
    test("cambiar la semana de siempre no deshace las vacaciones ya puestas; lo de esta semana, el día que se toca, sí",async app=>{
      const metas=(app,...l)=>l.map(n=>app.w.metaViva(dia(n))),Q=[GE,GT,null,GP,GE,null,"rest"];
      await en(app,14,()=>{const V=nada([19,21,23,26,28,30].map(dia));
        /* a mano, desde el riel: el martes pasa a ser de fuerza, y luego el miercoles deja de serlo */
        pon(app,D(P,antes(dia(12),2)));app.w.ponSemana(V);expect(metas(app,19,26)).toEqual([0,0]);
        app.w.openPlan(1);app.w.setPlan(GT);expect(metas(app,19,26)).toEqual([0,0]);expect(app.w.planDe(dia(20))).toBe("rest");expect(app.w.weekGoal()).toBe(4);
        app.w.openPlan(2);app.w.setPlan(null);expect(metas(app,19,26)).toEqual([0,0]);
        /* entera, como la pone el entrenador */
        pon(app,D(P,antes(dia(12),2)));app.w.ponSemana(V);expect(app.w.ponPlan(Q)).toBe(true);expect(metas(app,19,26)).toEqual([0,0]);expect(["20","22"].map(x=>app.w.planDe(dia(+x)))).toEqual(["rest","rest"]);
        /* un descanso suelto de otra semana se queda; lo pasado de un dia a otro, no */
        pon(app,D(P,antes(dia(12),2)));app.w.ponSemana({[dia(21)]:"rest",[dia(26)]:"rest",[dia(27)]:GE});app.w.ponPlan([null,GE,GP,null,GT,null,null]);
        expect(app.leer("rp_semana")).toEqual({[dia(21)]:"rest"});expect(metas(app,19)).toEqual([2]);
        /* en la que se vive, lo que se pone ese dia es lo que se ve */
        pon(app,D(P,antes(dia(12),2)));app.w.ponSemana({[dia(16)]:"rest"});app.w.openPlan(4);app.w.setPlan(GT);expect(app.w.planDe(dia(16))).toBe(GT);expect(app.leer("rp_semana")).toBe(null);});
      app.reiniciarMemoria();});
    test("en plenas vacaciones, dejar lista la semana que viene no corta la racha: ni desde Inicio, ni en el riel, ni con el entrenador",async app=>{
      const Q=[GE,GT,GT,null,GP,null,"rest"],G={[mas(dia(12),-7)]:3,[mas(dia(12),-14)]:3,[mas(dia(12),-21)]:3,[mas(dia(12),-28)]:3},vias={
        entera:()=>{expect(app.w.ponPlan(Q)).toBe(true);},
        riel:()=>{app.w.openPlan(1);app.w.setPlan(GT);},
        inicio:async()=>{app.w.ponerSemana();soloEstos(app,0,1,2,4);await acepta(app);}};
      for(const v of Object.keys(vias)){await en(app,11,()=>{pon(app,D(P,antes(dia(12),4),{rp_weekgoal:G}));expect(app.w.ponSemana(nada([12,14,16].map(dia)))).toBe(true);});
        /* el miercoles: el martes, que pasa a ser de fuerza, ya paso y no se debe */
        await en(app,14,async()=>{abre(app);expect([v,w(app),meta(app)]).toEqual([v,[0,0,4,4],"Semana de descanso"]);await vias[v]();abre(app);
          expect([v,w(app),meta(app),app.w.weekGoal()]).toEqual([v,[0,0,4,4],"Semana de descanso",4]);});
        await en(app,19,()=>{abre(app);expect([v,w(app),app.leer("rp_weekgoal")[dia(12)]]).toEqual([v,[0,4,4,4],0]);});}
      /* un dia que aun esta por venir y se toca en el riel, si: es lo que se esta poniendo. Los demas siguen en descanso */
      await en(app,11,()=>{pon(app,D(P,antes(dia(12),4),{rp_weekgoal:G}));app.w.ponSemana(nada([12,14,16].map(dia)));});
      await en(app,14,()=>{app.w.openPlan(3);app.w.setPlan(GT);abre(app);expect([app.w.planDe(dia(15)),app.w.planDe(dia(16)),meta(app)]).toEqual([GT,"rest","0 de 1 esta semana"]);
        app.w.openPlan(3);app.w.setPlan(null);abre(app);expect(meta(app)).toBe("Semana de descanso");
        /* y quitar uno de los suyos tampoco despierta los otros */
        app.w.openPlan(4);app.w.setPlan("rest");abre(app);expect([app.w.planDe(dia(16)),meta(app)]).toEqual(["rest","Semana de descanso"]);});
      app.reiniciarMemoria();});
    test("con media semana en descanso, un día que ya pasó y hoy se vuelve de fuerza no se debe; mover uno fallado a otro que ya pasó no lo perdona",async app=>{
      const G={[mas(dia(12),-7)]:3},base=(h,des)=>{pon(app,D(P,junta(antes(dia(12),1),h.map(n=>ses(GE,n))),{rp_weekgoal:G}));app.w.ponSemana(nada(des.map(dia)));};
      await en(app,12,()=>base([12],[14,16]));
      await en(app,14,()=>{abre(app);expect(w(app).slice(0,3)).toEqual([1,1,2]);app.w.openPlan(1);app.w.setPlan(GT);abre(app);expect([w(app).slice(0,3),app.w.weekGoal()]).toEqual([[1,1,2],4]);});
      await en(app,19,()=>{abre(app);expect(w(app)[2]).toBe(2);});
      /* el lunes no se hizo; pasarlo al martes, que tambien paso, no lo borra */
      await en(app,12,()=>base([],[16]));
      await en(app,14,()=>{abre(app);expect(w(app).slice(0,2)).toEqual([0,2]);app.w.ponPlan([null,GE,GT,null,GP,null,"rest"]);abre(app);expect(w(app).slice(0,2)).toEqual([0,2]);});
      app.reiniciarMemoria();});
    /* v58: LXV mas otro dia, un domingo con los tres hechos, dejaba «3 de 4» sin poder hacer el cuarto */
    test("cambiar la semana de siempre no hace deber los días nuevos que ya pasaron; los que se fallaron, sí",async app=>{
      const G={[mas(dia(12),-7)]:3},Q4=[GE,GT,null,GP,GE,null,"rest"],
        caso=async(hoy,hechos,q,r,luego)=>{await en(app,hoy,()=>{pon(app,D(P,junta(antes(dia(12),1),hechos.map(n=>ses(GE,n))),{rp_weekgoal:G}));abre(app);const v=[hechos.length,3];expect([hoy,hechos,w(app).slice(0,2)]).toEqual([hoy,hechos,v]);
            expect(app.w.ponPlan(q)).toBe(true);abre(app);expect([hoy,hechos,w(app).slice(0,2),app.w.weekGoal()]).toEqual([hoy,hechos,r,q.filter(app.w.esFuerza).length]);});
          await en(app,19,()=>{abre(app);expect([hoy,hechos,w(app)[2]]).toEqual([hoy,hechos,luego]);});};
      await caso(18,[12,14,16],Q4,[3,3],2);           /* domingo: 3 de 3, y la racha sigue */
      await caso(14,[12],Q4,[1,3],0);                 /* miercoles: el lunes, jueves y viernes; si no se hacen, corta */
      await caso(13,[12],Q4,[1,4],0);                 /* martes: hoy aun se puede */
      await caso(14,[12],[GE,GT,null,GP,null,null,"rest"],[1,2],0);
      await caso(18,[12,14],Q4,[2,3],0);              /* uno fallado se sigue debiendo */
      await caso(14,[],[null,GE,GT,null,GP,null,"rest"],[0,3],0);   /* y pasarlo a otro que ya paso no lo borra */
      await caso(18,[12,14,16],[GE,GT,GP,GE,GT,GP,"rest"],[3,3],2);
      /* con la semana ya a media: puesta el miercoles, y el viernes entra el jueves, que paso */
      await en(app,14,()=>{pon(app,D([],[]));app.w.ponPlan(P);abre(app);expect(w(app).slice(0,2)).toEqual([0,2]);});
      await en(app,16,()=>{app.w.jset("rp_history",[ses(GT,14)]);app.w.ponPlan([GE,null,GT,GE,GP,null,"rest"]);abre(app);expect(w(app).slice(0,2)).toEqual([1,2]);});
      app.reiniciarMemoria();});
    test("un día más desde el riel, o en «¿Qué días entrenas?», tampoco debe lo que ya pasó, y lo dice; deshacer lo deja como estaba",async app=>{
      const base=()=>pon(app,D(P,junta(antes(dia(12),1),[12,14,16].map(n=>ses(GE,n))),{rp_weekgoal:{[mas(dia(12),-7)]:3}}));
      await en(app,18,async()=>{base();app.w.openPlan(1);app.w.setPlan(GT);abre(app);expect(w(app).slice(0,3)).toEqual([3,3,2]);
        /* y se ve lo que se puso, no «Descanso»: parecia que no se habia guardado */
        const dice=i=>app.$$(".week .day")[i].getAttribute("aria-label");expect(dice(1)).toBe("Martes: "+app.w.planShort(GT)+". Ver en el calendario");
        app.w.openPlan(3);app.w.setPlan("next:gym");abre(app);expect(dice(3)).toContain("Siguiente de Gimnasio");expect(w(app).slice(0,3)).toEqual([3,3,2]);
        app.w.openPlan(1);app.w.setPlan("rest");abre(app);expect(dice(1)).toBe("Martes: Descanso. Ver en el calendario");expect(w(app).slice(0,3)).toEqual([3,3,2]);
        await app.w.entCarga();app.w.openPlan(1);app.w.setPlan(GT);expect(app.w.entVerSemana()).toContain("martes "+dia(13)+": "+GT+", nuevo, esta semana no se debe; nada");
        base();abre(app);const antesD=JSON.stringify([app.leer("rp_plan"),app.leer("rp_semana")]);app.w.ponerSemana();soloEstos(app,0,1,3,4);
        expect(app.texto("#semQue")).toContain("La meta pasa a 4 días de fuerza por semana.");expect(app.texto("#semQue")).toContain("Esta semana no se debe el que ya pasó.");
        await acepta(app);abre(app);expect(w(app).slice(0,3)).toEqual([3,3,2]);
        /* quien los tiene todos por delante no lo lee */
        base();app.w.ponerSemana();soloEstos(app,0,2,4,6);expect(app.texto("#semQue")).not.toContain("no se debe");expect(antesD).toContain(GE);});
      app.reiniciarMemoria();});
    /* v58: jueves con el lunes hecho; quitar el lunes y volver a ponerlo dejaba «1 de 2», y al hacer los otros, «3 de 2» */
    test("quitar un día que ya pasó y volver a ponerlo deja la meta de esa semana como estaba: ni el hecho ni el que se quitó son nuevos (HU-120)",async app=>{
      const base=h=>pon(app,D(P,junta(antes(dia(12),1),h.map(n=>ses(GE,n))),{rp_weekgoal:{[mas(dia(12),-7)]:3}})),toca=(i,v)=>{app.w.openPlan(i);app.w.setPlan(v);abre(app);return w(app).slice(0,2);};
      await en(app,15,()=>{base([12]);abre(app);expect(w(app).slice(0,2)).toEqual([1,3]);expect(toca(0,null)).toEqual([1,2]);expect(toca(0,GT)).toEqual([1,3]);
        /* fallado, igual: quitarlo y ponerlo no lo perdona */
        base([]);expect(toca(0,"rest")).toEqual([0,2]);expect(toca(0,GE)).toEqual([0,3]);
        /* y a la semana siguiente ya no cuenta: ahi el martes de antes es uno nuevo mas */
        toca(0,"rest");});
      await en(app,22,()=>{abre(app);expect(app.w.weekGoal()).toBe(2);expect(toca(0,GE)).toEqual([0,2]);});
      /* el que nunca estuvo, si es nuevo, tambien despues de quitar otro; y uno hecho sin tocarle no se debe aparte: ya cuenta */
      await en(app,15,()=>{base([12]);expect(toca(1,GT)).toEqual([1,3]);expect(toca(1,"rest")).toEqual([1,3]);expect(toca(1,GT)).toEqual([1,3]);});
      app.reiniciarMemoria();});
    /* HU-121: los dos eran null en rp_semana, y al pasar el dia el riel enseñaba la rutina que se habia quitado */
    test("un día que el entrenador deja en «nada» solo esa vez sigue vacío cuando pasa; no es el que se puso cuando ya había pasado",async app=>{
      const lun=dia(12),VIE=dia(16),dice=i=>app.$$(".week .day")[i].getAttribute("aria-label"),linea=t=>app.w.entVerSemana().split("\n").find(l=>l.indexOf(t+" ")===0);let S,H;
      await en(app,15,async()=>{pon(app,D(P,junta(antes(lun,1),[12,14].map((n,i)=>ses(GYM[i],n)))));await app.w.entCarga();const c={tipo:"dias_sueltos",dias:[{dia:VIE,toca:"nada"}]};
        expect(app.ev("ENT_TIPOS").dias_sueltos.v(c).l).toEqual([["Mañana",app.ev("ROUTINES")[GP].name,"Sin asignar"]]);expect(app.ev("ENT_TIPOS").dias_sueltos.h(c)).toBe(true);
        abre(app);expect([dice(4),linea("viernes"),w(app).slice(0,2)]).toEqual(["Viernes: sin asignar. Cambiar","viernes "+VIE+": nada, solo esta vez; por venir",[2,2]]);
        expect(app.ev("ENT_TIPOS").dias_sueltos.v(c).e).toBe("ya está así");S=app.leer("rp_semana");H=app.leer("rp_history");});
      await en(app,17,async()=>{pon(app,D(P,H,{rp_semana:S}));await app.w.entCarga();abre(app);
        expect([dice(4),linea("viernes"),w(app).slice(0,2)]).toEqual(["Viernes: sin asignar. Cambiar","viernes "+VIE+": nada, solo esta vez; nada",[2,2]]);
        /* a la vez, el que se pone hoy para el martes, que ya paso, se ve y no se debe */
        app.w.openPlan(1);app.w.setPlan(GT);abre(app);expect([dice(1),dice(4),w(app).slice(0,2)]).toEqual(["Martes: "+app.w.planShort(GT)+". Ver en el calendario","Viernes: sin asignar. Cambiar",[2,2]]);
        expect(linea("martes")).toBe("martes "+dia(13)+": "+GT+", nuevo, esta semana no se debe; nada");
        /* una copia de la v58 trae null en los dos: entra entera y se lee como entonces */
        pon(app,D(P,H,{rp_semana:{[VIE]:null}}));expect(app.leer("rp_semana")).toEqual({[VIE]:null});abre(app);expect([dice(4),w(app).slice(0,2)]).toEqual(["Viernes: "+app.w.planShort(GP)+". Ver en el calendario",[2,2]]);});
      app.reiniciarMemoria();});
    test("marcarlo después de fallar no la salva: un día que ya pasó no se toca ni a mano ni con el entrenador",async app=>{
      await app.w.entCarga();const suelta=l=>app.ev("ENT_TIPOS").dias_sueltos.v({tipo:"dias_sueltos",dias:l.map(n=>({dia:dia(n),toca:"descanso"}))});
      await en(app,16,async()=>{pon(app,D(P,antes(dia(12),2)));expect(suelta([14,16]).e).toContain("ya pasó");expect(app.ev("sePasa")(dia(14))).toBe(false);
        app.w.descansaSemana(dia(16));await app.espera(40);expect(app.leer("rp_semana")).toEqual({[dia(16)]:"rest"});expect(w(app)).toEqual([0,2,2,2]);});
      await en(app,19,()=>{abre(app);expect(w(app)).toEqual([0,3,0,2]);});
      app.reiniciarMemoria();});
    test("pasar un entreno a otro día de la semana no baja la meta; pasarlo a la otra sí, y esa no pide más de lo suyo",async app=>{
      await en(app,14,()=>{pon(app,D(P,junta(antes(dia(12),2),[ses(GE,12)])));app.w.ponSemana({[dia(14)]:"rest",[dia(15)]:GT});abre(app);expect([w(app),app.w.adherence().planned]).toEqual([[1,3,2,2],12]);
        app.w.ponSemana({[dia(14)]:undefined,[dia(15)]:undefined,[dia(16)]:"rest",[dia(20)]:GP});abre(app);expect(w(app)).toEqual([1,2,2,2]);});
      await en(app,19,()=>{abre(app);expect(w(app).slice(0,2)).toEqual([0,3]);});
      /* con «Siguiente de…» y en la semana en que se puso el plan, igual */
      await en(app,14,()=>{pon(app,D([NG,null,NG,null,NG,null,null],[],{rp_prefs:{goal:"masa",material:"gimnasio",planDesde:dia(14)}}));expect(w(app)).toEqual([0,2,0,0]);app.w.ponSemana({[dia(16)]:"rest"});abre(app);expect(w(app)).toEqual([0,1,0,0]);
        app.w.ponSemana({[dia(14)]:"rest"});abre(app);expect(w(app)).toEqual([0,0,0,0]);expect(app.w.adherence().planned).toBe(1);});
      app.reiniciarMemoria();});
    test("la foto manda: cambiar el plan o que pase el tiempo no cambia una semana de descanso, y Constancia no la pide",async app=>{
      await en(app,11,()=>{pon(app,D(P,antes(dia(12),4)));expect(app.w.adherence()).toEqual({planned:12,done:12,pct:100});app.w.ponSemana(nada([12,14,16,21,23].map(dia)));});
      await en(app,24,()=>{app.w.jset("rp_history",junta(app.leer("rp_history"),[ses(GE,19)]));abre(app);expect(w(app)).toEqual([1,1,5,5]);expect(app.w.adherence()).toEqual({planned:7,done:7,pct:100});
        /* v58: el martes ocupa el sitio del lunes; el jueves es nuevo y ya paso */
        app.w.ponPlan([null,GE,null,GT,null,GP,GE]);abre(app);expect(app.w.adherence().planned).toBe(11);
        app.w.ponPlan(P);abre(app);expect(w(app)).toEqual([1,1,5,5]);});
      /* un mes despues lo suelto de aquellas fechas se va, y la racha se queda */
      await el_(app,"2026-11-26",()=>{app.w.jset("rp_weekgoal",Object.assign({"2026-10-26":0,"2026-11-02":0,"2026-11-09":0,"2026-11-16":0},app.leer("rp_weekgoal")));app.w.ponSemana({"2026-11-28":"rest"});
        expect(app.leer("rp_semana")).toEqual({"2026-11-28":"rest"});abre(app);expect(app.w.weekStats().racha).toBe(5);});
      app.reiniciarMemoria();});
    test("una copia de antes, sin fotos o con las suyas, da la misma racha; sin plan, solo una semana entera en descanso lo es",async app=>{
      await en(app,19,()=>{pon(app,D(P,antes(dia(12),3),{rp_weekgoal:{[dia(12)]:3}}));expect(w(app)).toEqual([0,3,0,3]);
        /* aunque llevara dias sueltos: la foto que ya habia no se cambia */
        pon(app,D(P,antes(dia(12),3),{rp_weekgoal:{[dia(12)]:3},rp_semana:nada([12,14,16].map(dia))}));expect(w(app)).toEqual([0,3,0,3]);
        pon(app,D(P,antes(dia(12),3),{rp_semana:nada([12,14,16].map(dia))}));expect(w(app)).toEqual([0,3,3,3]);});
      await en(app,12,()=>{const S=n=>nada(Array.from({length:n},(x,i)=>dia(12+i)));[[7,0],[6,1],[4,3],[1,3]].forEach(([n,g])=>{pon(app,{rp_history:antes(dia(12),2),rp_semana:S(n)});expect([n,w(app)]).toEqual([n,[0,g,2,2]]);});});
      app.reiniciarMemoria();});
    test("quien no marca descansos no nota nada: 600 historiales al azar dan la misma semana, racha y constancia que antes, también con entrenos pasados a otro día",async app=>{
      const V56={meta:"function(){const n=weekGoal(),d=planDesde(),l=wkKey(new Date()),p=loadPlan();if(d<=l||!p.some(esFuerza))return n;const ya=histRows().reduce((s,r)=>s+(GYMKEYS.indexOf(r.key)>=0&&r.date>=l&&r.date<d?r.cuenta:0),0);return Math.min(n,ya+p.filter((v,i)=>i>=dowDe(d)&&esFuerza(v)).length);}",   /* sin el uno de minimo: HU-119 */
        sem:"function(meta){const m=gymSessionsByWeek(),goal=meta(),hoy=new Date(),actual=wkKey(hoy),hechas=m[actual]||0,gs=Object.assign({},jget('rp_weekgoal',{}));gs[actual]=goal;const gOf=k=>gs[k]!=null?gs[k]:weekGoal();let racha=0,cur=wkMonday(hoy);for(;;){cur.setDate(cur.getDate()-7);const k=ds(cur);if((m[k]||0)>=gOf(k))racha++;else break;if(racha>200)break;}if(goal&&hechas>=goal)racha++;let mejor=racha,run=0,prev=null;Object.keys(m).sort().forEach(k=>{if(m[k]<gOf(k)){run=0;prev=k;return;}if(prev){const sig=dlocal(prev);sig.setDate(sig.getDate()+7);run=(ds(sig)===k&&m[prev]>=gOf(prev))?run+1:1;}else run=1;prev=k;mejor=Math.max(mejor,run);});return [hechas,goal,racha,mejor,goal>0&&hechas>=goal,Object.keys(m).length];}",
        adh:"function(){const from=dOffset(27),plan=loadPlan(),de=planDesde(),rows=histRows().filter(r=>GYMKEYS.indexOf(r.key)>=0&&r.date>=from),suma=l=>l.reduce((n,r)=>n+r.cuenta,0),n=Array.from({length:28},(x,i)=>dOffset(i)).filter(f=>f>=de&&esFuerza(plan[dowDe(f)])).length;const planned=plan.some(esFuerza)?Math.max(1,n+suma(rows.filter(r=>r.date<de||r.date===de&&!esFuerza(plan[dowDe(de)])))):0,done=suma(rows);return {planned:planned,done:done,pct:planned?Math.round(100*done/planned):null};}"};
      const v={};Object.keys(V56).forEach(k=>{v[k]=app.ev("("+V56[k]+")");});
      let q=115;const az=n=>{q=(q*1103515245+12345)%2147483648;return Math.floor(q/2147483648*n);},uno=l=>l[az(l.length)],T=[GE,GT,GP,NG,FA,PM,null,"rest",null,"rest"];
      for(let i=0;i<600;i++){const hoy=mas("2026-09-01",az(150)),lun=mas(hoy,-((new Date(hoy+"T12:00:00Z").getUTCDay()+6)%7)),plan=Array.from({length:7},()=>uno(T)),h=[],gs={},so={};
        for(let d=0;d<70;d++)if(az(10)<[5,4,3][az(3)]){const f=mas(hoy,-d),x=el(uno([GE,GT,GP,FA,PM]),f,"05:0"+az(9));if(!az(5))x.exDone=az(10);h.push(x);}
        for(let n=1;n<10;n++)if(az(3))gs[mas(lun,-7*n)]=1+az(5);
        const pr={goal:uno(["masa","salud"]),material:"gimnasio"};if(!az(3))pr.planDesde=mas(hoy,-az(30));
        /* pasar uno a un dia de la misma semana sin fuerza */
        if(az(2))for(const s of [0,1]){const a=az(7),b=az(7),fz=x=>app.w.esFuerza(plan[x]);if(fz(a)&&!fz(b)&&mas(lun,7*s+Math.min(a,b))>=(pr.planDesde||"")){so[mas(lun,7*s+a)]="rest";so[mas(lun,7*s+b)]=plan[a];}}
        const E={rp_prefs:pr,rp_plan:plan,rp_history:junta(h),rp_weekgoal:gs};if(Object.keys(so).length)E.rp_semana=so;
        await el_(app,hoy,()=>{app.sembrar(E);const a=[v.sem(v.meta),v.adh()],x=app.w.weekStats(),b=[[x.hechas,x.goal,x.racha,x.mejor,x.semanaOK,x.total],app.w.adherence()];
          if(JSON.stringify(a)!==JSON.stringify(b))expect([i,hoy,JSON.stringify(E),b]).toEqual([i,hoy,JSON.stringify(E),a]);});}
      app.reiniciarMemoria();});

    test("a mano, tres toques desde «Tu semana»: dice qué días y qué pasa con la racha, se deshace, y «Volver a mi semana de siempre» lo quita",async app=>{
      for(const [plan,ks,g] of [[P,GYM,{goal:"masa",material:"gimnasio"}],[PC,CASA,{goal:"salud",material:"casa"}]])await en(app,12,async()=>{
        pon(app,D(plan,antes(dia(12),2,ks),{rp_prefs:g}));const a=app.foto();
        libre(app);app.$$("#weekCard .day")[2].click();pulsa(app,"#planBody button","Este miércoles no puedo");const l=app.$$("#planBody .planopt"),u=txt(l[l.length-1]);
        expect(u).toBe("Descansar toda la semana"+(ks===GYM?"Lunes 12, miércoles 14 y viernes 16. ":"Lunes 12, martes 13, miércoles 14 y viernes 16. ")+"No suma ni corta tu racha");
        pulsa(app,"#planBody .planopt","Descansar toda");await cierra(app);expect(meta(app)).toBe("Semana de descanso");expect(racha(app)).toBe("2");expect(titulo(app)).toBe("Día de descanso");expect(app.texto("#toast")).toContain("Semana de descanso: no corta tu racha");
        expect(riel(app).filter(t=>t!=="+"&&t!=="Descanso")).toEqual([]);
        pulsa(app,"#toast .tact","Deshacer");expect(app.foto()).toEqual(a);expect(meta(app)).toBe("0 de 3 esta semana");
        app.w.descansaSemana(dia(16));await app.espera(40);libre(app);app.$$("#weekCard .day")[4].click();pulsa(app,"#planBody button","Volver a mi semana");await cierra(app);expect(app.leer("rp_semana")).toBe(null);expect(meta(app)).toBe("0 de 3 esta semana");
        expect(app.leer("rp_weekgoal")[dia(12)]).toBe(3);});
      /* empezada, el resto; y lo que se dice es lo que queda */
      await en(app,14,async()=>{const fila=()=>{app.w.pideDia(dia(16));return txt(app.$$("#planBody .planopt").pop());};
        pon(app,D(P,junta(antes(dia(12),2),[ses(GE,12)])));expect(fila()).toBe("Descansar el resto de la semanaMiércoles 14 y viernes 16. La semana queda en 1 de 1");
        pulsa(app,"#planBody .planopt","Descansar el resto");await cierra(app);expect(app.texto("#toast")).toContain("Descanso hasta el domingo: la semana queda en 1 de 1");expect([meta(app),racha(app)]).toEqual(["1 de 1 esta semana","3"]);
        pon(app,D(P,antes(dia(12),2)));expect(fila()).toContain("La semana queda en 0 de 1");app.w.closePlan();await cierra(app);
        /* lo de hoy ya hecho no se toca */
        pon(app,D(P,[ses(GT,14,10,"06:00"),ses(GE,12)]));expect(fila()).toContain("semanaViernes 16. La semana queda en 2 de 2");app.w.closePlan();await cierra(app);});
      app.reiniciarMemoria();});
    test("en el Calendario, un toque en el día y otro en «Descansar toda la semana»; se lee en todos sus días, también cuando ya pasó",async app=>{
      await en(app,14,async()=>{pon(app,D(P,antes(dia(19),2)));expect(cal(app,dia(21))).toContain("Toca este díaPasar a otro díaDescansar toda la semana");
        pulsa(app,"#calDay button","Descansar toda");await app.espera(40);expect(app.leer("rp_semana")).toEqual(nada([19,21,23].map(dia)));expect(app.activa()).toBe("history");
        [19,20,21,24].forEach(n=>expect([n,cal(app,dia(n)).replace(/^\S+ \d+ de octubre /,"")]).toEqual([n,"DescansoSemana de descansoVolver a mi semana de siempre"]));expect(cal(app,dia(26))).toContain("Toca este día");expect(meta(app)).toContain("de 3");});
      await en(app,22,()=>{abre(app);expect(titulo(app)).toBe("Día de descanso");expect(cal(app,dia(19))).toContain("Semana de descanso.");expect(cal(app,dia(22))).toContain("DescansoSemana de descanso");expect(cal(app,dia(15))).not.toContain("Semana de descanso");});
      /* sin ninguno por delante no hay a que volver */
      await en(app,25,()=>{abre(app);expect(cal(app,dia(25))).toContain("DescansoSemana de descanso");expect(cal(app,dia(25))).not.toContain("Volver a");});
      await en(app,27,()=>{abre(app);expect(cal(app,dia(21))).toContain("Semana de descanso.");
        /* y se deshace desde uno sin nada propio */
        app.w.ponSemana(nada([30].map(dia).concat("2026-11-02","2026-11-04","2026-11-06")));cal(app,"2026-11-03");pulsa(app,"#calDay button","Volver a mi semana");expect(app.leer("rp_semana")).toEqual(nada([19,21,23].map(dia)));});
      app.reiniciarMemoria();});
    /* HU-119: quitado del hero, el botón pasaba al siguiente vacío: «Empezar Empuje» en el índice de fuerza */
    test("en una semana de descanso, Progreso sin datos no manda a entrenar; en cualquier otra, sí",async app=>{
      const ve=app=>{const r=[];for(const v of ["resumen","ejercicios","cuerpo"]){app.w.show("progress");app.w.renderProgress();app.progreso(v);r.push(...app.$$("#progBody button").map(txt).filter(t=>/^(Empezar|Continuar)/.test(t)));}return r;};
      for(const [PL,g] of [[P,{goal:"masa",material:"gimnasio"}],[PC,{goal:"salud",material:"casa"}]])await en(app,13,()=>{
        pon(app,D(PL,[],{rp_prefs:g}));expect(ve(app).length>0).toBe(true);
        pon(app,D(PL,[],{rp_prefs:g,rp_semana:nada([12,13,14,16].map(dia))}));expect([meta(app),ve(app)]).toEqual(["Semana de descanso",[]]);
        /* la que ya se empezó se puede seguir */
        const k=(PL===P?GYM:CASA)[0];app.w.openRoutine(k);app.w.toggleCheck(app.w.effList(k)[0],0);expect(ve(app)[0]).toBe("Continuar la de hoy");});
      app.reiniciarMemoria();});
    test("Inicio, Progreso, la pantalla de fin y el entrenador dicen «semana de descanso», nunca «de 0»",async app=>{
      await app.w.entCarga();
      for(const g of ["masa","salud"])await en(app,15,async()=>{const PL=g==="masa"?P:PC,ks=g==="masa"?GYM:CASA;
        pon(app,D(PL,junta(antes(dia(12),2,ks)),{rp_prefs:{goal:g,material:g==="masa"?"gimnasio":"casa"},rp_semana:nada([12,14,16,19,21,23].map(dia))}));
        const ve=[txt(app.$("#home"))];app.w.show("progress");app.w.renderProgress();const c=txt(app.bloqueProg("pgConstancia")),s=g==="salud"?txt(app.bloqueProg("pgSemana")):c;ve.push(c,s);
        expect(s).toMatch(g==="salud"?/Esta semana\s*Descanso/:/Esta semana.*Descanso/);expect(c).toContain("6 de 10 entrenos");
        const t=app.ev("entVerSemana()");ve.push(t);expect(t).toContain("Semana de descanso: ni suma ni corta la racha. Semanas seguidas cumplidas: 2");expect(t).toContain("Más adelante, solo esas fechas: "+dia(19)+" descanso; "+dia(21)+" descanso; "+dia(23)+" descanso.");expect(t).toContain("cumplió 6 de 10");
        app.w.openRoutine(ks[0]);app.w.effList(ks[0]).forEach(id=>{if(!app.w.isChecked(ks[0],id))app.w.toggleCheck(id,0);});app.w.finish();const f=txt(app.$("#guided .done"));ve.push(f);expect(f).toContain("Semana de descanso");expect(f).not.toContain("Semana cumplida");
        abre(app);ve.push(txt(app.$("#home")));ve.forEach((x,i)=>expect([g,i,/\bde 0\b|0 de 3/.test(x.replace(/0 de 7/,"")),x.slice(0,0)]).toEqual([g,i,false,""]));});
      app.reiniciarMemoria();});
    test("los recordatorios no suenan esos días, tampoco con «Todos los días»; y vuelven con la semana",async app=>{
      for(const m of ["plan","diario"])await en(app,12,()=>{pon(app,D(P,[],Object.assign({rp_semana:nada([14,16,19,21,23].map(dia))},rem(m))));
        expect([m,[14,16,19,20,21,22,23,25].map(n=>app.w.remText(dia(n)))]).toEqual([m,Array(8).fill(null)]);expect(app.w.remText(dia(26))).toBe(toca(app,GE));expect(app.w.remText(dia(12))).toBe(toca(app,GE));});
      app.reiniciarMemoria();});
    test("de 320 px con la letra al 200 % a apaisado: nada se sale ni se parte, y lo nuevo se toca en 44 px",async app=>{
      const h=app.doc.documentElement,mal=[];
      try{for(const g of ["masa","salud"])for(const [an,pct] of [[320,100],[320,130],[320,200],[390,100],[844,100]]){app.frame.style.width=an+"px";h.style.fontSize=pct===100?"":pct+"%";
        await en(app,14,async()=>{pon(app,D(P,antes(dia(12),2),{rp_prefs:{goal:g,material:"gimnasio"}}));
          const mira=(q,l)=>l.forEach(b=>{const r=b.getBoundingClientRect();if(r.width<43.5||r.height<43.5||r.left<-.5||r.right>an+.5||b.scrollWidth>b.clientWidth+1)mal.push([g,an,pct,q,txt(b).slice(0,24),Math.round(r.width),Math.round(r.height)]);});
          app.w.pideDia(dia(14));app.quieto();mira("fila",app.$$("#planBody .planopt").slice(-1));app.w.closePlan();await cierra(app);
          cal(app,dia(21));mira("cal",app.$$("#calDay .mrow.dos button"));if(h.scrollWidth>h.clientWidth)mal.push([g,an,pct,"cal"]);
          app.w.ponSemana(nada([19,21,23].map(dia)));});
        await en(app,20,()=>{abre(app);const s=app.$(".semcard").getBoundingClientRect();[...app.$$("#home .streak>*")].forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.left<s.left-.5||r.right>s.right+.5))mal.push([g,an,pct,"inicio",txt(e)]);});
          app.w.show("progress");app.w.renderProgress();if(h.scrollWidth>h.clientWidth)mal.push([g,an,pct,"progreso"]);
          app.$$("#progBody .pgv,#pgSemana .hsem>span").forEach(e=>{if(e.scrollWidth>e.clientWidth+1&&e.clientWidth)mal.push([g,an,pct,"cifra",txt(e)]);});});}}
      finally{app.frame.style.width="400px";h.style.fontSize="";}
      expect(mal).toEqual([]);app.reiniciarMemoria();});
  });
})();
