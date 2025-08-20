import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { TreePine, Sun, Camera, MapPin, CheckCircle, AlertTriangle, Binoculars } from 'lucide-react';
import type { Activity } from './ActivityPlayer';

interface OutdoorActivityPlayerProps {
  activity: Activity;
  childId: string;
  onProgress: (progress: number) => void;
  onComplete: (result: any) => void;
}

export const OutdoorActivityPlayer: React.FC<OutdoorActivityPlayerProps> = ({
  activity,
  childId,
  onProgress,
  onComplete
}) => {
  const [currentSection, setCurrentSection] = useState(0);
  const [observations, setObservations] = useState<Record<string, string>>({});
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [safetyChecklist, setSafetyChecklist] = useState<Set<string>>(new Set());
  const [discoveries, setDiscoveries] = useState<string[]>(['']);

  const outdoorContent = activity.content as any;
  const sections = [
    {
      title: "Safety First",
      icon: <AlertTriangle className="w-5 h-5" />,
      description: "Review outdoor safety guidelines before starting."
    },
    {
      title: "Explore & Observe",
      icon: <Binoculars className="w-5 h-5" />,
      description: "Time to explore! Make observations and discoveries."
    },
    {
      title: "Record & Reflect",
      icon: <Camera className="w-5 h-5" />,
      description: "Document your discoveries and reflect on your experience."
    }
  ];

  const safetyItems = outdoorContent.safety_guidelines || [
    "Tell an adult where you're going",
    "Stay hydrated - bring water",
    "Wear appropriate clothing and shoes",
    "Be aware of your surroundings",
    "Don't touch unknown plants or animals"
  ];

  const observationPrompts = outdoorContent.observation_prompts || [
    "What colors do you see?",
    "What sounds can you hear?",
    "What textures can you feel?",
    "What smells do you notice?",
    "What's moving around you?"
  ];

  const handleSafetyCheck = (item: string) => {
    const newSafety = new Set(safetyChecklist);
    if (newSafety.has(item)) {
      newSafety.delete(item);
    } else {
      newSafety.add(item);
    }
    setSafetyChecklist(newSafety);
    updateProgress();
  };

  const handleTaskComplete = (taskId: string) => {
    const newTasks = new Set(completedTasks);
    if (newTasks.has(taskId)) {
      newTasks.delete(taskId);
    } else {
      newTasks.add(taskId);
    }
    setCompletedTasks(newTasks);
    updateProgress();
  };

  const handleObservationChange = (prompt: string, value: string) => {
    setObservations(prev => ({
      ...prev,
      [prompt]: value
    }));
    updateProgress();
  };

  const handleDiscoveryChange = (index: number, value: string) => {
    const newDiscoveries = [...discoveries];
    newDiscoveries[index] = value;
    setDiscoveries(newDiscoveries);
    updateProgress();
  };

  const addDiscovery = () => {
    setDiscoveries([...discoveries, '']);
  };

  const updateProgress = () => {
    const safetyProgress = (safetyChecklist.size / safetyItems.length) * 30;
    const observationProgress = (Object.keys(observations).filter(key => observations[key].trim()).length / observationPrompts.length) * 40;
    const discoveryProgress = (discoveries.filter(d => d.trim()).length / Math.max(discoveries.length, 1)) * 30;
    
    const totalProgress = safetyProgress + observationProgress + discoveryProgress;
    onProgress(Math.min(100, totalProgress));
  };

  const handleNextSection = () => {
    if (currentSection < sections.length - 1) {
      setCurrentSection(currentSection + 1);
    }
  };

  const handlePreviousSection = () => {
    if (currentSection > 0) {
      setCurrentSection(currentSection - 1);
    }
  };

  const handleComplete = () => {
    const result = {
      type: 'outdoor',
      safetyCompliance: (safetyChecklist.size / safetyItems.length) * 100,
      observations,
      discoveries: discoveries.filter(d => d.trim()),
      completedTasks: Array.from(completedTasks),
      nature_connection_score: calculateNatureConnectionScore(),
      environmental_awareness: Object.keys(observations).length >= 3 ? 'high' : 'developing'
    };

    onProgress(100);
    onComplete(result);
  };

  const calculateNatureConnectionScore = () => {
    let score = 40; // Base score
    
    // Safety awareness
    if (safetyChecklist.size >= safetyItems.length * 0.8) score += 20;
    
    // Observation depth
    const meaningfulObservations = Object.values(observations).filter(obs => obs.length > 20).length;
    score += Math.min(30, meaningfulObservations * 10);
    
    // Discovery engagement
    const meaningfulDiscoveries = discoveries.filter(d => d.trim().length > 10).length;
    score += Math.min(10, meaningfulDiscoveries * 5);
    
    return Math.min(100, score);
  };

  const canComplete = safetyChecklist.size >= Math.floor(safetyItems.length * 0.8) && 
                    Object.keys(observations).filter(key => observations[key].trim()).length >= 2 &&
                    discoveries.filter(d => d.trim()).length >= 1;

  return (
    <div className="p-6 space-y-6" data-testid="outdoor-activity">
      {/* Section Navigator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {sections.map((section, index) => (
            <div
              key={index}
              className={`flex items-center gap-2 p-2 rounded-lg ${
                index === currentSection
                  ? 'bg-green-100 text-green-700'
                  : index < currentSection
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-500'
              }`}
            >
              {section.icon}
              <span className="text-sm font-medium">{section.title}</span>
              {index < currentSection && <CheckCircle className="w-4 h-4" />}
            </div>
          ))}
        </div>
        
        <Badge variant="outline">
          <TreePine className="w-4 h-4 mr-1" />
          Section {currentSection + 1} of {sections.length}
        </Badge>
      </div>

      {/* Weather/Location Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Sun className="w-6 h-6 text-yellow-500" />
              <div>
                <p className="font-medium">Perfect day for outdoor learning!</p>
                <p className="text-sm text-gray-600">Remember to stay safe and have fun exploring.</p>
              </div>
            </div>
            <MapPin className="w-6 h-6 text-gray-400" />
          </div>
        </CardContent>
      </Card>

      {/* Section Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {sections[currentSection].icon}
            {sections[currentSection].title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {currentSection === 0 && (
            <div className="space-y-4">
              <p className="text-gray-600">
                Before you start exploring, let's make sure you're prepared for a safe outdoor adventure!
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold">Safety Checklist</h4>
                {safetyItems.map((item: string, index: number) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Checkbox
                      checked={safetyChecklist.has(item)}
                      onCheckedChange={() => handleSafetyCheck(item)}
                      data-testid={`checkbox-safety-${index}`}
                    />
                    <label className="text-sm font-medium flex-1">
                      {item}
                    </label>
                  </div>
                ))}
              </div>
              
              <div className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-200">
                <p className="text-orange-700 text-sm">
                  <strong>Remember:</strong> Always have an adult nearby and never explore dangerous areas!
                </p>
              </div>
            </div>
          )}

          {currentSection === 1 && (
            <div className="space-y-6">
              <p className="text-gray-600">
                Time to explore! Use all your senses to observe the natural world around you.
              </p>
              
              <div className="space-y-4">
                <h4 className="font-semibold">Nature Observations</h4>
                {observationPrompts.map((prompt: string, index: number) => (
                  <div key={index} className="space-y-2">
                    <label className="text-sm font-medium">{prompt}</label>
                    <Textarea
                      placeholder="Describe what you observe..."
                      value={observations[prompt] || ''}
                      onChange={(e) => handleObservationChange(prompt, e.target.value)}
                      rows={2}
                      className="resize-none"
                      data-testid={`textarea-observation-${index}`}
                    />
                  </div>
                ))}
              </div>

              {outdoorContent.exploration_tasks && (
                <div className="space-y-3">
                  <h4 className="font-semibold">Exploration Tasks</h4>
                  {outdoorContent.exploration_tasks.map((task: any, index: number) => (
                    <div key={index} className="flex items-start space-x-2">
                      <Checkbox
                        checked={completedTasks.has(task.id || `task-${index}`)}
                        onCheckedChange={() => handleTaskComplete(task.id || `task-${index}`)}
                        className="mt-1"
                        data-testid={`checkbox-task-${index}`}
                      />
                      <div className="flex-1">
                        <p className="font-medium">{task.title || task.description}</p>
                        {task.hint && (
                          <p className="text-sm text-gray-500 mt-1">💡 {task.hint}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentSection === 2 && (
            <div className="space-y-6">
              <p className="text-gray-600">
                Document your outdoor discoveries and reflect on what you learned from nature!
              </p>
              
              <div className="space-y-4">
                <h4 className="font-semibold">My Discoveries</h4>
                {discoveries.map((discovery, index) => (
                  <div key={index} className="space-y-2">
                    <label className="text-sm font-medium">Discovery #{index + 1}</label>
                    <Textarea
                      placeholder="What interesting thing did you discover or learn?"
                      value={discovery}
                      onChange={(e) => handleDiscoveryChange(index, e.target.value)}
                      rows={2}
                      className="resize-none"
                      data-testid={`textarea-discovery-${index}`}
                    />
                  </div>
                ))}
                
                <Button
                  variant="outline"
                  onClick={addDiscovery}
                  className="w-full"
                  data-testid="button-add-discovery"
                >
                  Add Another Discovery
                </Button>
              </div>

              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-medium mb-2 text-green-700">Reflection Questions:</h4>
                <ul className="space-y-1 text-sm text-green-600">
                  <li>• What was the most surprising thing you discovered?</li>
                  <li>• How did being outdoors make you feel?</li>
                  <li>• What connections did you notice in nature?</li>
                  <li>• What would you like to explore more next time?</li>
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handlePreviousSection}
          disabled={currentSection === 0}
          data-testid="button-previous-section"
        >
          Previous Section
        </Button>

        <div className="flex gap-2">
          {currentSection < sections.length - 1 ? (
            <Button
              onClick={handleNextSection}
              disabled={currentSection === 0 && safetyChecklist.size < Math.floor(safetyItems.length * 0.8)}
              className="bg-green-600 hover:bg-green-700"
              data-testid="button-next-section"
            >
              Next Section
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              disabled={!canComplete}
              className="bg-green-600 hover:bg-green-700"
              data-testid="button-complete-outdoor"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Complete Outdoor Activity
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};