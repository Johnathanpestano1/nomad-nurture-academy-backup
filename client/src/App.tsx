import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import About from "@/pages/about";
import ChildLearning from "@/pages/child-learning";
import ChildDashboard from "@/pages/ChildDashboard";
import ParentDashboard from "@/pages/ParentDashboard";
import Onboarding from "@/pages/Onboarding";
import Pricing from "@/pages/Pricing";
import { FreemiumProvider } from "@/components/freemium/FreemiumProvider";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      <Route path="/" component={isLoading || !isAuthenticated ? Landing : Home} />
      <Route path="/dashboard" component={Home} />
      <Route path="/parent-dashboard" component={ParentDashboard} />
      <Route path="/child-learning" component={ChildLearning} />
      <Route path="/child-dashboard" component={ChildDashboard} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/pricing" component={Pricing} />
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
