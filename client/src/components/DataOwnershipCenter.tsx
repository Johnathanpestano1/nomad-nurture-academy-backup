import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import {
  Shield,
  Download,
  Trash2,
  Database,
  FileText,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock,
  Globe,
  User,
  Heart
} from 'lucide-react';

interface DataCategory {
  id: string;
  name: string;
  description: string;
  dataSize: string;
  recordCount: number;
  lastUpdated: Date;
  retentionPeriod: string;
  canExport: boolean;
  canDelete: boolean;
  includes: string[];
}

interface PrivacySetting {
  id: string;
  category: string;
  name: string;
  description: string;
  enabled: boolean;
  required: boolean;
  dataTypes: string[];
}

interface DataRequest {
  id: string;
  type: 'export' | 'delete' | 'audit';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  requestedAt: Date;
  completedAt?: Date;
  categories: string[];
  format?: 'json' | 'csv' | 'pdf';
  progress?: number;
  downloadUrl?: string;
  expiresAt?: Date;
}

export function DataOwnershipCenter() {
  const [dataCategories, setDataCategories] = useState<DataCategory[]>([]);
  const [privacySettings, setPrivacySettings] = useState<PrivacySetting[]>([]);
  const [dataRequests, setDataRequests] = useState<DataRequest[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [exportFormat, setExportFormat] = useState<'json' | 'csv' | 'pdf'>('json');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    loadDataOverview();
    loadPrivacySettings();
    loadDataRequests();
  }, []);

  const loadDataOverview = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockCategories: DataCategory[] = [
        {
          id: 'learning_progress',
          name: 'Learning Progress',
          description: 'Activity completions, scores, time spent, skill developments',
          dataSize: '2.3 MB',
          recordCount: 1247,
          lastUpdated: new Date(Date.now() - 2 * 60 * 60 * 1000),
          retentionPeriod: 'Until child turns 18 or account deletion',
          canExport: true,
          canDelete: true,
          includes: ['Activity results', 'Skill assessments', 'Time tracking', 'Progress milestones']
        },
        {
          id: 'learning_content',
          name: 'Learning Content',
          description: 'Cached curriculum, activities, assessments, and media files',
          dataSize: '847 MB',
          recordCount: 3421,
          lastUpdated: new Date(Date.now() - 30 * 60 * 1000),
          retentionPeriod: '90 days after last access',
          canExport: true,
          canDelete: true,
          includes: ['Curriculum modules', 'Activity files', 'Assessment questions', 'Media assets']
        },
        {
          id: 'ai_interactions',
          name: 'AI Conversations',
          description: 'Chat logs, voice interactions, and AI-powered learning sessions',
          dataSize: '5.7 MB',
          recordCount: 892,
          lastUpdated: new Date(Date.now() - 4 * 60 * 60 * 1000),
          retentionPeriod: '2 years or until account deletion',
          canExport: true,
          canDelete: true,
          includes: ['Chat messages', 'Voice transcripts', 'AI responses', 'Learning insights']
        },
        {
          id: 'family_profiles',
          name: 'Family Profiles',
          description: 'Parent and child account information, preferences, settings',
          dataSize: '156 KB',
          recordCount: 4,
          lastUpdated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          retentionPeriod: 'Until account deletion',
          canExport: true,
          canDelete: false, // Cannot delete while account is active
          includes: ['Profile information', 'Learning preferences', 'Parental controls', 'Account settings']
        },
        {
          id: 'offline_data',
          name: 'Offline Cache',
          description: 'Locally stored data for offline learning capability',
          dataSize: '1.2 GB',
          recordCount: 8934,
          lastUpdated: new Date(Date.now() - 15 * 60 * 1000),
          retentionPeriod: 'Managed automatically based on storage limits',
          canExport: false,
          canDelete: true,
          includes: ['Cached lessons', 'Offline media', 'Sync queue', 'Local progress']
        },
        {
          id: 'usage_analytics',
          name: 'Usage Analytics',
          description: 'Anonymized usage patterns, performance metrics, feature usage',
          dataSize: '890 KB',
          recordCount: 15678,
          lastUpdated: new Date(Date.now() - 1 * 60 * 60 * 1000),
          retentionPeriod: '2 years for product improvement',
          canExport: true,
          canDelete: true,
          includes: ['Feature usage', 'Performance metrics', 'Error logs', 'Engagement patterns']
        }
      ];

      setDataCategories(mockCategories);
    } catch (error) {
      console.error('Failed to load data overview:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPrivacySettings = async () => {
    try {
      const mockSettings: PrivacySetting[] = [
        {
          id: 'collect_learning_data',
          category: 'Learning Data',
          name: 'Collect Learning Progress',
          description: 'Track learning activities, scores, and skill development for personalized education',
          enabled: true,
          required: true,
          dataTypes: ['Activity results', 'Skill assessments', 'Time tracking']
        },
        {
          id: 'ai_interactions',
          category: 'AI Features',
          name: 'AI Chat and Voice Interactions',
          description: 'Enable AI-powered learning conversations and voice interactions',
          enabled: true,
          required: false,
          dataTypes: ['Chat logs', 'Voice recordings', 'AI responses']
        },
        {
          id: 'usage_analytics',
          category: 'Analytics',
          name: 'Anonymous Usage Analytics',
          description: 'Help improve the platform by sharing anonymized usage patterns',
          enabled: false,
          required: false,
          dataTypes: ['Feature usage', 'Performance data', 'Error reports']
        },
        {
          id: 'location_learning',
          category: 'Location',
          name: 'Location-Based Learning',
          description: 'Use location data to provide culturally relevant content and local activities',
          enabled: true,
          required: false,
          dataTypes: ['Current location', 'Travel history', 'Regional preferences']
        },
        {
          id: 'parent_notifications',
          category: 'Communications',
          name: 'Learning Notifications',
          description: 'Send notifications about learning breakthroughs and important milestones',
          enabled: true,
          required: false,
          dataTypes: ['Email address', 'Notification preferences', 'Contact history']
        },
        {
          id: 'third_party_sharing',
          category: 'Data Sharing',
          name: 'Educational Partner Sharing',
          description: 'Share anonymized learning outcomes with educational research partners',
          enabled: false,
          required: false,
          dataTypes: ['Learning outcomes', 'Engagement metrics', 'Demographic data']
        }
      ];

      setPrivacySettings(mockSettings);
    } catch (error) {
      console.error('Failed to load privacy settings:', error);
    }
  };

  const loadDataRequests = async () => {
    try {
      const mockRequests: DataRequest[] = [
        {
          id: 'req_001',
          type: 'export',
          status: 'completed',
          requestedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000),
          categories: ['learning_progress', 'ai_interactions'],
          format: 'json',
          downloadUrl: '/downloads/family-data-export.json',
          expiresAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)
        },
        {
          id: 'req_002',
          type: 'export',
          status: 'processing',
          requestedAt: new Date(Date.now() - 30 * 60 * 1000),
          categories: ['learning_content', 'usage_analytics'],
          format: 'pdf',
          progress: 65
        }
      ];

      setDataRequests(mockRequests);
    } catch (error) {
      console.error('Failed to load data requests:', error);
    }
  };

  const handleExportData = async () => {
    if (selectedCategories.length === 0) return;

    const request: DataRequest = {
      id: `req_${Date.now()}`,
      type: 'export',
      status: 'processing',
      requestedAt: new Date(),
      categories: selectedCategories,
      format: exportFormat,
      progress: 0
    };

    setDataRequests(prev => [request, ...prev]);
    setSelectedCategories([]);

    // Simulate processing
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 500));
      setDataRequests(prev => 
        prev.map(req => 
          req.id === request.id 
            ? { ...req, progress: i }
            : req
        )
      );
    }

    // Complete the request
    setDataRequests(prev => 
      prev.map(req => 
        req.id === request.id 
          ? { 
              ...req, 
              status: 'completed',
              completedAt: new Date(),
              downloadUrl: `/downloads/export-${request.id}.${exportFormat}`,
              expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            }
          : req
      )
    );
  };

  const handleDeleteData = async (categoryIds: string[]) => {
    if (deleteConfirmation !== 'DELETE') return;

    const request: DataRequest = {
      id: `req_${Date.now()}`,
      type: 'delete',
      status: 'processing',
      requestedAt: new Date(),
      categories: categoryIds,
      progress: 0
    };

    setDataRequests(prev => [request, ...prev]);
    setShowDeleteDialog(false);
    setDeleteConfirmation('');

    // Simulate processing
    for (let i = 0; i <= 100; i += 20) {
      await new Promise(resolve => setTimeout(resolve, 800));
      setDataRequests(prev => 
        prev.map(req => 
          req.id === request.id 
            ? { ...req, progress: i }
            : req
        )
      );
    }

    // Complete the request
    setDataRequests(prev => 
      prev.map(req => 
        req.id === request.id 
          ? { 
              ...req, 
              status: 'completed',
              completedAt: new Date()
            }
          : req
      )
    );

    // Update data categories to reflect deletion
    setDataCategories(prev => 
      prev.map(category => 
        categoryIds.includes(category.id)
          ? { ...category, recordCount: 0, dataSize: '0 KB', lastUpdated: new Date() }
          : category
      )
    );
  };

  const updatePrivacySetting = (settingId: string, enabled: boolean) => {
    setPrivacySettings(prev => 
      prev.map(setting => 
        setting.id === settingId 
          ? { ...setting, enabled }
          : setting
      )
    );
  };

  const formatFileSize = (sizeStr: string) => {
    return sizeStr;
  };

  const formatTimeAgo = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return 'Just now';
  };

  const totalDataSize = dataCategories.reduce((total, category) => {
    const size = parseFloat(category.dataSize.replace(/[^\d.]/g, ''));
    const unit = category.dataSize.match(/[A-Z]+/)?.[0];
    const multiplier = unit === 'GB' ? 1024 : unit === 'MB' ? 1 : 0.001;
    return total + (size * multiplier);
  }, 0);

  return (
    <div className="space-y-6" data-testid="data-ownership-center">
      {/* Header Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            Data Ownership Center
            <Badge variant="outline" className="ml-auto">
              {totalDataSize.toFixed(1)} MB Total
            </Badge>
          </CardTitle>
          <p className="text-sm text-gray-600">
            Complete control over your family's educational data. Export, delete, or manage privacy settings.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {dataCategories.length}
              </div>
              <div className="text-xs text-gray-600">Data Categories</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {dataCategories.reduce((sum, cat) => sum + cat.recordCount, 0).toLocaleString()}
              </div>
              <div className="text-xs text-gray-600">Total Records</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {privacySettings.filter(s => s.enabled).length}
              </div>
              <div className="text-xs text-gray-600">Active Settings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {dataRequests.filter(r => r.status === 'processing').length}
              </div>
              <div className="text-xs text-gray-600">Active Requests</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Data Overview</TabsTrigger>
          <TabsTrigger value="export">Export Data</TabsTrigger>
          <TabsTrigger value="privacy">Privacy Settings</TabsTrigger>
          <TabsTrigger value="requests">Requests</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        {/* Data Overview */}
        <TabsContent value="overview" className="space-y-4">
          <div className="space-y-4">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="pt-4">
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              dataCategories.map(category => (
                <Card key={category.id} data-testid={`data-category-${category.id}`}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{category.name}</h4>
                          <Badge variant="outline" className="text-xs">
                            {formatFileSize(category.dataSize)}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {category.recordCount.toLocaleString()} records
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-2">{category.description}</p>
                        
                        <div className="text-xs text-gray-500 space-y-1">
                          <div>Last updated: {formatTimeAgo(category.lastUpdated)}</div>
                          <div>Retention: {category.retentionPeriod}</div>
                          <div>Includes: {category.includes.join(', ')}</div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 ml-4">
                        {category.canExport && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setSelectedCategories([category.id]);
                              // Auto-trigger export for single category
                            }}
                            data-testid={`button-export-${category.id}`}
                          >
                            <Download className="w-3 h-3" />
                          </Button>
                        )}
                        {category.canDelete && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setSelectedCategories([category.id]);
                              setShowDeleteDialog(true);
                            }}
                            data-testid={`button-delete-${category.id}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Export Data */}
        <TabsContent value="export" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Export Your Data</CardTitle>
              <p className="text-sm text-gray-600">
                Select categories and format to export your family's educational data.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Category Selection */}
              <div className="space-y-3">
                <Label>Select Data Categories</Label>
                <div className="space-y-2">
                  {dataCategories.filter(cat => cat.canExport).map(category => (
                    <div key={category.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`export-${category.id}`}
                        checked={selectedCategories.includes(category.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCategories([...selectedCategories, category.id]);
                          } else {
                            setSelectedCategories(selectedCategories.filter(id => id !== category.id));
                          }
                        }}
                        data-testid={`checkbox-export-${category.id}`}
                      />
                      <Label htmlFor={`export-${category.id}`} className="text-sm">
                        {category.name} ({category.dataSize})
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Format Selection */}
              <div className="space-y-2">
                <Label>Export Format</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(['json', 'csv', 'pdf'] as const).map(format => (
                    <Button
                      key={format}
                      variant={exportFormat === format ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setExportFormat(format)}
                      data-testid={`button-format-${format}`}
                    >
                      <FileText className="w-3 h-3 mr-1" />
                      {format.toUpperCase()}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Export Button */}
              <Button 
                onClick={handleExportData}
                disabled={selectedCategories.length === 0}
                className="w-full"
                data-testid="button-start-export"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Selected Data
              </Button>

              {/* Info */}
              <Alert>
                <Database className="h-4 w-4" />
                <AlertTitle>Export Information</AlertTitle>
                <AlertDescription>
                  Exports are processed securely and available for 7 days. Large exports may take several minutes to complete.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy Settings */}
        <TabsContent value="privacy" className="space-y-4">
          <div className="space-y-4">
            {privacySettings.map(setting => (
              <Card key={setting.id} data-testid={`privacy-setting-${setting.id}`}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm">{setting.name}</h4>
                        <Badge variant="outline" className="text-xs">
                          {setting.category}
                        </Badge>
                        {setting.required && (
                          <Badge variant="secondary" className="text-xs">
                            Required
                          </Badge>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">{setting.description}</p>
                      
                      <div className="text-xs text-gray-500">
                        Data types: {setting.dataTypes.join(', ')}
                      </div>
                    </div>
                    
                    <Switch
                      checked={setting.enabled}
                      onCheckedChange={(checked) => updatePrivacySetting(setting.id, checked)}
                      disabled={setting.required}
                      data-testid={`switch-privacy-${setting.id}`}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Data Requests */}
        <TabsContent value="requests" className="space-y-4">
          <div className="space-y-3">
            {dataRequests.map(request => (
              <Card key={request.id} data-testid={`data-request-${request.id}`}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-sm capitalize">
                          {request.type} Request
                        </h4>
                        <Badge 
                          variant={
                            request.status === 'completed' ? 'default' :
                            request.status === 'processing' ? 'secondary' :
                            request.status === 'failed' ? 'destructive' : 'outline'
                          }
                          className="text-xs"
                        >
                          {request.status}
                        </Badge>
                        {request.format && (
                          <Badge variant="outline" className="text-xs">
                            {request.format.toUpperCase()}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="text-sm text-gray-600 mb-2">
                        Categories: {request.categories.join(', ')}
                      </div>
                      
                      <div className="text-xs text-gray-500">
                        Requested: {formatTimeAgo(request.requestedAt)}
                        {request.completedAt && (
                          <span> • Completed: {formatTimeAgo(request.completedAt)}</span>
                        )}
                      </div>
                      
                      {request.status === 'processing' && request.progress !== undefined && (
                        <div className="mt-2">
                          <Progress value={request.progress} className="h-2" />
                          <div className="text-xs text-gray-500 mt-1">{request.progress}% complete</div>
                        </div>
                      )}
                    </div>
                    
                    {request.status === 'completed' && request.downloadUrl && (
                      <Button variant="outline" size="sm">
                        <Download className="w-3 h-3 mr-1" />
                        Download
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {dataRequests.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No data requests yet</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Compliance */}
        <TabsContent value="compliance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Data Protection Compliance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm">GDPR Compliant</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm">COPPA Compliant</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm">CCPA Compliant</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm">Right to be Forgotten</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Heart className="w-4 h-4" />
                  Your Rights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div>• Right to access your data</div>
                <div>• Right to correct inaccurate data</div>
                <div>• Right to delete your data</div>
                <div>• Right to data portability</div>
                <div>• Right to restrict processing</div>
                <div>• Right to object to processing</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="text-red-600">Confirm Data Deletion</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Warning: This action cannot be undone</AlertTitle>
                <AlertDescription>
                  You are about to permanently delete data from the selected categories. This action is irreversible.
                </AlertDescription>
              </Alert>
              
              <div>
                <Label>Type "DELETE" to confirm:</Label>
                <Textarea
                  value={deleteConfirmation}
                  onChange={(e) => setDeleteConfirmation(e.target.value)}
                  placeholder="DELETE"
                  className="mt-1"
                />
              </div>
              
              <div className="flex gap-2">
                <Button 
                  variant="destructive"
                  onClick={() => handleDeleteData(selectedCategories)}
                  disabled={deleteConfirmation !== 'DELETE'}
                  data-testid="button-confirm-delete"
                >
                  Delete Data
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => {
                    setShowDeleteDialog(false);
                    setDeleteConfirmation('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default DataOwnershipCenter;