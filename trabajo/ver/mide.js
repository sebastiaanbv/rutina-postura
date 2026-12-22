const {inicia}=require("../veh82/lib");const zlib=require("zlib"),fs=require("fs");(async()=>{const X=await inicia();try{
 const R={};const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
 for(const [per,D] of [["dueno",X.F.conHoy(X.F.dueno(),{plan:"gym_empuje"})],["dosAnos",X.F.dosAnos()]]){const T={arranque:[],pinta:[]},v={};
  for(let i=0;i<5;i++){const p=await X.app(47,D,{w:390,h:844,antes:async p=>{const c=await p.context().newCDPSession(p);await c.send("Emulation.setCPUThrottlingRate",{rate:6});}});
   const t=await p.evaluate(()=>{const n=performance.getEntriesByType("navigation")[0],f=performance.getEntriesByName("first-contentful-paint")[0];return [n.domContentLoadedEventEnd,f?f.startTime:0];});T.arranque.push(t[0]);T.pinta.push(t[1]);
   for(const [n,js] of [["inicio","renderHome()"],["calendario",'renderState({v:"history"})'],["progreso",'renderState({v:"progress"})'],["ajustes",'renderState({v:"settings"})'],["rutina",'openRoutine("gym_empuje")'],["guiado",'startRoutine("press_banca_db")']]){
    const ms=await p.evaluate(js=>{const a=performance.now();eval(js);document.body.offsetHeight;return performance.now()-a;},js);(v[n]=v[n]||[]).push(ms);}
   await p.context().close();}
  R[per]={DCL:Math.round(med(T.arranque)),FCP:Math.round(med(T.pinta)),...Object.fromEntries(Object.entries(v).map(([k,a])=>[k,Math.round(med(a))]))};}
 console.log(JSON.stringify(R,null,1));const d=process.env.APPDIR;for(const f of ["index.html","figuras.js","anatomia.js","sw.js"])if(fs.existsSync(d+"/"+f)){const b=fs.readFileSync(d+"/"+f);console.log(f,Math.round(b.length/1024)+" KB",Math.round(zlib.gzipSync(b).length/1024)+" KB gz");}
}finally{await X.fin();}})().catch(e=>{console.error(e);process.exit(1);});
