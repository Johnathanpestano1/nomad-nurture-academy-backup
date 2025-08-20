import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Star, Medal, Award, Target, Zap, Heart, Globe, BookOpen, Users } from 'lucide-react';

interface AchievementBadgeProps {
  achievement: {
    id: string;
    type: string;
    category: string;
    title: string;
    description?: string;
    iconUrl?: string;
    earnedAt: string;
    meta?: {
      points?: number;
      level?: number;
      streak?: number;
      culturalContext?: string;
    };
  };
  size?: 'small' | 'medium' | 'large';
  showDetails?: boolean;
  isNew?: boolean;
  onClick?: () => void;
}

export const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  achievement,
  size = 'medium',
  showDetails = true,
  isNew = false,
  onClick
}) => {
  const getAchievementIcon = () => {
    // Map achievement types to icons
    switch (achievement.type) {
      case 'completion': return <Trophy className="w-full h-full text-yellow-500" />;
      case 'streak': return <Zap className="w-full h-full text-orange-500" />;
      case 'mastery': return <Star className="w-full h-full text-purple-500" />;
      case 'cultural': return <Globe className="w-full h-full text-green-500" />;
      case 'collaboration': return <Users className="w-full h-full text-blue-500" />;
      case 'creativity': return <Heart className="w-full h-full text-pink-500" />;
      case 'learning': return <BookOpen className="w-full h-full text-indigo-500" />;
      case 'challenge': return <Target className="w-full h-full text-red-500" />;
      default: return <Medal className="w-full h-full text-gray-500" />;
    }
  };

  const getCategoryColor = () => {
    switch (achievement.category) {
      case 'reading': return 'bg-blue-100 text-blue-700';
      case 'math': return 'bg-green-100 text-green-700';
      case 'science': return 'bg-purple-100 text-purple-700';
      case 'creativity': return 'bg-pink-100 text-pink-700';
      case 'outdoor': return 'bg-emerald-100 text-emerald-700';
      case 'cultural': return 'bg-amber-100 text-amber-700';
      case 'nutrition': return 'bg-lime-100 text-lime-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const sizeClasses = {
    small: {
      container: 'w-16 h-20',
      icon: 'w-8 h-8',
      title: 'text-xs',
      card: 'p-2'
    },
    medium: {
      container: 'w-24 h-28',
      icon: 'w-12 h-12',
      title: 'text-sm',
      card: 'p-3'
    },
    large: {
      container: 'w-32 h-40',
      icon: 'w-16 h-16',
      title: 'text-base',
      card: 'p-4'
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div 
      className={`relative ${sizeClasses[size].container} ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
      data-testid={`achievement-badge-${achievement.id}`}
    >
      {/* New Badge Indicator */}
      {isNew && (
        <div className="absolute -top-2 -right-2 z-10">
          <Badge className="bg-red-500 text-white text-xs animate-pulse">
            NEW!
          </Badge>
        </div>
      )}

      <Card className={`h-full transition-all duration-200 hover:scale-105 hover:shadow-lg ${
        isNew ? 'ring-2 ring-yellow-400 ring-offset-2' : ''
      }`}>
        <CardContent className={`${sizeClasses[size].card} h-full flex flex-col items-center justify-center text-center`}>
          {/* Achievement Icon */}
          <div className={`${sizeClasses[size].icon} mb-2 relative`}>
            {achievement.iconUrl ? (
              <img
                src={achievement.iconUrl}
                alt={achievement.title}
                className="w-full h-full object-contain"
              />
            ) : (
              getAchievementIcon()
            )}
            
            {/* Points Badge */}
            {achievement.meta?.points && size !== 'small' && (
              <div className="absolute -bottom-1 -right-1 bg-yellow-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {achievement.meta.points}
              </div>
            )}
          </div>

          {/* Achievement Title */}
          <h4 className={`font-semibold ${sizeClasses[size].title} text-gray-800 leading-tight`}>
            {achievement.title}
          </h4>

          {/* Category Badge */}
          {showDetails && size !== 'small' && (
            <Badge className={`mt-1 text-xs ${getCategoryColor()}`}>
              {achievement.category}
            </Badge>
          )}

          {/* Earned Date */}
          {showDetails && size === 'large' && (
            <p className="text-xs text-gray-500 mt-1">
              Earned {formatDate(achievement.earnedAt)}
            </p>
          )}

          {/* Cultural Context */}
          {achievement.meta?.culturalContext && size === 'large' && (
            <div className="mt-2 flex items-center gap-1">
              <Globe className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-500">
                {achievement.meta.culturalContext}
              </span>
            </div>
          )}

          {/* Streak Indicator */}
          {achievement.meta?.streak && achievement.meta.streak > 1 && (
            <div className="mt-1 flex items-center gap-1">
              <Zap className="w-3 h-3 text-orange-500" />
              <span className="text-xs font-bold text-orange-600">
                {achievement.meta.streak} day streak!
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};