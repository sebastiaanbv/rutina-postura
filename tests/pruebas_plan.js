/* Pruebas de el plan semanal con "Siguiente de..." y los recordatorios (HU-27 y HU-28). */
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
      app.$$("#planBody .planopt")[0].click();await cierra(app);
      const p=app.leer("rp_plan");expect(p[d]).toBe(NG);
      expect(p.filter((v,i)=>i!==d)).toEqual(antes.filter((v,i)=>i!==d));expect(localStorage.getItem("rp_hoy")).toBe(null);
      const k=app.w.resolveNext("gym",app.w.today());expect(GYM.indexOf(k)>=0).toBe(true);
      expect(titulo(app)).toBe(app.ev("ROUTINES")[k].name);expect(riel(app)[d]).toBe(corto(app,k));
      app.w.openPlan(d);expect(app.$$("#planBody .planopt.sel").map(txt)).toEqual(["Siguiente de Gimnasio"]);
      expect(app.texto("#planBody .hint")).toContain("si un día no vas, no se salta");
      app.$$("#planBody .planopt")[1].click();await cierra(app);
      expect(app.leer("rp_plan")[d]).toBe(NC);expect(CASA.map(k=>app.ev("ROUTINES")[k].name)).toContain(titulo(app));
      /* descanso y sin asignar siguen igual */
      for(const [t,v] of [["Descanso","rest"],["Sin asignar",null]]){app.w.openPlan(d);
        app.$$("#planBody .planopt").find(o=>txt(o)===t).click();await cierra(app);expect(app.leer("rp_plan")[d]).toBe(v);
        app.w.openPlan(d);expect(app.$$("#planBody .planopt.sel").map(txt)).toEqual([t]);app.w.closePlan();await cierra(app);}});
    test("un grupo oculto no ofrece su «Siguiente», pero si ya está en el plan sigue funcionando",async app=>{
      const con=(gs,plan)=>{const D=F.conHoy(F.dueno(),{plan:plan});D.rp_prefs=Object.assign({},D.rp_prefs,{grupos:gs});return D;};
      pon(app,con(["Casa","Postura"],NG));
      app.w.openPlan(0);expect(filas(app).slice(0,2)).toEqual(["Siguiente de Casa","Descanso"]);
      app.$$("#planBody button").find(b=>txt(b)==="Ver todas las rutinas").click();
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

  /* ---- como era en v41: las cuatro funciones que leian el plan, tal cual ---- */
  const V41={
    planShort:'function(v){if(v==="rest")return "Descanso";if(v&&ROUTINES[v]){let n=ROUTINES[v].name;if(n.indexOf("—")>=0)n=n.split("—")[1].trim();return n.replace(/^Tren\\s+/i,"");}return "+";}',
    renderWeek:'function(planShort){const p=loadPlan();let h=`<div class="wkhead"><div class="t">Tu semana</div></div><div class="week">`;'
      +'for(let d=0;d<7;d++){const v=p[d],cls=["day"];if(d===todayDow())cls.push("on");if(v==="rest")cls.push("rest");else if(v&&ROUTINES[v])cls.push("d-"+routColor(v));'
      +'const icn=v==="rest"?"moon":(v&&ROUTINES[v])?routIcon(v):"plus";'
      +'h+=`<div class="${cls.join(" ")}" onclick="openPlan(${d})" role="button" tabindex="0" aria-label="Editar ${DOWLONG[d]}"><div class="d">${DOW[d]}</div><div class="tag"><span class="tx">${esc(planShort(v))}</span>${ic(icn,"xs")}</div></div>`;}'
      +'h+=`</div>`;if(!p.some(v=>v)) h+=`<div class="hint">Toca un día para asignarle una rutina o marcarlo como descanso. De aquí salen tu racha y tu adherencia.</div>`;'
      +'const el=document.createElement("div");el.innerHTML=h;return el.innerHTML;}',
    weekGoal:'function(){const p=loadPlan();const n=p.filter(v=>v&&GYMKEYS.indexOf(v)>=0).length;return n||3;}',
    adherence:'function(){const rows=histRows(),from=dOffset(27),plan=loadPlan();const planned=plan.filter(v=>GYMKEYS.indexOf(v)>=0).length*4;'
      +'const seen={};rows.forEach(r=>{if(GYMKEYS.indexOf(r.key)>=0&&r.date>=from)seen[r.key+"|"+r.date]=1;});const done=Object.keys(seen).length;'
      +'return {planned:planned,done:done,pct:planned?Math.round(100*done/planned):null};}'};
  escenario("Siguiente de… · los planes de antes (HU-27)",F.dueno,()=>{
    test("con un plan de v35 (rutinas, descanso o nada), planShort, renderWeek, weekGoal y adherence dan lo mismo que antes",app=>{
      const v41={};Object.keys(V41).forEach(k=>{v41[k]=app.ev("("+V41[k]+")");});
      const todas=[null,"rest"].concat(Object.keys(app.ev("ROUTINES")));
      todas.forEach(v=>expect([v,app.w.planShort(v)]).toEqual([v,v41.planShort(v)]));
      const planes=[F.dueno().rp_plan,F.madre().rp_plan,Array(7).fill(null),Array(7).fill("rest"),null,
        [GE,GT,GP,FA,FB,EQ,PM],[null,"rest","no_existe",GE,"next:yoga",undefined,"next:"]];
      [F.dueno,F.madre,F.aMedias,F.vacio].forEach(base=>planes.forEach(p=>{const E=base();delete E.rp_plan;if(p)E.rp_plan=p;pon(app,E);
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
})();
