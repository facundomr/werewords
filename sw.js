// Guarda el juego entero en el celular para que funcione sin internet.
// Cada vez que se abre con conexión, se bajan en segundo plano las versiones nuevas de los archivos.
// El origen facundomr.github.io lo comparten todos los sitios de GitHub Pages de la cuenta:
// solo se tocan las cachés que empiezan con PREFIJO.
const PREFIJO = "werewords-";
const CACHE = `${PREFIJO}1`;

self.window = self;
importScripts("narracion.js");

const ARCHIVOS = [
  "./",
  "index.html",
  "estilos.css",
  "reglas.js",
  "palabras.js",
  "narracion.js",
  "app.js",
  "cartas.html",
  "manifest.webmanifest",
  "iconos/icono-192.png",
  "iconos/icono-512.png",
  "iconos/apple-touch-icon.png",
  ...Object.keys(self.NARRACION).map((clave) => `audio/${clave}.mp3`),
];

const BUSQUEDA = { ignoreSearch: true, ignoreVary: true };

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ARCHIVOS.map((archivo) => new Request(archivo, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nombres) =>
        Promise.all(
          nombres
            .filter((nombre) => nombre.startsWith(PREFIJO) && nombre !== CACHE)
            .map((nombre) => caches.delete(nombre)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;
  if (pedido.method !== "GET" || new URL(pedido.url).origin !== location.origin) return;
  evento.respondWith(pedido.headers.has("range") ? pedazo(pedido) : guardadaOBajada(evento));
});

async function guardadaOBajada(evento) {
  const cache = await caches.open(CACHE);
  const guardada = await cache.match(evento.request, BUSQUEDA);
  const bajada = fetch(evento.request)
    .then((respuesta) => {
      if (respuesta.status === 200) cache.put(evento.request, respuesta.clone());
      return respuesta;
    })
    .catch(() => guardada ?? Response.error());
  if (!guardada) return bajada;
  evento.waitUntil(bajada);
  return guardada;
}

// Safari pide los audios de a pedazos (Range) y no los reproduce si recibe el archivo entero.
async function pedazo(pedido) {
  const guardada = await (await caches.open(CACHE)).match(pedido.url, BUSQUEDA);
  if (!guardada) return fetch(pedido);
  const datos = await guardada.arrayBuffer();
  const total = datos.byteLength;
  const [, desde, hasta] = /^bytes=(\d*)-(\d*)$/.exec(pedido.headers.get("range").trim()) ?? [];
  let inicio = 0;
  let fin = total - 1;
  if (desde) {
    inicio = Number(desde);
    if (hasta) fin = Math.min(Number(hasta), total - 1);
  } else if (hasta) {
    inicio = Math.max(total - Number(hasta), 0);
  }
  if (inicio > fin) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
  }
  return new Response(datos.slice(inicio, fin + 1), {
    status: 206,
    headers: {
      "Content-Type": guardada.headers.get("Content-Type") ?? "audio/mpeg",
      "Content-Range": `bytes ${inicio}-${fin}/${total}`,
      "Content-Length": String(fin - inicio + 1),
      "Accept-Ranges": "bytes",
    },
  });
}
