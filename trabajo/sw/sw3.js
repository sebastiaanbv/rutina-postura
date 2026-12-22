/* boton «Buscar actualización» con una version nueva publicada, con ancho de banda y latencia de telefono (tamaños comprimidos) */
const L=require("./lib.js"),{estado}=require("./sw1.js"),zlib=require("zlib"),fs=require("fs");
const res=x=>typeof x==="string"?x:Object.entries(x).map(([k,v])=>k+":"+v.length+" ["+v.filter(y=>/=v|figuras/.test(y)).join(" ")+"]").join(" | ")||"NINGUNA CAJA";
(async()=>{const [de,a,...bw]=process.argv.slice(2);const gz={};
 for(const q of bw){const [mbps,rtt]=q.split("/").map(Number);
  const s=await L.server(__dirname+"/"+de),b=await L.chromium.launch(),c=await b.newContext({viewport:{width:390,height:800}});s.maxage=600;
  let p=await c.newPage();await p.goto(s.url);await L.sleep(1200);await p.reload();await L.sleep(600);
  s.dir=__dirname+"/"+a;s.log.length=0;let libre=0;
  s.modo=(u)=>{let f=u.replace("/app/","")||"index.html";if(f.startsWith("app"))f="index.html";const k=a+f;
    if(!(k in gz)){try{const x=fs.readFileSync(__dirname+"/"+a+"/"+f);gz[k]=/png|ico/.test(f)?x.length:zlib.gzipSync(x).length;}catch(e){gz[k]=300;}}
    const ahora=Date.now(),t=gz[k]*8/(mbps*1000);libre=Math.max(ahora,libre)+t;return {ms:Math.round(libre-ahora+rtt)};};
  const nav=p.waitForNavigation({timeout:30000}).catch(()=>null);
  await p.evaluate(()=>{const b=document.createElement("button");forceUpdate(b);});await nav;await L.sleep(8000);
  const e1=await estado(p),c1=await L.cajas(p).catch(e=>String(e).slice(0,200));
  s.modo=()=>"corta";await p.close();p=await c.newPage();const err=await p.goto(s.url).then(()=>"abre",e=>e.message.slice(0,40).split("\n")[0]);await L.sleep(800);
  const e2=await estado(p);
  /* y con red otra vez */
  s.modo=()=>null;await p.close();p=await c.newPage();await p.goto(s.url);await L.sleep(1500);const c3=await L.cajas(p);
  console.log(mbps+" Mb/s, "+rtt+" ms:",JSON.stringify(e1),"cajas:",res(c1),"| SIN RED:",err,JSON.stringify(e2).slice(0,60),"| siguiente con red:",res(c3));
  await b.close();s.srv.closeAllConnections();s.srv.close();}})();
