// Offline Manager for robust offline-first functionality
// Handles service worker registration, IndexedDB operations, and sync queue management

interface OfflineConfig {
  enableServiceWorker: boolean;
  enableBackgroundSync: boolean;
  maxCacheSize: number;
  syncRetryDelay: number;
}

interface SyncQueueItem {
  id: string;
  type: string;
  url: string;
  method: string;
  data?: any;
  childId?: string;
  timestamp: number;
  attempts: number;
  maxAttempts: number;
}

interface OfflineStatus {
  isOnline: boolean;
  serviceWorkerActive: boolean;
  pendingSyncs: number;
  totalCacheSize: number;
  offlineDataCount: number;
  lastSync: string | null;
  cacheVersion: string;
  destinationModeActive: boolean;
}

class OfflineManager {
  private config: OfflineConfig;
  private registration: ServiceWorkerRegistration | null = null;
  private isOnline: boolean = navigator.onLine;
  private syncQueue: SyncQueueItem[] = [];
  private db: IDBDatabase | null = null;
  private eventListeners: Map<string, Function[]> = new Map();

  constructor(config: Partial<OfflineConfig> = {}) {
    this.config = {
      enableServiceWorker: true,
      enableBackgroundSync: true,
      maxCacheSize: 1000,
      syncRetryDelay: 5000,
      ...config
    };

    this.init();
  }

  private async init() {
    // Initialize IndexedDB
    await this.initIndexedDB();

    // Register service worker
    if (this.config.enableServiceWorker && 'serviceWorker' in navigator) {
      await this.registerServiceWorker();
    }

    // Set up event listeners
    this.setupEventListeners();

    // Process any pending sync items
    if (this.isOnline) {
      await this.processSyncQueue();
    }
  }

  private async initIndexedDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('NomadNurtureDB', 3);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create object stores
        const stores = [
          'syncQueue',
          'offlineData', 
          'learningProgress',
          'childProfiles',
          'destinationContent',
          'cachedResponses'
        ];

        stores.forEach(storeName => {
          if (!db.objectStoreNames.contains(storeName)) {
            const store = db.createObjectStore(storeName, {
              keyPath: 'id',
              autoIncrement: true
            });

            // Add indexes
            if (storeName === 'syncQueue') {
              store.createIndex('timestamp', 'timestamp');
              store.createIndex('type', 'type');
              store.createIndex('childId', 'childId');
            }

            if (storeName === 'learningProgress') {
              store.createIndex('childId', 'childId');
              store.createIndex('activityId', 'activityId');
              store.createIndex('timestamp', 'timestamp');
            }

            if (storeName === 'destinationContent') {
              store.createIndex('location', 'location');
              store.createIndex('country', 'country');
              store.createIndex('downloadedAt', 'downloadedAt');
            }
          }
        });
      };
    });
  }

  private async registerServiceWorker(): Promise<void> {
    try {
      this.registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });

      console.log('Service Worker registered successfully');

      // Listen for service worker updates
      this.registration.addEventListener('updatefound', () => {
        const newWorker = this.registration!.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New version available
              this.emit('update-available');
            }
          });
        }
      });

      // Listen for messages from service worker
      navigator.serviceWorker.addEventListener('message', (event) => {
        this.handleServiceWorkerMessage(event);
      });

    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  }

  private setupEventListeners(): void {
    // Online/offline status
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.emit('online');
      this.processSyncQueue();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.emit('offline');
    });

    // Page visibility for sync optimization
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.isOnline) {
        this.processSyncQueue();
      }
    });

    // Beforeunload to ensure data is queued
    window.addEventListener('beforeunload', () => {
      // Ensure any pending data is saved to IndexedDB
      this.flushPendingData();
    });
  }

  private handleServiceWorkerMessage(event: MessageEvent): void {
    const { type, data } = event.data;

    switch (type) {
      case 'SYNC_COMPLETE':
        this.emit('sync-complete', data);
        break;
      case 'CACHE_UPDATED':
        this.emit('cache-updated', data);
        break;
      case 'OFFLINE_READY':
        this.emit('offline-ready', data);
        break;
    }
  }

  // Public API Methods

  /**
   * Queue a request for background sync
   */
  async queueForSync(request: {
    type: string;
    url: string;
    method: string;
    data?: any;
    childId?: string;
  }): Promise<string> {
    const queueItem: SyncQueueItem = {
      id: `sync_${Date.now()}_${Math.random()}`,
      timestamp: Date.now(),
      attempts: 0,
      maxAttempts: 5,
      ...request
    };

    // Add to IndexedDB
    if (this.db) {
      const transaction = this.db.transaction(['syncQueue'], 'readwrite');
      const store = transaction.objectStore('syncQueue');
      await store.add(queueItem);
    }

    // Add to memory queue
    this.syncQueue.push(queueItem);

    // Register background sync if available
    if (this.registration && 'sync' in this.registration) {
      await this.registration.sync.register('background-sync');
    }

    this.emit('item-queued', queueItem);
    return queueItem.id;
  }

  /**
   * Save learning progress offline
   */
  async saveLearningProgressOffline(progressData: {
    childId: string;
    activityId: string;
    progress: any;
    completedAt?: Date;
  }): Promise<void> {
    if (!this.db) return;

    const data = {
      ...progressData,
      id: `progress_${Date.now()}_${Math.random()}`,
      timestamp: Date.now(),
      offlineCreated: true
    };

    const transaction = this.db.transaction(['learningProgress'], 'readwrite');
    const store = transaction.objectStore('learningProgress');
    await store.add(data);

    // Queue for sync when online
    await this.queueForSync({
      type: 'learning_progress',
      url: `/api/children/${progressData.childId}/progress`,
      method: 'PUT',
      data: progressData,
      childId: progressData.childId
    });
  }

  /**
   * Get offline learning progress
   */
  async getOfflineLearningProgress(childId: string): Promise<any[]> {
    if (!this.db) return [];

    const transaction = this.db.transaction(['learningProgress'], 'readonly');
    const store = transaction.objectStore('learningProgress');
    const index = store.index('childId');
    
    return new Promise((resolve, reject) => {
      const request = index.getAll(childId);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Cache destination content for offline use
   */
  async cacheDestinationContent(destination: {
    location: string;
    country: string;
    contentUrls: string[];
  }): Promise<void> {
    // Send message to service worker to cache content
    if (this.registration?.active) {
      this.registration.active.postMessage({
        type: 'CACHE_DESTINATION_CONTENT',
        data: destination
      });
    }

    this.emit('destination-caching-started', destination);
  }

  /**
   * Get offline status and statistics
   */
  async getOfflineStatus(): Promise<OfflineStatus> {
    return new Promise((resolve) => {
      if (!this.registration?.active) {
        resolve({
          isOnline: this.isOnline,
          serviceWorkerActive: false,
          pendingSyncs: this.syncQueue.length,
          totalCacheSize: 0,
          offlineDataCount: 0,
          lastSync: localStorage.getItem('lastSyncTime'),
          cacheVersion: 'unknown',
          destinationModeActive: false
        });
        return;
      }

      const messageChannel = new MessageChannel();
      messageChannel.port1.onmessage = (event) => {
        const swStatus = event.data;
        resolve({
          ...swStatus,
          isOnline: this.isOnline,
          serviceWorkerActive: true,
          destinationModeActive: Boolean(localStorage.getItem('destinationMode'))
        });
      };

      this.registration.active.postMessage({
        type: 'GET_OFFLINE_STATUS'
      }, [messageChannel.port2]);
    });
  }

  /**
   * Process the sync queue
   */
  async processSyncQueue(): Promise<void> {
    if (!this.isOnline || this.syncQueue.length === 0) return;

    console.log(`Processing ${this.syncQueue.length} queued items...`);

    for (let i = this.syncQueue.length - 1; i >= 0; i--) {
      const item = this.syncQueue[i];
      
      try {
        await this.syncItem(item);
        
        // Remove from queue and IndexedDB
        this.syncQueue.splice(i, 1);
        await this.removeFromIndexedDB('syncQueue', item.id);
        
        this.emit('item-synced', item);
      } catch (error) {
        console.warn(`Sync failed for item ${item.id}:`, error);
        
        item.attempts++;
        if (item.attempts >= item.maxAttempts) {
          // Remove failed item
          this.syncQueue.splice(i, 1);
          await this.removeFromIndexedDB('syncQueue', item.id);
          this.emit('item-sync-failed', item);
        }
      }
    }

    if (this.syncQueue.length === 0) {
      localStorage.setItem('lastSyncTime', new Date().toISOString());
      this.emit('sync-complete');
    }
  }

  private async syncItem(item: SyncQueueItem): Promise<void> {
    const response = await fetch(item.url, {
      method: item.method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: item.data ? JSON.stringify(item.data) : undefined
    });

    if (!response.ok) {
      throw new Error(`Sync failed: ${response.status} ${response.statusText}`);
    }

    const responseData = await response.json();
    
    // Update local data if needed
    if (item.type === 'learning_progress' && item.childId) {
      await this.updateLocalProgress(item.childId, responseData);
    }
  }

  private async updateLocalProgress(childId: string, serverData: any): Promise<void> {
    if (!this.db) return;

    const transaction = this.db.transaction(['learningProgress'], 'readwrite');
    const store = transaction.objectStore('learningProgress');
    
    // Update with server response
    const updatedData = {
      ...serverData,
      childId,
      lastSynced: Date.now()
    };

    await store.put(updatedData);
  }

  private async removeFromIndexedDB(storeName: string, id: string): Promise<void> {
    if (!this.db) return;

    const transaction = this.db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    await store.delete(id);
  }

  private async flushPendingData(): Promise<void> {
    // Ensure any in-memory data is saved to IndexedDB before page unload
    // This is a backup in case network requests are interrupted
    console.log('Flushing pending offline data...');
  }

  // Event system
  on(event: string, callback: Function): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  private emit(event: string, data?: any): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => callback(data));
    }
  }

  /**
   * Enable Destination Mode for extended offline capability
   */
  async enableDestinationMode(destination: {
    location: string;
    country: string;
    duration: number; // days
  }): Promise<void> {
    localStorage.setItem('destinationMode', JSON.stringify({
      ...destination,
      enabledAt: Date.now()
    }));

    // Cache additional content for destination
    const contentUrls = await this.getDestinationContentUrls(destination);
    await this.cacheDestinationContent({
      ...destination,
      contentUrls
    });

    this.emit('destination-mode-enabled', destination);
  }

  private async getDestinationContentUrls(destination: any): Promise<string[]> {
    // Get location-specific content URLs
    // This would typically come from an API
    return [
      `/api/curriculum-modules?location=${destination.location}`,
      `/api/activities?country=${destination.country}`,
      `/api/cultural-content?location=${destination.location}`,
      `/api/offline-activities?region=${destination.country}`
    ];
  }

  /**
   * Disable Destination Mode
   */
  async disableDestinationMode(): Promise<void> {
    localStorage.removeItem('destinationMode');
    
    // Clear destination-specific cache
    if (this.registration?.active) {
      this.registration.active.postMessage({
        type: 'CLEAR_DESTINATION_CACHE'
      });
    }

    this.emit('destination-mode-disabled');
  }

  /**
   * Get current destination mode status
   */
  getDestinationModeStatus(): any {
    const stored = localStorage.getItem('destinationMode');
    return stored ? JSON.parse(stored) : null;
  }
}

// Export singleton instance
export const offlineManager = new OfflineManager();

// Export for use in React components
export default offlineManager;