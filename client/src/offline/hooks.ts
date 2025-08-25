
import { useState, useEffect } from 'react';
import { syncQueue } from './syncQueue';

export function useOfflineDownload(activityId: string) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);
  const [downloadError, setDownloadError] = useState<Error | null>(null);

  const downloadActivity = async () => {
    if (isDownloading || isDownloaded) return;
    
    setIsDownloading(true);
    setDownloadError(null);
    
    try {
      // Download activity content
      const response = await fetch(`/api/activities/${activityId}/download`);
      if (!response.ok) throw new Error('Download failed');
      
      const activityData = await response.json();
      
      // Cache in service worker
      if ('serviceWorker' in navigator && 'caches' in window) {
        const cache = await caches.open('activities-cache');
        await cache.put(`/api/activities/${activityId}`, new Response(JSON.stringify(activityData)));
        
        // Download associated assets
        if (activityData.assets) {
          for (const asset of activityData.assets) {
            try {
              await cache.add(asset.url);
            } catch (error) {
              console.warn('Failed to cache asset:', asset.url, error);
            }
          }
        }
      }
      
      setIsDownloaded(true);
    } catch (error) {
      setDownloadError(error as Error);
    } finally {
      setIsDownloading(false);
    }
  };

  const removeDownload = async () => {
    if ('serviceWorker' in navigator && 'caches' in window) {
      const cache = await caches.open('activities-cache');
      await cache.delete(`/api/activities/${activityId}`);
      setIsDownloaded(false);
    }
  };

  // Check if already downloaded
  useEffect(() => {
    const checkDownloaded = async () => {
      if ('serviceWorker' in navigator && 'caches' in window) {
        const cache = await caches.open('activities-cache');
        const response = await cache.match(`/api/activities/${activityId}`);
        setIsDownloaded(!!response);
      }
    };
    
    checkDownloaded();
  }, [activityId]);

  return {
    downloadActivity,
    removeDownload,
    isDownloading,
    isDownloaded,
    downloadError
  };
}

export function useUpdateToast() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((reg) => {
        setRegistration(reg);
        
        // Listen for waiting service worker
        if (reg.waiting) {
          setUpdateAvailable(true);
        }
        
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                setUpdateAvailable(true);
              }
            });
          }
        });
      });
    }
  }, []);

  const applyUpdate = async () => {
    if (registration?.waiting) {
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      window.location.reload();
    }
  };

  const dismissUpdate = () => {
    setUpdateAvailable(false);
  };

  return {
    updateAvailable,
    applyUpdate,
    dismissUpdate
  };
}

export function useOfflineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Trigger sync when coming back online
      syncQueue.replay();
    };
    
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline };
}

export function useSyncQueueStatus() {
  const [queueSize, setQueueSize] = useState(0);

  useEffect(() => {
    const updateQueueSize = async () => {
      const size = await syncQueue.getQueueSize();
      setQueueSize(size);
    };

    updateQueueSize();
    
    // Poll every 30 seconds
    const interval = setInterval(updateQueueSize, 30000);
    
    return () => clearInterval(interval);
  }, []);

  return { queueSize };
}
