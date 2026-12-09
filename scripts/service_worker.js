const CACHE_PREFIX = 'capitalquiz-';
const CACHE_NAME = `${CACHE_PREFIX}__CACHE_VERSION__`;
const ASSETS = __PRECACHE_ASSETS__;



async function clear_cache() {
  for (const key of await caches.keys()) {
    if (key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME) {
      await caches.delete(key);
    }
  }
  await self.clients.claim();
}


async function get_response(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) {
    return cached;
  }
  try {
    return await fetch(request);
  } catch (error) {
    if (request.mode === 'navigate') {
      const page = await cache.match('/index.html');
      if (page) {
        return page;
      }
    }
    throw error;
  }
}


function install_cache(event) {
  const save_assets = (cache) => cache.addAll(ASSETS);


  event.waitUntil(caches.open(CACHE_NAME).then(save_assets));
}


function clear_old_caches(event) {
  event.waitUntil(clear_cache());
}


function read_cached_page(event) {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api/countries/')
  ) {
    return;
  }
  event.respondWith(get_response(request));
}



self.addEventListener('install', install_cache);
self.addEventListener('activate', clear_old_caches);
self.addEventListener('fetch', read_cached_page);
