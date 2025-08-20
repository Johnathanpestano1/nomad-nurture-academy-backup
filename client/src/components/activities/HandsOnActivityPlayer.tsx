import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, Clock, Users, AlertCircle } from 'lucide-react';
import type { Activity } from './ActivityPlayer';

interface HandsOnActivityPlayerProps {
  activity: Activity;
  childId: string;
  onProgress: (progress: number) => void;
  onComplete: (result: any) => void;
}

export const HandsOnActivityPlayer: React.FC<HandsOnActivityPlayerProps> = ({
  activity,
  childId,
  onProgress,
  onComplete
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [materials, setMaterials] = useState<Set<string>>(new Set());
  const [reflectionNotes, setReflectionNotes] = useState('');

  const handsOnContent = activity.content as any;
  const steps = handsOnContent.steps || [];
  const requiredMaterials = handsOnContent.materials || [];
  const safetyNotes = handsOnContent.safety_notes || [];

  useEffect(() => {
    // Calculate progress based on completed steps
    const progress = completedSteps.size / Math.max(steps.length, 1) * 80; // 80% for steps, 20% for reflection
    onProgress(progress);
  }, [completedSteps, steps.length, onProgress]);

  const handleStepComplete = (stepIndex: number) => {
    const newCompleted = new Set(completedSteps);
    if (newCompleted.has(stepIndex)) {
      newCompleted.delete(stepIndex);
    } else {
      newCompleted.add(stepIndex);
    }
    setCompletedSteps(newCompleted);
  };

  const handleMaterialCheck = (material: string) => {
    const newMaterials = new Set(materials);
    if (newMaterials.has(material)) {
      newMaterials.delete(material);
    } else {
      newMaterials.add(material);
    }
    setMaterials(newMaterials);
  };

  const handleComplete = () => {
    const result = {
      type: 'hands_on',
      completedSteps: Array.from(completedSteps),
      totalSteps: steps.length,
      materialsChecked: Array.from(materials),
      reflectionNotes,
      completionRate: (completedSteps.size / steps.length) * 100,
      safetyCompliance: true // Assume safety was followed if completed
    };

    onProgress(100);
    onComplete(result);
  };

  const canComplete = completedSteps.size >= Math.floor(steps.length * 0.8); // Must complete 80% of steps

  return (
    <div className="p-6 space-y-6" data-testid="hands-on-activity">
      {/* Materials Checklist */}
      {requiredMaterials.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-blue-600" />
              Materials Needed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {requiredMaterials.map((material: string, index: number) => (
                <div key={index} className="flex items-center space-x-2">
                  <Checkbox
                    id={`material-${index}`}
                    checked={materials.has(material)}
                    onCheckedChange={() => handleMaterialCheck(material)}
                    data-testid={`checkbox-material-${index}`}
                  />
                  <label
                    htmlFor={`material-${index}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {material}
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Safety Notes */}
      {safetyNotes.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-700">
              <AlertCircle className="w-5 h-5" />
              Safety First!
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {safetyNotes.map((note: string, index: number) => (
                <li key={index} className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-orange-700">{note}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Activity Steps */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-green-600" />
            Activity Steps
            <Badge variant="secondary">
              {completedSteps.size} / {steps.length} completed
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {steps.map((step: any, index: number) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${
                  completedSteps.has(index)
                    ? 'bg-green-50 border-green-200'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={completedSteps.has(index)}
                    onCheckedChange={() => handleStepComplete(index)}
                    className="mt-1"
                    data-testid={`checkbox-step-${index}`}
                  />
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">
                      Step {index + 1}: {step.title || step.action}
                    </h4>
                    <p className="text-gray-600 mb-3">
                      {step.description || step.instructions}
                    </p>
                    
                    {step.duration && (
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Clock className="w-4 h-4" />
                        About {step.duration} minutes
                      </div>
                    )}
                    
                    {step.tips && (
                      <div className="mt-2 p-3 bg-blue-50 rounded border-l-4 border-blue-200">
                        <p className="text-sm text-blue-700">
                          💡 <strong>Tip:</strong> {step.tips}
                        </p>
                      </div>
                    )}

                    {step.image && (
                      <div className="mt-3">
                        <img
                          src={step.image}
                          alt={`Step ${index + 1}`}
                          className="max-w-sm h-48 object-cover rounded border"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Reflection Section */}
      <Card>
        <CardHeader>
          <CardTitle>Reflection Time 🤔</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-gray-600">
              Take a moment to think about what you learned and discovered during this activity.
            </p>
            
            <div className="space-y-2">
              <label htmlFor="reflection" className="text-sm font-medium">
                What was the most interesting part? What would you do differently next time?
              </label>
              <textarea
                id="reflection"
                value={reflectionNotes}
                onChange={(e) => setReflectionNotes(e.target.value)}
                className="w-full p-3 border rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={4}
                placeholder="Share your thoughts about this hands-on activity..."
                data-testid="textarea-reflection"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Complete Button */}
      <div className="flex justify-center">
        <Button
          size="lg"
          onClick={handleComplete}
          disabled={!canComplete}
          className="px-8"
          data-testid="button-complete-hands-on"
        >
          {canComplete ? (
            <>
              <CheckCircle className="w-5 h-5 mr-2" />
              Complete Activity
            </>
          ) : (
            `Complete ${Math.floor(steps.length * 0.8) - completedSteps.size} more steps`
          )}
        </Button>
      </div>
    </div>
  );
};