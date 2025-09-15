import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Link } from "wouter";
import { 
  Search, 
  Book, 
  CreditCard, 
  Settings, 
  Users, 
  Globe, 
  Shield, 
  MessageCircle, 
  ArrowRight,
  HelpCircle,
  Lightbulb,
  Target,
  Zap,
  BookOpen,
  Download,
  Monitor
} from "lucide-react";
import { SEOMeta } from "@/components/SEOMeta";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

export default function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = [
    { id: "all", name: "All Topics", icon: Book, color: "bg-gray-100" },
    { id: "getting-started", name: "Getting Started", icon: Target, color: "bg-green-100" },
    { id: "curriculum", name: "Curriculum", icon: BookOpen, color: "bg-blue-100" },
    { id: "billing", name: "Billing", icon: CreditCard, color: "bg-purple-100" },
    { id: "technical", name: "Technical", icon: Settings, color: "bg-red-100" },
    { id: "account", name: "Account", icon: Users, color: "bg-yellow-100" },
    { id: "features", name: "Features", icon: Zap, color: "bg-pink-100" },
  ];

  const faqItems = [
    {
      id: "what-is-worldschooling",
      category: "getting-started",
      question: "What is worldschooling and how does Nomad Nurture Academy support it?",
      answer: "Worldschooling is a form of education where families travel while maintaining their children's education. Nomad Nurture Academy provides a complete AI-powered curriculum that works offline, adapts to local cultures, and meets international educational standards. Our platform is specifically designed for traveling families who want to maintain quality education while exploring the world."
    },
    {
      id: "age-ranges",
      category: "curriculum", 
      question: "What age ranges does your curriculum cover?",
      answer: "Our comprehensive curriculum covers ages 2-12, divided into age-appropriate bands: Wee Explorers (2-4), Young Adventurers (5-7), and Global Citizens (8-12). Each curriculum is aligned with international standards including CCSS, UK National Curriculum, and ACARA."
    },
    {
      id: "offline-access",
      category: "features",
      question: "Does the platform work offline?",
      answer: "Yes! Our platform is 100% offline-ready. You can download lessons, activities, and resources before traveling to areas with limited internet. All core learning functions work without an internet connection, including AI tutoring, assessments, and progress tracking."
    },
    {
      id: "ai-safety",
      category: "features", 
      question: "Is the AI safe for children to use?",
      answer: "Absolutely. Our AI is specifically trained for educational interactions with children and follows strict safety protocols. All conversations are monitored, filtered for appropriate content, and designed to be educational and supportive. Parents have full control over AI interactions and can review all conversations."
    },
    {
      id: "pricing-plans",
      category: "billing",
      question: "What are your pricing plans?",
      answer: "We offer three plans: Explorer (Free) includes basic curriculum for 1 child with limited AI interactions; Adventurer ($29/month) includes full curriculum for up to 3 children with unlimited AI tutoring; Expedition ($79/month) includes everything plus multi-child analytics, priority support, and advanced features."
    },
    {
      id: "cancel-subscription",
      category: "billing",
      question: "Can I cancel my subscription anytime?",
      answer: "Yes, you can cancel your subscription at any time through your account settings. There are no cancellation fees or long-term commitments. Your subscription will remain active until the end of your current billing period."
    },
    {
      id: "standards-alignment",
      category: "curriculum",
      question: "How do you ensure curriculum meets educational standards?",
      answer: "Our curriculum is aligned with major international standards including Common Core State Standards (CCSS), UK National Curriculum, and Australian Curriculum (ACARA). We provide detailed standards mapping and progress reports that can be used for school re-entry or portfolio assessments."
    },
    {
      id: "multiple-children",
      category: "account",
      question: "Can I have multiple children on one account?",
      answer: "Yes! Our Adventurer and Expedition plans support multiple children. Each child gets their own personalized learning path, progress tracking, and AI companion. Parents can easily switch between children's profiles and view combined family analytics."
    },
    {
      id: "device-compatibility", 
      category: "technical",
      question: "What devices are supported?",
      answer: "Nomad Nurture Academy works on all modern devices including tablets, laptops, and smartphones. We support iOS, Android, Windows, and macOS. Our responsive design ensures a great experience across all screen sizes, perfect for travel."
    },
    {
      id: "internet-requirements",
      category: "technical",
      question: "What are the internet requirements?",
      answer: "While our platform works offline, you'll need an internet connection for initial setup, downloading new content, and syncing progress. A standard broadband or mobile data connection is sufficient. We recommend downloading content while on stable WiFi before traveling."
    },
    {
      id: "progress-tracking",
      category: "features",
      question: "How do you track learning progress?",
      answer: "We provide comprehensive progress tracking including skill mastery levels, time spent learning, completed activities, and assessment results. Parents can view detailed analytics, export progress reports, and see recommendations for next steps."
    },
    {
      id: "cultural-integration",
      category: "curriculum",
      question: "How do you incorporate local culture into lessons?",
      answer: "Our AI can adapt lessons to include local cultural elements, historical sites, and regional learning opportunities. For example, studying ancient history while visiting Rome, or learning about ecosystems while exploring rainforests. This makes learning more engaging and relevant to your travels."
    },
    {
      id: "parent-involvement",
      category: "getting-started",
      question: "How much parent involvement is required?",
      answer: "The level of involvement is flexible and depends on your child's age and independence. Younger children (2-4) need more guidance, while older children (8-12) can work more independently. Our AI companion helps reduce the teaching burden on parents while maintaining educational quality."
    },
    {
      id: "data-privacy",
      category: "account", 
      question: "How do you protect our family's privacy?",
      answer: "We take privacy seriously and are fully COPPA and GDPR compliant. We collect minimal data necessary for education, use encryption for all data transmission and storage, and never sell or share personal information. Parents have full control over their child's data and can export or delete it at any time."
    },
    {
      id: "technical-support",
      category: "technical",
      question: "What if I have technical issues while traveling?",
      answer: "Our global support team provides 24/7 assistance via email and chat. We also have extensive offline documentation and troubleshooting guides built into the app. Most common issues can be resolved without internet access through our self-help resources."
    }
  ];

  const quickStartGuides = [
    {
      title: "Platform Setup",
      description: "Get your account configured and children's profiles created",
      icon: Target,
      href: "/getting-started",
      time: "10 minutes"
    },
    {
      title: "Download for Offline",
      description: "Prepare your device for travel with offline content",
      icon: Download,
      href: "/getting-started#offline-setup", 
      time: "15 minutes"
    },
    {
      title: "Understanding AI Companion",
      description: "Learn how to use the AI tutor effectively",
      icon: Lightbulb,
      href: "/getting-started#ai-companion",
      time: "5 minutes"
    },
    {
      title: "Progress Tracking",
      description: "Monitor your child's learning journey",
      icon: Monitor,
      href: "/getting-started#progress-tracking",
      time: "8 minutes"
    }
  ];

  const filteredFAQ = faqItems.filter(item => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch = searchQuery === "" || 
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/20 via-mint-fresh/30 to-sky-blue/20 relative overflow-hidden">
      <SEOMeta
        title="Help Center | Nomad Nurture Academy - Complete FAQ and Documentation for Worldschooling Families"
        description="Find answers to all your worldschooling questions. Comprehensive FAQ covering curriculum, AI features, billing, technical support, and getting started guides."
        keywords="worldschooling FAQ, help center, nomad education support, curriculum help, AI tutoring guide, worldschooling documentation"
        ogTitle="Help Center - Complete Worldschooling FAQ and Guides"
        ogDescription="Get answers to all your worldschooling questions. Comprehensive help for curriculum, AI features, billing, and technical support."
      />

      <div className="relative z-10">
        <Header activeView="parent" onViewChange={() => {}} />

        {/* Hero Section */}
        <section className="py-20 bg-gradient-to-br from-primary-purple to-primary-blue text-white relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center">
              <div className="flex items-center justify-center mb-6">
                <HelpCircle className="w-16 h-16 text-sunshine-yellow" />
              </div>
              <h1 className="font-nunito font-bold text-4xl sm:text-5xl lg:text-6xl mb-6" data-testid="text-help-center-title">
                Help Center
              </h1>
              <p className="text-xl sm:text-2xl opacity-95 max-w-3xl mx-auto leading-relaxed mb-8" data-testid="text-help-center-subtitle">
                Find answers to your worldschooling questions and get the most out of our platform
              </p>

              {/* Search Bar */}
              <div className="max-w-2xl mx-auto relative">
                <Search className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search for answers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 text-lg bg-white/10 border-white/20 placeholder-white/60 text-white"
                  data-testid="input-help-search"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Quick Start Guides */}
        <section className="py-16 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-4" data-testid="text-quick-start-title">
                Quick Start Guides
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto" data-testid="text-quick-start-description">
                Get up and running quickly with these essential setup guides
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              {quickStartGuides.map((guide, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer group" data-testid={`card-guide-${index}`}>
                  <CardContent className="p-6 text-center">
                    <div className="bg-gradient-to-r from-primary-purple to-ocean-teal p-3 rounded-xl w-12 h-12 mx-auto mb-4 group-hover:scale-110 transition-transform">
                      <guide.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{guide.title}</h3>
                    <p className="text-gray-600 text-sm mb-4">{guide.description}</p>
                    <Badge variant="secondary" className="mb-4">
                      {guide.time}
                    </Badge>
                    <Button asChild variant="outline" size="sm" className="w-full">
                      <Link href={guide.href}>
                        Start Guide
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-4" data-testid="text-faq-title">
                Frequently Asked Questions
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto" data-testid="text-faq-description">
                Browse by category or search for specific topics
              </p>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-3 justify-center mb-12">
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  onClick={() => setSelectedCategory(category.id)}
                  className="flex items-center gap-2"
                  data-testid={`filter-${category.id}`}
                >
                  <category.icon className="w-4 h-4" />
                  {category.name}
                </Button>
              ))}
            </div>

            {/* FAQ Accordion */}
            <div className="max-w-4xl mx-auto">
              {filteredFAQ.length > 0 ? (
                <Accordion type="single" collapsible className="space-y-4">
                  {filteredFAQ.map((item) => (
                    <AccordionItem 
                      key={item.id} 
                      value={item.id}
                      className="bg-white rounded-lg shadow-sm border px-6 py-2"
                      data-testid={`faq-item-${item.id}`}
                    >
                      <AccordionTrigger className="text-left hover:no-underline">
                        <div className="flex items-center gap-3">
                          <Badge variant="secondary" className="text-xs px-2 py-1">
                            {categories.find(cat => cat.id === item.category)?.name}
                          </Badge>
                          <span className="font-medium">{item.question}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-gray-600 pt-4">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2" data-testid="text-no-results">
                    No results found
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Try adjusting your search or browsing a different category
                  </p>
                  <Button onClick={() => { setSearchQuery(""); setSelectedCategory("all"); }}>
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Still Need Help */}
        <section className="py-16 bg-gradient-to-r from-mint-fresh/30 to-lavender/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-6" data-testid="text-still-need-help-title">
                Still Need Help?
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8" data-testid="text-still-need-help-description">
                Can't find what you're looking for? Our support team is here to help you succeed with worldschooling.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="bg-primary-purple hover:bg-primary-purple/90">
                  <Link href="/support" data-testid="button-contact-support">
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Contact Support
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/getting-started" data-testid="button-getting-started">
                    <Target className="w-5 h-5 mr-2" />
                    Getting Started Guide
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}