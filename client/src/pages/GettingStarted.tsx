import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { 
  Play,
  CheckCircle,
  Target,
  Users,
  Download,
  Monitor,
  Settings,
  BookOpen,
  Brain,
  Globe,
  Shield,
  ArrowRight,
  Clock,
  Star,
  Smartphone,
  Laptop,
  Wifi,
  WifiOff,
  Map,
  Award
} from "lucide-react";
import { SEOMeta } from "@/components/SEOMeta";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

export default function GettingStarted() {
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  const toggleStep = (stepId: string) => {
    setCompletedSteps(prev => 
      prev.includes(stepId) 
        ? prev.filter(id => id !== stepId)
        : [...prev, stepId]
    );
  };

  const setupSteps = [
    {
      id: "create-account",
      title: "Create Your Account",
      description: "Sign up and complete your family profile",
      time: "3 minutes",
      icon: Users,
      details: [
        "Create your parent account with email and password",
        "Add your family information and travel preferences", 
        "Choose your subscription plan (free Explorer available)",
        "Verify your email address"
      ]
    },
    {
      id: "add-children",
      title: "Add Children Profiles",
      description: "Set up personalized profiles for each child",
      time: "5 minutes",
      icon: Target,
      details: [
        "Add each child's name, age, and learning preferences",
        "Select their grade level and educational goals",
        "Choose learning interests and travel experience level",
        "Set up parental controls and AI interaction preferences"
      ]
    },
    {
      id: "download-content",
      title: "Download Offline Content", 
      description: "Prepare for travel with offline-ready lessons",
      time: "10 minutes",
      icon: Download,
      details: [
        "Browse available curriculum for your child's age group",
        "Select lessons and activities to download",
        "Download cultural content for your destination",
        "Ensure sufficient device storage space"
      ]
    },
    {
      id: "test-ai",
      title: "Meet the AI Companion",
      description: "Introduce your child to their learning buddy",
      time: "5 minutes", 
      icon: Brain,
      details: [
        "Start the AI introduction activity",
        "Let your child ask questions and explore safely",
        "Review conversation logs and safety settings",
        "Customize AI personality and interaction style"
      ]
    },
    {
      id: "first-lesson",
      title: "Complete First Lesson",
      description: "Take your first worldschooling lesson together",
      time: "15 minutes",
      icon: BookOpen,
      details: [
        "Choose an age-appropriate introductory lesson",
        "Work through the activity with your child",
        "Experience the AI tutoring features",
        "Review progress tracking and feedback"
      ]
    },
    {
      id: "setup-tracking",
      title: "Configure Progress Tracking",
      description: "Set up analytics and reporting preferences",
      time: "5 minutes",
      icon: Monitor,
      details: [
        "Customize your parent dashboard layout",
        "Set learning goals and milestones",
        "Configure progress notifications",
        "Enable automatic progress reports"
      ]
    }
  ];

  const quickTips = [
    {
      category: "Device Setup",
      icon: Smartphone,
      tips: [
        "Works on tablets, laptops, and smartphones",
        "Install app on multiple devices for flexibility",
        "Sync progress across all family devices",
        "Use largest screen available for best experience"
      ]
    },
    {
      category: "Internet Usage",
      icon: Wifi,
      tips: [
        "Download content on stable WiFi before traveling",
        "Most features work completely offline",
        "Sync progress when internet is available", 
        "Use mobile hotspot for initial setup if needed"
      ]
    },
    {
      category: "Travel Integration",
      icon: Map,
      tips: [
        "Use location features to find local educational opportunities",
        "Integrate cultural activities from your destination",
        "Plan lessons around your travel itinerary",
        "Connect with other worldschooling families nearby"
      ]
    },
    {
      category: "Safety & Privacy",
      icon: Shield,
      tips: [
        "All AI conversations are monitored and filtered",
        "Review interaction logs regularly",
        "Set age-appropriate content filters",
        "Your data is encrypted and never shared"
      ]
    }
  ];

  const featureWalkthrough = [
    {
      title: "AI Learning Companion",
      description: "Your child's personal tutor that adapts to their learning style",
      features: [
        "Conversational learning support 24/7",
        "Adapts to your child's personality and pace",
        "Safe, monitored interactions with educational focus",
        "Helps with homework, explains concepts, and provides encouragement"
      ]
    },
    {
      title: "Offline-First Curriculum",
      description: "Complete education system that works anywhere in the world",
      features: [
        "Download weeks or months of content in advance",
        "All core subjects covered for ages 2-12",
        "International standards alignment (CCSS, UK, Australian)",
        "Cultural integration activities for any destination"
      ]
    },
    {
      title: "Progress Analytics",
      description: "Comprehensive tracking and insights for parents",
      features: [
        "Real-time learning progress and skill mastery",
        "Detailed reports you can share with schools",
        "Personalized learning recommendations",
        "Multi-child family dashboard"
      ]
    },
    {
      title: "Worldschooling Community",
      description: "Connect with thousands of traveling families worldwide",
      features: [
        "Find other families in your current location",
        "Share experiences and travel tips",
        "Local event discovery and meetup planning",
        "Curriculum sharing and collaboration"
      ]
    }
  ];

  const progressPercentage = (completedSteps.length / setupSteps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/20 via-mint-fresh/30 to-sky-blue/20 relative overflow-hidden">
      <SEOMeta
        title="Getting Started Guide | Nomad Nurture Academy - Complete Setup for Worldschooling Families"
        description="Step-by-step guide to setting up your worldschooling education platform. Learn how to get started, download content, and begin your nomad learning journey."
        keywords="worldschooling setup, getting started guide, nomad education tutorial, platform setup, worldschooling onboarding"
        ogTitle="Getting Started with Worldschooling - Complete Setup Guide"
        ogDescription="Complete step-by-step guide to setting up your worldschooling education platform and beginning your nomad learning journey."
      />

      <div className="relative z-10">
        <Header activeView="parent" onViewChange={() => {}} />

        {/* Hero Section */}
        <section className="py-20 bg-gradient-to-br from-primary-purple to-primary-blue text-white relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center">
              <div className="flex items-center justify-center mb-6">
                <Target className="w-16 h-16 text-sunshine-yellow" />
              </div>
              <h1 className="font-nunito font-bold text-4xl sm:text-5xl lg:text-6xl mb-6" data-testid="text-getting-started-title">
                Getting Started
              </h1>
              <p className="text-xl sm:text-2xl opacity-95 max-w-3xl mx-auto leading-relaxed mb-8" data-testid="text-getting-started-subtitle">
                Your complete guide to setting up worldschooling education and beginning your nomad learning journey
              </p>

              {/* Progress Indicator */}
              <div className="max-w-md mx-auto bg-white/10 backdrop-blur-sm rounded-lg p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium" data-testid="text-progress-label">Setup Progress</span>
                  <span className="text-sm" data-testid="text-progress-count">{completedSteps.length}/{setupSteps.length} Complete</span>
                </div>
                <Progress value={progressPercentage} className="h-3" data-testid="progress-setup" />
              </div>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="py-16 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Tabs defaultValue="setup" className="w-full">
              <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 mb-8">
                <TabsTrigger value="setup" className="flex items-center gap-2" data-testid="tab-setup">
                  <Target className="w-4 h-4" />
                  6-Step Setup
                </TabsTrigger>
                <TabsTrigger value="features" className="flex items-center gap-2" data-testid="tab-features">
                  <Star className="w-4 h-4" />
                  Feature Guide
                </TabsTrigger>
                <TabsTrigger value="tips" className="flex items-center gap-2" data-testid="tab-tips">
                  <Settings className="w-4 h-4" />
                  Pro Tips
                </TabsTrigger>
              </TabsList>

              {/* Setup Steps */}
              <TabsContent value="setup" className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="font-nunito font-bold text-3xl text-gray-900 mb-4" data-testid="text-setup-steps-title">
                    Complete Setup in 6 Easy Steps
                  </h2>
                  <p className="text-lg text-gray-600 max-w-2xl mx-auto" data-testid="text-setup-steps-description">
                    Follow this checklist to get your worldschooling platform ready for adventure
                  </p>
                </div>

                <div className="space-y-6">
                  {setupSteps.map((step, index) => (
                    <Card 
                      key={step.id} 
                      className={`transition-all duration-200 ${
                        completedSteps.includes(step.id) 
                          ? 'bg-green-50 border-green-200 shadow-md' 
                          : 'hover:shadow-lg'
                      }`}
                      data-testid={`setup-step-${step.id}`}
                    >
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-lg ${
                              completedSteps.includes(step.id) 
                                ? 'bg-green-500 text-white' 
                                : 'bg-primary-purple/10 text-primary-purple'
                            }`}>
                              {completedSteps.includes(step.id) ? (
                                <CheckCircle className="w-6 h-6" />
                              ) : (
                                <step.icon className="w-6 h-6" />
                              )}
                            </div>
                            <div>
                              <CardTitle className="text-xl">
                                Step {index + 1}: {step.title}
                              </CardTitle>
                              <CardDescription className="text-lg">
                                {step.description}
                              </CardDescription>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant="secondary" className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {step.time}
                            </Badge>
                            <Button
                              variant={completedSteps.includes(step.id) ? "default" : "outline"}
                              onClick={() => toggleStep(step.id)}
                              data-testid={`button-toggle-step-${step.id}`}
                            >
                              {completedSteps.includes(step.id) ? "Completed" : "Mark Complete"}
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {step.details.map((detail, detailIndex) => (
                            <li key={detailIndex} className="flex items-start gap-2" data-testid={`step-detail-${step.id}-${detailIndex}`}>
                              <ArrowRight className="w-4 h-4 text-primary-purple mt-0.5 flex-shrink-0" />
                              <span className="text-gray-700">{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Setup Complete */}
                {completedSteps.length === setupSteps.length && (
                  <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                    <CardContent className="text-center p-8">
                      <Award className="w-16 h-16 text-green-500 mx-auto mb-4" />
                      <h3 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-setup-complete">
                        Setup Complete! 🎉
                      </h3>
                      <p className="text-lg text-gray-600 mb-6">
                        You're ready to begin your worldschooling adventure! 
                      </p>
                      <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Button asChild size="lg" className="bg-green-600 hover:bg-green-700">
                          <Link href="/child-dashboard" data-testid="button-start-learning">
                            <Play className="w-5 h-5 mr-2" />
                            Start Learning
                          </Link>
                        </Button>
                        <Button asChild size="lg" variant="outline">
                          <Link href="/parent-dashboard" data-testid="button-parent-dashboard">
                            <Monitor className="w-5 h-5 mr-2" />
                            View Parent Dashboard
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Features Guide */}
              <TabsContent value="features" className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="font-nunito font-bold text-3xl text-gray-900 mb-4" data-testid="text-features-title">
                    Platform Features Walkthrough
                  </h2>
                  <p className="text-lg text-gray-600 max-w-2xl mx-auto" data-testid="text-features-description">
                    Discover the powerful features that make worldschooling education seamless
                  </p>
                </div>

                <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-8">
                  {featureWalkthrough.map((feature, index) => (
                    <Card key={index} className="hover:shadow-lg transition-shadow" data-testid={`feature-card-${index}`}>
                      <CardHeader>
                        <CardTitle className="text-xl">{feature.title}</CardTitle>
                        <CardDescription className="text-lg">{feature.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-3">
                          {feature.features.map((item, itemIndex) => (
                            <li key={itemIndex} className="flex items-start gap-2" data-testid={`feature-item-${index}-${itemIndex}`}>
                              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-700">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Pro Tips */}
              <TabsContent value="tips" className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="font-nunito font-bold text-3xl text-gray-900 mb-4" data-testid="text-tips-title">
                    Pro Tips for Worldschooling Success
                  </h2>
                  <p className="text-lg text-gray-600 max-w-2xl mx-auto" data-testid="text-tips-description">
                    Essential tips from experienced worldschooling families
                  </p>
                </div>

                <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-8">
                  {quickTips.map((tipCategory, index) => (
                    <Card key={index} className="hover:shadow-lg transition-shadow" data-testid={`tip-category-${index}`}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                          <div className="bg-primary-purple/10 p-2 rounded-lg">
                            <tipCategory.icon className="w-5 h-5 text-primary-purple" />
                          </div>
                          {tipCategory.category}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-3">
                          {tipCategory.tips.map((tip, tipIndex) => (
                            <li key={tipIndex} className="flex items-start gap-2" data-testid={`tip-item-${index}-${tipIndex}`}>
                              <ArrowRight className="w-4 h-4 text-primary-purple mt-1 flex-shrink-0" />
                              <span className="text-gray-700">{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Call to Action */}
        <section className="py-16 bg-gradient-to-r from-mint-fresh/30 to-lavender/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-6" data-testid="text-cta-title">
              Ready to Start Your Worldschooling Journey?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8" data-testid="text-cta-description">
              Join thousands of families exploring the world while providing quality education to their children.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-primary-purple hover:bg-primary-purple/90">
                <Link href="/onboarding" data-testid="button-start-setup">
                  <Target className="w-5 h-5 mr-2" />
                  Start Setup Now
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/help" data-testid="button-browse-help">
                  <BookOpen className="w-5 h-5 mr-2" />
                  Browse Help Center
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}