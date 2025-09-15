import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import NotFound from "@/pages/not-found";
import Success from "@/pages/Success";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import About from "@/pages/about";
import ChildLearning from "@/pages/child-learning";
import ChildDashboard from "@/pages/ChildDashboard";
import ParentDashboard from "@/pages/ParentDashboard";
import OptimizedEnhancedParentDashboard from "@/pages/OptimizedEnhancedParentDashboard";
import ParentAiDashboard from "@/pages/ParentAiDashboard";
import AiTestingDemo from "@/pages/AiTestingDemo";
import ChildAiPreferences from "@/pages/ChildAiPreferences";
import LessonSystem from "@/pages/LessonSystem";
import DualAITester from "@/pages/DualAITester";
import CurriculumNavigator from "@/pages/CurriculumNavigator";
import ParentAnalyticsDashboard from "@/pages/ParentAnalyticsDashboard";
import AssessmentGrading from "@/pages/AssessmentGrading";
import Onboarding from "@/pages/Onboarding";
import Pricing from "@/pages/Pricing";
import Subscribe from "@/pages/Subscribe";
import OnboardingLanding from "@/pages/OnboardingLanding";
import OnboardingAgeSelection from "@/pages/OnboardingAgeSelection";
import OnboardingSampleActivities from "@/pages/OnboardingSampleActivities";
import OnboardingEmailCapture from "@/pages/OnboardingEmailCapture";
import { FreemiumProvider } from "@/components/freemium/FreemiumProvider";
import { AICompanionPage } from "@/pages/AICompanionPage";
import { ImprovedAICompanionPage } from "@/pages/ImprovedAICompanionPage";
import { AICompanionDemo } from "@/components/demo/AICompanionDemo";
import MonitoringDashboard from './pages/MonitoringDashboard';
import ChildProfileManagement from './pages/ChildProfileManagement';
import ParentDashboardSetup from './pages/ParentDashboardSetup';
import LessonDelivery from './pages/LessonDelivery';
import AIUsageDashboard from './pages/AIUsageDashboard';
import AssessmentList from './pages/AssessmentList';
import AssessmentTake from './pages/AssessmentTake';
import AssessmentResults from './pages/AssessmentResults';
import AssessmentAnalytics from './pages/AssessmentAnalytics';
import ContentManagement from './pages/ContentManagement';
import PostSubscriptionOnboarding from './pages/PostSubscriptionOnboarding';
import FirstLesson from './pages/FirstLesson';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import AnimalSafariCount from './pages/activities/AnimalSafariCount';
import AfricanPatternExplorer from './pages/activities/AfricanPatternExplorer';
import ClimateChangeResearcher from './pages/activities/ClimateChangeResearcher';
import WorldschoolingDashboard from './pages/WorldschoolingDashboard';
import Contact from './pages/Contact';
import ElectivesHub from './pages/ElectivesHub';
import ElectiveModule from './pages/ElectiveModule';
import ElectiveWeek from './pages/ElectiveWeek';
import AdminDashboard from './pages/AdminDashboard';
import Support from './pages/Support';
import HelpCenter from './pages/HelpCenter';
import GettingStarted from './pages/GettingStarted';

// Component to handle authenticated user routing and pending subscriptions
function AuthenticatedHome() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isProcessingSubscription, setIsProcessingSubscription] = useState(false);

  useEffect(() => {
    const handlePendingSubscription = async () => {
      // Check for pending subscription after authentication
      const pendingSubscriptionData = sessionStorage.getItem('pendingSubscription');
      const selectedPlan = sessionStorage.getItem('selectedPlan');
      
      if (pendingSubscriptionData && !isProcessingSubscription) {
        setIsProcessingSubscription(true);
        
        try {
          const pendingSubscription = JSON.parse(pendingSubscriptionData);
          
          if (pendingSubscription.plan === 'explorer' || selectedPlan === 'explorer') {
            // Create free Explorer subscription
            console.log('Creating free Explorer subscription for authenticated user');
            
            const response = await apiRequest('POST', '/api/stripe/create-free-subscription', {
              childrenCount: pendingSubscription.children || 1
            });
            
            if ((response as any).success) {
              console.log('Free subscription created successfully');
              // Clear session storage
              sessionStorage.removeItem('pendingSubscription');
              sessionStorage.removeItem('selectedPlan');
              sessionStorage.removeItem('skipActivityOnboarding');
              
              toast({
                title: "Welcome to Explorer! 🎉",
                description: "Your free subscription is now active. Let's set up your child's profile.",
              });
              
              // Redirect to onboarding
              setTimeout(() => {
                setLocation('/onboarding/subscription');
              }, 1500);
              return;
            }
          } else {
            // For paid plans, redirect to subscribe page
            console.log('Redirecting to subscription page for paid plan');
            setLocation(`/subscribe?plan=${pendingSubscription.plan}&billing=${pendingSubscription.billing}&children=${pendingSubscription.children}`);
            return;
          }
        } catch (error) {
          console.error('Failed to handle pending subscription:', error);
          toast({
            title: "Welcome!",
            description: "There was an issue setting up your subscription, but you can continue exploring.",
            variant: "default"
          });
          // Clear invalid session data
          sessionStorage.removeItem('pendingSubscription');
          sessionStorage.removeItem('selectedPlan');
        } finally {
          setIsProcessingSubscription(false);
        }
      }
    };

    handlePendingSubscription();
  }, [setLocation, toast, isProcessingSubscription]);

  // Show loading while processing subscription
  if (isProcessingSubscription) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-lavender/30 to-sky-blue/20 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin w-8 h-8 border-4 border-primary-purple border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-600">Setting up your subscription...</p>
        </div>
      </div>
    );
  }

  return <Home />;
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      <Route path="/" component={isLoading || !isAuthenticated ? OnboardingLanding : AuthenticatedHome} />
      <Route path="/dashboard" component={Home} />
      <Route path="/parent-dashboard" component={OptimizedEnhancedParentDashboard} />
      <Route path="/parent-analytics" component={ParentAnalyticsDashboard} />
      <Route path="/ai-dashboard" component={ParentAiDashboard} />
      <Route path="/child-profiles" component={ChildProfileManagement} />
      <Route path="/child-profile-management" component={ChildProfileManagement} />
      <Route path="/parent-dashboard-setup" component={ParentDashboardSetup} />
      <Route path="/enhanced-dashboard" component={OptimizedEnhancedParentDashboard} />
      <Route path="/optimized-dashboard" component={OptimizedEnhancedParentDashboard} />
      <Route path="/monitoring" component={MonitoringDashboard} />
      <Route path="/ai-usage" component={AIUsageDashboard} />
      <Route path="/assessment-grading" component={AssessmentGrading} />
      <Route path="/ai-demo" component={AiTestingDemo} />
      <Route path="/child-ai-preferences" component={ChildAiPreferences} />
      <Route path="/lessons" component={LessonSystem} />
      <Route path="/lesson/:childId/first" component={FirstLesson} />
      <Route path="/lesson/:childId/:lessonId" component={LessonDelivery} />
      <Route path="/dual-ai-tester" component={DualAITester} />
      <Route path="/curriculum" component={CurriculumNavigator} />
      <Route path="/learn" component={ChildDashboard} />
      <Route path="/child-learning" component={ChildLearning} />
      <Route path="/child-dashboard" component={ChildDashboard} />
      <Route path="/assessments" component={AssessmentList} />
      <Route path="/assessments/take/:id" component={AssessmentTake} />
      <Route path="/assessments/results/:id" component={AssessmentResults} />
      <Route path="/assessments/analytics/:childId" component={AssessmentAnalytics} />
      <Route path="/content-management" component={ContentManagement} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/onboarding/landing" component={OnboardingLanding} />
      <Route path="/onboarding/age-selection" component={OnboardingAgeSelection} />
      <Route path="/onboarding/sample-activities/:ageBand" component={OnboardingSampleActivities} />
      <Route path="/onboarding/email-capture" component={OnboardingEmailCapture} />
      <Route path="/onboarding/subscription" component={PostSubscriptionOnboarding} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/subscribe" component={Subscribe} />
      <Route path="/ai-companion-demo" component={AICompanionDemo} />
      <Route path="/ai-companion" component={() => <ImprovedAICompanionPage childId="demo-child-1" childName="Alex" />} />
      <Route path="/success" component={Success} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/worldschooling" component={WorldschoolingDashboard} />
      <Route path="/activities/animal-safari-count" component={AnimalSafariCount} />
      <Route path="/activities/african-pattern-explorer" component={AfricanPatternExplorer} />
      <Route path="/activities/climate-change-researcher" component={ClimateChangeResearcher} />
      <Route path="/electives" component={ElectivesHub} />
      <Route path="/electives/:module" component={ElectiveModule} />
      <Route path="/electives/:module/week/:weekId" component={ElectiveWeek} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/support" component={Support} />
      <Route path="/help" component={HelpCenter} />
      <Route path="/getting-started" component={GettingStarted} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <FreemiumProvider>
          <Toaster />
          <Router />
        </FreemiumProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;