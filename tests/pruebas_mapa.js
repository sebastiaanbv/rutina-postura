/* HU-69 · Mapa y textos. Quien no sabe donde vive cada ajuste llega de un toque
   a lo que le falta, y todo lo que lee se entiende sin saber de informatica.
   Un escenario por criterio: el orden de Ajustes, los enlaces, el dia del
   calendario, «Cerrar» al final de las hojas, los textos y DISENO.md, que se
   compara con lo que pinta la app para que no se vuelva a separar. */
(function(){
  const F=Fixtures;
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  const txt=el=>el.textContent.replace(/\s+/g," ").trim();
  const pon=(app,datos)=>{app.sembrar(datos);app.reiniciarMemoria();app.ev("calY=null;calM=null;calSel=null");tab(app,"home");app.w.renderHome();};
  /* el telefono: ancho, alto util y letra del sistema, sin barras de scroll */
  async function telefono(app,ancho,alto,pct){app.frame.style.width=ancho+"px";app.frame.style.height=alto+"px";
    if(!app.doc.getElementById("sinbarras")){const st=app.doc.createElement("style");st.id="sinbarras";
      st.textContent="*{scrollbar-width:none}";app.doc.head.appendChild(st);}
    app.doc.documentElement.style.fontSize=(pct||100)+"%";await app.espera(30);}
  function deVuelta(app){app.frame.style.width="400px";app.frame.style.height="800px";app.doc.documentElement.style.fontSize="";
    const st=app.doc.getElementById("sinbarras");if(st)st.remove();}
  /* lo que se ve entre el borde de arriba y la barra de pestañas */
  const suelo=app=>app.$("#nav").getBoundingClientRect().top;
  function seVe(app,el){const r=el.getBoundingClientRect();return r.height>0&&r.top>=-1&&r.bottom<=suelo(app)+1;}
  /* como pide movimiento la app: cada desplazamiento queda anotado y se hace
     seco, para medir donde acaba sin esperar a la animacion */
  function anota(app,reducido){const w=app.w,mm=w.matchMedia,P=w.Element.prototype,s=P.scrollIntoView,l=[];
    w.matchMedia=q=>/prefers-reduced-motion/.test(q)?{matches:reducido,media:q,addEventListener(){},removeEventListener(){}}:mm.call(w,q);
    P.scrollIntoView=function(o){l.push((o&&o.behavior)||"auto");return s.call(this,Object.assign({},o,{behavior:"auto"}));};
    return {l:l,fin(){w.matchMedia=mm;P.scrollIntoView=s;}};}

  /* ---- 1 · Ajustes ---- */
  const SECCIONES=["Tu entrenamiento","Durante el entreno","Entrenador y recordatorios","Esta app"];
  const secciones=app=>app.$$("#setBody .ajlista .grouptitle").map(txt);
  /* las filas de un grupo: su nombre */
  const filasDe=(app,g)=>[...app.$$("#setBody .ajlista section").find(s=>txt(s.querySelector(".grouptitle"))===g).querySelectorAll(".ajfila .n")].map(txt);
  const valor=(app,t)=>app.texto('#setBody .ajfila[data-t="'+t+'"] .v'),alerta=(app,t)=>!!app.$('#setBody .ajfila[data-t="'+t+'"] .v.av .ic');
  /* lo que se lee en cada tema, y en la lista (null) */
  const porTema=(app,fn)=>{app.ajustes().concat(null).forEach(t=>{app.ajuste(t);fn(t,txt(app.$("#setBody")));});};
  const titular=app=>txt(app.$("#setBar h1")),atras=async(app,t)=>{app.w.history.back();await app.hasta(()=>titular(app)===t,3000,"volver a "+t);};
  const MANDOS="button,a[href],input:not([type=file]),select,textarea,summary,[role=button],[role=switch],[role=checkbox]";
  [["sin datos",F.vacio],["dueño",F.dueno],["madre",F.madre]].forEach(([nombre,juego])=>{
    escenario("Mapa · Ajustes ("+nombre+")",juego,()=>{
      test("las secciones van en su orden, con el asistente apagado y encendido",app=>{
        app.ajuste();expect(secciones(app)).toEqual(SECCIONES);expect(valor(app,"asistente")).toBe("Apagado");
        localStorage.setItem("ia_clave","prueba-0000-no-es-una-clave-abcd");app.w.renderSettings();
        expect(secciones(app)).toEqual(SECCIONES);expect([valor(app,"asistente"),alerta(app,"asistente")]).toEqual(["Falta tu permiso",true]);
        localStorage.removeItem("ia_clave");app.w.renderSettings();});
      /* HU-44: la semana de descarga cierra la seccion; con el objetivo de salud no sale */
      test("«Tu entrenamiento» abre con el objetivo, el material y las mancuernas, y sigue con las rutinas que usas",app=>{
        app.ajuste();expect(filasDe(app,"Tu entrenamiento")).toEqual(["Objetivo","Material y pesos","Rutinas que usas","Ejercicios que no haces"]
          .concat(app.w.goalPref()==="salud"?[]:["Semana de descarga"]));
        expect(filasDe(app,"Durante el entreno")).toEqual(["Pantalla encendida","Aviso de fin de descanso","Sonido y vibración"]);
        expect(filasDe(app,"Entrenador y recordatorios")).toEqual(["Entrenador con Claude","Recordatorios"]);
        expect(filasDe(app,"Esta app")).toEqual(["Tema","Cuerpo","Copia y datos","Acerca de"]);
        app.ajuste("material");expect([!!app.$("#setEquipo"),!!app.$("#pesosDB")]).toEqual([true,true]);});
      test("«Borrar todos mis datos» va solo en su zona y es el último control de la página",app=>{
        /* en ningun otro sitio de Ajustes hay nada que borre los datos */
        porTema(app,t=>expect([t,app.$$('#setBody [onclick*="wipe"]').length]).toEqual([t,t==="datos"?1:0]));
        app.ajuste("datos");const m=app.$("#setBody").querySelectorAll(MANDOS),ult=m[m.length-1];
        expect(txt(ult)).toBe("Borrar todos mis datos");
        const z=ult.closest(".field");expect(txt(z.previousElementSibling)).toBe("Zona de borrado");
        expect(Array.from(z.querySelectorAll(MANDOS)).map(txt)).toEqual(["Borrar todos mis datos"]);});
      /* HU-80 */
      test("la lista cabe en pantalla y media de teléfono, y cada fila lleva a su tema",async app=>{
        await telefono(app,390,844);
        try{app.ajuste();await app.espera(20);expect(app.doc.documentElement.scrollHeight).not.toBeGreaterThan(844*1.5);
          for(const t of app.ajustes()){app.ajuste();const n=txt(app.$('#setBody .ajfila[data-t="'+t+'"] .n'));app.ajuste(t);
            expect([t,titular(app),app.doc.activeElement===app.$("#setBar h1"),app.doc.title,app.w.scrollY]).toEqual([t,n,true,n+" · Ajustes · Mi Rutina",0]);
            expect([t,txt(app.$("#setBody")).length>50]).toEqual([t,true]);}
        }finally{deVuelta(app);app.ajuste();}});
    });
  });

  escenario("Mapa · Ajustes por temas (HU-80)",F.dueno,()=>{
    const enFila=(app,t)=>app.doc.activeElement===app.$('#setBody .ajfila[data-t="'+t+'"]');
    test("el atrás del teléfono y la flecha vuelven a la lista por donde iba, con el foco en la fila; y de la lista, a donde se estaba",async app=>{
      await telefono(app,360,560);
      try{tab(app,"home");app.ajuste();const f=app.$('#setBody .ajfila[data-t="datos"]');f.scrollIntoView({block:"center"});const y=app.w.scrollY;expect(y>0).toBe(true);
        f.click();expect(titular(app)).toBe("Copia y datos");expect(app.w.scrollY).toBe(0);
        await atras(app,"Ajustes");expect([enFila(app,"datos"),Math.abs(app.w.scrollY-y)<=1,app.doc.title]).toEqual([true,true,"Ajustes · Mi Rutina"]);
        app.ajuste("sonido");app.$("#setBar .icbtn").click();await app.hasta(()=>titular(app)==="Ajustes",3000,"volver con la flecha");expect(enFila(app,"sonido")).toBe(true);
        app.ev("sordoT=-Infinity");app.w.history.back();await app.hasta(()=>app.activa()==="home",3000,"volver a Inicio");
      }finally{deVuelta(app);}});
    /* el navegador suele reponer el desplazamiento por su cuenta y tapaba que la app no lo
       hiciera; en «manual», como lo deja el guiado, la coloca solo la app */
    test("la lista vuelve a donde estaba desplazada aunque el navegador no la coloque, con el atrás y con la flecha",async app=>{
      const H=app.w.history;await telefono(app,360,560);
      try{for(const [t,vuelve] of [["datos",()=>H.back()],["acerca",()=>app.$("#setBar .icbtn").click()]]){
          tab(app,"home");app.ajuste();H.scrollRestoration="manual";
          const f=app.$('#setBody .ajfila[data-t="'+t+'"]');f.scrollIntoView({block:"center"});const y=app.w.scrollY;expect([t,y>0]).toEqual([t,true]);
          f.click();expect([t,titular(app)!=="Ajustes",app.w.scrollY]).toEqual([t,true,0]);
          app.ev("sordoT=-Infinity");vuelve();await app.hasta(()=>titular(app)==="Ajustes",3000,"la lista");await app.espera(30);
          expect([t,Math.abs(app.w.scrollY-y)<=1,enFila(app,t)]).toEqual([t,true,true]);H.scrollRestoration="auto";}
      }finally{H.scrollRestoration="auto";deVuelta(app);}});
    test("la pestaña Ajustes, con un tema abierto, vuelve a la lista sin dejar el tema detrás",async app=>{
      tab(app,"home");app.ajuste("acerca");app.ev("sordoT=-Infinity");tab(app,"settings");await app.hasta(()=>titular(app)==="Ajustes",3000,"la lista");
      expect([app.activa(),app.w.scrollY,app.$("#setBody").contains(app.doc.activeElement)]).toEqual(["settings",0,false]);
      app.w.history.back();await app.hasta(()=>app.activa()==="home",3000,"Inicio");
      /* abierto desde otra pantalla, la lista ocupa su sitio y el atras lleva a ella */
      app.w.irAjuste("asistente");expect([app.activa(),titular(app)]).toEqual(["settings","Entrenador con Claude"]);
      tab(app,"settings");expect(titular(app)).toBe("Ajustes");app.w.history.back();await app.hasta(()=>app.activa()==="home",3000,"Inicio");});
    test("al recargar dentro de un tema se sigue en él, y el atrás lleva a la lista; uno que ya no existe abre la lista",async app=>{
      app.ajuste("recordatorios");await app.recargar();expect([app.activa(),titular(app),!!app.$("#remTog")]).toEqual(["settings","Recordatorios",true]);
      await atras(app,"Ajustes");expect(enFila(app,"recordatorios")).toBe(true);
      app.w.renderState({v:"settings",t:"no_existe"});expect([titular(app),secciones(app)]).toEqual(["Ajustes",SECCIONES]);
      app.w.renderState({v:"settings",t:"constructor"});expect(titular(app)).toBe("Ajustes");});
    test("el segundo toque de uno doble sobre una fila no cae en lo que se abre",app=>{
      app.ajuste();const antes=app.foto();app.$('#setBody .ajfila[data-t="objetivo"]').click();
      app.$$("#setBody .bvopt")[1].click();expect(app.foto()).toEqual(antes);app.ev("sordoT=-Infinity");
      app.$$("#setBody .bvopt")[1].click();expect(app.leer("rp_prefs").goal).toBe("salud");app.sembrar(F.dueno);});
    test("la lista avisa sin abrir nada: copia vieja, notificaciones bloqueadas y tope gastado; sin motivo, no",app=>{
      const N0=app.w.Notification,pon=(D,p)=>{app.sembrar(D);const N=function(){};N.permission=p;N.requestPermission=()=>Promise.resolve(p);app.w.Notification=N;app.ajuste();};
      const D=x=>Object.assign(F.dueno(),x),rem=on=>({rp_rem:{enabled:on,times:["18:00"],mode:"diario"}}),ve=t=>[valor(app,t),alerta(app,t)];
      try{pon(D(Object.assign({rp_lastexport:F.fecha(20)},rem(true))),"denied");
        expect(ve("datos")).toEqual(["Hace 20 días",true]);expect(ve("recordatorios")).toEqual(["Bloqueados",true]);
        pon(D(Object.assign({rp_lastexport:F.fecha(1)},rem(true))),"granted");
        expect(ve("datos")).toEqual(["Hace 1 día",false]);expect(ve("recordatorios")).toEqual(["18:00",false]);
        pon(D(rem(true)),"default");expect(ve("recordatorios")).toEqual(["Falta el permiso",true]);
        pon(D(rem(false)),"denied");expect(ve("recordatorios")).toEqual(["Bloqueados",false]);
        /* el aviso del descanso, igual: guardado encendido y sin permiso, sale apagado y lo dice */
        const desc=()=>[app.$("#restTog").getAttribute("aria-checked"),app.texto(".ajfila:has(#restTog) .x"),!!app.$(".ajfila:has(#restTog) .x .ic")];
        const P=v=>D({rp_prefs:Object.assign(F.dueno().rp_prefs,{restNotify:v})});
        pon(P(true),"denied");expect(desc()).toEqual(["false","Notificaciones bloqueadas en el navegador",true]);
        pon(P(true),"granted");expect(desc()).toEqual(["true","En otra app o con la pantalla apagada",false]);
        pon(P(false),"denied");expect(desc()[2]).toBe(false);
        /* el asistente: listo, y en pausa al gastar el tope */
        const ia={__crudo:{ia_clave:"prueba-0000-no-es-una-clave-abcd"},ia_ajustes:{consentimiento:{v:app.ev("IA_CONSENT"),fecha:F.fecha(1)}}},mes=app.w.today().slice(0,7);
        pon(D(ia),"granted");expect(ve("asistente")).toEqual(["Listo",false]);
        pon(D(Object.assign({ia_gasto:{mes:mes,usd:10,llamadas:9,por_funcion:{}}},ia)),"granted");expect(ve("asistente")).toEqual(["En pausa por el tope",true]);
        /* el permiso se quita desde el telefono: al volver a la app, la lista lo dice sola */
        pon(D(rem(true)),"granted");app.w.Notification.permission="denied";app.doc.dispatchEvent(new app.w.Event("visibilitychange"));
        expect(ve("recordatorios")).toEqual(["Bloqueados",true]);
      }finally{app.w.Notification=N0;app.sembrar(F.dueno);app.ajuste();}});
    test("cada fila dice el valor guardado: material, aparatos, rutinas, los que no haces, descarga y sonido",app=>{
      const v=(x,D)=>{app.sembrar(Object.assign(D||F.dueno(),x));app.ajuste();return ["objetivo","material","grupos","nohago","sonido"].map(t=>valor(app,t));},P=o=>({rp_prefs:o});
      const T=Object.keys(app.ev("EQ")).length;
      expect(v(Object.assign(P({goal:"masa",material:"gimnasio"}),{rp_excluidos:{}}))).toEqual(["Ganar músculo","Gimnasio","Todas","Ninguno","Suena y vibra"]);
      expect(valor(app,"descarga")).toBe("No");
      expect(v(Object.assign(P({goal:"salud",material:"casa",equipo:app.ev("EQ_CASA"),grupos:["Casa","Postura"],sound:"vibra"}),{rp_excluidos:{elevaciones_laterales:{date:F.fecha(1),motivo:"gusto"}}})))
        .toEqual(["Salud y mantenimiento","En casa","2 de 4","1","Solo vibra"]);
      expect(v(P({goal:"salud",material:"casa",equipo:["mancuerna"],sound:"nada"}))[1]).toBe("En casa · 1 de "+T+" aparatos");
      expect(v({},F.vacio())[1]).toBe("Sin elegir");
      app.sembrar(Object.assign(F.dueno(),{rp_deload:{from:F.fecha(2),to:F.fecha(-4),hist:[]}}));app.ajuste();expect(valor(app,"descarga")).toMatch(/^Hasta el \d+\/\d+$/);app.sembrar(F.dueno);});
    test("la fila entera mueve su interruptor, y una vez: también con el toque en el propio interruptor",app=>{
      app.sembrar(F.dueno);app.ajuste();const t=()=>app.$("#wakeTog").getAttribute("aria-checked"),n=app.$(".ajfila:has(#wakeTog) .n");
      expect(t()).toBe("true");n.click();expect([t(),app.leer("rp_prefs").keepAwake]).toEqual(["false",false]);app.$("#wakeTog i").click();expect([t(),app.leer("rp_prefs").keepAwake]).toEqual(["true",true]);
      app.ajuste("grupos");app.$("#setGrupos .ajfila .n").click();expect(app.$("#setGrupos .toggle").getAttribute("aria-checked")).toBe("false");app.sembrar(F.dueno);});
    /* para el asistente (HU-92): se guarda desde cualquier pantalla */
    test("PON guarda cada ajuste con otra pantalla delante, sin pintar Ajustes, y no acepta lo que no existe",async app=>{
      app.sembrar({rp_prefs:{goal:"masa",material:"gimnasio"}});app.ajuste();tab(app,"home");const N0=app.w.Notification,N=function(){};N.permission="granted";N.requestPermission=()=>Promise.resolve(N.permission);
      app.w.Notification=N;const P=()=>app.leer("rp_prefs"),html=app.$("#setBody").innerHTML,ev=c=>app.ev("PON."+c);
      try{expect([ev("objetivo('salud')"),P().goal]).toEqual([true,"salud"]);
        expect([ev("material('casa')"),P().material,P().equipo]).toEqual([true,"casa",app.ev("EQ_CASA")]);
        expect([ev("aparatos(['wall','mancuerna'])"),P().equipo]).toEqual([true,["mancuerna","wall"]]);
        expect([ev("mancuernas([3,1.25,3])"),P().pesosDB]).toEqual([true,[1.25,3]]);expect([ev("mancuernas([])"),"pesosDB" in P()]).toEqual([true,false]);
        expect([ev("grupo('Gimnasio',false)"),P().grupos]).toEqual([true,["Postura","Cuello y rostro","Casa"]]);expect([ev("grupo('Gimnasio',true)"),"grupos" in P()]).toEqual([true,false]);
        expect([ev("pantalla(false)"),P().keepAwake,ev("sonido('nada')"),P().sound]).toEqual([true,false,true,"nada"]);
        expect([ev("cuerpo('m')"),P().cuerpo]).toEqual([true,"m"]);
        expect([ev("tema('dark')"),app.leer("rp_theme"),app.doc.documentElement.getAttribute("data-theme")]).toEqual([true,"dark","dark"]);
        expect([await ev("avisoDescanso(true)"),P().restNotify]).toEqual([true,true]);
        expect([await ev("recordatorios({enabled:true,times:['19:30','07:00','07:00']})"),app.leer("rp_rem")]).toEqual([true,{enabled:true,times:["07:00","19:30"],mode:"plan"}]);
        /* sin permiso no se queda encendido, y lo dice */
        N.permission="denied";const r=app.leer("rp_rem");expect([await ev("avisoDescanso(true)"),P().restNotify,await ev("recordatorios({enabled:true})"),app.leer("rp_rem")]).toEqual([false,false,false,r]);
        const f=app.foto();for(const c of ["objetivo('otro')","material('')","aparatos(['nave'])","aparatos(['constructor'])","aparatos('barra')","mancuernas(['3'])","mancuernas([-1])","grupo('Otro',true)","sonido('alto')","sonido('constructor')","tema('rosa')","cuerpo('x')",
          "recordatorios({times:['25:00']})","recordatorios({times:'07:00'})","recordatorios({mode:'x'})"])expect([c,await ev(c)]).toEqual([c,false]);
        /* el ultimo grupo no se apaga */
        expect(app.foto()).toEqual(f);app.w.prefSet("grupos",["Casa"]);expect([ev("grupo('Casa',false)"),P().grupos]).toEqual([false,["Casa"]]);
        expect([app.activa(),app.$("#setBody").innerHTML===html]).toEqual(["home",true]);
        /* y al entrar, la lista ya lo dice */
        app.ajuste();expect([valor(app,"objetivo"),valor(app,"sonido")]).toEqual(["Salud y mantenimiento","Nada"]);
      }finally{app.w.Notification=N0;app.w.applyTheme("auto");app.sembrar(F.dueno);tab(app,"home");}});
    test("PON con el teléfono lleno devuelve false, y la pantalla lo dice y no cambia",app=>{
      app.sembrar(F.dueno);app.ajuste("objetivo");const S=app.w.Storage.prototype,o=S.setItem,f=app.foto();
      S.setItem=()=>{throw new app.w.DOMException("sin espacio","QuotaExceededError");};
      try{["objetivo('salud')","material('casa')","mancuernas([2])","grupo('Casa',false)","sonido('nada')"].forEach(c=>expect([c,app.ev("PON."+c)]).toEqual([c,false]));
        app.$$("#setBody .bvopt")[1].click();}finally{S.setItem=o;}
      expect(app.texto("#toast")).toContain("No cupo");expect(app.foto()).toEqual(f);expect(app.$$("#setBody .bvopt").map(b=>b.getAttribute("aria-pressed"))).toEqual(["true","false"]);});
  });

  /* ---- 2 · enlaces a lo que falta ---- */
  const falta=app=>app.$$("#todayCard .falta").map(txt);
  const GIM={goal:"masa",material:"gimnasio"};
  /* HU-108: la hoja de los dias va encima de la semana, con el foco en su titulo; al cerrarla, en hoy */
  const cierraDias=async app=>{const t=app.$("#planTitle");expect([app.$("#planov").classList.contains("show"),txt(t),app.doc.activeElement===t]).toEqual([true,"¿Qué días entrenas?",true]);
    await app.espera(30);app.w.closePlan();await app.hasta(()=>app.doc.activeElement===app.$("#weekCard .day.on"),1000,"el foco en hoy");};
  escenario("Mapa · enlaces a lo que falta",F.vacio,()=>{
    test("sin ningún día puesto, la tarjeta de hoy lleva en un toque a «Tu semana» con «¿Qué días entrenas?» encima; al cerrarla, hoy enfocado",async app=>{
      await telefono(app,320,568);
      try{pon(app,{rp_prefs:GIM});expect(falta(app)).toEqual(["Poner tu semana"]);
        const antes=app.foto(),m=anota(app,false);
        try{app.$("#todayCard .falta").click();}finally{m.fin();}
        expect(app.activa()).toBe("home");expect(m.l).toEqual(["smooth"]);
        expect(app.$$("#weekCard .day").every(d=>seVe(app,d))).toBe(true);
        await cierraDias(app);expect(app.foto()).toEqual(antes);
      }finally{deVuelta(app);}});
    test("sin día puesto hoy ni material elegido, abre «Material y pesos» de Ajustes; el atrás vuelve a Inicio",async app=>{
      await telefono(app,320,568);
      try{pon(app,{rp_prefs:{goal:"masa"}});expect(falta(app)).toEqual(["Elegir casa o gimnasio"]);
        app.$("#todayCard .falta").click();expect(app.activa()).toBe("settings");
        const t=app.$("#setBar h1");expect([txt(t),app.doc.activeElement===t]).toEqual(["Material y pesos",true]);
        expect(seVe(app,t)).toBe(true);expect(app.$$("#setBody .bvopt .bvn").map(txt)).toEqual(["Gimnasio","En casa"]);expect(app.$$("#setBody .bvopt").every(b=>seVe(app,b))).toBe(true);
        expect(app.$('#nav .tab[data-v="settings"]').getAttribute("aria-current")).toBe("page");
        app.w.history.back();await app.hasta(()=>app.activa()==="home",3000,"volver a Inicio");
      }finally{deVuelta(app);}});
    test("elegido el material pide la semana y, con un día puesto, ya no falta nada",app=>{
      pon(app,{rp_prefs:{goal:"masa"}});app.w.setMaterialPref("casa");app.w.renderHome();
      expect(falta(app)).toEqual(["Poner tu semana"]);
      app.w.openPlan(app.w.todayDow());app.w.setPlan("salud_fuerza_a");expect(falta(app)).toEqual([]);});
    test("no sale con el plan de hoy puesto, en descanso ni con una rutina en curso",app=>{
      const plan=v=>{const p=[null,null,null,null,null,null,null];p[app.w.todayDow()]=v;return p;};
      pon(app,{rp_plan:plan("gym_empuje")});expect(falta(app)).toEqual([]);
      pon(app,{rp_plan:plan("rest")});expect(falta(app)).toEqual([]);
      pon(app,F.aMedias());expect(app.texto("#todayCard .kick")).toBe("En curso");expect(falta(app)).toEqual([]);});
    test("ningún enlace de la tarjeta repite a otro, en ninguno de sus estados",app=>{
      const plan=v=>{const p=[null,null,null,null,null,null,null];p[app.w.todayDow()]=v;return p;},hecha=()=>{
        const d=F.momento(0,9,0);return [{key:"gym_empuje",name:"Empuje",iso:d.toISOString(),day:"",date:F.fecha(0).split("-").reverse().join("/"),time:"09:00"}];};
      const esp=[[{rp_prefs:GIM},["Empezar","Ver ejercicios","Otra rutina hoy","Poner tu semana"]],
        [{rp_prefs:{goal:"masa"}},["Empezar","Ver ejercicios","Otra rutina hoy","Elegir casa o gimnasio"]],
        [{rp_prefs:{goal:"masa"},rp_hoy:{date:app.w.today(),key:"gym_tiron"}},["Empezar","Ver ejercicios","Otra rutina hoy","Poner tu semana"]],
        [{rp_plan:plan("gym_empuje")},["Empezar","Ver ejercicios","Otra rutina hoy"]],
        [{rp_plan:plan("rest")},["Entrenar igual","Ver ejercicios","Otra rutina hoy"]],
        [{rp_prefs:GIM,rp_history:hecha()},["Hacer otra rutina","Poner tu semana"]]];
      esp.forEach(([d,textos])=>{pon(app,d);const b=app.$$("#todayCard button");
        expect(b.map(txt)).toEqual(textos);
        expect(new Set(b.map(x=>x.getAttribute("onclick"))).size).toBe(b.length);});});
    test("el enlace de la tarjeta mide 44 px o más y no pisa «Empezar»",async app=>{
      for(const pct of [100,130]){await telefono(app,320,568,pct);
        try{pon(app,{rp_prefs:{goal:"masa"}});app.quieto();const b=app.$("#todayCard .falta").getBoundingClientRect(),
            go=app.$("#todayCard .today-go").getBoundingClientRect(),c=app.$("#todayCard .today").getBoundingClientRect();
          expect(b.height>=44).toBe(true);expect(b.top>=go.bottom).toBe(true);expect(b.bottom<=c.bottom+1).toBe(true);
        }finally{deVuelta(app);}}});
    test("Progreso: «Poner tu semana» deja la semana entera a la vista, también desde el fondo de la página",async app=>{
      await telefono(app,320,568);
      try{pon(app,{rp_prefs:GIM});tab(app,"progress");app.w.scrollTo(0,9999);
        app.$$("#progBody button").find(b=>txt(b)==="Poner tu semana").click();
        expect(app.activa()).toBe("home");expect(app.$$("#weekCard .day").every(d=>seVe(app,d))).toBe(true);
        await cierraDias(app);
      }finally{deVuelta(app);}});
    test("con menos movimiento pedido, ningún enlace desliza la página; entre pestañas el salto es seco",app=>{
      const pulsa=(b,reducido)=>{const m=anota(app,reducido);try{b.click();}finally{m.fin();}return m.l;};
      pon(app,{rp_prefs:GIM});expect(pulsa(app.$("#todayCard .falta"),true)).toEqual(["auto"]);
      [true,false].forEach(r=>{pon(app,{rp_prefs:GIM});tab(app,"progress");expect(pulsa(app.$$("#progBody button").find(b=>txt(b)==="Poner tu semana"),r)).toEqual(["auto"]);
        /* un tema de Ajustes se abre por arriba: no hay a donde desplazarse */
        pon(app,{rp_prefs:{goal:"masa"}});app.w.scrollTo(0,400);expect(pulsa(app.$("#todayCard .falta"),r)).toEqual([]);expect([app.activa(),app.w.scrollY]).toEqual(["settings",0]);});
      const m=anota(app,true);try{tab(app,"history");app.w.calPick(app.w.today());}finally{m.fin();}
      expect(m.l).toEqual(["auto"]);});
  });

  /* ---- 3 · el dia del calendario ---- */
  const HOY="2026-10-28T12:00:00Z";   /* miercoles */
  escenario("Mapa · el día del calendario",()=>Pruebas.conReloj("UTC",HOY,F.dueno),()=>{
    const enOctubre=(app,fn)=>app.enZona("UTC",async()=>{app.ev("calY=null;calM=null;calSel=null");tab(app,"history");
      try{await fn();}finally{app.ev("calY=null;calM=null;calSel=null");}},HOY);
    test("el título dice el día de la semana y el mes; de otro año, también el año",app=>enOctubre(app,()=>{
      const t=d=>{app.w.calPick(d);return txt(app.$("#calDay .cdt"));};
      expect(txt(app.$("#calDay .cdt"))).toBe("Miércoles 28 de octubre");
      expect(t("2026-10-27")).toBe("Martes 27 de octubre");expect(t("2026-10-01")).toBe("Jueves 1 de octubre");
      expect(t("2026-08-09")).toBe("Domingo 9 de agosto");expect(t("2025-10-28")).toBe("Martes 28 de octubre de 2025");}));
    test("y se lee así, sin pasarlo a mayúsculas",app=>enOctubre(app,()=>{
      expect(app.w.getComputedStyle(app.$("#calDay .cdt")).textTransform).toBe("none");}));
    test("la hoja de registrar nombra el mismo día",app=>enOctubre(app,()=>{
      app.w.calPick("2026-10-27");app.w.openCalLog();expect(txt(app.$("#planTitle"))).toBe("Registrar el martes 27 de octubre");
      app.$("#planov").classList.remove("show");
      app.w.calPick("2026-10-28");app.w.openCalLog();expect(txt(app.$("#planTitle"))).toBe("Registrar hoy");
      app.$("#planov").classList.remove("show");}));
    test("el mes empieza en mayúscula en el resumen y en el calendario",app=>enOctubre(app,()=>{
      expect(txt(app.$("#histBody .calsum"))).toMatch(/^Octubre: \d+ entrenos/);
      expect(txt(app.$("#histBody .calhead .m"))).toBe("Octubre 2026");
      app.w.calShift(-1);expect(txt(app.$("#histBody .calhead .m"))).toBe("Septiembre 2026");}));
    [[320,568,100],[320,568,130],[390,844,100]].forEach(([an,al,pct])=>
      test("tocar un día deja su detalle a la vista, "+an+"×"+al+" al "+pct+" %",app=>enOctubre(app,async()=>{
        await telefono(app,an,al,pct);const m=anota(app,false);
        try{const dias=Array.from(new Set(app.leer("rp_history").map(h=>h.date.split("/").reverse().join("-")))).filter(d=>d.slice(0,7)==="2026-10");
          expect(dias.length>5).toBe(true);
          dias.concat("2026-10-04").forEach(d=>{app.w.scrollTo(0,0);m.l.length=0;
            app.$$("#histBody .calcell").find(c=>c.getAttribute("onclick")==="calPick('"+d+"')").click();
            expect(m.l).toEqual(["smooth"]);
            const det=app.$("#calDay"),r=det.getBoundingClientRect(),alto=suelo(app);
            expect(seVe(app,app.$("#calDay .caldayhead"))).toBe(true);
            /* entero si cabe; si no, desde su titulo */
            if(r.height<alto-60)expect(r.bottom<=alto+1).toBe(true);else expect(r.top<60).toBe(true);
            const s=app.$("#calDay .dayblock .hitem");if(s)expect(seVe(app,s)).toBe(true);});
        }finally{m.fin();deVuelta(app);}})));
    test("solo se desplaza al tocar un día: abrir Calendario y cambiar de mes no mueven la página",app=>enOctubre(app,()=>{
      const m=anota(app,false);try{app.w.renderHistory();app.w.calShift(-1);app.w.calShift(1);expect(m.l).toEqual([]);}finally{m.fin();}}));
  });
  /* con la animacion de verdad: el recorrido acaba en el detalle. Con el reloj
     virtual de run.py el navegador puede no pintarla: va con el de verdad */
  escenario("Mapa · el desplazamiento de verdad",F.dueno,()=>{
    test.pintado("el detalle acaba a la vista al soltar el dedo y esperar",async app=>{
      await telefono(app,320,568);
      try{tab(app,"history");const c=app.$("#histBody .calcell.istoday");c.click();
        await app.hasta(()=>seVe(app,app.$("#calDay")),12000,"el detalle a la vista");
      }finally{deVuelta(app);}});
  });

  /* ---- 4 · «Cerrar» al final de las hojas ---- */
  escenario("Mapa · «Cerrar» al final de las hojas",()=>({rp_prefs:GIM}),()=>{
    const HOJAS=[["plan",app=>app.w.openPlan(2),"#planov"],["cambio de ejercicio",app=>app.w.openSwap("gym_empuje","cruce_poleas"),"#swapov"],
      ["registro del calendario",app=>{tab(app,"history");app.w.calPick(app.w.today());app.w.openCalLog();},"#planov"],
      ["agregar ejercicio",app=>app.w.openAddEx("gym_empuje"),"#swapov"]];
    const salida=(app,ov)=>app.$$(ov+" .ovcard button").filter(b=>b.getClientRects().length&&txt(b)==="Cerrar");
    HOJAS.forEach(([nombre,abre,ov])=>{
      test("hoja de "+nombre+": un «Cerrar» de 48 px o más, siempre a la vista abajo y sin tapar la última opción",async app=>{
        for(const [an,pct] of [[320,100],[320,130],[390,100]]){await telefono(app,an,568,pct);
          try{pon(app,{rp_prefs:GIM});if(ov==="#swapov")app.w.openRoutine("gym_empuje");abre(app);app.quieto();
            const card=app.$(ov+" .ovcard"),c=salida(app,ov);expect(c.length).toBe(1);
            const mide=()=>c[0].getBoundingClientRect();
            /* con lo plegado a la vista: es cuando mas larga es */
            app.$$(ov+" details").forEach(d=>{d.open=true;});
            [0,1e5].forEach(y=>{card.scrollTop=y;const r=mide();
              expect(r.height>=48).toBe(true);expect(r.width>=200).toBe(true);
              expect(r.bottom<=app.w.innerHeight).toBe(true);expect(r.top>app.w.innerHeight/2).toBe(true);
              expect(app.doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===c[0]).toBe(true);});
            /* al final de la lista, la ultima opcion queda por encima */
            const op=app.$$(ov+" .planopt"),u=op[op.length-1];
            expect(u.getBoundingClientRect().bottom<=mide().top+1).toBe(true);
            /* es el ultimo control de la hoja */
            const m=card.querySelectorAll(MANDOS);expect(m[m.length-1]===c[0]).toBe(true);
          }finally{app.$(ov).classList.remove("show");deVuelta(app);}}});
      test("hoja de "+nombre+": «Cerrar» la cierra sin cambiar nada",async app=>{
        pon(app,{rp_prefs:GIM});if(ov==="#swapov")app.w.openRoutine("gym_empuje");
        const antes=app.foto();abre(app);app.ev("sordoT=-Infinity");salida(app,ov)[0].click();
        await app.hasta(()=>!app.$(ov).classList.contains("show"),3000,"la hoja cerrada");
        expect(app.foto()).toEqual(antes);});});
    test("la de conflicto lleva «Cerrar» (sus dos botones hacen algo) y no cambia nada; restaurar una copia ya trae su salida",async app=>{
      pon(app,F.aMedias());app.w.openRoutine("gym_tiron");const antes=app.foto();app.w.startRoutine();
      expect(app.texto("#planTitle")).toContain("a medias");expect(salida(app,"#planov").length).toBe(1);
      await Pruebas.tiempoReal(async()=>{salida(app,"#planov")[0].click();
        await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"la hoja cerrada");});
      expect([app.activa(),app.ev("curRoutine")]).toEqual(["routine","gym_tiron"]);expect(app.foto()).toEqual(antes);
      app.ev('copia={rp_history:"[]"}');app.w.openImport();expect(salida(app,"#planov").length).toBe(0);
      expect(app.$$("#planBody .btn.sec").map(txt)).toEqual(["Conservar lo de este teléfono"]);
      app.ev("copia=null");app.$("#planov").classList.remove("show");
      app.reiniciarMemoria();});
  });

  /* ---- 5 · textos ---- */
  const VETADO=/GitHub|localStorage|\bUltim[oa]s?\b|\b(?:Biceps|Triceps|Cuadriceps|Gluteo|Mandibula|Maquina|escapula|elastica|metabolico)\b/;
  escenario("Mapa · textos que se entienden",F.dueno,()=>{
    /* el codigo sin comentarios, sin las llamadas a localStorage y sin las
       direcciones de los creditos: lo que queda es lo que se pinta o se dice */
    test("en el código, ningún texto dice «GitHub», «localStorage» ni «Ultima» sin tilde, ni los músculos y aparatos sin la suya",async()=>{
      for(const a of ["index.html","sw.js","manifest.webmanifest"]){
        const s=(await (a==="index.html"?Pruebas.fuente():fetch("../"+a,{cache:"no-store"}).then(r=>r.text()))).replace(/\/\*[\s\S]*?\*\//g,"").replace(/<!--[\s\S]*?-->/g,"")
          .replace(/Object\.keys\(localStorage\)|\blocalStorage\./g,"").replace(/https:\/\/[^"'\s]+/g,"");
        const m=s.match(VETADO);expect(m?a+": …"+s.slice(Math.max(0,m.index-60),m.index+40)+"…":"").toBe("");}});
    test("en pantalla, tampoco, en ninguna pestaña, rutina, guiado ni hoja",app=>{
      const mal=[],mira=que=>{const t=app.doc.body.innerText;const m=t.match(VETADO);if(m)mal.push(que+": "+m[0]);};
      ["home","history","progress","settings"].forEach(v=>{tab(app,v);if(v==="progress")["ejercicios","cuerpo","resumen"].forEach(q=>{app.progreso(q).querySelectorAll("details").forEach(d=>{d.open=true;});mira(v+", "+q);});else mira(v);});
      app.w.openPlan(0);mira("plan");app.$("#planov").classList.remove("show");
      app.w.openRoutine("gym_tiron");mira("rutina");app.w.startRoutine("jalon_pecho");mira("guiado");
      app.ev("stepi=steps.length-1");expect(app.w.nextStepLabel()).toBe("Última serie");
      app.reiniciarMemoria();tab(app,"home");expect(mal).toEqual([]);});
    test("Ajustes habla de «este teléfono» y no de exportar, dispositivos ni segundo plano",app=>{
      let todo="";porTema(app,(s,t)=>{todo+=t;expect([s,t.length>60]).toEqual([s,true]);
        expect([s,(t.match(/dispositivo|segundo plano|modo guiado|[Ee]xporta|[Ii]mporta/)||[""])[0]]).toEqual([s,""]);});
      expect(todo).toContain("Todo se guarda en este teléfono");
      expect(todo).toContain("Versión instalada: "+app.ev("VERSION"));
      app.w.__respuestaConfirm=false;const n=app.w.__dialogos.length;app.w.wipe();
      expect(JSON.stringify(app.w.__dialogos.slice(n))).not.toMatch(/dispositivo|[Ee]xporta/);});
    test("ningún nombre global se declara dos veces: la segunda función pisaría a la primera sin avisar",async()=>{
      const s=(await Pruebas.fuente()).replace(/\/\*[\s\S]*?\*\//g,"");
      const n=[...s.matchAll(/^(?:async )?(?:function\*?|const|let|var|class) +([\w$]+)/gm)].map(m=>m[1]);
      expect(n.length).toBeGreaterThan(500);expect(n.filter((x,i)=>n.indexOf(x)!==i)).toEqual([]);});
    test("en Ajustes, elegir una opción no pierde el foco, y el aviso del descanso no promete vibrar",app=>{
      app.ajuste("sonido");const b=()=>app.$$("#setBody button").filter(x=>/^setSonidoPref/.test(x.getAttribute("onclick")||""));
      expect(b().length).toBe(3);
      for(const i of [1,2,0]){const x=b()[i],n=txt(x);x.focus();x.click();
        expect([n,x.isConnected]).toEqual([n,false]);expect(app.doc.activeElement).toBe(b()[i]);expect(txt(app.doc.activeElement)).toBe(n);}
      app.ajuste();expect(txt(app.$("#restTog").parentNode)).not.toMatch(/vibra/);
      app.doc.activeElement.blur();tab(app,"home");});
    test("la copia se llama igual en toda la app: «Hacer copia» y «Restaurar una copia»",async app=>{
      const s=(await Pruebas.fuente()).replace(/\/\*[\s\S]*?\*\//g,"").replace(/<!--[\s\S]*?-->/g,"");
      expect(s.match(/\b(?:[Ii]mporta(?:r|rl[ao]|d[ao]s?)|[Ee]xporta(?:r|d[ao]s?)?|[Ii]mportó|[Ee]xportó)\b/g)||[]).toEqual([]);
      const botones=sel=>app.$$(sel+" button").map(txt).filter(t=>/copia/i.test(t));
      app.ajuste("datos");expect(botones("#setBody")).toEqual(["Hacer copia","Restaurar una copia"]);
      app.ev('copia={rp_history:"[]"}');app.w.openImport();
      expect(txt(app.$("#planTitle"))).toBe("Restaurar una copia");
      expect(app.$$("#planBody button").map(txt)).toEqual(["Reemplazar con la copia","Conservar lo de este teléfono"]);
      app.ev("copia=null");app.$("#planov").classList.remove("show");});
    test("la leyenda tiene dos entradas de dos colores, y los puntos de los días usan solo esos",app=>{
      const h=[],d=F.momento(0,9,0);[["postura_completa",0],["cuello_rostro",1],["gym_empuje",2]].forEach(([k,n])=>
        h.push({key:k,name:app.ev("ROUTINES")[k].name,iso:new Date(d.getTime()+n*36e5).toISOString(),day:"",date:F.fecha(0).split("-").reverse().join("/"),time:"09:00"}));
      app.sembrar({rp_history:h});app.ev("calY=null;calM=null;calSel=null");tab(app,"history");
      const color=el=>app.w.getComputedStyle(el).backgroundColor,l=app.$$("#histBody .callegend span");
      expect(l.map(txt)).toEqual(["Postura y cuello","Fuerza"]);
      const cs=l.map(x=>color(x.querySelector(".cdot")));expect(cs[0]===cs[1]).toBe(false);
      expect(app.$$("#histBody .calcell.istoday .cdot").map(color)).toEqual(cs);
      app.sembrar(F.dueno);app.ev("calY=null;calM=null;calSel=null");});
  });

  /* ---- 6 · DISENO.md dice lo que hay ---- */
  escenario("Mapa · DISENO.md refleja el estado real",F.vacio,()=>{
    let doc=null;const lee=async a=>fetch("../"+a,{cache:"no-store"}).then(r=>r.text());
    /* §n entera, sin su titulo */
    const parte=n=>{const i=doc.search(new RegExp("^## "+n+"\\. ","m")),r=doc.slice(i+4),f=r.search(/^## /m);return f<0?r:r.slice(0,f);};
    const sub=(n,t)=>{const p=parte(n),i=p.indexOf("### "+t),r=p.slice(i+4),f=r.search(/^### /m);if(i<0)throw new Error("falta "+t);return f<0?r:r.slice(0,f);};
    test("§8 Ajustes nombra las secciones que se pintan, en su orden",async app=>{
      doc=await lee("DISENO.md");app.ajuste();const t=sub(8,"Ajustes").toLowerCase();
      expect(secciones(app)).toEqual(SECCIONES);const pos=secciones(app).map(s=>t.indexOf(s.toLowerCase()));
      expect(pos.every(p=>p>=0)).toBe(true);expect(pos).toEqual(pos.slice().sort((a,b)=>a-b));});
    test("§1 a §9 hablan de cobalto, no de verde",async()=>{
      doc=await lee("DISENO.md");const l=[];for(let n=1;n<=9;n++)parte(n).split("\n").forEach(x=>{if(/\bverdes?\b/i.test(x))l.push("§"+n+": "+x.slice(0,90));});
      expect(l).toEqual([]);expect(sub(2,"Regla de los dos tonos")).toContain("cobalto");});
    test("§10 da el número de confirm() que hay en el código",async()=>{
      doc=await lee("DISENO.md");const s=(await Pruebas.fuente()).replace(/\/\*[\s\S]*?\*\//g,""),n=(s.match(/\bconfirm\(/g)||[]).length;
      expect(parte(10)).toContain("**"+n+"** `confirm()`");});
    test("§2 cuenta las dos familias visuales y el caso de Equilibrio",async()=>{
      doc=await lee("DISENO.md");const t=sub(2,"Familias de rutina");
      expect(t).toContain("«Postura y cuello · Fuerza»");expect(t).toContain("Equilibrio");});
  });
})();
