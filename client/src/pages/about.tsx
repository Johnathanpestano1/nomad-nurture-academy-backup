import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Globe2,
  Heart,
  Lightbulb,
  Users,
  Map,
  Star,
  Compass,
  BookOpen
} from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/20 via-mint-fresh/30 to-sky-blue/20 relative overflow-hidden">
      {/* Playful Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-32 left-20 w-24 h-24 bg-primary-purple/10 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-60 right-32 w-32 h-32 bg-coral-pink/15 rounded-lg rotate-45 blur-lg animate-bounce delay-300"></div>
        <div className="absolute bottom-40 left-1/3 w-28 h-28 bg-ocean-teal/10 rounded-full blur-2xl animate-pulse delay-700"></div>
        <div className="absolute bottom-60 right-1/4 w-36 h-36 bg-sunshine-yellow/15 rounded-xl rotate-12 blur-lg animate-bounce delay-500"></div>
      </div>

      <div className="relative z-10">
        <Header activeView="parent" onViewChange={() => {}} />

        {/* Hero Section */}
        <section className="py-16 bg-gradient-to-br from-primary-purple to-primary-blue text-white relative">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center">
              <h1 className="font-nunito font-bold text-4xl lg:text-5xl mb-6" data-testid="text-about-title">
                About Nomad Nurture Academy
              </h1>
              <p className="text-xl opacity-90 max-w-3xl mx-auto" data-testid="text-about-subtitle">
                The world's first school designed for families on the move—where learning happens everywhere, 
                curiosity leads the way, and the world is our greatest classroom.
              </p>
            </div>
          </div>
        </section>

        {/* Manifesto Section */}
        <section className="py-16 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-4" data-testid="text-manifesto-title">
                Our Manifesto
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto" data-testid="text-manifesto-intro">
                These beliefs guide everything we do at Nomad Nurture Academy
              </p>
            </div>

            <div className="max-w-4xl mx-auto">
              <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-0">
                <CardContent className="p-8">
                  <div className="space-y-4 text-lg leading-relaxed text-gray-700">
                    <p className="flex items-start space-x-3" data-testid="text-belief-1">
                      <Globe2 className="w-6 h-6 text-ocean-teal mt-1 flex-shrink-0" />
                      <span>We believe the world is our greatest classroom.</span>
                    </p>
                    <p className="flex items-start space-x-3" data-testid="text-belief-2">
                      <Star className="w-6 h-6 text-sunshine-yellow mt-1 flex-shrink-0" />
                      <span>We believe every child is a natural explorer, artist, scientist, and storyteller.</span>
                    </p>
                    <p className="flex items-start space-x-3" data-testid="text-belief-3">
                      <Compass className="w-6 h-6 text-primary-purple mt-1 flex-shrink-0" />
                      <span>We believe education should move with you—adapting to your family's dreams, journeys, and discoveries.</span>
                    </p>
                    <p className="flex items-start space-x-3" data-testid="text-belief-4">
                      <Lightbulb className="w-6 h-6 text-coral-pink mt-1 flex-shrink-0" />
                      <span>We believe in learning fueled by curiosity, not confined by four walls.</span>
                    </p>
                    <p className="flex items-start space-x-3" data-testid="text-belief-5">
                      <Users className="w-6 h-6 text-forest-green mt-1 flex-shrink-0" />
                      <span>We believe families and communities, from Chiang Mai to Cape Town, are essential partners on this lifelong adventure.</span>
                    </p>
                    <p className="flex items-start space-x-3" data-testid="text-belief-6">
                      <Map className="w-6 h-6 text-ocean-teal mt-1 flex-shrink-0" />
                      <span>We believe that every stamp in your passport, new friend, and question asked is a lesson worth celebrating.</span>
                    </p>
                  </div>
                  
                  <div className="mt-8 pt-6 border-t border-gray-200">
                    <p className="text-xl font-medium text-primary-purple text-center" data-testid="text-manifesto-conclusion">
                      At Nomad Nurture Academy, we nurture wonder, resilience, and a sense of global belonging—empowering children to thrive, wherever life takes them.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Vision Statement */}
        <section className="py-16 bg-gradient-to-r from-mint-fresh/30 to-lavender/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-6" data-testid="text-vision-title">
                Our Vision
              </h2>
              <Card className="max-w-4xl mx-auto bg-white/80 backdrop-blur-sm shadow-lg border-0">
                <CardContent className="p-8">
                  <p className="text-xl leading-relaxed text-gray-700" data-testid="text-vision-statement">
                    To empower a new generation of globally-minded, curious, and adaptable learners—supported by their families—through a flexible, child-led education that travels as far and wide as their imaginations.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Philosophy Section */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-4" data-testid="text-philosophy-title">
                Our Philosophy
              </h2>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto" data-testid="text-philosophy-intro">
                At Nomad Nurture Academy, we don't believe learning happens only at a desk or between four walls.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {/* Core Principles */}
              <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-0 hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <BookOpen className="w-8 h-8 text-primary-purple mr-3" />
                    <h3 className="font-nunito font-bold text-xl" data-testid="text-principle-1-title">Child-led Inquiry</h3>
                  </div>
                  <p className="text-gray-600" data-testid="text-principle-1-desc">
                    Children are co-constructors of their learning, making choices and charting projects with educators as guides.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-0 hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <Globe2 className="w-8 h-8 text-ocean-teal mr-3" />
                    <h3 className="font-nunito font-bold text-xl" data-testid="text-principle-2-title">Global Citizenship</h3>
                  </div>
                  <p className="text-gray-600" data-testid="text-principle-2-desc">
                    Cultural immersion shapes empathy, open-mindedness, and adaptability through travel and local projects.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-0 hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <Heart className="w-8 h-8 text-coral-pink mr-3" />
                    <h3 className="font-nunito font-bold text-xl" data-testid="text-principle-3-title">Holistic Growth</h3>
                  </div>
                  <p className="text-gray-600" data-testid="text-principle-3-desc">
                    Social-emotional wellness, creativity, and joy in learning hold equal weight to academic mastery.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-0 hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <Users className="w-8 h-8 text-forest-green mr-3" />
                    <h3 className="font-nunito font-bold text-xl" data-testid="text-principle-4-title">Family Partnership</h3>
                  </div>
                  <p className="text-gray-600" data-testid="text-principle-4-desc">
                    Parents are valued co-educators with strong global and local support networks.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-0 hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <Compass className="w-8 h-8 text-sunshine-yellow mr-3" />
                    <h3 className="font-nunito font-bold text-xl" data-testid="text-principle-5-title">Flexibility & Flow</h3>
                  </div>
                  <p className="text-gray-600" data-testid="text-principle-5-desc">
                    Learning can happen synchronously or asynchronously based on travel and life rhythms.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-0 hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <Lightbulb className="w-8 h-8 text-primary-blue mr-3" />
                    <h3 className="font-nunito font-bold text-xl" data-testid="text-principle-6-title">Experiential Learning</h3>
                  </div>
                  <p className="text-gray-600" data-testid="text-principle-6-desc">
                    Knowledge through meaningful, hands-on experiences—history at ruins, science in tidepools, math in markets.
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Philosophy Summary */}
            <div className="text-center">
              <Card className="max-w-4xl mx-auto bg-gradient-to-r from-primary-purple to-primary-blue text-white">
                <CardContent className="p-8">
                  <h3 className="font-nunito font-bold text-2xl mb-4" data-testid="text-summary-title">
                    A Worldschooling Model for the 21st Century
                  </h3>
                  <div className="flex flex-wrap justify-center gap-4">
                    <Badge className="bg-white/20 text-white hover:bg-white/30" data-testid="badge-child-led">
                      Child-led
                    </Badge>
                    <Badge className="bg-white/20 text-white hover:bg-white/30" data-testid="badge-hands-on">
                      Hands-on
                    </Badge>
                    <Badge className="bg-white/20 text-white hover:bg-white/30" data-testid="badge-globally-connected">
                      Globally connected
                    </Badge>
                    <Badge className="bg-white/20 text-white hover:bg-white/30" data-testid="badge-family-empowering">
                      Family-empowering
                    </Badge>
                    <Badge className="bg-white/20 text-white hover:bg-white/30" data-testid="badge-designed-for-change">
                      Designed for change
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-primary-purple via-primary-blue to-coral relative overflow-hidden">
          {/* Background decorative elements */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-xl animate-pulse"></div>
            <div className="absolute bottom-20 right-20 w-24 h-24 bg-sunshine-yellow/20 rounded-lg rotate-45 blur-lg animate-bounce delay-300"></div>
            <div className="absolute top-1/2 left-1/3 w-20 h-20 bg-coral-pink/15 rounded-full blur-lg animate-pulse delay-500"></div>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center text-white">
              <h2 className="font-nunito font-bold text-4xl lg:text-5xl mb-6" data-testid="text-cta-title">
                Ready to Transform Your Child's Learning Journey?
              </h2>
              <p className="text-xl opacity-90 max-w-3xl mx-auto mb-8" data-testid="text-cta-subtitle">
                Try 3 activities free, then get 14 days free trial when you sign up
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                <button
                  onClick={() => window.location.href = "/onboarding/age-selection"}
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-white hover:bg-gray-100 text-primary-purple px-8 py-6 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden group"
                  data-testid="button-start-free-cta"
                >
                  <span className="relative z-10 flex items-center space-x-2">
                    <span>✨ Start Free Now</span>
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-sunshine-yellow/20 via-transparent to-sunshine-yellow/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
                
                <button
                  onClick={() => window.location.href = "/pricing"}
                  className="inline-flex items-center justify-center px-8 py-6 rounded-full font-semibold text-lg border-2 border-white text-white hover:bg-white hover:text-primary-purple transition-all duration-300"
                  data-testid="button-view-pricing"
                >
                  View Pricing
                </button>
              </div>

              <div className="flex flex-wrap justify-center gap-6 text-sm opacity-90">
                <div className="flex items-center">
                  <Star className="w-5 h-5 mr-2" />
                  No credit card required
                </div>
                <div className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Join 10,000+ families
                </div>
                <div className="flex items-center">
                  <Globe2 className="w-5 h-5 mr-2" />
                  Works offline
                </div>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}