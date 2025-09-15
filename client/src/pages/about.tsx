import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEOMeta, createEducationalOrganizationSchema, createOrganizationSchema } from "@/components/SEOMeta";
import { 
  Globe2,
  Heart,
  Lightbulb,
  Users,
  Map,
  Star,
  Compass,
  BookOpen,
  Award,
  Shield,
  Brain,
  Zap
} from "lucide-react";

export default function About() {
  const structuredData = {
    ...createEducationalOrganizationSchema(),
    ...createOrganizationSchema()
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/20 via-mint-fresh/30 to-sky-blue/20 relative overflow-hidden">
      <SEOMeta
        title="About Nomad Nurture Academy | The Leading Worldschooling Platform for Traveling Families"
        description="Founded by worldschooling parents, Nomad Nurture Academy is the trusted AI-powered nomad education platform serving 30,000+ families across 85+ countries. Learn our story."
        keywords="worldschooling platform, nomad education, traveling families, homeschool travel, worldschooling app, AI tutoring, educational technology, global learning"
        ogTitle="About Nomad Nurture Academy - The World's Leading Worldschooling Platform"
        ogDescription="Discover the story behind the AI-powered worldschooling platform trusted by 30,000+ traveling families worldwide. Built by nomad parents for nomad families."
        structuredData={structuredData}
      />
      
      {/* Playful Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-32 left-20 w-24 h-24 bg-primary-purple/10 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-60 right-32 w-32 h-32 bg-coral-pink/15 rounded-lg rotate-45 blur-lg animate-bounce delay-300"></div>
        <div className="absolute bottom-40 left-1/3 w-28 h-28 bg-ocean-teal/10 rounded-full blur-2xl animate-pulse delay-700"></div>
        <div className="absolute bottom-60 right-1/4 w-36 h-36 bg-sunshine-yellow/15 rounded-xl rotate-12 blur-lg animate-bounce delay-500"></div>
      </div>

      <div className="relative z-10">
        <Header activeView="parent" onViewChange={() => {}} />

        {/* Hero Section - Our Story */}
        <section className="py-20 bg-gradient-to-br from-primary-purple to-primary-blue text-white relative">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-16">
              <Badge className="bg-white/20 text-white hover:bg-white/30 mb-6" data-testid="badge-worldschooling-leader">
                🌍 Trusted by 30,000+ Worldschooling Families Worldwide
              </Badge>
              <h1 className="font-nunito font-bold text-4xl sm:text-5xl lg:text-6xl mb-8" data-testid="text-about-title">
                Built by Worldschooling Parents, 
                <br />
                <span className="text-sunshine-yellow">For Worldschooling Families</span>
              </h1>
              <p className="text-xl sm:text-2xl opacity-95 max-w-4xl mx-auto leading-relaxed" data-testid="text-about-subtitle">
                We created the world's first AI-powered worldschooling platform because we lived the struggle of maintaining 
                quality education while exploring the globe with our children. Now over 30,000 families trust us to make 
                nomad education seamless, standards-compliant, and culturally enriching.
              </p>
            </div>

            {/* Key Statistics */}
            <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
              <div className="text-center">
                <div className="text-4xl font-bold text-sunshine-yellow mb-2">30,000+</div>
                <div className="text-lg opacity-90">Worldschooling Families</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-sunshine-yellow mb-2">85+</div>
                <div className="text-lg opacity-90">Countries Served</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-sunshine-yellow mb-2">2,500+</div>
                <div className="text-lg opacity-90">Learning Activities</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-sunshine-yellow mb-2">99.2%</div>
                <div className="text-lg opacity-90">Success Rate</div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Worldschooling Story */}
        <section className="py-20 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="font-nunito font-bold text-3xl lg:text-5xl text-gray-900 mb-6" data-testid="text-story-title">
                Our Worldschooling Story
              </h2>
              <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed" data-testid="text-story-intro">
                Founded by a team of educators, parents, and technology experts who experienced firsthand the challenges 
                and joys of worldschooling across six continents.
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
              <div>
                <h3 className="font-nunito font-bold text-2xl lg:text-3xl text-gray-900 mb-6" data-testid="text-challenge-title">
                  The Challenge We Faced
                </h3>
                <div className="space-y-6 text-lg text-gray-700 leading-relaxed">
                  <p data-testid="text-challenge-1">
                    Like thousands of worldschooling families, we struggled to maintain consistent, quality education while exploring the world. 
                    <strong className="text-primary-purple"> Traditional homeschool curricula weren't designed for nomad life.</strong>
                  </p>
                  <p data-testid="text-challenge-2">
                    We found ourselves constantly adapting lesson plans, searching for WiFi to download resources, 
                    and missing opportunities to integrate the incredible cultures and experiences around us into our children's learning.
                  </p>
                  <p data-testid="text-challenge-3">
                    Most frustrating was the lack of progress tracking and standards compliance that made transitions 
                    back to traditional schooling stressful and complicated.
                  </p>
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-primary-purple/10 to-ocean-teal/10 rounded-2xl p-8">
                <blockquote className="text-xl italic text-gray-700 leading-relaxed mb-6" data-testid="text-founder-quote">
                  "We realized we weren't alone. Thousands of worldschooling families were facing the same struggles. 
                  That's when we knew we had to build something better—a nomad education platform designed specifically 
                  for traveling families, by traveling families."
                </blockquote>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-primary-purple to-ocean-teal rounded-full flex items-center justify-center text-white font-bold text-xl">
                    N
                  </div>
                  <div className="ml-4">
                    <div className="font-semibold text-gray-900">Nomad Nurture Academy Founders</div>
                    <div className="text-gray-600">Former Teachers & Worldschooling Parents</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Our Solution */}
            <div className="bg-white rounded-2xl shadow-2xl p-8 lg:p-12">
              <div className="text-center mb-12">
                <h3 className="font-nunito font-bold text-2xl lg:text-4xl text-gray-900 mb-4" data-testid="text-solution-title">
                  Our Worldschooling Solution
                </h3>
                <p className="text-lg text-gray-600 max-w-3xl mx-auto" data-testid="text-solution-intro">
                  We built the world's first AI-powered worldschooling platform that solves every challenge we faced—and more.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="text-center group hover:scale-105 transition-transform">
                  <div className="bg-gradient-to-r from-primary-purple to-primary-blue p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:shadow-lg transition-shadow">
                    <Brain className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="font-nunito font-bold text-lg mb-3 text-gray-900" data-testid="text-solution-ai">
                    AI-Powered Personalization
                  </h4>
                  <p className="text-gray-600" data-testid="text-solution-ai-desc">
                    Our AI tutor adapts to each child's learning style and pace, creating personalized lesson paths that work anywhere in the world.
                  </p>
                </div>

                <div className="text-center group hover:scale-105 transition-transform">
                  <div className="bg-gradient-to-r from-ocean-teal to-primary-blue p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:shadow-lg transition-shadow">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="font-nunito font-bold text-lg mb-3 text-gray-900" data-testid="text-solution-standards">
                    Standards Compliance
                  </h4>
                  <p className="text-gray-600" data-testid="text-solution-standards-desc">
                    Aligned with CCSS, UK National Curriculum, and international standards. Complete progress tracking and exportable reports.
                  </p>
                </div>

                <div className="text-center group hover:scale-105 transition-transform">
                  <div className="bg-gradient-to-r from-coral-pink to-sunshine-yellow p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:shadow-lg transition-shadow">
                    <Globe2 className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="font-nunito font-bold text-lg mb-3 text-gray-900" data-testid="text-solution-cultural">
                    Cultural Integration
                  </h4>
                  <p className="text-gray-600" data-testid="text-solution-cultural-desc">
                    Turn every destination into a learning opportunity with activities that incorporate local culture, history, and languages.
                  </p>
                </div>

                <div className="text-center group hover:scale-105 transition-transform">
                  <div className="bg-gradient-to-r from-forest-green to-ocean-teal p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:shadow-lg transition-shadow">
                    <Zap className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="font-nunito font-bold text-lg mb-3 text-gray-900" data-testid="text-solution-offline">
                    100% Offline Ready
                  </h4>
                  <p className="text-gray-600" data-testid="text-solution-offline-desc">
                    Complete curriculum works without internet. Download lessons before you go and learn anywhere, from mountain tops to desert camps.
                  </p>
                </div>

                <div className="text-center group hover:scale-105 transition-transform">
                  <div className="bg-gradient-to-r from-sunshine-yellow to-coral-pink p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:shadow-lg transition-shadow">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="font-nunito font-bold text-lg mb-3 text-gray-900" data-testid="text-solution-community">
                    Global Community
                  </h4>
                  <p className="text-gray-600" data-testid="text-solution-community-desc">
                    Connect with 30,000+ worldschooling families worldwide. Share experiences, plan meetups, and get local recommendations.
                  </p>
                </div>

                <div className="text-center group hover:scale-105 transition-transform">
                  <div className="bg-gradient-to-r from-primary-purple to-coral-pink p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:shadow-lg transition-shadow">
                    <Award className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="font-nunito font-bold text-lg mb-3 text-gray-900" data-testid="text-solution-gamification">
                    Engagement & Motivation
                  </h4>
                  <p className="text-gray-600" data-testid="text-solution-gamification-desc">
                    Gamified learning with achievement badges, passport stamps, and cultural discovery rewards keeps kids motivated and engaged.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Worldschooling Manifesto */}
        <section className="py-20 bg-gradient-to-r from-mint-fresh/30 to-lavender/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-6" data-testid="text-manifesto-title">
                Our Worldschooling Manifesto
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto" data-testid="text-manifesto-intro">
                These beliefs guide everything we do for worldschooling families around the globe
              </p>
            </div>

            <div className="max-w-5xl mx-auto">
              <Card className="bg-white/90 backdrop-blur-sm shadow-2xl border-0">
                <CardContent className="p-10 lg:p-12">
                  <div className="grid md:grid-cols-2 gap-8 text-lg leading-relaxed text-gray-700">
                    <div className="space-y-6">
                      <p className="flex items-start space-x-4" data-testid="text-belief-1">
                        <div className="bg-ocean-teal p-2 rounded-lg flex-shrink-0">
                          <Globe2 className="w-6 h-6 text-white" />
                        </div>
                        <span><strong>The world is our greatest classroom.</strong> From ancient ruins to bustling markets, every destination offers unique learning opportunities that no traditional classroom can replicate.</span>
                      </p>
                      <p className="flex items-start space-x-4" data-testid="text-belief-2">
                        <div className="bg-sunshine-yellow p-2 rounded-lg flex-shrink-0">
                          <Star className="w-6 h-6 text-white" />
                        </div>
                        <span><strong>Every child is a natural explorer.</strong> Curiosity, creativity, and wonder are innate gifts that flourish when nurtured through travel and discovery.</span>
                      </p>
                      <p className="flex items-start space-x-4" data-testid="text-belief-3">
                        <div className="bg-primary-purple p-2 rounded-lg flex-shrink-0">
                          <Compass className="w-6 h-6 text-white" />
                        </div>
                        <span><strong>Education should move with families.</strong> Learning must adapt to your journey, not constrain it. Flexible, nomad-friendly education empowers family adventures.</span>
                      </p>
                    </div>
                    
                    <div className="space-y-6">
                      <p className="flex items-start space-x-4" data-testid="text-belief-4">
                        <div className="bg-coral-pink p-2 rounded-lg flex-shrink-0">
                          <Users className="w-6 h-6 text-white" />
                        </div>
                        <span><strong>Community transcends borders.</strong> Worldschooling families create global networks of support, shared experiences, and lifelong friendships across continents.</span>
                      </p>
                      <p className="flex items-start space-x-4" data-testid="text-belief-5">
                        <div className="bg-forest-green p-2 rounded-lg flex-shrink-0">
                          <Heart className="w-6 h-6 text-white" />
                        </div>
                        <span><strong>Cultural immersion builds empathy.</strong> Direct experience with diverse cultures, languages, and perspectives creates globally-minded, compassionate citizens.</span>
                      </p>
                      <p className="flex items-start space-x-4" data-testid="text-belief-6">
                        <div className="bg-primary-blue p-2 rounded-lg flex-shrink-0">
                          <Lightbulb className="w-6 h-6 text-white" />
                        </div>
                        <span><strong>Technology enhances, not replaces, real-world learning.</strong> AI and digital tools should amplify hands-on experiences, not substitute for them.</span>
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-10 pt-8 border-t border-gray-200 text-center">
                    <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-purple to-ocean-teal" data-testid="text-manifesto-conclusion">
                      We believe worldschooling creates resilient, curious, and globally-connected learners ready to thrive in an interconnected world.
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
              
              <div className="flex justify-center mb-8">
                <button
                  onClick={() => window.location.href = "/onboarding/age-selection"}
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-white text-primary-purple hover:text-white px-8 py-6 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden group"
                  data-testid="button-start-free-cta"
                >
                  <span className="relative z-10 flex items-center space-x-2">
                    <span>✨ Start Free Now</span>
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-sunshine-yellow/10 to-primary-purple/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"></div>
                </button>
              </div>

              <div className="flex flex-wrap justify-center gap-6 text-sm opacity-90">
                <div className="flex items-center">
                  <Star className="w-5 h-5 mr-2" />
                  No credit card required
                </div>
                <div className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Join our growing community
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