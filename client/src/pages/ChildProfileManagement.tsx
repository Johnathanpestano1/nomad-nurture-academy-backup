import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'wouter';
import { 
  Users, 
  Plus, 
  Settings, 
  Shield, 
  Brain, 
  BarChart3,
  AlertCircle,
  Edit,
  Archive,
  ArchiveRestore,
  Trash2,
  LogIn,
  ArrowLeft
} from 'lucide-react';
import { ChildProfileForm } from '@/components/ChildProfileForm';
import { AIPreferencesForm } from '@/components/AIPreferencesForm';
import { ParentControlsForm } from '@/components/ParentControlsForm';
import { AIUsageDashboard } from '@/components/AIUsageDashboard';
import { PlanSelectionDialog } from '@/components/PlanSelectionDialog';
import type { Child } from '@shared/schema';

// Type for AI preferences to handle the jsonb field properly
interface AIPreferences {
  companion?: {
    name: string;
    personality: string;
    avatar?: string;
    backstory?: string;
  };
  voiceSettings?: {
    enabled?: boolean;
    style?: string;
    speed?: number;
    pitch?: number;
  };
  learningPreferences?: {
    explanationDepth?: string;
    encouragementLevel?: string;
    challengeLevel?: string;
    preferredSubjects?: string[];
    interests?: string[];
  };
}

export default function ChildProfileManagement() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showPlanDialog, setShowPlanDialog] = useState(false);
  const [newChildName, setNewChildName] = useState('');
  const [isFirstTimeSetup, setIsFirstTimeSetup] = useState(false);

  // Fetch children profiles (including archived)
  const { data: allChildren = [], isLoading } = useQuery<Child[]>({
    queryKey: ['/api/children', { includeArchived: true }],
    queryFn: async () => {
      const response = await fetch('/api/children?includeArchived=true');
      const data = await response.json();
      // Ensure we always return an array
      return Array.isArray(data) ? data : [];
    },
    enabled: isAuthenticated,
    retry: false,
  });

  // Filter children based on archive status - with defensive checks
  const children = Array.isArray(allChildren) ? allChildren.filter(child => !child.archived) : [];
  const archivedChildren = Array.isArray(allChildren) ? allChildren.filter(child => child.archived) : [];

  // Check for first-time user parameter
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const isFirstTime = urlParams.get('first') === 'true';
    
    if (isFirstTime && !isLoading && children.length === 0) {
      // Auto-open create dialog for first-time users
      setIsFirstTimeSetup(true);
      setShowCreateDialog(true);
      // Remove the parameter from URL
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  }, [children, isLoading]);

  // Archive mutation
  const archiveMutation = useMutation({
    mutationFn: async (childId: string) => {
      return await apiRequest('PATCH', `/api/children/${childId}/archive`);
    },
    onSuccess: (_, childId) => {
      queryClient.invalidateQueries({ queryKey: ['/api/children'] });
      toast({
        title: "Profile Archived",
        description: "The child profile has been moved to the archive.",
      });
      if (selectedChild?.id === childId) {
        setSelectedChild(null);
      }
    },
    onError: () => {
      toast({
        title: "Archive Failed",
        description: "Failed to archive the child profile.",
        variant: "destructive",
      });
    },
  });

  // Restore mutation
  const restoreMutation = useMutation({
    mutationFn: async (childId: string) => {
      return await apiRequest('PATCH', `/api/children/${childId}/restore`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/children'] });
      toast({
        title: "Profile Restored",
        description: "The child profile has been restored from the archive.",
      });
    },
    onError: () => {
      toast({
        title: "Restore Failed",
        description: "Failed to restore the child profile.",
        variant: "destructive",
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (childId: string) => {
      return await apiRequest('DELETE', `/api/children/${childId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/children'] });
      toast({
        title: "Profile Deleted",
        description: "The child profile has been permanently deleted.",
      });
      setDeleteConfirmId(null);
      if (selectedChild?.id === deleteConfirmId) {
        setSelectedChild(null);
      }
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Failed to delete the child profile.",
        variant: "destructive",
      });
      setDeleteConfirmId(null);
    },
  });

  const handleSelectChild = (child: Child) => {
    setSelectedChild(child);
    setActiveTab('overview');
  };

  const handleArchiveChild = (childId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    archiveMutation.mutate(childId);
  };

  const handleRestoreChild = (childId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    restoreMutation.mutate(childId);
  };

  const handleDeleteChild = (childId: string) => {
    deleteMutation.mutate(childId);
  };

  const getAvatarUrl = (avatar?: string) => {
    const avatars = {
      astronaut: '/avatars/astronaut.png',
      explorer: '/avatars/explorer.png',
      scientist: '/avatars/scientist.png',
      artist: '/avatars/artist.png',
      musician: '/avatars/musician.png',
      athlete: '/avatars/athlete.png',
    };
    return avatar && avatars[avatar as keyof typeof avatars] ? avatars[avatar as keyof typeof avatars] : '/avatars/default.png';
  };

  // Helper to safely access AI preferences
  const getAIPreferences = (child: Child): AIPreferences => {
    return (child.aiPreferences as AIPreferences) || {};
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <LogIn className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold mb-2">Sign In Required</h2>
            <p className="text-muted-foreground mb-6">
              Please sign in to manage your children's profiles and AI preferences.
            </p>
            <Button 
              onClick={() => window.location.href = '/api/auth/demo-login'} 
              size="lg"
              data-testid="button-login"
            >
              <LogIn className="w-5 h-5 mr-2" />
              Sign In to Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <Button 
            onClick={() => setLocation('/dashboard')}
            variant="outline"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Child Profiles</h1>
            <p className="text-muted-foreground mt-2">Manage your children's learning profiles and AI preferences</p>
          </div>
        </div>
        <Button 
          onClick={() => setShowCreateDialog(true)}
          size="lg"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Child
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Children List */}
        <div className="md:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Your Children
              </CardTitle>
              <CardDescription>
                Select a profile to view and manage
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {!children || children.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No child profiles yet</p>
                  <p className="text-sm mt-1">Create your first profile to get started</p>
                </div>
              ) : (
                <div className="divide-y">
                  {children.map((child: Child) => (
                    <div
                      key={child.id}
                      className={`p-4 hover:bg-accent cursor-pointer transition-colors ${
                        selectedChild?.id === child.id ? 'bg-accent' : ''
                      }`}
                      onClick={() => handleSelectChild(child)}
                      data-testid={`child-profile-${child.id}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage 
                              src={getAvatarUrl(getAIPreferences(child).companion?.avatar)} 
                              alt={child.name} 
                            />
                            <AvatarFallback>
                              {child.name.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{child.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Age {child.age} • Grade {child.gradeLevel || 'Not set'}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedChild(child);
                              setShowEditDialog(true);
                            }}
                            data-testid={`button-edit-child-${child.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => handleArchiveChild(child.id, e)}
                            data-testid={`button-archive-child-${child.id}`}
                            title="Archive profile"
                          >
                            <Archive className="w-4 h-4 text-muted-foreground" />
                          </Button>
                        </div>
                      </div>
                      {getAIPreferences(child).companion?.name && (
                        <Badge variant="secondary" className="mt-2">
                          AI Companion: {getAIPreferences(child).companion?.name}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Archive Section */}
              {showArchived && archivedChildren.length > 0 && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="text-sm font-medium text-muted-foreground mb-3">Archived Profiles</h3>
                  <div className="space-y-3">
                    {archivedChildren.map((child) => (
                      <div 
                        key={child.id} 
                        className="p-3 rounded-lg border bg-muted/50"
                        data-testid={`archived-child-${child.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-10 h-10">
                              <AvatarImage 
                                src={getAvatarUrl(getAIPreferences(child).companion?.avatar)} 
                                alt={child.name} 
                              />
                              <AvatarFallback>
                                {child.name.substring(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{child.name}</p>
                              <p className="text-sm text-muted-foreground">
                                Age {child.age} • Archived
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => handleRestoreChild(child.id, e)}
                              data-testid={`button-restore-child-${child.id}`}
                              title="Restore profile"
                            >
                              <ArchiveRestore className="w-4 h-4 text-primary" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteConfirmId(child.id);
                              }}
                              data-testid={`button-delete-child-${child.id}`}
                              title="Delete permanently"
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Toggle Archive View */}
              {(archivedChildren.length > 0 || showArchived) && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-4 w-full"
                  onClick={() => setShowArchived(!showArchived)}
                  data-testid="button-toggle-archive"
                >
                  {showArchived ? 'Hide Archived' : `Show Archived (${archivedChildren.length})`}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Selected Child Details */}
        <div className="md:col-span-2">
          {selectedChild ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12">
                      <AvatarImage 
                        src={getAvatarUrl(getAIPreferences(selectedChild).companion?.avatar)} 
                        alt={selectedChild.name} 
                      />
                      <AvatarFallback>
                        {selectedChild.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle>{selectedChild.name}'s Profile</CardTitle>
                      <CardDescription>
                        Manage learning preferences and AI settings
                      </CardDescription>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedChild(selectedChild);
                      setShowEditDialog(true);
                    }}
                    data-testid="button-edit-profile"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid grid-cols-4 w-full">
                    <TabsTrigger value="overview" className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Overview
                    </TabsTrigger>
                    <TabsTrigger value="ai-settings" className="flex items-center gap-2">
                      <Brain className="w-4 h-4" />
                      AI Settings
                    </TabsTrigger>
                    <TabsTrigger value="controls" className="flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      Controls
                    </TabsTrigger>
                    <TabsTrigger value="usage" className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4" />
                      Usage
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="mt-6">
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Age</p>
                          <p className="font-medium">{selectedChild.age} years old</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Grade Level</p>
                          <p className="font-medium">{selectedChild.gradeLevel || 'Not set'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Learning Style</p>
                          <p className="font-medium">{selectedChild.learningStyle || 'Not set'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">AI Companion</p>
                          <p className="font-medium">
                            {getAIPreferences(selectedChild).companion?.name || 'Not configured'}
                          </p>
                        </div>
                      </div>
                      {(() => {
                        const interests = selectedChild.interests as string[] | undefined;
                        return interests && Array.isArray(interests) && interests.length > 0 && (
                          <div>
                            <p className="text-sm text-muted-foreground mb-2">Interests</p>
                            <div className="flex flex-wrap gap-2">
                              {interests.map((interest: string, idx: number) => (
                                <Badge key={idx} variant="secondary">
                                  {interest}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </TabsContent>

                  <TabsContent value="ai-settings" className="mt-6">
                    <AIPreferencesForm 
                      childId={selectedChild.id} 
                      currentPreferences={selectedChild.aiPreferences}
                    />
                  </TabsContent>

                  <TabsContent value="controls" className="mt-6">
                    <ParentControlsForm childId={selectedChild.id} />
                  </TabsContent>

                  <TabsContent value="usage" className="mt-6">
                    <AIUsageDashboard childId={selectedChild.id} />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Users className="w-16 h-16 text-muted-foreground mb-4" />
                <p className="text-xl font-medium text-muted-foreground">Select a child profile</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Choose a profile from the list to view and manage their settings
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Create Child Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Child Profile</DialogTitle>
          </DialogHeader>
          <ChildProfileForm 
            onSuccess={(child: Child) => {
              setShowCreateDialog(false);
              queryClient.invalidateQueries({ queryKey: ['/api/children'] });
              toast({
                title: "Profile Created",
                description: "The child profile has been created successfully.",
              });
              
              if (isFirstTimeSetup) {
                // For first-time users, redirect to parent dashboard password setup
                toast({
                  title: "Next: Set up parent access",
                  description: "Let's create your secure parent dashboard password.",
                });
                setTimeout(() => {
                  setLocation(`/parent-dashboard-setup?childId=${child.id}&childName=${encodeURIComponent(child.name)}`);
                }, 1500);
              } else {
                // For existing users, show plan selection dialog
                setNewChildName(child?.name || 'your child');
                setShowPlanDialog(true);
              }
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Child Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Child Profile</DialogTitle>
          </DialogHeader>
          {selectedChild && (
            <ChildProfileForm 
              child={selectedChild}
              onSuccess={() => {
                setShowEditDialog(false);
                queryClient.invalidateQueries({ queryKey: ['/api/children'] });
                toast({
                  title: "Profile Updated",
                  description: "The child profile has been updated successfully.",
                });
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the child profile
              and remove all associated data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirmId && handleDeleteChild(deleteConfirmId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Plan Selection Dialog */}
      <PlanSelectionDialog 
        isOpen={showPlanDialog}
        onClose={() => setShowPlanDialog(false)}
        childName={newChildName}
      />
    </div>
  );
}