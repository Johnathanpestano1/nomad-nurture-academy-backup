import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Palette, Camera, FileText, Star, CheckCircle } from 'lucide-react';
import type { Activity } from './ActivityPlayer';

interface CreativeActivityPlayerProps {
  activity: Activity;
  childId: string;
  onProgress: (progress: number) => void;
  onComplete: (result: any) => void;
}

export const CreativeActivityPlayer: React.FC<CreativeActivityPlayerProps> = ({
  activity,
  childId,
  onProgress,
  onComplete
}) => {
  const [currentPhase, setCurrentPhase] = useState(0);
  const [creativeWork, setCreativeWork] = useState<{
    planning: string;
    creation: string;
    reflection: string;
  }>({
    planning: '',
    creation: '',
    reflection: ''
  });
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const creativeContent = activity.content as any;
  const phases = [
    {
      title: "Planning & Ideas",
      icon: <FileText className="w-5 h-5" />,
      description: "Think about your creative project and plan your approach."
    },
    {
      title: "Create & Express",
      icon: <Palette className="w-5 h-5" />,
      description: "Time to create! Express your ideas through your chosen medium."
    },
    {
      title: "Share & Reflect",
      icon: <Star className="w-5 h-5" />,
      description: "Share your creation and reflect on your creative process."
    }
  ];

  const handleTextChange = (phase: keyof typeof creativeWork, value: string) => {
    setCreativeWork(prev => ({
      ...prev,
      [phase]: value
    }));

    // Update progress based on completion
    const totalPhases = phases.length;
    const completedPhases = Object.values({ ...creativeWork, [phase]: value })
      .filter(text => text.trim().length > 10).length;
    
    const progress = (completedPhases / totalPhases) * 100;
    onProgress(progress);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const handleNextPhase = () => {
    if (currentPhase < phases.length - 1) {
      setCurrentPhase(currentPhase + 1);
    }
  };

  const handlePreviousPhase = () => {
    if (currentPhase > 0) {
      setCurrentPhase(currentPhase - 1);
    }
  };

  const handleComplete = () => {
    const result = {
      type: 'creative',
      phases: creativeWork,
      uploadedFiles: uploadedFiles.map(f => ({ name: f.name, size: f.size, type: f.type })),
      creativity_score: calculateCreativityScore(),
      self_expression: creativeWork.reflection.length > 50 ? 'high' : 'developing',
      engagement_level: Object.values(creativeWork).every(text => text.length > 20) ? 'high' : 'medium'
    };

    onProgress(100);
    onComplete(result);
  };

  const calculateCreativityScore = () => {
    let score = 50; // Base score
    
    // Planning depth
    if (creativeWork.planning.length > 100) score += 15;
    
    // Creation engagement
    if (creativeWork.creation.length > 100) score += 15;
    if (uploadedFiles.length > 0) score += 10;
    
    // Reflection depth
    if (creativeWork.reflection.length > 100) score += 10;
    
    return Math.min(100, score);
  };

  const canComplete = Object.values(creativeWork).every(text => text.trim().length > 10);

  return (
    <div className="p-6 space-y-6" data-testid="creative-activity">
      {/* Phase Navigator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {phases.map((phase, index) => (
            <div
              key={index}
              className={`flex items-center gap-2 p-2 rounded-lg ${
                index === currentPhase
                  ? 'bg-purple-100 text-purple-700'
                  : index < currentPhase
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-500'
              }`}
            >
              {phase.icon}
              <span className="text-sm font-medium">{phase.title}</span>
              {index < currentPhase && <CheckCircle className="w-4 h-4" />}
            </div>
          ))}
        </div>
        
        <Badge variant="outline">
          Phase {currentPhase + 1} of {phases.length}
        </Badge>
      </div>

      {/* Activity Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {phases[currentPhase].icon}
            {phases[currentPhase].title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">
            {phases[currentPhase].description}
          </p>
          
          {creativeContent.prompt && (
            <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-200">
              <p className="text-blue-700">
                <strong>Creative Prompt:</strong> {creativeContent.prompt}
              </p>
            </div>
          )}

          {creativeContent.inspiration_images && creativeContent.inspiration_images.length > 0 && (
            <div className="mt-4">
              <h4 className="font-medium mb-2">Inspiration Gallery</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {creativeContent.inspiration_images.slice(0, 6).map((image: string, index: number) => (
                  <img
                    key={index}
                    src={image}
                    alt={`Inspiration ${index + 1}`}
                    className="w-full h-32 object-cover rounded border hover:shadow-md transition-shadow"
                  />
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Phase Content */}
      <Card>
        <CardContent className="pt-6">
          {currentPhase === 0 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Planning & Ideas 💭</h3>
              <p className="text-gray-600">
                What do you want to create? Think about your ideas, materials you might use, and what you want to express.
              </p>
              <Textarea
                placeholder="Describe your creative ideas and plans..."
                value={creativeWork.planning}
                onChange={(e) => handleTextChange('planning', e.target.value)}
                rows={6}
                className="resize-none"
                data-testid="textarea-planning"
              />
              
              {creativeContent.planning_questions && (
                <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
                  <h4 className="font-medium mb-2">Think About:</h4>
                  <ul className="space-y-1 text-sm">
                    {creativeContent.planning_questions.map((question: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-yellow-600">•</span>
                        {question}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {currentPhase === 1 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Create & Express 🎨</h3>
              <p className="text-gray-600">
                Time to bring your ideas to life! Describe what you're creating or upload photos of your work.
              </p>
              
              <Textarea
                placeholder="Describe your creative process and what you're making..."
                value={creativeWork.creation}
                onChange={(e) => handleTextChange('creation', e.target.value)}
                rows={6}
                className="resize-none"
                data-testid="textarea-creation"
              />

              <div className="space-y-3">
                <h4 className="font-medium">Share Your Creation</h4>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500 mb-3">Take photos or upload images of your creative work</p>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                  />
                  <Button variant="outline" asChild>
                    <label htmlFor="file-upload" className="cursor-pointer">
                      Upload Photos
                    </label>
                  </Button>
                </div>
                
                {uploadedFiles.length > 0 && (
                  <div className="mt-3">
                    <h5 className="text-sm font-medium mb-2">Uploaded Files:</h5>
                    <div className="space-y-1">
                      {uploadedFiles.map((file, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          {file.name}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {currentPhase === 2 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Share & Reflect ⭐</h3>
              <p className="text-gray-600">
                Reflect on your creative journey. What did you learn? What are you proud of?
              </p>
              
              <Textarea
                placeholder="Share your thoughts about your creative process and what you learned..."
                value={creativeWork.reflection}
                onChange={(e) => handleTextChange('reflection', e.target.value)}
                rows={6}
                className="resize-none"
                data-testid="textarea-reflection"
              />

              {creativeContent.reflection_prompts && (
                <div className="mt-4 p-4 bg-green-50 rounded-lg">
                  <h4 className="font-medium mb-2">Reflection Questions:</h4>
                  <ul className="space-y-1 text-sm">
                    {creativeContent.reflection_prompts.map((prompt: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-green-600">•</span>
                        {prompt}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handlePreviousPhase}
          disabled={currentPhase === 0}
          data-testid="button-previous-phase"
        >
          Previous Phase
        </Button>

        <div className="flex gap-2">
          {currentPhase < phases.length - 1 ? (
            <Button
              onClick={handleNextPhase}
              disabled={!creativeWork[Object.keys(creativeWork)[currentPhase] as keyof typeof creativeWork] || 
                       creativeWork[Object.keys(creativeWork)[currentPhase] as keyof typeof creativeWork].trim().length < 10}
              data-testid="button-next-phase"
            >
              Next Phase
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              disabled={!canComplete}
              className="bg-purple-600 hover:bg-purple-700"
              data-testid="button-complete-creative"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Complete Creative Activity
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};