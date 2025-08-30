import { useState, useEffect, useCallback } from 'react';
import offlineManager from '@/lib/offline-manager';

interface UseOfflineManagerResult {
  isOnline: boolean;
  isServiceWorkerReady: boolean;
  offlineStatus: any;
  pendingSyncs: number;
  destinationModeActive: boolean;
  queueForSync: (request: any) => Promise<string>;
  saveLearningProgressOffline: (data: any) => Promise<void>;
  getOfflineLearningProgress: (childId: string) => Promise<any[]>;
  enableDestinationMode: (destination: any) => Promise<void>;
  disableDestinationMode: () => Promise<void>;
  cacheDestinationContent: (destination: any) => Promise<void>;
  refreshOfflineStatus: () => Promise<void>;
}

export function useOfflineManager(): UseOfflineManagerResult {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isServiceWorkerReady, setIsServiceWorkerReady] = useState(false);
  const [offlineStatus, setOfflineStatus] = useState<any>(null);
  const [pendingSyncs, setPendingSyncs] = useState(0);
  const [destinationModeActive, setDestinationModeActive] = useState(false);

  // Initialize offline manager and listen for events
  useEffect(() => {
    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    offlineManager.on('online', handleOnline);
    offlineManager.on('offline', handleOffline);

    // Listen for sync events
    const handleItemQueued = () => refreshOfflineStatus();
    const handleItemSynced = () => refreshOfflineStatus();
    const handleSyncComplete = () => refreshOfflineStatus();

    offlineManager.on('item-queued', handleItemQueued);
    offlineManager.on('item-synced', handleItemSynced);
    offlineManager.on('sync-complete', handleSyncComplete);

    // Listen for destination mode events
    const handleDestinationEnabled = () => setDestinationModeActive(true);
    const handleDestinationDisabled = () => setDestinationModeActive(false);

    offlineManager.on('destination-mode-enabled', handleDestinationEnabled);
    offlineManager.on('destination-mode-disabled', handleDestinationDisabled);

    // Check if service worker is ready
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(() => {
        setIsServiceWorkerReady(true);
      });
    }

    // Initial status check
    refreshOfflineStatus();

    // Check destination mode status
    const destinationStatus = offlineManager.getDestinationModeStatus();
    setDestinationModeActive(Boolean(destinationStatus));

    return () => {
      offlineManager.off('online', handleOnline);
      offlineManager.off('offline', handleOffline);
      offlineManager.off('item-queued', handleItemQueued);
      offlineManager.off('item-synced', handleItemSynced);
      offlineManager.off('sync-complete', handleSyncComplete);
      offlineManager.off('destination-mode-enabled', handleDestinationEnabled);
      offlineManager.off('destination-mode-disabled', handleDestinationDisabled);
    };
  }, []);

  const refreshOfflineStatus = useCallback(async () => {
    try {
      const status = await offlineManager.getOfflineStatus();
      setOfflineStatus(status);
      setPendingSyncs(status.pendingSyncs || 0);
    } catch (error) {
      console.warn('Failed to get offline status:', error);
    }
  }, []);

  const queueForSync = useCallback(async (request: any) => {
    return await offlineManager.queueForSync(request);
  }, []);

  const saveLearningProgressOffline = useCallback(async (data: any) => {
    return await offlineManager.saveLearningProgressOffline(data);
  }, []);

  const getOfflineLearningProgress = useCallback(async (childId: string) => {
    return await offlineManager.getOfflineLearningProgress(childId);
  }, []);

  const enableDestinationMode = useCallback(async (destination: any) => {
    return await offlineManager.enableDestinationMode(destination);
  }, []);

  const disableDestinationMode = useCallback(async () => {
    return await offlineManager.disableDestinationMode();
  }, []);

  const cacheDestinationContent = useCallback(async (destination: any) => {
    return await offlineManager.cacheDestinationContent(destination);
  }, []);

  return {
    isOnline,
    isServiceWorkerReady,
    offlineStatus,
    pendingSyncs,
    destinationModeActive,
    queueForSync,
    saveLearningProgressOffline,
    getOfflineLearningProgress,
    enableDestinationMode,
    disableDestinationMode,
    cacheDestinationContent,
    refreshOfflineStatus,
  };
}