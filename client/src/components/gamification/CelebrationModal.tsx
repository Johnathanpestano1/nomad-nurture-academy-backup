import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AchievementBadge } from './AchievementBadge';
import { 
  Trophy, 
  Star, 
  Sparkles, 
  PartyPopper, 
  Gift, 
  ArrowUp,
  Zap
} from 'lucide-react';

interface CelebrationData {
  type: 'achievement' | 'level_up' | 'streak' | 'completion' | 'mastery';
  title: string;
  message: string;
  starsEarned?: number;
  newLevel?: number;
  previousLevel?: number;
  streakDays?: number;
  achievement?: {
    id: string;
    type: string;
    category: string;
    title: string;
    description?: string;
    iconUrl?: string;
    earnedAt: string;
    meta?: any;
  };
  completedActivity?: {
    title: string;
    score: number;
  };
}

interface CelebrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  celebrationData: CelebrationData;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  isOpen,
  onClose,
  celebrationData
}) => {
  const [showConfetti, setShowConfetti] = useState(false);
  const [animationPhase, setAnimationPhase] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true);
      
      // Animation sequence
      const timer1 = setTimeout(() => setAnimationPhase(1), 200);
      const timer2 = setTimeout(() => setAnimationPhase(2), 800);
      const timer3 = setTimeout(() => setAnimationPhase(3), 1500);
      
      // Auto-close for simple celebrations
      if (celebrationData.type === 'completion') {
        const autoClose = setTimeout(() => onClose(), 3000);
        return () => clearTimeout(autoClose);
      }
      
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
      };
    } else {
      setShowConfetti(false);
      setAnimationPhase(0);
    }
  }, [isOpen, celebrationData.type, onClose]);

  const getCelebrationIcon = () => {
    switch (celebrationData.type) {
      case 'achievement':
        return <Trophy className="w-16 h-16 text-yellow-500" />;
      case 'level_up':
        return <ArrowUp className="w-16 h-16 text-green-500" />;
      case 'streak':
        return <Zap className="w-16 h-16 text-orange-500" />;
      case 'completion':
        return <Star className="w-16 h-16 text-blue-500" />;
      case 'mastery':
        return <Gift className="w-16 h-16 text-purple-500" />;
      default:
        return <PartyPopper className="w-16 h-16 text-pink-500" />;
    }
  };

  const getCelebrationColor = () => {
    switch (celebrationData.type) {
      case 'achievement': return 'from-yellow-400 to-orange-400';
      case 'level_up': return 'from-green-400 to-emerald-400';
      case 'streak': return 'from-orange-400 to-red-400';
      case 'completion': return 'from-blue-400 to-indigo-400';
      case 'mastery': return 'from-purple-400 to-pink-400';
      default: return 'from-pink-400 to-red-400';
    }
  };

  const getEmojis = () => {
    switch (celebrationData.type) {
      case 'achievement': return ['🏆', '⭐', '🎉', '👏', '🌟'];
      case 'level_up': return ['🚀', '⬆️', '🎊', '🌟', '💫'];
      case 'streak': return ['🔥', '⚡', '💪', '🎯', '📚'];
      case 'completion': return ['✅', '🎯', '👍', '🌟', '🎉'];
      case 'mastery': return ['🧠', '💎', '👑', '⭐', '🏆'];
      default: return ['🎉', '🎊', '⭐', '🌟', '✨'];
    }
  };

  return (
    <>
      {/* Confetti Effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className={`absolute text-2xl animate-bounce`}
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            >
              {getEmojis()[Math.floor(Math.random() * getEmojis().length)]}
            </div>
          ))}
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent 
          className={`max-w-md mx-auto bg-gradient-to-br ${getCelebrationColor()} text-white border-none shadow-2xl`}
          data-testid="celebration-modal"
        >
          <DialogHeader className="text-center space-y-4">
            {/* Main Icon with Animation */}
            <div 
              className={`mx-auto transition-all duration-500 ${
                animationPhase >= 1 ? 'scale-100 rotate-0' : 'scale-0 rotate-45'
              }`}
            >
              {getCelebrationIcon()}
            </div>

            {/* Title */}
            <DialogTitle 
              className={`text-3xl font-bold text-center transition-all duration-700 ${
                animationPhase >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              {celebrationData.title}
            </DialogTitle>

            {/* Message */}
            <p 
              className={`text-lg text-center transition-all duration-700 delay-200 ${
                animationPhase >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              {celebrationData.message}
            </p>
          </DialogHeader>

          {/* Content based on celebration type */}
          <div 
            className={`space-y-6 transition-all duration-700 delay-400 ${
              animationPhase >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {/* Level Up Details */}
            {celebrationData.type === 'level_up' && celebrationData.newLevel && (
              <div className="text-center space-y-4">
                <div className="flex items-center justify-center gap-4">
                  <Badge className="bg-white/20 text-white text-lg px-4 py-2">
                    Level {celebrationData.previousLevel}
                  </Badge>
                  <ArrowUp className="w-6 h-6" />
                  <Badge className="bg-white text-gray-800 text-lg px-4 py-2 shadow-lg">
                    Level {celebrationData.newLevel}
                  </Badge>
                </div>
                
                {celebrationData.starsEarned && (
                  <div className="flex items-center justify-center gap-2">
                    <Star className="w-5 h-5 text-yellow-200" />
                    <span className="font-semibold">+{celebrationData.starsEarned} stars earned!</span>
                  </div>
                )}
              </div>
            )}

            {/* Achievement Details */}
            {celebrationData.type === 'achievement' && celebrationData.achievement && (
              <div className="flex justify-center">
                <AchievementBadge
                  achievement={celebrationData.achievement}
                  size="large"
                  showDetails={true}
                  isNew={true}
                />
              </div>
            )}

            {/* Streak Details */}
            {celebrationData.type === 'streak' && celebrationData.streakDays && (
              <div className="text-center">
                <div className="text-6xl mb-2">
                  {celebrationData.streakDays >= 7 ? '🔥' : '⭐'}
                </div>
                <div className="text-2xl font-bold">
                  {celebrationData.streakDays} Day Streak!
                </div>
                <p className="text-white/80 mt-2">
                  Consistency is the key to mastery!
                </p>
              </div>
            )}

            {/* Activity Completion Details */}
            {celebrationData.type === 'completion' && celebrationData.completedActivity && (
              <div className="text-center space-y-3">
                <h3 className="font-semibold text-lg">
                  "{celebrationData.completedActivity.title}" Complete!
                </h3>
                
                {celebrationData.completedActivity.score && (
                  <div className="flex items-center justify-center gap-2">
                    <Star className="w-5 h-5 text-yellow-200" />
                    <span className="font-bold text-xl">
                      {Math.round(celebrationData.completedActivity.score)}%
                    </span>
                  </div>
                )}

                {celebrationData.starsEarned && (
                  <Badge className="bg-white/20 text-white px-3 py-1">
                    +{celebrationData.starsEarned} stars
                  </Badge>
                )}
              </div>
            )}

            {/* Mastery Details */}
            {celebrationData.type === 'mastery' && (
              <div className="text-center space-y-3">
                <div className="text-5xl">👑</div>
                <p className="text-lg">
                  You've mastered this topic with excellence!
                </p>
                {celebrationData.starsEarned && (
                  <Badge className="bg-white/20 text-white px-4 py-2">
                    Bonus: +{celebrationData.starsEarned} stars
                  </Badge>
                )}
              </div>
            )}

            {/* Action Button */}
            <div className="flex justify-center pt-4">
              <Button
                onClick={onClose}
                className="bg-white text-gray-800 hover:bg-gray-100 px-8 py-2 font-semibold"
                data-testid="button-continue-learning"
              >
                {celebrationData.type === 'level_up' ? 'Explore New Challenges!' :
                 celebrationData.type === 'achievement' ? 'Keep Learning!' :
                 celebrationData.type === 'streak' ? 'Continue Streak!' :
                 'Continue Learning!'}
              </Button>
            </div>

            {/* Encouraging Message */}
            <div className="text-center text-sm text-white/80 italic">
              {celebrationData.type === 'level_up' && "New adventures await at your new level!"}
              {celebrationData.type === 'achievement' && "Every achievement brings you closer to mastery!"}
              {celebrationData.type === 'streak' && "Building habits leads to extraordinary results!"}
              {celebrationData.type === 'completion' && "Great work! Every activity makes you stronger!"}
              {celebrationData.type === 'mastery' && "Excellence is a habit, and you're building it daily!"}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};