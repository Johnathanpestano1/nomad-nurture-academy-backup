import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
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
import LessonDelivery from './pages/LessonDelivery';
import AIUsageDashboard from './pages/AIUsageDashboard';
import AssessmentList from './pages/AssessmentList';
import AssessmentTake from './pages/AssessmentTake';
import AssessmentResults from './pages/AssessmentResults';
import AssessmentAnalytics from './pages/AssessmentAnalytics';
import ContentManagement from './pages/ContentManagement';
import LearningEvidence from './components/LearningEvidence';
import BalanceReporting from './components/BalanceReporting';
import ParentNotifications from './components/ParentNotifications';
import DataOwnershipCenter from './components/DataOwnershipCenter';
import OfflineTestingSuite from './components/OfflineTestingSuite';
import { EnhancedParentControlsForm } from './components/EnhancedParentControlsForm';
import DestinationMode from './components/DestinationMode';
import SyncQueueManager from './components/SyncQueueManager';
import FeatureTestingSuite from './pages/FeatureTestingSuite';

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  // Helper function to determine homepage component
  const getHomeComponent = () => {
    if (isLoading || !isAuthenticated) {
      return OnboardingLanding;
    }
    return Home;
  };

  return (
    <Switch>
      <Route path="/" component={getHomeComponent()} />
      <Route path="/dashboard" component={Home} />
      <Route path="/parent-dashboard" component={OptimizedEnhancedParentDashboard} />
      <Route path="/parent-analytics" component={ParentAnalyticsDashboard} />
      <Route path="/ai-dashboard" component={ParentAiDashboard} />
      <Route path="/child-profiles" component={ChildProfileManagement} />
      <Route path="/enhanced-dashboard" component={OptimizedEnhancedParentDashboard} />
      <Route path="/optimized-dashboard" component={OptimizedEnhancedParentDashboard} />
      <Route path="/monitoring" component={MonitoringDashboard} />
      <Route path="/ai-usage" component={AIUsageDashboard} />
      <Route path="/assessment-grading" component={AssessmentGrading} />
      <Route path="/ai-demo" component={AiTestingDemo} />
      <Route path="/child-ai-preferences" component={ChildAiPreferences} />
      <Route path="/lessons" component={LessonSystem} />
      <Route path="/lesson/:childId/:lessonId" component={LessonDelivery} />
      <Route path="/dual-ai-tester" component={DualAITester} />
      <Route path="/curriculum" component={CurriculumNavigator} />
      <Route path="/child-learning" component={ChildLearning} />
      <Route path="/child-dashboard" component={ChildDashboard} />
      <Route path="/assessments" component={AssessmentList} />
      <Route path="/assessments/take/:id" component={AssessmentTake} />
      <Route path="/assessments/results/:id" component={AssessmentResults} />
      <Route path="/assessments/analytics/:childId" component={AssessmentAnalytics} />
      <Route path="/content-management" component={ContentManagement} />
      <Route path="/parent-controls" component={() => <EnhancedParentControlsForm childId="demo-child-1" />} />
      <Route path="/learning-evidence/:childId" component={({ params }) => <LearningEvidence childId={params.childId} />} />
      <Route path="/balance-reporting/:childId" component={({ params }) => <BalanceReporting childId={params.childId} />} />
      <Route path="/parent-notifications" component={() => <ParentNotifications />} />
      <Route path="/data-ownership" component={() => <DataOwnershipCenter />} />
      <Route path="/offline-testing" component={() => <OfflineTestingSuite />} />
      <Route path="/destination-mode" component={() => <DestinationMode />} />
      <Route path="/sync-queue" component={() => <SyncQueueManager />} />
      <Route path="/feature-testing" component={FeatureTestingSuite} />
      <Route path="/onboarding" component={OnboardingLanding} />
      <Route path="/onboarding/age-selection" component={OnboardingAgeSelection} />
      <Route path="/onboarding/sample-activities/:ageBand" component={OnboardingSampleActivities} />
      <Route path="/onboarding/email-capture" component={OnboardingEmailCapture} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/subscribe" component={Subscribe} />
      <Route path="/ai-companion-demo" component={AICompanionDemo} />
      <Route path="/ai-companion" component={() => <ImprovedAICompanionPage childId="demo-child-1" childName="Alex" />} />
      <Route path="/success" component={Success} />
      <Route path="/about" component={About} />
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