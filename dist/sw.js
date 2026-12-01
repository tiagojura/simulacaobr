/* eslint-env serviceworker */
/**
 * Service worker do "Brasileirão 2026 — A Grande Decisão".
 *
 * Estratégia:
 * - instalação: pré-cacheia o app shell (index, JS, CSS, fontes, logo e escudos);
 * - navegação: rede primeiro, cache como fallback (funciona offline após a 1ª visita);
 * - demais requisições do mesmo domínio: cache primeiro, rede como fallback.
 *
 * Nenhum recurso externo é necessário: o site inteiro fica disponível offline.
 */
const CACHE = 'brasileirao-2026-v2';
const CORE = [
  './',
  './index.html',
  './logo-brasileirao.svg',
  './escudos/athletico-pr.png',
  './escudos/atletico-mg.png',
  './escudos/bahia.png',
  './escudos/botafogo.png',
  './escudos/bragantino.png',
  './escudos/chapecoense.png',
  './escudos/corinthians.png',
  './escudos/coritiba.png',
  './escudos/cruzeiro.png',
  './escudos/flamengo.png',
  './escudos/fluminense.png',
  './escudos/gremio.png',
  './escudos/internacional.png',
  './escudos/mirassol.png',
  './escudos/palmeiras.png',
  './escudos/remo.png',
  './escudos/santos.png',
  './escudos/sao-paulo.png',
  './escudos/vasco.png',
  './escudos/vitoria.png',
];

const absolute = (path, base = self.registration.scope) => new URL(path, base).href;

async function precache(cache) {
  await Promise.allSettled(CORE.map((path) => cache.add(absolute(path))));

  // Descobre os arquivos com hash gerados pelo Vite a partir do index.html.
  let html = '';
  try {
    const response = await fetch(absolute('./index.html'), { cache: 'reload' });
    if (response.ok) html = await response.text();
  } catch {
    return;
  }
  if (!html) return;

  const shells = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((value) => value && !value.startsWith('http') && !value.startsWith('data:'))
    .map((value) => absolute(value));

  await Promise.allSettled(shells.map((url) => cache.add(url)));

  // Fontes e imagens referenciadas dentro do CSS também entram no pré-cache.
  const cssFiles = shells.filter((url) => url.endsWith('.css'));
  const nested = [];
  for (const cssUrl of cssFiles) {
    try {
      const response = await fetch(cssUrl, { cache: 'reload' });
      if (!response.ok) continue;
      const text = await response.text();
      for (const match of text.matchAll(/url\((['"]?)([^)'"]+)\1\)/g)) {
        const value = match[2];
        if (!value || value.startsWith('data:') || value.startsWith('http')) continue;
        nested.push(absolute(value, cssUrl));
      }
    } catch {
      // Um CSS indisponível não deve impedir a instalação do service worker.
    }
  }
  await Promise.allSettled(nested.map((url) => cache.add(url)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => precache(cache))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          const cache = await caches.open(CACHE);
          cache.put(absolute('./index.html'), response.clone());
          return response;
        } catch {
          return (
            (await caches.match(request)) ||
            (await caches.match(absolute('./index.html'))) ||
            (await caches.match(absolute('./'))) ||
            Response.error()
          );
        }
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.type === 'basic') {
          const cache = await caches.open(CACHE);
          cache.put(request, response.clone());
        }
        return response;
      } catch {
        return Response.error();
      }
    })(),
  );
});
