import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Star, 
  Trophy,
  Target,
  Sparkles,
  BookOpen,
  Play,
  Clock,
  Award,
  Globe,
  Calculator,
  FlaskConical,
  Heart,
  Users,
  Gamepad2,
  CheckCircle,
  ArrowRight,
  Settings,
  User
} from "lucide-react";

export default function StudentDashboard() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [currentChild, setCurrentChild] = useState<any>(null);

  // Simulated child data - in real app this would come from API
  useEffect(() => {
    if (user) {
      setCurrentChild({
        id: "demo-child-1",
        name: "Alex",
        age: 8,
        currentLevel: 12,
        totalStars: 147,
        streakDays: 5,
        avatarUrl: null,
        todayGoal: "Complete 3 activities",
        progressToday: 2
      });
    }
  }, [user]);

  const todayLessons = [
    {
      id: "math-fractions",
      title: "Pizza Fractions",
      subject: "Math",
      duration: 15,
      progress: 100,
      stars: 3,
      icon: <Calculator className="w-5 h-5" />,
      color: "bg-blue-500"
    },
    {
      id: "science-plants", 
      title: "How Plants Grow",
      subject: "Science",
      duration: 20,
      progress: 60,
      stars: 2,
      icon: <FlaskConical className="w-5 h-5" />,
      color: "bg-green-500"
    },
    {
      id: "reading-adventure",
      title: "Adventure Story",
      subject: "Reading",
      duration: 25,
      progress: 0,
      stars: 0,
      icon: <BookOpen className="w-5 h-5" />,
      color: "bg-purple-500"
    }
  ];

  const achievements = [
    { title: "Math Star", icon: "🌟", unlocked: true },
    { title: "Reading Hero", icon: "📚", unlocked: true },
    { title: "Science Explorer", icon: "🔬", unlocked: false },
    { title: "Creative Artist", icon: "🎨", unlocked: false }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10">
                <AvatarImage src={currentChild?.avatarUrl} />
                <AvatarFallback className="bg-purple-100 text-purple-700">
                  {currentChild?.name?.[0] || "S"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-xl font-bold text-gray-900" data-testid="student-welcome">
                  Welcome back, {currentChild?.name || "Student"}! 
                </h1>
                <p className="text-sm text-gray-500">Ready to learn something amazing?</p>
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/parent-login')}
              className="text-gray-500 hover:text-gray-700"
              data-testid="parent-login-button"
            >
              <User className="w-4 h-4 mr-1" />
              Parent Login
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Daily Progress */}
        <Card className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-1">Today's Goal</h2>
                <p className="text-purple-100">{currentChild?.todayGoal}</p>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-300" />
                    <span className="font-semibold">{currentChild?.totalStars}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-orange-300" />
                    <span className="font-semibold">Level {currentChild?.currentLevel}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-green-300" />
                    <span className="font-semibold">{currentChild?.streakDays} day streak</span>
                  </div>
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{currentChild?.progressToday}/3</div>
                <div className="text-sm text-purple-100">Activities done</div>
                <Progress 
                  value={(currentChild?.progressToday || 0) / 3 * 100} 
                  className="w-24 mt-2"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Today's Lessons */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Today's Lessons</h2>
            <Button 
              variant="outline" 
              onClick={() => setLocation('/student-lessons')}
              data-testid="view-all-lessons"
            >
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {todayLessons.map((lesson) => (
              <Card 
                key={lesson.id} 
                className={`cursor-pointer hover:shadow-lg transition-all duration-200 ${
                  lesson.progress === 100 ? 'ring-2 ring-green-200' : ''
                }`}
                onClick={() => setLocation(`/lessons/${lesson.id}`)}
                data-testid={`lesson-${lesson.id}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-10 h-10 rounded-lg ${lesson.color} flex items-center justify-center text-white`}>
                      {lesson.icon}
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(3)].map((_, i) => (
                        <Star 
                          key={i}
                          className={`w-4 h-4 ${
                            i < lesson.stars ? 'text-yellow-400 fill-current' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <CardTitle className="text-lg">{lesson.title}</CardTitle>
                    <p className="text-sm text-gray-500">{lesson.subject} • {lesson.duration} min</p>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Progress</span>
                    <span className="text-sm font-medium">{lesson.progress}%</span>
                  </div>
                  <Progress value={lesson.progress} className="h-2" />
                  
                  <div className="mt-4">
                    {lesson.progress === 100 ? (
                      <Button variant="outline" className="w-full" disabled>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Completed
                      </Button>
                    ) : lesson.progress > 0 ? (
                      <Button className="w-full">
                        <Play className="w-4 h-4 mr-2" />
                        Continue
                      </Button>
                    ) : (
                      <Button className="w-full">
                        <Play className="w-4 h-4 mr-2" />
                        Start Lesson
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-500" />
                Your Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {achievements.map((achievement, index) => (
                  <div 
                    key={index}
                    className={`p-3 rounded-lg border text-center ${
                      achievement.unlocked 
                        ? 'bg-yellow-50 border-yellow-200' 
                        : 'bg-gray-50 border-gray-200 opacity-50'
                    }`}
                  >
                    <div className="text-2xl mb-1">{achievement.icon}</div>
                    <div className="text-sm font-medium">{achievement.title}</div>
                  </div>
                ))}
              </div>
              <Button 
                variant="outline" 
                className="w-full mt-4"
                onClick={() => setLocation('/achievements')}
                data-testid="view-achievements"
              >
                View All Achievements
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" />
                Fun Activities
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => setLocation('/ai-chat')}
                data-testid="ai-tutor-button"
              >
                <Users className="w-4 h-4 mr-3" />
                Chat with AI Tutor
              </Button>
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => setLocation('/games')}
                data-testid="learning-games-button"
              >
                <Gamepad2 className="w-4 h-4 mr-3" />
                Learning Games
              </Button>
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => setLocation('/stories')}
                data-testid="interactive-stories-button"
              >
                <BookOpen className="w-4 h-4 mr-3" />
                Interactive Stories
              </Button>
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => setLocation('/world-explorer')}
                data-testid="world-explorer-button"
              >
                <Globe className="w-4 h-4 mr-3" />
                World Explorer
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}