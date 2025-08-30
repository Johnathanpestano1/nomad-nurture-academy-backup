// Enhanced IndexedDB Manager for 2GB+ Curriculum Storage
// Supports complete offline curriculum, assessment data, and media assets

interface DBSchema {
  curriculum: {
    key: string;
    value: {
      id: string;
      type: 'module' | 'activity' | 'lesson' | 'assessment';
      ageBand: string;
      subject: string;
      content: any;
      media: string[]; // URLs of associated media
      size: number; // Size in bytes
      downloadedAt: number;
      lastAccessed: number;
      priority: number; // 1-10, higher = more important
      region?: string; // For destination-specific content
      language?: string;
    };
  };
  media: {
    key: string;
    value: {
      id: string;
      url: string;
      type: 'image' | 'audio' | 'video' | 'document';
      blob: Blob;
      size: number;
      downloadedAt: number;
      lastAccessed: number;
      associatedContent: string[]; // IDs of content that uses this media
    };
  };
  progress: {
    key: string;
    value: {
      id: string;
      childId: string;
      contentId: string;
      type: 'activity' | 'lesson' | 'assessment';
      progress: any;
      completedAt?: number;
      score?: number;
      timeSpent: number;
      offlineCreated: boolean;
      lastModified: number;
      synced: boolean;
    };
  };
  settings: {
    key: string;
    value: {
      id: string;
      type: 'destination' | 'download' | 'sync' | 'cache';
      data: any;
      createdAt: number;
      updatedAt: number;
    };
  };
  offline_queue: {
    key: string;
    value: {
      id: string;
      type: string;
      action: 'create' | 'update' | 'delete';
      data: any;
      priority: number;
      attempts: number;
      maxAttempts: number;
      createdAt: number;
      lastAttempt?: number;
      error?: string;
    };
  };
  user_data: {
    key: string;
    value: {
      id: string;
      childId: string;
      type: 'profile' | 'preferences' | 'achievements' | 'portfolio';
      data: any;
      lastModified: number;
      synced: boolean;
    };
  };
}

type StoreName = keyof DBSchema;

class EnhancedIndexedDB {
  private dbName = 'NomadNurtureDB';
  private version = 4;
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  // Storage quotas and limits
  private readonly MAX_TOTAL_SIZE = 2 * 1024 * 1024 * 1024; // 2GB
  private readonly MAX_MEDIA_SIZE = 1.5 * 1024 * 1024 * 1024; // 1.5GB for media
  private readonly MAX_CONTENT_SIZE = 500 * 1024 * 1024; // 500MB for content
  private readonly CLEANUP_THRESHOLD = 0.9; // Clean up when 90% full

  async init(): Promise<void> {
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = this.initDB();
    return this.initPromise;
  }

  private async initDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        this.setupErrorHandling();
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        this.createStores(db);
      };
    });
  }

  private createStores(db: IDBDatabase): void {
    // Curriculum store
    if (!db.objectStoreNames.contains('curriculum')) {
      const curriculumStore = db.createObjectStore('curriculum', { keyPath: 'id' });
      curriculumStore.createIndex('type', 'type');
      curriculumStore.createIndex('ageBand', 'ageBand');
      curriculumStore.createIndex('subject', 'subject');
      curriculumStore.createIndex('priority', 'priority');
      curriculumStore.createIndex('region', 'region');
      curriculumStore.createIndex('lastAccessed', 'lastAccessed');
      curriculumStore.createIndex('downloadedAt', 'downloadedAt');
    }

    // Media store
    if (!db.objectStoreNames.contains('media')) {
      const mediaStore = db.createObjectStore('media', { keyPath: 'id' });
      mediaStore.createIndex('type', 'type');
      mediaStore.createIndex('size', 'size');
      mediaStore.createIndex('lastAccessed', 'lastAccessed');
      mediaStore.createIndex('downloadedAt', 'downloadedAt');
    }

    // Progress store
    if (!db.objectStoreNames.contains('progress')) {
      const progressStore = db.createObjectStore('progress', { keyPath: 'id' });
      progressStore.createIndex('childId', 'childId');
      progressStore.createIndex('contentId', 'contentId');
      progressStore.createIndex('type', 'type');
      progressStore.createIndex('synced', 'synced');
      progressStore.createIndex('lastModified', 'lastModified');
    }

    // Settings store
    if (!db.objectStoreNames.contains('settings')) {
      const settingsStore = db.createObjectStore('settings', { keyPath: 'id' });
      settingsStore.createIndex('type', 'type');
      settingsStore.createIndex('updatedAt', 'updatedAt');
    }

    // Offline queue store
    if (!db.objectStoreNames.contains('offline_queue')) {
      const queueStore = db.createObjectStore('offline_queue', { keyPath: 'id' });
      queueStore.createIndex('type', 'type');
      queueStore.createIndex('priority', 'priority');
      queueStore.createIndex('createdAt', 'createdAt');
      queueStore.createIndex('attempts', 'attempts');
    }

    // User data store
    if (!db.objectStoreNames.contains('user_data')) {
      const userStore = db.createObjectStore('user_data', { keyPath: 'id' });
      userStore.createIndex('childId', 'childId');
      userStore.createIndex('type', 'type');
      userStore.createIndex('synced', 'synced');
      userStore.createIndex('lastModified', 'lastModified');
    }
  }

  private setupErrorHandling(): void {
    if (this.db) {
      this.db.onerror = (event) => {
        console.error('IndexedDB error:', event);
      };

      this.db.onversionchange = () => {
        this.db?.close();
        console.warn('Database version changed, please refresh the page');
      };
    }
  }

  // Storage management methods
  async getStorageInfo(): Promise<{
    totalSize: number;
    usedSize: number;
    availableSize: number;
    byStore: Record<string, number>;
    quota?: number;
  }> {
    await this.init();
    
    const storeNames: StoreName[] = ['curriculum', 'media', 'progress', 'settings', 'offline_queue', 'user_data'];
    const storeSizes: Record<string, number> = {};
    let totalUsed = 0;

    for (const storeName of storeNames) {
      const size = await this.getStoreSize(storeName);
      storeSizes[storeName] = size;
      totalUsed += size;
    }

    // Get storage quota if available
    let quota: number | undefined;
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      try {
        const estimate = await navigator.storage.estimate();
        quota = estimate.quota;
      } catch (error) {
        console.warn('Could not get storage quota:', error);
      }
    }

    return {
      totalSize: this.MAX_TOTAL_SIZE,
      usedSize: totalUsed,
      availableSize: this.MAX_TOTAL_SIZE - totalUsed,
      byStore: storeSizes,
      quota
    };
  }

  private async getStoreSize(storeName: StoreName): Promise<number> {
    return new Promise((resolve, reject) => {
      if (!this.db) return reject(new Error('Database not initialized'));

      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => {
        const items = request.result;
        let totalSize = 0;

        items.forEach((item: any) => {
          if (item.size) {
            totalSize += item.size;
          } else if (item.blob) {
            totalSize += item.blob.size;
          } else {
            // Estimate size for items without explicit size
            totalSize += JSON.stringify(item).length * 2; // Rough UTF-16 estimate
          }
        });

        resolve(totalSize);
      };

      request.onerror = () => reject(request.error);
    });
  }

  // Curriculum content management
  async downloadCurriculumContent(content: {
    id: string;
    type: 'module' | 'activity' | 'lesson' | 'assessment';
    ageBand: string;
    subject: string;
    data: any;
    mediaUrls?: string[];
    priority?: number;
    region?: string;
  }): Promise<void> {
    await this.init();

    // Check storage capacity
    const storageInfo = await this.getStorageInfo();
    const estimatedSize = JSON.stringify(content.data).length * 2;

    if (storageInfo.usedSize + estimatedSize > this.MAX_TOTAL_SIZE * this.CLEANUP_THRESHOLD) {
      await this.cleanupStorage();
    }

    const curriculumItem = {
      id: content.id,
      type: content.type,
      ageBand: content.ageBand,
      subject: content.subject,
      content: content.data,
      media: content.mediaUrls || [],
      size: estimatedSize,
      downloadedAt: Date.now(),
      lastAccessed: Date.now(),
      priority: content.priority || 5,
      region: content.region,
    };

    await this.put('curriculum', curriculumItem);

    // Download associated media
    if (content.mediaUrls && content.mediaUrls.length > 0) {
      await this.downloadMediaAssets(content.mediaUrls, content.id);
    }
  }

  async downloadMediaAssets(urls: string[], associatedContentId: string): Promise<void> {
    const downloadPromises = urls.map(async (url) => {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to fetch ${url}`);

        const blob = await response.blob();
        const mediaType = this.getMediaType(url, blob.type);

        // Check if we have space for this media
        const storageInfo = await this.getStorageInfo();
        if (storageInfo.byStore.media + blob.size > this.MAX_MEDIA_SIZE) {
          await this.cleanupMedia();
        }

        const mediaItem = {
          id: this.generateMediaId(url),
          url,
          type: mediaType,
          blob,
          size: blob.size,
          downloadedAt: Date.now(),
          lastAccessed: Date.now(),
          associatedContent: [associatedContentId],
        };

        await this.put('media', mediaItem);
      } catch (error) {
        console.warn(`Failed to download media ${url}:`, error);
      }
    });

    await Promise.allSettled(downloadPromises);
  }

  private getMediaType(url: string, mimeType: string): 'image' | 'audio' | 'video' | 'document' {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.startsWith('video/')) return 'video';
    
    const extension = url.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(extension!)) return 'image';
    if (['mp3', 'wav', 'ogg', 'm4a'].includes(extension!)) return 'audio';
    if (['mp4', 'webm', 'avi', 'mov'].includes(extension!)) return 'video';
    
    return 'document';
  }

  private generateMediaId(url: string): string {
    return `media_${btoa(url).replace(/[^a-zA-Z0-9]/g, '').slice(0, 20)}`;
  }

  // Progress tracking
  async saveProgress(progressData: {
    childId: string;
    contentId: string;
    type: 'activity' | 'lesson' | 'assessment';
    progress: any;
    score?: number;
    timeSpent: number;
    completedAt?: number;
  }): Promise<void> {
    await this.init();

    const progressItem = {
      id: `progress_${progressData.childId}_${progressData.contentId}_${Date.now()}`,
      ...progressData,
      offlineCreated: true,
      lastModified: Date.now(),
      synced: false,
    };

    await this.put('progress', progressItem);

    // Update last accessed time for content
    await this.updateContentAccess(progressData.contentId);
  }

  async getProgress(childId: string, contentId?: string): Promise<any[]> {
    await this.init();

    if (contentId) {
      return this.query('progress', 'contentId', contentId);
    } else {
      return this.query('progress', 'childId', childId);
    }
  }

  private async updateContentAccess(contentId: string): Promise<void> {
    const content = await this.get('curriculum', contentId);
    if (content) {
      content.lastAccessed = Date.now();
      await this.put('curriculum', content);
    }
  }

  // Destination Mode support
  async enableDestinationMode(destination: {
    location: string;
    country: string;
    duration: number;
    priority: string[];
  }): Promise<void> {
    await this.init();

    const destinationSettings = {
      id: 'current_destination',
      type: 'destination' as const,
      data: {
        ...destination,
        enabledAt: Date.now(),
        contentDownloaded: false,
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await this.put('settings', destinationSettings);

    // Download priority content for destination
    await this.downloadDestinationContent(destination);
  }

  private async downloadDestinationContent(destination: any): Promise<void> {
    // This would typically fetch from an API
    const prioritySubjects = destination.priority || ['Math', 'Reading', 'Science', 'Geography'];
    
    console.log(`Downloading priority content for ${destination.location}...`);
    
    // In a real implementation, this would:
    // 1. Fetch location-specific curriculum
    // 2. Download cultural content
    // 3. Cache region-appropriate activities
    // 4. Pre-load assessment materials
    
    // For now, update the settings to mark as downloaded
    const settings = await this.get('settings', 'current_destination');
    if (settings) {
      settings.data.contentDownloaded = true;
      settings.updatedAt = Date.now();
      await this.put('settings', settings);
    }
  }

  // Storage cleanup
  async cleanupStorage(): Promise<void> {
    console.log('Starting storage cleanup...');

    // Cleanup old/unused media first
    await this.cleanupMedia();
    
    // Cleanup old content based on access patterns
    await this.cleanupContent();
    
    // Cleanup old progress data
    await this.cleanupProgress();

    console.log('Storage cleanup completed');
  }

  private async cleanupMedia(): Promise<void> {
    const allMedia = await this.getAll('media');
    
    // Sort by last accessed (oldest first)
    allMedia.sort((a, b) => a.lastAccessed - b.lastAccessed);
    
    const mediaSize = await this.getStoreSize('media');
    const targetSize = this.MAX_MEDIA_SIZE * 0.8; // Clean to 80% of max
    
    let currentSize = mediaSize;
    let itemsToDelete = 0;
    
    for (const media of allMedia) {
      if (currentSize <= targetSize) break;
      currentSize -= media.size;
      itemsToDelete++;
    }
    
    if (itemsToDelete > 0) {
      const toDelete = allMedia.slice(0, itemsToDelete);
      await Promise.all(toDelete.map(media => this.delete('media', media.id)));
      console.log(`Cleaned up ${itemsToDelete} media items`);
    }
  }

  private async cleanupContent(): Promise<void> {
    const allContent = await this.getAll('curriculum');
    
    // Keep high priority and recently accessed content
    const threshold = Date.now() - (30 * 24 * 60 * 60 * 1000); // 30 days
    
    const toDelete = allContent.filter(content => 
      content.priority <= 3 && 
      content.lastAccessed < threshold
    );
    
    if (toDelete.length > 0) {
      await Promise.all(toDelete.map(content => this.delete('curriculum', content.id)));
      console.log(`Cleaned up ${toDelete.length} content items`);
    }
  }

  private async cleanupProgress(): Promise<void> {
    const allProgress = await this.getAll('progress');
    
    // Keep only synced progress and recent unsynced progress
    const threshold = Date.now() - (7 * 24 * 60 * 60 * 1000); // 7 days
    
    const toDelete = allProgress.filter(progress => 
      progress.synced && progress.lastModified < threshold
    );
    
    if (toDelete.length > 0) {
      await Promise.all(toDelete.map(progress => this.delete('progress', progress.id)));
      console.log(`Cleaned up ${toDelete.length} progress items`);
    }
  }

  // Generic CRUD operations
  async get<T extends StoreName>(storeName: T, key: string): Promise<DBSchema[T]['value'] | undefined> {
    await this.init();
    
    return new Promise((resolve, reject) => {
      if (!this.db) return reject(new Error('Database not initialized'));

      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(key);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async put<T extends StoreName>(storeName: T, value: DBSchema[T]['value']): Promise<void> {
    await this.init();
    
    return new Promise((resolve, reject) => {
      if (!this.db) return reject(new Error('Database not initialized'));

      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(value);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async delete<T extends StoreName>(storeName: T, key: string): Promise<void> {
    await this.init();
    
    return new Promise((resolve, reject) => {
      if (!this.db) return reject(new Error('Database not initialized'));

      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getAll<T extends StoreName>(storeName: T): Promise<DBSchema[T]['value'][]> {
    await this.init();
    
    return new Promise((resolve, reject) => {
      if (!this.db) return reject(new Error('Database not initialized'));

      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async query<T extends StoreName>(
    storeName: T, 
    indexName: string, 
    value: any
  ): Promise<DBSchema[T]['value'][]> {
    await this.init();
    
    return new Promise((resolve, reject) => {
      if (!this.db) return reject(new Error('Database not initialized'));

      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Bulk operations for efficiency
  async bulkPut<T extends StoreName>(storeName: T, items: DBSchema[T]['value'][]): Promise<void> {
    await this.init();
    
    return new Promise((resolve, reject) => {
      if (!this.db) return reject(new Error('Database not initialized'));

      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      
      let completed = 0;
      const total = items.length;
      
      if (total === 0) {
        resolve();
        return;
      }

      items.forEach((item) => {
        const request = store.put(item);
        request.onsuccess = () => {
          completed++;
          if (completed === total) {
            resolve();
          }
        };
        request.onerror = () => reject(request.error);
      });
    });
  }

  async clear<T extends StoreName>(storeName: T): Promise<void> {
    await this.init();
    
    return new Promise((resolve, reject) => {
      if (!this.db) return reject(new Error('Database not initialized'));

      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}

// Export singleton instance
export const enhancedDB = new EnhancedIndexedDB();
export default enhancedDB;