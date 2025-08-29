import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { 
  BookOpen, 
  Clock, 
  Star,
  Play,
  CheckCircle,
  ArrowLeft,
  Search,
  Filter,
  Users,
  Target,
  Brain
} from "lucide-react";
import { useLocation } from "wouter";

interface Lesson {
  id: string;
  title: string;
  subject: string;
  duration: number;
  difficulty: number;
  progress: number;
  stars: number;
  color: string;
  icon: JSX.Element;
  description: string;
  category: 'active' | 'upcoming' | 'completed';
}

export default function StudentLessons() {
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<'all' | 'active' | 'upcoming' | 'completed'>('all');

  // Sample lesson data - In real app, this would come from API
  const allLessons: Lesson[] = [
    {
      id: "lesson-1",
      title: "World Weather Patterns",
      subject: "Science",
      duration: 25,
      difficulty: 2,
      progress: 75,
      stars: 2,
      color: "bg-blue-500",
      icon: <Brain className="w-5 h-5" />,
      description: "Explore how weather changes around the world",
      category: "active"
    },
    {
      id: "lesson-2", 
      title: "Ancient Egyptian Culture",
      subject: "History",
      duration: 30,
      difficulty: 3,
      progress: 100,
      stars: 3,
      color: "bg-amber-500",
      icon: <BookOpen className="w-5 h-5" />,
      description: "Discover the fascinating world of ancient Egypt",
      category: "completed"
    },
    {
      id: "lesson-3",
      title: "Basic Multiplication",
      subject: "Math",
      duration: 20,
      difficulty: 2,
      progress: 40,
      stars: 1,
      color: "bg-green-500",
      icon: <Target className="w-5 h-5" />,
      description: "Master multiplication tables 1-10",
      category: "active"
    },
    {
      id: "lesson-4",
      title: "Creative Writing Workshop",
      subject: "English",
      duration: 35,
      difficulty: 3,
      progress: 0,
      stars: 0,
      color: "bg-purple-500",
      icon: <BookOpen className="w-5 h-5" />,
      description: "Write your own adventure story",
      category: "upcoming"
    },
    {
      id: "lesson-5",
      title: "Ocean Ecosystems",
      subject: "Science",
      duration: 40,
      difficulty: 4,
      progress: 0,
      stars: 0,
      color: "bg-blue-600",
      icon: <Brain className="w-5 h-5" />,
      description: "Explore life in the ocean depths",
      category: "upcoming"
    },
    {
      id: "lesson-6",
      title: "Geometry Shapes",
      subject: "Math", 
      duration: 25,
      difficulty: 2,
      progress: 100,
      stars: 3,
      color: "bg-green-600",
      icon: <Target className="w-5 h-5" />,
      description: "Identify and create different shapes",
      category: "completed"
    }
  ];

  // Filter lessons based on search and category
  const filteredLessons = allLessons.filter(lesson => {
    const matchesSearch = lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         lesson.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || lesson.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const activeLessons = filteredLessons.filter(l => l.category === 'active');
  const upcomingLessons = filteredLessons.filter(l => l.category === 'upcoming');
  const completedLessons = filteredLessons.filter(l => l.category === 'completed');

  const handleLessonClick = (lessonId: string) => {
    setLocation(`/lessons/${lessonId}`);
  };

  const renderLessonCard = (lesson: Lesson) => (
    <Card 
      key={lesson.id}
      className={`cursor-pointer hover:shadow-lg transition-all duration-200 ${
        lesson.progress === 100 ? 'ring-2 ring-green-200' : ''
      }`}
      onClick={() => handleLessonClick(lesson.id)}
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
          <p className="text-sm text-gray-600 mt-1">{lesson.description}</p>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Progress</span>
          <span className="text-sm font-medium">{lesson.progress}%</span>
        </div>
        <Progress value={lesson.progress} className="h-2 mb-4" />
        
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-xs">
            Difficulty: {lesson.difficulty}/5
          </Badge>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            {lesson.duration}m
          </div>
        </div>
        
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
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              onClick={() => setLocation('/dashboard')}
              data-testid="back-to-dashboard"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">All Your Lessons</h1>
              <p className="text-gray-600">Continue learning at your own pace</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-2xl">📚</span>
            <span className="font-bold text-lg text-primary-purple">Learning Hub</span>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg p-6 mb-8 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search lessons by title or subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="search-lessons"
              />
            </div>
            <div className="flex gap-2">
              {(['all', 'active', 'upcoming', 'completed'] as const).map((category) => (
                <Button
                  key={category}
                  variant={filterCategory === category ? "default" : "outline"}
                  onClick={() => setFilterCategory(category)}
                  className="capitalize"
                  data-testid={`filter-${category}`}
                >
                  {category === 'all' ? 'All Lessons' : category}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Lessons</p>
                  <p className="text-2xl font-bold">{allLessons.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold">{completedLessons.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Play className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">In Progress</p>
                  <p className="text-2xl font-bold">{activeLessons.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Star className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Stars Earned</p>
                  <p className="text-2xl font-bold">{allLessons.reduce((sum, l) => sum + l.stars, 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Lessons Sections */}
        {filterCategory === 'all' || filterCategory === 'active' ? (
          activeLessons.length > 0 && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Continue Learning</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeLessons.map(renderLessonCard)}
              </div>
            </div>
          )
        ) : null}

        {filterCategory === 'all' || filterCategory === 'upcoming' ? (
          upcomingLessons.length > 0 && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Up Next</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcomingLessons.map(renderLessonCard)}
              </div>
            </div>
          )
        ) : null}

        {filterCategory === 'all' || filterCategory === 'completed' ? (
          completedLessons.length > 0 && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Completed Lessons</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {completedLessons.map(renderLessonCard)}
              </div>
            </div>
          )
        ) : null}

        {filteredLessons.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-600 mb-2">No lessons found</h3>
            <p className="text-gray-500">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}