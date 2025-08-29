import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FeltButton, FeltCard } from "@/components/ui/felt-components";
import HeroLandscape from "@/components/hero/HeroLandscape";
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
  BarChart3
} from "lucide-react";
import mascotCharacter from "@assets/Nomad Nature Academy Mascot - logo transparent_1755746100960.png";
import worldMap from "@/assets/branding/world-map.png";
import achievementBadges from "@/assets/branding/achievement-badges.png";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { useState } from "react";
import Link from "next/link";

export default function Landing() {
  const [activeView, setActiveView] = useState<'parent' | 'child'>('parent');

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/30 to-sky-blue/20">
      <Header activeView={activeView} onViewChange={setActiveView} />

      {/* Hero Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-felt-warm/20 via-felt-sky/10 to-felt-lavender/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="bg-felt-coral hover:bg-pink-400 text-white mb-6 px-6 py-2 text-lg rounded-full shadow-felt" data-testid="badge-new-platform">
              ✨ Start Your Child's Global Learning Adventure Today - Free!
            </Badge>
            <h1 className="font-child-friendly text-4xl lg:text-7xl leading-tight mb-6 bg-gradient-to-r from-felt-sky to-felt-lavender bg-clip-text text-transparent" data-testid="text-hero-title">
              Welcome to Nomad Nurture Academy
            </h1>
            <p className="text-2xl lg:text-3xl font-nunito font-medium text-felt-earth mb-6" data-testid="text-hero-subtitle">
              Where the world becomes your child's classroom ✈️🌍
            </p>
          </div>

          {/* 3D Felt Landscape */}
          <div className="mb-12">
            <HeroLandscape />
          </div>

          {/* Value Proposition & CTA */}
          <div className="text-center">
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              <Badge className="bg-felt-sage text-white text-lg px-6 py-3 rounded-full shadow-felt" data-testid="badge-child-led">
                🧒 Child-led Learning
              </Badge>
              <Badge className="bg-felt-sunset text-white text-lg px-6 py-3 rounded-full shadow-felt" data-testid="badge-globally-connected">
                🌍 Globally Connected
              </Badge>
              <Badge className="bg-felt-coral text-white text-lg px-6 py-3 rounded-full shadow-felt" data-testid="badge-wonder-fueled">
                ✨ Wonder-fueled
              </Badge>
            </div>
            
            <p className="text-lg sm:text-xl font-parent max-w-4xl mx-auto mb-8 text-felt-earth/80" data-testid="text-hero-description">
              Transform any location into a world-class learning environment with our AI-powered curriculum, 
              gamified achievements, and global community of worldschooling families.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6">
              <FeltButton 
                variant="primary"
                size="lg" 
                className="text-xl px-12 py-4 font-bold"
                data-testid="button-get-started"
              >
                <Link href="/onboarding">Try 3 Activities Free →</Link>
              </FeltButton>
              <FeltButton 
                variant="warm"
                size="lg"
                className="text-xl px-8 py-4"
                data-testid="button-learn-more"
              >
                Watch Demo
              </FeltButton>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center items-center gap-6 text-sm text-felt-earth/60">
              <span className="flex items-center gap-2">
                ✅ No Credit Card Required
              </span>
              <span className="flex items-center gap-2">
                🔒 COPPA Compliant
              </span>
              <span className="flex items-center gap-2">
                ❌ Cancel Anytime
              </span>
            </div>

            {/* Social Proof */}
            <div className="mt-6">
              <p className="text-felt-earth/70 font-medium">
                🌟 Join <span className="text-felt-coral font-bold">247+ families</span> exploring right now
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Manifesto Section */}
      <section className="py-16 bg-gradient-to-br from-primary-purple to-primary-blue text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-nunito font-bold text-3xl lg:text-4xl mb-6" data-testid="text-manifesto-title">
              Education Without Borders
            </h2>
            <p className="text-xl opacity-90 max-w-3xl mx-auto mb-8" data-testid="text-manifesto-subtitle">
              Join a global community of families charting their own learning adventures—with the guidance, 
              flexibility, and support you need, every step (and continent) of the way.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-white/10 backdrop-blur-sm border-0 hover:bg-white/20 transition-all">
              <CardContent className="p-6 text-center">
                <Globe className="w-12 h-12 text-sunshine-yellow mx-auto mb-4" />
                <h3 className="font-nunito font-bold text-lg mb-3" data-testid="text-belief-world-classroom">
                  The world is our greatest classroom
                </h3>
                <p className="opacity-90" data-testid="text-belief-world-classroom-desc">
                  Learning happens everywhere, from bustling markets to quiet forests
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-0 hover:bg-white/20 transition-all">
              <CardContent className="p-6 text-center">
                <Star className="w-12 h-12 text-sunshine-yellow mx-auto mb-4" />
                <h3 className="font-nunito font-bold text-lg mb-3" data-testid="text-belief-natural-explorer">
                  Every child is a natural explorer
                </h3>
                <p className="opacity-90" data-testid="text-belief-natural-explorer-desc">
                  Artist, scientist, and storyteller—curiosity leads the way
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-0 hover:bg-white/20 transition-all">
              <CardContent className="p-6 text-center">
                <Users className="w-12 h-12 text-sunshine-yellow mx-auto mb-4" />
                <h3 className="font-nunito font-bold text-lg mb-3" data-testid="text-belief-global-community">
                  Communities are essential partners
                </h3>
                <p className="opacity-90" data-testid="text-belief-global-community-desc">
                  From Chiang Mai to Cape Town, we learn together
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-12">
            <Button 
              size="lg" 
              className="bg-white text-primary-purple hover:bg-gray-100 text-lg px-8 py-4"
              onClick={() => window.location.href = "/about"}
              data-testid="button-read-manifesto"
            >
              Read Our Full Manifesto
            </Button>
          </div>
        </div>
      </section>

      {/* Global Learning Map */}
      <section className="py-16 bg-gradient-to-br from-mint-fresh/20 to-ocean-teal/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-4" data-testid="text-world-map-title">
              Explore. Learn. Grow.
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto" data-testid="text-world-map-subtitle">
              Every destination becomes a classroom. Track your family's learning journey across the globe.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-sunshine-yellow/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-ocean-teal/20 rounded-full blur-2xl"></div>

            <div className="relative z-10">
              <img 
                src={worldMap} 
                alt="Interactive World Map showing global learning opportunities" 
                className="w-full h-auto rounded-xl"
                data-testid="img-world-map-preview"
              />

              <div className="text-center mt-8">
                <p className="text-lg text-gray-600 font-medium mb-4">
                  Connect with families, discover local learning opportunities, and track cultural milestones
                </p>
                <Button 
                  size="lg" 
                  className="bg-ocean-teal hover:bg-primary-blue text-white px-8"
                  data-testid="button-explore-map"
                >
                  <Globe className="mr-2 w-5 h-5" />
                  Explore Interactive Map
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
            <FeltCard texture="normal" color="white" className="hover:shadow-felt-hover transition-all duration-300 border-felt-earth/10">
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 bg-felt-sky/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-felt-soft">
                  <GraduationCap className="text-felt-sky w-10 h-10" />
                </div>
                <h3 className="font-child-friendly text-xl mb-4 text-felt-earth" data-testid="text-feature-curriculum">Globally Recognized Curriculum</h3>
                <p className="text-felt-earth/70 font-parent" data-testid="text-feature-curriculum-desc">Aligned with international standards and easily transferable to traditional schools</p>
              </CardContent>
            </FeltCard>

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

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary-purple to-primary-blue text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-nunito font-bold text-3xl lg:text-4xl mb-6" data-testid="text-cta-title">
            Ready to Transform Your Family's Learning Journey?
          </h2>
          <p className="text-xl mb-8 opacity-90" data-testid="text-cta-subtitle">
            Join thousands of families already learning and exploring the world together.
          </p>
          <div className="flex justify-center">
            <Button 
              size="lg" 
              className="bg-white text-primary-purple hover:bg-gray-100 text-lg px-8"
              onClick={() => window.location.href = "/api/auth/demo-login"}
              data-testid="button-cta-primary"
            >
              Start Your Free Trial
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}