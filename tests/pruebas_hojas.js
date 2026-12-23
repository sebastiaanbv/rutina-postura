/* Las hojas suben y bajan (HU-75, DISENO 7): las cinco con la misma entrada y
   la misma salida, vengan del atras, de un boton o del velo. .show significa
   abierta y se quita en el acto; .sale la tiene a la vista mientras baja, sin
   toques ni foco. Corre en las dos pasadas: con menos movimiento es un fundido
   corto y sin desplazamiento. */
(function(){
  const F=Fixtures,HOJAS=["planov","swapov","finov","iaov","masov"],E="press_banca_db",K="gym_empuje";
  const est=(app,id,ps)=>app.w.getComputedStyle(app.$("#"+id+(ps?"":" .ovcard")),ps);
  /* lo que se esta moviendo de una hoja: [{de, que, ms, curva}] */
  const mueve=(app,id)=>app.$("#"+id).getAnimations({subtree:true}).filter(a=>a.effect.pseudoElement==="::before"||a.effect.target.classList.contains("ovcard"))
    .map(a=>({de:a.effect.pseudoElement?"velo":"hoja",que:a.transitionProperty,ms:a.effect.getTiming().duration,curva:a.effect.getTiming().easing}));
  /* "cubic-bezier(.05,.7,.1,1)" y "cubic-bezier(0.05, 0.7, 0.1, 1)" son la misma */
  const nums=t=>(String(t).match(/-?[\d.]+/g)||[]).map(Number).join(" "),
    curva=(app,t)=>nums(app.w.getComputedStyle(app.doc.documentElement).getPropertyValue(t));
  const abierta=(app,id)=>app.$("#"+id).classList.contains("show");
  const fuera=(app,id)=>app.w.getComputedStyle(app.$("#"+id)).display==="none";
  /* que hay bajo el dedo: el id de la hoja que se lo queda, o null */
  const toca=(app,x,y)=>{const el=app.doc.elementFromPoint(x,y),h=el&&el.closest(".hoja");return h?h.id:null;};
  const limpia=app=>{HOJAS.forEach(i=>{app.$("#"+i).classList.remove("show","sale");});app.reiniciarMemoria();};
  /* cada hoja, abierta como la abre la persona */
  const abre={
    planov:app=>app.w.openPlan(0),
    swapov:app=>{app.w.openRoutine(K);app.w.openSwap(K,E);},
    finov:app=>{app.w.openRoutine(K);app.w.toggleCheck(E,0);app.w.openFinish();},
    iaov:app=>{app.w.pushHist({ov:"ia"});app.w.abreHoja("iaov");},
    masov:app=>{app.w.openRoutine(K);app.w.startRoutine(E);app.abreMas();}};
  const oye=app=>app.ev("sordoT=hojaT=-Infinity");
  /* corre fn y dice que hojas se cerraron por cierraHoja */
  async function cierres(app,fn){const orig=app.w.cierraHoja,l=[];app.w.cierraHoja=id=>{l.push(id);return orig(id);};
    try{await fn();}finally{app.w.cierraHoja=orig;}return l;}

  escenario("Hojas · suben y bajan (HU-75)",F.dueno,()=>{
    HOJAS.forEach(id=>test("#"+id+": al abrir, el velo se funde y la hoja sube desde el borde; al cerrar baja en menos tiempo",async app=>{
      const alto=app.w.innerHeight,h=app.$("#"+id),c=h.querySelector(".ovcard");limpia(app);
      try{app.w.abreHoja(id);
        const entra=mueve(app,id),y0=c.getBoundingClientRect().top,op=()=>+est(app,id,"::before").opacity;
        expect(op()).toBe(0);
        if(Pruebas.reducido){expect(y0).toBeLessThan(alto);expect(+est(app,id).opacity).toBe(0);}
        else expect(y0).toBeCloseTo(alto,0);
        app.quieto();expect(c.getBoundingClientRect().bottom).toBeCloseTo(alto,0);expect([op(),+est(app,id).opacity]).toEqual([1,1]);
        app.w.cierraHoja(id);expect(abierta(app,id)).toBe(false);
        const sale=mueve(app,id);expect(fuera(app,id)).toBe(false);
        /* solo transform y opacity; con menos movimiento, solo el fundido */
        const que=Pruebas.reducido?["hoja opacity","velo opacity"]:["hoja transform","velo opacity"];
        [entra,sale].forEach(l=>expect(l.map(x=>x.de+" "+x.que).sort()).toEqual(que));
        if(Pruebas.reducido)entra.concat(sale).forEach(x=>expect(x.ms<=150).toBe(true));
        else{entra.forEach(x=>expect([x.ms,nums(x.curva)]).toEqual([240,curva(app,"--ease-enter")]));
          sale.forEach(x=>expect([x.ms,nums(x.curva)]).toEqual([180,curva(app,"--ease-exit")]));}
        app.quieto();await null;await app.espera(0);expect(fuera(app,id)).toBe(true);expect(h.classList.contains("sale")).toBe(false);
      }finally{limpia(app);}}));
    test("la que se está cerrando no recibe toques ni foco desde el primer momento, y lo de debajo sí",app=>{
      limpia(app);const h=app.$("#planov");
      try{app.w.abreHoja("planov");app.quieto();const b=h.querySelector(".ovpie button"),r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
        expect(toca(app,x,y)).toBe("planov");expect(toca(app,x,10)).toBe("planov");b.focus();expect(app.doc.activeElement===b).toBe(true);
        app.w.cierraHoja("planov");expect(b.getClientRects().length).toBe(1);
        expect(toca(app,x,y)).toBe(null);expect(toca(app,x,10)).toBe(null);
        const o=app.$(".nav .tab");o.focus();b.focus();expect(app.doc.activeElement===o).toBe(true);
        /* reabrir a medias: vuelve a oir en el acto */
        app.w.abreHoja("planov");app.quieto();expect(h.inert).toBe(false);expect(toca(app,x,y)).toBe("planov");b.focus();expect(app.doc.activeElement===b).toBe(true);
      }finally{limpia(app);}});
    test("abrir y cerrar rápido, la misma o dos a la vez, no deja ninguna a medias ni un velo que tape la pantalla",async app=>{
      limpia(app);
      try{await Pruebas.tiempoReal(async()=>{
          for(let i=0;i<8;i++){const a=HOJAS[i%5],b=HOJAS[(i+1)%5];
            app.w.abreHoja(a);if(i%2)await app.espera(15*i);app.w.cierraHoja(a);app.w.abreHoja(b);await app.espera(i%3*40);app.w.abreHoja(a);app.w.cierraHoja(b);await app.espera(10);app.w.cierraHoja(a);}});
        /* lo que aun baje, que acabe: con el reloj virtual de run.py no siempre se pinta */
        app.quieto();await app.espera(0);expect(HOJAS.filter(id=>!fuera(app,id))).toEqual([]);
        expect(app.$$(".hoja.show,.hoja.sale")).toHaveLength(0);
        [[200,10],[200,400],[200,790]].forEach(p=>expect(toca(app,p[0],p[1])).toBe(null));
        /* y si lo ultimo fue abrir, queda abierta, en su sitio y se puede usar */
        await Pruebas.tiempoReal(async()=>{app.w.abreHoja("planov");app.w.cierraHoja("planov");await app.espera(40);app.w.abreHoja("planov");await app.espera(700);});
        expect(abierta(app,"planov")).toBe(true);expect(fuera(app,"planov")).toBe(false);expect(app.$("#planov").inert).toBe(false);
        app.quieto();const r=app.$("#planov .ovcard").getBoundingClientRect();expect(r.bottom).toBeCloseTo(app.w.innerHeight,0);expect(toca(app,200,r.top+20)).toBe("planov");
      }finally{limpia(app);}});
    test("reabrir a mitad de la bajada sigue desde donde va, sin salto",async app=>{
      if(Pruebas.reducido)return;limpia(app);const c=app.$("#planov .ovcard"),y=()=>c.getBoundingClientRect().top;
      try{app.w.abreHoja("planov");app.quieto();const arriba=y();app.w.cierraHoja("planov");
        const a=c.getAnimations()[0];a.pause();a.currentTime=120;const medio=y();expect(medio).toBeGreaterThan(arriba+1);expect(medio).toBeLessThan(app.w.innerHeight-1);
        app.w.abreHoja("planov");expect(y()).toBeCloseTo(medio,0);app.quieto();expect(y()).toBeCloseTo(arriba,0);
      }finally{limpia(app);}});
  });

  escenario("Hojas · todas las salidas son la misma (HU-75)",F.dueno,()=>{
    HOJAS.forEach(id=>test("#"+id+" se cierra igual con el atrás, la X, «Cerrar» y el velo",async app=>{
      const salidas={"atrás":()=>app.w.history.back(),X:()=>app.$("#"+id+" .ovhead .x").click(),velo:()=>app.$("#"+id).click()};
      if(app.$("#"+id+" .ovpie"))salidas.Cerrar=()=>app.$("#"+id+" .ovpie button").click();
      for(const n of Object.keys(salidas)){
        app.sembrar(F.dueno);limpia(app);app.w.exitToHome();await app.espera(60);
        abre[id](app);await app.espera(20);oye(app);app.quieto();expect(n+" "+abierta(app,id)).toBe(n+" true");
        const foto=app.foto();
        /* a medio cerrar se mira en el momento en que se cierra: mirar cada 25 ms puede llegar tarde */
        let medio=null;const ve=()=>{if(medio===null&&!abierta(app,id))medio=fuera(app,id);};app.w.addEventListener("popstate",ve);
        const l=await cierres(app,async()=>{salidas[n]();ve();await app.hasta(()=>!abierta(app,id),3000,"que se cierre con "+n);ve();});app.w.removeEventListener("popstate",ve);
        expect([n,l]).toEqual([n,[id]]);expect((app.w.history.state||{}).ov).toBe(undefined);
        expect(medio).toBe(false);app.quieto();await app.espera(0);expect([n,fuera(app,id)]).toEqual([n,true]);expect(app.foto()).toEqual(foto);}
      limpia(app);app.ev("sordoT=-Infinity");app.sembrar(F.dueno);app.w.exitToHome();await app.espera(60);}));
    test("el velo no cierra con el segundo toque del que la abrió ni donde se escribe, y el doble toque en él no llega a lo de debajo",async app=>{
      limpia(app);const h=app.$("#swapov");
      try{app.w.openRoutine(K);const pila=app.w.history.length;app.w.openSwap(K,E);
        app.ev("sordoT=-Infinity");h.click();await app.espera(60);expect(abierta(app,"swapov")).toBe(true);
        /* un ejercicio propio a medio escribir */
        app.w.openCustomForm(K);expect(!!h.querySelector("input")).toBe(true);oye(app);h.click();await app.espera(60);expect(abierta(app,"swapov")).toBe(true);
        app.w.pintaCambio(K,E);oye(app);
        /* tocar dentro de la hoja no es tocar el velo */
        app.$("#swapov .ovhead .t").click();await app.espera(60);expect(abierta(app,"swapov")).toBe(true);
        let n=0;const abajo=()=>{n++;};app.$("#routine").addEventListener("click",abajo);
        h.click();app.$("#routine").click();expect(n).toBe(0);await app.hasta(()=>!abierta(app,"swapov"),3000,"que se cierre");
        app.$("#routine").click();expect(n).toBe(0);app.ev("sordoT=-Infinity");app.$("#routine").click();expect(n).toBe(1);app.$("#routine").removeEventListener("click",abajo);
        expect(app.activa()).toBe("routine");expect(app.w.history.length).toBe(pila+1);
      }finally{limpia(app);app.w.exitToHome();await app.espera(60);}});
    test("revisando un dictado, tocar el velo no lo tira, aunque la hoja no tenga ningún campo",async app=>{
      limpia(app);const h=app.$("#iaov");
      try{app.w.openRoutine(K);abre.iaov(app);
        app.ev('iaD={k:"'+K+'",fase:"confirmar",texto:"plancha",error:"",filas:[{ejercicio_id:"caminadora",segundos:300}],noEnt:[],perm:["caminadora","'+E+'"],dolor:false,ctrl:null,n:0,rec:null,elige:null,guardado:false};iaPinta()');
        for(const elige of ["null","0"]){app.ev("iaD.elige="+elige+";iaPinta()");
          h.querySelectorAll("input,textarea").forEach(x=>x.remove());
          oye(app);h.click();await app.espera(60);expect([elige,abierta(app,"iaov"),app.ev("iaD.filas.length")]).toEqual([elige,true,1]);}
        oye(app);app.$("#iaov .ovhead .x").click();await app.hasta(()=>!abierta(app,"iaov"),3000,"que se cierre con la X");
      }finally{app.ev("iaD=null");limpia(app);app.w.exitToHome();await app.espera(60);}});
    /* HU-115: la entrada de la hoja no decia que habia debajo, y recargar dejaba en Inicio */
    test("recargar con una hoja abierta deja en la pantalla de debajo, sin la hoja, y el atrás va a donde iba",async app=>{
      const v=app=>(app.w.history.state||{}).v||"",otra=(ov,id)=>{app.w.pushHist({ov:ov});app.w.abreHoja(id);},casos=[
        ["calendario","history",()=>{app.$('.nav .tab[data-v="history"]').click();oye(app);app.w.openCalLog();},"home"],
        ["rutina","routine",()=>{app.w.openRoutine(K);app.w.openSwap(K,E);},"home"],
        ["editor","editor",()=>{app.w.openRoutine(K);app.w.openEditor(K,E);app.w.openAlt(E);},"routine"],
        ["guiado, con «Más»","guided",()=>{app.w.openRoutine(K);app.w.startRoutine(E);app.abreMas();},"routine"],
        ["guiado, con una que se abrió desde «Más»","guided",()=>{app.w.openRoutine(K);app.w.startRoutine(E);app.abreMas();otra("swap","swapov");},"routine"],
        ["dos hojas","routine",()=>{app.w.openRoutine(K);app.w.openSwap(K,E);otra("ia","iaov");},"home"],
        ["Inicio","home",()=>app.w.openPlan(0),null],
        ["un tema de Ajustes","settings",()=>{app.ajuste("recordatorios");otra("ia","iaov");},"settings"]];
      try{for(const [n,donde,abrir,antes] of casos){app.sembrar(F.dueno);limpia(app);app.w.exitToHome();await app.espera(60);abrir();oye(app);
          expect([n,!!(app.w.history.state||{}).ov]).toEqual([n,true]);await app.recargar();
          await app.hasta(()=>v(app)===donde,3000,"que se gaste la entrada de la hoja: "+n);await app.espera(30);
          expect([n,app.activa(),app.$$(".hoja.show").length]).toEqual([n,donde,0]);if(donde==="settings")expect(!!app.$("#remTog")).toBe(true);
          if(antes){app.w.history.back();await app.hasta(()=>v(app)===antes&&app.activa()===antes&&!app.$("#setBody #remTog"),3000,"el atrás desde "+n);}}
      }finally{limpia(app);app.w.exitToHome();await app.espera(60);}});
    test("con un entreno de otro día sin cerrar, recargar con una hoja abre su aviso y no se pierde",async app=>{
      try{await app.arrancar(F.sinCerrar);expect(abierta(app,"finov")).toBe(true);await app.recargar();await app.espera(60);
        expect([app.activa(),abierta(app,"finov")]).toEqual(["home",true]);expect(!!app.leer("rp_session")).toBe(true);
      }finally{limpia(app);app.sembrar({});app.w.exitToHome();await app.espera(60);}});
    test("nadie cierra una hoja por su cuenta: todo el código pasa por cierraHoja",async()=>{
      const s=(await Pruebas.fuente()).replace(/\/\*[\s\S]*?\*\//g,"");
      expect(s.match(/\$\(["'](?:planov|swapov|finov|iaov|masov)["']\)\.classList\.(?:add|remove|toggle)/g)).toBe(null);
      expect((s.match(/cierraHoja\("/g)||[]).length).toBeGreaterThan(7);});
    test("el aviso flotante sale bajando, igual que entró y más rápido",app=>{
      const t=app.$("#toast"),dt=()=>t.getAnimations().map(a=>a.transitionProperty+" "+a.effect.getTiming().duration+" "+nums(a.effect.getTiming().easing)).sort();
      try{app.w.toastFuera();t.classList.remove("show");app.quieto();app.w.getComputedStyle(t).opacity;
        app.w.toast("Aviso");const entra=dt();app.quieto();const y=t.getBoundingClientRect().top;
        t.click();expect(t.classList.contains("show")).toBe(false);const sale=dt(),c=(d,k)=>["opacity","transform"].map(p=>p+" "+d+" "+curva(app,k));
        expect(entra).toEqual(Pruebas.reducido?[]:c(240,"--ease-enter"));expect(sale).toEqual(Pruebas.reducido?[]:c(180,"--ease-exit"));
        app.quieto();expect(t.getBoundingClientRect().top).toBeGreaterThan(y+8);
      }finally{t.classList.remove("show");}});
  });
})();
