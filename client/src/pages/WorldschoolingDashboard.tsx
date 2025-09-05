import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, 
  BookOpen, 
  Trophy, 
  Camera, 
  Wifi, 
  WifiOff, 
  Globe, 
  Star,
  Clock,
  Users,
  Target,
  Download
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";

interface WorldschoolingActivity {
  id: string;
  title: string;
  description: string;
  age: number;
  subject: string;
  destination: string;
  duration: number;
  difficulty: number;
  points: number;
  isOfflineCapable: boolean;
  materials: string[];
  culturalThemes: string[];
  week: number;
}

interface ChildProgress {
  childId: string;
  childName: string;
  age: number;
  currentDestination: string;
  completedActivities: number;
  totalPoints: number;
  currentStreak: number;
  achievements: string[];
}

export default function WorldschoolingDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [selectedChild, setSelectedChild] = useState<string | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<string>("Thailand");
  const [activeTab, setActiveTab] = useState<string>("activities");

  // Mock data for demonstration - will be replaced with real API calls
  const mockChildren: ChildProgress[] = [
    {
      childId: "child-1",
      childName: "Emma", 
      age: 7,
      currentDestination: "Thailand",
      completedActivities: 12,
      totalPoints: 340,
      currentStreak: 5,
      achievements: ["Market Explorer", "Cultural Connection", "Geography Expert"]
    },
    {
      childId: "child-2",
      childName: "Liam",
      age: 10, 
      currentDestination: "Portugal",
      completedActivities: 18,
      totalPoints: 520,
      currentStreak: 8,
      achievements: ["Coastal Explorer", "Portuguese Adventurer", "Ecosystem Scientist"]
    }
  ];

  const mockActivities: WorldschoolingActivity[] = [
    // Thailand Activities
    {
      id: "thai-market-math",
      title: "Thai Market Math Adventures",
      description: "Explore a local Thai market to learn counting, money, and basic math concepts using real-world shopping scenarios.",
      age: 7,
      subject: "Math",
      destination: "Thailand", 
      duration: 60,
      difficulty: 2,
      points: 25,
      isOfflineCapable: true,
      materials: ["Notebook", "Local currency", "Camera"],
      culturalThemes: ["Thai markets", "Number system", "Bargaining culture"],
      week: 1
    },
    {
      id: "thai-temple-geometry",
      title: "Buddhist Temple Architecture Study",
      description: "Discover geometric patterns and mathematical concepts in Thai temple design.",
      age: 9,
      subject: "Math",
      destination: "Thailand",
      duration: 90,
      difficulty: 3,
      points: 35,
      isOfflineCapable: true,
      materials: ["Sketchbook", "Ruler", "Camera"],
      culturalThemes: ["Buddhist architecture", "Sacred geometry", "Cultural respect"],
      week: 2
    },
    {
      id: "thai-cooking-science",
      title: "Thai Street Food Chemistry",
      description: "Learn about chemical reactions while cooking authentic Thai dishes.",
      age: 8,
      subject: "Science",
      destination: "Thailand",
      duration: 120,
      difficulty: 2,
      points: 40,
      isOfflineCapable: false,
      materials: ["Cooking utensils", "Local ingredients", "Safety equipment"],
      culturalThemes: ["Thai cuisine", "Food science", "Local ingredients"],
      week: 3
    },
    // Portugal Activities
    {
      id: "portugal-coastline", 
      title: "Portuguese Coastal Erosion Investigation",
      description: "Study the dramatic coastline of Portugal to understand erosion, wave action, and coastal geography.",
      age: 10,
      subject: "Geography",
      destination: "Portugal",
      duration: 120,
      difficulty: 3, 
      points: 30,
      isOfflineCapable: true,
      materials: ["Field notebook", "Measuring tape", "Collection bags"],
      culturalThemes: ["Maritime history", "Fishing traditions", "Coastal changes"],
      week: 2
    },
    {
      id: "portugal-azulejo-art",
      title: "Portuguese Azulejo Tile Art",
      description: "Create your own Portuguese tile art while learning about patterns and history.",
      age: 6,
      subject: "Arts",
      destination: "Portugal",
      duration: 90,
      difficulty: 2,
      points: 28,
      isOfflineCapable: true,
      materials: ["Clay tiles", "Paints", "Brushes", "Design templates"],
      culturalThemes: ["Portuguese art", "Islamic influence", "Decorative patterns"],
      week: 1
    },
    // Mexico Activities
    {
      id: "mexico-pyramid-math",
      title: "Mayan Pyramid Mathematics",
      description: "Explore ancient Mayan mathematics and architecture at archaeological sites.",
      age: 11,
      subject: "Math",
      destination: "Mexico",
      duration: 150,
      difficulty: 4,
      points: 50,
      isOfflineCapable: true,
      materials: ["Calculator", "Measuring tape", "Historical guides"],
      culturalThemes: ["Mayan civilization", "Ancient mathematics", "Astronomy"],
      week: 4
    },
    {
      id: "mexico-monarch-migration",
      title: "Monarch Butterfly Migration Study",
      description: "Track and study the incredible journey of monarch butterflies to Mexico.",
      age: 9,
      subject: "Science",
      destination: "Mexico",
      duration: 180,
      difficulty: 3,
      points: 45,
      isOfflineCapable: true,
      materials: ["Binoculars", "Field guide", "GPS device", "Camera"],
      culturalThemes: ["Migration patterns", "Conservation", "Nature cycles"],
      week: 5
    },
    // Bali Activities  
    {
      id: "bali-rice-terraces",
      title: "Balinese Rice Terrace Ecosystem Study",
      description: "Investigate the complex ecosystem of Bali's famous rice terraces and sustainable agriculture.",
      age: 10,
      subject: "Science",
      destination: "Bali",
      duration: 180,
      difficulty: 4,
      points: 40,
      isOfflineCapable: true,
      materials: ["pH test strips", "Thermometer", "Collection containers"],
      culturalThemes: ["Sustainable farming", "Hindu ceremonies", "Water management"],
      week: 3
    },
    {
      id: "bali-gamelan-music",
      title: "Balinese Gamelan Music Workshop",
      description: "Learn traditional Balinese music and understand sound waves and rhythm patterns.",
      age: 7,
      subject: "Arts",
      destination: "Bali",
      duration: 120,
      difficulty: 2,
      points: 32,
      isOfflineCapable: false,
      materials: ["Traditional instruments", "Audio recorder", "Music sheets"],
      culturalThemes: ["Balinese music", "Cultural ceremonies", "Sound patterns"],
      week: 2
    },
    // Spain Activities
    {
      id: "spain-flamenco-math",
      title: "Flamenco Rhythm Mathematics",
      description: "Discover mathematical patterns in traditional Spanish flamenco music and dance.",
      age: 8,
      subject: "Math",
      destination: "Spain",
      duration: 90,
      difficulty: 2,
      points: 30,
      isOfflineCapable: true,
      materials: ["Metronome", "Music sheets", "Castanets"],
      culturalThemes: ["Spanish culture", "Music theory", "Dance patterns"],
      week: 1
    },
    {
      id: "spain-gaudi-architecture",
      title: "Gaudí's Architectural Wonders",
      description: "Study the unique architectural styles of Antoni Gaudí in Barcelona.",
      age: 12,
      subject: "Arts",
      destination: "Spain",
      duration: 180,
      difficulty: 4,
      points: 55,
      isOfflineCapable: true,
      materials: ["Sketchbook", "Architecture guide", "Camera", "Measuring tools"],
      culturalThemes: ["Modernist architecture", "Catalan culture", "Art nouveau"],
      week: 6
    },
    // Japan Activities
    {
      id: "japan-origami-geometry",
      title: "Japanese Origami and Geometry",
      description: "Learn traditional Japanese origami while discovering geometric concepts like symmetry and angles.",
      age: 7,
      subject: "Arts",
      destination: "Japan",
      duration: 90,
      difficulty: 3,
      points: 20,
      isOfflineCapable: true,
      materials: ["Colored paper", "Ruler", "Instruction guides"],
      culturalThemes: ["Japanese traditions", "Paper folding", "Geometric patterns"],
      week: 4
    },
    {
      id: "japan-tea-ceremony-science",
      title: "Japanese Tea Ceremony Chemistry",
      description: "Explore the science behind traditional Japanese tea preparation and its cultural significance.",
      age: 10,
      subject: "Science",
      destination: "Japan",
      duration: 120,
      difficulty: 3,
      points: 38,
      isOfflineCapable: true,
      materials: ["Tea sets", "Temperature gauge", "pH strips", "Traditional tools"],
      culturalThemes: ["Tea ceremony", "Mindfulness", "Chemical reactions"],
      week: 5
    }
  ];

  const destinations = ["Thailand", "Portugal", "Mexico", "Bali", "Spain", "Costa Rica", "Colombia", "Malaysia", "Greece", "Japan"];

  const selectedChildData = selectedChild ? mockChildren.find(c => c.childId === selectedChild) : mockChildren[0];
  
  // Filter activities based on selected child's age and destination
  const filteredActivities = mockActivities.filter(activity => {
    const matchesDestination = activity.destination === selectedDestination;
    const matchesAge = selectedChildData ? Math.abs(activity.age - selectedChildData.age) <= 2 : true;
    return matchesDestination && matchesAge;
  });

  // Download function for content packs
  const downloadContentPack = async (packId: string, packName: string) => {
    // Generate comprehensive PDF content for the pack
    const pdfContent = generatePDFContent(packId, packName);
    
    // Create blob and download
    const blob = new Blob([pdfContent], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${packName.replace(/[^a-zA-Z0-9]/g, '_')}_offline_pack.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Generate PDF content for different packs
  const generatePDFContent = (packId: string, packName: string) => {
    const contentMap: { [key: string]: string } = {
      'thailand': `
# Thailand Math Adventures (Ages 5-7) - Offline Learning Pack

## Welcome to Thailand! 🇹🇭

This comprehensive offline learning pack contains 16 math activities designed specifically for learning while traveling in Thailand.

### Activity 1: Thai Market Math Adventures
**Age:** 7+ | **Duration:** 60 minutes | **Subject:** Math

**Description:** Explore a local Thai market to learn counting, money, and basic math concepts using real-world shopping scenarios.

**Materials Needed:**
- Notebook and pencil
- Small amount of local Thai baht
- Camera or phone for photos
- Calculator (optional)

**Step-by-Step Instructions:**
1. Visit a local Thai market with your parent
2. Count different fruits and vegetables at 3 different stalls
3. Practice adding prices of 2 items you'd like to buy
4. Take photos of number patterns you see (prices, quantities)
5. Ask a vendor to help you count to 10 in Thai

**Learning Objectives:**
- Practice counting and basic addition
- Understand different currency systems
- Learn cultural shopping practices
- Develop observation skills

**Thai Language Corner:**
- One = หนึ่ง (neung)
- Two = สอง (song)  
- Three = สาม (sam)
- Four = สี่ (see)
- Five = ห้า (ha)

**Screen-Free Alternative:**
Create a pretend Thai market in your accommodation using local items as 'products' and practice counting with play money.

### Activity 2: Buddhist Temple Geometry
**Age:** 9+ | **Duration:** 90 minutes | **Subject:** Math/Architecture

**Description:** Discover geometric patterns and mathematical concepts in Thai temple design.

**Materials Needed:**
- Sketchbook and pencils
- Ruler or measuring tape
- Camera
- Temple guidebook (if available)

**Instructions:**
1. Visit a local Buddhist temple (dress respectfully)
2. Sketch 5 different geometric patterns you observe
3. Measure and calculate angles in temple architecture
4. Count the number of symmetrical elements
5. Create your own temple-inspired geometric design

**Cultural Notes:**
- Remove shoes before entering temple buildings
- Dress modestly with covered shoulders and knees
- Speak quietly and show respect
- Never point feet toward Buddha images

### Activity 3: Thai Street Food Chemistry
**Age:** 8+ | **Duration:** 120 minutes | **Subject:** Science/Cooking

**Description:** Learn about chemical reactions while cooking authentic Thai dishes.

**Materials Needed:**
- Basic cooking utensils
- Local Thai ingredients
- Safety equipment (aprons, etc.)
- Notebook for observations

**Instructions:**
1. Visit a local market to buy fresh ingredients
2. Observe color changes when cooking pad thai
3. Learn about fermentation in fish sauce
4. Experiment with spice combinations
5. Document chemical reactions you observe

**Safety First:**
- Always cook with adult supervision
- Keep hands clean and wash ingredients
- Be careful with hot oils and flames
- Taste test small amounts first

### Week 1-4 Activity Calendar

**Week 1:** Market Mathematics & Currency
- Days 1-2: Thai Market Math Adventures
- Days 3-4: Currency conversion games
- Days 5-7: Price comparison activities

**Week 2:** Temple Architecture & Geometry  
- Days 1-3: Buddhist Temple Geometry Study
- Days 4-5: Sacred pattern creation
- Days 6-7: Architectural sketching

**Week 3:** Food Science & Chemistry
- Days 1-2: Thai Street Food Chemistry
- Days 3-4: Spice measurement and ratios
- Days 5-7: Cooking chemical reactions

**Week 4:** Cultural Integration
- Days 1-3: Number systems comparison
- Days 4-5: Traditional craft mathematics
- Days 6-7: Review and celebration

### Assessment & Evidence Collection

**Portfolio Components:**
- Photo journal of mathematical discoveries
- Sketches of geometric patterns
- Written reflections on cultural learning
- Completed worksheets and calculations

**Parent Guidance:**
- Encourage questions about cultural differences
- Help document learning with photos
- Discuss safety and respectful behavior
- Connect math concepts to daily life

### Additional Resources

**Recommended Apps (when online):**
- Thai language learning basics
- Currency converter
- Geometry drawing tools

**Books to Pack:**
- Thai phrase book for children
- Basic geometry reference
- Cultural guide to Thailand

**Emergency Contacts & Information:**
- Tourist police: 1155
- Emergency services: 191
- Embassy contact information

---

*This pack is designed for 30-day offline use. All activities can be completed without internet access once downloaded.*
`,
      'bali': `
# Bali Ecosystem Science (Ages 8-10) - Offline Learning Pack

## Selamat Datang di Bali! 🏝️

This comprehensive science learning pack explores the incredible ecosystems of Bali through 24 hands-on activities.

### Featured Activities:

**Rice Terrace Ecosystem Study**
- Investigate biodiversity in traditional rice farming
- Study the ancient Subak irrigation system
- Document plant and animal species
- Learn about sustainable agriculture

**Volcanic Soil Investigation** 
- Test soil composition and pH levels
- Understand how volcanic ash creates fertile soil
- Study mineral content and plant growth
- Compare different soil samples

**Tropical Rainforest Biodiversity**
- Identify endemic species
- Study forest layers and ecosystems
- Document conservation efforts
- Create biodiversity maps

**Traditional Hindu Ceremonies & Science**
- Learn about plant-based offerings
- Study traditional medicine
- Understand lunar calendar connections
- Document cultural science practices

### 6-Week Learning Journey

**Week 1-2:** Rice Terrace Ecosystems
**Week 3-4:** Volcanic Geography & Soil Science
**Week 5-6:** Rainforest Biodiversity & Conservation

*Complete with field guides, worksheets, and cultural information.*
`,
      'portugal': `
# Portugal Coastal Explorer (Ages 6-10) - Offline Learning Pack

## Bem-vindos a Portugal! 🇵🇹

Explore Portuguese culture through geography, arts, and maritime history with this comprehensive learning pack.

### Featured Activities:

**Portuguese Coastal Erosion Investigation**
- Study dramatic coastlines and wave action
- Measure and document coastal changes
- Learn about maritime history
- Collect and analyze sand samples

**Azulejo Tile Art Workshop**
- Create traditional Portuguese tile designs
- Learn about Islamic artistic influence
- Study geometric patterns
- Paint your own azulejo tiles

**Maritime Navigation & Geography**
- Learn about Portuguese explorers
- Study navigation techniques
- Create maps of discovery routes
- Understand ocean currents

### Cultural Immersion:

**Language Learning:**
- Basic Portuguese phrases
- Numbers and colors
- Food and navigation terms

**Historical Context:**
- Age of Discovery
- Maritime traditions
- Cultural heritage sites

*Includes templates, guides, and offline activities.*
`,
      'mexico': `
# Mexico Ancient Civilizations (Ages 9-12) - Offline Learning Pack

## ¡Bienvenidos a México! 🇲🇽

Discover ancient Mayan and Aztec mathematics, astronomy, and culture through immersive learning experiences.

### Featured Activities:

**Mayan Pyramid Mathematics**
- Study pyramid construction and geometry
- Learn ancient Mayan number systems
- Calculate angles and proportions
- Understand astronomical alignments

**Monarch Butterfly Migration Study**
- Track butterfly migration patterns
- Study life cycles and biology
- Learn about conservation efforts
- Document seasonal changes

**Ancient Calendar Systems**
- Compare Mayan, Aztec, and modern calendars
- Study astronomical observations
- Calculate dates and seasons
- Create your own calendar

### Advanced Learning:
- Archaeological site visits
- Ancient mathematics
- Astronomical observations
- Cultural traditions

*Comprehensive guide with maps, worksheets, and cultural insights.*
`,
      'spain': `
# Spain Arts & Architecture (Ages 8-12) - Offline Learning Pack

## ¡Bienvenidos a España! 🇪🇸

Explore Spanish culture through flamenco mathematics, Gaudí's architecture, and traditional arts.

### Featured Activities:

**Flamenco Rhythm Mathematics**
- Study mathematical patterns in dance
- Learn about rhythm and timing
- Practice with castanets and music
- Create your own rhythm patterns

**Gaudí's Architectural Wonders**
- Study unique architectural designs
- Learn about organic shapes in building
- Sketch and analyze structures
- Understand engineering principles

**Spanish Art Traditions**
- Explore different regional art styles
- Learn about famous Spanish artists
- Create your own masterpieces
- Study color theory and composition

### Cultural Elements:
- Spanish language basics
- Regional differences
- Art history timeline
- Architectural styles

*Complete with sketching guides, music resources, and cultural background.*
`,
      'japan': `
# Japan Traditional Arts (Ages 7-10) - Offline Learning Pack  

## Nihon e Yokoso! 🇯🇵

Discover Japanese culture through origami, tea ceremony, and traditional arts with mathematical and scientific principles.

### Featured Activities:

**Japanese Origami & Geometry**
- Learn traditional paper folding
- Understand geometric principles
- Study symmetry and angles
- Create complex origami models

**Tea Ceremony Chemistry**
- Study the science of tea preparation
- Learn about temperature and timing
- Understand chemical reactions
- Practice mindful preparation

**Japanese Garden Mathematics**
- Study proportions and harmony
- Learn about balance and design
- Create miniature gardens
- Understand aesthetic principles

### Traditional Learning:
- Respect and mindfulness
- Precision and patience  
- Cultural appreciation
- Artistic expression

*Includes origami papers, instructions, and cultural guidance.*
`
    };

    return contentMap[packId] || `# ${packName} - Offline Learning Pack\n\nThis is a comprehensive learning pack with activities, worksheets, and cultural information for offline education while traveling.`;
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
              {filteredActivities.length > 0 ? filteredActivities.map((activity) => (
                <Card key={activity.id} className="hover:shadow-lg transition-shadow flex flex-col h-full" data-testid={`card-activity-${activity.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{activity.title}</CardTitle>
                        <CardDescription className="text-sm line-clamp-2">
                          {activity.description}
                        </CardDescription>
                      </div>
                      {activity.isOfflineCapable && (
                        <WifiOff className="h-5 w-5 text-green-600 ml-2 flex-shrink-0" />
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0 flex flex-col flex-1">
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge variant="secondary" data-testid={`badge-subject-${activity.subject}`}>
                        {activity.subject}
                      </Badge>
                      <Badge variant="outline">
                        <Clock className="h-3 w-3 mr-1" />
                        {activity.duration}min
                      </Badge>
                      <Badge variant="outline">
                        <Star className="h-3 w-3 mr-1" />
                        {activity.points} pts
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Difficulty: {Array(activity.difficulty).fill("⭐").join("")}
                      </span>
                      <Badge variant="outline">
                        <MapPin className="h-3 w-3 mr-1" />
                        {activity.destination}
                      </Badge>
                    </div>

                    <div className="mb-4 flex-1">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Materials needed:</p>
                      <div className="flex flex-wrap gap-1">
                        {activity.materials.slice(0, 3).map((material, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {material}
                          </Badge>
                        ))}
                        {activity.materials.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{activity.materials.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    <Button className="w-full mt-auto" data-testid={`button-start-activity-${activity.id}`}>
                      Start Adventure
                    </Button>
                  </CardContent>
                </Card>
              )) : (
                <div className="col-span-full text-center py-12">
                  <div className="text-6xl mb-4">🗺️</div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">
                    No activities available for {selectedChildData?.childName} in {selectedDestination}
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Try selecting a different destination or child to see available activities.
                  </p>
                  <Button onClick={() => setSelectedDestination("Thailand")} variant="outline">
                    Try Thailand Activities
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            {selectedChildData && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card data-testid="card-total-activities">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-blue-600" />
                        Activities Completed
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-blue-600">
                        {selectedChildData.completedActivities}
                      </div>
                      <Progress value={(selectedChildData.completedActivities / 50) * 100} className="mt-2" />
                      <p className="text-xs text-gray-600 mt-1">of 50 this month</p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-total-points">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Star className="h-5 w-5 text-yellow-600" />
                        Adventure Points
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-yellow-600">
                        {selectedChildData.totalPoints}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">Total earned</p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-current-streak">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-purple-600" />
                        Learning Streak
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-purple-600">
                        {selectedChildData.currentStreak} days
                      </div>
                      <p className="text-sm text-gray-600 mt-1">Keep it going! 🔥</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Achievements */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Trophy className="h-5 w-5" />
                      Recent Achievements
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-3">
                      {selectedChildData.achievements.map((achievement, idx) => (
                        <Badge key={idx} variant="default" className="text-sm px-3 py-2">
                          🏆 {achievement}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* Destinations Tab */}
          <TabsContent value="destinations" className="space-y-6">
            <h2 className="text-2xl font-semibold">Top Worldschooling Destinations</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {destinations.map((destination) => {
                const destinationActivities = mockActivities.filter(a => a.destination === destination);
                const activityCount = destinationActivities.length;
                
                return (
                  <Card 
                    key={destination} 
                    className={`cursor-pointer hover:shadow-md transition-shadow ${
                      selectedDestination === destination ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                    }`} 
                    data-testid={`card-destination-${destination}`}
                  >
                    <CardContent className="p-4 text-center">
                      <Globe className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                      <h3 className="font-medium">{destination}</h3>
                      <p className="text-xs text-gray-600 mt-1">
                        {activityCount} activities
                      </p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="mt-2 w-full"
                        onClick={() => {
                          setSelectedDestination(destination);
                          setActiveTab("activities");
                        }}
                        data-testid={`button-explore-${destination}`}
                      >
                        Explore
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Offline Packs Tab */}
          <TabsContent value="offline" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Offline Content Packs</h2>
              <Badge variant="outline" className="bg-green-50">
                <WifiOff className="h-3 w-3 mr-1" />
                30-day offline capability
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card data-testid="card-offline-pack-thailand" className="flex flex-col h-full">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Thailand Math Adventures (Ages 5-7)
                    <Badge variant="secondary">45MB</Badge>
                  </CardTitle>
                  <CardDescription>
                    Complete math curriculum adapted for Thailand with 16 activities
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>Thai markets, Buddhist temples, Traditional crafts</span>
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

              <Card data-testid="card-offline-pack-bali" className="flex flex-col h-full">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Bali Ecosystem Science (Ages 8-10)
                    <Badge variant="secondary">78MB</Badge>
                  </CardTitle>
                  <CardDescription>
                    Comprehensive science activities exploring Balinese ecosystems
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>Rice terraces, Hindu ceremonies, Island ecosystems</span>
                    </div>
                    <Progress value={90} />
                    <p className="text-xs text-gray-600">90% offline capable</p>
                  </div>
                  <Button 
                    className="w-full mt-auto" 
                    data-testid="button-download-bali-pack"
                    onClick={() => downloadContentPack('bali', 'Bali Ecosystem Science (Ages 8-10)')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Pack
                  </Button>
                </CardContent>
              </Card>

              <Card data-testid="card-offline-pack-portugal" className="flex flex-col h-full">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Portugal Coastal Explorer (Ages 6-10)
                    <Badge variant="secondary">62MB</Badge>
                  </CardTitle>
                  <CardDescription>
                    Geography and arts activities exploring Portuguese culture
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>Coastlines, Azulejo tiles, Maritime history</span>
                    </div>
                    <Progress value={88} />
                    <p className="text-xs text-gray-600">88% offline capable</p>
                  </div>
                  <Button 
                    className="w-full mt-auto" 
                    data-testid="button-download-portugal-pack"
                    onClick={() => downloadContentPack('portugal', 'Portugal Coastal Explorer (Ages 6-10)')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Pack
                  </Button>
                </CardContent>
              </Card>

              <Card data-testid="card-offline-pack-mexico" className="flex flex-col h-full">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Mexico Ancient Civilizations (Ages 9-12)
                    <Badge variant="secondary">95MB</Badge>
                  </CardTitle>
                  <CardDescription>
                    Math and science through Mayan and Aztec discoveries
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>Pyramids, Butterflies, Ancient math</span>
                    </div>
                    <Progress value={92} />
                    <p className="text-xs text-gray-600">92% offline capable</p>
                  </div>
                  <Button 
                    className="w-full mt-auto" 
                    data-testid="button-download-mexico-pack"
                    onClick={() => downloadContentPack('mexico', 'Mexico Ancient Civilizations (Ages 9-12)')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Pack
                  </Button>
                </CardContent>
              </Card>

              <Card data-testid="card-offline-pack-spain" className="flex flex-col h-full">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Spain Arts & Architecture (Ages 8-12)
                    <Badge variant="secondary">71MB</Badge>
                  </CardTitle>
                  <CardDescription>
                    Explore Spanish culture through flamenco and Gaudí
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>Flamenco math, Gaudí architecture, Spanish art</span>
                    </div>
                    <Progress value={85} />
                    <p className="text-xs text-gray-600">85% offline capable</p>
                  </div>
                  <Button 
                    className="w-full mt-auto" 
                    data-testid="button-download-spain-pack"
                    onClick={() => downloadContentPack('spain', 'Spain Arts & Architecture (Ages 8-12)')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Pack
                  </Button>
                </CardContent>
              </Card>

              <Card data-testid="card-offline-pack-japan" className="flex flex-col h-full">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Japan Traditional Arts (Ages 7-10)
                    <Badge variant="secondary">53MB</Badge>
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
                    onClick={() => downloadContentPack('japan', 'Japan Traditional Arts (Ages 7-10)')}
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