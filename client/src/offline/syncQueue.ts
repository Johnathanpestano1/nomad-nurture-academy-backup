
interface QueueItem {
  id: string;
  type: 'voice-intent' | 'activity-progress';
  url: string;
  method: string;
  body: any;
  headers: Record<string, string>;
  timestamp: number;
  retryCount: number;
}

class SyncQueue {
  private dbName = 'nomad-nurture-sync';
  private storeName = 'queue';
  private db: IDBDatabase | null = null;

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = () => {
        const db = request.result;
        const store = db.createObjectStore(this.storeName, { keyPath: 'id' });
        store.createIndex('type', 'type', { unique: false });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      };
    });
  }

  async enqueue(item: Omit<QueueItem, 'id' | 'timestamp' | 'retryCount'>): Promise<void> {
    if (!this.db) await this.initialize();
    
    const queueItem: QueueItem = {
      ...item,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      retryCount: 0
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.add(queueItem);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async dequeue(type?: string): Promise<QueueItem[]> {
    if (!this.db) await this.initialize();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      
      let request: IDBRequest;
      if (type) {
        const index = store.index('type');
        request = index.getAll(type);
      } else {
        request = store.getAll();
      }
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async remove(id: string): Promise<void> {
    if (!this.db) await this.initialize();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(id);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async updateRetryCount(id: string): Promise<void> {
    if (!this.db) await this.initialize();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      
      const getRequest = store.get(id);
      getRequest.onsuccess = () => {
        const item = getRequest.result;
        if (item) {
          item.retryCount++;
          const putRequest = store.put(item);
          putRequest.onerror = () => reject(putRequest.error);
          putRequest.onsuccess = () => resolve();
        } else {
          resolve();
        }
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async replay(): Promise<void> {
    const items = await this.dequeue();
    
    for (const item of items) {
      try {
        const response = await fetch(item.url, {
          method: item.method,
          headers: item.headers,
          body: JSON.stringify(item.body)
        });
        
        if (response.ok) {
          await this.remove(item.id);
        } else if (item.retryCount < 3) {
          await this.updateRetryCount(item.id);
        } else {
          // Max retries reached, remove from queue
          await this.remove(item.id);
        }
      } catch (error) {
        console.error('Replay failed for item:', item.id, error);
        if (item.retryCount < 3) {
          await this.updateRetryCount(item.id);
        } else {
          await this.remove(item.id);
        }
      }
    }
  }

  async getQueueSize(): Promise<number> {
    const items = await this.dequeue();
    return items.length;
  }

  async clear(): Promise<void> {
    if (!this.db) await this.initialize();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.clear();
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
}

export const syncQueue = new SyncQueue();

// Helper functions for specific operations
export async function queueVoiceIntent(intent: any): Promise<void> {
  await syncQueue.enqueue({
    type: 'voice-intent',
    url: '/api/voice/intent',
    method: 'POST',
    body: intent,
    headers: { 'Content-Type': 'application/json' }
  });
}

export async function queueActivityProgress(progress: any): Promise<void> {
  await syncQueue.enqueue({
    type: 'activity-progress',
    url: '/api/progress',
    method: 'POST',
    body: progress,
    headers: { 'Content-Type': 'application/json' }
  });
}
