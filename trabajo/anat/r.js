const fs=require("fs"),vm=require("vm");const A=n=>{const m={exports:{}};vm.runInNewContext(fs.readFileSync("rn/package/dist/assets/"+n+".js","utf8"),{exports:m.exports,module:m,require:()=>({}),Object});return Object.values(m.exports).find(Array.isArray);};
const f=A("bodyFront"),b=A("bodyBack"),ff=A("bodyFemaleFront"),fb=A("bodyFemaleBack");
console.log("frente",f.map(x=>x.slug).join(","));console.log("espalda",b.map(x=>x.slug).join(","));
const ps=x=>[].concat(...Object.values(x.path||{}));
const S=(L,on)=>L.map(x=>ps(x).map(d=>'<path d="'+d+'" fill="'+(on[x.slug]||(/hair|head/.test(x.slug)?"#33445e":"#26344b"))+'" stroke="#0b1220" stroke-width="1.5"/>').join("")).join("");
const W=fs.readFileSync("rn/package/dist/components/SvgMaleWrapper.js","utf8");console.log((W.match(/viewBox[^\n]*/g)||[]).join("\n"));console.log((fs.readFileSync("rn/package/dist/components/SvgFemaleWrapper.js","utf8").match(/viewBox[^\n]*/g)||[]).join("\n"));
const P="#60a5fa",s="#2f5f9e";
fs.writeFileSync("m.html",'<body style="margin:0;background:#0b1220;display:flex;gap:16px;padding:16px">'+
 '<svg width=200 height=400 viewBox="0 0 724 1448">'+S(f,{chest:P,triceps:s,deltoids:s})+'</svg><svg width=200 height=400 viewBox="724 0 724 1448">'+S(b,{"upper-back":P,trapezius:s,biceps:s,deltoids:s})+'</svg>'+
 '<svg width=200 height=400 viewBox="-50 -40 734 1538">'+S(ff,{quadriceps:P,gluteal:s})+'</svg><svg width=200 height=400 viewBox="756 0 774 1448">'+S(fb,{gluteal:P,hamstring:s})+'</svg>'+
 '<svg width=60 height=120 viewBox="0 0 724 1448">'+S(f,{chest:P,triceps:s})+'</svg></body>');
const sz=L=>JSON.stringify(L).length;console.log(sz(f),sz(b),sz(ff),sz(fb));
(async()=>{const {chromium}=require("playwright");const br=await chromium.launch();const p=await br.newPage({viewport:{width:980,height:440}});await p.goto("file://"+__dirname+"/m.html");await p.screenshot({path:"m.png"});await br.close();})();
