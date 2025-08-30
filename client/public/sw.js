// Nomad Nurture Academy Service Worker
// Robust offline-first architecture for 30+ day offline capability

const CACHE_VERSION = 'nna-v1.2.0';
const CACHE_NAMES = {
  STATIC: `${CACHE_VERSION}-static`,
  DYNAMIC: `${CACHE_VERSION}-dynamic`,
  CURRICULUM: `${CACHE_VERSION}-curriculum`,
  ASSETS: `${CACHE_VERSION}-assets`,
  API: `${CACHE_VERSION}-api`,
  DESTINATION: `${CACHE_VERSION}-destination`
};

const STATIC_CACHE_URLS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.json'
];

const CURRICULUM_PRIORITY_URLS = [
  '/api/curriculum-modules',
  '/api/activities',
  '/api/lessons',
  '/api/assessments',
  '/api/offline-activities'
];

const SYNC_QUEUE_NAME = 'background-sync';
const MAX_CACHE_SIZE = {
  DYNAMIC: 50,     // 50 entries
  CURRICULUM: 200,  // 200 curriculum items
  ASSETS: 100,     // 100 images/media files
  API: 300,        // 300 API responses
  DESTINATION: 500  // 500 location-specific items
};

// IndexedDB setup for offline data storage
const DB_NAME = 'NomadNurtureDB';
const DB_VERSION = 3;
const STORES = {
  SYNC_QUEUE: 'syncQueue',
  OFFLINE_DATA: 'offlineData',
  LEARNING_PROGRESS: 'learningProgress',
  CHILD_PROFILES: 'childProfiles',
  DESTINATION_CONTENT: 'destinationContent',
  CACHED_RESPONSES: 'cachedResponses'
};

class OfflineFirstManager {
  constructor() {
    this.dbPromise = this.initIndexedDB();
    this.syncQueue = [];
    this.isOnline = navigator.onLine;
    this.setupEventListeners();
  }

  async initIndexedDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Create object stores if they don't exist
        Object.values(STORES).forEach(storeName => {
          if (!db.objectStoreNames.contains(storeName)) {
            const store = db.createObjectStore(storeName, { 
              keyPath: 'id',
              autoIncrement: true 
            });
            
            // Add indexes for better querying
            if (storeName === STORES.SYNC_QUEUE) {
              store.createIndex('timestamp', 'timestamp');
              store.createIndex('type', 'type');
              store.createIndex('childId', 'childId');
            }
            
            if (storeName === STORES.LEARNING_PROGRESS) {
              store.createIndex('childId', 'childId');
              store.createIndex('activityId', 'activityId');
              store.createIndex('timestamp', 'timestamp');
            }
            
            if (storeName === STORES.DESTINATION_CONTENT) {
              store.createIndex('location', 'location');
              store.createIndex('country', 'country');
              store.createIndex('downloadedAt', 'downloadedAt');
            }
          }
        });
      };
    });
  }

  setupEventListeners() {
    self.addEventListener('online', () => {
      this.isOnline = true;
      this.processSyncQueue();
    });

    self.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  async addToSyncQueue(data) {
    const db = await this.dbPromise;
    const transaction = db.transaction([STORES.SYNC_QUEUE], 'readwrite');
    const store = transaction.objectStore(STORES.SYNC_QUEUE);
    
    const queueItem = {
      ...data,
      timestamp: Date.now(),
      attempts: 0,
      maxAttempts: 5
    };
    
    await store.add(queueItem);
  }

  async processSyncQueue() {
    if (!this.isOnline) return;
    
    const db = await this.dbPromise;
    const transaction = db.transaction([STORES.SYNC_QUEUE], 'readonly');
    const store = transaction.objectStore(STORES.SYNC_QUEUE);
    const queueItems = await store.getAll();
    
    for (const item of queueItems) {
      try {
        await this.syncQueueItem(item);
        await this.removeFromSyncQueue(item.id);
      } catch (error) {
        console.warn('Sync failed for item:', item.id, error);
        await this.incrementSyncAttempts(item);
      }
    }
  }

  async syncQueueItem(item) {
    const { type, url, method, data, childId } = item;
    
    const response = await fetch(url, {
      method: method || 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      throw new Error(`Sync failed: ${response.status}`);
    }
    
    // Update local data with server response if needed
    const responseData = await response.json();
    await this.updateLocalData(type, responseData, childId);
    
    return responseData;
  }

  async updateLocalData(type, data, childId) {
    const db = await this.dbPromise;
    
    switch (type) {
      case 'learning_progress':
        await this.storeOfflineData(STORES.LEARNING_PROGRESS, { ...data, childId });
        break;
      case 'activity_completion':
        await this.storeOfflineData(STORES.OFFLINE_DATA, { ...data, childId, type });
        break;
      case 'assessment_result':
        await this.storeOfflineData(STORES.OFFLINE_DATA, { ...data, childId, type });
        break;
    }
  }

  async storeOfflineData(storeName, data) {
    const db = await this.dbPromise;
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    
    const dataWithTimestamp = {
      ...data,
      offlineTimestamp: Date.now(),
      id: data.id || `offline_${Date.now()}_${Math.random()}`
    };
    
    await store.put(dataWithTimestamp);
  }

  async getOfflineData(storeName, childId = null) {
    const db = await this.dbPromise;
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    
    if (childId) {
      const index = store.index('childId');
      return await index.getAll(childId);
    }
    
    return await store.getAll();
  }

  async removeFromSyncQueue(itemId) {
    const db = await this.dbPromise;
    const transaction = db.transaction([STORES.SYNC_QUEUE], 'readwrite');
    const store = transaction.objectStore(STORES.SYNC_QUEUE);
    await store.delete(itemId);
  }

  async incrementSyncAttempts(item) {
    const db = await this.dbPromise;
    const transaction = db.transaction([STORES.SYNC_QUEUE], 'readwrite');
    const store = transaction.objectStore(STORES.SYNC_QUEUE);
    
    item.attempts += 1;
    
    if (item.attempts >= item.maxAttempts) {
      // Move to failed items or discard after max attempts
      await store.delete(item.id);
      console.warn('Max sync attempts reached for item:', item.id);
    } else {
      await store.put(item);
    }
  }
}

// Initialize offline manager
const offlineManager = new OfflineFirstManager();

// Service Worker Event Listeners
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  
  event.waitUntil(
    Promise.all([
      caches.open(CACHE_NAMES.STATIC).then(cache => {
        console.log('Caching static assets...');
        return cache.addAll(STATIC_CACHE_URLS);
      }),
      // Pre-cache critical curriculum content
      preloadCriticalContent()
    ])
  );
  
  self.skipWaiting(); // Activate immediately
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  
  event.waitUntil(
    Promise.all([
      // Clean up old caches
      cleanupOldCaches(),
      // Start sync queue processing
      offlineManager.processSyncQueue(),
      // Claim all clients
      self.clients.claim()
    ])
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-HTTP requests
  if (!request.url.startsWith('http')) return;
  
  // Handle different types of requests
  if (request.method === 'GET') {
    event.respondWith(handleGetRequest(request));
  } else {
    event.respondWith(handleNonGetRequest(request));
  }
});

self.addEventListener('sync', (event) => {
  if (event.tag === SYNC_QUEUE_NAME) {
    event.waitUntil(offlineManager.processSyncQueue());
  }
});

self.addEventListener('message', (event) => {
  const { type, data } = event.data;
  
  switch (type) {
    case 'CACHE_DESTINATION_CONTENT':
      event.waitUntil(cacheDestinationContent(data));
      break;
    case 'CLEAR_OFFLINE_DATA':
      event.waitUntil(clearOfflineData(data.childId));
      break;
    case 'GET_OFFLINE_STATUS':
      event.waitUntil(getOfflineStatus().then(status => {
        event.ports[0].postMessage(status);
      }));
      break;
  }
});

// Cache Management Functions
async function handleGetRequest(request) {
  const url = new URL(request.url);
  
  // Static assets - cache first
  if (isStaticAsset(url)) {
    return cacheFirst(request, CACHE_NAMES.STATIC);
  }
  
  // API requests - network first with cache fallback
  if (url.pathname.startsWith('/api/')) {
    return networkFirstWithCache(request, CACHE_NAMES.API);
  }
  
  // Curriculum content - cache first with network update
  if (isCurriculumContent(url)) {
    return staleWhileRevalidate(request, CACHE_NAMES.CURRICULUM);
  }
  
  // Media assets - cache first
  if (isMediaAsset(url)) {
    return cacheFirst(request, CACHE_NAMES.ASSETS);
  }
  
  // Default: network first
  return networkFirst(request, CACHE_NAMES.DYNAMIC);
}

async function handleNonGetRequest(request) {
  try {
    // Try network first
    const response = await fetch(request.clone());
    
    // If successful, process the response
    if (response.ok) {
      await processSuccessfulRequest(request, response.clone());
    }
    
    return response;
  } catch (error) {
    // Network failed, add to sync queue
    await addRequestToSyncQueue(request);
    
    // Return appropriate offline response
    return new Response(
      JSON.stringify({ 
        offline: true, 
        message: 'Request queued for sync when online',
        timestamp: Date.now()
      }),
      {
        status: 202,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

async function addRequestToSyncQueue(request) {
  const url = new URL(request.url);
  const data = {
    url: request.url,
    method: request.method,
    headers: Object.fromEntries(request.headers.entries()),
    type: determineRequestType(url),
    timestamp: Date.now()
  };
  
  // Add body for POST/PUT requests
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    try {
      data.body = await request.text();
    } catch (error) {
      console.warn('Could not read request body:', error);
    }
  }
  
  await offlineManager.addToSyncQueue(data);
  
  // Register background sync if available
  if ('serviceWorker' in self && 'sync' in self.registration) {
    await self.registration.sync.register(SYNC_QUEUE_NAME);
  }
}

function determineRequestType(url) {
  if (url.pathname.includes('/progress')) return 'learning_progress';
  if (url.pathname.includes('/activity')) return 'activity_completion';
  if (url.pathname.includes('/assessment')) return 'assessment_result';
  if (url.pathname.includes('/ai-chat')) return 'ai_interaction';
  return 'general';
}

// Caching Strategies
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  
  if (cached) {
    return cached;
  }
  
  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    return getOfflineFallback(request);
  }
}

async function networkFirst(request, cacheName) {
  try {
    const response = await fetch(request);
    
    if (response.ok) {
      const cache = await caches.open(cacheName);
      await cache.put(request, response.clone());
      await trimCache(cacheName, MAX_CACHE_SIZE.DYNAMIC);
    }
    
    return response;
  } catch (error) {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request);
    
    return cached || getOfflineFallback(request);
  }
}

async function networkFirstWithCache(request, cacheName) {
  try {
    const response = await fetch(request);
    
    if (response.ok) {
      const cache = await caches.open(cacheName);
      await cache.put(request, response.clone());
      await trimCache(cacheName, MAX_CACHE_SIZE.API);
    }
    
    return response;
  } catch (error) {
    // Try cache
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request);
    
    if (cached) {
      return cached;
    }
    
    // Try offline data from IndexedDB
    const offlineData = await getOfflineApiData(request);
    if (offlineData) {
      return new Response(JSON.stringify(offlineData), {
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return getOfflineFallback(request);
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  
  // Start network request in background
  const networkPromise = fetch(request).then(response => {
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  }).catch(() => null);
  
  // Return cached version immediately if available
  if (cached) {
    return cached;
  }
  
  // Otherwise wait for network
  return networkPromise || getOfflineFallback(request);
}

// Utility Functions
function isStaticAsset(url) {
  return url.pathname.match(/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2)$/);
}

function isMediaAsset(url) {
  return url.pathname.match(/\.(png|jpg|jpeg|gif|svg|mp3|mp4|webm|pdf)$/);
}

function isCurriculumContent(url) {
  return url.pathname.startsWith('/api/curriculum') ||
         url.pathname.startsWith('/api/activities') ||
         url.pathname.startsWith('/api/lessons') ||
         url.pathname.startsWith('/api/assessments');
}

async function getOfflineFallback(request) {
  const url = new URL(request.url);
  
  if (url.pathname.startsWith('/api/')) {
    return new Response(
      JSON.stringify({ 
        offline: true, 
        message: 'This data is not available offline',
        requestedUrl: request.url
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
  
  // For page requests, serve offline page
  const cache = await caches.open(CACHE_NAMES.STATIC);
  return cache.match('/offline.html') || new Response('Offline', { status: 503 });
}

async function getOfflineApiData(request) {
  const url = new URL(request.url);
  
  // Extract child ID from URL if present
  const childIdMatch = url.pathname.match(/\/children\/([^\/]+)/);
  const childId = childIdMatch ? childIdMatch[1] : null;
  
  // Try to get data from IndexedDB based on request type
  if (url.pathname.includes('/progress')) {
    return await offlineManager.getOfflineData(STORES.LEARNING_PROGRESS, childId);
  }
  
  if (url.pathname.includes('/activities')) {
    const cachedData = await offlineManager.getOfflineData(STORES.CACHED_RESPONSES);
    return cachedData.find(item => item.url === request.url)?.data;
  }
  
  return null;
}

async function trimCache(cacheName, maxSize) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  
  if (keys.length > maxSize) {
    // Remove oldest entries
    const entriesToDelete = keys.slice(0, keys.length - maxSize);
    await Promise.all(entriesToDelete.map(key => cache.delete(key)));
  }
}

async function cleanupOldCaches() {
  const cacheNames = await caches.keys();
  const currentCacheNames = Object.values(CACHE_NAMES);
  
  const deletionPromises = cacheNames
    .filter(name => !currentCacheNames.includes(name))
    .map(name => caches.delete(name));
  
  await Promise.all(deletionPromises);
  console.log('Old caches cleaned up');
}

async function preloadCriticalContent() {
  console.log('Preloading critical curriculum content...');
  
  try {
    const cache = await caches.open(CACHE_NAMES.CURRICULUM);
    
    for (const url of CURRICULUM_PRIORITY_URLS) {
      try {
        const response = await fetch(url);
        if (response.ok) {
          await cache.put(url, response);
        }
      } catch (error) {
        console.warn(`Failed to preload ${url}:`, error);
      }
    }
    
    console.log('Critical content preloaded');
  } catch (error) {
    console.warn('Failed to preload critical content:', error);
  }
}

async function cacheDestinationContent(destinationData) {
  const { location, country, contentUrls } = destinationData;
  console.log(`Caching content for destination: ${location}, ${country}`);
  
  const cache = await caches.open(CACHE_NAMES.DESTINATION);
  
  for (const url of contentUrls) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        await cache.put(url, response);
      }
    } catch (error) {
      console.warn(`Failed to cache destination content ${url}:`, error);
    }
  }
  
  // Store destination metadata in IndexedDB
  await offlineManager.storeOfflineData(STORES.DESTINATION_CONTENT, {
    location,
    country,
    contentUrls,
    downloadedAt: Date.now()
  });
  
  console.log(`Destination content cached for ${location}`);
}

async function clearOfflineData(childId) {
  const db = await offlineManager.dbPromise;
  
  const stores = [STORES.LEARNING_PROGRESS, STORES.OFFLINE_DATA];
  
  for (const storeName of stores) {
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    
    if (childId) {
      const index = store.index('childId');
      const items = await index.getAll(childId);
      
      for (const item of items) {
        await store.delete(item.id);
      }
    } else {
      await store.clear();
    }
  }
  
  console.log(`Offline data cleared${childId ? ` for child ${childId}` : ''}`);
}

async function getOfflineStatus() {
  const db = await offlineManager.dbPromise;
  
  // Get sync queue size
  const syncTransaction = db.transaction([STORES.SYNC_QUEUE], 'readonly');
  const syncStore = syncTransaction.objectStore(STORES.SYNC_QUEUE);
  const pendingSyncs = await syncStore.count();
  
  // Get cached content size
  const cacheNames = await caches.keys();
  let totalCacheSize = 0;
  
  for (const cacheName of cacheNames) {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    totalCacheSize += keys.length;
  }
  
  // Get offline data size
  const dataTransaction = db.transaction([STORES.OFFLINE_DATA], 'readonly');
  const dataStore = dataTransaction.objectStore(STORES.OFFLINE_DATA);
  const offlineDataCount = await dataStore.count();
  
  return {
    isOnline: navigator.onLine,
    pendingSyncs,
    totalCacheSize,
    offlineDataCount,
    lastSync: localStorage.getItem('lastSyncTime'),
    cacheVersion: CACHE_VERSION
  };
}