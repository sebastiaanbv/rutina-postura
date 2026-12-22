const {chromium}=require("playwright");const fs=require("fs"),path=require("path"),http=require("http"),vm=require("vm");
const N=process.env.APPDIR,V="/tmp/claude-0/s/413735087507/scratchpad/r47mio/v46";
const T={".html":"text/html",".js":"text/javascript",".png":"image/png",".ico":"image/x-icon",".webmanifest":"application/manifest+json"};
function srv(root){return new Promise(r=>{const s=http.createServer((q,a)=>{let u=decodeURIComponent(q.url.split("?")[0]);if(u==="/vacia"){a.writeHead(200,{"content-type":"text/html"});a.end("<title>x</title>");return;}
  if(u.endsWith("/"))u+="index.html";const f=path.join(root,u);fs.readFile(f,(e,b)=>{if(e){a.writeHead(404);a.end();return;}a.writeHead(200,{"content-type":T[path.extname(f)]||"text/plain"});a.end(b);});});s.listen(0,"127.0.0.1",()=>r({s,url:"http://127.0.0.1:"+s.address().port+"/"}));});}
function fixtures(){const c=vm.createContext({console,Date});vm.runInContext(fs.readFileSync(N+"/tests/fixtures.js","utf8"),c);return vm.runInContext("Fixtures",c);}
async function inicia(){const b=await chromium.launch(),a=await srv(N),v=await srv(V);
  const F=fixtures();
  async function app(cual,datos,o){o=o||{};const base=(cual===46?v:a).url;const cx=await b.newContext(Object.assign({viewport:{width:o.w||360,height:o.h||740},hasTouch:true,isMobile:o.mobile!==false,serviceWorkers:o.sw?"allow":"block",locale:"es-ES"},o.cx||{}));
    const p=await cx.newPage();p.err=[];p.on("pageerror",e=>p.err.push("PE "+e.message));p.on("console",m=>{if(m.type()==="error")p.err.push("CE "+m.text());});p.dlg=[];p.on("dialog",d=>{p.dlg.push(d.message());d.accept();});
    if(o.antes)await o.antes(p,cx);
    if(o.reloj)await p.clock.install({time:o.reloj});
    await p.goto(base+"vacia");await p.evaluate(d=>{localStorage.clear();for(const k in d)localStorage.setItem(k,typeof d[k]==="string"&&d[k].startsWith("@@")?d[k].slice(2):JSON.stringify(d[k]));},datos||{});
    await p.goto(base+(o.hash||""));await p.waitForFunction("typeof renderHome==='function'");await p.waitForTimeout(o.reloj?0:250);p.base=base;return p;}
  return {b,app,F,a,v,fin:async()=>{await b.close();a.s.close();v.s.close();}};}
module.exports={inicia};
