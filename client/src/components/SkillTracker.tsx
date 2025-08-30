import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Target,
  Plus,
  Edit,
  Eye,
  Clock,
  TrendingUp,
  Star,
  BookOpen,
  Award,
  Camera,
  Mic
} from 'lucide-react';

interface SkillEvidence {
  id: string;
  timestamp: Date;
  type: 'assessment' | 'activity' | 'conversation' | 'creation' | 'observation';
  description: string;
  context: string;
  score?: number;
  notes?: string;
  mediaUrl?: string;
}

interface SkillDetails {
  id: string;
  name: string;
  subject: string;
  ageRange: string;
  description: string;
  masteryLevel: 'exploring' | 'developing' | 'proficient' | 'mastered';
  progressPercentage: number;
  evidence: SkillEvidence[];
  milestones: {
    id: string;
    description: string;
    achieved: boolean;
    achievedDate?: Date;
  }[];
  relatedSkills: string[];
  nextSteps: string[];
}

export function SkillTracker({ skillId, onClose }: { skillId: string; onClose: () => void }) {
  const [skill, setSkill] = useState<SkillDetails>({
    id: 'math_addition_10',
    name: 'Addition (1-10)',
    subject: 'Mathematics',
    ageRange: '5-7 years',
    description: 'Ability to add single-digit numbers up to 10 with understanding of the concept',
    masteryLevel: 'proficient',
    progressPercentage: 85,
    evidence: [
      {
        id: 'evidence_1',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        type: 'assessment',
        description: 'Correctly solved 8 out of 10 addition problems',
        context: 'Daily Math Challenge',
        score: 80,
        notes: 'Struggled with problems involving zero'
      },
      {
        id: 'evidence_2',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        type: 'activity',
        description: 'Used physical blocks to demonstrate addition concepts',
        context: 'Hands-on Math Activity',
        notes: 'Showed clear understanding of adding by counting'
      },
      {
        id: 'evidence_3',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
        type: 'conversation',
        description: 'Explained addition strategy to a peer',
        context: 'Free play time',
        notes: 'Spontaneously helped another child with counting'
      }
    ],
    milestones: [
      {
        id: 'milestone_1',
        description: 'Can count objects accurately up to 10',
        achieved: true,
        achievedDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)
      },
      {
        id: 'milestone_2',
        description: 'Understands that addition means "putting together"',
        achieved: true,
        achievedDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)
      },
      {
        id: 'milestone_3',
        description: 'Can solve addition problems without manipulatives',
        achieved: false
      },
      {
        id: 'milestone_4',
        description: 'Recognizes addition symbol (+) and equals (=)',
        achieved: true,
        achievedDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
      }
    ],
    relatedSkills: ['Number Recognition', 'Counting', 'Pattern Recognition'],
    nextSteps: [
      'Practice addition problems with zero',
      'Introduce subtraction concepts',
      'Work on mental math strategies'
    ]
  });

  const [isAddingEvidence, setIsAddingEvidence] = useState(false);
  const [newEvidence, setNewEvidence] = useState({
    type: 'observation' as const,
    description: '',
    context: '',
    notes: ''
  });

  const getMasteryColor = (level: string) => {
    switch (level) {
      case 'mastered': return 'bg-green-500 text-white';
      case 'proficient': return 'bg-blue-500 text-white';
      case 'developing': return 'bg-orange-500 text-white';
      case 'exploring': return 'bg-purple-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getEvidenceIcon = (type: string) => {
    switch (type) {
      case 'assessment': return <Target className="w-4 h-4 text-blue-600" />;
      case 'activity': return <BookOpen className="w-4 h-4 text-green-600" />;
      case 'conversation': return <Mic className="w-4 h-4 text-orange-600" />;
      case 'creation': return <Star className="w-4 h-4 text-purple-600" />;
      case 'observation': return <Eye className="w-4 h-4 text-gray-600" />;
      default: return <BookOpen className="w-4 h-4 text-gray-600" />;
    }
  };

  const formatTimeAgo = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return 'Just now';
  };

  const handleAddEvidence = () => {
    const evidence: SkillEvidence = {
      id: `evidence_${Date.now()}`,
      timestamp: new Date(),
      type: newEvidence.type,
      description: newEvidence.description,
      context: newEvidence.context,
      notes: newEvidence.notes
    };

    setSkill(prev => ({
      ...prev,
      evidence: [evidence, ...prev.evidence]
    }));

    setNewEvidence({
      type: 'observation',
      description: '',
      context: '',
      notes: ''
    });
    setIsAddingEvidence(false);
  };

  const achievedMilestones = skill.milestones.filter(m => m.achieved).length;
  const totalMilestones = skill.milestones.length;
  const milestoneProgress = (achievedMilestones / totalMilestones) * 100;

  return (
    <div className="space-y-6" data-testid={`skill-tracker-${skillId}`}>
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                {skill.name}
                <Badge className={getMasteryColor(skill.masteryLevel)}>
                  {skill.masteryLevel}
                </Badge>
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                {skill.subject} • {skill.ageRange}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm">{skill.description}</p>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">Overall Progress</Label>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Progress to Mastery</span>
                  <span>{skill.progressPercentage}%</span>
                </div>
                <Progress value={skill.progressPercentage} className="h-2" />
              </div>
            </div>
            
            <div>
              <Label className="text-sm font-medium">Milestones</Label>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Achieved</span>
                  <span>{achievedMilestones}/{totalMilestones}</span>
                </div>
                <Progress value={milestoneProgress} className="h-2" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Milestones */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Learning Milestones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {skill.milestones.map((milestone, index) => (
              <div 
                key={milestone.id} 
                className="flex items-start gap-3"
                data-testid={`milestone-${milestone.id}`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                  milestone.achieved 
                    ? 'bg-green-500 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {milestone.achieved ? '✓' : index + 1}
                </div>
                
                <div className="flex-1">
                  <p className={`text-sm ${milestone.achieved ? 'text-gray-900' : 'text-gray-600'}`}>
                    {milestone.description}
                  </p>
                  {milestone.achieved && milestone.achievedDate && (
                    <p className="text-xs text-green-600">
                      Achieved {formatTimeAgo(milestone.achievedDate)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Evidence */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Learning Evidence</CardTitle>
            <Button 
              size="sm" 
              onClick={() => setIsAddingEvidence(true)}
              data-testid="button-add-evidence"
            >
              <Plus className="w-3 h-3 mr-1" />
              Add Evidence
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Add Evidence Form */}
          {isAddingEvidence && (
            <div className="space-y-4 p-4 border rounded-lg mb-4 bg-gray-50">
              <h4 className="font-medium">Add New Evidence</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Evidence Type</Label>
                  <select 
                    className="w-full p-2 border rounded text-sm"
                    value={newEvidence.type}
                    onChange={(e) => setNewEvidence({
                      ...newEvidence, 
                      type: e.target.value as any
                    })}
                  >
                    <option value="observation">Observation</option>
                    <option value="activity">Activity</option>
                    <option value="assessment">Assessment</option>
                    <option value="conversation">Conversation</option>
                    <option value="creation">Creation</option>
                  </select>
                </div>
                
                <div>
                  <Label className="text-sm">Context</Label>
                  <input 
                    type="text"
                    className="w-full p-2 border rounded text-sm"
                    placeholder="e.g., Math lesson, Free play"
                    value={newEvidence.context}
                    onChange={(e) => setNewEvidence({
                      ...newEvidence,
                      context: e.target.value
                    })}
                  />
                </div>
              </div>
              
              <div>
                <Label className="text-sm">Description</Label>
                <Textarea 
                  className="text-sm"
                  placeholder="Describe what you observed..."
                  value={newEvidence.description}
                  onChange={(e) => setNewEvidence({
                    ...newEvidence,
                    description: e.target.value
                  })}
                />
              </div>
              
              <div>
                <Label className="text-sm">Notes (Optional)</Label>
                <Textarea 
                  className="text-sm"
                  placeholder="Additional notes or observations..."
                  value={newEvidence.notes}
                  onChange={(e) => setNewEvidence({
                    ...newEvidence,
                    notes: e.target.value
                  })}
                />
              </div>
              
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  onClick={handleAddEvidence}
                  disabled={!newEvidence.description || !newEvidence.context}
                >
                  Add Evidence
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => setIsAddingEvidence(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Evidence List */}
          <div className="space-y-3">
            {skill.evidence.map((evidence) => (
              <div 
                key={evidence.id} 
                className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50"
                data-testid={`evidence-${evidence.id}`}
              >
                <div className="mt-0.5">
                  {getEvidenceIcon(evidence.type)}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs capitalize">
                      {evidence.type}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {formatTimeAgo(evidence.timestamp)}
                    </span>
                    {evidence.score && (
                      <Badge variant="secondary" className="text-xs">
                        Score: {evidence.score}%
                      </Badge>
                    )}
                  </div>
                  
                  <p className="text-sm text-gray-900">{evidence.description}</p>
                  
                  <p className="text-xs text-gray-600 mt-1">
                    Context: {evidence.context}
                  </p>
                  
                  {evidence.notes && (
                    <p className="text-xs text-blue-600 mt-1 italic">
                      {evidence.notes}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {skill.evidence.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No evidence recorded yet</p>
              <p className="text-xs">Start tracking learning moments to see progress</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Related Skills & Next Steps */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Related Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {skill.relatedSkills.map((relatedSkill) => (
                <Badge key={relatedSkill} variant="outline" className="mr-1 mb-1">
                  {relatedSkill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Next Steps</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {skill.nextSteps.map((step, index) => (
                <div key={index} className="flex items-start gap-2">
                  <TrendingUp className="w-3 h-3 mt-0.5 text-blue-600" />
                  <span className="text-sm">{step}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default SkillTracker;