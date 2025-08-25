
import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { NetworkFirst, StaleWhileRevalidate, CacheFirst } from 'workbox-strategies';
import { BackgroundSync } from 'workbox-background-sync';

declare const self: ServiceWorkerGlobalScope;

// Clean up old caches
cleanupOutdatedCaches();

// Precache static assets
precacheAndRoute(self.__WB_MANIFEST);

// API routes - Network First strategy
registerRoute(
  ({ url }) => url.pathname.startsWith('/api/'),
  new NetworkFirst({
    cacheName: 'api-cache',
    networkTimeoutSeconds: 3,
    plugins: [{
      cacheWillUpdate: async ({ response }) => {
        return response.status === 200 ? response : null;
      }
    }]
  })
);

// Images - Stale While Revalidate
registerRoute(
  ({ request }) => request.destination === 'image',
  new StaleWhileRevalidate({
    cacheName: 'images-cache',
    plugins: [{
      cacheWillUpdate: async ({ response }) => {
        return response.status === 200 ? response : null;
      }
    }]
  })
);

// Voice models and heavy assets - Cache First
registerRoute(
  ({ url }) => url.pathname.includes('/assets/models/') || url.pathname.includes('/assets/characters/'),
  new CacheFirst({
    cacheName: 'models-cache',
    plugins: [{
      cacheWillUpdate: async ({ response }) => {
        return response.status === 200 ? response : null;
      }
    }]
  })
);

// Background sync for voice intents
const voiceIntentsQueue = new BackgroundSync('voice-intents', {
  maxRetentionTime: 24 * 60 // 24 hours
});

// Background sync for activity progress
const activityProgressQueue = new BackgroundSync('activity-progress', {
  maxRetentionTime: 24 * 60 // 24 hours
});

// Listen for background sync events
self.addEventListener('sync', (event) => {
  if (event.tag === 'voice-intents') {
    event.waitUntil(voiceIntentsQueue.replayRequests());
  } else if (event.tag === 'activity-progress') {
    event.waitUntil(activityProgressQueue.replayRequests());
  }
});

// Handle offline fallback
self.addEventListener('fetch', (event) => {
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match('/offline.html') || new Response('App is offline');
      })
    );
  }
});

// Skip waiting and claim clients immediately
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', () => {
  self.clients.claim();
});
