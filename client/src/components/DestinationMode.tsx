import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useOfflineManager } from '@/hooks/useOfflineManager';
import { enhancedDB } from '@/lib/enhanced-indexeddb';
import {
  Globe,
  Download,
  MapPin,
  Calendar,
  Database,
  Wifi,
  WifiOff,
  Check,
  AlertTriangle,
  Plane,
  Mountain,
  Waves
} from 'lucide-react';

interface DestinationConfig {
  location: string;
  country: string;
  duration: number;
  travelDate: string;
  priority: string[];
  includeOfflineActivities: boolean;
  includeCulturalContent: boolean;
  downloadSize: string;
}

export function DestinationMode() {
  const {
    destinationModeActive,
    enableDestinationMode,
    disableDestinationMode,
    offlineStatus
  } = useOfflineManager();

  const [config, setConfig] = useState<DestinationConfig>({
    location: '',
    country: '',
    duration: 30,
    travelDate: '',
    priority: ['Math', 'Reading', 'Science', 'Geography'],
    includeOfflineActivities: true,
    includeCulturalContent: true,
    downloadSize: 'standard'
  });

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [storageInfo, setStorageInfo] = useState<any>(null);
  const [currentDestination, setCurrentDestination] = useState<any>(null);

  useEffect(() => {
    loadStorageInfo();
    loadCurrentDestination();
  }, [destinationModeActive]);

  const loadStorageInfo = async () => {
    try {
      const info = await enhancedDB.getStorageInfo();
      setStorageInfo(info);
    } catch (error) {
      console.warn('Failed to load storage info:', error);
    }
  };

  const loadCurrentDestination = async () => {
    try {
      const destination = await enhancedDB.get('settings', 'current_destination');
      setCurrentDestination(destination?.data);
    } catch (error) {
      console.warn('Failed to load current destination:', error);
    }
  };

  const handleStartDestinationMode = async () => {
    setIsDownloading(true);
    setDownloadProgress(0);

    try {
      // Simulate download progress
      const progressInterval = setInterval(() => {
        setDownloadProgress(prev => {
          if (prev >= 95) {
            clearInterval(progressInterval);
            return 95;
          }
          return prev + Math.random() * 10;
        });
      }, 500);

      // Enable destination mode
      await enableDestinationMode({
        location: config.location,
        country: config.country,
        duration: config.duration,
        priority: config.priority
      });

      // Download content
      await downloadDestinationContent();

      clearInterval(progressInterval);
      setDownloadProgress(100);
      
      setTimeout(() => {
        setIsDownloading(false);
        loadCurrentDestination();
      }, 1000);

    } catch (error) {
      console.error('Failed to start destination mode:', error);
      setIsDownloading(false);
    }
  };

  const downloadDestinationContent = async () => {
    // Simulate downloading different types of content
    const contentTypes = [
      { type: 'Core Curriculum', size: 150 },
      { type: 'Regional Activities', size: 75 },
      { type: 'Cultural Content', size: 50 },
      { type: 'Offline Games', size: 25 },
      { type: 'Assessment Materials', size: 40 }
    ];

    for (const content of contentTypes) {
      // In a real implementation, this would download actual content
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log(`Downloaded ${content.type} (${content.size}MB)`);
    }
  };

  const handleStopDestinationMode = async () => {
    await disableDestinationMode();
    setCurrentDestination(null);
    loadStorageInfo();
  };

  const getEstimatedSize = () => {
    const baseSizes = {
      minimal: { size: 200, description: '200MB - Essential content only' },
      standard: { size: 500, description: '500MB - Recommended for most trips' },
      comprehensive: { size: 1000, description: '1GB - Full curriculum + extras' }
    };
    
    return baseSizes[config.downloadSize as keyof typeof baseSizes] || baseSizes.standard;
  };

  const popularDestinations = [
    { name: 'Thailand', flag: '🇹🇭', icon: <Waves className="w-4 h-4" /> },
    { name: 'Costa Rica', flag: '🇨🇷', icon: <Mountain className="w-4 h-4" /> },
    { name: 'Portugal', flag: '🇵🇹', icon: <Waves className="w-4 h-4" /> },
    { name: 'Bali, Indonesia', flag: '🇮🇩', icon: <Mountain className="w-4 h-4" /> },
    { name: 'Mexico', flag: '🇲🇽', icon: <Mountain className="w-4 h-4" /> },
    { name: 'New Zealand', flag: '🇳🇿', icon: <Mountain className="w-4 h-4" /> }
  ];

  if (destinationModeActive && currentDestination) {
    return (
      <Card data-testid="destination-mode-active">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-600" />
            Destination Mode Active
            <Badge variant="secondary" className="ml-auto">
              <MapPin className="w-3 h-3 mr-1" />
              {currentDestination.location}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Check className="h-4 w-4" />
            <AlertTitle>Ready for Extended Offline Learning</AlertTitle>
            <AlertDescription>
              Your content is downloaded and ready for {currentDestination.duration} days offline in {currentDestination.location}.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Destination</Label>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span>{currentDestination.location}, {currentDestination.country}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Duration</Label>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span>{currentDestination.duration} days</span>
              </div>
            </div>
          </div>

          {storageInfo && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Storage Status</Label>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Used: {Math.round(storageInfo.usedSize / 1024 / 1024)}MB</span>
                  <span>Available: {Math.round(storageInfo.availableSize / 1024 / 1024)}MB</span>
                </div>
                <Progress 
                  value={(storageInfo.usedSize / storageInfo.totalSize) * 100}
                  className="h-2"
                />
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={handleStopDestinationMode}
              data-testid="button-stop-destination-mode"
            >
              <WifiOff className="w-4 h-4 mr-2" />
              Disable Destination Mode
            </Button>
            
            <Button variant="outline" onClick={loadStorageInfo}>
              <Database className="w-4 h-4 mr-2" />
              Refresh Status
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 bg-green-50 rounded-lg">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {storageInfo?.byStore.curriculum || 0}
              </div>
              <div className="text-xs text-green-700">Lessons Cached</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {storageInfo?.byStore.media || 0}
              </div>
              <div className="text-xs text-green-700">Media Files</div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="destination-mode-setup">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plane className="w-5 h-5" />
          Destination Mode
        </CardTitle>
        <p className="text-sm text-gray-600">
          Prepare for extended offline learning by downloading content for your destination
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="setup" className="space-y-4">
          <TabsList>
            <TabsTrigger value="setup">Setup</TabsTrigger>
            <TabsTrigger value="popular">Popular Destinations</TabsTrigger>
            <TabsTrigger value="storage">Storage</TabsTrigger>
          </TabsList>

          <TabsContent value="setup" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location">Destination</Label>
                <Input
                  id="location"
                  placeholder="e.g., Lisbon"
                  value={config.location}
                  onChange={(e) => setConfig({...config, location: e.target.value})}
                  data-testid="input-location"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  placeholder="e.g., Portugal"
                  value={config.country}
                  onChange={(e) => setConfig({...config, country: e.target.value})}
                  data-testid="input-country"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (days)</Label>
                <Input
                  id="duration"
                  type="number"
                  min="1"
                  max="365"
                  value={config.duration}
                  onChange={(e) => setConfig({...config, duration: parseInt(e.target.value)})}
                  data-testid="input-duration"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="travel-date">Travel Date</Label>
                <Input
                  id="travel-date"
                  type="date"
                  value={config.travelDate}
                  onChange={(e) => setConfig({...config, travelDate: e.target.value})}
                  data-testid="input-travel-date"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Download Size</Label>
              <div className="grid grid-cols-3 gap-2">
                {['minimal', 'standard', 'comprehensive'].map((size) => (
                  <Button
                    key={size}
                    variant={config.downloadSize === size ? "default" : "outline"}
                    size="sm"
                    onClick={() => setConfig({...config, downloadSize: size})}
                    data-testid={`button-size-${size}`}
                  >
                    {size.charAt(0).toUpperCase() + size.slice(1)}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-gray-600">
                {getEstimatedSize().description}
              </p>
            </div>

            <div className="space-y-2">
              <Label>Priority Subjects</Label>
              <div className="flex flex-wrap gap-2">
                {['Math', 'Reading', 'Science', 'Geography', 'History', 'Art', 'Music'].map((subject) => (
                  <Button
                    key={subject}
                    variant={config.priority.includes(subject) ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      const newPriority = config.priority.includes(subject)
                        ? config.priority.filter(s => s !== subject)
                        : [...config.priority, subject];
                      setConfig({...config, priority: newPriority});
                    }}
                    data-testid={`button-subject-${subject.toLowerCase()}`}
                  >
                    {subject}
                  </Button>
                ))}
              </div>
            </div>

            {isDownloading ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Download className="w-4 h-4 animate-pulse" />
                  <span className="text-sm font-medium">
                    Downloading content for {config.location}...
                  </span>
                </div>
                <Progress value={downloadProgress} className="h-2" />
                <p className="text-xs text-gray-600">
                  {downloadProgress < 100 
                    ? `${Math.round(downloadProgress)}% complete`
                    : 'Finalizing download...'
                  }
                </p>
              </div>
            ) : (
              <Button 
                onClick={handleStartDestinationMode}
                disabled={!config.location || !config.country}
                className="w-full"
                data-testid="button-start-destination-mode"
              >
                <Download className="w-4 h-4 mr-2" />
                Start Destination Mode
              </Button>
            )}
          </TabsContent>

          <TabsContent value="popular" className="space-y-4">
            <div className="space-y-2">
              <Label>Popular Nomad Destinations</Label>
              <p className="text-sm text-gray-600">
                Quick setup for common destinations with pre-configured content
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              {popularDestinations.map((dest) => (
                <Button
                  key={dest.name}
                  variant="outline"
                  className="justify-start h-auto p-3"
                  onClick={() => {
                    const [location, country] = dest.name.includes(',') 
                      ? dest.name.split(', ')
                      : [dest.name, dest.name];
                    setConfig({
                      ...config,
                      location: location,
                      country: country
                    });
                  }}
                  data-testid={`button-destination-${dest.name.replace(' ', '-').toLowerCase()}`}
                >
                  <div className="flex items-center gap-2">
                    {dest.icon}
                    <div className="text-left">
                      <div className="font-medium text-sm">{dest.name}</div>
                      <div className="text-xs text-gray-500">{dest.flag}</div>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="storage" className="space-y-4">
            {storageInfo ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Storage Overview</Label>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Used: {Math.round(storageInfo.usedSize / 1024 / 1024)}MB</span>
                      <span>Available: {Math.round(storageInfo.availableSize / 1024 / 1024)}MB</span>
                    </div>
                    <Progress 
                      value={(storageInfo.usedSize / storageInfo.totalSize) * 100}
                      className="h-2"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Storage by Type</Label>
                  <div className="space-y-2">
                    {Object.entries(storageInfo.byStore).map(([store, size]) => (
                      <div key={store} className="flex justify-between text-sm">
                        <span className="capitalize">{store.replace('_', ' ')}</span>
                        <span>{Math.round((size as number) / 1024 / 1024)}MB</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Alert>
                  <Database className="h-4 w-4" />
                  <AlertTitle>Storage Recommendations</AlertTitle>
                  <AlertDescription>
                    For 30+ day trips, we recommend keeping at least 500MB available.
                    Destination Mode will automatically manage storage during your trip.
                  </AlertDescription>
                </Alert>
              </div>
            ) : (
              <div className="text-center py-4">
                <Button onClick={loadStorageInfo} variant="outline">
                  <Database className="w-4 h-4 mr-2" />
                  Load Storage Info
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

export default DestinationMode;