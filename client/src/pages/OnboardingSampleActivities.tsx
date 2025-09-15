import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function OnboardingSampleActivities() {
  const { ageBand } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Direct routing to new activities based on age band
  useEffect(() => {
    let activityPath = "";
    
    switch (ageBand) {
      case "toddler_2_4":
        activityPath = "/activities/animal-safari-count";
        break;
      case "junior_5_7":
        activityPath = "/activities/african-pattern-explorer";
        break;
      case "tween_8_12":
        activityPath = "/activities/climate-change-researcher";
        break;
      default:
        // Fallback to age selection if invalid age band
        setLocation("/onboarding/age-selection");
        return;
    }

    toast({
      title: "Let's start learning! 🎉",
      description: "Taking you to your personalized activity...",
    });

    // Navigate to the activity after brief toast
    setTimeout(() => {
      setLocation(activityPath);
    }, 1000);
  }, [ageBand, setLocation, toast]);

  // Show loading while redirecting
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="animate-spin w-8 h-8 border-4 border-primary-purple border-t-transparent rounded-full mx-auto"></div>
        <p className="text-gray-600">Loading your personalized activity...</p>
      </div>
    </div>
  );
}