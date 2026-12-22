const {inicia}=require("./lib");(async()=>{const X=await inicia();const out=__dirname+"/";try{
 const D=X.F.conHoy(X.F.dueno(),{plan:"gym_empuje"});
 for(const [t,c] of [["light","h"],["dark","m"]]){D.rp_theme=t;D.rp_prefs=Object.assign({},D.rp_prefs,{cuerpo:c});const p=await X.app(47,D,{w:390,h:844});
 /* la lista de zonas, en los cuatro tamaños */
 await p.evaluate(()=>{const ids=["press_banca_db","remo_db","elevaciones_laterales","press_hombro_db","curl_barra","press_frances","dead_bug","bird_dog","hip_thrust_db","sentadilla_goblet","aductores_maquina","flexor_cadera","elevacion_pantorrilla","encogimientos_db","caminata_granjero","chin_tuck","cuello_flexion_supina","elevador_escapula","trapecio_superior","face_yoga","tmj_mandibula","mandibula_platisma","mewing_lengua","cuello_lateral_manual"];
  const d=document.createElement("div");d.id="mu";d.style.cssText="position:fixed;inset:0;z-index:99999;background:var(--bg);overflow:auto;display:flex;flex-wrap:wrap;gap:6px;padding:8px;align-content:flex-start";
  d.innerHTML=ids.map(i=>'<div style="width:86px;font-size:9px;text-align:center"><div class="diag" style="margin:auto">'+zonaSVG(i,"mini")+'</div>'+i.slice(0,17)+'</div>').join("")
   +ids.slice(0,12).map(i=>'<div class="diag big">'+zonaSVG(i,"fila")+'</div>').join("");document.body.appendChild(d);});
 await p.waitForTimeout(300);await p.screenshot({path:out+"zonas_"+t+".png"});
 await p.evaluate(()=>{document.getElementById("mu").innerHTML='<div style="width:100%;background:var(--diagram-bg);border-radius:16px;padding:12px;text-align:center"><div style="height:380px" id=cc>'+cuerpoCalor({pecho:1,espalda:.8,cuadriceps:.6,isquios:.3,gluteo:.5,biceps:.2,triceps:.7,delt_lateral:.4,delt_anterior:.9,core:.1})+'</div></div>'+panelZona("press_banca_db")+panelZona("sentadilla_goblet")+panelZona("chin_tuck");document.querySelector("#cc svg").style.cssText="height:100%;max-width:100%";});
 await p.waitForTimeout(200);await p.screenshot({path:out+"calor_"+t+".png"});console.log(t,p.err);await p.close();}
}finally{await X.fin();}})().catch(e=>{console.error(e);process.exit(1);});
