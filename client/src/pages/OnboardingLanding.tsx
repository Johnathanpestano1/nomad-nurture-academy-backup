import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Star, Globe, BookOpen, Users, Sparkles, ChevronRight, PlayCircle, Heart, MapPin, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

export default function OnboardingLanding() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [sessionId, setSessionId] = useState<string>("");

  useEffect(() => {
    // Generate unique session ID for tracking
    const id = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(id);
    localStorage.setItem("onboarding_session", id);

    // Track landing page view
    apiRequest('POST', '/api/onboarding/track', {
      sessionId: id,
      event: "landing_page_view",
      timestamp: new Date().toISOString()
    }).catch(console.error);
  }, []);

  const handleStartJourney = () => {
    // Track conversion to activity selection
    apiRequest('POST', '/api/onboarding/track', {
      sessionId,
      event: "start_journey_clicked",
      timestamp: new Date().toISOString()
    }).catch(console.error);

    // Scroll to the activities section
    const activitiesSection = document.getElementById('activities-section');
    if (activitiesSection) {
      activitiesSection.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  const handleActivityClick = (activityPath: string) => {
    // Track activity click
    apiRequest('POST', '/api/onboarding/track', {
      sessionId,
      event: "activity_clicked",
      data: { activity: activityPath },
      timestamp: new Date().toISOString()
    }).catch(console.error);

    setLocation(activityPath);
  };

  const features = [
    {
      icon: <Globe className="w-5 h-5" />,
      title: "Global Learning Adventures",
      description: "Explore cultures through Thai market math, African patterns, and Nordic stories"
    },
    {
      icon: <BookOpen className="w-5 h-5" />,
      title: "Age-Tailored Activities",
      description: "Perfect for ages 4-12 with content that grows with your child"
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: "Family Learning",
      description: "Connect through shared educational experiences while traveling"
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: "Try Before You Buy",
      description: "Experience 3 free activities before signup - no credit card required"
    }
  ];

  const testimonials = [
    {
      name: "Sarah M.",
      role: "Digital Nomad Mom",
      content: "My 7-year-old loves the Thai market math games! Learning feels like play.",
      rating: 5
    },
    {
      name: "Mike D.",
      role: "Remote Working Dad",
      content: "Finally, education that travels with us. The offline mode is a lifesaver!",
      rating: 5
    },
    {
      name: "Lisa K.",
      role: "Homeschooling Parent",
      content: "The cultural integration is brilliant. My kids are learning so much!",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Header activeView="parent" onViewChange={() => {}} />
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/80 via-white to-purple-50/60">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,_rgba(120,119,198,0.05)_0%,_transparent_50%)]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,_rgba(255,184,0,0.05)_0%,_transparent_50%)]"></div>
        </div>
        
        <div className="relative container mx-auto px-4 pt-8 sm:pt-12 pb-16 sm:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center max-w-5xl mx-auto"
          >
            {/* Trust badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-green-200 rounded-full px-4 py-2 mb-8 shadow-sm"
              data-testid="badge-trust-indicator"
            >
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-green-700">Try 3 Activities Free - No Signup Required</span>
            </motion.div>

            {/* Main headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold mb-8 leading-tight"
            >
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">Worldschooling Online Platform for Traveling Families</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-lg md:text-xl lg:text-2xl text-gray-700 mb-12 leading-relaxed max-w-4xl mx-auto font-medium"
            >
              AI tutors, multi-country curricula (US/UK/Australia), and offline-ready, location-aware learning for ages 4–12.
            </motion.h2>

            {/* Primary CTA - moved above the cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="mb-6"
            >
              <Button 
                onClick={handleStartJourney}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-10 py-6 text-lg font-semibold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
                data-testid="button-start-free"
              >
                <Sparkles className="mr-2 w-5 h-5" />
                Try for free
              </Button>
            </motion.div>

            {/* Subtext */}
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="text-sm text-gray-500 font-medium mb-10"
            >
              No credit card required. Free forever option. Experience three inspiring classes!
            </motion.p>

            {/* Value propositions in clean 3-column layout */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.7 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto"
            >
              <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/60 backdrop-blur-sm border border-gray-100 hover:shadow-lg transition-all duration-300">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mb-4">
                  <Heart className="w-7 h-7 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Global Curricula Choice</h3>
                <p className="text-sm text-gray-600 leading-relaxed">Access US, UK and Australian curricula and dynamic AI-powered learning goals, giving your child a consistent worldschooling experience.</p>
              </div>

              <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/60 backdrop-blur-sm border border-gray-100 hover:shadow-lg transition-all duration-300">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center mb-4">
                  <MapPin className="w-7 h-7 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Personal AI Learning Companion</h3>
                <p className="text-sm text-gray-600 leading-relaxed">A dedicated AI tutor for each child that personalizes instruction, pacing, and feedback in real time—seamless support for on-the-move learning.</p>
              </div>

              <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/60 backdrop-blur-sm border border-gray-100 hover:shadow-lg transition-all duration-300">
                <div className="w-14 h-14 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center mb-4">
                  <Zap className="w-7 h-7 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Location-Smart, Offline-Ready Projects</h3>
                <p className="text-sm text-gray-600 leading-relaxed">Worldschooling projects aligned to your surroundings, designed to work offline when needed, so learning continues anywhere.</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
      {/* Features Grid */}
      <div className="container mx-auto px-4 py-16 bg-white">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl font-bold text-center mb-12">Why Nomad Families Choose Us</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                      {feature.icon}
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
      {/* Sample Activities Preview - Gamified Version */}
      <div id="activities-section" className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          {/* Live Activity Counter */}
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-100 to-blue-100 border border-green-300 rounded-full px-4 py-2 mb-6">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-semibold text-gray-700">
              <span className="text-green-600">247 families</span> playing right now
            </span>
          </div>
          
          <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            3 Free Adventures Await You
          </h2>
          <p className="text-xl text-gray-600">No signup needed • Instant play • Real rewards</p>
          
          {/* Progress Incentive */}
          <div className="max-w-md mx-auto mt-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="font-medium text-gray-600">Try one activity to discover:</span>
              <span className="font-bold text-purple-600">🎯 Your Child's Learning Style</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full w-0 transition-all duration-500"></div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 items-stretch">
          {/* Activity 1: Animal Safari Count - Toddler Explorer */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            viewport={{ once: true }}
            className="relative h-full flex flex-col"
          >
            <div className="absolute -top-3 -right-3 z-10">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold animate-bounce">
                🔥 Most Popular
              </div>
            </div>
            <Card className="hover:shadow-2xl transition-all cursor-pointer border-2 hover:border-pink-400 group h-full flex flex-col" onClick={() => handleActivityClick('/activities/animal-safari-count')}>
              <div className="h-48 bg-gradient-to-br from-pink-400 via-purple-400 to-violet-500 rounded-t-lg flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-all"></div>
                <div className="text-white text-center relative z-10">
                  <div className="flex gap-1 justify-center mb-2">
                    <span className="text-3xl">🦁</span>
                    <span className="text-3xl">🐘</span>
                    <span className="text-3xl">🔢</span>
                  </div>
                  <p className="font-bold text-lg">Animal Safari Count</p>
                  <div className="flex items-center justify-center gap-1 mt-2">
                    <span className="text-yellow-300">⚡</span>
                    <span className="text-xs">+25 XP</span>
                  </div>
                </div>
              </div>
              <CardContent className="pt-4 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <Badge className="bg-pink-100 text-pink-800">Ages 2-4</Badge>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-semibold">4.9</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-4">
                    Go on a fun safari adventure! Count adorable animals, learn their sounds, and discover simple numbers through playful stories with lions, elephants, and zebras.
                  </p>
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-xs text-gray-500">⏱️ 3 min</span>
                  <span className="text-xs font-semibold text-green-600">98% love the animals!</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Activity 2: African Pattern Explorer - Junior Adventurer */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            viewport={{ once: true }}
            className="relative h-full flex flex-col"
          >
            <div className="absolute -top-3 -right-3 z-10">
              <div className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                ⭐ Editor's Choice
              </div>
            </div>
            <Card className="hover:shadow-2xl transition-all cursor-pointer border-2 hover:border-blue-400 group h-full flex flex-col" onClick={() => handleActivityClick('/activities/african-pattern-explorer')}>
              <div className="h-48 bg-gradient-to-br from-blue-400 via-teal-400 to-green-400 rounded-t-lg flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-all"></div>
                <div className="text-white text-center relative z-10">
                  <div className="flex gap-1 justify-center mb-2">
                    <span className="text-3xl">🎨</span>
                    <span className="text-3xl">🌍</span>
                    <span className="text-3xl">🔺</span>
                  </div>
                  <p className="font-bold text-lg">African Pattern Explorer</p>
                  <div className="flex items-center justify-center gap-1 mt-2">
                    <span className="text-yellow-300">⚡</span>
                    <span className="text-xs">+50 XP</span>
                  </div>
                </div>
              </div>
              <CardContent className="pt-4 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <Badge className="bg-blue-100 text-blue-800">Ages 5-7</Badge>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-semibold">4.8</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-4">
                    Discover amazing patterns from African cultures! Create geometric designs, learn traditional crafts, and explore the mathematics hidden in beautiful art.
                  </p>
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-xs text-gray-500">⏱️ 5 min</span>
                  <span className="text-xs font-semibold text-green-600">93% become artists!</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Activity 3: Climate Change Researcher - Global Scholar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            viewport={{ once: true }}
            className="relative h-full flex flex-col"
          >
            <div className="absolute -top-3 -right-3 z-10">
              <div className="bg-gradient-to-r from-green-500 to-teal-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                🆕 Just Added
              </div>
            </div>
            <Card className="hover:shadow-2xl transition-all cursor-pointer border-2 hover:border-orange-400 group h-full flex flex-col" onClick={() => handleActivityClick('/activities/climate-change-researcher')}>
              <div className="h-48 bg-gradient-to-br from-orange-400 via-red-400 to-rose-500 rounded-t-lg flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-all"></div>
                <div className="text-white text-center relative z-10">
                  <div className="flex gap-1 justify-center mb-2">
                    <span className="text-3xl">🔬</span>
                    <span className="text-3xl">🌍</span>
                    <span className="text-3xl">📊</span>
                  </div>
                  <p className="font-bold text-lg">Climate Change Researcher</p>
                  <div className="flex items-center justify-center gap-1 mt-2">
                    <span className="text-yellow-300">⚡</span>
                    <span className="text-xs">+75 XP</span>
                  </div>
                </div>
              </div>
              <CardContent className="pt-4 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <Badge className="bg-orange-100 text-orange-800">Ages 8-12</Badge>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-semibold">4.7</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-4">
                    Analyze real climate data from around the world! Research temperature trends, fact-check environmental claims, and propose solutions to global challenges.
                  </p>
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-xs text-gray-500">⏱️ 6 min</span>
                  <span className="text-xs font-semibold text-green-600">88% become activists!</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Social Proof & Urgency */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex -space-x-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 border-2 border-white flex items-center justify-center text-white font-bold text-xs">JM</div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-green-400 border-2 border-white flex items-center justify-center text-white font-bold text-xs">AK</div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-400 to-red-400 border-2 border-white flex items-center justify-center text-white font-bold text-xs">RS</div>
                <div className="w-10 h-10 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-gray-600 font-bold text-xs">+12</div>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">Join 15 families who started today!</p>
                <p className="text-xs text-gray-600">Average completion: 94% of all activities</p>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p className="text-xs text-gray-500 mb-1">After trying activities:</p>
              <p className="text-sm font-bold text-purple-600">📊 Get personalized learning insights!</p>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Button 
            onClick={handleStartJourney}
            size="lg"
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-6 text-lg font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
            data-testid="button-try-activities"
          >
            <PlayCircle className="mr-2 w-5 h-5" />
            Start Your First Adventure (Free)
          </Button>
          <p className="text-xs text-gray-500 mt-2">⚡ Takes just 10 minutes • No email required</p>
        </div>
      </div>
      {/* Testimonials */}
      <div className="container mx-auto px-4 py-16 bg-gray-50">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl font-bold text-center mb-12">What Nomad Families Say</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-gray-600 mb-4 italic">"{testimonial.content}"</p>
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-gray-500">{testimonial.role}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 md:p-12 text-white text-center"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Transform Your Child's Learning Journey?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Try 3 activities free, then get 14 days free trial when you sign up
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
            <Button 
              onClick={handleStartJourney}
              size="lg"
              className="bg-white text-blue-600 hover:bg-gray-100"
              data-testid="button-start-free"
            >
              Start Free Now
              <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <div className="flex items-center">
              <CheckCircle2 className="w-5 h-5 mr-2" />
              No credit card required
            </div>
            <div className="flex items-center">
              <CheckCircle2 className="w-5 h-5 mr-2" />
              Cancel anytime
            </div>
            <div className="flex items-center">
              <CheckCircle2 className="w-5 h-5 mr-2" />
              Works offline
            </div>
          </div>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}