const fs=require("fs"),{chromium}=require("playwright");
const VB={bodyFront:"200 640 330 460",bodyFemaleFront:"200 640 330 460",bodyBack:"920 300 330 460",bodyFemaleBack:"980 300 330 460"};
(async()=>{let h="<body style='margin:0;display:flex;background:#fff'>",n=0;
for(const f of ["bodyFront","bodyFemaleFront"]){const m=require("./rn/package/dist/assets/"+f+".js"),k=Object.keys(m).find(x=>Array.isArray(m[x]));
 const w=fs.readFileSync("rn/package/dist/components/Svg"+(f.includes("Female")?"Fem":"M")+(f.includes("Female")?"ale":"ale")+"Wrapper.js","utf8"),bs=[...w.matchAll(/d=(?:\{)?"([^"]{200,})"/g)].map(x=>x[1]);console.log(f,"contornos",bs.length,bs.map(b=>b.length+" "+b.slice(0,30)));
 let s="",t="";for(const p of m[k])for(const [l,a] of Object.entries(p.path||{}))[].concat(a).forEach((d,i)=>{const c="hsl("+(n++*67%360)+" 70% 65%)";s+=`<path data-n="${p.slug.slice(0,4)}/${l[0]}${i}" d="${d}" fill="${c}" stroke="#000"/>`;});
 h+=`<svg viewBox="${VB[f]}" width="740" height="1030">${s}</svg>`;}
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1490,height:1040}});await p.setContent(h);
await p.evaluate(()=>document.querySelectorAll("path").forEach(e=>{const r=e.getBBox(),t=document.createElementNS("http://www.w3.org/2000/svg","text");t.setAttribute("x",r.x+r.width/2);t.setAttribute("y",r.y+r.height/2);t.setAttribute("font-size",9);t.setAttribute("text-anchor","middle");t.textContent=e.dataset.n;e.ownerSVGElement.appendChild(t);}));
await p.screenshot({path:"cadera.png"});await b.close();})();
