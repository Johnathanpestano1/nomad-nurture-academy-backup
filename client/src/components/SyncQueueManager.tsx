import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useOfflineManager } from '@/hooks/useOfflineManager';
import { enhancedDB } from '@/lib/enhanced-indexeddb';
import {
  Upload,
  Download,
  Clock,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Database,
  Wifi,
  WifiOff,
  Trash2,
  Eye,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

interface SyncQueueItem {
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
  size?: number;
}

interface SyncStats {
  totalItems: number;
  pendingItems: number;
  failedItems: number;
  completedToday: number;
  totalDataSize: number;
  lastSyncTime?: number;
}

export function SyncQueueManager() {
  const { isOnline, pendingSyncs } = useOfflineManager();
  const [queueItems, setQueueItems] = useState<SyncQueueItem[]>([]);
  const [syncStats, setSyncStats] = useState<SyncStats>({
    totalItems: 0,
    pendingItems: 0,
    failedItems: 0,
    completedToday: 0,
    totalDataSize: 0
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'all' | 'pending' | 'failed'>('pending');

  useEffect(() => {
    loadSyncQueue();
    loadSyncStats();
  }, []);

  const loadSyncQueue = async () => {
    try {
      const items = await enhancedDB.getAll('offline_queue');
      const sortedItems = items.sort((a, b) => {
        // Sort by priority (higher first), then by creation time (newer first)
        if (a.priority !== b.priority) {
          return b.priority - a.priority;
        }
        return b.createdAt - a.createdAt;
      });
      setQueueItems(sortedItems);
    } catch (error) {
      console.warn('Failed to load sync queue:', error);
    }
  };

  const loadSyncStats = async () => {
    try {
      const items = await enhancedDB.getAll('offline_queue');
      const today = new Date().setHours(0, 0, 0, 0);
      
      const stats: SyncStats = {
        totalItems: items.length,
        pendingItems: items.filter(item => item.attempts < item.maxAttempts && !item.error).length,
        failedItems: items.filter(item => item.attempts >= item.maxAttempts || item.error).length,
        completedToday: items.filter(item => 
          item.lastAttempt && item.lastAttempt >= today && item.attempts < item.maxAttempts
        ).length,
        totalDataSize: items.reduce((sum, item) => sum + (item.size || JSON.stringify(item.data).length), 0),
        lastSyncTime: Math.max(...items.map(item => item.lastAttempt || 0), 0) || undefined
      };
      
      setSyncStats(stats);
    } catch (error) {
      console.warn('Failed to load sync stats:', error);
    }
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      // Simulate sync process
      const itemsToSync = queueItems.filter(item => 
        item.attempts < item.maxAttempts && 
        (selectedItems.length === 0 || selectedItems.includes(item.id))
      );

      for (const item of itemsToSync) {
        await syncItem(item);
        await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
      }

      await loadSyncQueue();
      await loadSyncStats();
      setSelectedItems([]);
    } catch (error) {
      console.error('Manual sync failed:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const syncItem = async (item: SyncQueueItem): Promise<void> => {
    try {
      // Simulate API call
      const response = await fetch(`/api/${item.type}`, {
        method: item.action === 'create' ? 'POST' : 
                item.action === 'update' ? 'PUT' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.data)
      });

      if (response.ok) {
        // Remove successful item from queue
        await enhancedDB.delete('offline_queue', item.id);
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      // Update item with error info
      const updatedItem = {
        ...item,
        attempts: item.attempts + 1,
        lastAttempt: Date.now(),
        error: error instanceof Error ? error.message : 'Unknown error'
      };
      await enhancedDB.put('offline_queue', updatedItem);
    }
  };

  const handleRetryFailed = async () => {
    const failedItems = queueItems.filter(item => 
      item.attempts >= item.maxAttempts || item.error
    );

    for (const item of failedItems) {
      const resetItem = {
        ...item,
        attempts: 0,
        error: undefined,
        lastAttempt: undefined
      };
      await enhancedDB.put('offline_queue', resetItem);
    }

    await loadSyncQueue();
    await loadSyncStats();
  };

  const handleDeleteItems = async (itemIds: string[]) => {
    for (const id of itemIds) {
      await enhancedDB.delete('offline_queue', id);
    }
    await loadSyncQueue();
    await loadSyncStats();
    setSelectedItems([]);
  };

  const handleClearCompleted = async () => {
    const completedItems = queueItems.filter(item => 
      item.attempts < item.maxAttempts && !item.error
    );
    await handleDeleteItems(completedItems.map(item => item.id));
  };

  const getFilteredItems = () => {
    switch (viewMode) {
      case 'pending':
        return queueItems.filter(item => item.attempts < item.maxAttempts && !item.error);
      case 'failed':
        return queueItems.filter(item => item.attempts >= item.maxAttempts || item.error);
      default:
        return queueItems;
    }
  };

  const getItemStatusBadge = (item: SyncQueueItem) => {
    if (item.error || item.attempts >= item.maxAttempts) {
      return <Badge variant="destructive">Failed</Badge>;
    }
    if (item.attempts > 0) {
      return <Badge variant="secondary">Retrying ({item.attempts})</Badge>;
    }
    return <Badge variant="default">Pending</Badge>;
  };

  const getPriorityColor = (priority: number) => {
    if (priority >= 8) return 'text-red-600';
    if (priority >= 5) return 'text-orange-600';
    return 'text-blue-600';
  };

  const formatDataSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`;
    return `${Math.round(bytes / 1024 / 1024)}MB`;
  };

  const formatTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <div className="space-y-4" data-testid="sync-queue-manager">
      {/* Sync Status Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Sync Queue
              <Badge variant={isOnline ? "default" : "secondary"}>
                {isOnline ? (
                  <>
                    <Wifi className="w-3 h-3 mr-1" />
                    Online
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3 h-3 mr-1" />
                    Offline
                  </>
                )}
              </Badge>
            </div>
            
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={loadSyncQueue}
                data-testid="button-refresh-queue"
              >
                <RefreshCw className="w-3 h-3" />
              </Button>
              
              <Button 
                size="sm"
                onClick={handleManualSync}
                disabled={!isOnline || isSyncing || queueItems.length === 0}
                data-testid="button-manual-sync"
              >
                {isSyncing ? (
                  <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                ) : (
                  <Upload className="w-3 h-3 mr-1" />
                )}
                Sync Now
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {syncStats.pendingItems}
              </div>
              <div className="text-xs text-gray-600">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {syncStats.failedItems}
              </div>
              <div className="text-xs text-gray-600">Failed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {syncStats.completedToday}
              </div>
              <div className="text-xs text-gray-600">Synced Today</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {formatDataSize(syncStats.totalDataSize)}
              </div>
              <div className="text-xs text-gray-600">Queue Size</div>
            </div>
          </div>

          {/* Sync Progress */}
          {isSyncing && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4 animate-pulse" />
                <span className="text-sm">Syncing data...</span>
              </div>
              <Progress value={Math.random() * 100} className="h-2" />
            </div>
          )}

          {/* Last Sync Time */}
          {syncStats.lastSyncTime && (
            <div className="mt-3 text-xs text-gray-500">
              Last sync: {formatTimeAgo(syncStats.lastSyncTime)}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Queue Management */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Queue Items</CardTitle>
          <div className="flex gap-2">
            <Tabs value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pending">Pending ({syncStats.pendingItems})</TabsTrigger>
                <TabsTrigger value="failed">Failed ({syncStats.failedItems})</TabsTrigger>
                <TabsTrigger value="all">All ({syncStats.totalItems})</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          {/* Bulk Actions */}
          {queueItems.length > 0 && (
            <div className="flex gap-2 mb-4">
              {syncStats.failedItems > 0 && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleRetryFailed}
                  data-testid="button-retry-failed"
                >
                  <RefreshCw className="w-3 h-3 mr-1" />
                  Retry Failed
                </Button>
              )}
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleClearCompleted}
                data-testid="button-clear-completed"
              >
                <Trash2 className="w-3 h-3 mr-1" />
                Clear Completed
              </Button>

              {selectedItems.length > 0 && (
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={() => handleDeleteItems(selectedItems)}
                  data-testid="button-delete-selected"
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  Delete Selected ({selectedItems.length})
                </Button>
              )}
            </div>
          )}

          {/* Queue Items List */}
          <div className="space-y-2">
            {getFilteredItems().length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Database className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <div className="text-sm">
                  {viewMode === 'pending' && 'No pending items'}
                  {viewMode === 'failed' && 'No failed items'}
                  {viewMode === 'all' && 'Queue is empty'}
                </div>
              </div>
            ) : (
              getFilteredItems().map((item) => (
                <div 
                  key={item.id}
                  className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50"
                  data-testid={`sync-item-${item.id}`}
                >
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedItems([...selectedItems, item.id]);
                      } else {
                        setSelectedItems(selectedItems.filter(id => id !== item.id));
                      }
                    }}
                  />

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">
                        {item.type} - {item.action}
                      </span>
                      {getItemStatusBadge(item)}
                      <div className={`text-xs ${getPriorityColor(item.priority)}`}>
                        Priority {item.priority}
                      </div>
                    </div>
                    
                    <div className="text-xs text-gray-500 space-x-3">
                      <span>Created: {formatTimeAgo(item.createdAt)}</span>
                      {item.lastAttempt && (
                        <span>Last attempt: {formatTimeAgo(item.lastAttempt)}</span>
                      )}
                      <span>Size: {formatDataSize(item.size || JSON.stringify(item.data).length)}</span>
                    </div>

                    {item.error && (
                      <div className="text-xs text-red-600 bg-red-50 p-1 rounded">
                        Error: {item.error}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {item.priority >= 8 && <ArrowUp className="w-3 h-3 text-red-600" />}
                    {item.priority <= 2 && <ArrowDown className="w-3 h-3 text-gray-400" />}
                    
                    <Button variant="ghost" size="sm" data-testid={`button-view-${item.id}`}>
                      <Eye className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Offline Notice */}
      {!isOnline && queueItems.length > 0 && (
        <Alert>
          <WifiOff className="h-4 w-4" />
          <AlertTitle>Offline Mode</AlertTitle>
          <AlertDescription>
            Your data is safely queued and will sync automatically when you're back online.
            {syncStats.pendingItems > 0 && ` ${syncStats.pendingItems} items waiting to sync.`}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

export default SyncQueueManager;