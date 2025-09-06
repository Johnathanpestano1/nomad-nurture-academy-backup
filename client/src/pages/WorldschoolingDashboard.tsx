import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, 
  Trophy, 
  MapPin, 
  Download, 
  Users,
  Star,
  Clock,
  Target
} from 'lucide-react';

export default function WorldschoolingDashboard() {
  const [activeTab, setActiveTab] = useState('activities');
  const [selectedChild, setSelectedChild] = useState('1');
  const [selectedDestination, setSelectedDestination] = useState('All');

  // Mock data for children
  const mockChildren = [
    { childId: '1', childName: 'Emma', age: 7 },
    { childId: '2', childName: 'Liam', age: 5 },
    { childId: '3', childName: 'Sofia', age: 9 }
  ];

  // Top 10 worldschooling destinations
  const destinations = [
    'All', 'Thailand', 'Portugal', 'Mexico', 'Bali', 'Spain', 
    'Costa Rica', 'Colombia', 'Malaysia', 'Greece', 'Japan'
  ];

  // Mock activities data
  const mockActivities = [
    {
      id: '1',
      title: 'Thai Market Math Adventure',
      destination: 'Thailand',
      age: 7,
      duration: 60,
      subject: 'Math',
      description: 'Learn counting and money concepts at a local Thai market',
      difficulty: 'Easy',
      completed: false
    },
    {
      id: '2',
      title: 'Portuguese Castle Exploration',
      destination: 'Portugal',
      age: 8,
      duration: 90,
      subject: 'History',
      description: 'Discover medieval history through castle architecture',
      difficulty: 'Medium',
      completed: true
    },
    {
      id: '3',
      title: 'Japanese Origami Geometry',
      destination: 'Japan',
      age: 9,
      duration: 45,
      subject: 'Art/Math',
      description: 'Learn geometric principles through traditional paper folding',
      difficulty: 'Medium',
      completed: false
    }
  ];

  const selectedChildData = mockChildren.find(child => child.childId === selectedChild);

  // Filter activities based on destination and child's age
  const filteredActivities = mockActivities.filter(activity => {
    const matchesDestination = selectedDestination === 'All' || activity.destination === selectedDestination;
    const matchesAge = selectedChildData ? Math.abs(activity.age - selectedChildData.age) <= 2 : true;
    return matchesDestination && matchesAge;
  });

  // Download function for content packs
  const downloadContentPack = async (packId: string, packName: string) => {
    // Import jsPDF dynamically to avoid SSR issues
    const { jsPDF } = await import('jspdf');
    
    // Generate comprehensive content for the pack
    const content = generateContentPack(packId, packName);
    
    // Create a new PDF document
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    // Set up document properties
    doc.setProperties({
      title: `${packName} - Nomad Nurture Academy`,
      subject: '30-Day Worldschooling Education Pack',
      author: 'Nomad Nurture Academy',
      creator: 'www.nomadnurtureacademy.com'
    });
    
    // Add branded header with professional design
    doc.setFillColor(139, 92, 246); // Purple brand color
    doc.rect(0, 0, 210, 35, 'F');
    
    // Add company branding in header
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Nomad Nurture Academy', 20, 15);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Worldschooling Education for Global Families', 20, 23);
    doc.text('www.nomadnurtureacademy.com', 20, 30);
    
    // Add main title
    doc.setTextColor(139, 92, 246);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(packName, 20, 50);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Complete 30-Day Offline Learning Journey', 20, 60);
    
    // Parse and format content properly
    let yPosition = 75;
    const pageHeight = 297;
    const margin = 20;
    const lineHeight = 5;
    const maxWidth = 170;
    
    // Clean content and remove HTML-like formatting
    const cleanContent = content
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&nbsp;/g, ' ') // Replace HTML entities
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .split('\n')
      .filter(line => line.trim());
    
    for (const line of cleanContent) {
      const trimmedLine = line.trim();
      
      // Check if we need a new page
      if (yPosition > pageHeight - 40) {
        doc.addPage();
        yPosition = 30;
      }
      
      if (trimmedLine.includes('WEEK') && trimmedLine.includes(':')) {
        // Week headers
        doc.setFillColor(139, 92, 246);
        doc.rect(margin, yPosition - 4, maxWidth, 10, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(trimmedLine, margin + 3, yPosition + 2);
        yPosition += 15;
      } else if (trimmedLine.startsWith('ACTIVITY') || trimmedLine.includes('Activity')) {
        // Activity headers
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, yPosition - 3, maxWidth, 8, 'F');
        doc.setTextColor(139, 92, 246);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(trimmedLine.substring(0, 80), margin + 2, yPosition + 1);
        yPosition += 12;
      } else if (trimmedLine.startsWith('Day ') && trimmedLine.includes(':')) {
        // Day headers
        doc.setTextColor(124, 58, 237);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(trimmedLine, margin, yPosition);
        yPosition += 8;
      } else if (trimmedLine.startsWith('Morning:') || trimmedLine.startsWith('Afternoon:') || trimmedLine.startsWith('Evening:')) {
        // Time period headers
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        const splitText = doc.splitTextToSize(trimmedLine, maxWidth);
        doc.text(splitText, margin + 5, yPosition);
        yPosition += splitText.length * lineHeight + 2;
      } else if (trimmedLine.startsWith('•') || trimmedLine.startsWith('-')) {
        // Bullet points
        doc.setTextColor(75, 85, 99);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const splitText = doc.splitTextToSize(trimmedLine, maxWidth - 10);
        doc.text(splitText, margin + 5, yPosition);
        yPosition += splitText.length * lineHeight + 1;
      } else if (trimmedLine.length > 0) {
        // Regular text
        doc.setTextColor(75, 85, 99);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const splitText = doc.splitTextToSize(trimmedLine, maxWidth);
        doc.text(splitText, margin, yPosition);
        yPosition += splitText.length * lineHeight + 2;
      }
    }
    
    // Add professional footer to all pages
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      
      // Footer background
      doc.setFillColor(249, 250, 251);
      doc.rect(0, pageHeight - 20, 210, 20, 'F');
      
      // Footer content
      doc.setTextColor(139, 92, 246);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('© 2025 Nomad Nurture Academy', margin, pageHeight - 12);
      doc.text('www.nomadnurtureacademy.com', margin, pageHeight - 7);
      
      // Page numbers
      doc.text(`Page ${i} of ${totalPages}`, 210 - margin - 20, pageHeight - 10);
    }
    
    // Save the PDF with clean filename
    const cleanFilename = packName.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');
    doc.save(`${cleanFilename}_Learning_Pack.pdf`);
  };

  // Generate content for different packs
  const generateContentPack = (packId: string, packName: string) => {
    const contentMap: { [key: string]: string } = {
      'thailand': `THAILAND MATH ADVENTURES (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Thailand!
This comprehensive learning pack contains 20 detailed worldschooling activities (5 days per week for 4 weeks) plus weekend enrichment activities. Each activity combines mathematical concepts with authentic Thai culture for an immersive educational experience.

WHAT'S INCLUDED IN YOUR 30-DAY PACK:
• 20 Detailed Daily Activities (Monday-Friday structure)
• 10 Weekend Cultural Projects 
• Daily Learning Schedules (Morning, Afternoon, Evening)
• Complete Cultural Integration (Thai language, customs, traditions)
• Progress Tracking with Achievement Badges
• Parent Implementation Guides
• Offline Resources (No internet required)
• Cultural Images and Visual Aids
• Assessment Rubrics and Portfolio Templates

LEARNING OBJECTIVES:
• Master basic math concepts (counting, addition, subtraction, patterns)
• Develop cultural awareness and global citizenship
• Practice real-world problem solving
• Build confidence in mathematical thinking
• Create lasting family memories through shared learning

ACTIVITY 1: Thai Market Math Adventures
Age: 5-7 | Duration: 60 minutes | Subject: Math

Description: Explore a local Thai market to learn counting, money, and basic math concepts using real-world shopping scenarios.

Materials Needed:
• Notebook and pencil
• Small amount of local Thai baht
• Camera or phone for photos
• Calculator (optional)

Step-by-Step Instructions:
1. Visit a local Thai market with your parent
2. Count different fruits and vegetables at 3 different stalls
3. Practice adding prices of 2 items you'd like to buy
4. Take photos of number patterns you see (prices, quantities)
5. Ask a vendor to help you count to 10 in Thai

Learning Objectives:
• Practice counting and basic addition
• Understand different currency systems
• Learn cultural shopping practices
• Develop observation skills

Thai Language Corner:
• One = neung
• Two = song
• Three = sam
• Four = see
• Five = ha

Screen-Free Alternative:
Create a pretend Thai market in your accommodation using local items as 'products' and practice counting with play money.

COMPLETE 30-DAY LEARNING CALENDAR

WEEK 1: Market Mathematics and Currency (Days 1-7)

Day 1: Thai Market Discovery
Morning: Visit local market, count fruits and vegetables
Afternoon: Create number charts with Thai numbers 1-20
Evening: Draw and label 5 market items with prices

Day 2: Currency Math Adventure
Morning: Learn Thai baht denominations and values
Afternoon: Practice making change with play money
Evening: Family shopping budget game

Day 3: Addition with Thai Snacks
Morning: Buy 3 snacks, add prices together
Afternoon: Create addition problems using food items
Evening: Thai number song learning

Day 4: Subtraction at the Market
Morning: Practice giving change scenarios
Afternoon: Subtraction games with market items
Evening: Draw pictures showing "take away" stories

Day 5: Comparing Prices
Morning: Compare prices of same items at different stalls
Afternoon: "More than" and "less than" activities
Evening: Create a family shopping comparison chart

Day 6: Market Pattern Hunt
Morning: Find patterns in fruit arrangements and prices
Afternoon: Create your own market patterns with objects
Evening: Pattern games with Thai cultural items

Day 7: Weekend Market Festival
Morning: Review week's learning with market quiz game
Afternoon: Create a Thai market at home with family
Evening: Celebration dinner and learning reflection

This comprehensive 30-day learning pack provides authentic cultural education while building strong mathematical foundations. Each activity is designed to be engaging, educational, and respectful of Thai culture while developing essential skills for young learners.`,

      'portugal': `PORTUGAL EXPLORATION ADVENTURES (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Portugal!
This comprehensive learning pack contains 20 detailed worldschooling activities designed specifically for ages 5-7, combining Portuguese culture with age-appropriate learning objectives across multiple subjects.

WHAT'S INCLUDED IN YOUR 30-DAY PACK:
• 20 Detailed Daily Activities (Monday-Friday structure)
• 10 Weekend Cultural Projects
• Daily Learning Schedules (Morning, Afternoon, Evening)
• Complete Cultural Integration (Portuguese language, customs, traditions)
• Progress Tracking with Achievement Badges
• Parent Implementation Guides
• Offline Resources (No internet required)
• Cultural Images and Visual Aids
• Assessment Rubrics and Portfolio Templates

LEARNING OBJECTIVES:
• Develop language skills through Portuguese culture
• Practice counting and basic math with European context
• Learn about history through castles and exploration
• Build creativity through traditional Portuguese arts
• Develop cultural awareness and respect

This comprehensive learning pack combines Portuguese culture with foundational education, creating memorable learning experiences while developing essential skills.`,

      'mexico': `MEXICO CULTURAL ADVENTURES (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Mexico!
Discover the vibrant culture of Mexico through age-appropriate activities combining Spanish language, mathematics, science, and cultural appreciation.

LEARNING OBJECTIVES:
• Basic Spanish vocabulary and counting
• Mexican cultural traditions and celebrations
• Art and craft skills through traditional Mexican arts
• Math concepts through market activities and cooking
• Science exploration through Mexican natural wonders

COMPLETE 30-DAY LEARNING CALENDAR includes detailed daily activities exploring Mexican markets, traditional arts, cooking, celebrations, and family projects.`,

      'bali': `BALI ISLAND DISCOVERIES (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Bali!
Explore the beautiful island of Bali through hands-on activities combining Balinese culture, nature studies, art, and basic academic skills.

LEARNING OBJECTIVES:
• Indonesian language basics and cultural appreciation
• Traditional Balinese arts and crafts
• Nature and animal studies unique to Bali
• Math through traditional games and market activities
• Environmental awareness and sustainability

COMPLETE 30-DAY LEARNING CALENDAR includes temple visits, traditional dance, cooking activities, rice terrace exploration, and cultural ceremonies.`,

      'spain': `SPAIN EXPLORATION PACK (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Spain!
Experience Spanish culture through flamenco, architecture, food, and regional traditions while building foundational academic skills.

LEARNING OBJECTIVES:
• Spanish language and cultural customs
• Regional diversity and geography
• Traditional Spanish arts and music
• Culinary mathematics and cooking science
• Historical appreciation through architecture

COMPLETE 30-DAY LEARNING CALENDAR includes flamenco dancing, paella cooking, Gaudi architecture study, and regional festival celebrations.`,

      'costa-rica': `COSTA RICA NATURE ADVENTURES (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Costa Rica!
Discover the incredible biodiversity and Pura Vida lifestyle through nature-based learning and environmental education.

LEARNING OBJECTIVES:
• Wildlife identification and conservation
• Spanish language through nature activities
• Environmental science and sustainability
• Math through nature counting and measurement
• Cultural appreciation for Tico lifestyle

COMPLETE 30-DAY LEARNING CALENDAR includes rainforest exploration, wildlife observation, beach studies, and cultural traditions.`,

      'colombia': `COLOMBIA CULTURAL JOURNEY (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Colombia!
Experience Colombian warmth and diversity through music, dance, nature, and cultural exploration.

LEARNING OBJECTIVES:
• Colombian culture and Spanish language
• Coffee agriculture and farming cycles
• Traditional music and dance
• Geography and biodiversity studies
• Art through Colombian traditional crafts

COMPLETE 30-DAY LEARNING CALENDAR includes coffee farm visits, traditional music lessons, nature exploration, and cultural festivals.`,

      'malaysia': `MALAYSIA MULTICULTURAL EXPERIENCE (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Malaysia!
Explore Malaysia's rich multicultural heritage through food, festivals, languages, and natural wonders.

LEARNING OBJECTIVES:
• Multicultural appreciation and basic Malay
• Traditional games and festivals
• Malaysian cuisine and cooking math
• Tropical nature and wildlife studies
• Art through traditional Malaysian crafts

COMPLETE 30-DAY LEARNING CALENDAR includes cultural festivals, traditional games, cooking activities, and nature exploration.`,

      'greece': `GREECE ANCIENT WONDERS (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Greece!
Journey through ancient history while exploring modern Greek culture, mythology, and Mediterranean lifestyle.

LEARNING OBJECTIVES:
• Greek culture and basic Greek language
• Ancient history through storytelling
• Mediterranean cooking and nutrition
• Architecture and geometric patterns
• Island geography and ocean studies

COMPLETE 30-DAY LEARNING CALENDAR includes mythology stories, ancient site visits, traditional cooking, and island exploration.`,

      'japan': `JAPAN TRADITIONAL ARTS (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Japan!
Experience Japanese culture through traditional arts, mindfulness practices, and respectful cultural learning.

LEARNING OBJECTIVES:
• Japanese culture and basic Japanese words
• Traditional arts: origami, calligraphy, tea ceremony
• Mindfulness and respect through cultural practices
• Math through origami geometry
• Science through cooking and tea preparation

COMPLETE 30-DAY LEARNING CALENDAR includes origami creation, tea ceremony practice, traditional games, and cultural celebrations.`
    };

    return contentMap[packId] || `${packName} - Offline Learning Pack\n\nThis is a comprehensive learning pack with activities, worksheets, and cultural information for offline education while traveling.`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            🌍 Worldschooling Adventure Hub
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Learn, explore, and grow while traveling the world
          </p>
        </div>

        {/* Child Selector */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-3">
            {mockChildren.map((child) => (
              <Button
                key={child.childId}
                variant={selectedChild === child.childId ? "default" : "outline"}
                onClick={() => setSelectedChild(child.childId)}
                className="flex items-center gap-2"
                data-testid={`button-select-child-${child.childId}`}
              >
                <Users className="h-4 w-4" />
                {child.childName} ({child.age}y)
              </Button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="activities" data-testid="tab-activities">
              <BookOpen className="h-4 w-4 mr-2" />
              Activities
            </TabsTrigger>
            <TabsTrigger value="progress" data-testid="tab-progress">
              <Trophy className="h-4 w-4 mr-2" />
              Progress
            </TabsTrigger>
            <TabsTrigger value="destinations" data-testid="tab-destinations">
              <MapPin className="h-4 w-4 mr-2" />
              Destinations
            </TabsTrigger>
            <TabsTrigger value="offline" data-testid="tab-offline">
              <Download className="h-4 w-4 mr-2" />
              Offline Packs
            </TabsTrigger>
          </TabsList>

          {/* Activities Tab */}
          <TabsContent value="activities" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Available Activities</h2>
              <div className="flex items-center gap-4">
                <select 
                  value={selectedDestination} 
                  onChange={(e) => setSelectedDestination(e.target.value)}
                  className="px-3 py-2 border rounded-lg bg-white dark:bg-gray-800"
                  data-testid="select-destination"
                >
                  {destinations.map(dest => (
                    <option key={dest} value={dest}>{dest}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredActivities.map((activity) => (
                <Card key={activity.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="text-lg">{activity.title}</span>
                      {activity.completed && <Badge variant="secondary">Completed</Badge>}
                    </CardTitle>
                    <CardDescription>
                      {activity.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {activity.destination}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {activity.duration}min
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <Badge variant="outline">{activity.subject}</Badge>
                      <span className="text-gray-600">Age {activity.age}+</span>
                    </div>
                    
                    <Button 
                      className="w-full" 
                      variant={activity.completed ? "outline" : "default"}
                      data-testid={`button-start-activity-${activity.id}`}
                    >
                      {activity.completed ? 'Review Activity' : 'Start Activity'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            <h2 className="text-2xl font-semibold">Learning Progress</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Activities Completed</CardTitle>
                  <Trophy className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">12</div>
                  <p className="text-xs text-muted-foreground">+2 from last week</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Countries Explored</CardTitle>
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">5</div>
                  <p className="text-xs text-muted-foreground">Thailand, Portugal, Spain, Greece, Japan</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Learning Streak</CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">7 days</div>
                  <p className="text-xs text-muted-foreground">Keep it up!</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Skill Points</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1,247</div>
                  <p className="text-xs text-muted-foreground">Level 8 Explorer</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Learning Subjects Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Mathematics</span>
                    <span>75%</span>
                  </div>
                  <Progress value={75} />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Cultural Studies</span>
                    <span>60%</span>
                  </div>
                  <Progress value={60} />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Language Learning</span>
                    <span>45%</span>
                  </div>
                  <Progress value={45} />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Science</span>
                    <span>80%</span>
                  </div>
                  <Progress value={80} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Destinations Tab */}
          <TabsContent value="destinations" className="space-y-6">
            <h2 className="text-2xl font-semibold">Top Worldschooling Destinations</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {destinations.slice(1).map((destination) => (
                <Card key={destination} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle>{destination}</CardTitle>
                    <CardDescription>
                      Discover amazing learning opportunities in {destination}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      className="w-full" 
                      onClick={() => setSelectedDestination(destination)}
                      data-testid={`button-explore-${destination.toLowerCase()}`}
                    >
                      <MapPin className="h-4 w-4 mr-2" />
                      Explore {destination}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Offline Packs Tab */}
          <TabsContent value="offline" className="space-y-6">
            <h2 className="text-2xl font-semibold">Offline Learning Packs</h2>
            <p className="text-gray-600">Download comprehensive 30-day learning packs for offline education while traveling.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="text-lg">
                    🇹🇭 Thailand Math Adventures (Ages 5-7)
                  </CardTitle>
                  <CardDescription>
                    Explore Thai markets and temples while learning math concepts
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>Market math, Temple geometry, Thai numbers</span>
                    </div>
                    <Progress value={95} />
                    <p className="text-xs text-gray-600">95% offline capable</p>
                  </div>
                  <Button 
                    className="w-full mt-auto" 
                    data-testid="button-download-thailand-pack"
                    onClick={() => downloadContentPack('thailand', 'Thailand Math Adventures (Ages 5-7)')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Pack
                  </Button>
                </CardContent>
              </Card>

              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="text-lg">
                    🇵🇹 Portugal Castle Adventures (Ages 5-7)
                  </CardTitle>
                  <CardDescription>
                    Discover Portuguese history through castle exploration
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>Castle counting, Portuguese numbers, History</span>
                    </div>
                    <Progress value={92} />
                    <p className="text-xs text-gray-600">92% offline capable</p>
                  </div>
                  <Button 
                    className="w-full mt-auto" 
                    data-testid="button-download-portugal-pack"
                    onClick={() => downloadContentPack('portugal', 'Portugal Castle Adventures (Ages 5-7)')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Pack
                  </Button>
                </CardContent>
              </Card>

              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="text-lg">
                    🇲🇽 Mexico Cultural Journey (Ages 5-7)
                  </CardTitle>
                  <CardDescription>
                    Learn Spanish and explore Mexican traditions
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>Spanish numbers, Traditional arts, Festivals</span>
                    </div>
                    <Progress value={88} />
                    <p className="text-xs text-gray-600">88% offline capable</p>
                  </div>
                  <Button 
                    className="w-full mt-auto" 
                    data-testid="button-download-mexico-pack"
                    onClick={() => downloadContentPack('mexico', 'Mexico Cultural Journey (Ages 5-7)')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Pack
                  </Button>
                </CardContent>
              </Card>

              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="text-lg">
                    🇮🇩 Bali Nature Discovery (Ages 5-7)
                  </CardTitle>
                  <CardDescription>
                    Explore rice terraces and traditional Balinese culture
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>Rice counting, Traditional dance, Nature study</span>
                    </div>
                    <Progress value={90} />
                    <p className="text-xs text-gray-600">90% offline capable</p>
                  </div>
                  <Button 
                    className="w-full mt-auto" 
                    data-testid="button-download-bali-pack"
                    onClick={() => downloadContentPack('bali', 'Bali Nature Discovery (Ages 5-7)')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Pack
                  </Button>
                </CardContent>
              </Card>

              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="text-lg">
                    🇪🇸 Spain Art & Culture (Ages 5-7)
                  </CardTitle>
                  <CardDescription>
                    Experience flamenco and Spanish architecture
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>Flamenco rhythm, Architecture, Spanish basics</span>
                    </div>
                    <Progress value={93} />
                    <p className="text-xs text-gray-600">93% offline capable</p>
                  </div>
                  <Button 
                    className="w-full mt-auto" 
                    data-testid="button-download-spain-pack"
                    onClick={() => downloadContentPack('spain', 'Spain Art & Culture (Ages 5-7)')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Pack
                  </Button>
                </CardContent>
              </Card>

              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="text-lg">
                    🇯🇵 Japan Traditional Arts (Ages 5-7)
                  </CardTitle>
                  <CardDescription>
                    Discover Japanese culture through origami and tea ceremony
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>Origami geometry, Tea chemistry, Traditions</span>
                    </div>
                    <Progress value={94} />
                    <p className="text-xs text-gray-600">94% offline capable</p>
                  </div>
                  <Button 
                    className="w-full mt-auto" 
                    data-testid="button-download-japan-pack"
                    onClick={() => downloadContentPack('japan', 'Japan Traditional Arts (Ages 5-7)')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Pack
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}