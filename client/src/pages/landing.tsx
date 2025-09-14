import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Globe, 
  GraduationCap, 
  Users, 
  MapPin, 
  Star, 
  BookOpen,
  Trophy,
  WifiOff,
  Brain,
  BarChart3,
  CheckCircle,
  Zap,
  Shield
} from "lucide-react";
import mascotCharacter from "@assets/Nomad Nature Academy Mascot - logo transparent_1755746100960.png";
import worldMap from "@/assets/branding/world-map.png";
import achievementBadges from "@/assets/branding/achievement-badges.png";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { SEOMeta, createSoftwareApplicationSchema, createOrganizationSchema } from "@/components/SEOMeta";
import { useState } from "react";
import { Link } from "wouter";

export default function Landing() {
  const [activeView, setActiveView] = useState<'parent' | 'child'>('parent');

  const structuredData = {
    ...createSoftwareApplicationSchema("Landing"),
    ...createOrganizationSchema()
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/30 to-sky-blue/20">
      <SEOMeta
        title="The #1 Worldschooling Learning App | AI-Powered Education for Traveling Families"
        description="Join 30,000+ worldschooling families using Nomad Nurture Academy's AI-powered learning platform. Offline curriculum, cultural immersion, standards compliance. Try free today!"
        keywords="worldschooling learning app, worldschooling platform, nomad education, travel learning, homeschool travel, educational apps for travelers, AI tutoring, offline learning, cultural immersion"
        ogTitle="World's First AI-Powered Worldschooling Learning Platform"
        ogDescription="Transform any destination into a world-class classroom. AI-adapted curriculum for ages 2-12, works offline, culturally immersive, standards-compliant."
        structuredData={structuredData}
      />
      
      <Header activeView={activeView} onViewChange={setActiveView} />

      {/* Hero Section */}
      <section className="py-16 lg:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-purple/5 via-transparent to-ocean-teal/5"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="bg-gradient-to-r from-primary-purple to-primary-blue text-white mb-6 animate-pulse" data-testid="badge-worldschooling-leader">
                🌟 #1 Worldschooling Learning App
              </Badge>
              <h1 className="font-nunito font-bold text-4xl lg:text-6xl leading-tight mb-6" data-testid="text-hero-title">
                The World's First 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-purple to-ocean-teal"> AI-Powered Worldschooling </span>
                Platform
              </h1>
              <p className="text-2xl lg:text-3xl font-medium text-gray-700 mb-6" data-testid="text-hero-subtitle">
                Transform every destination into your child's personalized classroom with AI-adapted learning that travels with you.
              </p>
              
              {/* Key Benefits */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
                <Badge className="bg-ocean-teal/20 text-ocean-teal text-sm px-3 py-2" data-testid="badge-offline-ready">
                  <WifiOff className="w-4 h-4 mr-1" />
                  Offline-Ready
                </Badge>
                <Badge className="bg-primary-purple/20 text-primary-purple text-sm px-3 py-2" data-testid="badge-ai-powered">
                  <Brain className="w-4 h-4 mr-1" />
                  AI-Powered
                </Badge>
                <Badge className="bg-forest-green/20 text-forest-green text-sm px-3 py-2" data-testid="badge-standards-aligned">
                  <Shield className="w-4 h-4 mr-1" />
                  Standards-Aligned
                </Badge>
                <Badge className="bg-coral-pink/20 text-coral-pink text-sm px-3 py-2" data-testid="badge-cultural-immersion">
                  <Globe className="w-4 h-4 mr-1" />
                  Cultural Immersion
                </Badge>
                <Badge className="bg-sunshine-yellow/20 text-warm-orange text-sm px-3 py-2" data-testid="badge-ages-2-12">
                  <Users className="w-4 h-4 mr-1" />
                  Ages 2-12
                </Badge>
                <Badge className="bg-primary-blue/20 text-primary-blue text-sm px-3 py-2" data-testid="badge-family-focused">
                  <Trophy className="w-4 h-4 mr-1" />
                  Family-Focused
                </Badge>
              </div>

              <p className="text-lg sm:text-xl mb-8 text-gray-600" data-testid="text-hero-description">
                <strong>Join 30,000+ worldschooling families</strong> using our comprehensive nomad education platform. 
                From Bali rice fields to Patagonian peaks - learning happens everywhere with curriculum that adapts to your child's pace and your family's adventures.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center mb-8">
                <Button 
                  size="lg" 
                  className="w-full sm:w-auto bg-gradient-to-r from-primary-purple to-primary-blue hover:from-primary-blue hover:to-ocean-teal text-white font-bold px-8 py-6 text-lg rounded-xl transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
                  data-testid="button-start-free-trial"
                  onClick={() => window.location.href = '/api/auth/demo-login'}
                >
                  <div className="flex items-center space-x-2">
                    <Zap className="w-5 h-5" />
                    <span>Start Free Trial - Try 3 Activities</span>
                  </div>
                </Button>
                <div className="text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <CheckCircle className="w-4 h-4 text-forest-green" />
                    <span>No credit card required</span>
                  </div>
                  <div className="flex items-center space-x-1 mt-1">
                    <CheckCircle className="w-4 h-4 text-forest-green" />
                    <span>14-day money-back guarantee</span>
                  </div>
                </div>
              </div>

              {/* Social Proof */}
              <div className="flex items-center space-x-6 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <div className="flex -space-x-2">
                    <div className="w-8 h-8 bg-primary-purple rounded-full flex items-center justify-center text-white text-xs">M</div>
                    <div className="w-8 h-8 bg-ocean-teal rounded-full flex items-center justify-center text-white text-xs">S</div>
                    <div className="w-8 h-8 bg-coral-pink rounded-full flex items-center justify-center text-white text-xs">A</div>
                    <div className="w-8 h-8 bg-forest-green rounded-full flex items-center justify-center text-white text-xs">+</div>
                  </div>
                  <span>30,000+ families worldwide</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-sunshine-yellow fill-current" />
                  <span>4.9/5 rating from parents</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Globe className="w-4 h-4 text-ocean-teal" />
                  <span>85+ countries</span>
                </div>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end relative">
              <img 
                src={mascotCharacter} 
                alt="Nomad Nurture Academy AI Learning Companion - Worldschooling Education Mascot" 
                className="w-96 h-auto max-w-full drop-shadow-2xl"
                data-testid="img-mascot-hero"
              />

              {/* Floating achievement elements with enhanced animations */}
              <div className="absolute top-8 right-8 bg-gradient-to-r from-sunshine-yellow to-warm-orange p-3 rounded-full shadow-xl animate-bounce">
                <Star className="w-6 h-6 text-white" />
              </div>
              <div className="absolute bottom-12 left-8 bg-gradient-to-r from-ocean-teal to-primary-blue p-3 rounded-full shadow-xl animate-pulse">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div className="absolute top-1/2 left-0 bg-gradient-to-r from-coral-pink to-primary-purple p-2 rounded-full shadow-lg animate-ping">
                <Brain className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Worldschooling Families Choose Us */}
      <section className="py-20 bg-gradient-to-br from-primary-purple to-primary-blue text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="font-nunito font-bold text-3xl lg:text-5xl mb-6" data-testid="text-why-choose-title">
              Why 30,000+ Worldschooling Families Choose Nomad Nurture Academy
            </h2>
            <p className="text-xl opacity-90 max-w-4xl mx-auto mb-8" data-testid="text-why-choose-subtitle">
              The only nomad education platform built specifically for traveling families—combining rigorous academics with cultural immersion and AI-powered personalization.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            <Card className="bg-white/10 backdrop-blur-sm border-0 hover:bg-white/15 transition-all group">
              <CardContent className="p-8 text-center">
                <div className="bg-gradient-to-r from-sunshine-yellow to-warm-orange p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-ai-adaptivity">
                  AI-Powered Learning That Travels
                </h3>
                <p className="opacity-90 text-base leading-relaxed" data-testid="text-feature-ai-adaptivity-desc">
                  Our AI tutor adapts to your child's learning style and pace, whether you're in a Tokyo café or a Costa Rican rainforest. Personalized lessons that work anywhere.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-0 hover:bg-white/15 transition-all group">
              <CardContent className="p-8 text-center">
                <div className="bg-gradient-to-r from-ocean-teal to-primary-blue p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <WifiOff className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-offline-first">
                  100% Offline-Ready Curriculum
                </h3>
                <p className="opacity-90 text-base leading-relaxed" data-testid="text-feature-offline-first-desc">
                  No WiFi? No problem. Our complete curriculum works offline, perfect for remote destinations. Download lessons before you go and learn anywhere.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-0 hover:bg-white/15 transition-all group">
              <CardContent className="p-8 text-center">
                <div className="bg-gradient-to-r from-coral-pink to-primary-purple p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <Globe className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-cultural-immersion">
                  Cultural Immersion Built-In
                </h3>
                <p className="opacity-90 text-base leading-relaxed" data-testid="text-feature-cultural-immersion-desc">
                  Turn every destination into a learning opportunity. Our activities incorporate local culture, history, and languages for authentic worldschooling experiences.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-0 hover:bg-white/15 transition-all group">
              <CardContent className="p-8 text-center">
                <div className="bg-gradient-to-r from-forest-green to-ocean-teal p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-standards-compliance">
                  Standards-Compliant & Transferable
                </h3>
                <p className="opacity-90 text-base leading-relaxed" data-testid="text-feature-standards-compliance-desc">
                  Aligned with CCSS, UK National Curriculum, and international standards. Easy transition back to traditional schooling with comprehensive progress reports.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-0 hover:bg-white/15 transition-all group">
              <CardContent className="p-8 text-center">
                <div className="bg-gradient-to-r from-primary-purple to-coral-pink p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-community-support">
                  Global Nomad Community
                </h3>
                <p className="opacity-90 text-base leading-relaxed" data-testid="text-feature-community-support-desc">
                  Connect with worldschooling families worldwide. Share experiences, plan meetups, and get local recommendations from families who've been there.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-0 hover:bg-white/15 transition-all group">
              <CardContent className="p-8 text-center">
                <div className="bg-gradient-to-r from-sunshine-yellow to-coral-pink p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <BarChart3 className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-progress-tracking">
                  Comprehensive Progress Tracking
                </h3>
                <p className="opacity-90 text-base leading-relaxed" data-testid="text-feature-progress-tracking-desc">
                  Detailed analytics and exportable reports make it easy to track learning goals, demonstrate progress, and maintain academic records on the road.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center space-x-8 mb-8 p-6 bg-white/10 backdrop-blur-sm rounded-2xl">
              <div className="text-center">
                <div className="text-3xl font-bold text-sunshine-yellow">30,000+</div>
                <div className="text-sm opacity-80">Families worldwide</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-sunshine-yellow">85+</div>
                <div className="text-sm opacity-80">Countries served</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-sunshine-yellow">4.9★</div>
                <div className="text-sm opacity-80">Parent rating</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-sunshine-yellow">98%</div>
                <div className="text-sm opacity-80">Would recommend</div>
              </div>
            </div>
            
            <Button 
              size="lg" 
              className="bg-white text-primary-purple hover:bg-gray-100 text-lg px-10 py-4 rounded-xl font-bold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
              onClick={() => window.location.href = "/about"}
              data-testid="button-learn-more-worldschooling"
            >
              Learn More About Our Worldschooling Approach
            </Button>
          </div>
        </div>
      </section>

      {/* Worldschooling Family Testimonials */}
      <section className="py-20 bg-gradient-to-br from-mint-fresh/20 to-ocean-teal/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-nunito font-bold text-3xl lg:text-5xl text-gray-900 mb-6" data-testid="text-testimonials-title">
              What Worldschooling Families Are Saying
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto" data-testid="text-testimonials-subtitle">
              Real stories from nomad families using Nomad Nurture Academy to transform their children's education
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            <Card className="bg-white shadow-xl border-0 hover:shadow-2xl transition-shadow">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <div className="flex text-sunshine-yellow">
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                  </div>
                  <span className="ml-2 text-gray-500 text-sm">★★★★★</span>
                </div>
                <blockquote className="text-gray-700 text-lg leading-relaxed mb-6" data-testid="text-testimonial-1">
                  "We've been worldschooling for 3 years across 15 countries. This is the first platform that actually gets it. The AI adapts to my daughter's learning style, works offline, and turns our travels into meaningful education."
                </blockquote>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-primary-purple to-ocean-teal rounded-full flex items-center justify-center text-white font-bold">
                    S
                  </div>
                  <div className="ml-4">
                    <div className="font-semibold text-gray-900">Sarah & Emma Chen</div>
                    <div className="text-gray-500 text-sm">Currently in Chiang Mai, Thailand • Age 8</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white shadow-xl border-0 hover:shadow-2xl transition-shadow">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <div className="flex text-sunshine-yellow">
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                  </div>
                  <span className="ml-2 text-gray-500 text-sm">★★★★★</span>
                </div>
                <blockquote className="text-gray-700 text-lg leading-relaxed mb-6" data-testid="text-testimonial-2">
                  "The cultural immersion activities are incredible! My twins learned about Roman engineering while exploring the Colosseum, then did math problems using ancient Roman numerals. Pure genius!"
                </blockquote>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-coral-pink to-sunshine-yellow rounded-full flex items-center justify-center text-white font-bold">
                    M
                  </div>
                  <div className="ml-4">
                    <div className="font-semibold text-gray-900">Marcus & Leo Rodriguez</div>
                    <div className="text-gray-500 text-sm">Currently in Rome, Italy • Ages 10 & 12</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white shadow-xl border-0 hover:shadow-2xl transition-shadow">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <div className="flex text-sunshine-yellow">
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                  </div>
                  <span className="ml-2 text-gray-500 text-sm">★★★★★</span>
                </div>
                <blockquote className="text-gray-700 text-lg leading-relaxed mb-6" data-testid="text-testimonial-3">
                  "As former teachers, we were skeptical about nomad education apps. But the curriculum standards compliance and progress reports are impressive. Our daughter easily transitioned back to UK schools after 18 months of worldschooling."
                </blockquote>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-forest-green to-ocean-teal rounded-full flex items-center justify-center text-white font-bold">
                    J
                  </div>
                  <div className="ml-4">
                    <div className="font-semibold text-gray-900">James & Olivia Thompson</div>
                    <div className="text-gray-500 text-sm">Back in London, UK • Age 7</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Interactive Learning Map Preview */}
          <div className="bg-white rounded-2xl shadow-2xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-sunshine-yellow/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-ocean-teal/20 rounded-full blur-2xl"></div>

            <div className="relative z-10">
              <div className="text-center mb-8">
                <h3 className="font-nunito font-bold text-2xl lg:text-3xl text-gray-900 mb-4" data-testid="text-world-map-title">
                  Turn Every Destination Into Your Child's Classroom
                </h3>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto" data-testid="text-world-map-subtitle">
                  Our interactive worldschooling map helps you discover educational opportunities, connect with local families, and track your learning journey across the globe.
                </p>
              </div>
              
              <img 
                src={worldMap} 
                alt="Interactive Worldschooling Map - Track learning opportunities across 85+ countries" 
                className="w-full h-auto rounded-xl mb-8"
                data-testid="img-world-map-preview"
              />

              <div className="text-center">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary-purple">2,500+</div>
                    <div className="text-sm text-gray-600">Educational Activities</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-ocean-teal">85+</div>
                    <div className="text-sm text-gray-600">Countries Covered</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-coral-pink">750+</div>
                    <div className="text-sm text-gray-600">Cities & Destinations</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-forest-green">12</div>
                    <div className="text-sm text-gray-600">Languages Supported</div>
                  </div>
                </div>
                
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-ocean-teal to-primary-blue hover:from-primary-blue hover:to-primary-purple text-white px-10 py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                  data-testid="button-explore-worldschooling-map"
                >
                  <Globe className="mr-2 w-5 h-5" />
                  Explore Our Worldschooling Map
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Achievement System Preview */}
      <section className="py-16 bg-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-20 h-20 bg-coral-pink/10 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-32 h-32 bg-forest-green/10 rounded-full blur-2xl animate-pulse delay-300"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-4" data-testid="text-achievements-title">
              Celebrate Every Milestone
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto" data-testid="text-achievements-subtitle">
              Our gamified learning system rewards curiosity, progress, and cultural discoveries with passport stamps and achievement badges
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <img 
                src={achievementBadges} 
                alt="Achievement badges including Young Explorer, Super Curious, Learning Achievement, and more" 
                className="w-full h-auto rounded-2xl shadow-lg"
                data-testid="img-achievement-badges"
              />
            </div>
            <div className="space-y-8">
              <div className="flex items-start space-x-4">
                <div className="bg-sunshine-yellow p-4 rounded-xl flex-shrink-0">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="font-nunito font-bold text-xl text-gray-900 mb-2" data-testid="text-feature-passport">Passport Stamps</h3>
                  <p className="text-gray-600 text-lg" data-testid="text-feature-passport-desc">Collect unique stamps for each country and culture explored, building a digital passport of your family's adventures</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-ocean-teal p-4 rounded-xl flex-shrink-0">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="font-nunito font-bold text-xl text-gray-900 mb-2" data-testid="text-feature-badges">Learning Badges</h3>
                  <p className="text-gray-600 text-lg" data-testid="text-feature-badges-desc">Earn special badges like 'Young Explorer', 'Super Curious', and 'Resilient Reader' for mastering subjects and developing skills</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-coral-pink p-4 rounded-xl flex-shrink-0">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="font-nunito font-bold text-xl text-gray-900 mb-2" data-testid="text-feature-discoveries">Cultural Discoveries</h3>
                  <p className="text-gray-600 text-lg" data-testid="text-feature-discoveries-desc">Unlock achievements for experiencing local traditions, trying new foods, and connecting with communities worldwide</p>
                </div>
              </div>

              <div className="mt-8">
                <Button 
                  size="lg" 
                  className="bg-primary-purple hover:bg-primary-blue text-white px-8"
                  data-testid="button-see-achievements"
                >
                  See All Achievements
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section className="py-16 bg-white" id="features">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-4" data-testid="text-features-title">
              Everything You Need for Global Learning
            </h2>
            <p className="text-xl text-gray-600" data-testid="text-features-subtitle">
              A comprehensive platform designed specifically for worldschooling families
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-primary-purple/20 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <GraduationCap className="text-primary-purple w-8 h-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-curriculum">Globally Recognized Curriculum</h3>
                <p className="text-gray-600" data-testid="text-feature-curriculum-desc">Aligned with international standards and easily transferable to traditional schools</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-ocean-teal/20 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <Brain className="text-ocean-teal w-8 h-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-ai">AI-Powered Adaptivity</h3>
                <p className="text-gray-600" data-testid="text-feature-ai-desc">Personalized learning paths that adapt to your child's pace and learning style</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-sky-blue/30 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <WifiOff className="text-primary-blue w-8 h-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-offline">Offline-First Learning</h3>
                <p className="text-gray-600" data-testid="text-feature-offline-desc">Core lessons work without internet, perfect for remote destinations</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-mint-fresh/50 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <Trophy className="text-forest-green w-8 h-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-gamified">Gamified Engagement</h3>
                <p className="text-gray-600" data-testid="text-feature-gamified-desc">Fun, interactive learning with rewards, badges, and achievement tracking</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-sunshine-yellow/30 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <BarChart3 className="text-warm-orange w-8 h-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-analytics">Comprehensive Analytics</h3>
                <p className="text-gray-600" data-testid="text-feature-analytics-desc">Detailed progress reports and exportable documentation for school transitions</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-coral-pink/20 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <Users className="text-coral-pink w-8 h-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-community">Global Community</h3>
                <p className="text-gray-600" data-testid="text-feature-community-desc">Connect with other worldschooling families and share experiences</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Final CTA - Join the Worldschooling Revolution */}
      <section className="py-20 bg-gradient-to-br from-primary-purple via-primary-blue to-ocean-teal text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
        
        {/* Floating elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-sunshine-yellow/20 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-coral-pink/20 rounded-full blur-2xl animate-pulse delay-300"></div>
        <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-forest-green/20 rounded-full blur-lg animate-bounce delay-500"></div>
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="mb-8">
            <Badge className="bg-white/20 text-white hover:bg-white/30 mb-6 animate-pulse" data-testid="badge-limited-time">
              🚀 Limited Time: First 1,000 Families Get Premium Features Free for 6 Months
            </Badge>
          </div>
          
          <h2 className="font-nunito font-bold text-4xl lg:text-6xl mb-6" data-testid="text-final-cta-title">
            Join the Worldschooling Revolution
          </h2>
          <p className="text-xl lg:text-2xl mb-8 opacity-95 max-w-4xl mx-auto leading-relaxed" data-testid="text-final-cta-subtitle">
            Give your children an education that travels the world, adapts to their needs, and prepares them for a global future. 
            <strong className="text-sunshine-yellow"> Start your worldschooling journey with AI-powered learning today.</strong>
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12">
            <Button 
              size="lg" 
              className="w-full sm:w-auto bg-white text-primary-purple hover:bg-gray-100 font-bold text-xl px-12 py-6 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
              onClick={() => window.location.href = "/onboarding/age-selection"}
              data-testid="button-start-worldschooling-journey"
            >
              <div className="flex items-center space-x-3">
                <Zap className="w-6 h-6" />
                <span>Start Your Worldschooling Journey Free</span>
              </div>
            </Button>
            
            <div className="text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start space-x-2 text-lg font-semibold mb-2">
                <CheckCircle className="w-5 h-5 text-sunshine-yellow" />
                <span>Try 3 Activities Free</span>
              </div>
              <div className="flex items-center justify-center sm:justify-start space-x-2 text-lg font-semibold mb-2">
                <CheckCircle className="w-5 h-5 text-sunshine-yellow" />
                <span>No Credit Card Required</span>
              </div>
              <div className="flex items-center justify-center sm:justify-start space-x-2 text-lg font-semibold">
                <CheckCircle className="w-5 h-5 text-sunshine-yellow" />
                <span>Cancel Anytime</span>
              </div>
            </div>
          </div>
          
          {/* Final Social Proof */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-4xl font-bold text-sunshine-yellow mb-2">30,000+</div>
              <div className="text-lg opacity-90">Worldschooling Families</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-sunshine-yellow mb-2">85+</div>
              <div className="text-lg opacity-90">Countries</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-sunshine-yellow mb-2">4.9★</div>
              <div className="text-lg opacity-90">Average Rating</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-sunshine-yellow mb-2">2,500+</div>
              <div className="text-lg opacity-90">Learning Activities</div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}