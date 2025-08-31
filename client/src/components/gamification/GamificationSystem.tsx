import React, { createContext, useContext, useState, useEffect } from 'react';
import { CelebrationModal } from './CelebrationModal';
import { useToast } from '@/hooks/use-toast';

// Gamification System Context and Logic
interface GamificationContextType {
  triggerAchievement: (achievement: any) => void;
  triggerLevelUp: (newLevel: number, previousLevel: number, starsEarned: number) => void;
  triggerStreak: (streakDays: number) => void;
  triggerCompletion: (activity: any, score: number, starsEarned: number) => void;
  triggerMastery: (topic: string, starsEarned: number) => void;
  calculateStarsForActivity: (activityResult: any) => number;
  checkForLevelUp: (currentStars: number, currentLevel: number) => { leveledUp: boolean; newLevel: number };
  checkForAchievements: (activityResult: any, childProgress: any) => any[];
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

export const useGamification = () => {
  const context = useContext(GamificationContext);
  if (!context) {
    throw new Error('useGamification must be used within a GamificationProvider');
  }
  return context;
};

interface GamificationProviderProps {
  children: React.ReactNode;
}

export const GamificationProvider: React.FC<GamificationProviderProps> = ({ children }) => {
  const { toast } = useToast();
  const [celebrationQueue, setCelebrationQueue] = useState<any[]>([]);
  const [currentCelebration, setCurrentCelebration] = useState<any>(null);

  // Level progression configuration
  const LEVEL_THRESHOLDS = [
    0,    // Level 1: 0 stars
    20,   // Level 2: 20 stars
    50,   // Level 3: 50 stars
    100,  // Level 4: 100 stars
    175,  // Level 5: 175 stars
    275,  // Level 6: 275 stars
    400,  // Level 7: 400 stars
    550,  // Level 8: 550 stars
    750,  // Level 9: 750 stars
    1000, // Level 10: 1000 stars
  ];

  // Process celebration queue
  useEffect(() => {
    if (celebrationQueue.length > 0 && !currentCelebration) {
      setCurrentCelebration(celebrationQueue[0]);
      setCelebrationQueue(prev => prev.slice(1));
    }
  }, [celebrationQueue, currentCelebration]);

  const calculateStarsForActivity = (activityResult: any): number => {
    let baseStars = 5; // Base stars for completing any activity
    
    // Score-based bonus (0-10 stars based on performance)
    if (activityResult.score && activityResult.score > 0) {
      const scoreBonus = Math.floor((activityResult.score / 100) * 10);
      baseStars += scoreBonus;
    }

    // Activity type bonuses
    switch (activityResult.type) {
      case 'hands_on':
        baseStars += 3; // Hands-on activities get bonus
        if (activityResult.safetyCompliance >= 90) baseStars += 2;
        break;
      case 'creative':
        baseStars += 3;
        if (activityResult.creativity_score >= 80) baseStars += 3;
        break;
      case 'outdoor':
        baseStars += 4; // Outdoor exploration bonus
        if (activityResult.nature_connection_score >= 80) baseStars += 3;
        break;
      case 'reading':
        baseStars += 2;
        if (activityResult.comprehensionScore >= 80) baseStars += 3;
        break;
      case 'quiz':
        if (activityResult.score >= 80) baseStars += 5; // Perfect score bonus
        break;
    }

    // Cultural sensitivity bonus
    if (activityResult.culturalSensitivity && activityResult.culturalSensitivity >= 80) {
      baseStars += 3;
    }

    // Time engagement bonus
    if (activityResult.timeSpentSeconds && activityResult.timeSpentSeconds >= 300) { // 5+ minutes
      baseStars += 1;
    }

    // Mastery level bonus
    if (activityResult.mastery === 'high') {
      baseStars += 5;
    } else if (activityResult.mastery === 'medium') {
      baseStars += 2;
    }

    return Math.min(baseStars, 30); // Cap at 30 stars per activity
  };

  const checkForLevelUp = (currentStars: number, currentLevel: number) => {
    let newLevel = currentLevel;
    
    // Find the highest level threshold the child has reached
    for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
      if (currentStars >= LEVEL_THRESHOLDS[i]) {
        newLevel = i + 1;
        break;
      }
    }

    return {
      leveledUp: newLevel > currentLevel,
      newLevel
    };
  };

  const checkForAchievements = (activityResult: any, childProgress: any): any[] => {
    const newAchievements = [];
    const now = new Date().toISOString();

    // First Activity Achievement
    if (childProgress.activitiesCompleted === 1) {
      newAchievements.push({
        id: `first-activity-${Date.now()}`,
        type: 'completion',
        category: 'milestone',
        title: 'Getting Started!',
        description: 'Completed your first learning activity',
        earnedAt: now,
        meta: { points: 10 }
      });
    }

    // Perfect Score Achievement
    if (activityResult.score >= 100) {
      newAchievements.push({
        id: `perfect-score-${Date.now()}`,
        type: 'mastery',
        category: activityResult.type || 'general',
        title: 'Perfect Score!',
        description: 'Achieved 100% on an activity',
        earnedAt: now,
        meta: { points: 15 }
      });
    }

    // Cultural Explorer Achievement
    if (activityResult.culturalSensitivity >= 90) {
      newAchievements.push({
        id: `cultural-explorer-${Date.now()}`,
        type: 'cultural',
        category: 'awareness',
        title: 'Cultural Explorer',
        description: 'Showed exceptional cultural awareness',
        earnedAt: now,
        meta: { points: 12 }
      });
    }

    // Creative Genius Achievement (for creative activities)
    if (activityResult.type === 'creative' && activityResult.creativity_score >= 90) {
      newAchievements.push({
        id: `creative-genius-${Date.now()}`,
        type: 'creativity',
        category: 'creative',
        title: 'Creative Genius',
        description: 'Outstanding creativity in an artistic activity',
        earnedAt: now,
        meta: { points: 18 }
      });
    }

    // Nature Explorer Achievement (for outdoor activities)
    if (activityResult.type === 'outdoor' && activityResult.nature_connection_score >= 85) {
      newAchievements.push({
        id: `nature-explorer-${Date.now()}`,
        type: 'outdoor',
        category: 'outdoor',
        title: 'Nature Explorer',
        description: 'Made amazing discoveries in nature',
        earnedAt: now,
        meta: { points: 15 }
      });
    }

    // Reading Champion Achievement
    if (activityResult.type === 'reading' && activityResult.comprehensionScore >= 90) {
      newAchievements.push({
        id: `reading-champion-${Date.now()}`,
        type: 'learning',
        category: 'reading',
        title: 'Reading Champion',
        description: 'Excellent reading comprehension skills',
        earnedAt: now,
        meta: { points: 12 }
      });
    }

    // Quiz Master Achievement
    if (activityResult.type === 'quiz' && activityResult.score >= 95 && activityResult.correctAnswers >= 5) {
      newAchievements.push({
        id: `quiz-master-${Date.now()}`,
        type: 'mastery',
        category: 'quiz',
        title: 'Quiz Master',
        description: 'Nearly perfect performance on a challenging quiz',
        earnedAt: now,
        meta: { points: 20 }
      });
    }

    // Safety First Achievement (for hands-on activities)
    if (activityResult.type === 'hands_on' && activityResult.safetyCompliance >= 95) {
      newAchievements.push({
        id: `safety-first-${Date.now()}`,
        type: 'collaboration',
        category: 'safety',
        title: 'Safety First!',
        description: 'Excellent attention to safety guidelines',
        earnedAt: now,
        meta: { points: 10 }
      });
    }

    // Milestone Achievements based on total activities
    const milestones = [5, 10, 25, 50, 100];
    if (milestones.includes(childProgress.activitiesCompleted)) {
      newAchievements.push({
        id: `milestone-${childProgress.activitiesCompleted}-${Date.now()}`,
        type: 'completion',
        category: 'milestone',
        title: `${childProgress.activitiesCompleted} Activities Complete!`,
        description: `Reached the ${childProgress.activitiesCompleted} activity milestone`,
        earnedAt: now,
        meta: { points: childProgress.activitiesCompleted }
      });
    }

    return newAchievements;
  };

  const triggerAchievement = (achievement: any) => {
    setCelebrationQueue(prev => [...prev, {
      type: 'achievement',
      title: 'Achievement Unlocked! 🏆',
      message: `You earned: ${achievement.title}`,
      achievement,
      starsEarned: achievement.meta?.points || 0
    }]);

    // Also show a toast for immediate feedback
    toast({
      title: "Achievement Unlocked! 🏆",
      description: achievement.title,
      duration: 3000,
    });
  };

  const triggerLevelUp = (newLevel: number, previousLevel: number, starsEarned: number) => {
    setCelebrationQueue(prev => [...prev, {
      type: 'level_up',
      title: 'Level Up! 🚀',
      message: `Congratulations! You've reached Level ${newLevel}!`,
      newLevel,
      previousLevel,
      starsEarned
    }]);

    toast({
      title: `Level Up! 🚀`,
      description: `Welcome to Level ${newLevel}!`,
      duration: 4000,
    });
  };

  const triggerStreak = (streakDays: number) => {
    const emoji = streakDays >= 7 ? '🔥' : (streakDays >= 3 ? '⭐' : '📚');
    
    setCelebrationQueue(prev => [...prev, {
      type: 'streak',
      title: `${streakDays} Day Streak! ${emoji}`,
      message: streakDays >= 7 ? 
        "You're on fire! Consistency is key to mastery!" :
        "Great job building a learning habit!",
      streakDays
    }]);

    toast({
      title: `${streakDays} Day Streak! ${emoji}`,
      description: "Keep the momentum going!",
      duration: 3000,
    });
  };

  const triggerCompletion = (activity: any, score: number, starsEarned: number) => {
    setCelebrationQueue(prev => [...prev, {
      type: 'completion',
      title: 'Activity Complete! ✨',
      message: `Great work on "${activity.title}"!`,
      completedActivity: {
        title: activity.title,
        score
      },
      starsEarned
    }]);
  };

  const triggerMastery = (topic: string, starsEarned: number) => {
    setCelebrationQueue(prev => [...prev, {
      type: 'mastery',
      title: 'Topic Mastered! 👑',
      message: `You've mastered ${topic} with excellence!`,
      starsEarned
    }]);

    toast({
      title: "Topic Mastered! 👑",
      description: `${topic} - Excellent work!`,
      duration: 4000,
    });
  };

  const value: GamificationContextType = {
    triggerAchievement,
    triggerLevelUp,
    triggerStreak,
    triggerCompletion,
    triggerMastery,
    calculateStarsForActivity,
    checkForLevelUp,
    checkForAchievements
  };

  return (
    <GamificationContext.Provider value={value}>
      {children}
      
      {/* Celebration Modal */}
      <CelebrationModal
        isOpen={!!currentCelebration}
        onClose={() => setCurrentCelebration(null)}
        celebrationData={currentCelebration || {}}
      />
    </GamificationContext.Provider>
  );
};