const http=require("http"),fs=require("fs"),path=require("path");
const {chromium}=require("/opt/node-tools/node_modules/playwright");
const MIME={".html":"text/html; charset=utf-8",".js":"text/javascript",".webmanifest":"application/manifest+json",".png":"image/png",".ico":"image/x-icon"};
exports.server=function(dir){const st={dir,modo:()=>null,log:[],maxage:0};
  const srv=http.createServer((q,r)=>{const u=new URL(q.url,"http://x");let p=u.pathname;if(p.endsWith("/"))p+="index.html";
    st.log.push(q.url);
    const m=st.modo(u.pathname,q);
    if(m==="corta"){q.socket.destroy();return;}
    if(m==="cuelga"){return;}
    if(m&&m.status){r.writeHead(m.status,m.h||{});r.end(m.body||"");return;}
    const rel=p.replace(/^\/app/,"");const f=path.join(st.dir,rel);
    if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end("404");return;}
    let b=fs.readFileSync(f);if(st.cambia)b=st.cambia(rel,b)||b;
    const h={"Content-Type":MIME[path.extname(f)]||"application/octet-stream","Cache-Control":"max-age="+st.maxage,"Content-Length":b.length,"ETag":'"'+require("crypto").createHash("md5").update(b).digest("hex")+'"'};
    if(q.headers["if-none-match"]===h.ETag){r.writeHead(304,{ETag:h.ETag,"Cache-Control":h["Cache-Control"]});r.end();return;}
    r.writeHead(200,h);
    if(m==="mitad"){r.write(b.subarray(0,b.length>>1));setTimeout(()=>q.socket.destroy(),200);return;}
    if(m==="mitadcuelga"){r.write(b.subarray(0,b.length>>1));return;}
    if(m&&m.ms){setTimeout(()=>r.end(b),m.ms);return;}
    r.end(b);});
  return new Promise(ok=>srv.listen(0,"127.0.0.1",()=>{st.port=srv.address().port;st.url="http://127.0.0.1:"+st.port+"/app/";st.srv=srv;ok(st);}));};
exports.chromium=chromium;
exports.fix=fs.readFileSync(path.join(__dirname,"../tests/fixtures.js"),"utf8");
exports.sleep=ms=>new Promise(r=>setTimeout(r,ms));
exports.cajas=p=>p.evaluate(async()=>{const o={};for(const k of await caches.keys()){const c=await caches.open(k);o[k]=[];for(const r of await c.keys()){const t=await (await c.match(r)).text();const m=/const VERSION="(v\d+)/.exec(t);o[k].push(r.url.replace(/.*\/app\//,"")+(m?"="+m[1]:"")+(r.url.endsWith("figuras.js")?"("+t.length+")":""));}}return o;});
