
//1. Nombre del sw y los archivos a cachear
const CACHE_NAME = "mi-cache";
const BASE_PATH = "pwa-ejemplo10c/"; // Asegúrate de que este sea el path correcto
const urlsToCache = [
    `${BASE_PATH}index.html`,
    `${BASE_PATH}manifest.json`,
    `${BASE_PATH}style.css`,
    `${BASE_PATH}offline.html`,
    `${BASE_PATH}icons/icon-192x192.png`,
    `${BASE_PATH}icons/icon-512x512.png`,
];

// 2. INSTALL -> se ejecuta al instalar el service worker
// se cachean(se meten a caché) los recursos base de la PWA
self.addEventListener("install", event => {
    console.log("Service Worker: Instalando...");
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
             console.log("Archivos cacheados");
             return cache.addAll(urlsToCache)
        })
    );
});

// 3. ACTIVATE -> se ejecuta al activarse el sw
// limpiar el caché viejo, para mantener sólo la versión actual de la caché
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => 
            Promise.all(
                keys.filter( key => key !== CACHE_NAME)
                .map(key => caches.delete(key))
            )
        )
    );
});

// 4. FETCH -> intercepta peticiones de la app
// Intercepta cada petición de la PWA
// Buscar primero en caché
// Si no está, busca en Internet
// En caso de falla, muestra la página offline.html
self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request).then(response => {
            return response || fetch(event.request).catch (() => caches.match(`${BASE_PATH}offline.html`));
        })
    );
});

// 5. PUSH -> notificaciones en segundo plano 
//    Manejo de notificaciones push (opcional)
self.addEventListener("push", event => {
    const data = event.data ? event.data.text() : "Notificación sin texto";
    event.waitUntil(
        self.registration.showNotification("Mi PWA", {body: data})
    );
});
