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
    
    // Add branded header
    doc.setFillColor(139, 92, 246); // Purple brand color
    doc.rect(0, 0, 210, 30, 'F');
    
    // Add logo emoji and branding
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('🌍', 20, 20);
    
    doc.setFontSize(18);
    doc.text('Nomad Nurture Academy', 40, 15);
    
    doc.setFontSize(12);
    doc.text('Worldschooling Education for Global Families', 40, 22);
    doc.text('www.nomadnurtureacademy.com', 40, 27);
    
    // Add main title
    doc.setTextColor(139, 92, 246);
    doc.setFontSize(20);
    doc.text(packName, 20, 45);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text('Complete 30-Day Offline Learning Journey', 20, 55);
    
    // Add content sections
    let yPosition = 70;
    const pageHeight = 297; // A4 height in mm
    const margin = 20;
    const lineHeight = 6;
    
    // Split content into manageable chunks and add to PDF
    const contentLines = content.split('\n').filter(line => line.trim());
    
    for (const line of contentLines) {
      if (yPosition > pageHeight - 30) {
        doc.addPage();
        yPosition = 30;
      }
      
      if (line.includes('Activity') && line.includes(':')) {
        // Activity headers
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, yPosition - 5, 170, 12, 'F');
        doc.setTextColor(139, 92, 246);
        doc.setFontSize(12);
        doc.text(line.substring(0, 60), margin + 5, yPosition + 2);
        yPosition += 15;
      } else if (line.includes('Week') || line.includes('Day')) {
        // Week/Day headers
        doc.setTextColor(124, 58, 237);
        doc.setFontSize(11);
        doc.text(line.substring(0, 70), margin, yPosition);
        yPosition += 8;
      } else if (line.trim().length > 0) {
        // Regular content
        doc.setTextColor(75, 85, 99);
        doc.setFontSize(9);
        const splitLine = doc.splitTextToSize(line, 170);
        doc.text(splitLine, margin, yPosition);
        yPosition += splitLine.length * lineHeight;
      }
    }
    
    // Add footer
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFillColor(249, 250, 251);
      doc.rect(0, pageHeight - 20, 210, 20, 'F');
      
      doc.setTextColor(139, 92, 246);
      doc.setFontSize(10);
      doc.text('© 2025 Nomad Nurture Academy', margin, pageHeight - 10);
      doc.text('www.nomadnurtureacademy.com', margin, pageHeight - 5);
      
      doc.text(`Page ${i} of ${totalPages}`, 210 - margin - 20, pageHeight - 10);
    }
    
    // Save the PDF
    doc.save(`${packName.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_')}_Learning_Pack.pdf`);
  };

  // Fallback HTML version for older browsers
  const downloadContentPackHTML = async (packId: string, packName: string) => {
    // Generate comprehensive content for the pack
    const content = generateContentPack(packId, packName);
    
    // Create HTML with enhanced branding
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${packName} - Nomad Nurture Academy</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
        .brand-header { text-align: center; margin-bottom: 40px; padding: 20px; border-bottom: 2px solid #8b5cf6; }
        .logo { width: 60px; height: 60px; margin: 0 auto 15px; background: linear-gradient(135deg, #8b5cf6, #3b82f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 24px; font-weight: bold; }
        .company-name { font-size: 24px; font-weight: bold; color: #8b5cf6; margin: 10px 0 5px; }
        .tagline { color: #6b7280; font-style: italic; }
        .website { color: #3b82f6; font-weight: bold; }
        h1 { color: #8b5cf6; border-bottom: 3px solid #8b5cf6; padding-bottom: 10px; }
        h2 { color: #7c3aed; margin-top: 30px; }
        h3 { color: #6d28d9; margin-top: 20px; }
        .activity { background: #f8fafc; padding: 20px; margin: 20px 0; border-left: 4px solid #8b5cf6; border-radius: 8px; }
        .materials { background: #fef3c7; padding: 15px; border-radius: 8px; margin: 10px 0; }
        .safety { background: #fee2e2; padding: 15px; border-radius: 8px; border-left: 4px solid #dc2626; margin: 10px 0; }
        .cultural { background: #ecfdf5; padding: 15px; border-radius: 8px; border-left: 4px solid #10b981; margin: 10px 0; }
        .day-activity { background: #f1f5f9; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 3px solid #8b5cf6; }
        ul { padding-left: 20px; }
        li { margin: 8px 0; }
        .page-break { page-break-before: always; }
        .header { text-align: center; margin-bottom: 30px; }
        .footer { text-align: center; margin-top: 30px; padding: 20px; background: #f9fafb; border-radius: 8px; }
        .brand-footer { color: #8b5cf6; font-weight: bold; }
        .week-header { background: linear-gradient(135deg, #8b5cf6, #3b82f6); color: white; padding: 15px; border-radius: 8px; margin: 20px 0 10px; }
    </style>
</head>
<body>
    <div class="brand-header">
        <div class="logo">🌍</div>
        <div class="company-name">Nomad Nurture Academy</div>
        <div class="tagline">Worldschooling Education for Global Families</div>
        <div class="website">www.nomadnurtureacademy.com</div>
    </div>
    ${content}
    <div class="footer">
        <div class="brand-footer">© 2025 Nomad Nurture Academy</div>
        <div>Visit us at www.nomadnurtureacademy.com</div>
        <div style="margin-top: 10px; color: #6b7280;">Empowering families to learn and grow while exploring the world</div>
    </div>
</body>
</html>`;
    
    // Create blob with proper HTML content
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${packName.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_')}_Learning_Pack.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Generate HTML content for different packs
  const generateContentPack = (packId: string, packName: string) => {
    const contentMap: { [key: string]: string } = {
      'thailand': `🇹🇭 THAILAND MATH ADVENTURES (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Thailand!
This comprehensive learning pack contains 20 detailed worldschooling activities (5 days per week for 4 weeks) plus weekend enrichment activities. Each activity combines mathematical concepts with authentic Thai culture for an immersive educational experience.

📋 WHAT'S INCLUDED IN YOUR 30-DAY PACK:
• 20 Detailed Daily Activities (Monday-Friday structure)
• 10 Weekend Cultural Projects 
• Daily Learning Schedules (Morning, Afternoon, Evening)
• Complete Cultural Integration (Thai language, customs, traditions)
• Progress Tracking with Achievement Badges
• Parent Implementation Guides
• Offline Resources (No internet required)
• Cultural Images and Visual Aids
• Assessment Rubrics and Portfolio Templates

🎯 LEARNING OBJECTIVES:
• Master basic math concepts (counting, addition, subtraction, patterns)
• Develop cultural awareness and global citizenship
• Practice real-world problem solving
• Build confidence in mathematical thinking
• Create lasting family memories through shared learning

<div class="activity">
    <h3>Activity 1: Thai Market Math Adventures</h3>
    <p><strong>Age:</strong> 7+ | <strong>Duration:</strong> 60 minutes | <strong>Subject:</strong> Math</p>
    
    <p><strong>Description:</strong> Explore a local Thai market to learn counting, money, and basic math concepts using real-world shopping scenarios.</p>
    
    <div class="materials">
        <h4>Materials Needed:</h4>
        <ul>
            <li>Notebook and pencil</li>
            <li>Small amount of local Thai baht</li>
            <li>Camera or phone for photos</li>
            <li>Calculator (optional)</li>
        </ul>
    </div>
    
    <h4>Step-by-Step Instructions:</h4>
    <ol>
        <li>Visit a local Thai market with your parent</li>
        <li>Count different fruits and vegetables at 3 different stalls</li>
        <li>Practice adding prices of 2 items you'd like to buy</li>
        <li>Take photos of number patterns you see (prices, quantities)</li>
        <li>Ask a vendor to help you count to 10 in Thai</li>
    </ol>
    
    <h4>Learning Objectives:</h4>
    <ul>
        <li>Practice counting and basic addition</li>
        <li>Understand different currency systems</li>
        <li>Learn cultural shopping practices</li>
        <li>Develop observation skills</li>
    </ul>
    
    <div class="cultural">
        <h4>Thai Language Corner:</h4>
        <ul>
            <li>One = หนึ่ง (neung)</li>
            <li>Two = สอง (song)</li>
            <li>Three = สาม (sam)</li>
            <li>Four = สี่ (see)</li>
            <li>Five = ห้า (ha)</li>
        </ul>
    </div>
    
    <h4>Screen-Free Alternative:</h4>
    <p>Create a pretend Thai market in your accommodation using local items as 'products' and practice counting with play money.</p>
</div>

<div class="page-break"></div>
<div class="activity">
    <h3>Activity 2: Buddhist Temple Geometry</h3>
    <p><strong>Age:</strong> 9+ | <strong>Duration:</strong> 90 minutes | <strong>Subject:</strong> Math/Architecture</p>
    
    <p><strong>Description:</strong> Discover geometric patterns and mathematical concepts in Thai temple design.</p>
    
    <div class="materials">
        <h4>Materials Needed:</h4>
        <ul>
            <li>Sketchbook and pencils</li>
            <li>Ruler or measuring tape</li>
            <li>Camera</li>
            <li>Temple guidebook (if available)</li>
        </ul>
    </div>
    
    <h4>Instructions:</h4>
    <ol>
        <li>Visit a local Buddhist temple (dress respectfully)</li>
        <li>Sketch 5 different geometric patterns you observe</li>
        <li>Measure and calculate angles in temple architecture</li>
        <li>Count the number of symmetrical elements</li>
        <li>Create your own temple-inspired geometric design</li>
    </ol>
    
    <div class="safety">
        <h4>Cultural Respect Guidelines:</h4>
        <ul>
            <li>Remove shoes before entering temple buildings</li>
            <li>Dress modestly with covered shoulders and knees</li>
            <li>Speak quietly and show respect</li>
            <li>Never point feet toward Buddha images</li>
        </ul>
    </div>
</div>

<div class="page-break"></div>
<div class="activity">
    <h3>Activity 3: Thai Street Food Chemistry</h3>
    <p><strong>Age:</strong> 8+ | <strong>Duration:</strong> 120 minutes | <strong>Subject:</strong> Science/Cooking</p>
    
    <p><strong>Description:</strong> Learn about chemical reactions while cooking authentic Thai dishes.</p>
    
    <div class="materials">
        <h4>Materials Needed:</h4>
        <ul>
            <li>Basic cooking utensils</li>
            <li>Local Thai ingredients</li>
            <li>Safety equipment (aprons, etc.)</li>
            <li>Notebook for observations</li>
        </ul>
    </div>
    
    <h4>Instructions:</h4>
    <ol>
        <li>Visit a local market to buy fresh ingredients</li>
        <li>Observe color changes when cooking pad thai</li>
        <li>Learn about fermentation in fish sauce</li>
        <li>Experiment with spice combinations</li>
        <li>Document chemical reactions you observe</li>
    </ol>
    
    <div class="safety">
        <h4>Safety First:</h4>
        <ul>
            <li>Always cook with adult supervision</li>
            <li>Keep hands clean and wash ingredients</li>
            <li>Be careful with hot oils and flames</li>
            <li>Taste test small amounts first</li>
        </ul>
    </div>
</div>

<div class="page-break"></div>
<h2>Complete 30-Day Learning Calendar</h2>

<div class="week-header">
    <h3>Week 1: Market Mathematics & Currency (Days 1-7)</h3>
</div>

<div class="day-activity">
    <h4>Day 1: Thai Market Discovery</h4>
    <p><strong>Morning:</strong> Visit local market, count fruits and vegetables</p>
    <p><strong>Afternoon:</strong> Create number charts with Thai numbers 1-20</p>
    <p><strong>Evening:</strong> Draw and label 5 market items with prices</p>
</div>

<div class="day-activity">
    <h4>Day 2: Currency Math Adventure</h4>
    <p><strong>Morning:</strong> Learn Thai baht denominations and values</p>
    <p><strong>Afternoon:</strong> Practice making change with play money</p>
    <p><strong>Evening:</strong> Family shopping budget game</p>
</div>

<div class="day-activity">
    <h4>Day 3: Addition with Thai Snacks</h4>
    <p><strong>Morning:</strong> Buy 3 snacks, add prices together</p>
    <p><strong>Afternoon:</strong> Create addition problems using food items</p>
    <p><strong>Evening:</strong> Thai number song learning</p>
</div>

<div class="day-activity">
    <h4>Day 4: Subtraction at the Market</h4>
    <p><strong>Morning:</strong> Practice giving change scenarios</p>
    <p><strong>Afternoon:</strong> Subtraction games with market items</p>
    <p><strong>Evening:</strong> Draw pictures showing "take away" stories</p>
</div>

<div class="day-activity">
    <h4>Day 5: Comparing Prices</h4>
    <p><strong>Morning:</strong> Compare prices of same items at different stalls</p>
    <p><strong>Afternoon:</strong> "More than" and "less than" activities</p>
    <p><strong>Evening:</strong> Create a family shopping comparison chart</p>
</div>

<div class="day-activity">
    <h4>Day 6: Market Pattern Hunt</h4>
    <p><strong>Morning:</strong> Find patterns in fruit arrangements and prices</p>
    <p><strong>Afternoon:</strong> Create your own market patterns with objects</p>
    <p><strong>Evening:</strong> Pattern games with Thai cultural items</p>
</div>

<div class="day-activity">
    <h4>Day 7: Weekend Market Festival</h4>
    <p><strong>Morning:</strong> Review week's learning with market quiz game</p>
    <p><strong>Afternoon:</strong> Create a Thai market at home with family</p>
    <p><strong>Evening:</strong> Celebration dinner and learning reflection</p>
</div>

<div class="week-header">
    <h3>Week 2: Temple Architecture & Sacred Geometry (Days 8-14)</h3>
</div>

<div class="day-activity">
    <h4>Day 8: Temple Shape Discovery</h4>
    <p><strong>Morning:</strong> Visit local temple, identify basic shapes</p>
    <p><strong>Afternoon:</strong> Draw circles, triangles, and squares from temple</p>
    <p><strong>Evening:</strong> Shape hunt around accommodation</p>
</div>

<div class="day-activity">
    <h4>Day 9: Sacred Pattern Investigation</h4>
    <p><strong>Morning:</strong> Sketch repeating patterns in temple decorations</p>
    <p><strong>Afternoon:</strong> Create patterns using Thai-inspired designs</p>
    <p><strong>Evening:</strong> Pattern coloring with family</p>
</div>

<div class="day-activity">
    <h4>Day 10: Symmetry in Temple Art</h4>
    <p><strong>Morning:</strong> Find symmetrical designs in temple architecture</p>
    <p><strong>Afternoon:</strong> Create symmetrical drawings of Buddha images</p>
    <p><strong>Evening:</strong> Mirror games with Thai cultural objects</p>
</div>

<div class="day-activity">
    <h4>Day 11: Counting Temple Features</h4>
    <p><strong>Morning:</strong> Count temple stairs, statues, and decorative elements</p>
    <p><strong>Afternoon:</strong> Practice counting by 2s, 5s, and 10s</p>
    <p><strong>Evening:</strong> Create counting books with temple photos</p>
</div>

<div class="day-activity">
    <h4>Day 12: Measurement at the Temple</h4>
    <p><strong>Morning:</strong> Measure temple features using hands and feet</p>
    <p><strong>Afternoon:</strong> Compare heights of different temple structures</p>
    <p><strong>Evening:</strong> Create measurement charts and graphs</p>
</div>

<div class="day-activity">
    <h4>Day 13: Temple Construction Math</h4>
    <p><strong>Morning:</strong> Learn how temples are built using math</p>
    <p><strong>Afternoon:</strong> Build mini temple with blocks and measure</p>
    <p><strong>Evening:</strong> Engineering stories and problem-solving</p>
</div>

<div class="day-activity">
    <h4>Day 14: Sacred Geometry Celebration</h4>
    <p><strong>Morning:</strong> Create beautiful mandala art with math patterns</p>
    <p><strong>Afternoon:</strong> Temple architecture presentation to family</p>
    <p><strong>Evening:</strong> Meditation and reflection on learning</p>
</div>

<div class="week-header">
    <h3>Week 3: Thai Food Science & Kitchen Math (Days 15-21)</h3>
</div>

<div class="day-activity">
    <h4>Day 15: Ingredient Measuring</h4>
    <p><strong>Morning:</strong> Learn about cups, spoons, and measuring tools</p>
    <p><strong>Afternoon:</strong> Measure ingredients for simple Thai snacks</p>
    <p><strong>Evening:</strong> Create measuring tools from recycled materials</p>
</div>

<div class="day-activity">
    <h4>Day 16: Cooking Time Math</h4>
    <p><strong>Morning:</strong> Learn about cooking times and clocks</p>
    <p><strong>Afternoon:</strong> Time simple cooking activities</p>
    <p><strong>Evening:</strong> Create cooking schedules for family meals</p>
</div>

<div class="day-activity">
    <h4>Day 17: Recipe Fractions</h4>
    <p><strong>Morning:</strong> Cut vegetables into halves and quarters</p>
    <p><strong>Afternoon:</strong> Learn about sharing food equally</p>
    <p><strong>Evening:</strong> Fraction games with Thai desserts</p>
</div>

<div class="day-activity">
    <h4>Day 18: Spice and Flavor Math</h4>
    <p><strong>Morning:</strong> Count different spices in Thai dishes</p>
    <p><strong>Afternoon:</strong> Create spice mixing experiments</p>
    <p><strong>Evening:</strong> Taste tests with mathematical comparisons</p>
</div>

<div class="day-activity">
    <h4>Day 19: Kitchen Weight and Volume</h4>
    <p><strong>Morning:</strong> Compare weights of different ingredients</p>
    <p><strong>Afternoon:</strong> Pour and measure liquids for cooking</p>
    <p><strong>Evening:</strong> Create balance scales with kitchen items</p>
</div>

<div class="day-activity">
    <h4>Day 20: Temperature and Heat Math</h4>
    <p><strong>Morning:</strong> Learn about hot, warm, and cold foods</p>
    <p><strong>Afternoon:</strong> Simple temperature comparisons and safety</p>
    <p><strong>Evening:</strong> Graph family's favorite food temperatures</p>
</div>

<div class="day-activity">
    <h4>Day 21: Thai Cooking Festival</h4>
    <p><strong>Morning:</strong> Plan and cook a complete Thai meal using math</p>
    <p><strong>Afternoon:</strong> Share meal with family while discussing learning</p>
    <p><strong>Evening:</strong> Create recipe books with measurements</p>
</div>

<div class="week-header">
    <h3>Week 4: Thai Culture & Advanced Math Applications (Days 22-28)</h3>
</div>

<div class="day-activity">
    <h4>Day 22: Thai Calendar and Time</h4>
    <p><strong>Morning:</strong> Learn about Thai calendar and Buddhist holidays</p>
    <p><strong>Afternoon:</strong> Create personal calendars with math activities</p>
    <p><strong>Evening:</strong> Time zone games and world clock activities</p>
</div>

<div class="day-activity">
    <h4>Day 23: Traditional Thai Games with Math</h4>
    <p><strong>Morning:</strong> Play Takraw with counting and addition</p>
    <p><strong>Afternoon:</strong> Learn traditional games involving numbers</p>
    <p><strong>Evening:</strong> Create family game tournament with scores</p>
</div>

<div class="day-activity">
    <h4>Day 24: Thai Art and Craft Mathematics</h4>
    <p><strong>Morning:</strong> Create traditional Thai crafts using measurements</p>
    <p><strong>Afternoon:</strong> Pattern-making with traditional designs</p>
    <p><strong>Evening:</strong> Art gallery showing with math descriptions</p>
</div>

<div class="day-activity">
    <h4>Day 25: Transportation Math Adventures</h4>
    <p><strong>Morning:</strong> Count tuk-tuks, buses, and boats</p>
    <p><strong>Afternoon:</strong> Calculate travel times and distances</p>
    <p><strong>Evening:</strong> Create travel maps with mathematical information</p>
</div>

<div class="day-activity">
    <h4>Day 26: Nature Math in Thailand</h4>
    <p><strong>Morning:</strong> Count and classify animals and plants</p>
    <p><strong>Afternoon:</strong> Measure trees, flowers, and natural objects</p>
    <p><strong>Evening:</strong> Create nature journals with math observations</p>
</div>

<div class="day-activity">
    <h4>Day 27: Thai Festival Math</h4>
    <p><strong>Morning:</strong> Learn about Thai festivals using numbers</p>
    <p><strong>Afternoon:</strong> Calculate dates and plan celebration activities</p>
    <p><strong>Evening:</strong> Create festival decorations with mathematical designs</p>
</div>

<div class="day-activity">
    <h4>Day 28: Problem-Solving Thai Style</h4>
    <p><strong>Morning:</strong> Solve real-world problems using Thai contexts</p>
    <p><strong>Afternoon:</strong> Create word problems for family to solve</p>
    <p><strong>Evening:</strong> Problem-solving celebration and awards</p>
</div>

<div class="week-header">
    <h3>Final Days: Integration & Celebration (Days 29-30)</h3>
</div>

<div class="day-activity">
    <h4>Day 29: Thai Math Mastery Review</h4>
    <p><strong>Morning:</strong> Complete comprehensive review activities</p>
    <p><strong>Afternoon:</strong> Create final portfolio of all learning</p>
    <p><strong>Evening:</strong> Practice presentation of learning journey</p>
</div>

<div class="day-activity">
    <h4>Day 30: Thailand Mathematics Graduation</h4>
    <p><strong>Morning:</strong> Final assessment and celebration ceremony</p>
    <p><strong>Afternoon:</strong> Present learning portfolio to family</p>
    <p><strong>Evening:</strong> Celebration dinner and planning next destination</p>
</div>

<div class="page-break"></div>
<h2>Assessment & Resources</h2>

<div class="cultural">
    <h3>Portfolio Components:</h3>
    <ul>
        <li>Photo journal of mathematical discoveries</li>
        <li>Sketches of geometric patterns</li>
        <li>Written reflections on cultural learning</li>
        <li>Completed worksheets and calculations</li>
    </ul>
    
    <h3>Parent Guidance:</h3>
    <ul>
        <li>Encourage questions about cultural differences</li>
        <li>Help document learning with photos</li>
        <li>Discuss safety and respectful behavior</li>
        <li>Connect math concepts to daily life</li>
    </ul>
</div>

<div class="materials">
    <h3>Additional Resources</h3>
    <h4>Recommended Apps (when online):</h4>
    <ul>
        <li>Thai language learning basics</li>
        <li>Currency converter</li>
        <li>Geometry drawing tools</li>
    </ul>
    
    <h4>Books to Pack:</h4>
    <ul>
        <li>Thai phrase book for children</li>
        <li>Basic geometry reference</li>
        <li>Cultural guide to Thailand</li>
    </ul>
</div>

<div class="safety">
    <h3>Emergency Contacts & Information:</h3>
    <ul>
        <li>Tourist police: 1155</li>
        <li>Emergency services: 191</li>
        <li>Embassy contact information</li>
    </ul>
</div>

<div class="footer">
    <p><strong>This pack is designed for 30-day offline use. All activities can be completed without internet access once downloaded.</strong></p>
</div>
`,
      'bali': `
<div class="header">
    <h1>🏝️ Bali Ecosystem Science (Ages 8-10)</h1>
    <p><strong>Offline Learning Pack - 30 Day Educational Journey</strong></p>
</div>

<h2>Selamat Datang di Bali!</h2>
<p>This comprehensive science learning pack explores the incredible ecosystems of Bali through 24 hands-on activities.</p>

<div class="activity">
    <h3>Rice Terrace Ecosystem Study</h3>
    <div class="materials">
        <ul>
            <li>Investigate biodiversity in traditional rice farming</li>
            <li>Study the ancient Subak irrigation system</li>
            <li>Document plant and animal species</li>
            <li>Learn about sustainable agriculture</li>
        </ul>
    </div>
</div>

<div class="activity">
    <h3>Volcanic Soil Investigation</h3>
    <div class="materials">
        <ul>
            <li>Test soil composition and pH levels</li>
            <li>Understand how volcanic ash creates fertile soil</li>
            <li>Study mineral content and plant growth</li>
            <li>Compare different soil samples</li>
        </ul>
    </div>
</div>

<div class="footer">
    <p><strong>6-Week Journey: Rice Terraces → Volcanic Science → Rainforest Conservation</strong></p>
</div>
`,
      'portugal': `
<div class="header">
    <h1>🇵🇹 Portugal Coastal Explorer (Ages 6-10)</h1>
    <p><strong>Offline Learning Pack - Maritime Adventure</strong></p>
</div>

<h2>Bem-vindos a Portugal!</h2>
<p>Explore Portuguese culture through geography, arts, and maritime history with this comprehensive learning pack.</p>

<div class="activity">
    <h3>Portuguese Coastal Erosion Investigation</h3>
    <div class="materials">
        <ul>
            <li>Study dramatic coastlines and wave action</li>
            <li>Measure and document coastal changes</li>
            <li>Learn about maritime history</li>
            <li>Collect and analyze sand samples</li>
        </ul>
    </div>
</div>

<div class="activity">
    <h3>Azulejo Tile Art Workshop</h3>
    <div class="cultural">
        <ul>
            <li>Create traditional Portuguese tile designs</li>
            <li>Learn about Islamic artistic influence</li>
            <li>Study geometric patterns</li>
            <li>Paint your own azulejo tiles</li>
        </ul>
    </div>
</div>

<div class="footer">
    <p><strong>Includes templates, guides, and offline activities for maritime learning.</strong></p>
</div>
`,
      'mexico': `
<div class="header">
    <h1>🇲🇽 Mexico Ancient Civilizations (Ages 9-12)</h1>
    <p><strong>Offline Learning Pack - Mayan & Aztec Discovery</strong></p>
</div>

<h2>¡Bienvenidos a México!</h2>
<p>Discover ancient Mayan and Aztec mathematics, astronomy, and culture through immersive learning experiences.</p>

<div class="activity">
    <h3>Mayan Pyramid Mathematics</h3>
    <div class="materials">
        <ul>
            <li>Study pyramid construction and geometry</li>
            <li>Learn ancient Mayan number systems</li>
            <li>Calculate angles and proportions</li>
            <li>Understand astronomical alignments</li>
        </ul>
    </div>
</div>

<div class="activity">
    <h3>Monarch Butterfly Migration Study</h3>
    <div class="cultural">
        <ul>
            <li>Track butterfly migration patterns</li>
            <li>Study life cycles and biology</li>
            <li>Learn about conservation efforts</li>
            <li>Document seasonal changes</li>
        </ul>
    </div>
</div>

<div class="footer">
    <p><strong>Comprehensive guide with maps, worksheets, and cultural insights.</strong></p>
</div>
`,
      'spain': `
<div class="header">
    <h1>🇪🇸 Spain Arts & Architecture (Ages 8-12)</h1>
    <p><strong>Offline Learning Pack - Flamenco & Gaudí</strong></p>
</div>

<h2>¡Bienvenidos a España!</h2>
<p>Explore Spanish culture through flamenco mathematics, Gaudí's architecture, and traditional arts.</p>

<div class="activity">
    <h3>Flamenco Rhythm Mathematics</h3>
    <div class="materials">
        <ul>
            <li>Study mathematical patterns in dance</li>
            <li>Learn about rhythm and timing</li>
            <li>Practice with castanets and music</li>
            <li>Create your own rhythm patterns</li>
        </ul>
    </div>
</div>

<div class="activity">
    <h3>Gaudí's Architectural Wonders</h3>
    <div class="cultural">
        <ul>
            <li>Study unique architectural designs</li>
            <li>Learn about organic shapes in building</li>
            <li>Sketch and analyze structures</li>
            <li>Understand engineering principles</li>
        </ul>
    </div>
</div>

<div class="footer">
    <p><strong>Complete with sketching guides, music resources, and cultural background.</strong></p>
</div>
`,
      'japan': `
<div class="header">
    <h1>🇯🇵 Japan Traditional Arts (Ages 7-10)</h1>
    <p><strong>Offline Learning Pack - Origami & Tea Ceremony</strong></p>
</div>

<h2>Nihon e Yokoso!</h2>
<p>Discover Japanese culture through origami, tea ceremony, and traditional arts with mathematical and scientific principles.</p>

<div class="activity">
    <h3>Japanese Origami & Geometry</h3>
    <div class="materials">
        <ul>
            <li>Learn traditional paper folding</li>
            <li>Understand geometric principles</li>
            <li>Study symmetry and angles</li>
            <li>Create complex origami models</li>
        </ul>
    </div>
</div>

<div class="activity">
    <h3>Tea Ceremony Chemistry</h3>
    <div class="cultural">
        <ul>
            <li>Study the science of tea preparation</li>
            <li>Learn about temperature and timing</li>
            <li>Understand chemical reactions</li>
            <li>Practice mindful preparation</li>
        </ul>
    </div>
</div>

<div class="footer">
    <p><strong>Includes origami papers, instructions, and cultural guidance.</strong></p>
</div>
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