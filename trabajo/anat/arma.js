/* genera anatomia.js a partir de react-native-body-highlighter (MIT) + el busto de perfil (propio) */
const fs=require("fs"),sp=require("./np/node_modules/svgpath"),{chromium}=require("playwright");
const D="./rn/package/dist/";
const CARAS={h:{f:["bodyFront","Male",0],e:["bodyBack","Male",1]},m:{f:["bodyFemaleFront","Female",0],e:["bodyFemaleBack","Female",1]}};
const REG={f:{chest:"pecho",obliques:"core",abs:"core",biceps:"biceps",triceps:"triceps",neck:"cuello",trapezius:"trapecio_cuello",quadriceps:"cuadriceps",calves:"gemelo",forearm:"antebrazo"},
 e:{neck:"cuello",trapezius:"trapecio_cuello",deltoids:"delt_posterior","upper-back":"espalda",triceps:"triceps","lower-back":"lumbar",forearm:"antebrazo",gluteal:"gluteo",adductors:"aductores",hamstring:"isquios",calves:"gemelo"}};
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent("<svg id=s xmlns='http://www.w3.org/2000/svg'></svg>");
 const bb=ds=>p.evaluate(ds=>{const s=document.getElementById("s");const e=document.createElementNS("http://www.w3.org/2000/svg","path");e.setAttribute("d",ds);s.appendChild(e);const r=e.getBBox();e.remove();return [r.x,r.y,r.width,r.height];},ds);
 /* parte el deltoides de una pieza por una linea inclinada, con hueco */
 const parte=(d,lado)=>p.evaluate(([d,lado])=>{const s=document.getElementById("s"),e=document.createElementNS("http://www.w3.org/2000/svg","path");e.setAttribute("d",d);s.appendChild(e);
  const L=e.getTotalLength(),n=240,P=[];for(let i=0;i<n;i++){const q=e.getPointAtLength(L*i/n);P.push([q.x,q.y]);}const r=e.getBBox();e.remove();
  /* linea de arriba a abajo; dentro = hacia el pecho */
  const k=lado==="l"?1:-1,cx=r.x+r.width*(lado==="l"?.56:.44),f=y=>cx-k*r.width*.20*((y-r.y)/r.height-.42)*1.6;
  const corta=(sg,g)=>{const o=[];for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],da=sg*(a[0]-f(a[1]))-g,dc=sg*(c[0]-f(c[1]))-g;if(da>=0)o.push(a);if((da>=0)!==(dc>=0)){const t=da/(da-dc);o.push([a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t]);}}return o;};
  const simple=(o)=>{/* Douglas-Peucker */const dp=(a)=>{if(a.length<3)return a;let m=0,x=0;const [A,B]=[a[0],a[a.length-1]],h=Math.hypot(B[0]-A[0],B[1]-A[1])||1;for(let i=1;i<a.length-1;i++){const q=Math.abs((B[1]-A[1])*a[i][0]-(B[0]-A[0])*a[i][1]+B[0]*A[1]-B[1]*A[0])/h;if(q>m){m=q;x=i;}}return m>.7?dp(a.slice(0,x+1)).slice(0,-1).concat(dp(a.slice(x))):[A,B];};
   const h=Math.floor(o.length/2);return dp(o.slice(0,h+1)).slice(0,-1).concat(dp(o.slice(h).concat([o[0]])).slice(0,-1));};
  const hace=o=>"M"+simple(o).map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join("L")+"Z";
  return {dentro:hace(corta(k,3.5)),fuera:hace(corta(-k,3.5))};},[d,lado]);
 const out={};
 for(const [sx,cs] of Object.entries(CARAS)){out[sx]={};for(const [v,[f,w,ci]] of Object.entries(cs)){
  const m=require(D+"assets/"+f+".js"),arr=m[Object.keys(m).find(x=>Array.isArray(m[x]))],R={},add=(k,d)=>{(R[k]=R[k]||[]).push(d);};
  const con=[...fs.readFileSync(D+"components/Svg"+w+"Wrapper.js","utf8").matchAll(/d=(?:\{)?"([^"]{200,})"/g)].map(x=>x[1])[ci];
  for(const q of arr)for(const [l,a] of Object.entries(q.path||{})){const ds=[].concat(a);
   for(const d of ds){let k=REG[v][q.slug]||"_";
    if(q.slug==="deltoids"&&v==="f"){if(ds.length===1){const t=await parte(d,l[0]);add("delt_anterior",t.dentro);add("delt_lateral",t.fuera);continue;}
      const x=(await bb(d)),o=await bb(ds.find(z=>z!==d)),dentro=l[0]==="l"?x[0]>o[0]:x[0]<o[0];k=dentro?"delt_anterior":"delt_lateral";}
    if(q.slug==="adductors"&&v==="f"){/* la pieza que nace mas arriba y mas adentro: flexor; el resto, aductores */
      const cj=[];for(const z of ds){const r=await bb(z);cj.push([z,r]);}
      const alto=cj.slice().sort((A,B)=>(A[1][1]+A[1][3])-(B[1][1]+B[1][3]));/* la que acaba antes */
      const larga=cj.slice().sort((A,B)=>B[1][3]-A[1][3])[0][0];const cand=cj.filter(z=>z[0]!==larga).sort((A,B)=>A[1][1]-B[1][1])[0][0];k=d===cand?"flexor_cadera":"aductores";}
    add(k,d);}}
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const d of [con].concat(Object.values(R).flat())){const q=await bb(d);x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]+q[2]);y1=Math.max(y1,q[1]+q[3]);}
  const B=[x0,y0,x1-x0,y1-y0];
  const ox=B[0]-10,oy=B[1]-10,r=d=>sp(d).translate(-ox,-oy).rel().round(0).toString();
  out[sx][v]={b:[Math.round(B[2]+20),Math.round(B[3]+20)],c:r(con),r:Object.fromEntries(Object.entries(R).map(([k,a])=>[k,a.map(r).join("")]))};}}
 out.p=require("./busto.js");
 fs.writeFileSync("anat.json",JSON.stringify(out));
 console.log("bytes",JSON.stringify(out).length,"gz",require("zlib").gzipSync(JSON.stringify(out)).length);
 for(const s in out)for(const v in out[s])if(out[s][v].b)console.log(s,v,out[s][v].b,Object.keys(out[s][v].r).join(" "));
 await b.close();})();
