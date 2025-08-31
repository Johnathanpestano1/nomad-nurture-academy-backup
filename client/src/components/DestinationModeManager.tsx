import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useOfflineManager } from '@/hooks/useOfflineManager';
import { enhancedDB } from '@/lib/enhanced-indexeddb';
import {
  Globe,
  MapPin,
  Calendar,
  Download,
  Database,
  WifiOff,
  AlertTriangle,
  CheckCircle,
  Trash2,
  RefreshCw
} from 'lucide-react';

interface DestinationStatus {
  location: string;
  country: string;
  duration: number;
  enabledAt: number;
  contentDownloaded: boolean;
  lastSync?: number;
  daysRemaining: number;
}

export function DestinationModeManager() {
  const { destinationModeActive, disableDestinationMode } = useOfflineManager();
  const [status, setStatus] = useState<DestinationStatus | null>(null);
  const [storageInfo, setStorageInfo] = useState<any>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (destinationModeActive) {
      loadDestinationStatus();
      loadStorageInfo();
    }
  }, [destinationModeActive]);

  const loadDestinationStatus = async () => {
    try {
      const destination = await enhancedDB.get('settings', 'current_destination');
      if (destination?.data) {
        const data = destination.data;
        const enabledAt = data.enabledAt;
        const durationMs = data.duration * 24 * 60 * 60 * 1000;
        const elapsed = Date.now() - enabledAt;
        const daysRemaining = Math.max(0, Math.ceil((durationMs - elapsed) / (24 * 60 * 60 * 1000)));

        setStatus({
          ...data,
          daysRemaining
        });
      }
    } catch (error) {
      console.warn('Failed to load destination status:', error);
    }
  };

  const loadStorageInfo = async () => {
    try {
      const info = await enhancedDB.getStorageInfo();
      setStorageInfo(info);
    } catch (error) {
      console.warn('Failed to load storage info:', error);
    }
  };

  const handleRefreshContent = async () => {
    setIsRefreshing(true);
    try {
      // Simulate refreshing offline content
      await new Promise(resolve => setTimeout(resolve, 2000));
      await loadStorageInfo();
      await loadDestinationStatus();
    } catch (error) {
      console.error('Failed to refresh content:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCleanupStorage = async () => {
    try {
      await enhancedDB.cleanupStorage();
      await loadStorageInfo();
    } catch (error) {
      console.error('Failed to cleanup storage:', error);
    }
  };

  const handleDisableDestinationMode = async () => {
    await disableDestinationMode();
    setStatus(null);
    setStorageInfo(null);
  };

  if (!destinationModeActive || !status) {
    return null;
  }

  const isExpired = status.daysRemaining === 0;
  const isExpiringSoon = status.daysRemaining <= 3 && status.daysRemaining > 0;

  return (
    <div className="space-y-4" data-testid="destination-mode-manager">
      {/* Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-600" />
            Destination Mode: {status.location}
            <Badge 
              variant={isExpired ? "destructive" : (isExpiringSoon ? "secondary" : "default")}
              className="ml-auto"
            >
              {isExpired ? 'Expired' : `${status.daysRemaining} days left`}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Expiration Warning */}
          {isExpired && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Destination Mode Expired</AlertTitle>
              <AlertDescription>
                Your destination mode period has ended. Consider refreshing content or disabling destination mode.
              </AlertDescription>
            </Alert>
          )}

          {isExpiringSoon && (
            <Alert>
              <Calendar className="h-4 w-4" />
              <AlertTitle>Expiring Soon</AlertTitle>
              <AlertDescription>
                Your destination mode will expire in {status.daysRemaining} days. Plan your next steps.
              </AlertDescription>
            </Alert>
          )}

          {/* Content Status */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="text-sm font-medium">Location</div>
              <div className="flex items-center gap-1 text-sm text-gray-600">
                <MapPin className="w-3 h-3" />
                {status.location}, {status.country}
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm font-medium">Content Status</div>
              <div className="flex items-center gap-1 text-sm">
                {status.contentDownloaded ? (
                  <>
                    <CheckCircle className="w-3 h-3 text-green-600" />
                    <span className="text-green-600">Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3 h-3 text-orange-600" />
                    <span className="text-orange-600">Downloading...</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Storage Information */}
          {storageInfo && (
            <div className="space-y-2">
              <div className="text-sm font-medium">Offline Storage</div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Used: {Math.round(storageInfo.usedSize / 1024 / 1024)}MB</span>
                  <span>Available: {Math.round(storageInfo.availableSize / 1024 / 1024)}MB</span>
                </div>
                <Progress 
                  value={(storageInfo.usedSize / storageInfo.totalSize) * 100}
                  className="h-1.5"
                />
              </div>
              
              {/* Detailed breakdown */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="text-center">
                  <div className="font-medium">
                    {Math.round((storageInfo.byStore.curriculum || 0) / 1024 / 1024)}MB
                  </div>
                  <div className="text-gray-500">Curriculum</div>
                </div>
                <div className="text-center">
                  <div className="font-medium">
                    {Math.round((storageInfo.byStore.media || 0) / 1024 / 1024)}MB
                  </div>
                  <div className="text-gray-500">Media</div>
                </div>
                <div className="text-center">
                  <div className="font-medium">
                    {Math.round((storageInfo.byStore.progress || 0) / 1024 / 1024)}MB
                  </div>
                  <div className="text-gray-500">Progress</div>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleRefreshContent}
              disabled={isRefreshing}
              data-testid="button-refresh-content"
            >
              {isRefreshing ? (
                <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
              ) : (
                <RefreshCw className="w-3 h-3 mr-1" />
              )}
              Refresh Content
            </Button>
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleCleanupStorage}
              data-testid="button-cleanup-storage"
            >
              <Trash2 className="w-3 h-3 mr-1" />
              Cleanup Storage
            </Button>
            
            <Button 
              variant="destructive" 
              size="sm"
              onClick={handleDisableDestinationMode}
              data-testid="button-disable-destination-mode"
            >
              <WifiOff className="w-3 h-3 mr-1" />
              Disable
            </Button>
          </div>

          {/* Offline Capabilities Reminder */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <div className="text-sm font-medium text-blue-900 mb-1">
              Available Offline
            </div>
            <div className="text-xs text-blue-800 space-y-1">
              <div>✓ {status.daysRemaining * 2} days of curriculum content</div>
              <div>✓ Interactive activities and assessments</div>
              <div>✓ Progress tracking and sync when online</div>
              <div>✓ Cultural content for {status.country}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-2">
        <Card className="p-3">
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">
              {status.daysRemaining}
            </div>
            <div className="text-xs text-gray-600">Days Left</div>
          </div>
        </Card>
        
        <Card className="p-3">
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">
              {storageInfo ? Math.round(storageInfo.usedSize / 1024 / 1024) : 0}
            </div>
            <div className="text-xs text-gray-600">MB Cached</div>
          </div>
        </Card>
        
        <Card className="p-3">
          <div className="text-center">
            <div className="text-lg font-bold text-purple-600">
              {storageInfo?.byStore ? Object.keys(storageInfo.byStore).length : 0}
            </div>
            <div className="text-xs text-gray-600">Data Types</div>
          </div>
        </Card>
        
        <Card className="p-3">
          <div className="text-center">
            <div className="text-lg font-bold text-orange-600">
              {status.contentDownloaded ? '100' : '50'}
            </div>
            <div className="text-xs text-gray-600">% Ready</div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default DestinationModeManager;