/* HU-130: «que sí se vea bien en pantalla completa». El muñeco de los músculos, tan grande como el
   sitio deje, y las pantallas de 1000 px o más: qué se pone en el ancho que sobraba, y que por
   debajo no cambia nada. */
(function(){
  const F=Fixtures,T="gym_tiron",P="gym_pierna",GA="gato_camello_pie",JA="jalon_pecho";
  const siembra=(app,D)=>{app.reiniciarMemoria();const d=typeof D==="function"?D():D;delete d.rp_session;app.sembrar(d);app.w.mergeCustom();return d;};
  const aTam=async(app,tam,fn)=>{const fr=app.frame.style,w0=fr.width,h0=fr.height,R=app.doc.documentElement,z=R.style.fontSize;
    try{for(const [w,h,pc] of tam){fr.width=w+"px";fr.height=h+"px";R.style.fontSize=(pc||100)+"%";await app.espera(80);await fn(w+"x"+h+(pc?" al "+pc+" %":"")+": ",w,h);}}
    finally{fr.width=w0;fr.height=h0;R.style.fontSize=z;await app.espera(80);}};
  const caja=e=>e.getBoundingClientRect(),
    /* lo que mide el cuerpo pintado, no su caja: la silueta es el primer <use> */
    dibujado=(app,sel)=>{const u=app.$$(sel).filter(e=>e.getClientRects().length).map(e=>e.querySelector("use")).filter(Boolean)[0];return u?caja(u):{width:0,height:0};},
    aLaVista=(app,e)=>{const r=caja(e);return r.height>0&&r.top>=-1&&r.bottom<=app.w.innerHeight+1;};

  /* ---------- 1. el muñeco ---------- */
  escenario("Ancho (HU-130) · el muñeco, grande",F.vacio,()=>{
    test.pintado("en «Cómo se hace» el cuerpo mide 140 px o más en el teléfono, sin quitarle alto a la figura, y en grande salen los dos lados",async app=>{
      const w=app.w,mal=[];for(const id of [JA,"prensa_inclinada","vuelos_posteriores_ligeros"])await w.figuraLista(w.figuraDe(id));
      await aTam(app,[[390,844],[360,740,130],[820,1180],[1440,900]],async(q,an)=>{for(const [k,id] of [[T,JA],[P,"prensa_inclinada"],[T,"vuelos_posteriores_ligeros"]]){siembra(app,F.dueno);w.openRoutine(k);w.startRoutine(id);w.openMas("como");await app.espera(60);
        const m=dibujado(app,"#masBody .gmap svg"),f=caja(app.$("#masBody .gfig svg")),g=caja(app.$("#masBody .gdiag"));
        if(m.height<(an<700?140:190))mal.push(q+id+": el cuerpo mide "+Math.round(m.height));if(f.height<(an<700?115:190))mal.push(q+id+": la figura mide "+Math.round(f.height));
        const n=app.$$("#masBody .gmap svg").filter(e=>e.getClientRects().length).map(e=>e.querySelectorAll("use.mpiel").length).join();if(n!==(an<700?"1":"2"))mal.push(q+id+": cuerpos "+n);
        app.$$("#masBody .gmap,#masBody .gfig,#masBody .ginfo").forEach(e=>{const r=caja(e);if(r.right>g.right+.5||r.bottom>g.bottom+.5||r.top<g.top-.5)mal.push(q+id+": se sale "+e.className);});
        await app.cierraMas();}});
      siembra(app,{});expect(mal).toEqual([]);});
    test.pintado("sin dibujo, el muñeco crece junto a los pasos sin que la letra encoja ni se escape un control",async app=>{
      const w=app.w,mal=[];await aTam(app,[[390,844],[412,915],[360,740,130],[360,640],[320,568]],async(q,an,al)=>{siembra(app,F.dueno);w.openRoutine(T);w.startRoutine(GA);await app.espera(60);
        const h=dibujado(app,"#guided .gpb .gvf svg").height,li=app.$$("#guided .gpt li"),b=app.$("#guided .gbtn"),t=caja(app.$("#guided .target"));
        if(!li.every(x=>x.getClientRects().length))mal.push(q+"falta un paso");if(!aLaVista(app,b)||t.bottom>caja(b).top+1)mal.push(q+"un control queda fuera");
        if(al>800&&!(h>=205))mal.push(q+"el cuerpo mide "+Math.round(h));if(al>800&&!app.$("#guided .gpt.g2"))mal.push(q+"la letra encogió");
        const o=app.$("#guided .gpt"),m=caja(app.$("#guided .gpb .gvf"));if(m.width&&m.right>caja(o).left+.5)mal.push(q+"el cuerpo pisa los pasos");});
      siembra(app,{});expect(mal).toEqual([]);});
  });
})();
