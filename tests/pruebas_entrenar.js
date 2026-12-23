/* HU-83 · Entrenar con menos ruido, y HU-84 · Inicio y pantalla completa.
   La serie cabe en una pantalla de telefono con su figura, UNA linea de ayuda y
   el boton bajo el pulgar; todo lo demas esta en la hoja «Más». Inicio dice que
   toca hoy y como va la semana, y lo demas va plegado. En pantallas anchas se
   usa el ancho. Lo que dicen los controles de «Más» lo prueban sus historias. */
(function(){
  const F=Fixtures,K="gym_empuje",PB="press_banca_db";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const caja=e=>e.getBoundingClientRect();
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  /* la pantalla: w x h y la letra al pct %, sin barras de scroll que ocupen sitio */
  async function pantalla(app,w,h,pct){app.frame.style.width=w+"px";app.frame.style.height=h+"px";
    if(!app.doc.getElementById("sinbarras")){const st=app.doc.createElement("style");st.id="sinbarras";st.textContent="*{scrollbar-width:none}";app.doc.head.appendChild(st);}
    app.doc.documentElement.style.fontSize=!pct||pct===100?"":pct+"%";await app.espera(30);}
  function deVuelta(app){app.frame.style.width="400px";app.frame.style.height="800px";app.doc.documentElement.style.fontSize="";
    const st=app.doc.getElementById("sinbarras");if(st)st.remove();app.w.clearTimer();app.w.toastFuera();app.reiniciarMemoria();app.w.scrollTo(0,0);}
  const abre=(app,semilla,k,id)=>{app.w.clearTimer();app.reiniciarMemoria();app.sembrar(sinSesion(semilla||F.dueno));app.w.openRoutine(k||K);app.w.startRoutine(id||PB);};
  /* el juego de la madre trae una sesion a medias, que preguntaria al entrar en otra rutina */
  const sinSesion=f=>()=>{const D=typeof f==="function"?f():f;delete D.rp_session;return D;};
  const desborda=app=>app.doc.documentElement.scrollWidth-app.doc.documentElement.clientWidth;
  const sobra=app=>app.doc.documentElement.scrollHeight-app.w.innerHeight;
  /* donde esta el atras. No history.length, que a las 50 entradas de la corrida entera ya no sube */
  const donde=app=>{const s=app.w.history.state||{};return s.ov||s.v;};
  const hoja=app=>!!app.$("#masov.show");
  const enMas=(app,t)=>Array.from(app.abreMas().querySelectorAll("button")).find(b=>txt(b).indexOf(t)===0);
  /* el toque siguiente de verdad: fuera de todas las guardas de toque doble, tambien la de la serie */
  const listo=app=>{app.calma();app.ev("serieT=-Infinity");};
  /* registra por el boton y deja puesto el descanso, o el paso siguiente si no lo hay */
  const registra=async app=>{listo(app);const i=app.ev("stepi");app.$("#guided .gbtn.go").click();
    await app.hasta(()=>app.$("#guided .ring.rest")||app.ev("stepi")!==i,3000,"el descanso");app.calma();};
  const con=o=>()=>Object.assign(F.dueno(),o);

  escenario("Entrenar · la serie en una pantalla (HU-83)",F.dueno,()=>{
    [["dueño",F.dueno,["gym_empuje","gym_tiron","gym_pierna"]],["madre",F.madre,["salud_fuerza_a","salud_fuerza_b","salud_equilibrio"]]].forEach(([quien,juego,rutinas])=>
      test("a 390×844, cada paso de sus rutinas ("+quien+") cabe entero sin desplazar, con la figura a la vista y una sola línea de ayuda",async app=>{
        const mal=[];let pasos=0;
        try{await pantalla(app,390,844);
          for(const k of rutinas){abre(app,juego,k,app.w.effList(k)[0]);const n=app.ev("steps.length");
            /* los dibujos bajan uno a uno (HU-85): aqui se mide con ellos puestos */
            await Promise.all([...new Set(app.ev("steps").map(x=>app.w.figuraDe(x.id)))].filter(Boolean).map(x=>app.w.figuraLista(x)));
            for(let i=0;i<n;i++){app.ev("stepi="+i+";curW=curReps=curRir=null");app.w.renderStep();app.quieto();pasos++;
              const s=app.ev("steps[stepi]"),que=s.id+" "+s.label;
              if(sobra(app)>0)mal.push(que+": se desplaza "+sobra(app)+" px");
              const g=app.$("#guided .gver");if(!g)mal.push(que+": sin figura");
              else{const r=caja(g);if(r.height<100||r.top<0||r.bottom>app.w.innerHeight)mal.push(que+": la figura en "+Math.round(r.top)+"-"+Math.round(r.bottom));
                if(!g.querySelector(".gvf svg"))mal.push(que+": figura vacía");}
              const l=app.$$("#guided .gayuda,#guided .previo");if(l.length>1)mal.push(que+": "+l.length+" líneas de ayuda");
              if(s.kind==="count"&&s.load!=null&&l.length!==1)mal.push(que+": "+l.length+" líneas de ayuda");
              if(!app.$("#masBtn")||caja(app.$("#masBtn")).bottom>caja(app.$("#guided .gpie")).top+.5)mal.push(que+": «Más» no se ve");}}}
        finally{deVuelta(app);}
        expect(mal).toEqual([]);expect(pasos).toBeGreaterThan(40);}));

    /* HU-125: antes la figura cedia el sitio de cada serie hecha, y los − y + subian con ella */
    test("con series ya hechas sigue cabiendo: la figura no encoge, y nada se mueve bajo el dedo al registrar",async app=>{
      const mal=[];
      try{await pantalla(app,390,844);abre(app);app.quieto();const alto=[];
        for(let n=0;n<3;n++){alto.push(caja(app.$("#guided .gver")).height);
          const y=caja(app.$("#guided .logrow")).top;listo(app);app.$("#guided .gbtn.go").click();app.quieto();
          if(Math.abs(caja(app.$("#guided .logrow")).top-y)>.5)mal.push("serie "+(n+1)+": los controles se mueven al registrar");
          await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");app.calma();app.w.skipRest();app.quieto();
          if(sobra(app)>0)mal.push("con "+(n+1)+" series se desplaza "+sobra(app));}
        expect(alto).toEqual([alto[0],alto[0],alto[0]]);expect(alto[0]).toBeGreaterThan(149);}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});

    test("la línea de ayuda dice lo más importante: molestia, descarga, calentar, el porqué; con una serie hecha, la de la última vez; corrigiendo, ninguna",async app=>{
      const linea=()=>app.texto("#guided .gctl>:is(.gayuda,.previo)");
      /* sin datos: que es la primera vez, y lleva a como se hace */
      abre(app,F.vacio,"gym_tiron","jalon_pecho");expect(linea()).toBe("Primera vez: elige un peso cómodo");
      app.calma();app.$("#guided .gayuda").click();expect(app.texto("#masTitle")).toBe("Cómo se hace");await app.cierraMas();
      /* con peso de sobra para aproximar, y otra vez el porque cuando no toca */
      abre(app);app.ev("curW=40");app.w.renderStep(true);const calienta=linea();
      expect(calienta).toMatch(/^Calienta antes: [\d,]+ kg × \d+/);expect(app.masTexto(".warmup")).toContain("1×");
      app.ev("curW=4");app.w.renderStep(true);const why=app.w.suggestLoad(PB).why;expect(!!why).toBe(true);
      expect(linea()).toContain(app.w.conComa(why));
      /* una semana de descarga manda sobre calentar */
      abre(app,con({rp_deload:{from:F.fecha(1),to:F.fecha(-5)}}));expect(linea()).toMatch(/^Semana de descarga/);
      /* y la molestia, sobre todo */
      const D=F.dueno(),u=D.rp_logs[PB][D.rp_logs[PB].length-1].date;
      abre(app,con({rp_pain:{[PB]:[u]},rp_deload:{from:F.fecha(1),to:F.fecha(-5)}}));expect(linea()).toMatch(/molest/i);
      /* con una serie hecha, lo de la ultima vez para copiarlo de un toque */
      abre(app);await registra(app);app.w.skipRest();expect(linea()).toMatch(/^Serie 2 la última vez: .* · usar$/);
      /* corrigiendo, lo dice la barra y nada mas */
      app.w.guidedBack();expect(app.texto("#guided .gpie .corrige")).toContain("Corrigiendo la serie 1");expect(linea()).toBe("");
      app.w.clearTimer();app.reiniciarMemoria();});

    test("en el descanso se ve lo que viene con su figura: la del mismo ejercicio con lo que propone, y la del siguiente al cambiar",async app=>{
      try{await pantalla(app,390,844);abre(app);await registra(app);
        const sig=()=>app.$("#guided .gsig .gver");
        expect([sig().dataset.ex,!!sig().querySelector("svg"),sig().getAttribute("onclick"),sig().querySelector("button")]).toEqual([PB,true,null,null]);
        expect(app.texto("#guided .nextup")).toContain("Serie 2");expect(app.texto("#guided .nextup b")).toBe(app.w.sigueCarga(app.ev("steps[stepi+1]")));
        expect(sobra(app)).toBe(0);
        /* desde la ultima serie, la del ejercicio siguiente */
        app.w.clearTimer();const i=app.ev("steps.findIndex((x,i)=>steps[i+1]&&steps[i+1].id!==x.id&&i>stepi)");app.ev("stepi="+i);app.w.renderRest(60);
        const n=app.ev("steps[stepi+1].id");expect(n).not.toBe(PB);expect(sig().dataset.ex).toBe(n);expect(app.texto("#guided .nextup")).toContain(app.w.shortName(n));}
      finally{deVuelta(app);}});

    test("la lista de la rutina se entiende de un vistazo: figura, nombre, objetivo y como mucho una etiqueta; el músculo no se repite en texto",async app=>{
      try{for(const [w,juego,k] of [[360,F.dueno,K],[390,F.madre,"salud_fuerza_a"]]){await pantalla(app,w,740);app.reiniciarMemoria();app.sembrar(juego);app.w.openRoutine(k);
          const l=app.$$("#routine .exgroup .ex:not(.off)");expect(l.length).toBeGreaterThan(8);
          l.forEach(e=>{const id=e.dataset.ex;expect([id,!!e.querySelector(".diag svg"),!!txt(e.querySelector(".nm")),!!txt(e.querySelector(".meta")),e.querySelectorAll(".badge").length<=1,!!e.querySelector(".zonatag")])
              .toEqual([id,true,true,true,true,false]);
            expect([id,e.querySelector(".exstart").getAttribute("aria-label").indexOf(txt(e.querySelector(".nm")))>=0]).toEqual([id,true]);});
          expect(desborda(app)).toBe(0);
          expect(app.texto("#routCta .btn:not(.sec)")).toBe("Empezar "+(k===K?"Empuje":"Fuerza A"));}}
      finally{deVuelta(app);}});

    test("al final con pendientes, las dos salidas se ven sin desplazar por larga que sea la lista",async app=>{
      try{await pantalla(app,360,740);abre(app,F.dueno,K);const l=app.w.effList(K);app.w.startRoutine(l[l.length-1]);app.w.guidedSkipExercise();app.quieto();
        const b=app.$$("#guided .donepie .gbtn");expect(b.map(txt)).toEqual(["Hacerlos ahora","Terminar así"]);
        b.forEach(x=>{const r=caja(x);expect([txt(x),r.height>=44,r.top>0,r.bottom<=app.w.innerHeight]).toEqual([txt(x),true,true,true]);
          expect(x.contains(app.doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2))).toBe(true);});}
      finally{deVuelta(app);}});
  });

  escenario("Entrenar · sin dibujo, los pasos a la vista (HU-95)",F.sinDibujo(F.dueno),()=>{
    /* todos los de fabrica que no tienen dibujo, tambien los opcionales: [rutina, id] */
    const sinDibujo=app=>{const R=app.ev("ROUTINES"),ya={},l=[];
      Object.keys(R).filter(k=>!R[k].custom).forEach(k=>(R[k].list||[]).concat(R[k].extras||[]).forEach(id=>{if(!ya[id]&&!app.w.figuraDe(id)){ya[id]=1;l.push([k,id]);}}));return l;};
    const conExtras=(app,k)=>{const D=F.vacio();D.rp_extras={[k]:app.ev("ROUTINES")[k].extras||[]};return D;};
    /* una entrada por rutina y no por ejercicio: con cientos de seguidas, el navegador deja de apuntarlas y el atrás no cierra la hoja */
    const pon=(app,k,id)=>{app.w.clearTimer();if(!app.$("#guided.active")||app.ev("curRoutine")!==k){app.reiniciarMemoria();app.sembrar(conExtras(app,k));app.w.openRoutine(k);app.w.startRoutine(id);}
      app.ev("stepi=steps.findIndex(s=>s.id==='"+id+"');renderStep()");app.w.clearTimer();app.w.scrollTo(0,0);app.quieto();};
    const seVe=e=>!!e&&e.getClientRects().length>0&&caja(e).height>0;
    /* lo que dice la caja y si algo se corta, se tapa o se sale */
    function mira(app,que,mal){const g=app.$("#guided .gver"),c=caja(g),l=app.$$("#guided .gver ol li"),ver=l.filter(seVe),b=app.$("#guided .gvl b"),
        laCuenta=app.$$("#guided :is(.ring,.target,.logrow)").find(seVe),boton=caja(app.$("#guided .gpie .gbtn")),pie=caja(app.$("#guided .gpie")),H=app.w.innerHeight,di=(ok,t)=>{if(!ok)mal.push(que+": "+t);};
      di(seVe(b)&&txt(b)==="Cómo se hace","no dice «Cómo se hace»");
      di(ver.length>0,"ningún paso a la vista");if(!ver.length)return;
      di(ver.every((x,i)=>x===l[i]),"los pasos no van en orden");
      ver.forEach((x,i)=>{const r=caja(x);di(r.top>=c.top-1&&r.bottom<=c.bottom+1&&r.left>=c.left&&r.right<=c.right+1,"el paso "+(i+1)+" se corta");});
      const falta=ver.length<l.length||ver.some(x=>x.scrollHeight>x.clientHeight+1);
      di(seVe(app.$("#guided .gvl i"))===falta,falta?"faltan pasos y no hay «Ver todo»":"sobra «Ver todo»");
      /* HU-98: en el teléfono, antes de «Iniciar» no hay anillo, que los segundos los dice el botón; con la cuenta en marcha, sí */
      if(app.$("#startT")&&app.w.innerWidth<640)di(!laCuenta&&/Iniciar \(\d/.test(txt(app.$("#startT"))),"el anillo sale antes de empezar");else di(!!laCuenta,"no se ve la cuenta");
      if(laCuenta){const cuenta=caja(laCuenta);
        di(Math.min(cuenta.bottom,c.bottom)-Math.max(cuenta.top,c.top)<=.5||Math.min(cuenta.right,c.right)-Math.max(cuenta.left,c.left)<=.5,"los pasos tapan la cuenta");
        di(cuenta.top>=0&&(cuenta.bottom<=pie.top+.5||cuenta.right<=pie.left),"el botón tapa la cuenta");}
      di(boton.top>=0&&boton.bottom<=H,"el botón no se ve");
      di(desborda(app)<=0,"se sale por el lado");
      if(app.$("#startT")){app.w.startTimer();app.w.clearTimer();app.quieto();mira(app,que+", contando",mal);}}
    [[360,640],[390,844],[844,390],[667,375]].forEach(([w,h])=>test("a "+w+"×"+h+", y con la letra al 130 %, los que no tienen dibujo dicen cómo se hacen sin tocar nada: pasos enteros, o los primeros y «Ver todo», sin tapar la cuenta ni el botón",async app=>{
      const mal=[],l=sinDibujo(app);expect(l.length).toBeGreaterThan(20);
      try{for(const pct of [100,130]){await pantalla(app,w,h,pct);for(const [k,id] of l){pon(app,k,id);expect(app.ev("steps[stepi].id")).toBe(id);mira(app,id+" al "+pct+" %",mal);}
          /* y con nombres de tres y cuatro lineas: segun la letra del teléfono lo son los de ahora, y puede serlo uno propio */
          for(const id of ["elevador_escapula","mewing_lengua"]){pon(app,l.find(x=>x[1]===id)[0],id);let n="Estiramiento",alto=0;
            for(const lineas of [3,4]){do{n+=" del cuello";app.ev("steps.forEach(s=>{if(s.id==='"+id+"')s.name='"+n+"'});renderStep()");const h=app.$("#guided h1");alto=Math.round(caja(h).height/parseFloat(app.w.getComputedStyle(h).lineHeight));}while(alto<lineas);
              app.w.clearTimer();app.quieto();mira(app,id+", nombre de "+lineas+" líneas, al "+pct+" %",mal);}
            app.reiniciarMemoria();}}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);}));

    test("en un teléfono grande se leen todos los pasos con el mapa al lado, y tocarlos abre «Cómo se hace»",async app=>{
      const mal=[];
      try{await pantalla(app,390,844);for(const [k,id] of sinDibujo(app).filter(x=>!/^gym/.test(x[0]))){pon(app,k,id);
          const l=app.$$("#guided .gver ol li");if(!l.length||!l.every(seVe)||l.length!==app.ev("EX")[id].steps.length)mal.push(id+": no están todos");if(!seVe(app.$("#guided .gvf svg.mapa")))mal.push(id+": sin mapa");}
        expect(mal).toEqual([]);
        pon(app,"salud_equilibrio","equilibrio_unipodal");const n=app.$$("#guided .gver ol li").length;
        app.calma();app.$("#guided .gver ol li").click();expect(app.texto("#masTitle")).toBe("Cómo se hace");expect(app.$$("#masBody .glist li").length).toBe(n);await app.cierraMas();}
      finally{deVuelta(app);}});

    test.pintado("al girar el teléfono, los pasos se vuelven a repartir sin repintar la serie",async app=>{
      const mal=[];
      try{await pantalla(app,390,844);pon(app,"salud_equilibrio","equilibrio_unipodal");const g=app.$("#guided .gver"),n=app.$$("#guided .gver ol li").length;
        await pantalla(app,667,375,130);await app.hasta(()=>seVe(app.$("#guided .gvl i")),3000,"«Ver todo» al girar");mira(app,"girado",mal);
        await pantalla(app,390,844);await app.hasta(()=>app.$$("#guided .gver ol li").filter(seVe).length===n&&!seVe(app.$("#guided .gvl i")),3000,"todos los pasos al volver");
        expect(mal).toEqual([]);expect(app.$("#guided .gver")===g).toBe(true);}
      finally{deVuelta(app);}});

    test("en el descanso, los pasos de lo que viene, sin nada que tocar",async app=>{
      const mal=[];
      try{for(const [w,h,pct] of [[360,640,100],[360,640,130],[390,844,100]]){await pantalla(app,w,h,pct);pon(app,"salud_equilibrio","equilibrio_unipodal");
          app.w.renderRest(30);app.w.clearTimer();app.quieto();const g=app.$("#guided .gsig .gver"),l=Array.from(g.querySelectorAll("li")).filter(seVe),c=caja(g),que=w+"x"+h+" al "+pct+" %";
          expect([g.dataset.ex,g.getAttribute("onclick"),g.querySelector("button")]).toEqual(["equilibrio_unipodal",null,null]);
          if(!l.length||l.some(x=>caja(x).bottom>c.bottom+1))mal.push(que+": los pasos no se leen");if(c.bottom>caja(app.$("#guided .gpie")).top+.5)mal.push(que+": el botón tapa los pasos");}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});

    test("con dibujo no cambia nada: ni pasos ni «Ver todo», y tampoco mientras el dibujo llega",async app=>{
      const EX=app.ev("EX");abre(app,F.vacio);
      for(const k of ["salud_equilibrio","gym_empuje"]){app.w.openRoutine(k);for(const id of app.w.effList(k).filter(x=>app.w.figuraDe(x))){app.w.startRoutine(id);app.w.clearTimer();const g=app.$("#guided .gver");
          expect([id,g.className,g.querySelectorAll("li").length,txt(g)]).toEqual([id,"gver",0,"Cómo se hace"]);}}
      expect(EX.bird_dog.steps.length>0).toBe(true);app.reiniciarMemoria();});

    test("los pasos de los que no tienen dibujo son de dos a cuatro frases cortas",async app=>{
      const EX=app.ev("EX"),mal=[];
      sinDibujo(app).forEach(([k,id])=>{const l=EX[id].steps;if(l.length<2||l.length>4)mal.push(id+": "+l.length+" pasos");
        /* a los del gimnasio no los toca esto: los explica quien los enseña alli */
        if(!/^gym/.test(k))l.forEach(t=>{if(t.length>125)mal.push(id+": "+t.length+" letras");if(!/[.!?]$/.test(t))mal.push(id+": sin punto");
          if(/occipital|platisma|lumbar|cervical|flexo|semiflex|neutr[ao]|°|~|—|\bROM\b|\brack\b/i.test(t))mal.push(id+": «"+t+"»");});});
      expect(mal).toEqual([]);});
  });

  escenario("Entrenar · con la letra grande, los dibujos y los pasos se siguen viendo (HU-98)",F.sinDibujo(F.madre),()=>{
    const CASA=["salud_fuerza_a","salud_fuerza_b","salud_equilibrio"],seVe=e=>!!e&&e.getClientRects().length>0&&caja(e).height>0;
    const dibujos=(app,k)=>Promise.all([...new Set(app.w.effList(k).map(id=>app.w.figuraDe(id)))].filter(Boolean).map(x=>app.w.figuraLista(x)));
    const paso=(app,i)=>{app.ev("stepi="+i+";curW=curReps=curRir=null");app.w.renderStep();app.w.clearTimer();app.w.scrollTo(0,0);app.quieto();return app.ev("steps[stepi]");};
    const alMismoAlto=(a,b)=>Math.abs((a.top+a.bottom)/2-(b.top+b.bottom)/2)<4;

    test("la lista conserva el dibujo de cada ejercicio, y el nombre su sitio; a 320 px y al 200 %, donde ya no caben los dos, se va el dibujo",async app=>{
      const mal=[];
      try{for(const [w,pct,hay] of [[320,100,true],[320,130,true],[360,130,true],[390,130,true],[430,130,true],[360,200,true],[320,200,false]])for(const [juego,k] of [[F.madre,"salud_fuerza_b"],[F.dueno,"gym_pierna"]]){
          await pantalla(app,w,740,pct);app.reiniciarMemoria();app.sembrar(sinSesion(juego));app.w.openRoutine(k);app.quieto();
          const filas=app.$$("#routine .ex");expect(filas.length).toBeGreaterThan(8);
          filas.forEach(e=>{const d=caja(e.querySelector(".diag")),n=e.querySelector(".nm"),c=caja(n),em=parseFloat(app.w.getComputedStyle(n).fontSize),que=w+" px al "+pct+" %, "+e.dataset.ex;
            /* las opcionales llevan además su «+» de 42 px: al 200 % ceden antes */
            const op=e.classList.contains("off"),con=hay&&!(op&&pct===200);
            if(con?d.width<46||d.height<46:d.width>0)mal.push(que+": el dibujo mide "+d.width+"x"+d.height);
            if(con&&d.right>c.left)mal.push(que+": el dibujo pisa el nombre");
            /* la palabra más larga de una fila de la rutina pide 6,5 veces la letra; de una opcional, 5,9 */
            if(c.width<(op?5.9:6.5)*em)mal.push(que+": al nombre le quedan "+(c.width/em).toFixed(1)+" letras");
            if(n.scrollWidth>n.clientWidth+1)mal.push(que+": el nombre se sale");});
          if(desborda(app)>0)mal.push(w+" al "+pct+": se sale "+desborda(app));}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});

    test("a 360×740 con la letra al 130 %, la figura de cada serie sigue siendo grande y el botón, la reserva y «Más» se ven sin desplazar",async app=>{
      /* con la biblioteca ya leida: en casa tambien trae relevos, y con ellos «Cambiar ejercicio» (HU-127) */
      const mal=[];let n=0;await app.w.bibCarga();
      try{await pantalla(app,360,740,130);
        for(const k of CASA){abre(app,F.madre,k,app.w.effList(k)[0]);await dibujos(app,k);const N=app.ev("steps.length");
          for(let i=0;i<N;i++){const s=paso(app,i),que=k+", "+s.id+" "+s.label,pie=caja(app.$("#guided .gpie"));
            if(sobra(app)>0)mal.push(que+": se desplaza "+sobra(app)+" px");
            if(caja(app.$("#guided .gpie .gbtn")).bottom>app.w.innerHeight)mal.push(que+": el botón no se ve");
            app.$$("#guided .rirb,#guided .sq,#masBtn").forEach(b=>{const r=caja(b);if(!r.width||r.bottom>pie.top+.5)mal.push(que+": «"+txt(b)+"» no se ve");});
            if(!app.w.figuraDe(s.id))continue;n++;
            const f=caja(app.$("#guided .gvf svg")).height;if(f<120)mal.push(que+": la figura mide "+Math.round(f)+" px de alto");}}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);expect(n).toBeGreaterThan(20);});

    test("para hacerle sitio, − y + van a los lados de la cifra, los cuatro de «¿Cuántas más podías hacer?» al lado de la pregunta y «Más», si va solo, arriba; todo se toca en 44 px",async app=>{
      const mal=[];
      try{for(const w of [360,375,390,412])for(const [juego,k,id,solo] of [[F.madre,"salud_fuerza_b","elevaciones_laterales",true],[F.dueno,K,PB,false]]){await pantalla(app,w,740,130);abre(app,juego,k,id);app.quieto();
          const que=w+" px, "+id+": ",di=(ok,t)=>{if(!ok)mal.push(que+t);};
          app.$$("#guided .stepper").forEach(st=>{const [a,b]=Array.from(st.querySelectorAll(".sq")).map(caja),n=st.querySelector(".row>b"),r=app.doc.createRange();r.selectNodeContents(n);const c=r.getBoundingClientRect();
            di(alMismoAlto(a,c)&&alMismoAlto(b,c)&&a.right+3.9<=c.left&&c.right+3.9<=b.left,"la cifra no va entre − y +");di(a.width===48&&a.height===48&&b.width===48,"los botones no miden 48");});
          const p=caja(app.$("#guided .rirrow span")),r=app.$$("#guided .rirb").map(caja);
          di(r.every(x=>Math.abs(x.top-r[0].top)<1&&x.left>=p.right-.5&&x.width>=44),"la reserva no va al lado de su pregunta");di(app.texto("#guided .rirrow span")==="¿Cuántas más podías hacer? 0 = ninguna más"&&caja(app.$("#guided .rirrow small")).height>10,"falta qué es el 0");
          const m=app.$("#masBtn"),q=caja(m),fig=caja(app.$("#guided .gver"));
          di(solo?q.bottom<=fig.top+.5:q.top>=fig.bottom,"«Más» en "+Math.round(q.top)+" y la figura en "+Math.round(fig.top)+"-"+Math.round(fig.bottom));
          di(q.width>=44&&q.height>=44,"«Más» mide "+q.width+"x"+q.height);di((m.getAttribute("aria-label")||txt(m))==="Más","«Más» no se dice");
          [[.5,.5],[.1,.5],[.9,.5],[.5,.1],[.5,.9]].forEach(([x,y])=>{const e=app.doc.elementFromPoint(q.left+q.width*x,q.top+q.height*y);di(!!e&&m.contains(e),"«Más» tapado en "+x+","+y);});
          const g=caja(app.$("#guided .gserie .setlab"));di(g.right<=q.left||g.bottom<=q.top||g.top>=q.bottom,"«Más» pisa la serie");
          app.calma();m.click();di(hoja(app),"«Más» no abre");await app.cierraMas();}
        /* con la letra de serie, donde estaba */
        await pantalla(app,390,844,100);abre(app,F.madre,"salud_fuerza_b","elevaciones_laterales");app.quieto();expect(caja(app.$("#masBtn")).top>caja(app.$("#guided .gver")).bottom).toBe(true);expect(seVe(app.$("#masBtn span"))).toBe(true);}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});

    test("sin dibujo, los pasos de un sostén se leen enteros antes de «Iniciar», sin el anillo; al empezar sale, y si se para enseguida vuelven los pasos",async app=>{
      const mal=[],R=app.ev("ROUTINES"),EX=app.ev("EX"),l=[];
      Object.keys(R).filter(k=>/^(Casa|Postura|Cuello)/.test(R[k].group)).forEach(k=>R[k].list.concat(R[k].extras||[]).forEach(id=>{if(/^hold/.test(EX[id].type)&&!app.w.figuraDe(id)&&!l.some(x=>x[1]===id))l.push([k,id]);}));
      expect(l.length).toBeGreaterThan(4);
      try{for(const [w,h,pct] of [[360,740,130],[390,844,100],[390,844,130]]){await pantalla(app,w,h,pct);
          for(const [k,id] of l){const D=F.vacio();D.rp_extras={[k]:R[k].extras||[]};app.w.clearTimer();app.reiniciarMemoria();app.sembrar(D);app.w.openRoutine(k);app.w.startRoutine(id);app.w.clearTimer();app.quieto();
            const que=id+" a "+w+"x"+h+" al "+pct+" %",g=caja(app.$("#guided .gver")),p=app.$$("#guided .gver ol li");
            p.forEach((x,i)=>{const r=caja(x);if(!seVe(x)||r.bottom>g.bottom+1||x.scrollHeight>x.clientHeight+1||x.className)mal.push(que+": el paso "+(i+1)+" no se lee entero");});
            if(seVe(app.$("#guided .ring")))mal.push(que+": sale el anillo");if(seVe(app.$("#guided .gvl i")))mal.push(que+": sale «Ver todo»");if(sobra(app)>0)mal.push(que+": se desplaza "+sobra(app));
            if(!seVe(app.$("#guided .gvv")))mal.push(que+": no ofrece el video");}}
        await pantalla(app,360,740,130);abre(app,F.madre,"salud_fuerza_b","equilibrio_unipodal");const alto=()=>caja(app.$("#guided .gver")).height,a=alto();
        listo(app);app.$("#startT").click();app.quieto();
        expect([seVe(app.$("#guided .ring")),app.texto("#tv"),seVe(app.$("#guided .gvv")),alto()<a,sobra(app)]).toEqual([true,"20",false,true,0]);
        listo(app);app.$("#pareT").click();app.quieto();expect([!!app.$("#startT"),seVe(app.$("#guided .ring")),Math.round(alto()-a)]).toEqual([true,false,0]);
        /* en una tableta caben los dos, y con dibujo el anillo sigue desde el principio */
        for(const [w,h] of [[820,1180],[1280,800]]){await pantalla(app,w,h,100);abre(app,F.madre,"salud_fuerza_b","equilibrio_unipodal");expect([w,seVe(app.$("#guided .ring")),seVe(app.$("#guided .gvv")),app.$$("#guided .gver ol li").every(seVe)]).toEqual([w,true,true,true]);}
        await pantalla(app,360,740,130);
        abre(app,F.madre,"salud_equilibrio","caminata_granjero");expect(seVe(app.$("#guided .ring"))).toBe(true);}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});

    test("«Ver todo» abre la hoja en los pasos, y «Ver video» en el video; con dibujo, sigue primero el dibujo",async app=>{
      const orig=app.w.embed;let pedido=null;app.w.embed=v=>{pedido=v;return "about:blank";};
      const dentro=e=>{const r=caja(e),c=caja(app.$("#masov .ovcard")),p=caja(app.$("#masov .ovpie"));return r.height>0&&r.top>=c.top&&r.bottom<=p.top+.5;};
      try{for(const [w,h,pct] of [[360,640,130],[360,740,130],[390,844,100]]){await pantalla(app,w,h,pct);
          abre(app,F.vacio,"cuello_rostro","cuello_flexion_supina");app.$("#guided .gvl").click();app.quieto();const l=app.$$("#masBody .glist li");expect(l.length).toBe(4);
          expect([w,h,l.slice(0,2).map(dentro)]).toEqual([w,h,[true,true]]);await app.cierraMas();
          abre(app,F.vacio,"salud_equilibrio","equilibrio_unipodal");app.$("#guided .gver").click();app.quieto();expect(app.$$("#masBody .glist li").map(dentro)).toEqual([true,true,true]);expect(app.$("#masBody iframe")).toBe(null);await app.cierraMas();
          app.$("#guided .gvv").click();app.quieto();expect([w,app.texto("#masTitle"),pedido]).toEqual([w,"Cómo se hace",app.w.vidInfo("equilibrio_unipodal")]);
          expect([w,h,dentro(app.$("#masBody iframe"))]).toEqual([w,h,true]);await app.cierraMas();expect(app.$("#masBody iframe")).toBe(null);
          /* uno grabado de pie: en esta hoja medía 0 de ancho */
          abre(app,F.vacio,"salud_fuerza_b","trapecio_superior");app.$("#guided .gvv").click();app.quieto();const v=caja(app.$("#masBody iframe"));
          expect([w,h,app.w.vidInfo("trapecio_superior").vert,v.width>150,v.height>v.width*1.7,dentro(app.$("#masBody iframe"))]).toEqual([w,h,true,true,true,true]);await app.cierraMas();}
        abre(app,F.vacio,"salud_fuerza_b","peso_muerto_rumano_db");app.w.openMas("como");const g=app.$("#masBody .gdiag"),p=app.$("#masBody .glist");expect(!!(g.compareDocumentPosition(p)&4)).toBe(true);await app.cierraMas();
        /* uno propio, sin dibujo ni video: sus pasos, y nada que no haya */
        const D=F.vacio();D.rp_custom={u_eq:{name:"Pararse en un pie",type:"hold",sets:2,holdSec:20,rest:30,load:false,zona:"core",steps:["Apóyate en la pared.","Levanta un pie."]}};D.rp_extras={salud_equilibrio:["u_eq"]};
        app.reiniciarMemoria();app.sembrar(D);app.w.mergeCustom();abre(app,D,"salud_equilibrio","u_eq");expect([app.$$("#guided .gver ol li").length,app.$("#guided .gvv")]).toEqual([2,null]);}
      finally{app.w.embed=orig;deVuelta(app);app.sembrar({});app.w.mergeCustom();}});
  });

  escenario("Entrenar · la hoja «Más» (HU-83)",F.dueno,()=>{
    test("tiene todo lo que salió de la serie, en orden, y en la pantalla queda «Cambiar ejercicio» y «Más»",async app=>{
      abre(app);
      expect(app.$$("#guided .gacc button").map(txt)).toEqual(["Cambiar ejercicio","Más"]);
      expect(app.$$("#guided .stepper .lab").map(txt)).toEqual(["Peso · por mancuerna","Reps"]);
      const b=app.abreMas();expect(app.texto("#masTitle")).toBe(app.ev("EX")[PB].name);
      expect(Array.from(b.querySelectorAll(".massec>h3")).map(txt)).toEqual(["Este ejercicio","El porqué y la última vez","Notas"]);
      const orden=['[onclick*="guidedDejar"]','[onclick*="guidedSkipExercise"]','[onclick*="togglePain"]','[aria-label="Una serie menos"]',"#incchip",".qwhy",".last.tap",'[onclick^="editExNote"]',"#notaHoy","details.exinfo"].map(q=>[q,b.querySelector(q)]);
      orden.forEach(([q,e],i)=>{expect([q,!!e]).toEqual([q,true]);if(i)expect([q,!!(orden[i-1][1].compareDocumentPosition(e)&4)]).toEqual([q,true]);});
      await app.cierraMas();expect(app.activa()).toBe("guided");app.reiniciarMemoria();});

    test("«Cerrar», la X y el atrás del teléfono vuelven a la misma serie con lo que había puesto, y el foco a su botón",async app=>{
      for(const cierra of [a=>a.$("#masov .ovpie button").click(),a=>a.$("#masov .ovhead .x").click(),a=>a.w.history.back()]){
        abre(app);app.ev("curW=22.5;curReps=7");app.w.renderStep(true);app.calma();const i=app.ev("stepi");
        app.$("#masBtn").focus();app.$("#masBtn").click();expect(hoja(app)).toBe(true);await app.espera(30);expect(donde(app)).toBe("mas");
        app.calma();cierra(app);await app.hasta(()=>!hoja(app),3000,"que se cierre «Más»");await app.espera(30);expect(donde(app)).toBe("guided");
        expect([app.activa(),app.ev("stepi"),app.texto("#lw"),app.texto("#lr")]).toEqual(["guided",i,"22,5","7"]);
        expect(app.doc.activeElement===app.$("#masBtn")).toBe(true);
        /* y el atras siguiente sale del guiado, no de una hoja que ya no esta */
        app.w.history.back();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");}
      app.reiniciarMemoria();});

    test("tocar el velo también la cierra, y la nota de hoy ya está guardada",async app=>{
      abre(app);const t=app.abreMas().querySelector("#notaHoy");t.focus();t.value="asiento en 4";t.dispatchEvent(new app.w.Event("input",{bubbles:true}));t.blur();
      app.calma();app.ev("hojaT=-Infinity");app.$("#masov").click();await app.hasta(()=>!hoja(app),3000,"que se cierre «Más»");app.calma();
      expect(app.activa()).toBe("guided");expect(app.leer("rp_session").notes[PB]).toBe("asiento en 4");expect(app.abreMas().querySelector("#notaHoy").value).toBe("asiento en 4");
      await app.cierraMas();app.reiniciarMemoria();});

    /* de la revision de v48: vaciar el src de un marco ya cargado deja una entrada en el
       historial, y cada video visto costaba un toque mas en «Salir» */
    test("ver un video, cerrarlo o irse con él abierto no deja entradas en el atrás: «Salir» sale al primer toque",async app=>{
      const orig=app.w.embed;abre(app);let pedido=null,vez=0;app.w.embed=v=>{pedido=v;return "about:blank?"+(++vez);};
      try{const marco=()=>app.$("#masBody iframe"),ve=()=>{app.calma();app.ev("sordoT=hojaT=-Infinity");app.$("#masBody .vbtn").click();};
        const llegaVideo=()=>app.hasta(()=>marco()&&marco().contentWindow.location.href==="about:blank?"+vez&&marco().contentDocument.readyState==="complete",3000,"que cargue el video");
        app.w.openMas("como");await app.espera(30);const n=app.w.history.length;
        ve();expect(pedido).toEqual(app.w.vidInfo(app.ev("steps[stepi].id")));await llegaVideo();ve();await app.espera(60);
        ve();await llegaVideo();app.calma();app.ev("sordoT=hojaT=-Infinity");app.$("#masov .ovpie button").click();await app.hasta(()=>!hoja(app),3000,"que se cierre «Cómo se hace»");app.calma();await app.espera(60);
        const sobran=app.w.history.length-n;expect(app.activa()).toBe("guided");
        app.w.history.back();await app.hasta(()=>app.activa()!=="guided",1500,"que el atrás salga de la serie al primer toque");expect([sobran,marco()]).toEqual([0,null]);
      }finally{app.w.embed=orig;}});

    test("lo que se abre desde ella la sustituye: al cerrar la nota fija se vuelve a la serie, con un solo atrás",async app=>{
      abre(app);app.$("#masBtn").focus();app.abreMas();await app.espera(30);
      app.$('#masBody [onclick^="editExNote"]').click();
      expect([hoja(app),!!app.$("#planov.show"),donde(app)]).toEqual([false,true,"plan"]);
      await app.espera(30);app.calma();app.w.history.back();await app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre la hoja");await app.espera(30);
      expect([app.activa(),hoja(app)]).toEqual(["guided",false]);expect(app.doc.activeElement===app.$("#masBtn")).toBe(true);
      app.w.history.back();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");app.reiniciarMemoria();});

    test("con la cuenta en marcha sigue contando; al acabar el sostén se cierra sola, salvo que se esté escribiendo",async app=>{
      const sosten=()=>{abre(app,F.dueno,"salud_equilibrio","caminata_granjero");app.$("#startT").click();};
      sosten();const fin=app.ev("tEnds");app.abreMas();expect([hoja(app),app.ev("tEnds")===fin,app.ev("tId")!==null]).toEqual([true,true,true]);
      app.ev("tEnds=Date.now()-1");
      await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");expect(hoja(app)).toBe(false);
      /* el atras que gasta la hoja al irse sola llega despues: abrir otra pantalla antes lo descoloca */
      await app.hasta(()=>!app.ev("masPend"),3000,"que se gaste su atrás");
      /* con la nota a medias, ni se va ni se borra lo escrito */
      app.w.clearTimer();abre(app);app.abreMas();const t=app.$("#masBody #notaHoy");t.focus();t.value="codo a 45";t.dispatchEvent(new app.w.Event("input",{bubbles:true}));
      app.w.renderRest(60);expect([hoja(app),app.$("#masBody #notaHoy")===t,t.value]).toEqual([true,true,"codo a 45"]);
      t.blur();await app.cierraMas();expect(!!app.$("#guided .ring.rest")).toBe(true);
      app.w.clearTimer();app.reiniciarMemoria();});

    test("si el paso pasa a otro ejercicio se cierra sola, y su atrás no saca del guiado; si es el mismo, sigue abierta y al día",async app=>{
      /* tras la ultima serie de un estiramiento no hay descanso: la cuenta acaba y entra otro ejercicio */
      abre(app,F.dueno,"salud_equilibrio","piernas_pared");app.ev("while(steps[stepi+1].id===steps[stepi].id)stepi++;renderStep()");
      const id=app.ev("steps[stepi].id");expect([id,app.ev("steps[stepi].restAfter")]).toEqual(["piernas_pared",0]);
      app.$("#startT").click();app.abreMas();await app.espera(30);app.ev("tEnds=Date.now()-1");
      await app.hasta(()=>app.ev("steps[stepi].id")!==id,3000,"el ejercicio siguiente");expect(hoja(app)).toBe(false);
      await app.hasta(()=>!app.ev("masPend"),3000,"que se gaste su atrás");await app.espera(30);expect([app.activa(),donde(app)]).toEqual(["guided","guided"]);
      /* del lado izquierdo al derecho es el mismo: se queda, con lo de ahora */
      app.w.clearTimer();abre(app,F.dueno,"salud_equilibrio","equilibrio_unipodal");app.$("#startT").click();app.abreMas();const cuerpo=()=>app.$("#masBody").firstElementChild,a=cuerpo();
      app.ev("tEnds=Date.now()-1");await app.hasta(()=>app.ev("steps[stepi].side")==="der",3000,"el lado derecho");
      expect([hoja(app),app.texto("#masTitle"),cuerpo()===a]).toEqual([true,app.ev("EX").equilibrio_unipodal.name,false]);
      await app.cierraMas();app.w.clearTimer();app.reiniciarMemoria();});

    test("mientras se escribe la nota nada la repinta: el campo es el mismo, con su texto, el cursor y el foco; al salir del campo, sí",async app=>{
      abre(app);app.abreMas();const n=()=>app.$("#masBody #notaHoy"),t=n();t.focus();t.value="codo a 45";t.dispatchEvent(new app.w.Event("input",{bubbles:true}));
      /* lo que el teclado aun no ha dado por escrito tampoco se pierde */
      t.value="codo a 45, y el banco";t.setSelectionRange(4,4);
      app.w.renderStep(true);app.w.pintaMas();
      expect([hoja(app),n()===t,t.value,app.doc.activeElement===t,t.selectionStart]).toEqual([true,true,"codo a 45, y el banco",true,4]);
      t.dispatchEvent(new app.w.Event("input",{bubbles:true}));t.blur();app.w.renderStep(true);
      expect([n()===t,n().value]).toEqual([false,"codo a 45, y el banco"]);
      await app.cierraMas();app.reiniciarMemoria();});

    test("anotar una molestia, o quitarla, no borra el peso ni las reps que ya se habían puesto en ese paso",async app=>{
      abre(app);const escribe=(q,v)=>{app.w.editNum(q);app.$("#numin").value=v;app.$("#numin").blur();},ve=()=>[app.texto("#lw"),app.texto("#lr"),app.ev("curW"),app.ev("curReps")];
      const prop=ve();escribe("w","33.5");escribe("r","6");const mio=["33,5","6",33.5,6];expect(ve()).toEqual(mio);expect(prop[2]===33.5||prop[3]===6).toBe(false);
      const antes=(app.leer("rp_pain")||{})[PB]||[],m=()=>app.$('#masBody [onclick*="togglePain"]');
      app.abreMas();m().click();expect([m().getAttribute("aria-pressed"),app.leer("rp_pain")[PB]]).toEqual(["true",antes.concat(F.fecha(0))]);expect(ve()).toEqual(mio);
      app.calma();m().click();expect(m().getAttribute("aria-pressed")).toBe("false");expect(ve()).toEqual(mio);
      await app.cierraMas();expect(ve()).toEqual(mio);app.reiniciarMemoria();});

    test("sus botones cierran la hoja, y el segundo toque de uno doble no cae en la serie nueva",async app=>{
      for(const que of ["Dejar para después","Saltar ejercicio"]){abre(app);enMas(app,que).click();
        expect([que,hoja(app),app.ev("steps[stepi].id")!==PB]).toEqual([que,false,true]);
        const v=()=>JSON.stringify([app.ev("[stepi,curW,curReps]"),app.leer("rp_session"),hoja(app)]),a=v();
        await app.espera(420);app.$$("#guided .stage button,#guided .stage [role=button]").forEach(b=>b.click());expect([que,v()]).toEqual([que,a]);
        /* la entrada de la hoja se gasto: el atras sale del guiado */
        await app.espera(300);expect([app.activa(),donde(app)]).toEqual(["guided","guided"]);
        app.w.history.back();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");}
      app.reiniciarMemoria();});

    test("saltar desde ella el último ejercicio lleva al final, y «Volver al inicio» no se queda a medias",async app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine(K);const l=app.w.effList(K),u=l[l.length-1];l.slice(0,-1).forEach(id=>app.w.markCheck(K,id,true));
      app.w.startRoutine(u);enMas(app,"Saltar ejercicio").click();await app.espera(60);
      expect([hoja(app),!!app.$("#guided .done"),app.activa()]).toEqual([false,true,"guided"]);
      await app.espera(750);app.$$("#guided .donepie .gbtn").slice(-1)[0].click();await app.hasta(()=>app.activa()==="home",3000,"Inicio");
      app.reiniciarMemoria();});

    test("abrirla y mirar no escribe nada, en cada paso de cada rutina y con los datos de siempre",app=>{
      for(const juego of [F.dueno,F.madre,F.vacio]){app.reiniciarMemoria();app.sembrar(sinSesion(juego));const antes=app.foto();
        Object.keys(app.ev("ROUTINES")).forEach(k=>{app.reiniciarMemoria();app.w.openRoutine(k);app.w.startRoutine();
          const n=app.ev("steps.length");for(let i=0;i<n;i++){app.ev("stepi="+i+";curW=curReps=null");app.w.renderStep();
            const t=txt(app.abreMas());expect(t.length).toBeGreaterThan(20);expect(t).not.toMatch(/undefined|NaN|\[object/);app.w.cierraHoja("masov");}});
        expect(app.foto()).toEqual(antes);}
      app.reiniciarMemoria();});
  });

  escenario("Inicio · qué toca hoy y cómo va la semana (HU-84)",F.dueno,()=>{
    const inicio=(app,D)=>{app.reiniciarMemoria();app.sembrar(D);tab(app,"settings");tab(app,"home");app.quieto();};
    test("a 390×844 caben sin desplazar la tarjeta de hoy, la semana y su día a día (dueño y madre)",async app=>{
      const mal=[];
      try{await pantalla(app,390,844);for(const [q,D] of [["dueño",F.dueno],["madre",F.madre]]){inicio(app,D);const nav=caja(app.$("#nav")).top;
          ["#todayCard .today","#home .streak","#weekCard .week"].forEach(s=>{const r=caja(app.$(s));if(r.top<0||r.bottom>nav)mal.push(q+": "+s+" en "+Math.round(r.top)+"-"+Math.round(r.bottom)+" de "+Math.round(nav));});
          if(!(app.$("#todayCard").compareDocumentPosition(app.$("#stWeek"))&4))mal.push(q+": la semana va antes que hoy");
          if(app.doc.documentElement.scrollHeight>app.w.innerHeight*1.5)mal.push(q+": mide "+app.doc.documentElement.scrollHeight);}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});
    test("los grupos de rutinas van plegados, dicen lo que tienen y se quedan como se dejaron mientras la app está abierta",async app=>{
      inicio(app,F.dueno);const g=()=>app.$$("#routines .rgrupo"),abiertos=()=>g().map(x=>x.open);
      expect(g().length).toBeGreaterThan(1);expect(abiertos().some(Boolean)).toBe(false);app.quieto();
      g().forEach(d=>{const n=Array.from(d.querySelectorAll(".rcard .nm")).map(txt);expect(n.length).toBeGreaterThan(1);expect(txt(d.querySelector("summary")).length).toBeGreaterThan(10);
        expect(caja(d.querySelector("summary")).height>=44).toBe(true);});
      g()[0].querySelector("summary").click();await app.espera(30);expect(abiertos()[0]).toBe(true);
      tab(app,"progress");tab(app,"home");expect([abiertos()[0],abiertos()[1]]).toEqual([true,false]);
      const antes=app.foto();g()[0].querySelector("summary").click();await app.espera(30);tab(app,"progress");tab(app,"home");
      expect(abiertos()[0]).toBe(false);expect(app.foto()).toEqual(antes);
      /* todas siguen a dos toques */
      expect(app.$$("#routines .rcard").length).toBe(Object.keys(app.ev("ROUTINES")).length);});
    test("sin copia de seguridad es una línea con su botón, y al hacerla se va",async app=>{
      const D=F.dueno();delete D.rp_lastexport;inicio(app,D);const c=()=>app.$("#copiaCard .bknag");
      expect(app.texto("#copiaCard .bknag>div")).toBe("Aún no tienes copia de seguridad");expect(caja(c()).height).toBeLessThan(70);
      const n=app.w.__descargas.length;c().querySelector("button").click();
      await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
      tab(app,"settings");tab(app,"home");expect(c()).toBe(null);});
  });

  escenario("Pantalla completa · se usa el ancho (HU-84)",F.dueno,()=>{
    const VISTAS=["home","history","progress","settings"],tope=w=>(w>=1800?1480:w>=1200?1320:1040)+.5;
    test("por debajo de 640 px la barra va abajo; desde ahí, a la izquierda, y nada queda debajo de ella ni se sale",async app=>{
      const mal=[];
      try{for(const [w,h] of [[390,844],[639,900],[640,900],[768,1024],[844,390],[1366,768]])for(const v of VISTAS){await pantalla(app,w,h);app.reiniciarMemoria();app.sembrar(F.dueno);tab(app,v);app.quieto();
          const n=caja(app.$("#nav")),c=caja(app.$(".view.active")),que=w+"x"+h+" "+v;
          if(desborda(app)>0)mal.push(que+": se sale "+desborda(app));
          if(w<640){if(Math.abs(n.bottom-h)>1||n.width<w-1&&n.width<600)mal.push(que+": la barra no va abajo");}
          else{if(n.left!==0||n.top!==0||Math.abs(n.height-h)>1||n.width>120)mal.push(que+": la barra no va a la izquierda");
            if(c.left<n.right-.5)mal.push(que+": la vista empieza en "+c.left+" y la barra acaba en "+n.right);
            app.$$("#nav .tab").forEach(t=>{const r=caja(t);if(r.height<44||r.top<0||r.bottom>h)mal.push(que+": «"+txt(t)+"» en "+r.top+"-"+r.bottom);});}
          /* lo que se lee de corrido no pasa de 600 px; Calendario y Progreso, a dos columnas, de 1040, y de 1320 desde 1200 de pantalla (HU-130) */
          if(v!=="home"&&c.width>(v!=="settings"&&w>=860?tope(w):600.5))mal.push(que+": "+c.width+" px de ancho");}}
      finally{deVuelta(app);tab(app,"home");}
      expect(mal).toEqual([]);});
    test("en ancho, Inicio pone la semana al lado de hoy y la rutina reparte sus bloques en dos columnas, y en tres desde 1300 px, sin partir ninguno",async app=>{
      try{for(const [w,h] of [[1024,768],[1366,768]]){await pantalla(app,w,h);app.reiniciarMemoria();app.sembrar(F.dueno);tab(app,"home");app.quieto();
          const a=caja(app.$("#todayCard .today")),b=caja(app.$("#home .semcard"));expect([w,b.left>=a.right,b.top<a.bottom]).toEqual([w,true,true]);
          app.w.openRoutine(K);app.quieto();const x=new Set(app.$$("#routine .exgroup").map(e=>Math.round(caja(e).left)));expect([w,x.size]).toEqual([w,w<1300?2:3]);
          app.$$("#routine .exgroup").forEach(e=>expect(e.getClientRects().length).toBe(1));expect(desborda(app)).toBe(0);}}
      finally{deVuelta(app);tab(app,"home");}});
    test("desde 860 px el Calendario pone el día al lado del mes y Progreso reparte sus tarjetas en dos columnas, sin partir ninguna ni cambiar el orden; por debajo, y en Ajustes, una",async app=>{
      const mal=[];
      try{for(const [quien,semilla] of [["dueno",F.dueno],["madre",sinSesion(F.madre)]]){const orden={};
        for(const [w,h] of [[390,844],[844,390],[768,1024],[859,900],[860,900],[1366,768],[1920,1080]]){
          const dos=w>=860,di=(que,ok,x)=>{if(!ok)mal.push([quien,w+"x"+h,que,x].join(" "));};
          await pantalla(app,w,h);app.reiniciarMemoria();app.sembrar(semilla);
          const ancho=v=>{const a=caja(app.$(".view.active")).width;di(v+": ancho",dos?a>740&&a>=Math.min(w-88,tope(w))-1&&a<=tope(w):a<=600.5,a);di(v+": se sale",desborda(app)<=0,desborda(app));};
          tab(app,"history");app.quieto();ancho("Calendario");
          const mes=caja(app.$("#histBody .calcell").closest("#histBody>*")),dia=caja(app.$("#calDay")),bot=caja(app.$("#calAct"));
          di("Calendario: el día",dos?dia.left>=mes.right&&Math.abs(dia.top-mes.top)<=8:dia.top>=mes.bottom&&Math.abs(dia.left-mes.left)<=2,[mes.right,mes.bottom,dia.left,dia.top].join());
          di("Calendario: los botones, con su día",bot.left>=dia.left&&bot.right<=dia.right+.5,[bot.left,bot.right].join());
          for(const v of ["resumen","ejercicios","cuerpo"]){tab(app,"progress");app.$("#pv-"+v).click();app.quieto();ancho("Progreso "+v);
            const t=app.$$("#progBody .pgcols>div>*").filter(e=>e.getClientRects().length),c=t.map(caja),lados=[...new Set(app.$$("#progBody .pgcols>div").map(e=>Math.round(caja(e).left)))];
            di(v+": columnas",lados.length===(dos?2:1),lados.join());
            di(v+": tarjeta partida",t.every(e=>e.getClientRects().length===1),"");
            c.forEach((a,i)=>c.forEach((b,j)=>{if(i<j&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)di(v+": se pisan",false,i+" y "+j);}));
            /* el lector de pantalla y el tabulador siguen el HTML: el mismo en todos los anchos, y empieza arriba a la izquierda */
            const o=t.map(txt).join("|");if(orden[v]==null)orden[v]=o;di(v+": orden",o===orden[v],o);
            di(v+": la primera, arriba a la izquierda",c.every(b=>c[0].left<=b.left+2&&c[0].top<=b.top+8),"");
            if(v==="resumen"&&quien==="dueno")di("el índice de fuerza va primero",t[0].matches(".heroP"),t[0].className);}
          tab(app,"settings");app.quieto();const a=caja(app.$(".view.active")).width;di("Ajustes: ancho",a<=600.5,a);}}}
      finally{deVuelta(app);app.sembrar(F.dueno);app.reiniciarMemoria();tab(app,"home");}
      expect(mal).toEqual([]);});
    test("con el teléfono tumbado la figura va a la izquierda y lo que se toca a la derecha, sin desplazar; el descanso, igual",async app=>{
      const mal=[];
      try{for(const [w,h] of [[844,390],[1024,768],[1366,768]]){await pantalla(app,w,h);abre(app);app.quieto();const que=w+"x"+h;
          const g=caja(app.$("#guided .gver")),l=caja(app.$("#guided .logrow")),b=caja(app.$("#guided .gpie .gbtn"));
          if(g.right>l.left)mal.push(que+": la figura no queda a la izquierda");if(b.left<g.right)mal.push(que+": el botón no va a la derecha");
          if(b.bottom>h||b.top<0)mal.push(que+": el botón no se ve");if(sobra(app)>0)mal.push(que+": se desplaza "+sobra(app));
          app.$$("#guided .stage button,#guided .stage [role=button]").forEach(c=>{const r=caja(c);if(r.bottom>h||r.top<0)mal.push(que+": «"+txt(c)+"» fuera de la pantalla");});
          app.w.renderRest(60);app.quieto();const s=caja(app.$("#guided .gsig")),d=caja(app.$("#guided .ring.rest"));
          if(s.right>d.left)mal.push(que+": lo que viene no queda al lado del descanso");if(sobra(app)>0)mal.push(que+", descanso: se desplaza "+sobra(app));app.w.clearTimer();}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});
    test("con el teléfono tumbado y poco alto (667×375), «Cambiar ejercicio» y «Más» se ven sin desplazar, también con tres series hechas y al 130 %, y no tapan nada; con más alto siguen sobre el botón",async app=>{
      const mal=[],pisa=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5;
      try{for(const [w,h,pct] of [[667,375,100],[667,375,130],[780,360,100],[812,375,100],[844,390,100]])for(const n of [0,3]){await pantalla(app,w,h,pct);abre(app);
          if(n)app.ev("sessionLog[steps[stepi].id]=[1,2,3].map(t=>({w:20,reps:8,t:t}));stepi+=3;renderStep()");app.w.scrollTo(0,0);app.quieto();
          const que=w+"x"+h+" al "+pct+" %, "+n+" series",b=app.$$("#guided .stage .gacc .minibtn"),fig=caja(app.$("#guided .gver")),pie=caja(app.$("#guided .gpie"));
          expect(b.map(txt)).toEqual(["Cambiar ejercicio","Más"]);
          if(h===390){/* aqui no cambia nada: a la derecha, sobre la accion (con series hechas ya se desplazaba) */
            b.forEach(x=>{const r=caja(x);if(r.left<fig.right||!n&&r.bottom>pie.top+.5)mal.push(que+": «"+txt(x)+"» se movió");});continue;}
          b.forEach(x=>{const r=caja(x),d=que+": «"+txt(x)+"»";
            if(r.top<0||r.bottom>h)mal.push(d+" en "+Math.round(r.top)+"-"+Math.round(r.bottom)+" de "+h);if(r.height<44)mal.push(d+" mide "+r.height);
            /* se toca de verdad, en el medio y en los bordes */
            [[r.left+r.width/2,r.top+r.height/2],[r.left+r.width/2,r.top+3],[r.left+r.width/2,r.bottom-3]].forEach(([X,Y])=>{const e=app.doc.elementFromPoint(X,Y);if(!e||!x.contains(e))mal.push(d+" tapado");});
            [".gver",".gcab",".logrow",".gayuda",".previo",".rirrow",".gpie",".gtop"].forEach(q=>{const c=app.$("#guided "+q);if(c&&pisa(r,caja(c)))mal.push(d+" pisa "+q);});});
          if(fig.height<60)mal.push(que+": la figura mide "+fig.height);}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});
    test("de pie, una tableta sigue en una columna, con la figura grande",async app=>{
      try{await pantalla(app,768,1024);abre(app);app.quieto();const g=caja(app.$("#guided .gver")),l=caja(app.$("#guided .logrow"));
        expect(g.bottom<=l.top).toBe(true);expect(g.height).toBeGreaterThan(300);expect(sobra(app)).toBe(0);}
      finally{deVuelta(app);}});
    test("las hojas salen en medio si hay alto, y abajo en el teléfono, también tumbado",async app=>{
      try{for(const [w,h,medio] of [[390,844,false],[844,390,false],[768,1024,true],[1366,768,true]]){await pantalla(app,w,h);app.reiniciarMemoria();app.sembrar(F.dueno);tab(app,"home");
          app.w.openPlan(0);app.quieto();const r=caja(app.$("#planov .ovcard"));
          expect([w+"x"+h,Math.abs(r.top-(h-r.bottom))<2&&r.top>8,Math.abs(h-r.bottom)<1]).toEqual([w+"x"+h,medio,!medio]);
          expect([w,Math.abs(r.left-(w-r.right))<2,r.width<=600.5]).toEqual([w,true,true]);
          app.w.closePlan();await app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre la hoja");}}
      finally{deVuelta(app);}});
    test("al estirar la página no asoman franjas: el fondo es del documento entero, en los dos temas; y el manifiesto deja girar",async app=>{
      const raiz=app.doc.documentElement;
      try{for(const t of ["light","dark"]){raiz.setAttribute("data-theme",t);const h=app.w.getComputedStyle(raiz).backgroundColor,b=app.w.getComputedStyle(app.doc.body);
          expect([t,/^rgb\(/.test(h)]).toEqual([t,true]);expect([t,b.backgroundColor==="rgba(0, 0, 0, 0)"||b.backgroundColor===h]).toEqual([t,true]);}}
      finally{raiz.setAttribute("data-theme","dark");}
      const m=await fetch("../manifest.webmanifest",{cache:"no-store"}).then(r=>r.json());
      expect(m.display).toBe("standalone");expect("orientation" in m).toBe(false);});
  });
})();
