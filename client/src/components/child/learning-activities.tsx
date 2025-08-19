import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calculator, 
  BookOpen, 
  Microscope, 
  Globe, 
  Palette, 
  MessageCircle,
  Star
} from "lucide-react";

export default function LearningActivities() {
  const activities = [
    {
      title: "Number Detective",
      description: "Solve puzzles with numbers from around the world!",
      icon: Calculator,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      buttonColor: "bg-blue-600 hover:bg-blue-700",
      progress: 2,
      maxProgress: 3,
      stars: 10,
      testId: "activity-math"
    },
    {
      title: "Story Adventure",
      description: "Read amazing stories from different countries!",
      icon: BookOpen,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      buttonColor: "bg-green-600 hover:bg-green-700",
      progress: 3,
      maxProgress: 3,
      stars: 15,
      testId: "activity-reading"
    },
    {
      title: "Ocean Explorer",
      description: "Discover sea creatures and underwater wonders!",
      icon: Microscope,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      buttonColor: "bg-purple-600 hover:bg-purple-700",
      progress: 1,
      maxProgress: 3,
      stars: 20,
      isNew: true,
      testId: "activity-science"
    },
    {
      title: "World Traveler",
      description: "Learn about countries and cultures worldwide!",
      icon: Globe,
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
      buttonColor: "bg-orange-600 hover:bg-orange-700",
      progress: 1,
      maxProgress: 3,
      stars: 12,
      testId: "activity-geography"
    },
    {
      title: "Art Master",
      description: "Create beautiful art inspired by your travels!",
      icon: Palette,
      iconBg: "bg-pink-100",
      iconColor: "text-pink-600",
      buttonColor: "bg-pink-600 hover:bg-pink-700",
      progress: 2,
      maxProgress: 3,
      stars: 8,
      testId: "activity-art"
    },
    {
      title: "Language Fun",
      description: "Learn to say \"hello\" in 20 different languages!",
      icon: MessageCircle,
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
      buttonColor: "bg-indigo-600 hover:bg-indigo-700",
      progress: 3,
      maxProgress: 3,
      stars: 18,
      testId: "activity-language"
    }
  ];

  return (
    <div>
      {/* Learning Path Progress */}
      <Card className="mb-8 bg-gradient-to-br from-sunny to-orange-300 text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-nunito font-bold text-xl" data-testid="text-journey-title">Your Learning Journey</h3>
            <div className="flex items-center space-x-2">
              <div className="flex space-x-1">
                {[1, 2, 3].map((star) => (
                  <Star key={star} className="w-4 h-4 fill-current" />
                ))}
                {[4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 text-white/50" />
                ))}
              </div>
              <span className="text-sm" data-testid="text-current-level">Level 3</span>
            </div>
          </div>
          
          {/* Progress Path */}
          <div className="flex items-center space-x-4 overflow-x-auto pb-4">
            <div className="flex-shrink-0 text-center">
              <div className="w-16 h-16 bg-mint rounded-full flex items-center justify-center mb-2 shadow-lg">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <p className="text-sm font-medium" data-testid="text-path-math">Math Fun</p>
            </div>
            <div className="w-8 h-1 bg-mint rounded-full"></div>
            <div className="flex-shrink-0 text-center">
              <div className="w-16 h-16 bg-mint rounded-full flex items-center justify-center mb-2 shadow-lg">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <p className="text-sm font-medium" data-testid="text-path-reading">Reading Quest</p>
            </div>
            <div className="w-8 h-1 bg-mint rounded-full"></div>
            <div className="flex-shrink-0 text-center">
              <div className="w-16 h-16 bg-coral rounded-full flex items-center justify-center mb-2 shadow-lg animate-pulse">
                <Microscope className="w-8 h-8 text-white" />
              </div>
              <p className="text-sm font-medium" data-testid="text-path-science">Science Lab</p>
            </div>
            <div className="w-8 h-1 bg-gray-300 rounded-full"></div>
            <div className="flex-shrink-0 text-center">
              <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center mb-2">
                <Globe className="w-8 h-8 text-gray-500" />
              </div>
              <p className="text-sm font-medium text-gray-500" data-testid="text-path-world">World Explorer</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Learning Activities Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activities.map((activity, index) => (
          <Card key={index} className="hover:shadow-xl transition-shadow cursor-pointer relative">
            {activity.isNew && (
              <div className="absolute -top-3 -right-3 bg-coral text-white px-3 py-1 rounded-full text-xs font-bold z-10">
                NEW!
              </div>
            )}
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${activity.iconBg} rounded-xl flex items-center justify-center`}>
                  <activity.icon className={`${activity.iconColor} w-6 h-6`} />
                </div>
                <Badge className="bg-mint hover:bg-mint text-white" data-testid={`${activity.testId}-stars`}>
                  +{activity.stars} ⭐
                </Badge>
              </div>
              
              <h3 className="font-nunito font-bold text-lg mb-2" data-testid={`${activity.testId}-title`}>
                {activity.title}
              </h3>
              <p className="text-gray-600 mb-4" data-testid={`${activity.testId}-description`}>
                {activity.description}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {Array.from({ length: activity.maxProgress }, (_, i) => (
                    <div
                      key={i}
                      className={`w-3 h-3 rounded-full ${
                        i < activity.progress ? activity.iconColor.replace('text-', 'bg-') : 'bg-gray-300'
                      }`}
                      data-testid={`${activity.testId}-progress-${i}`}
                    />
                  ))}
                </div>
                <Button 
                  className={`${activity.buttonColor} text-white`}
                  data-testid={`${activity.testId}-button`}
                >
                  {activity.progress === activity.maxProgress ? 'Review!' : 
                   activity.progress > 0 ? 'Continue!' : 'Start!'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
  );
}
