/* Preludio de pruebas. run.py lo inyecta como PRIMER script de index.html
   (solo cuando la URL lleva ?__pruebas; el archivo en disco no cambia), asi
   que corre antes que la app y deja bajo control lo que una prueba no puede
   atrapar desde fuera:
   - errores: window.onerror, promesas rechazadas sin capturar, console.error y
     recursos que no cargan. Van a window.__errores y al arnes (parent).
   - politica de contenido (CSP): lo que corta se anota tambien como error, asi
     que ninguna prueba pasa si la app pide algo que su politica no deja.
   - dialogos: alert/confirm/prompt no bloquean; responden lo que la prueba
     deje en __respuestaConfirm / __respuestaPrompt.
   - descargas: un <a download> no baja nada; su contenido queda en __descargas.
   - service worker: no se registra, para que ninguna cache se meta entre
     una corrida y la siguiente.
   - FileReader: mientras lee, retiene el reloj virtual de Chrome (run.py
     --virtual-time-budget) con una peticion pendiente a /__retener que se
     cancela al terminar. Sin esto el reloj no espera a la lectura, que corre
     fuera del hilo principal, y los topes de las pruebas vencian antes.
   - asistente (HU-06a): ninguna prueba llama a la API ni carga el SDK de
     verdad, que cuesta dinero y pide una clave que el repo no tiene. Una
     peticion a api.anthropic.com o a vendor/anthropic-sdk-* se anota como
     error (la prueba falla) y no sale; lo que no pasa por fetch ni XHR (el
     import() del modulo) lo ve el registro de recursos. Las pruebas dejan su
     cliente falso en window.__iaFalsa. __fetchReal es el fetch sin veto: solo
     para mirar la politica, con mode same-origin, que nunca sale a otro origen.
   - programa largo y sin dibujo (variantes.js): con &largo=1, las tres
     rutinas del gimnasio de antes de HU-144; con &sindibujo=1, 25 ejercicios sin
     el suyo.
   - reloj: el del arnes (lib.js), hoy a las 12:00 locales y avanzando desde
     ahi, con el mismo desfase: lo que siembra el arnes y lo que lee la app
     son de la misma hora. Sin arnes (la app abierta a mano), el de siempre. */
(function(){
  var W=window,errores=W.__errores=[],avisos=W.__avisos=[];
  W.__dialogos=[];W.__descargas=[];W.__respuestaConfirm=false;W.__respuestaPrompt=null;
  function texto(a){return Array.prototype.map.call(a,function(x){
    if(x&&x.stack)return String(x.stack);try{return typeof x==="string"?x:JSON.stringify(x);}catch(e){return String(x);}}).join(" ");}
  function anota(tipo,msg){var r={tipo:tipo,msg:String(msg).slice(0,800),url:location.pathname};
    errores.push(r);try{if(W.parent!==W&&W.parent.__erroresApp)W.parent.__erroresApp.push(r);}catch(e){}}
  W.addEventListener("error",function(e){
    var t=e.target;
    if(t&&t!==W&&t.tagName){anota("recurso","no cargo "+t.tagName.toLowerCase()+" "+(t.src||t.href||""));return;}
    anota("error",(e.message||"error")+(e.filename?" @ "+e.filename.split("/").pop()+":"+e.lineno+":"+e.colno:"")
      +(e.error&&e.error.stack?"\n"+e.error.stack:""));},true);
  W.addEventListener("unhandledrejection",function(e){
    var r=e.reason;anota("promesa",r&&r.stack?r.stack:texto([r]));});
  document.addEventListener("securitypolicyviolation",function(e){
    anota("csp",e.effectiveDirective+" corta "+(e.blockedURI||"?"));});
  var cerr=console.error,cwarn=console.warn;
  console.error=function(){anota("console.error",texto(arguments));return cerr.apply(console,arguments);};
  console.warn=function(){avisos.push(texto(arguments));return cwarn.apply(console,arguments);};
  W.alert=function(m){W.__dialogos.push({tipo:"alert",msg:String(m)});};
  W.confirm=function(m){W.__dialogos.push({tipo:"confirm",msg:String(m)});return !!W.__respuestaConfirm;};
  W.prompt=function(m,d){W.__dialogos.push({tipo:"prompt",msg:String(m),def:d});return W.__respuestaPrompt;};
  /* los blobs que la app ofrece para bajar, por su URL: la politica no deja
     pedirlos con fetch, y a los 600 ms la app los suelta */
  var blobs={},crea=URL.createObjectURL,suelta=URL.revokeObjectURL;
  URL.createObjectURL=function(b){var u=crea.apply(URL,arguments);blobs[u]=b;return u;};
  URL.revokeObjectURL=function(u){delete blobs[u];return suelta.apply(URL,arguments);};
  var clic=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
    if(!this.hasAttribute("download"))return clic.apply(this,arguments);
    /* el click de verdad se da igual: si la pagina se lo come (sordo), el navegador no baja nada y aqui tampoco */
    var llega=false,oye=function(e){llega=!e.defaultPrevented;e.preventDefault();};
    this.addEventListener("click",oye);clic.apply(this,arguments);this.removeEventListener("click",oye);if(!llega)return;
    var d={nombre:this.download,href:this.href,texto:null};W.__descargas.push(d);
    var lee=new FileReader();
    lee.onload=function(){d.texto=lee.result;};
    lee.onerror=function(){d.texto="";anota("descarga","no se pudo leer "+d.nombre+": "+lee.error);};
    try{lee.readAsText(blobs[this.href]);}catch(e){d.texto="";anota("descarga","no se pudo leer "+d.nombre+": "+e);}};
  var FR=W.FileReader&&W.FileReader.prototype;
  if(FR&&W.AbortController)["readAsText","readAsArrayBuffer","readAsDataURL","readAsBinaryString"].forEach(function(m){
    var orig=FR[m];if(!orig)return;
    FR[m]=function(){var ac=new AbortController();
      fetch("/__retener?"+Date.now()+Math.random(),{signal:ac.signal,cache:"no-store"}).catch(function(){});
      this.addEventListener("loadend",function(){ac.abort();},{once:true});
      try{return orig.apply(this,arguments);}catch(e){ac.abort();throw e;}};});
  function vetada(u){return /api\.anthropic\.com|vendor\/anthropic-sdk/.test(String(u&&u.url||u||""));}
  var f0=W.fetch;W.__fetchReal=f0.bind(W);W.fetch=function(i){if(vetada(i)){anota("red","peticion vetada en pruebas: "+String(i&&i.url||i));
    return Promise.reject(new TypeError("vetada en pruebas"));}return f0.apply(this,arguments);};
  var xo=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){
    if(vetada(u)){anota("red","peticion vetada en pruebas: "+u);throw new TypeError("vetada en pruebas");}
    return xo.apply(this,arguments);};
  try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){
    if(vetada(e.name))anota("red","recurso vetado en pruebas: "+e.name);});}).observe({type:"resource",buffered:true});}catch(e){}
  var des=null;try{if(W.parent!==W&&W.parent.Pruebas)des=W.parent.Pruebas.desfaseReloj;}catch(e){}
  if(typeof des==="number")W.Date=(function(Base){return class extends Base{
    constructor(...a){if(a.length)super(...a);else super(Base.now()+des);}
    static now(){return Base.now()+des;}};})(W.Date);
  /* Fixtures.largo y Fixtures.sinDibujo: puestos en cuanto la app ha declarado lo suyo y
     antes de que lea nada. ROUTINES, SECDOSE y FIGSLUG son const: se alcanzan por su nombre */
  var largo=/[?&]largo=1/.test(location.search),sinDib=/[?&]sindibujo=1/.test(location.search);
  if(largo||sinDib){var SP=Storage.prototype,lee0=SP.getItem;
    SP.getItem=function(){var R=null,D,G;try{R=(0,eval)("ROUTINES");G=(0,eval)("FIGSLUG");D=(0,eval)("SECDOSE");}catch(e){R=null;}
      if(R){SP.getItem=lee0;if(sinDib)W.parent.SIN_DIBUJO.forEach(function(id){delete G[id];});
      if(largo){var P=JSON.parse(JSON.stringify(W.parent.PROGRAMA_LARGO));
        Object.keys(P.rutinas).forEach(function(k){Object.keys(R[k]).forEach(function(c){delete R[k][c];});Object.assign(R[k],P.rutinas[k]);D[k]=P.dosis[k];});}}
      return lee0.apply(this,arguments);};}
  try{if(navigator.serviceWorker)navigator.serviceWorker.register=function(){
    return Promise.reject(new Error("service worker desactivado en pruebas"));};}catch(e){}
})();
