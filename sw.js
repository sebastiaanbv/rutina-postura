const CACHE = "mi-rutina-v36";
/* La app es index.html y nada mas, salvo figuras.js: los 201 fotogramas de las
   ilustraciones. Va aparte a proposito. index.html es codigo y cambia en cada
   version, asi que va network-first; figuras.js son datos que no cambian nunca,
   asi que va cache-first y se descarga UNA vez (1,96 MB, 0,62 comprimido).
   Si algun dia se tocan las figuras hay que CAMBIARLES EL NOMBRE (figuras-2.js,
   aqui y en index.html): subir CACHE ya no basta, porque install reutiliza el
   figuras.js que haya en cualquier cache.
   entrenador.js (HU-89) es codigo de la app que se carga al usarlo: se guarda y se
   renueva como index.html, para que los dos sean siempre de la misma version. */
const ASSETS = ["./", "index.html", "entrenador.js", "anatomia.js",
  "manifest.webmanifest", "icon-192-v25.png", "icon-512-v25.png",
  "icon-maskable-512-v25.png", "icon-mono-512-v25.png",
  "apple-touch-icon-v25.png", "favicon.ico"];

/* figuras.js va APARTE de ASSETS y con su propio catch, no por capricho:
   `addAll` es atomico, asi que si la descarga de sus 2 MB falla --una red mala
   basta-- se rechaza la promesa entera, el service worker no se instala y la
   app pierde el modo sin conexion completo. Asi, en el peor caso solo se queda
   sin figuras hasta la siguiente visita.
   Y si ya esta en alguna cache (la de la version anterior, o esta misma si
   CACHE no cambio), se copia en vez de pedirla otra vez: un sw.js nuevo no
   vuelve a mover 2 MB por la red del telefono. */
function figuras(c) {
  return caches.match("figuras.js")
    .then(r => r ? c.put("figuras.js", r) : c.add("figuras.js"))
    .catch(() => {});
}
/* sin la cache HTTP: GitHub Pages da por bueno cada archivo 10 minutos, y
   recien publicada una version se guardaba aqui el index.html de antes */
const nueva = a => new Request(new URL(a, location.href).href, { cache: "reload" });
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS.map(nueva)).then(() => figuras(c)))
      .then(() => self.skipWaiting())
  );
});
/* primero la caja de esta version: mientras quede una vieja, caches.match
   devolveria la suya */
const busca = req => caches.open(CACHE).then(c => c.match(req)).catch(() => {}).then(r => r || caches.match(req));
/* Las cajas viejas se van solo cuando la de esta version esta entera (y con las
   figuras, si alguna las tiene). Hasta v46 el boton "Buscar actualizacion" las
   vaciaba todas, tambien la que se estaba instalando, y al activarse se borraba
   la ultima que quedaba: el telefono se quedaba sin ninguna copia y sin red la
   app no abria. Solo las de esta app: en github.io el origen lo comparten todos
   los repos del usuario. Con otra version instalandose no se toca ninguna: la
   suya aun no esta entera, y ya jubilara ella */
function jubila(c) {
  const r = self.registration;
  if (r.installing || r.waiting) return;
  return Promise.all(ASSETS.map(a => c.match(a)))
    .then(l => l.every(Boolean) && c.match("figuras.js").then(f => f || caches.match("figuras.js").then(o => !o)))
    .then(si => si && caches.keys().then(ks =>
      Promise.all(ks.filter(k => k.startsWith("mi-rutina-") && k !== CACHE).map(k => caches.delete(k)))));
}
/* Cada apertura mira que la caja siga entera y trae solo lo que falte, cada uno
   por su lado: lo que no llega se intenta en la siguiente. No trae lo que esta
   misma apertura ya va a guardar. figuras.js, solo si esta en otra caja: si
   falta del todo se guarda en su primera descarga buena (abajo), y pedirla
   tambien aqui serian 2 MB dos veces */
function completa(req) {
  return caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => {
    if (new URL(a, location.href).href === req.url) return;
    return c.match(a).then(r => r || c.add(nueva(a))).catch(() => {});
  }).concat(c.match("figuras.js").then(r => r || caches.match("figuras.js").then(o => o && c.put("figuras.js", o))).catch(() => {})))
    .then(() => jubila(c))).catch(() => {});
}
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
function redPrimero(e, req) {
  /* cuenta como llegada cuando llega ENTERA, no al llegar las cabeceras: con
     senal mala tambien se atasca el cuerpo, y la app es un solo archivo que
     no pinta nada util hasta tenerlo completo. La navegacion se pide por su
     URL: la peticion del navegador va atada a la pagina y, servida la copia,
     puede soltarla y cortar la descarga, y la version nueva no llegaba a la
     cache. no-cache: que la cache HTTP (10 min en GitHub Pages) no devuelva
     la de antes. Las redirecciones, como en la navegacion: las sigue ella */
  const pide = req.mode === "navigate" ? fetch(req.url, { cache: "no-cache", redirect: req.redirect }) : fetch(req, { cache: "no-cache" });
  const red = pide.then(r => r.ok ? r.clone().arrayBuffer().then(() => r) : r);
  /* solo se guarda una respuesta buena: un 404 o 500 de GitHub Pages no
     puede pisar la copia sana que sostiene el modo sin conexion */
  e.waitUntil(red.then(r => { if (r.ok) { const cp = r.clone(); return caches.open(CACHE).then(c => c.put(req, cp)); } })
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
    /* si figuras.js fallo en install, se guarda en la primera descarga buena;
       antes se bajaban 2 MB en cada visita hasta la siguiente version.
       Lo mismo el SDK del asistente (vendor/, HU-06a), que no entra en ASSETS:
       quien no usa el asistente no lo descarga, y si su descarga fallara en
       install el service worker no se instalaria. Su nombre lleva la version,
       asi que no hace falta subir CACHE.
       Sin copia y sin red, un error de red limpio: la promesa rechazada
       salia como "Uncaught (in promise) TypeError: Failed to fetch" */
    let guarda = null;
    const resp = busca(req).then(r => r || fetch(req).then(res => {
      if (res.ok && (url.pathname.endsWith("figuras.js") || url.pathname.indexOf("/vendor/") >= 0)) {
        const cp = res.clone();
        guarda = caches.open(CACHE).then(c => c.put(req, cp));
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
