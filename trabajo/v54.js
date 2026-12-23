// mide a 6x: abrir en frio, cambiar de pestaña, abrir rutina, anotar, abrir hojas. Con 2 años de registros.
process.env.APP=process.env.APP||"/tmp/claude-0/s/413735087507/scratchpad/wt/v54";
const {inicia}=require("../veh50/lib.js");
(async()=>{const J=await inicia();const F=J.F;const d=F.dosAnos();const base=typeof d==="object"?d:{};
  const p=await J.app(50,base,{w:390,h:844});
  console.log(await p.evaluate(()=>({kb:Math.round(JSON.stringify(localStorage).length/1024),registros:Object.values(JSON.parse(localStorage.rp_logs)).reduce((a,l)=>a+l.length,0)})));
  const c=await p.context().newCDPSession(p);await c.send("Emulation.setCPUThrottlingRate",{rate:6});
  const abre=[];await p.addInitScript(()=>{const o=new MutationObserver(()=>{const h=document.querySelector("#home,#v-home,[id*=home i]");if(h&&/Empezar|Hoy toca|Descanso/.test(h.textContent)){window.__ini=performance.now();o.disconnect();requestAnimationFrame(()=>setTimeout(()=>{window.__pin=performance.now();},0));}});o.observe(document,{childList:true,subtree:true});});
  for(let i=0;i<4;i++){await p.goto(p.base+"vacia");await p.goto(p.base,{waitUntil:"load"});await p.waitForFunction("window.__pin&&typeof ROUTINES!=='undefined'||performance.now()>15000",null,{timeout:20000});await p.waitForTimeout(400);
    abre.push(await p.evaluate(()=>[Math.round((performance.getEntriesByType("paint").find(x=>x.name==="first-contentful-paint")||{}).startTime||0),Math.round(window.__pin||-1)].join("/")));}
  console.log("abrir: primer pintado / Inicio pintado (ms)",abre.join("  "));
  const mide=async(n,f)=>{const v=[];for(let i=0;i<4;i++)v.push(await p.evaluate(async f=>{const g=eval("("+f+")");await new Promise(r=>setTimeout(r,250));const t=performance.now();g();const s=performance.now();await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));return [Math.round(s-t),Math.round(performance.now()-t)];},f.toString()));console.log(n.padEnd(26),"codigo",v.map(x=>x[0]).join(" "),"| hasta pintar",v.map(x=>x[1]).join(" "));};
  const K=await p.evaluate(()=>Object.keys(ROUTINES).find(k=>/pierna/.test(k)));console.log("rutina",K);
  const G=await p.evaluate(()=>[typeof goTab,typeof showTab,typeof openRoutine,typeof openAddEx,typeof openAlt,typeof openGuided].join());console.log(G);
  global.P=p;
  for(const t of ["home","history","progress","settings"])await mide("pestaña "+t,new Function("const b=document.querySelector('[data-v=\""+t+"\"]');if(!b)throw Error('sin pestaña '+document.querySelector('nav').outerHTML.slice(0,400));b.click()"));
  await mide("abrir rutina",new Function("openRoutine('"+K+"')"));
  await mide("agregar ejercicio",new Function("openAddEx('"+K+"')"));
  await mide("buscar «remo man»",new Function("const q=document.getElementById('addq');q.value='remo man';q.dispatchEvent(new Event('input',{bubbles:true}))"));
  console.log("errores",p.err);await J.fin();})().catch(e=>{console.error(e);process.exit(1);});
