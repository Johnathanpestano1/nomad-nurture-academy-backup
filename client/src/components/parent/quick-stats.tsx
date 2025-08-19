import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Trophy, Globe, Flame } from "lucide-react";

export default function QuickStats() {
  const stats = [
    {
      title: "Weekly Progress",
      value: "92%",
      icon: TrendingUp,
      gradient: "from-coral to-pink-500",
      testId: "stat-progress"
    },
    {
      title: "Badges Earned",
      value: "24",
      icon: Trophy,
      gradient: "from-turquoise to-teal-500",
      testId: "stat-badges"
    },
    {
      title: "Countries Explored",
      value: "7",
      icon: Globe,
      gradient: "from-sky to-blue-500",
      testId: "stat-countries"
    },
    {
      title: "Learning Streak",
      value: "15 days",
      icon: Flame,
      gradient: "from-mint to-green-500",
      testId: "stat-streak"
    }
  ];

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index} className={`bg-gradient-to-r ${stat.gradient} text-white hover:shadow-lg transition-shadow`}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90" data-testid={`${stat.testId}-label`}>{stat.title}</p>
                <p className="text-2xl font-bold" data-testid={`${stat.testId}-value`}>{stat.value}</p>
              </div>
              <stat.icon className="w-8 h-8 opacity-75" data-testid={`${stat.testId}-icon`} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
