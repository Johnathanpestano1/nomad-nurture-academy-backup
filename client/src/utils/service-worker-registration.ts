// Service Worker Registration
export function registerServiceWorker() {
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('/service-worker.js', {
          scope: '/',
          updateViaCache: 'none'
        });
        
        console.log('[SW] Service Worker registered successfully:', registration.scope);
        
        // Check for updates every hour
        setInterval(() => {
          registration.update();
        }, 60 * 60 * 1000);
        
        // Handle updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New service worker available
                console.log('[SW] New content available, please refresh');
                showUpdateNotification();
              }
            });
          }
        });
        
        // Handle controller change
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          window.location.reload();
        });
        
        // Enable background sync
        if ('sync' in registration) {
          await (registration as any).sync.register('sync-progress');
        }
        
      } catch (error) {
        console.error('[SW] Service Worker registration failed:', error);
      }
    });
  }
}

// Unregister service worker (for development/debugging)
export async function unregisterServiceWorker() {
  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    for (const registration of registrations) {
      await registration.unregister();
    }
    console.log('[SW] All Service Workers unregistered');
  }
}

// Show update notification to user
function showUpdateNotification() {
  // You can implement a toast or modal here
  const shouldReload = confirm('New content is available! Would you like to refresh the page?');
  if (shouldReload) {
    window.location.reload();
  }
}

// Check online/offline status
export function setupNetworkStatusHandlers() {
  let isOnline = navigator.onLine;
  
  const updateOnlineStatus = () => {
    const wasOffline = !isOnline;
    isOnline = navigator.onLine;
    
    if (wasOffline && isOnline) {
      console.log('[Network] Back online - syncing data...');
      syncOfflineData();
    } else if (!isOnline) {
      console.log('[Network] Gone offline - using cached data');
      showOfflineNotification();
    }
  };
  
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  
  // Initial check
  updateOnlineStatus();
}

// Sync offline data when back online
async function syncOfflineData() {
  try {
    // Trigger background sync
    const registration = await navigator.serviceWorker.ready;
    if ('sync' in registration) {
      await (registration as any).sync.register('sync-progress');
    }
    
    // Show success notification
    console.log('[Sync] Offline data synced successfully');
  } catch (error) {
    console.error('[Sync] Failed to sync offline data:', error);
  }
}

// Show offline notification
function showOfflineNotification() {
  // Implement your notification UI here
  console.log('[Offline] You are currently offline. Some features may be limited.');
}

// Request persistent storage (for better offline support)
export async function requestPersistentStorage() {
  if ('storage' in navigator && 'persist' in navigator.storage) {
    try {
      const isPersisted = await navigator.storage.persist();
      console.log(`[Storage] Persistent storage ${isPersisted ? 'granted' : 'denied'}`);
      return isPersisted;
    } catch (error) {
      console.error('[Storage] Failed to request persistent storage:', error);
      return false;
    }
  }
  return false;
}

// Cache management utilities
export class CacheManager {
  static async getCacheSize(): Promise<number> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      return estimate.usage || 0;
    }
    return 0;
  }
  
  static async clearOldCaches(): Promise<void> {
    const cacheNames = await caches.keys();
    const currentCaches = ['nomad-nurture-v1', 'nomad-nurture-static-v1', 'nomad-nurture-dynamic-v1'];
    
    await Promise.all(
      cacheNames.map(async (cacheName) => {
        if (!currentCaches.includes(cacheName)) {
          await caches.delete(cacheName);
          console.log(`[Cache] Deleted old cache: ${cacheName}`);
        }
      })
    );
  }
  
  static async preloadEssentialContent(): Promise<void> {
    try {
      const cache = await caches.open('nomad-nurture-static-v1');
      const essentialUrls = [
        '/',
        '/api/auth/user',
        '/api/children',
        '/api/subscription/info'
      ];
      
      await cache.addAll(essentialUrls);
      console.log('[Cache] Essential content preloaded');
    } catch (error) {
      console.error('[Cache] Failed to preload essential content:', error);
    }
  }
}