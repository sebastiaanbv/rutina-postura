/* HU-128: «La acción a la vista, y los días pasados se completan». El pie de las hojas que
   piden una acción; completar un día que ya tiene series; las casillas de la serie; alargar el
   descanso; «¿Menos tiempo?»; el aviso al crear un ejercicio; y deshacer la semana armada. */
(function(){
  const F=Fixtures,E="gym_empuje",T="gym_tiron",P="gym_pierna",A="salud_fuerza_a",PB="press_banca_db";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const siembra=(app,D)=>{app.reiniciarMemoria();const d=typeof D==="function"?D():D;app.sembrar(d);app.w.mergeCustom();return d;};
  const oye=app=>app.ev("sordoT=hojaT=pintadoT=barraT=dolorT=-Infinity;typeof entToque==='undefined'||(entToque=-Infinity)");
  const toca=(app,el)=>{if(!el)throw new Error("no está el botón");oye(app);el.focus({preventScroll:true});el.click();};
  const aCada=async(app,tam,fn)=>{const fr=app.frame.style,w0=fr.width,h0=fr.height,R=app.doc.documentElement,z=R.style.fontSize;
    try{for(const [w,h,pc] of tam){fr.width=w+"px";fr.height=h+"px";R.style.fontSize=pc+"%";await app.espera(40);await fn(w+"x"+h+" al "+pc+" %: ",w,pc);}}
    finally{fr.width=w0;fr.height=h0;R.style.fontSize=z;await app.espera(60);}};
  const cierra=async(app,id)=>{if(!app.$("#"+id).classList.contains("show"))return;oye(app);app.w.history.back();await app.hasta(()=>!app.$("#"+id).classList.contains("show"),3000,"que cierre "+id);await app.espera(30);};

  /* ---------- 1. la accion, a la vista ---------- */
  escenario("La acción a la vista (HU-128) · el pie de las hojas",F.dueno,()=>{
    const D=F.fecha(3),dueno=()=>{const d=F.dueno();delete d.rp_session;d.rp_checks={};return d;},
      ultimo=app=>{const L=app.leer("rp_logs"),id=Object.keys(L).find(x=>app.ev("EX")[x]&&app.ev("EX")[x].load===true&&(L[x][L[x].length-1].sets||[]).length>2);return [id,L[id].length-1,L[id][L[id].length-1].date];};
    /* [nombre, abrirla, la hoja, el boton] */
    const HOJAS=[
      ["armar",async app=>{app.w.openNueva();await app.w.armaAbre();},"planov",/^Armar$/],
      ["la semana armada",async app=>{app.w.openNueva();await app.w.armaAbre();oye(app);app.w.arHaz();},"planov",/^Aplicar$/],
      ["más corta",async app=>{await app.w.entCarga();app.w.openRoutine(E);app.w.openEditor(E);app.w.openCorta(E);},"planov",/^Aplicar$/],
      ["nueva rutina",async app=>{app.w.openNueva();},"planov",/^Crear$/],
      ["los días",async app=>{app.w.pideSemana();},"planov",/^Listo$/],
      ["ordenar",async app=>{app.w.openRoutine(E);const l=app.w.puestosFijos(E);app.w.mueveEnRutina(E,l[l.length-1].id,l.filter(x=>x.w).length,{});app.w.openEditor(E);app.w.verOrden(E);},"planov",/^Ordenar$/],
      ["una actividad",async app=>{app.w.show("history");app.w.calPick(D);app.w.openActLog();},"planov",/^Guardar$/],
      ["corregir series",async app=>{const [id,i,f]=ultimo(app);app.w.show("history");app.w.calPick(f);app.w.openSetEdit(id,i);},"planov",/^Guardar corrección$/],
      ["añadir series",async app=>{const h=app.leer("rp_history");h.unshift({key:P,name:"Pierna",iso:new Date(D+"T12:00:00").toISOString(),day:"",date:D.split("-").reverse().join("/"),time:"",manual:true,mid:5});app.w.jset("rp_history",h);
        app.w.show("history");app.w.calPick(D);await app.w.manoAbre(P,5);},"planov",/^Guardar \d+ ejercicios$/],
      ["crear un ejercicio",async app=>{app.w.openRoutine(E);app.w.openAddEx(E);app.w.openCustomForm(E);await app.w.bibCarga();},"swapov",/^Crear y agregar a la rutina$/],
      ["finalizar",async app=>{const l=app.w.effList(E),t=F.inicio(20);app.reiniciarMemoria();app.sembrar(Object.assign(dueno(),{rp_session:{v:1,key:E,date:F.fecha(0),startedAt:t,lastAt:t+6e5,stepi:3,src:"guided",log:l.filter(x=>app.ev("EX")[x].load===true).reduce((o,x)=>{o[x]=[0,1,2,3].map(i=>({w:20,reps:10,t:t+i}));return o;},{})}}));app.w.openRoutine(E);app.w.openFinish();},"finov",/^Finalizar y guardar$/]];
    test.pintado("en las once hojas que piden una acción, su botón y la × se ven desde cualquier altura, y «Cerrar» no ocupa su sitio",async app=>{
      const mal=[];await aCada(app,[[360,740,130],[320,640,200],[844,390,100],[1440,900,100]],async q=>{for(const [n,abre,id,re] of HOJAS){siembra(app,dueno());app.w.show("home");oye(app);await abre(app);await app.espera(30);app.quieto();
          const h=app.$("#"+id),c=h.querySelector(".ovcard"),b=[...h.querySelectorAll(".btn")].find(x=>re.test(txt(x))),x=h.querySelector(".ovhead .x"),pie=h.querySelector(".ovpie");
          if(!b){mal.push(q+n+": no está el botón");await cierra(app,id);continue;}
          const ve=e=>{const r=e.getBoundingClientRect(),k=c.getBoundingClientRect(),en=app.doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.height>=39.5&&r.top>=k.top-1&&r.bottom<=k.bottom+1&&!!en&&e.contains(en);};
          for(const [t,y] of [["arriba",0],["a la mitad",.5],["abajo",1]]){c.scrollTop=y*(c.scrollHeight-c.clientHeight);if(!ve(b)&&!(y===1&&n==="finalizar"))mal.push(q+n+", "+t+": no se ve «"+txt(b)+"»");if(!ve(x))mal.push(q+n+", "+t+": no se ve la ×");}
          if(pie&&pie.offsetParent)mal.push(q+n+": sigue «Cerrar»");if(c.scrollWidth>c.clientWidth+1)mal.push(q+n+": desborda");
          /* lo que se toca entre la cabecera y el pie: al menos un tercio de la hoja */
          const alto=b.closest(".ordpie")?b.closest(".ordpie").getBoundingClientRect().height:0,cab=h.querySelector(".ovhead").getBoundingClientRect().height;if(c.scrollHeight>c.clientHeight+1&&c.clientHeight-alto-cab<c.clientHeight/3)mal.push(q+n+": quedan "+Math.round(c.clientHeight-alto-cab)+" de "+c.clientHeight);
          await cierra(app,id);}});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
    test("la que solo se mira o guarda al tocar sigue con «Cerrar» abajo, y la semana ya aplicada también",async app=>{
      const pie=()=>{const e=app.$("#planov .ovpie");return !!e.offsetParent;};
      siembra(app,dueno());const [id]=ultimo(app),b=app.doc.createElement("div");b.dataset.ex=id;app.w.openFicha(b);expect(pie()).toBe(true);await cierra(app,"planov");
      app.w.openHoy();expect(pie()).toBe(true);await cierra(app,"planov");
      app.w.openNueva();await app.w.armaAbre();expect(pie()).toBe(false);oye(app);app.w.arHaz();expect(pie()).toBe(false);
      toca(app,app.$("#arCard .acc .btn"));await app.hasta(()=>app.$("#arCard .entest"),3000,"que quede hecho");expect(txt(app.$("#arCard .entest"))).toContain("Hecho");expect(pie()).toBe(true);await cierra(app,"planov");app.reiniciarMemoria();app.sembrar({});});
    test.pintado("se aplica sin bajar a leerlo todo, y lo que queda a la vista es «Hecho» con su Deshacer",async app=>{
      await aCada(app,[[360,740,130]],async()=>{siembra(app,dueno());app.w.show("home");app.w.openNueva();await app.w.armaAbre();oye(app);app.w.arHaz();await app.espera(30);app.quieto();const c=app.$("#planov .ovcard");c.scrollTop=0;expect(c.scrollHeight>c.clientHeight*1.5).toBe(true);
        toca(app,app.$("#arCard .acc .btn"));await app.hasta(()=>app.$("#arCard .entest"),3000,"que quede hecho");await app.espera(60);
        const r=app.$("#arCard .entest").getBoundingClientRect(),p=app.$("#planov .ovpie").getBoundingClientRect(),k=c.getBoundingClientRect();expect([r.top>=k.top,r.bottom<=p.top+1]).toEqual([true,true]);await cierra(app,"planov");});
      app.reiniciarMemoria();app.sembrar({});});
    test.pintado("si no se puede, el porqué sale pegado al botón, no al final de la hoja",async app=>{
      await aCada(app,[[360,740,130]],async()=>{siembra(app,dueno());const h=app.leer("rp_history");h.unshift({key:P,name:"Pierna",iso:new Date(D+"T12:00:00").toISOString(),day:"",date:D.split("-").reverse().join("/"),time:"",manual:true,mid:5});app.w.jset("rp_history",h);
        app.w.show("history");app.w.calPick(D);await app.w.manoAbre(P,5);app.quieto();const c=app.$("#planov .ovcard");
        app.$$("#manoL .mano").forEach(e=>{e.dataset.on=0;});app.w.manoPinta();c.scrollTop=0;toca(app,app.$("#manoGo"));
        const e=app.$("#manoErr"),r=e.getBoundingClientRect(),b=app.$("#manoGo").getBoundingClientRect();expect(txt(e)).toBe("Toca al menos un ejercicio de los que hiciste.");
        expect([r.height>0,r.bottom<=b.top+1,b.top-r.bottom<20,b.bottom<=c.getBoundingClientRect().bottom+1]).toEqual([true,true,true,true]);await cierra(app,"planov");
        /* y al armar, con lo que no se puede */
        app.w.openNueva();await app.w.armaAbre();const f=app.w.arArma;try{app.w.arArma=()=>({e:"Con lo que no haces no queda con qué armarla."});oye(app);app.w.arHaz();}finally{app.w.arArma=f;}
        const m=app.$("#planBody .caveatbox"),q=m.getBoundingClientRect(),k=c.getBoundingClientRect();expect([txt(m),q.top>=k.top,q.bottom<=k.bottom]).toEqual(["Con lo que no haces no queda con qué armarla.",true,true]);await cierra(app,"planov");});
      app.reiniciarMemoria();app.sembrar({});});
  });
})();
