// Service Worker for Nomad Nurture Academy - Offline Support
// Version updated to clear all legacy voice code caches and navigation fixes
// Build timestamp: 2025-11-12T10:00:00Z - FORCE RELOAD
const CACHE_NAME = 'nomad-nurture-v4-' + Date.now();
const STATIC_CACHE_NAME = 'nomad-nurture-static-v4-' + Date.now();
const DYNAMIC_CACHE_NAME = 'nomad-nurture-dynamic-v4-' + Date.now();
const MAX_DYNAMIC_CACHE_SIZE = 50;

// Essential URLs to cache for offline
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/offline.html',
  // Add critical CSS and JS files here after build
];

// API routes to cache with network-first strategy
const API_CACHE_ROUTES = [
  '/api/auth/user',
  '/api/children',
  '/api/subscription/info',
  '/api/freemium/usage',
];

// Install event - cache essential assets
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Caching static assets');
      return cache.addAll(STATIC_ASSETS.filter(url => !url.includes('offline.html')));
    })
  );
  
  // Activate immediately
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== STATIC_CACHE_NAME && 
              cacheName !== DYNAMIC_CACHE_NAME && 
              cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  
  // Take control immediately
  self.clients.claim();
});

// Helper function to limit cache size
const limitCacheSize = async (cacheName, maxSize) => {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxSize) {
    await cache.delete(keys[0]);
    await limitCacheSize(cacheName, maxSize);
  }
};

// Fetch event - serve from cache when offline
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') return;
  
  // Skip chrome extensions and dev server
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  
  // Handle API requests with network-first strategy
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Clone the response before caching
          if (response.ok && API_CACHE_ROUTES.some(route => url.pathname.includes(route))) {
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE_NAME).then((cache) => {
              cache.put(request, responseClone);
              limitCacheSize(DYNAMIC_CACHE_NAME, MAX_DYNAMIC_CACHE_SIZE);
            });
          }
          return response;
        })
        .catch(async () => {
          // Try to serve from cache if network fails
          const cachedResponse = await caches.match(request);
          if (cachedResponse) {
            console.log('[Service Worker] Serving API from cache:', url.pathname);
            return cachedResponse;
          }
          // Return error response
          return new Response(
            JSON.stringify({ 
              error: 'You are offline and this data is not cached',
              offline: true 
            }),
            { 
              status: 503,
              statusText: 'Service Unavailable',
              headers: { 'Content-Type': 'application/json' }
            }
          );
        })
    );
    return;
  }
  
  // Handle static assets with cache-first strategy
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Fetch in background to update cache
        fetch(request).then((response) => {
          if (response.ok) {
            caches.open(STATIC_CACHE_NAME).then((cache) => {
              cache.put(request, response.clone());
            });
          }
        }).catch(() => {}); // Ignore errors for background update
        
        return cachedResponse;
      }
      
      // Not in cache, try network
      return fetch(request)
        .then((response) => {
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }
          
          // Cache successful responses for static assets
          if (request.url.includes('.js') || 
              request.url.includes('.css') || 
              request.url.includes('.png') || 
              request.url.includes('.jpg') || 
              request.url.includes('.svg')) {
            const responseClone = response.clone();
            caches.open(STATIC_CACHE_NAME).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          
          return response;
        })
        .catch(async () => {
          // Return offline page for navigation requests
          if (request.mode === 'navigate') {
            const offlineResponse = await caches.match('/offline.html');
            if (offlineResponse) {
              return offlineResponse;
            }
          }
          
          // Return 503 for other failed requests
          return new Response('Network error', {
            status: 503,
            statusText: 'Service Unavailable'
          });
        });
    })
  );
});

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('[Service Worker] Background sync:', event.tag);
  
  if (event.tag === 'sync-progress') {
    event.waitUntil(
      // Sync learning progress when back online
      syncLearningProgress()
    );
  }
});

// Helper function to sync data
async function syncLearningProgress() {
  try {
    // Get cached progress data from IndexedDB (implement separately)
    const pendingData = await getPendingProgressData();
    
    if (pendingData && pendingData.length > 0) {
      for (const data of pendingData) {
        await fetch('/api/sync/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
      }
      
      // Clear synced data
      await clearPendingProgressData();
      console.log('[Service Worker] Progress synced successfully');
    }
  } catch (error) {
    console.error('[Service Worker] Sync failed:', error);
    throw error; // Retry sync later
  }
}

// Placeholder functions - implement with IndexedDB
async function getPendingProgressData() {
  // TODO: Implement IndexedDB retrieval
  return [];
}

async function clearPendingProgressData() {
  // TODO: Implement IndexedDB clearing
}

// Push notifications for important updates
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'New learning content available!',
    icon: '/icon-192x192.png',
    badge: '/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    }
  };
  
  event.waitUntil(
    self.registration.showNotification('Nomad Nurture Academy', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('[Service Worker] Notification click received');
  event.notification.close();
  
  event.waitUntil(
    clients.openWindow('/')
  );
});