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
  BarChart3
} from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="bg-coral p-2 rounded-xl">
                <Globe className="text-white w-6 h-6" />
              </div>
              <div>
                <h1 className="font-nunito font-bold text-xl text-gray-900">Nomad Nurture</h1>
                <p className="text-sm text-gray-600">Academy</p>
              </div>
            </div>
            
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#features" className="text-gray-700 hover:text-coral transition-colors">Features</a>
              <a href="#community" className="text-gray-700 hover:text-coral transition-colors">Community</a>
              <a href="#pricing" className="text-gray-700 hover:text-coral transition-colors">Pricing</a>
            </nav>

            <div className="flex items-center space-x-4">
              <Button 
                variant="outline" 
                className="border-coral text-coral hover:bg-coral hover:text-white"
                onClick={() => window.location.href = "/api/login"}
                data-testid="button-login"
              >
                Sign In
              </Button>
              <Button 
                className="bg-coral hover:bg-red-600 text-white"
                onClick={() => window.location.href = "/api/login"}
                data-testid="button-get-started"
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="bg-turquoise hover:bg-turquoise text-white mb-6" data-testid="badge-new-platform">
                ✨ New Platform Launch
              </Badge>
              <h1 className="font-nunito font-bold text-4xl lg:text-6xl leading-tight mb-6" data-testid="text-hero-title">
                Learn While You 
                <span className="text-sunny"> Explore</span> 
                the World
              </h1>
              <p className="text-xl lg:text-2xl mb-8 text-gray-600" data-testid="text-hero-description">
                A complete worldschooling platform for families on the move. Globally recognized curriculum meets adventure-based learning.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  className="bg-coral hover:bg-red-600 text-white text-lg px-8"
                  onClick={() => window.location.href = "/api/login"}
                  data-testid="button-start-trial"
                >
                  Start Free Trial
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-coral text-coral hover:bg-coral hover:text-white text-lg px-8"
                  data-testid="button-watch-demo"
                >
                  <BookOpen className="mr-2 w-5 h-5" />
                  Watch Demo
                </Button>
              </div>
            </div>
            
            <div className="relative">
              <Card className="bg-white/80 backdrop-blur-sm shadow-2xl">
                <CardContent className="p-8">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-coral rounded-full mx-auto mb-4 flex items-center justify-center">
                      <Users className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-nunito font-bold text-xl" data-testid="text-demo-title">Join 2,500+ Families</h3>
                    <p className="text-gray-600" data-testid="text-demo-subtitle">Learning across 45 countries</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="text-center p-4 bg-mint rounded-lg">
                      <Trophy className="w-6 h-6 mx-auto mb-2 text-green-700" />
                      <p className="font-bold text-lg" data-testid="text-stat-achievements">247</p>
                      <p className="text-xs text-green-700" data-testid="text-stat-achievements-label">Achievements</p>
                    </div>
                    <div className="text-center p-4 bg-sky rounded-lg">
                      <MapPin className="w-6 h-6 mx-auto mb-2 text-blue-700" />
                      <p className="font-bold text-lg" data-testid="text-stat-countries">7</p>
                      <p className="text-xs text-blue-700" data-testid="text-stat-countries-label">Countries</p>
                    </div>
                  </div>
                  
                  <div className="bg-sunny/20 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium" data-testid="text-progress-label">Learning Streak</span>
                      <Star className="w-4 h-4 text-orange-600" />
                    </div>
                    <div className="w-full bg-white rounded-full h-2">
                      <div className="bg-sunny h-2 rounded-full" style={{ width: '85%' }} data-testid="progress-streak"></div>
                    </div>
                    <p className="text-sm text-orange-700 mt-1" data-testid="text-streak-days">15 days strong!</p>
                  </div>
                </CardContent>
              </Card>
              
              {/* Floating badges */}
              <div className="absolute -top-4 -right-4 bg-mint p-3 rounded-full shadow-lg">
                <Star className="w-6 h-6 text-green-700" />
              </div>
              <div className="absolute -bottom-4 -left-4 bg-sunny p-3 rounded-full shadow-lg">
                <Trophy className="w-6 h-6 text-orange-700" />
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
                <div className="w-16 h-16 bg-coral/20 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <GraduationCap className="text-coral w-8 h-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-curriculum">Globally Recognized Curriculum</h3>
                <p className="text-gray-600" data-testid="text-feature-curriculum-desc">Aligned with international standards and easily transferable to traditional schools</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-turquoise/20 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <Brain className="text-turquoise w-8 h-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-ai">AI-Powered Adaptivity</h3>
                <p className="text-gray-600" data-testid="text-feature-ai-desc">Personalized learning paths that adapt to your child's pace and learning style</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-sky/20 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <WifiOff className="text-sky w-8 h-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-offline">Offline-First Learning</h3>
                <p className="text-gray-600" data-testid="text-feature-offline-desc">Core lessons work without internet, perfect for remote destinations</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-mint/20 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <Trophy className="text-mint w-8 h-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-gamified">Gamified Engagement</h3>
                <p className="text-gray-600" data-testid="text-feature-gamified-desc">Fun, interactive learning with rewards, badges, and achievement tracking</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-sunny/20 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <BarChart3 className="text-sunny w-8 h-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-analytics">Comprehensive Analytics</h3>
                <p className="text-gray-600" data-testid="text-feature-analytics-desc">Detailed progress reports and exportable documentation for school transitions</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <Users className="text-purple-600 w-8 h-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-feature-community">Global Community</h3>
                <p className="text-gray-600" data-testid="text-feature-community-desc">Connect with other worldschooling families and share experiences</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-coral to-pink-500 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-nunito font-bold text-3xl lg:text-4xl mb-6" data-testid="text-cta-title">
            Ready to Transform Your Family's Learning Journey?
          </h2>
          <p className="text-xl mb-8 opacity-90" data-testid="text-cta-subtitle">
            Join thousands of families already learning and exploring the world together.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-white text-coral hover:bg-gray-100 text-lg px-8"
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-cta-primary"
            >
              Start Your Free Trial
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-white text-white hover:bg-white hover:text-coral text-lg px-8"
              data-testid="button-cta-secondary"
            >
              Schedule Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-coral p-2 rounded-xl">
                  <Globe className="text-white w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-nunito font-bold text-xl" data-testid="text-footer-brand">Nomad Nurture</h3>
                  <p className="text-sm text-gray-400" data-testid="text-footer-tagline">Academy</p>
                </div>
              </div>
              <p className="text-gray-400 mb-4" data-testid="text-footer-description">
                Empowering worldschooling families with comprehensive, global education solutions.
              </p>
            </div>

            <div>
              <h4 className="font-nunito font-bold text-lg mb-4" data-testid="text-footer-platform">Platform</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="link-curriculum">Curriculum</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="link-learning-paths">Learning Paths</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="link-assessment">Assessment</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="link-reports">Reports</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-nunito font-bold text-lg mb-4" data-testid="text-footer-community">Community</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="link-forums">Forums</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="link-events">Local Events</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="link-resources">Resource Library</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="link-stories">Success Stories</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-nunito font-bold text-lg mb-4" data-testid="text-footer-support">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="link-help">Help Center</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="link-getting-started">Getting Started</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="link-contact">Contact Us</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="link-privacy">Privacy Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center">
            <p className="text-gray-400" data-testid="text-copyright">
              &copy; 2024 Nomad Nurture Academy. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
