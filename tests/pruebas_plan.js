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
        /* el lunes tocaba Empuje y se hizo Pierna: el miercoles vuelve a Empuje */
        pon(app,D(P,[ses(GP,12)]));expect(riel(app)).toEqual(["Empuje","+","Empuje","+","Tirón","+","+"]);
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
        [0,2,4].forEach(d=>{expect(color(app,d)).toEqual(["d-g"]);
          expect(!!app.$$("#weekCard .day")[d].querySelector(".ic")).toBe(true);});});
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
          expect([q,ve(2,".tx"),ve(2,".ic")]).toEqual([q,pct===100,pct>100]);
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
      expect(titulo(app)).toBe("Listo por hoy");expect(par(app)).toEqual([GE,GE]);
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
    test("la hoja empieza por las dos opciones; elegir una guarda next:gym, cambia riel y tarjeta y queda marcada",async app=>{
      const D=F.conHoy(F.dueno(),{plan:PM});pon(app,D);const antes=app.leer("rp_plan"),d=app.w.todayDow();
      app.$$("#weekCard .day")[d].click();
      expect(filas(app).slice(0,3)).toEqual(["Siguiente de Gimnasio","Siguiente de Casa","Descanso"]);
      /* la que hay puesta, y solo esa, sale marcada */
      expect(app.$$("#planBody .planopt.sel").map(txt)).toEqual([app.ev("ROUTINES")[PM].name]);
      app.ev("sordoT=-Infinity");app.$$("#planBody .planopt")[0].click();await cierra(app);
      const p=app.leer("rp_plan");expect(p[d]).toBe(NG);
      expect(p.filter((v,i)=>i!==d)).toEqual(antes.filter((v,i)=>i!==d));expect(localStorage.getItem("rp_hoy")).toBe(null);
      const k=app.w.resolveNext("gym",app.w.today());expect(GYM.indexOf(k)>=0).toBe(true);
      expect(titulo(app)).toBe(app.ev("ROUTINES")[k].name);expect(riel(app)[d]).toBe(corto(app,k));
      app.w.openPlan(d);expect(app.$$("#planBody .planopt.sel").map(txt)).toEqual(["Siguiente de Gimnasio"]);
      expect(app.texto("#planBody .hint")).toContain("si un día no vas, no se salta");
      app.ev("sordoT=-Infinity");app.$$("#planBody .planopt")[1].click();await cierra(app);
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
      expect(filas(app).slice(0,3)).toEqual(["Siguiente de Gimnasio","Siguiente de Casa","Descanso"]);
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
        /* hoy hecho o de descanso: la siguiente de la semana, no una fija */
        pon(app,D(LMV(NG),[ses(GT,14),ses(GE,12)]));expect(app.w.rutinaParaLlenar()).toEqual({k:GP,txt:"Empezar Pierna"});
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
        expect([p,app.$("#weekCard").innerHTML===v41.renderWeek(v41.planShort)]).toEqual([p,true]);
        expect([p,app.w.weekGoal(),app.w.adherence()]).toEqual([p,v41.weekGoal(),v41.adherence()]);}));});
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
        /* con una sesion hoy, sea la del plan, otra o a medias, hoy ya no */
        [ses(GT,14),ses(PM,14),ses(GE,14,2)].forEach(x=>{pon(app,D(P,[x],rem("plan")));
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
})();
