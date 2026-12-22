const L=require("./lib.js");
async function estado(p){return p.evaluate(()=>({v:VERSION.slice(0,3),figs:!!window.FIGS})).catch(e=>({err:String(e).slice(0,80)}));}
async function caso(nombre,de,a,via,o){o=o||{};
  const s=await L.server(__dirname+"/"+de),b=await L.chromium.launch(),c=await b.newContext({viewport:{width:390,height:800}});s.maxage=o.maxage==null?600:o.maxage;
  let p=await c.newPage();await p.goto(s.url);await L.sleep(1200);await p.reload();await L.sleep(800);
  const e0=await estado(p),c0=await L.cajas(p);
  s.dir=__dirname+"/"+a;s.log.length=0;if(o.modo)s.modo=o.modo;
  let p2=null;if(o.dos){p2=await c.newPage();await p2.goto(s.url);await L.sleep(600);}
  if(via==="abrir"){await p.close();p=await c.newPage();await p.goto(s.url);await L.sleep(1500);}
  else{const nav=p.waitForNavigation({timeout:15000}).catch(()=>null);await p.evaluate(()=>{forceUpdate(null);});await nav;await L.sleep(1800);}
  const e1=await estado(p),c1=await L.cajas(p).catch(e=>String(e).slice(0,200));const log=s.log.slice();
  s.modo=()=>"corta";await p.close();p=await c.newPage();const err=await p.goto(s.url).then(()=>null,e=>e.message.slice(0,60));await L.sleep(1000);
  const e2=await estado(p);
  const res=x=>typeof x==="string"?x:Object.entries(x).map(([k,v])=>k+":"+v.length+" ["+v.filter(y=>/=v|figuras/.test(y)).join(" ")+"]").join(" | ");
  console.log("## "+nombre,"\n  antes",e0,res(c0),"\n  despues",e1,res(c1),"\n  figuras pedidas:",log.filter(x=>/figuras/.test(x)).length,"\n  sin red",err,e2);
  await b.close();s.srv.closeAllConnections();s.srv.close();}
module.exports={caso,estado};
if(require.main===module)(async()=>{
  for(const [n,d,a,v,o] of [["v46->v47 abriendo","v46","v47","abrir"],["v46->v47 boton","v46","v47","boton"],["v47->v48 abriendo","v47","v48","abrir"],["v47->v48 boton","v47","v48","boton"],["v47 boton sin cambio","v47","v47","boton"],
    ["v32->v47 abriendo","8339e65","v47","abrir"],["v32->v47 boton","8339e65","v47","boton"],["v30->v47 abriendo","f4f359d","v47","abrir"]])await caso(n,d,a,v,o);
})();
