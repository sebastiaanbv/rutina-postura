/* v47 instalada; se pulsa «Buscar actualización» y la red deja pasar sw.js pero no index.html */
const L=require("./lib.js"),{estado}=require("./sw1.js");
const res=x=>typeof x==="string"?x:Object.entries(x).map(([k,v])=>k+":"+v.length+" ["+v.filter(y=>/=v|figuras/.test(y)).join(" ")+"]").join(" | ")||"NINGUNA CAJA";
(async()=>{for(const a of ["v47","v48"])for(const modo of ["corta","mitad","cuelga"]){
  const s=await L.server(__dirname+"/v47"),b=await L.chromium.launch(),c=await b.newContext({viewport:{width:390,height:800}});s.maxage=600;
  let p=await c.newPage();await p.goto(s.url);await L.sleep(1200);await p.reload();await L.sleep(600);
  s.dir=__dirname+"/"+a;s.modo=u=>/sw\.js/.test(u)?null:modo;
  const nav=p.waitForNavigation({timeout:9000}).then(()=>"navego",e=>e.message.split("\n")[0].slice(0,70));await p.evaluate(()=>{forceUpdate(null);}).catch(()=>{});const n=await nav;await L.sleep(1000);
  const v1=await Promise.race([estado(p),L.sleep(3000).then(()=>"sin respuesta")]);
  s.modo=()=>"corta";const q=await c.newPage();const err=await q.goto(s.url,{timeout:8000}).then(()=>"abre",e=>e.message.split("\n")[0].slice(0,50));
  console.log(a,modo,"| recarga:",n,JSON.stringify(v1).slice(0,70),"| despues, sin red:",err);
  await b.close();s.srv.closeAllConnections();s.srv.close();}})();
