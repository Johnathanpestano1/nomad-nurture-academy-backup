import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Trophy, 
  Star, 
  Flame, 
  Medal, 
  Target,
  Gift,
  Crown,
  Zap,
  Calendar,
  TrendingUp
} from "lucide-react";

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: "cultural" | "learning" | "exploration" | "milestone";
  rarity: "common" | "rare" | "epic" | "legendary";
  unlockedAt?: Date;
  isLocked: boolean;
  requirement: string;
  points: number;
}

interface GamificationPanelProps {
  childId: string;
  childName: string;
  totalPoints: number;
  currentStreak: number;
  level: number;
  experiencePoints: number;
  nextLevelXp: number;
}

export default function GamificationPanel({ 
  childId, 
  childName, 
  totalPoints, 
  currentStreak, 
  level, 
  experiencePoints, 
  nextLevelXp 
}: GamificationPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Mock achievements data - would come from API
  const achievements: Achievement[] = [
    {
      id: "market-explorer",
      title: "Market Explorer",
      description: "Completed your first market-based learning activity",
      icon: "🏪",
      category: "cultural",
      rarity: "common",
      unlockedAt: new Date(),
      isLocked: false,
      requirement: "Complete 1 market activity",
      points: 25
    },
    {
      id: "cultural-connection",
      title: "Cultural Connection",
      description: "Learned local greetings in 3 different languages",
      icon: "🌍",
      category: "cultural", 
      rarity: "rare",
      unlockedAt: new Date(),
      isLocked: false,
      requirement: "Learn greetings in 3 languages",
      points: 50
    },
    {
      id: "geography-expert",
      title: "Geography Expert", 
      description: "Completed 10 geography-focused activities",
      icon: "🗺️",
      category: "learning",
      rarity: "epic",
      unlockedAt: new Date(),
      isLocked: false,
      requirement: "Complete 10 geography activities",
      points: 100
    },
    {
      id: "streak-warrior",
      title: "Streak Warrior",
      description: "Maintained a 30-day learning streak",
      icon: "🔥",
      category: "milestone",
      rarity: "legendary",
      unlockedAt: undefined,
      isLocked: true,
      requirement: "30-day learning streak",
      points: 200
    },
    {
      id: "ecosystem-scientist",
      title: "Ecosystem Scientist",
      description: "Studied ecosystems in 3 different countries",
      icon: "🔬",
      category: "exploration",
      rarity: "epic", 
      unlockedAt: undefined,
      isLocked: true,
      requirement: "Study ecosystems in 3 countries",
      points: 150
    },
    {
      id: "temple-visitor",
      title: "Temple Visitor",
      description: "Respectfully visited temples in Southeast Asia",
      icon: "⛩️",
      category: "cultural",
      rarity: "rare",
      unlockedAt: new Date(),
      isLocked: false,
      requirement: "Visit temples respectfully",
      points: 75
    }
  ];

  const getRarityColor = (rarity: Achievement['rarity']) => {
    switch (rarity) {
      case "common": return "bg-gray-100 text-gray-800 border-gray-300";
      case "rare": return "bg-blue-100 text-blue-800 border-blue-300";
      case "epic": return "bg-purple-100 text-purple-800 border-purple-300";
      case "legendary": return "bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-yellow-500";
    }
  };

  const getCategoryIcon = (category: Achievement['category']) => {
    switch (category) {
      case "cultural": return <Crown className="h-4 w-4" />;
      case "learning": return <Star className="h-4 w-4" />;
      case "exploration": return <Target className="h-4 w-4" />;
      case "milestone": return <Trophy className="h-4 w-4" />;
    }
  };

  const unlockedAchievements = achievements.filter(a => !a.isLocked);
  const lockedAchievements = achievements.filter(a => a.isLocked);
  const progressPercentage = (experiencePoints / nextLevelXp) * 100;

  return (
    <div className="space-y-6">
      {/* Level & Progress Card */}
      <Card className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-amber-100 dark:bg-amber-900/50 rounded-full">
                <Crown className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <CardTitle className="text-xl text-amber-800 dark:text-amber-200">
                  Level {level} Explorer
                </CardTitle>
                <CardDescription className="text-amber-600 dark:text-amber-300">
                  {childName}'s Adventure Progress
                </CardDescription>
              </div>
            </div>
            <Badge variant="secondary" className="bg-amber-100 text-amber-800" data-testid="badge-total-points">
              <Star className="h-3 w-3 mr-1" />
              {totalPoints} pts
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Progress to Level {level + 1}</span>
                <span className="text-sm text-gray-600">{experiencePoints}/{nextLevelXp} XP</span>
              </div>
              <Progress value={progressPercentage} className="h-2" data-testid="progress-level" />
            </div>
            
            {/* Streak Display */}
            <div className="flex items-center gap-4 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-600" />
                <span className="font-bold text-orange-800 dark:text-orange-200" data-testid="text-streak-days">
                  {currentStreak} day streak
                </span>
              </div>
              {currentStreak > 0 && (
                <Badge variant="outline" className="bg-orange-100 text-orange-800">
                  Keep it going! 🔥
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievements Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Adventure Badges
          </CardTitle>
          <CardDescription>
            Earn badges by completing activities and reaching milestones
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="unlocked" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="unlocked" data-testid="tab-unlocked-badges">
                Earned ({unlockedAchievements.length})
              </TabsTrigger>
              <TabsTrigger value="locked" data-testid="tab-locked-badges">
                To Unlock ({lockedAchievements.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="unlocked" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {unlockedAchievements.map((achievement) => (
                  <Card 
                    key={achievement.id} 
                    className="border-2 hover:shadow-md transition-all"
                    data-testid={`card-achievement-${achievement.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="text-2xl">{achievement.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-sm">{achievement.title}</h4>
                            <Badge 
                              className={`text-xs ${getRarityColor(achievement.rarity)}`}
                              data-testid={`badge-rarity-${achievement.rarity}`}
                            >
                              {achievement.rarity}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                            {achievement.description}
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1">
                              {getCategoryIcon(achievement.category)}
                              <span className="text-xs capitalize">{achievement.category}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              <Star className="h-3 w-3 mr-1" />
                              {achievement.points}
                            </Badge>
                          </div>
                          {achievement.unlockedAt && (
                            <div className="text-xs text-green-600 mt-2">
                              Unlocked {achievement.unlockedAt.toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="locked" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {lockedAchievements.map((achievement) => (
                  <Card 
                    key={achievement.id} 
                    className="border-2 opacity-60 hover:opacity-80 transition-all"
                    data-testid={`card-locked-achievement-${achievement.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="text-2xl grayscale">{achievement.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-sm">{achievement.title}</h4>
                            <Badge 
                              className={`text-xs ${getRarityColor(achievement.rarity)}`}
                              data-testid={`badge-locked-rarity-${achievement.rarity}`}
                            >
                              {achievement.rarity}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                            {achievement.description}
                          </p>
                          <div className="text-xs text-amber-600 font-medium mb-2">
                            🔒 {achievement.requirement}
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1">
                              {getCategoryIcon(achievement.category)}
                              <span className="text-xs capitalize">{achievement.category}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              <Star className="h-3 w-3 mr-1" />
                              {achievement.points}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Trophy className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-yellow-600" data-testid="stat-badges-earned">
              {unlockedAchievements.length}
            </div>
            <div className="text-xs text-gray-600">Badges Earned</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-600" data-testid="stat-current-level">
              {level}
            </div>
            <div className="text-xs text-gray-600">Current Level</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <Flame className="h-8 w-8 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-orange-600" data-testid="stat-best-streak">
              {Math.max(currentStreak, 12)}
            </div>
            <div className="text-xs text-gray-600">Best Streak</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <Calendar className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-600" data-testid="stat-active-days">
              {Math.floor(Math.random() * 30) + 15}
            </div>
            <div className="text-xs text-gray-600">Active Days</div>
          </CardContent>
        </Card>
      </div>

      {/* Motivation Section */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/50 rounded-full">
              <Zap className="h-6 w-6 text-purple-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-purple-800 dark:text-purple-200 mb-1">
                You're doing amazing, {childName}! 
              </h3>
              <p className="text-sm text-purple-600 dark:text-purple-300">
                Complete one more activity today to keep your streak going and unlock new badges! 🌟
              </p>
            </div>
            <Button variant="outline" size="sm" className="bg-purple-100 border-purple-300 text-purple-800">
              <Gift className="h-4 w-4 mr-2" />
              View Rewards
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}