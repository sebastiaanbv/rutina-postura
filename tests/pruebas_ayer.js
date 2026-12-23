/* HU-133: anotar una molestia se ve al abrir «Más». */
(function(){
  const F=Fixtures,E="gym_empuje",T="gym_tiron",P="gym_pierna",MV="postura_movilidad",A="salud_fuerza_a",PB="press_banca_db";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const siembra=(app,d)=>{app.reiniciarMemoria();app.sembrar(d);app.w.mergeCustom();return d;};
  const oye=app=>app.ev("sordoT=hojaT=pintadoT=barraT=dolorT=-Infinity;pieEn=null");
  const toca=(app,el)=>{if(!el)throw new Error("no está el botón");oye(app);el.focus({preventScroll:true});el.click();};
  const aCada=async(app,tam,fn)=>{const fr=app.frame.style,w0=fr.width,h0=fr.height,R=app.doc.documentElement,z=R.style.fontSize;
    try{for(const [w,h,pc] of tam){fr.width=w+"px";fr.height=h+"px";R.style.fontSize=pc+"%";await app.espera(60);await fn(w+"x"+h+" al "+pc+" %: ",w,pc);}}
    finally{fr.width=w0;fr.height=h0;R.style.fontSize=z;await app.espera(60);}};
  const cierra=async(app,id)=>{const h=()=>app.$("#"+(id||"planov")).classList.contains("show");if(!h())return;oye(app);app.w.history.back();await app.hasta(()=>!h(),3000,"que cierre la hoja");await app.espera(30);};
  const boton=(app,donde,t)=>app.$$(donde+" button").find(b=>txt(b)===t);

  /* ---------- 1. la molestia, a la vista ---------- */
  escenario("Ayer y hoy (HU-133) · la molestia, a la vista en «Más»",F.dueno,()=>{
    const TAM=[[390,844,100],[360,740,130],[320,568,100]],
      sinSesion=de=>{const d=de();delete d.rp_session;d.rp_checks={};return d;},
      dolor=app=>app.$('#masBody [onclick*="togglePain"]'),
      abre=(app,d,k,id)=>{siembra(app,d);app.w.openRoutine(k);oye(app);app.w.startRoutine(id);oye(app);};
    test.pintado("al abrir «Más» se ve entera, sin desplazar, en un teléfono normal, con letra grande y en uno pequeño",async app=>{
      const mal=[];
      await aCada(app,TAM,async q=>{for(const [de,k] of [[F.dueno,E],[F.dueno,P],[F.madre,A]]){abre(app,sinSesion(de),k);const ids=[...new Set(app.ev("steps").map(x=>x.id))].filter(x=>/^reps/.test(app.ev("EX")[x].type));expect(ids.length).toBeGreaterThan(5);
          /* todos los de repeticiones de la rutina: tambien el de nombre mas largo y el ultimo, que no se puede dejar para despues */
          for(const id of ids){app.ev("stepi=pasoDe(steps,'"+id+"')");app.w.renderStep();app.abreMas();await app.espera(20);app.quieto();
            const c=app.$("#masov .ovcard"),b=dolor(app),r=b.getBoundingClientRect(),pie=app.$("#masov .ovpie").getBoundingClientRect(),en=y=>{const e=app.doc.elementFromPoint(r.left+r.width/2,y);return !!e&&b.contains(e);};
            expect(c.scrollTop).toBe(0);if(!(r.height>=44&&r.bottom<=pie.top+.5&&en(r.top+3)&&en(r.bottom-3)))mal.push(q+k+" "+id+": acaba en "+Math.round(r.bottom)+" y el pie empieza en "+Math.round(pie.top));
            app.w.cierraHoja("masov");}}});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
    test.pintado("va sola en su fila, separada de «Saltar ejercicio», y no cae donde estaba «Más»",async app=>{
      const mal=[];
      await aCada(app,TAM,async q=>{abre(app,sinSesion(F.dueno),E,PB);const m=app.$("#masBtn").getBoundingClientRect(),x=m.left+m.width/2,y=m.top+m.height/2;
        app.abreMas();await app.espera(20);app.quieto();const r=dolor(app).getBoundingClientRect(),s=app.$('#masBody [onclick*="guidedSkipExercise"]').getBoundingClientRect(),o=app.$('#masBody [aria-label="Una serie menos"]').getBoundingClientRect();
        if(r.top-s.bottom<8)mal.push(q+"a "+(r.top-s.bottom)+" px de «Saltar ejercicio»");if(o.top-r.bottom<8)mal.push(q+"a "+(o.top-r.bottom)+" px de las series");
        if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)mal.push(q+"cae bajo el dedo que abrió «Más»");await cierra(app,"masov");});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
    test("sigue sin oír durante 700 ms desde que se abre «Más», y al anotarla dice lo de siempre, con «Cambiar por…» debajo",async app=>{
      const d=sinSesion(F.dueno);d.rp_pain={[PB]:[F.fecha(9),F.fecha(5)]};abre(app,d,E,PB);await app.w.entCarga();await app.w.bibCarga();
      app.$("#masBtn").click();await app.espera(560);dolor(app).click();expect(dolor(app).getAttribute("aria-pressed")).toBe("false");
      oye(app);dolor(app).click();expect([dolor(app).getAttribute("aria-pressed"),app.leer("rp_pain")[PB].length]).toEqual(["true",3]);
      expect(txt(dolor(app))).toContain("Molestia anotada hoy: hoy sin subir");expect(dolor(app).nextElementSibling.classList.contains("cambiapor")).toBe(true);
      expect(app.$$("#masBody .massec>h3").map(txt)).toEqual(["Este ejercicio","El porqué y la última vez","Notas"]);expect(app.$$('#masBody [onclick*="togglePain"]')).toHaveLength(1);
      await app.cierraMas();app.reiniciarMemoria();});
  });
})();
