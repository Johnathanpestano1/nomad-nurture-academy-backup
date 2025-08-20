import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Star, Microscope } from "lucide-react";

export default function RecentActivities() {
  const activities = [
    {
      icon: CheckCircle,
      iconBg: "bg-turquoise",
      title: "Completed Math Quest: Japanese Numbers",
      subtitle: "Earned Tokyo Explorer badge • 2 hours ago",
      testId: "activity-math-quest"
    },
    {
      icon: Star,
      iconBg: "bg-mint",
      title: "Reading Challenge: \"Tales from Thailand\"",
      subtitle: "Improved reading level • Yesterday",
      testId: "activity-reading-challenge"
    },
    {
      icon: Microscope,
      iconBg: "bg-sunshine-yellow",
      title: "Science Exploration: Ocean Life",
      subtitle: "Discovered 5 new species • 2 days ago",
      testId: "activity-science-exploration"
    }
  ];

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="font-nunito font-bold text-xl mb-6" data-testid="text-activities-title">Recent Activities</h3>
        <div className="space-y-4">
          {activities.map((activity, index) => (
            <div key={index} className="flex items-center space-x-4">
              <div className={`w-12 h-12 ${activity.iconBg} rounded-xl flex items-center justify-center`}>
                <activity.icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium" data-testid={`${activity.testId}-title`}>{activity.title}</p>
                <p className="text-sm text-gray-500" data-testid={`${activity.testId}-subtitle`}>{activity.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
