// Comprehensive Sync Manager for Offline Data Preservation and Recovery
// Handles intelligent syncing, conflict resolution, and data integrity

interface SyncItem {
  id: string;
  type: string;
  action: 'create' | 'update' | 'delete';
  data: any;
  childId?: string;
  priority: number; // 1-10, higher = more important
  timestamp: number;
  attempts: number;
  maxAttempts: number;
  lastAttempt?: number;
  error?: string;
  localVersion?: number;
  serverVersion?: number;
  conflictResolution?: 'local' | 'server' | 'merge';
}

interface SyncConflict {
  itemId: string;
  localData: any;
  serverData: any;
  conflictType: 'data' | 'version' | 'deleted';
  suggestedResolution: 'local' | 'server' | 'merge';
}

interface SyncProgress {
  total: number;
  completed: number;
  failed: number;
  currentItem?: string;
  phase: 'preparing' | 'syncing' | 'resolving_conflicts' | 'completed' | 'failed';
}

class SyncManager {
  private isOnline: boolean = navigator.onLine;
  private syncInProgress: boolean = false;
  private syncQueue: SyncItem[] = [];
  private conflictQueue: SyncConflict[] = [];
  private progressCallbacks: ((progress: SyncProgress) => void)[] = [];
  private db: any = null; // Will be set to enhancedDB

  constructor() {
    this.setupEventListeners();
  }

  setDatabase(db: any) {
    this.db = db;
  }

  private setupEventListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.startAutoSync();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });

    // Periodic sync when online
    setInterval(() => {
      if (this.isOnline && !this.syncInProgress) {
        this.startAutoSync();
      }
    }, 30000); // Every 30 seconds
  }

  // Queue Management
  async queueItem(item: Omit<SyncItem, 'id' | 'timestamp' | 'attempts' | 'maxAttempts'>): Promise<string> {
    const syncItem: SyncItem = {
      ...item,
      id: `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      attempts: 0,
      maxAttempts: this.getMaxAttempts(item.type),
    };

    // Add to IndexedDB
    if (this.db) {
      await this.db.put('offline_queue', syncItem);
    }

    // Add to memory queue
    this.syncQueue.push(syncItem);
    this.sortQueueByPriority();

    // Trigger sync if online
    if (this.isOnline && !this.syncInProgress) {
      setTimeout(() => this.startAutoSync(), 1000);
    }

    return syncItem.id;
  }

  async queueLearningProgress(data: {
    childId: string;
    activityId: string;
    progress: any;
    score?: number;
    completedAt?: number;
    timeSpent: number;
  }): Promise<string> {
    return this.queueItem({
      type: 'learning_progress',
      action: 'create',
      data,
      childId: data.childId,
      priority: 9, // High priority for learning progress
    });
  }

  async queueAssessmentResult(data: {
    childId: string;
    assessmentId: string;
    answers: any[];
    score: number;
    completedAt: number;
    timeSpent: number;
  }): Promise<string> {
    return this.queueItem({
      type: 'assessment_result',
      action: 'create',
      data,
      childId: data.childId,
      priority: 10, // Highest priority for assessments
    });
  }

  async queueAIInteraction(data: {
    childId: string;
    conversationId: string;
    message: string;
    response: string;
    timestamp: number;
  }): Promise<string> {
    return this.queueItem({
      type: 'ai_interaction',
      action: 'create',
      data,
      childId: data.childId,
      priority: 6, // Medium priority for AI interactions
    });
  }

  async queueScreenTimeSession(data: {
    childId: string;
    sessionId: string;
    startTime: number;
    endTime?: number;
    activities: string[];
    breaks: number;
  }): Promise<string> {
    return this.queueItem({
      type: 'screen_time_session',
      action: data.endTime ? 'update' : 'create',
      data,
      childId: data.childId,
      priority: 7, // Medium-high priority for screen time tracking
    });
  }

  // Sync Operations
  async startManualSync(): Promise<void> {
    if (!this.isOnline) {
      throw new Error('Cannot sync while offline');
    }

    if (this.syncInProgress) {
      throw new Error('Sync already in progress');
    }

    await this.performSync(true);
  }

  private async startAutoSync(): Promise<void> {
    if (!this.isOnline || this.syncInProgress) {
      return;
    }

    await this.performSync(false);
  }

  private async performSync(isManual: boolean): Promise<void> {
    this.syncInProgress = true;
    
    try {
      // Load queue from IndexedDB
      await this.loadSyncQueue();

      if (this.syncQueue.length === 0) {
        this.syncInProgress = false;
        return;
      }

      const progress: SyncProgress = {
        total: this.syncQueue.length,
        completed: 0,
        failed: 0,
        phase: 'preparing'
      };

      this.notifyProgress(progress);

      // Sort by priority and timestamp
      this.sortQueueByPriority();

      // Sync items in batches
      const batchSize = isManual ? 10 : 5;
      
      for (let i = 0; i < this.syncQueue.length; i += batchSize) {
        const batch = this.syncQueue.slice(i, i + batchSize);
        
        progress.phase = 'syncing';
        this.notifyProgress(progress);

        await this.syncBatch(batch, progress);
      }

      // Handle conflicts if any
      if (this.conflictQueue.length > 0) {
        progress.phase = 'resolving_conflicts';
        this.notifyProgress(progress);
        
        if (isManual) {
          // For manual syncs, auto-resolve conflicts
          await this.autoResolveConflicts();
        }
      }

      // Clean up completed items
      await this.cleanupCompletedItems();

      progress.phase = 'completed';
      this.notifyProgress(progress);

    } catch (error) {
      console.error('Sync failed:', error);
      this.notifyProgress({
        total: this.syncQueue.length,
        completed: 0,
        failed: this.syncQueue.length,
        phase: 'failed'
      });
    } finally {
      this.syncInProgress = false;
    }
  }

  private async syncBatch(batch: SyncItem[], progress: SyncProgress): Promise<void> {
    const promises = batch.map(item => this.syncSingleItem(item, progress));
    await Promise.allSettled(promises);
  }

  private async syncSingleItem(item: SyncItem, progress: SyncProgress): Promise<void> {
    try {
      progress.currentItem = `${item.type} - ${item.action}`;
      this.notifyProgress(progress);

      const result = await this.performItemSync(item);
      
      if (result.success) {
        // Remove from queue
        await this.removeFromQueue(item.id);
        progress.completed++;
      } else if (result.conflict) {
        // Add to conflict queue
        this.conflictQueue.push(result.conflict);
      } else {
        // Update retry count
        await this.updateItemRetry(item, result.error);
        progress.failed++;
      }

      this.notifyProgress(progress);

    } catch (error) {
      await this.updateItemRetry(item, error instanceof Error ? error.message : 'Unknown error');
      progress.failed++;
      this.notifyProgress(progress);
    }
  }

  private async performItemSync(item: SyncItem): Promise<{
    success: boolean;
    conflict?: SyncConflict;
    error?: string;
  }> {
    const endpoint = this.getEndpoint(item.type);
    const method = this.getHttpMethod(item.action);

    try {
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.data)
      });

      if (response.ok) {
        const serverData = await response.json();
        
        // Check for version conflicts
        if (this.hasVersionConflict(item, serverData)) {
          return {
            success: false,
            conflict: this.createConflict(item, serverData)
          };
        }

        return { success: true };
      } else if (response.status === 409) {
        // Conflict detected
        const serverData = await response.json();
        return {
          success: false,
          conflict: this.createConflict(item, serverData)
        };
      } else {
        return {
          success: false,
          error: `HTTP ${response.status}: ${response.statusText}`
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error'
      };
    }
  }

  // Conflict Resolution
  private hasVersionConflict(item: SyncItem, serverData: any): boolean {
    return (
      item.localVersion && 
      serverData.version && 
      item.localVersion !== serverData.version
    );
  }

  private createConflict(item: SyncItem, serverData: any): SyncConflict {
    return {
      itemId: item.id,
      localData: item.data,
      serverData,
      conflictType: this.determineConflictType(item, serverData),
      suggestedResolution: this.suggestResolution(item, serverData)
    };
  }

  private determineConflictType(item: SyncItem, serverData: any): 'data' | 'version' | 'deleted' {
    if (serverData.deleted) return 'deleted';
    if (item.localVersion !== serverData.version) return 'version';
    return 'data';
  }

  private suggestResolution(item: SyncItem, serverData: any): 'local' | 'server' | 'merge' {
    // For learning progress, prefer newer data
    if (item.type === 'learning_progress') {
      const localTime = item.data.timestamp || item.timestamp;
      const serverTime = serverData.timestamp || 0;
      return localTime > serverTime ? 'local' : 'server';
    }

    // For assessments, prefer local (student's work)
    if (item.type === 'assessment_result') {
      return 'local';
    }

    // For screen time, merge if possible
    if (item.type === 'screen_time_session') {
      return 'merge';
    }

    // Default to server for other types
    return 'server';
  }

  private async autoResolveConflicts(): Promise<void> {
    for (const conflict of this.conflictQueue) {
      await this.resolveConflict(conflict.itemId, conflict.suggestedResolution);
    }
    this.conflictQueue = [];
  }

  async resolveConflict(conflictId: string, resolution: 'local' | 'server' | 'merge'): Promise<void> {
    const conflict = this.conflictQueue.find(c => c.itemId === conflictId);
    if (!conflict) return;

    const item = this.syncQueue.find(i => i.id === conflict.itemId);
    if (!item) return;

    try {
      let resolvedData: any;

      switch (resolution) {
        case 'local':
          resolvedData = conflict.localData;
          break;
        case 'server':
          resolvedData = conflict.serverData;
          break;
        case 'merge':
          resolvedData = this.mergeData(conflict.localData, conflict.serverData, item.type);
          break;
      }

      // Update item with resolved data
      item.data = resolvedData;
      item.conflictResolution = resolution;

      // Retry sync with resolved data
      await this.performItemSync(item);

      // Remove from conflict queue
      this.conflictQueue = this.conflictQueue.filter(c => c.itemId !== conflictId);

    } catch (error) {
      console.error('Failed to resolve conflict:', error);
    }
  }

  private mergeData(localData: any, serverData: any, type: string): any {
    switch (type) {
      case 'screen_time_session':
        return {
          ...serverData,
          activities: [...new Set([...(localData.activities || []), ...(serverData.activities || [])])],
          totalTime: Math.max(localData.totalTime || 0, serverData.totalTime || 0),
          breaks: Math.max(localData.breaks || 0, serverData.breaks || 0)
        };

      case 'learning_progress':
        return {
          ...serverData,
          progress: Math.max(localData.progress || 0, serverData.progress || 0),
          score: Math.max(localData.score || 0, serverData.score || 0),
          timeSpent: (localData.timeSpent || 0) + (serverData.timeSpent || 0)
        };

      default:
        // Default merge strategy: prefer newer data
        const localTime = localData.timestamp || 0;
        const serverTime = serverData.timestamp || 0;
        return localTime > serverTime ? localData : serverData;
    }
  }

  // Utility Methods
  private async loadSyncQueue(): Promise<void> {
    if (!this.db) return;

    try {
      const items = await this.db.getAll('offline_queue');
      this.syncQueue = items.filter((item: SyncItem) => 
        item.attempts < item.maxAttempts
      );
    } catch (error) {
      console.warn('Failed to load sync queue:', error);
    }
  }

  private sortQueueByPriority(): void {
    this.syncQueue.sort((a, b) => {
      // Sort by priority (higher first), then by timestamp (older first)
      if (a.priority !== b.priority) {
        return b.priority - a.priority;
      }
      return a.timestamp - b.timestamp;
    });
  }

  private getMaxAttempts(type: string): number {
    const maxAttempts: Record<string, number> = {
      'learning_progress': 10, // Very important
      'assessment_result': 15, // Critical
      'ai_interaction': 5,     // Medium
      'screen_time_session': 7, // Important
      'user_preference': 3,    // Low
    };
    return maxAttempts[type] || 5;
  }

  private getEndpoint(type: string): string {
    const endpoints: Record<string, string> = {
      'learning_progress': '/api/progress',
      'assessment_result': '/api/assessments',
      'ai_interaction': '/api/ai-interactions',
      'screen_time_session': '/api/screen-time',
      'user_preference': '/api/preferences',
    };
    return endpoints[type] || '/api/sync';
  }

  private getHttpMethod(action: string): string {
    const methods: Record<string, string> = {
      'create': 'POST',
      'update': 'PUT',
      'delete': 'DELETE',
    };
    return methods[action] || 'POST';
  }

  private async removeFromQueue(itemId: string): Promise<void> {
    this.syncQueue = this.syncQueue.filter(item => item.id !== itemId);
    if (this.db) {
      await this.db.delete('offline_queue', itemId);
    }
  }

  private async updateItemRetry(item: SyncItem, error: string): Promise<void> {
    item.attempts++;
    item.lastAttempt = Date.now();
    item.error = error;

    if (this.db) {
      await this.db.put('offline_queue', item);
    }
  }

  private async cleanupCompletedItems(): Promise<void> {
    // Remove items that have exceeded max attempts
    const failedItems = this.syncQueue.filter(item => item.attempts >= item.maxAttempts);
    
    for (const item of failedItems) {
      console.warn('Removing failed sync item:', item.type, item.error);
      await this.removeFromQueue(item.id);
    }
  }

  // Progress Monitoring
  onProgress(callback: (progress: SyncProgress) => void): void {
    this.progressCallbacks.push(callback);
  }

  offProgress(callback: (progress: SyncProgress) => void): void {
    const index = this.progressCallbacks.indexOf(callback);
    if (index > -1) {
      this.progressCallbacks.splice(index, 1);
    }
  }

  private notifyProgress(progress: SyncProgress): void {
    this.progressCallbacks.forEach(callback => callback(progress));
  }

  // Public API
  async getQueueStatus(): Promise<{
    total: number;
    pending: number;
    failed: number;
    conflicts: number;
  }> {
    await this.loadSyncQueue();
    
    return {
      total: this.syncQueue.length,
      pending: this.syncQueue.filter(item => item.attempts < item.maxAttempts && !item.error).length,
      failed: this.syncQueue.filter(item => item.attempts >= item.maxAttempts || item.error).length,
      conflicts: this.conflictQueue.length,
    };
  }

  async clearQueue(): Promise<void> {
    this.syncQueue = [];
    this.conflictQueue = [];
    
    if (this.db) {
      await this.db.clear('offline_queue');
    }
  }

  isCurrentlySyncing(): boolean {
    return this.syncInProgress;
  }

  getConflicts(): SyncConflict[] {
    return [...this.conflictQueue];
  }
}

// Export singleton instance
export const syncManager = new SyncManager();
export default syncManager;