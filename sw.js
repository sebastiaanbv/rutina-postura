const CACHE = "mi-rutina-v47";
/* Las figuras de los ejercicios (figs/, HU-85) son datos que no cambian: una por
   archivo, primero la copia, y en una caja suya que no depende de la version. Asi
   una actualizacion no las vuelve a bajar, y jubila no la borra. Si algun dia se
   rehacen, sube el numero: la caja anterior se va con la version vieja. */
const FIGURAS = "figuras-mi-rutina-1";
/* index.html es codigo y va red primero. anatomia.js (el cuerpo) y biblioteca.js (los
   ejercicios para agregar, HU-85) se guardan al instalar y cambian con la version.
   entrenador.js (HU-89) se carga al usarlo, pero es codigo: red primero, como index.html */
const ASSETS = ["./", "index.html", "app-v59.js", "anatomia.js", "biblioteca.js", "entrenador.js",
  "manifest.webmanifest", "icon-192-v25.png", "icon-512-v25.png",
  "icon-maskable-512-v25.png", "icon-mono-512-v25.png",
  "apple-touch-icon-v25.png", "favicon.ico"];

/* sin la cache HTTP: GitHub Pages da por bueno cada archivo 10 minutos, y
   recien publicada una version se guardaba aqui el index.html de antes */
const nueva = a => new Request(new URL(a, location.href).href, { cache: "reload" });
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS.map(nueva)))
      .then(() => self.skipWaiting())
  );
});
/* primero la caja de esta version: mientras quede una vieja, caches.match
   devolveria la suya */
const busca = req => caches.open(CACHE).then(c => c.match(req)).catch(() => {}).then(r => r || caches.match(req));
/* Las cajas viejas se van solo cuando la de esta version esta entera. Hasta v46
   el boton "Buscar actualizacion" las vaciaba todas, tambien la que se estaba
   instalando, y al activarse se borraba la ultima que quedaba: el telefono se
   quedaba sin ninguna copia y sin red la app no abria. Solo las de esta app: en
   github.io el origen lo comparten todos los repos del usuario. Con otra version
   instalandose no se toca ninguna: la suya aun no esta entera, y ya jubilara ella */
function jubila(c) {
  const r = self.registration;
  if (r.installing || r.waiting) return;
  return Promise.all(ASSETS.map(a => c.match(a)))
    .then(l => l.every(Boolean) && caches.keys().then(ks =>
      Promise.all(ks.filter(k => /^(figuras-)?mi-rutina-/.test(k) && k !== CACHE && k !== FIGURAS).map(k => caches.delete(k)))));
}
/* Cada apertura mira que la caja siga entera y trae solo lo que falte, cada uno
   por su lado: lo que no llega se intenta en la siguiente. No trae lo que esta
   misma apertura ya va a guardar */
function completa(req) {
  return caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => {
    if (new URL(a, location.href).href === req.url) return;
    return c.match(a).then(r => r || c.add(nueva(a))).catch(() => {});
  })).then(() => jubila(c))).catch(() => {});
}
/* Las figuras que harian falta sin conexion las pide la app, ya en marcha
   (figurasSinRed, en app-<version>.js), y no install: son medio mega, y ni frenan la
   instalacion ni la tumban si una falla. Baja las que falten, de tres en tres para
   dejar sitio a lo que se este usando; la que no llegue se intenta en la
   siguiente apertura. Un pedido espera al anterior: no baja nada dos veces */
let bajando = Promise.resolve();
function bajaFiguras(lista) {
  const l = (Array.isArray(lista) ? lista : []).filter(s => /^[a-z][a-z0-9-]*$/.test(s)).map(s => "figs/" + s + ".js");
  return bajando = bajando.then(() => caches.open(FIGURAS)).then(c => {
    const sigue = () => { const a = l.shift(); return a && c.match(a).then(r => r || c.add(nueva(a))).catch(() => {}).then(sigue); };
    return Promise.all([sigue(), sigue(), sigue()]);
  }).catch(() => {});
}
self.addEventListener("message", e => {
  const d = e.data || {};
  if (d.tipo === "figuras") e.waitUntil(bajaFiguras(d.lista));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.open(CACHE).then(jubila).catch(() => {}).then(() => self.clients.claim()));
});
/* Red primero, pero con tiempo limite. Con senal mala la peticion ni responde
   ni falla: se queda colgada medio minuto o mas y la pantalla en blanco. A los
   ESPERA_RED ms se sirve la copia guardada y la descarga sigue detras; si
   termina, se guarda y la version nueva sale en la siguiente apertura. Sin
   copia (la primera visita, o si el navegador la desalojo) no hay nada mejor
   que ofrecer y se espera a la red, como antes. Con la red caida del todo no se espera: la copia sale en el acto. */
const ESPERA_RED = 3000;
/* HU-94: el codigo de la app va en su archivo, app-<version>.js, y una pagina sin el suyo
   no abre. Ese archivo sale siempre de la copia: el que ya se publico no cambia nunca con el
   mismo nombre (tests/publicado.py). La de una version nueva lo pide con un nombre que aqui no esta: por eso
   una pagina cuenta como llegada solo cuando tambien llego su codigo; si no llega, sigue
   la copia de antes, entera. Dice si se puede guardar: cuando el codigo no cabe (telefono
   lleno), la pagina se entrega igual, pero no se queda guardada sin el */
async function conCodigo(r) {
  const a = (/<script src="(app-[\w.-]+\.js)"/.exec(await r.clone().text()) || [])[1];
  if (!a) return true;
  const c = await caches.open(CACHE).catch(() => {});
  if (c && await c.match(a).catch(() => {})) return true;
  const x = await fetch(nueva(a));
  if (!x.ok) throw new TypeError(a + ": " + x.status);
  const cp = x.clone();
  await x.arrayBuffer();
  return !!c && c.put(a, cp).then(() => true, () => false);
}
function redPrimero(e, req) {
  /* cuenta como llegada cuando llega ENTERA, no al llegar las cabeceras: con
     senal mala tambien se atasca el cuerpo, y la pagina no pinta nada util
     hasta tenerlo completo. La navegacion se pide por su
     URL: la peticion del navegador va atada a la pagina y, servida la copia,
     puede soltarla y cortar la descarga, y la version nueva no llegaba a la
     cache. no-cache: que la cache HTTP (10 min en GitHub Pages) no devuelva
     la de antes. Las redirecciones, como en la navegacion: las sigue ella */
  const pide = req.mode === "navigate" ? fetch(req.url, { cache: "no-cache", redirect: req.redirect }) : fetch(req, { cache: "no-cache" });
  let guarda = true;
  const red = pide.then(r => !r.ok ? r : req.mode === "navigate" ? conCodigo(r).then(g => { guarda = g; return r; }) : r.clone().arrayBuffer().then(() => r));
  /* solo se guarda una respuesta buena: un 404 o 500 de GitHub Pages no
     puede pisar la copia sana que sostiene el modo sin conexion */
  e.waitUntil(red.then(r => { if (r.ok && guarda) { const cp = r.clone(); return caches.open(CACHE).then(c => c.put(req, cp)); } })
    .catch(() => {}));
  /* una navegacion sin copia propia (?algo detras) cae primero a "./", que se
     renueva en cada apertura con buena red; "index.html" solo se escribe al
     instalar (o al entrar por ahi con buena red) y puede ir varias versiones
     por detras. El manifest no cae a index.html: servir HTML como manifest no
     arregla nada */
  const copia = () => busca(req)
    .then(r => r || (req.mode === "navigate" ? busca("./").then(r => r || busca("index.html")) : r))
    .catch(() => undefined);
  /* gana lo primero que llegue: la red entera, o la copia al vencer el plazo.
     Si la red falla o el servidor esta caido (500 o mas), la copia; sin copia,
     el error de siempre */
  return new Promise((sirve, falla) => {
    let hecho = false;
    const fin = (f, x) => { if (!hecho) { hecho = true; clearTimeout(t); f(x); } };
    const t = setTimeout(() => copia().then(r => r && fin(sirve, r)), ESPERA_RED);
    red.then(r => r.status >= 500 ? copia().then(c => fin(sirve, c || r)) : fin(sirve, r),
      err => copia().then(r => r ? fin(sirve, r) : fin(falla, err)));
  });
}

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // videos de YouTube -> red normal
  // La app (index.html) va red primero con plazo (ver redPrimero): con buena red la versión nueva se ve al instante; con mala, en la siguiente apertura.
  /* el manifest tambien va por red primero: es donde vive el set de iconos,
     y con cache-first un cambio ahi tardaria en verse o no se veria */
  if (req.mode === "navigate" || url.pathname.endsWith("/") ||
      url.pathname.endsWith("index.html") || url.pathname.endsWith("/entrenador.js") || url.pathname.endsWith(".webmanifest")) {
    e.respondWith(redPrimero(e, req));
    if (req.mode === "navigate") e.waitUntil(completa(req));
  } else {
    /* las figuras y el SDK del asistente (vendor/, HU-06a) no entran en ASSETS:
       cada uno se guarda en su primera descarga buena. Quien no usa el asistente
       no lo descarga, y si algo de esto fallara en install el service worker no
       se instalaria. El SDK lleva la version en el nombre, asi que no hace falta
       subir CACHE.
       Sin copia y sin red, un error de red limpio: la promesa rechazada
       salia como "Uncaught (in promise) TypeError: Failed to fetch" */
    let guarda = null;
    const resp = busca(req).then(r => r || fetch(req).then(res => {
      const caja = url.pathname.indexOf("/figs/") >= 0 ? FIGURAS : url.pathname.indexOf("/vendor/") >= 0 ? CACHE : null;
      if (res.ok && caja) {
        const cp = res.clone();
        guarda = caches.open(caja).then(c => c.put(req, cp));
      }
      return res;
    }));
    e.respondWith(resp.catch(() => Response.error()));
    /* y el guardado, con su catch: un put que falla (telefono lleno) tambien
       salia como promesa rechazada sin capturar */
    e.waitUntil(resp.then(() => guarda, () => {}).catch(() => {}));
  }
});
/* Tocar un aviso devuelve a la app: si ya hay una ventana abierta se enfoca
   (conserva la serie y el descanso tal como estaban); si no, se abre una. Los
   del descanso (rp-rest al acabar, rp-live mientras dura) abren con #retomar y
   el arranque vuelve al guiado en el paso guardado; el recordatorio abre
   Inicio. Va en el fragmento y no en ?retomar=1 a proposito: la cache casa las URL sin fragmento, asi que
   sin red sale la misma copia de la app que al abrirla a mano; con ?, el
   network-first guardaria otra copia aparte que, sin red, podria ser de una
   version vieja. Solo cuentan las ventanas de este scope: en github.io el
   origen lo comparten otros repos.
   El boton "Saltar descanso" de rp-live (HU-49; iOS no pinta botones) no trae
   la app al frente: le manda un mensaje, y es ella quien salta, sin apuntar
   nada. fin dice que descanso era: solo hace caso la ventana que esta en el.
   Si el telefono cerro la app no hay a quien avisar, y se abre: el paso
   guardado ya es la serie que viene. */
self.addEventListener("notificationclick", e => {
  const n = e.notification;
  n.close();
  const url = n.tag === "rp-rest" || n.tag === "rp-live" ? "./#retomar" : "./";
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
      const ws = cs.filter(c => c.url.indexOf(self.registration.scope) === 0);
      if (e.action === "saltar" && ws.length) return ws.forEach(w => w.postMessage({ tipo: "saltar-descanso", fin: (n.data || {}).fin }));
      return ws.length ? ws[0].focus() : self.clients.openWindow(url);
    }).catch(() => {})
  );
});
