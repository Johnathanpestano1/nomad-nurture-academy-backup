import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Users, Clock, TrendingUp } from "lucide-react";

export default function ForumCategories() {
  const { data: categories, isLoading } = useQuery({
    queryKey: ["/api/forum-categories"],
  });

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 gap-6">
        {Array.from({ length: 6 }, (_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const defaultCategories = categories || [
    {
      id: '1',
      name: '🌏 Asia Pacific Families',
      description: 'Connect with families currently traveling through Asia',
      memberCount: 247,
      postCount: 12,
      emoji: '🌏'
    },
    {
      id: '2', 
      name: '📚 Curriculum Discussions',
      description: 'Share tips and strategies for global education',
      memberCount: 1842,
      postCount: 28,
      emoji: '📚'
    },
    {
      id: '3',
      name: '🏠 Slow Travel & Long Stays',
      description: 'For families preferring longer location stays',
      memberCount: 892,
      postCount: 7,
      emoji: '🏠'
    },
    {
      id: '4',
      name: '🎒 Travel Tips & Safety',
      description: 'Practical advice for traveling with children',
      memberCount: 2156,
      postCount: 35,
      emoji: '🎒'
    },
    {
      id: '5',
      name: '🌍 Europe Explorers',
      description: 'Families currently exploring European destinations',
      memberCount: 543,
      postCount: 18,
      emoji: '🌍'
    },
    {
      id: '6',
      name: '🎨 Creative Learning',
      description: 'Art, music, and creative projects while traveling',
      memberCount: 678,
      postCount: 15,
      emoji: '🎨'
    }
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="font-nunito font-bold text-2xl mb-2" data-testid="text-forums-title">
            Discussion Forums
          </h3>
          <p className="text-gray-600" data-testid="text-forums-subtitle">
            Connect with other worldschooling families around the globe
          </p>
        </div>
        <Button className="bg-coral hover:bg-red-600 text-white" data-testid="button-create-forum">
          <MessageCircle className="w-4 h-4 mr-2" />
          New Discussion
        </Button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {defaultCategories.map((category, index) => (
          <Card key={category.id} className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-coral/20">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-3">
                    <span className="text-2xl" data-testid={`category-${index}-emoji`}>
                      {category.emoji}
                    </span>
                    <h4 className="font-nunito font-bold text-lg" data-testid={`category-${index}-name`}>
                      {category.name}
                    </h4>
                  </div>
                  <p className="text-gray-600 mb-4" data-testid={`category-${index}-description`}>
                    {category.description}
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4" />
                      <span data-testid={`category-${index}-members`}>
                        {category.memberCount.toLocaleString()} members
                      </span>
                    </div>
                    <span>•</span>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span data-testid={`category-${index}-posts`}>
                        {category.postCount} new posts today
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {category.postCount > 20 && (
                    <Badge className="bg-sunshine-yellow text-orange-800 hover:bg-sunshine-yellow font-semibold" data-testid={`category-${index}-trending`}>
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Trending
                    </Badge>
                  )}
                  {category.memberCount > 1000 && (
                    <Badge variant="secondary" data-testid={`category-${index}-popular`}>
                      Popular
                    </Badge>
                  )}
                </div>
                <Button 
                  className="bg-coral hover:bg-red-600 text-white"
                  size="sm"
                  data-testid={`category-${index}-join`}
                >
                  Join
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card className="mt-8">
        <CardContent className="p-6">
          <h4 className="font-nunito font-bold text-lg mb-4" data-testid="text-recent-activity-title">
            Recent Activity
          </h4>
          <div className="space-y-4">
            {[
              {
                user: 'Sarah M.',
                action: 'posted in',
                category: 'Asia Pacific Families',
                title: 'Best kid-friendly temples in Bangkok?',
                time: '2 hours ago',
                avatar: 'S',
                color: 'bg-coral'
              },
              {
                user: 'Mike L.',
                action: 'replied to',
                category: 'Curriculum Discussions', 
                title: 'Math apps that work offline?',
                time: '4 hours ago',
                avatar: 'M',
                color: 'bg-turquoise'
              },
              {
                user: 'Emma K.',
                action: 'started',
                category: 'Travel Tips & Safety',
                title: 'Packing checklist for tropical climates',
                time: '6 hours ago',
                avatar: 'E',
                color: 'bg-sky'
              }
            ].map((activity, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50">
                <div className={`w-8 h-8 ${activity.color} rounded-full flex items-center justify-center`}>
                  <span className="text-white text-sm font-bold" data-testid={`activity-${index}-avatar`}>
                    {activity.avatar}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm" data-testid={`activity-${index}-text`}>
                    <span className="font-medium">{activity.user}</span> {activity.action}{' '}
                    <span className="font-medium text-coral">{activity.category}</span>
                  </p>
                  <p className="text-sm text-gray-600 font-medium" data-testid={`activity-${index}-title`}>
                    "{activity.title}"
                  </p>
                  <p className="text-xs text-gray-500" data-testid={`activity-${index}-time`}>
                    {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
