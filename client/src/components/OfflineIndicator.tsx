import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useOfflineManager } from '@/hooks/useOfflineManager';
import {
  Wifi,
  WifiOff,
  Download,
  Upload,
  CheckCircle,
  AlertCircle,
  Globe,
  Database
} from 'lucide-react';

interface OfflineIndicatorProps {
  showDetailed?: boolean;
  className?: string;
}

export function OfflineIndicator({ showDetailed = false, className = '' }: OfflineIndicatorProps) {
  const {
    isOnline,
    isServiceWorkerReady,
    offlineStatus,
    pendingSyncs,
    destinationModeActive,
    refreshOfflineStatus
  } = useOfflineManager();

  if (!showDetailed) {
    // Simple indicator for header/navigation
    return (
      <div className={`flex items-center gap-2 ${className}`} data-testid="offline-indicator">
        <Badge 
          variant={isOnline ? "default" : "secondary"} 
          className="flex items-center gap-1"
        >
          {isOnline ? (
            <Wifi className="w-3 h-3" />
          ) : (
            <WifiOff className="w-3 h-3" />
          )}
          {isOnline ? 'Online' : 'Offline'}
        </Badge>
        
        {pendingSyncs > 0 && (
          <Badge variant="outline" className="flex items-center gap-1">
            <Upload className="w-3 h-3" />
            {pendingSyncs}
          </Badge>
        )}

        {destinationModeActive && (
          <Badge variant="secondary" className="flex items-center gap-1">
            <Globe className="w-3 h-3" />
            Destination Mode
          </Badge>
        )}
      </div>
    );
  }

  // Detailed offline status panel
  return (
    <Card className={className} data-testid="offline-status-panel">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-5 h-5" />
          Offline Status
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={refreshOfflineStatus}
            data-testid="button-refresh-status"
          >
            Refresh
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Connection Status */}
        <div className="flex items-center justify-between">
          <span className="font-medium">Connection</span>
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

        {/* Service Worker Status */}
        <div className="flex items-center justify-between">
          <span className="font-medium">Offline Ready</span>
          <Badge variant={isServiceWorkerReady ? "default" : "secondary"}>
            {isServiceWorkerReady ? (
              <>
                <CheckCircle className="w-3 h-3 mr-1" />
                Ready
              </>
            ) : (
              <>
                <AlertCircle className="w-3 h-3 mr-1" />
                Loading
              </>
            )}
          </Badge>
        </div>

        {/* Sync Queue Status */}
        {pendingSyncs > 0 && (
          <Alert>
            <Upload className="h-4 w-4" />
            <AlertTitle>Pending Syncs</AlertTitle>
            <AlertDescription>
              {pendingSyncs} items waiting to sync when online
            </AlertDescription>
          </Alert>
        )}

        {/* Destination Mode */}
        {destinationModeActive && (
          <Alert>
            <Globe className="h-4 w-4" />
            <AlertTitle>Destination Mode Active</AlertTitle>
            <AlertDescription>
              Extended offline content cached for your destination
            </AlertDescription>
          </Alert>
        )}

        {/* Offline Status Details */}
        {offlineStatus && (
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Cache Size:</span>
              <span>{offlineStatus.totalCacheSize || 0} items</span>
            </div>
            <div className="flex justify-between">
              <span>Offline Data:</span>
              <span>{offlineStatus.offlineDataCount || 0} items</span>
            </div>
            {offlineStatus.lastSync && (
              <div className="flex justify-between">
                <span>Last Sync:</span>
                <span>{new Date(offlineStatus.lastSync).toLocaleTimeString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Cache Version:</span>
              <span>{offlineStatus.cacheVersion || 'Unknown'}</span>
            </div>
          </div>
        )}

        {/* Offline Capabilities Info */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">Offline Capabilities</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>✓ Continue learning activities</li>
            <li>✓ Complete assessments</li>
            <li>✓ Track progress automatically</li>
            <li>✓ Access recently viewed content</li>
            <li>✓ Sync when connection returns</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

export default OfflineIndicator;