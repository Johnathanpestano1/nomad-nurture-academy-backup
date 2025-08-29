
import React, { useState } from 'react';
import { Clock, Shield, Users, Pin, Save, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import { Slider } from '../components/ui/slider';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Badge } from '../components/ui/badge';
import { ParentalPolicy } from '@shared/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

interface ParentalControlsProps {
  childId: string;
}

export function ParentalControls({ childId }: ParentalControlsProps) {
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [pin, setPin] = useState('');
  const [sessionTimeRemaining, setSessionTimeRemaining] = useState(0);
  const queryClient = useQueryClient();

  // Fetch current policies
  const { data: policies, isLoading } = useQuery({
    queryKey: ['parental-policies', childId],
    queryFn: async () => {
      const response = await fetch(`/api/parental-policies/${childId}`);
      if (!response.ok) throw new Error('Failed to fetch policies');
      return await response.json() as ParentalPolicy;
    }
  });

  // Update policies mutation
  const updatePolicies = useMutation({
    mutationFn: async (newPolicies: Partial<ParentalPolicy>) => {
      const response = await fetch(`/api/parental-policies/${childId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPolicies)
      });
      if (!response.ok) throw new Error('Failed to update policies');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parental-policies', childId] });
    }
  });

  const handlePolicyChange = (field: keyof ParentalPolicy, value: any) => {
    updatePolicies.mutate({ [field]: value });
  };

  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const GuardianPinDialog = () => (
    <Dialog open={showPinDialog} onOpenChange={setShowPinDialog}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Pin className="h-4 w-4 mr-2" />
          Change PIN
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Set Guardian PIN</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="pin">4-Digit PIN</Label>
            <Input
              id="pin"
              type="password"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              className="text-center text-xl tracking-widest"
              placeholder="••••"
            />
          </div>
          <Button 
            onClick={() => {
              // Handle PIN save
              setShowPinDialog(false);
              setPin('');
            }}
            disabled={pin.length !== 4}
            className="w-full"
          >
            Save PIN
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );

  if (isLoading) {
    return <div className="animate-pulse">Loading parental controls...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Session Timer */}
      <Card className="felt-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Session & Daily Limits
          </CardTitle>
          <CardDescription>
            Control how long your child can use the app each session and day
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Session Timer Visual */}
          <div className="relative w-32 h-32 mx-auto">
            <div className="absolute inset-0 rounded-full border-8 border-gray-200">
              <div 
                className="absolute inset-0 rounded-full border-8 border-orange-500 transition-all duration-1000"
                style={{
                  clipPath: `polygon(50% 50%, 50% 0%, ${
                    50 + 50 * Math.cos((sessionTimeRemaining / 60) * 2 * Math.PI - Math.PI/2)
                  }% ${
                    50 + 50 * Math.sin((sessionTimeRemaining / 60) * 2 * Math.PI - Math.PI/2)
                  }%)`
                }}
              />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold">{formatTime(sessionTimeRemaining)}</div>
                <div className="text-sm text-gray-600">remaining</div>
              </div>
            </div>
          </div>

          {/* Time Controls */}
          <div className="space-y-4">
            <div>
              <Label>Session Limit: {formatTime(policies?.sessionLimitMin || 30)}</Label>
              <Slider
                value={[policies?.sessionLimitMin || 30]}
                onValueChange={([value]) => handlePolicyChange('sessionLimitMin', value)}
                max={180}
                min={15}
                step={15}
                className="mt-2"
              />
            </div>
            
            <div>
              <Label>Daily Limit: {formatTime(policies?.dailyLimitMin || 120)}</Label>
              <Slider
                value={[policies?.dailyLimitMin || 120]}
                onValueChange={([value]) => handlePolicyChange('dailyLimitMin', value)}
                max={480}
                min={30}
                step={30}
                className="mt-2"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Filtering */}
      <Card className="felt-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Content & Age Filtering
          </CardTitle>
          <CardDescription>
            Filter activities and character interactions based on your child's needs
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Age Band</Label>
              <Select 
                value={policies?.ageBand} 
                onValueChange={(value) => handlePolicyChange('ageBand', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select age range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2-4">2-4 years</SelectItem>
                  <SelectItem value="5-7">5-7 years</SelectItem>
                  <SelectItem value="8-10">8-10 years</SelectItem>
                  <SelectItem value="11-12">11-12 years</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Content Sensitivity</Label>
              <Select 
                value={policies?.sensitivity} 
                onValueChange={(value) => handlePolicyChange('sensitivity', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select sensitivity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low - All content</SelectItem>
                  <SelectItem value="medium">Medium - Some filtering</SelectItem>
                  <SelectItem value="high">High - Strict filtering</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {policies?.sensitivity === 'high' && (
            <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <span className="text-sm text-yellow-800">
                High sensitivity may limit some educational content
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Privacy & Sharing */}
      <Card className="felt-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Privacy & Sharing Settings
          </CardTitle>
          <CardDescription>
            Control how your child's progress and activities are shared
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Sharing Level</Label>
            <Select 
              value={policies?.sharing} 
              onValueChange={(value) => handlePolicyChange('sharing', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="private">
                  <div className="space-y-1">
                    <div>Private</div>
                    <div className="text-sm text-gray-500">No sharing outside family</div>
                  </div>
                </SelectItem>
                <SelectItem value="family">
                  <div className="space-y-1">
                    <div>Family Only</div>
                    <div className="text-sm text-gray-500">Share with family members</div>
                  </div>
                </SelectItem>
                <SelectItem value="public">
                  <div className="space-y-1">
                    <div>Community</div>
                    <div className="text-sm text-gray-500">Share with community (anonymous)</div>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
            <strong>Note:</strong> All sharing is COPPA compliant. No personal information is ever shared publicly.
          </div>
        </CardContent>
      </Card>

      {/* Guardian Controls */}
      <Card className="felt-card">
        <CardHeader>
          <CardTitle>Guardian Controls</CardTitle>
          <CardDescription>
            Secure access to parental settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">PIN Protection</div>
              <div className="text-sm text-gray-600">Protect settings with a 4-digit PIN</div>
            </div>
            <GuardianPinDialog />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
