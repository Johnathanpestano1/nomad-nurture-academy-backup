import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Star, 
  Flame, 
  Trophy, 
  Plane,
  Lock,
  MapPin
} from "lucide-react";

export default function AchievementPassport() {
  const earnedStamps = [
    { country: "Japan", subject: "Math Quest", icon: "🏯", testId: "stamp-japan" },
    { country: "Egypt", subject: "History", icon: "🏺", testId: "stamp-egypt" },
    { country: "Brazil", subject: "Science", icon: "🌳", testId: "stamp-brazil" },
    { country: "Nepal", subject: "Geography", icon: "🏔️", testId: "stamp-nepal" },
    { country: "Australia", subject: "Ocean Life", icon: "🐟", testId: "stamp-australia" },
    { country: "Iceland", subject: "Weather", icon: "🏔️", testId: "stamp-iceland" }
  ];

  const stats = [
    { label: "Total Stars", value: 247, icon: Star, color: "sunny", testId: "stat-stars" },
    { label: "Streak", value: "15 days", icon: Flame, color: "coral", testId: "stat-streak" },
    { label: "Level", value: 3, icon: Trophy, color: "turquoise", testId: "stat-level" }
  ];

  const friends = [
    { name: "Sarah", level: 4, country: "🇹🇭 Thailand", initial: "S", color: "bg-pink-500", testId: "friend-sarah" },
    { name: "Marco", level: 2, country: "🇮🇹 Italy", initial: "M", color: "bg-blue-500", testId: "friend-marco" },
    { name: "Luna", level: 3, country: "🇲🇽 Mexico", initial: "L", color: "bg-green-500", testId: "friend-luna" }
  ];

  return (
    <div>
      <div className="text-center mb-12">
        <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-4" data-testid="text-passport-title">
          Your Learning Passport
        </h2>
        <p className="text-xl text-gray-600" data-testid="text-passport-subtitle">
          Collect stamps from all the amazing places you've learned about!
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Passport Book */}
        <div className="lg:col-span-2">
          <Card className="bg-gradient-to-br from-red-500 to-red-700 text-white shadow-lg">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-nunito font-bold text-2xl" data-testid="text-my-passport">My Passport</h3>
                <div className="text-3xl opacity-75" data-testid="icon-passport">📘</div>
              </div>
              
              {/* Passport Stamps Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-6">
                {/* Earned Stamps */}
                {earnedStamps.map((stamp, index) => (
                  <div 
                    key={index} 
                    className="bg-white/20 rounded-xl p-6 text-center backdrop-blur-sm hover:bg-white/30 transition-colors"
                    data-testid={stamp.testId}
                  >
                    <div className="text-4xl mb-3">{stamp.icon}</div>
                    <p className="text-sm font-bold mb-1" data-testid={`${stamp.testId}-country`}>{stamp.country}</p>
                    <p className="text-xs opacity-75" data-testid={`${stamp.testId}-subject`}>{stamp.subject}</p>
                  </div>
                ))}
                
                {/* Locked Stamps */}
                {Array.from({ length: 2 }, (_, index) => (
                  <div 
                    key={`locked-${index}`} 
                    className="bg-white/10 rounded-xl p-6 text-center backdrop-blur-sm border-2 border-dashed border-white/30"
                    data-testid={`stamp-locked-${index}`}
                  >
                    <Lock className="w-8 h-8 mb-3 opacity-50 mx-auto" />
                    <p className="text-sm opacity-50 font-bold" data-testid={`stamp-locked-${index}-text`}>???</p>
                  </div>
                ))}
              </div>

              <div className="text-center">
                <p className="text-lg font-semibold mb-2" data-testid="text-stamps-collected">
                  6 out of 50 stamps collected!
                </p>
                <Progress value={12} className="h-3 bg-white/20" data-testid="progress-stamps" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats & Next Goals */}
        <div className="space-y-6">
          {/* Current Stats */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-nunito font-bold text-lg mb-4" data-testid="text-your-stats">Your Stats</h3>
              <div className="space-y-4">
                {stats.map((stat, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 bg-${stat.color} rounded-xl flex items-center justify-center`}>
                        <stat.icon className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-medium" data-testid={`${stat.testId}-label`}>{stat.label}</span>
                    </div>
                    <span className={`text-xl font-bold text-${stat.color}`} data-testid={`${stat.testId}-value`}>
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Next Adventure */}
          <Card className="bg-gradient-to-r from-primary-purple to-ocean-blue text-white">
            <CardContent className="p-6">
              <h3 className="font-nunito font-bold text-lg mb-4" data-testid="text-next-adventure">Next Adventure</h3>
              <div className="flex items-center space-x-3 mb-4">
                <MapPin className="w-6 h-6" />
                <div>
                  <p className="font-semibold" data-testid="text-next-destination">Explore France!</p>
                  <p className="text-sm font-medium text-white/90" data-testid="text-next-description">Learn about art and culture</p>
                </div>
              </div>
              <Button 
                className="bg-white text-primary-purple hover:bg-gray-100 font-semibold"
                data-testid="button-start-journey"
              >
                <Plane className="w-4 h-4 mr-2" />
                Start Journey
              </Button>
            </CardContent>
          </Card>

          {/* Friends */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-nunito font-bold text-lg mb-4" data-testid="text-learning-friends">Learning Friends</h3>
              <div className="space-y-3">
                {friends.map((friend, index) => (
                  <div key={index} className="flex items-center space-x-3" data-testid={friend.testId}>
                    <div className={`w-8 h-8 ${friend.color} rounded-full flex items-center justify-center`}>
                      <span className="text-white text-sm font-bold" data-testid={`${friend.testId}-initial`}>
                        {friend.initial}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-sm" data-testid={`${friend.testId}-name`}>{friend.name}</p>
                      <p className="text-xs text-gray-500" data-testid={`${friend.testId}-info`}>
                        Level {friend.level} • {friend.country}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Achievement Showcase */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-nunito font-bold text-lg mb-6 text-center" data-testid="text-achievements-title">
                Your Amazing Achievements!
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-gradient-to-br from-primary-purple to-coral-pink rounded-xl">
                  <Trophy className="w-8 h-8 text-white mb-2 mx-auto" />
                  <p className="text-white font-bold text-sm" data-testid="text-achievement-math">Math Wizard</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-mint-fresh to-ocean-teal rounded-xl">
                  <BookOpen className="w-8 h-8 text-white mb-2 mx-auto" />
                  <p className="text-white font-bold text-sm" data-testid="text-achievement-story">Story Master</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-ocean-blue to-primary-purple rounded-xl">
                  <Globe className="w-8 h-8 text-white mb-2 mx-auto" />
                  <p className="text-white font-bold text-sm" data-testid="text-achievement-world">World Explorer</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-turquoise to-teal-500 rounded-xl">
                  <Star className="w-8 h-8 text-white mb-2 mx-auto" />
                  <p className="text-white font-bold text-sm" data-testid="text-achievement-super">Super Learner</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function BookOpen({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  );
}

function Globe({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
