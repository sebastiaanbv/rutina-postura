/* HU-125: «A mano también, y sin tropiezos». Series, repeticiones y descanso en «Editar
   rutina»; los avisos, que no tapan ni se comen un toque; los textos enteros; la hoja de
   agregar y la serie, que no se mueven bajo el dedo; y las palabras. */
(function(){
  const F=Fixtures,E="gym_empuje",T="gym_tiron",P="gym_pierna",A="salud_fuerza_a",Q="salud_equilibrio",PB="press_banca_db",EL="elevaciones_laterales",HO="flexor_cadera",EQU="equilibrio_unipodal",CA="caminadora";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const siembra=(app,D)=>{app.reiniciarMemoria();const d=typeof D==="function"?D():D;app.sembrar(d);app.w.mergeCustom();return d;};
  const oye=app=>app.ev("sordoT=hojaT=pintadoT=barraT=dolorT=-Infinity");
  const toca=(app,el)=>{if(!el)throw new Error("no está el botón");oye(app);el.focus({preventScroll:true});el.click();};
  /* corre fn a cada ancho y tamaño de letra, y deja el marco como estaba */
  const TAMANOS=[[320,640],[360,740],[390,844],[820,1180],[1366,768]];
  const aCada=async(app,tam,letras,fn)=>{const fr=app.frame.style,w0=fr.width,h0=fr.height,R=app.doc.documentElement,z=R.style.fontSize;
    try{for(const [w,h] of tam)for(const pc of letras){fr.width=w+"px";fr.height=h+"px";R.style.fontSize=pc+"%";await app.espera(40);await fn(w+"x"+h+" al "+pc+" %: ",w,pc);}}
    finally{fr.width=w0;fr.height=h0;R.style.fontSize=z;await app.espera(60);}};
  /* en cuantas lineas sale el texto de un elemento */
  const lineas=(app,el)=>{const g=app.doc.createRange();g.selectNodeContents(el);const y=[];[...g.getClientRects()].forEach(r=>{const m=(r.top+r.bottom)/2;if(r.width&&!y.some(q=>q.t<m&&m<q.b))y.push({t:r.top,b:r.bottom});});return y.length;};

  /* ---------- 1. series, repeticiones y descanso, a mano ---------- */
  escenario("A mano (HU-125) · la dosis en «Editar rutina»",F.vacio,()=>{
    const dd=(app,k,id)=>app.w.dose(k,id,true),guarda=app=>app.leer("rp_doses"),caja=app=>app.$("#editor .eddosis");
    const abre=async(app,k,id,D)=>{siembra(app,D||{});app.w.openRoutine(k);app.w.openEditor(k,id);await app.espera(30);};
    const b=(app,c,s)=>app.$('#editor .eddosis button[data-c="'+c+'"][data-s="'+s+'"]'),v=(app,c)=>txt(app.$('#editor .eddosis [data-v="'+c+'"]')),
      dale=(app,c,s,n)=>{for(let i=0;i<(n||1);i++)toca(app,b(app,c,s));},meta=(app,id)=>txt(app.$('#editor .ex[data-ex="'+id+'"] .meta')),
      accion=(app,t)=>app.$$("#editor .eddosis button").find(x=>txt(x).indexOf(t)===0),rotulos=app=>app.$$("#editor .eddosis .lab").map(txt);
    test("se ponen en la fila abierta; la fila, los minutos y la rutina lo dicen, y el foco se queda en el botón",async app=>{
      await abre(app,E,PB);const d=dd(app,E,PB),m=app.w.minutosCon(E,null,true);
      expect(rotulos(app)).toEqual(["Series","Repeticiones","Descanso"]);expect([v(app,"sets"),v(app,"reps"),v(app,"rest")]).toEqual([String(d.sets),String(d.reps),"2 min"]);
      expect(txt(caja(app))).toContain("~"+m+" min");expect(accion(app,"Deshacer")||accion(app,"Como venía")).toBeFalsy();
      dale(app,"sets",1);dale(app,"reps",1,4);dale(app,"rest",-1,2);
      expect(guarda(app)).toEqual({[E]:{[PB]:{sets:d.sets+1,reps:d.reps+4,rest:90}}});expect(app.doc.activeElement).toBe(b(app,"rest",-1));
      expect(meta(app,PB)).toContain((d.sets+1)+" × "+(d.reps+4));expect([v(app,"sets"),v(app,"reps"),v(app,"rest")]).toEqual([String(d.sets+1),String(d.reps+4),"1:30 min"]);
      const m2=app.w.minutosCon(E,null,true);expect(m2).not.toBe(m);expect(txt(caja(app))).toContain("~"+m2+" min");expect(txt(app.$("#dice"))).toContain("Descanso: 90 segundos. La rutina dura unos "+m2+" minutos");
      app.w.openRoutine(E);expect(txt(app.$('#routine .ex[data-ex="'+PB+'"]'))).toContain((d.sets+1)+" × "+(d.reps+4));app.reiniciarMemoria();});
    test("guarda lo mismo que guarda el entrenador, y la propuesta pide esas repeticiones (HU-112)",async app=>{
      await app.w.entCarga();const id="jalon_pecho";await abre(app,T,id);
      dale(app,"sets",-1);dale(app,"reps",1,2);dale(app,"rest",1,2);const mia=guarda(app);
      expect(app.w.rangoEn(T,id)).toEqual([12,16]);expect(app.w.suggestLoad(id).reps).toBe(12);
      siembra(app,{});app.w.crDosis(T,id,{series:3,reps:12,descanso_s:150});expect(guarda(app)).toEqual(mia);
      /* volver con − a lo que traia no deja nada escrito */
      await abre(app,T,id);dale(app,"reps",1);dale(app,"reps",-1);dale(app,"sets",1);dale(app,"sets",-1);expect(guarda(app)).toEqual({});app.reiniciarMemoria();});
    test("«Como venía» vuelve a lo del programa y «Deshacer» a como estaba al abrir la fila; lo de los demás no se toca",async app=>{
      const ya={[E]:{[PB]:{sets:3,reps:10},[EL]:{sets:2}},[P]:{hack_squat:{rest:90}}},copia=()=>JSON.parse(JSON.stringify(ya)),f=app.ev("EX")[PB];
      await abre(app,E,PB,{rp_doses:copia()});expect(accion(app,"Deshacer")).toBeFalsy();expect(txt(accion(app,"Como venía"))).toContain(f.sets+" × "+f.reps);
      dale(app,"sets",1);toca(app,accion(app,"Deshacer"));expect(guarda(app)).toEqual(ya);expect(v(app,"sets")).toBe("3");expect(accion(app,"Deshacer")).toBeFalsy();
      toca(app,accion(app,"Como venía"));const s=copia();delete s[E][PB];expect(guarda(app)).toEqual(s);expect(v(app,"sets")).toBe(String(f.sets));
      expect(accion(app,"Como venía")).toBeFalsy();expect(app.$('#editor .ex[data-ex="'+PB+'"]').contains(app.doc.activeElement)).toBe(true);
      toca(app,accion(app,"Deshacer"));expect(guarda(app)).toEqual(ya);app.reiniciarMemoria();});
    test("los topes son los del entrenador; en el tope el botón lo dice y no hace nada, y lo que ya pasaba no se recorta solo",async app=>{
      await app.w.entCarga();const mal=[],suyo={sets:"series",reps:"reps",holdSec:"segundos",rest:"descanso_s"};
      for(const [k,id] of [[E,PB],[A,HO],[Q,EQU],[E,CA]]){await abre(app,k,id);if(!caja(app))throw new Error(id+" no está en "+k);
        for(const c of ["sets","reps","holdSec","rest"])if(b(app,c,1))for(const s of [-1,1]){let n=0;while(b(app,c,s).getAttribute("aria-disabled")!=="true"&&n++<80)dale(app,c,s);
          const x=dd(app,k,id)[c],antes=JSON.stringify(guarda(app)),y=z=>app.w.crRango({[suyo[c]]:z},id);dale(app,c,s);
          if(JSON.stringify(guarda(app))!==antes)mal.push([id,c,s,"pasa del tope"]);
          /* un minuto es lo menos de caminadora: el entrenador deja menos, pero nadie camina cinco segundos */
          if(y(x)||!y(x+s)&&!(id===CA&&s<0))mal.push([id,c,x,y(x)||"el entrenador deja más"]);}}
      expect(mal).toEqual([]);
      await abre(app,E,PB,{rp_doses:{[E]:{[PB]:{sets:8}}}});expect(v(app,"sets")).toBe("8");dale(app,"sets",1);expect(dd(app,E,PB).sets).toBe(8);dale(app,"sets",-1);expect(dd(app,E,PB).sets).toBe(7);app.reiniciarMemoria();});
    test("un estiramiento lleva tiempo por lado; el cardio, solo sus minutos; y el que sube la app, sin tiempo y dice por qué",async app=>{
      await abre(app,A,HO);expect(rotulos(app)).toEqual(["Series","Tiempo por lado","Descanso"]);expect(v(app,"holdSec")).toBe("30 s");dale(app,"holdSec",1);expect(guarda(app)[A][HO]).toEqual({holdSec:35});
      await abre(app,E,CA);expect(rotulos(app)).toEqual(["Tiempo"]);expect(v(app,"holdSec")).toBe("5 min");dale(app,"holdSec",1);expect(dd(app,E,CA).holdSec).toBe(360);expect(meta(app,CA)).toContain("6 min");
      await abre(app,Q,EQU);expect(rotulos(app)).toEqual(["Series","Descanso"]);expect(txt(caja(app))).toContain("El tiempo lo sube la app");
      await abre(app,"salud_fuerza_b","remo_db");expect(rotulos(app)[1]).toBe("Repeticiones por lado");app.reiniciarMemoria();});
    test("los pasos caen en redondo: de 25 segundos de descanso, a 30 o a 15",async app=>{
      await abre(app,A,"dead_bug");expect(v(app,"rest")).toBe("25 s");dale(app,"rest",1);expect(v(app,"rest")).toBe("30 s");dale(app,"rest",-1);expect(v(app,"rest")).toBe("15 s");
      dale(app,"rest",-1);expect([v(app,"rest"),dd(app,A,"dead_bug").rest]).toEqual(["0 s",0]);app.reiniciarMemoria();});
    test("en semana de descarga se cambia lo de siempre, no la mitad de hoy, y lo dice",async app=>{
      const D=F.dueno(),f=n=>{const x=new Date();x.setDate(x.getDate()+n);return app.w.ds(x);};D.rp_deload={from:f(-1),to:f(5)};delete D.rp_doses;delete D.rp_session;await abre(app,E,PB,D);
      const n=app.ev("EX")[PB].sets;expect(app.w.dose(E,PB).sets).toBe(Math.ceil(n/2));expect(v(app,"sets")).toBe(String(n));expect(meta(app,PB)).toContain(n+" × ");expect(txt(caja(app))).toContain("Semana de descarga");
      dale(app,"sets",1);expect(guarda(app)[E][PB]).toEqual({sets:n+1});app.reiniciarMemoria();});
    test("sin sitio en el teléfono no cambia nada y se dice",async app=>{
      await abre(app,E,PB);const S=app.w.Storage.prototype,g=S.setItem;S.setItem=function(k){if(k==="rp_doses"){const e=new Error("lleno");e.name="QuotaExceededError";throw e;}return g.apply(this,arguments);};
      try{dale(app,"sets",1);}finally{S.setItem=g;}
      expect(v(app,"sets")).toBe(String(app.ev("EX")[PB].sets));expect(txt(app.$("#toast"))).toContain("No cupo en el teléfono");app.reiniciarMemoria();});
    test("arrastrar desde una fila abierta la cierra entera, con lo de la dosis",async app=>{
      await abre(app,E,PB);const a=app.$('#editor .ex[data-ex="'+EL+'"] .edasa'),r=a.getBoundingClientRect(),ev=(t,el)=>el.dispatchEvent(new app.w.PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,button:0,clientX:20,clientY:r.top+20}));
      ev("pointerdown",a);const queda=[caja(app),app.$("#editor .edops")];ev("pointerup",app.doc);expect(queda).toEqual([null,null]);app.reiniciarMemoria();});
    test("cabe y se toca de 320 a 1366 px, también con la letra al doble",async app=>{
      const mal=[],R=app.doc.documentElement;await aCada(app,TAMANOS,[100,130,200],async q=>{for(const [k,id] of [[E,PB],[A,HO]]){await abre(app,k,id);dale(app,"sets",1);dale(app,"rest",1,id===PB?1:8);app.quieto();
        const cj=caja(app).getBoundingClientRect();if(R.scrollWidth>R.clientWidth)mal.push(q+id+" se sale");
        app.$$("#editor .eddosis button").forEach(x=>{const r=x.getBoundingClientRect();if(r.width<44||r.height<44||r.left<cj.left-.5||r.right>cj.right+.5)mal.push(q+id+" "+(x.dataset.c||"")+txt(x)+" "+Math.round(r.width)+"x"+Math.round(r.height));});
        app.$$("#editor .eddosis .lab,#editor .eddosis [data-v]").forEach(x=>{if(x.scrollWidth>x.clientWidth+1)mal.push(q+id+" cortado "+txt(x));});
        app.$$("#editor .eddosis [data-v]").forEach(x=>{if(lineas(app,x)>1)mal.push(q+id+" partido "+txt(x));});}});
      app.reiniciarMemoria();expect(mal).toEqual([]);});
  });

  /* ---------- 2. los avisos no tapan ni se comen un toque ---------- */
  escenario("A mano (HU-125) · los avisos",F.dueno,()=>{
    const Q=["button","[role=button]","[role=switch]","[role=checkbox]","input","select","textarea","summary","a"].map(x=>".view.active "+x).join(",")+",#nav .tab";
    const cajas=(app,q)=>app.$$(q||Q).map(e=>{const r=e.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,n:(e.getAttribute("aria-label")||txt(e)).slice(0,30)};}).filter(r=>r.r-r.l>0);
    const pisa=(t,cs)=>cs.filter(c=>c.l<t.right-1&&c.r>t.left+1&&c.t<t.bottom-1&&c.b>t.top+1).map(c=>c.n);
    /* lo que tapa el aviso, si habia donde ponerlo sin tapar nada (de 2 en 2) */
    const tapa=(app,q)=>{app.quieto();const el=app.$("#toast"),t=el.getBoundingClientRect(),cs=cajas(app,q),mal=pisa(t,cs);if(!mal.length)return "";
      const H=app.w.innerHeight;let hay=null;for(let y=8;y+t.height<=H&&hay==null;y+=2)if(!pisa({left:t.left,right:t.right,top:y,bottom:y+t.height},cs).length)hay=y;
      return hay==null?"":"tapa "+mal.join(", ")+" en "+Math.round(t.top)+", con sitio en "+hay;};
    const AVISOS={salta:app=>app.w.avisaVuelve(PB,true),vuelve:app=>app.w.avisaVuelve("extension_triceps_sobrecabeza_polea"),lleno:app=>app.w.toast(app.ev("NO_CUPO_LISTA"),7000),salto:app=>app.w.toast(app.w.ic("check","sm")+" Salto de 2,5 kg guardado"),deshacer:app=>app.w.avisaLista("Se queda en esta rutina",()=>true)};
    const calla=app=>{app.ev("clearTimeout(toastT);toastCierra()");app.$("#toast").classList.remove("show");};
    const serie=(app,n)=>{app.reiniciarMemoria();app.sembrar(F.dueno());app.w.openRoutine(E);app.w.startRoutine(PB);
      if(n)app.ev('sessionLog.'+PB+'=Array.from({length:'+n+'},(_,i)=>({w:30,reps:8,t:i+1}));stepi=steps.findIndex(s=>s.id==="'+PB+'"&&s.setNo==='+(n+1)+');renderStep()');};
    test("en la serie, ninguno tapa un control si hay dónde ponerlo, con cualquier letra; tampoco al desplazar",async app=>{
      const mal=[];await aCada(app,[[320,640],[360,740],[390,844]],[100,130,200],async q=>{for(const n of [0,3]){serie(app,n);
        for(const a in AVISOS){app.w.scrollTo(0,0);AVISOS[a](app);let x=tapa(app);if(x)mal.push(q+a+" con "+n+": "+x);
          /* ni la pregunta de las que quedaban, ni otro rotulo, si cabe en otra parte */
          x=tapa(app,Q+",#guided .rirrow>span,"+app.ev("ROTULOS"));if(x)mal.push(q+a+" con "+n+", rótulos: "+x);
          app.w.scrollTo(0,150);app.w.recolocaAviso(true);x=tapa(app);if(x&&a!=="deshacer")mal.push(q+a+" con "+n+", desplazado: "+x);calla(app);}}});
      app.reiniciarMemoria();expect(mal).toEqual([]);});
    test("en la rutina, el editor, el calendario y Ajustes, igual; y nunca encima del botón fijo",async app=>{
      const mal=[];await aCada(app,[[320,640],[390,844],[820,1180]],[100,130],async q=>{app.reiniciarMemoria();app.sembrar(F.dueno());
        for(const [v,f] of [["rutina",()=>app.w.openRoutine(E)],["editor",()=>app.w.openEditor(E,PB)],["calendario",()=>{app.w.show("history");app.w.renderHistory();}],["ajustes",()=>{app.w.show("settings");app.w.renderSettings();}]]){f();app.w.scrollTo(0,0);
          for(const a in AVISOS){AVISOS[a](app);const x=tapa(app),t=app.$("#toast").getBoundingClientRect();if(x)mal.push(q+v+" "+a+": "+x);
            const fijos=app.$$(".view.active .cta .btn").map(b=>{const r=b.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,n:"el botón fijo"};});
            if(pisa(t,fijos).length)mal.push(q+v+" "+a+": tapa el botón fijo");calla(app);}}});
      app.reiniciarMemoria();expect(mal).toEqual([]);});
    test("el que sale justo cuando el dedo iba a un control no se queda el toque; a la vista un rato, se cierra y nada más",async app=>{
      serie(app);const t=app.$("#toast"),bot=t=>app.$$("#guided .sq.rep").find(b=>b.getAttribute("aria-label")===t),reps=()=>app.ev("curReps");
      const encima=(f,b)=>{f();const r=bot(b||"Más reps").getBoundingClientRect();t.classList.add("arriba");t.style.bottom="";t.style.top=(r.top-4)+"px";t.style.left="8px";t.style.right="8px";t.style.minHeight=(r.height+8)+"px";t.style.width="auto";app.quieto();
        const x=r.left+r.width/2,y=r.top+r.height/2,e=app.doc.elementFromPoint(x,y);expect(t.contains(e)).toBe(true);return ()=>e.dispatchEvent(new app.w.MouseEvent("click",{bubbles:true,cancelable:true,detail:1,clientX:x,clientY:y}));};
      try{app.calma();const n=reps();encima(()=>app.w.avisaVuelve(PB,true))();expect([reps(),t.classList.contains("show")]).toEqual([n+1,false]);
        const pulsa=encima(()=>app.w.avisaVuelve(PB,true));app.calma();pulsa();expect([reps(),t.classList.contains("show")]).toEqual([n+1,false]);
        /* con Deshacer sigue a la vista: lo que se puede deshacer no se pierde por eso */
        encima(()=>app.w.avisaLista("Se queda",()=>true),"Menos reps")();expect([reps(),t.classList.contains("show")]).toEqual([n,true]);}
      finally{t.style.minHeight=t.style.width="";calla(app);app.reiniciarMemoria();}});
    test("saltar desde «Lo que queda» lo dice corto",app=>{serie(app);app.w.avisaVuelve("extension_triceps_sobrecabeza_polea",true);expect(app.texto("#toast")).toBe("Luego, el que dejaste");calla(app);app.reiniciarMemoria();});
  });
})();
