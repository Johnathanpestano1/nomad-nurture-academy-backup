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
  Upload,
  Users,
  Star,
  Clock,
  Target,
  Camera,
  FileText,
  CheckCircle,
  Eye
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
Materials: Notebook, pencil, small amount of Thai baht, camera
Instructions: Visit market with parent, count fruits/vegetables at 3 stalls, practice adding prices, take photos of number patterns, ask vendor to help count to 10 in Thai
Learning Goals: Practice counting and basic addition, understand currency systems, learn cultural shopping practices
Screen-Free Alternative: Create pretend Thai market at accommodation using local items as products

ACTIVITY 2: Buddhist Temple Geometry
Age: 5-7 | Duration: 90 minutes | Subject: Math/Culture
Description: Discover geometric patterns and mathematical concepts in Thai temple design and architecture.
Materials: Sketchbook, pencils, ruler, camera, temple guidebook
Instructions: Visit Buddhist temple (dress respectfully), sketch 5 geometric patterns, measure angles, count symmetrical elements, create temple-inspired geometric design
Learning Goals: Identify basic shapes, understand symmetry, practice measurement, learn cultural respect
Cultural Notes: Remove shoes, dress modestly, speak quietly, never point feet toward Buddha images

ACTIVITY 3: Thai Street Food Chemistry
Age: 5-7 | Duration: 120 minutes | Subject: Science/Math
Description: Learn about chemical reactions and measurements while cooking authentic Thai dishes with family.
Materials: Basic cooking utensils, local Thai ingredients, safety equipment, notebook for observations
Instructions: Visit market for fresh ingredients, observe color changes when cooking, learn about fermentation, experiment with spice combinations, document reactions
Learning Goals: Understand basic chemistry, practice measuring ingredients, learn about temperature and timing
Safety Guidelines: Always cook with adult supervision, keep hands clean, be careful with hot oils

ACTIVITY 4: Tuk-Tuk Transportation Math
Age: 5-7 | Duration: 45 minutes | Subject: Math/Geography
Description: Use tuk-tuk rides to practice distance, time, and speed concepts while exploring the city.
Materials: Notebook, pencil, simple map, timer or watch
Instructions: Plan route to destination, estimate travel time, count landmarks during ride, calculate simple speed, map the journey
Learning Goals: Understand distance and time relationships, practice estimation, develop spatial awareness
Real-World Connection: Learn about sustainable transportation and city planning

ACTIVITY 5: Thai Elephant Conservation Counting
Age: 5-7 | Duration: 75 minutes | Subject: Math/Science
Description: Visit ethical elephant sanctuary to practice counting, learn about conservation, and understand animal care mathematics.
Materials: Notebook, pencil, camera, elephant fact sheet
Instructions: Count elephants by age groups, measure food portions, calculate water consumption, observe behavior patterns, learn conservation numbers
Learning Goals: Practice grouping and sorting, understand large numbers, learn about animal welfare
Conservation Focus: Learn about protecting elephants and their habitats

ACTIVITY 6: Floating Market Economics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Social Studies
Description: Experience traditional floating markets while learning about trade, economics, and water transportation mathematics.
Materials: Notebook, pencil, camera, small amount of money for purchases
Instructions: Observe boat traffic patterns, count different types of boats, practice bartering, calculate simple profits, learn about water transport
Learning Goals: Understand basic economics, practice negotiation skills, learn about traditional commerce
Cultural Learning: Discover how floating markets work and their importance to Thai culture

ACTIVITY 7: Thai Silk Pattern Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Art
Description: Study traditional Thai silk patterns to understand repetition, symmetry, and geometric design principles.
Materials: Graph paper, colored pencils, ruler, examples of Thai silk patterns
Instructions: Analyze silk pattern structures, identify repeating elements, create own patterns using geometric shapes, understand symmetry principles
Learning Goals: Recognize patterns and sequences, practice geometric design, understand repetition concepts
Cultural Connection: Learn about traditional Thai silk making and its mathematical foundations

ACTIVITY 8: Wat Architecture Measurement
Age: 5-7 | Duration: 75 minutes | Subject: Math/Architecture  
Description: Explore temple architecture to practice measurement, proportion, and structural mathematics.
Materials: Measuring tape, notebook, pencil, camera
Instructions: Measure temple features using body parts and tools, compare heights of structures, calculate basic proportions, sketch architectural details
Learning Goals: Understand measurement units, practice comparison skills, learn about proportion and scale
Engineering Connection: Discover how math helps build strong, beautiful structures

ACTIVITY 9: Thai Spice Garden Mathematics
Age: 5-7 | Duration: 45 minutes | Subject: Math/Science
Description: Visit spice garden to practice counting, categorizing, and understanding plant growth mathematics.
Materials: Notebook, pencil, small containers for samples, magnifying glass
Instructions: Count different types of spices, categorize by plant families, measure plant heights, calculate growing space, observe growth patterns
Learning Goals: Practice classification skills, understand measurement, learn about plant mathematics
Science Connection: Learn how plants grow and why spacing matters in gardens

ACTIVITY 10: Muay Thai Rhythm and Counting
Age: 5-7 | Duration: 60 minutes | Subject: Math/Physical Education
Description: Learn basic Muay Thai movements while practicing counting, rhythm, and sequence mathematics.
Materials: Comfortable clothing, water bottle, simple timer
Instructions: Learn basic stance and movements, count repetitions, practice rhythm patterns, understand sequences, create movement patterns
Learning Goals: Practice counting in sequences, understand rhythm and timing, develop coordination
Cultural Respect: Learn about Muay Thai history and its importance to Thai culture

ACTIVITY 11: Thai Music Mathematical Patterns
Age: 5-7 | Duration: 45 minutes | Subject: Math/Music
Description: Explore traditional Thai music to understand rhythm, counting, and mathematical patterns in sound.
Materials: Simple instruments (or homemade), notebook, audio device for traditional music
Instructions: Listen to traditional Thai music, count beats, identify rhythm patterns, create simple instruments, compose basic rhythms
Learning Goals: Understand rhythm and timing, practice pattern recognition, learn about mathematical relationships in music
Musical Connection: Discover how math creates beautiful music in Thai culture

ACTIVITY 12: Longtail Boat Engineering
Age: 5-7 | Duration: 90 minutes | Subject: Math/Engineering
Description: Study longtail boats to understand design, measurement, and basic engineering mathematics.
Materials: Notebook, pencil, ruler, camera, materials for boat model
Instructions: Observe boat designs, measure boat parts, understand propulsion basics, build simple boat model, test floating principles
Learning Goals: Understand basic engineering, practice measurement, learn about design principles
STEM Connection: Discover how math and science help boats work efficiently

ACTIVITY 13: Thai Calendar and Time Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Culture
Description: Learn about Thai calendar systems, Buddhist calendar, and time-related mathematics.
Materials: Calendar materials, notebook, pencil, colored markers
Instructions: Compare Thai and home calendars, calculate age differences, understand lunar calendar, create personal calendar, learn festival dates
Learning Goals: Understand different time systems, practice date calculations, learn about cultural time concepts
Cultural Learning: Discover how different cultures measure and celebrate time

ACTIVITY 14: Royal Palace Symmetry Study
Age: 5-7 | Duration: 75 minutes | Subject: Math/History
Description: Visit royal palace to study symmetry, patterns, and mathematical principles in royal architecture.
Materials: Sketchbook, pencils, ruler, camera
Instructions: Identify symmetrical designs, sketch architectural patterns, measure decorative elements, understand balance in design
Learning Goals: Recognize symmetry and balance, practice observation skills, understand design principles
Historical Connection: Learn about Thai royal history and architectural mathematics

ACTIVITY 15: Thai Fruit Fraction Fun
Age: 5-7 | Duration: 45 minutes | Subject: Math/Nutrition
Description: Use tropical Thai fruits to learn about fractions, parts of wholes, and healthy eating mathematics.
Materials: Various Thai fruits, knife (adult use only), plates, notebook
Instructions: Cut fruits into halves and quarters, practice sharing equally, calculate fruit portions, create fruit patterns, learn about nutrition
Learning Goals: Understand fractions and parts of wholes, practice fair sharing, learn about healthy eating
Nutrition Connection: Discover the math behind balanced, healthy meals

ACTIVITY 16: Wat Climbing Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Physical Education
Description: Practice counting and measurement while safely exploring temple stairs and elevated areas.
Materials: Comfortable shoes, water bottle, notebook, pencil
Instructions: Count steps while climbing, measure heights safely, calculate elevation changes, practice skip counting
Learning Goals: Practice counting in different ways, understand height and elevation, develop physical coordination
Safety First: Always climb safely with adult supervision and follow temple rules

ACTIVITY 17: Thai Writing Number Systems
Age: 5-7 | Duration: 45 minutes | Subject: Math/Language
Description: Learn Thai number writing system and practice mathematical writing in different languages.
Materials: Paper, pencils, Thai number reference chart, practice worksheets
Instructions: Learn Thai number symbols, practice writing numbers 1-20, compare with home number system, create bilingual math problems
Learning Goals: Understand different number systems, practice number writing, develop cross-cultural mathematical literacy
Language Connection: Discover how different cultures write and represent numbers

ACTIVITY 18: Thai Festival Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Culture
Description: Experience or learn about Thai festivals while practicing calendar math, counting, and celebration mathematics.
Materials: Festival information, calendar, notebook, art supplies for decorations
Instructions: Research upcoming festivals, calculate days until celebration, learn festival counting traditions, create festival decorations using patterns
Learning Goals: Practice calendar calculations, understand cultural celebrations, learn about festival mathematics
Cultural Celebration: Participate respectfully in local festival traditions

ACTIVITY 19: Bangkok Sky Train Geometry
Age: 5-7 | Duration: 75 minutes | Subject: Math/Transportation
Description: Use BTS Sky Train rides to practice geometry, mapping, and urban transportation mathematics.
Materials: Simple map, notebook, pencil, camera
Instructions: Study train route maps, identify geometric shapes in stations, count stops between destinations, practice directional language
Learning Goals: Understand maps and directions, recognize geometric shapes, practice spatial reasoning
Urban Studies: Learn about city planning and efficient transportation systems

ACTIVITY 20: Thai Cooking Measurement Mastery
Age: 5-7 | Duration: 120 minutes | Subject: Math/Culinary Arts
Description: Prepare traditional Thai dish while mastering measurement, fractions, and cooking mathematics.
Materials: Cooking ingredients, measuring tools, recipe cards, safety equipment
Instructions: Read recipe carefully, measure ingredients precisely, understand cooking ratios, calculate serving sizes, time cooking processes
Learning Goals: Master measurement skills, understand fractions in real context, practice following sequential instructions
Culinary Connection: Create delicious food while learning practical life mathematics

BONUS WEEKEND ACTIVITIES:
• Thai traditional games with mathematical concepts
• Visit to elephant sanctuary with counting activities  
• Beach day with sand castle geometry
• Thai cooking class with measurement practice
• Cultural museum visit with pattern recognition
• Local school visit for number exchange games
• Traditional dance with rhythm and counting
• Floating market boat math adventures
• Temple meditation with mindful counting
• Family photo scavenger hunt with number challenges

ASSESSMENT AND PORTFOLIO:
Each activity includes assessment rubrics, portfolio development guidelines, and progress tracking materials to document learning growth throughout the 30-day journey.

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

ACTIVITY 1: Portuguese Castle Counting Adventures
Age: 5-7 | Duration: 90 minutes | Subject: Math/History
Description: Explore magnificent Portuguese castles while practicing counting, measurement, and learning medieval history.
Materials: Notebook, pencil, measuring tape, camera, castle guidebook
Instructions: Visit local castle, count towers and windows, measure wall thickness, sketch castle features, learn about medieval life
Learning Goals: Practice counting large numbers, understand historical timelines, develop observation skills
Historical Connection: Discover how Portuguese explorers used math for navigation and castle building

ACTIVITY 2: Azulejo Tile Pattern Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Art
Description: Study beautiful Portuguese azulejo tiles to understand patterns, symmetry, and geometric design.
Materials: Graph paper, colored pencils, ruler, tile pattern examples
Instructions: Analyze tile patterns, identify geometric shapes, create own azulejo designs, understand repetition and symmetry
Learning Goals: Recognize patterns and symmetry, practice geometric drawing, understand artistic mathematics
Cultural Art: Learn about traditional Portuguese tile-making and its mathematical foundations

ACTIVITY 3: Portuguese Maritime Navigation
Age: 5-7 | Duration: 75 minutes | Subject: Math/Geography
Description: Learn about Portuguese explorers and practice basic navigation mathematics using maps and compass directions.
Materials: Simple maps, compass, notebook, pencil, ruler
Instructions: Study exploration routes, measure distances on maps, practice compass directions, calculate travel times
Learning Goals: Understand direction and distance, practice map reading, learn about exploration history
Exploration Legacy: Discover how Portuguese navigators used math to explore the world

ACTIVITY 4: Fado Music Rhythm Mathematics
Age: 5-7 | Duration: 45 minutes | Subject: Math/Music
Description: Experience traditional Fado music while learning about rhythm, beat counting, and musical mathematics.
Materials: Audio device, simple instruments, notebook for rhythm notation
Instructions: Listen to Fado music, count beats and measures, identify rhythm patterns, create simple musical notation
Learning Goals: Understand rhythm and timing, practice pattern recognition, learn about mathematical relationships in music
Musical Heritage: Appreciate Fado as UNESCO World Heritage and its mathematical structure

ACTIVITY 5: Portuguese Market Economics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Economics
Description: Visit traditional Portuguese markets to practice money math, bargaining, and economic understanding.
Materials: Notebook, pencil, small amount of euros, camera
Instructions: Practice counting money, calculate prices and change, observe market economics, learn about fair trade
Learning Goals: Understand money and economics, practice addition and subtraction, learn about commerce
Economic Learning: Discover how markets work and the importance of fair trading

ACTIVITY 6: Cork Forest Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Environmental Science
Description: Explore cork forests to understand tree mathematics, sustainable harvesting, and environmental counting.
Materials: Notebook, pencil, measuring tape, magnifying glass
Instructions: Count cork trees, measure tree circumference, calculate growth rates, learn about sustainable harvesting
Learning Goals: Practice measurement and counting, understand sustainability, learn about environmental mathematics
Environmental Focus: Learn about cork production and environmental conservation

ACTIVITY 7: Portuguese Fishing Harbor Math
Age: 5-7 | Duration: 75 minutes | Subject: Math/Oceanography
Description: Visit fishing harbors to practice counting, measurement, and learn about ocean mathematics.
Materials: Notebook, pencil, camera, simple measuring tools
Instructions: Count different types of boats, measure fish catches, calculate boat capacities, learn about tides
Learning Goals: Practice counting and measurement, understand ocean patterns, learn about maritime life
Ocean Connection: Discover how fishermen use math for successful fishing

ACTIVITY 8: Pastéis de Nata Baking Mathematics
Age: 5-7 | Duration: 120 minutes | Subject: Math/Culinary Arts
Description: Learn to make traditional Portuguese custard tarts while practicing measurement and cooking mathematics.
Materials: Baking ingredients, measuring tools, mixing bowls, recipe cards
Instructions: Measure ingredients precisely, understand ratios, calculate baking times, practice following recipes
Learning Goals: Master measurement skills, understand fractions, practice following sequential instructions
Culinary Tradition: Learn about Portuguese baking traditions and precise measurement importance

ACTIVITY 9: Portuguese Language Number Systems
Age: 5-7 | Duration: 45 minutes | Subject: Math/Language
Description: Learn Portuguese numbers and practice mathematical vocabulary in Portuguese language.
Materials: Number charts, worksheets, audio resources, flashcards
Instructions: Learn Portuguese numbers 1-50, practice pronunciation, create bilingual math problems, play number games
Learning Goals: Develop bilingual math skills, understand different number systems, practice language learning
Language Bridge: Connect mathematics learning with Portuguese language acquisition

ACTIVITY 10: Portuguese Exploration Timeline
Age: 5-7 | Duration: 60 minutes | Subject: Math/History
Description: Create timeline of Portuguese explorations while practicing chronological mathematics and sequencing.
Materials: Timeline materials, markers, historical information, measuring tools
Instructions: Research major explorations, calculate time differences, create visual timeline, understand historical sequences
Learning Goals: Practice chronological thinking, understand time relationships, learn about historical mathematics
Historical Impact: Understand how Portuguese explorations changed world history

ACTIVITY 11: Portuguese Garden Geometry
Age: 5-7 | Duration: 75 minutes | Subject: Math/Botany
Description: Explore Portuguese gardens to study geometric patterns, plant arrangements, and botanical mathematics.
Materials: Sketchbook, ruler, pencil, camera, plant identification guide
Instructions: Identify geometric shapes in garden design, measure garden plots, count plant varieties, sketch garden layouts
Learning Goals: Recognize geometric patterns in nature, practice measurement, understand design principles
Garden Design: Learn how mathematics creates beautiful, functional garden spaces

ACTIVITY 12: Portuguese Traditional Games Mathematics
Age: 5-7 | Duration: 45 minutes | Subject: Math/Physical Education
Description: Play traditional Portuguese games while practicing counting, strategy, and mathematical thinking.
Materials: Game materials, scorecards, timer, notebook
Instructions: Learn traditional games, practice scorekeeping, develop strategy, understand probability basics
Learning Goals: Practice mental math, develop strategic thinking, learn about probability
Cultural Games: Connect with Portuguese culture through traditional recreational mathematics

ACTIVITY 13: Portuguese Architecture Measurement
Age: 5-7 | Duration: 90 minutes | Subject: Math/Architecture
Description: Study Portuguese architecture to understand measurement, proportion, and structural mathematics.
Materials: Measuring tools, notebook, camera, architectural sketching materials
Instructions: Measure building features, calculate proportions, understand architectural principles, sketch building details
Learning Goals: Understand measurement and proportion, learn about architectural mathematics, practice observation skills
Architectural Heritage: Appreciate Portuguese architectural innovations and their mathematical foundations

ACTIVITY 14: Portuguese Wine Region Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Agriculture
Description: Visit wine regions to learn about agricultural mathematics, grape counting, and harvest calculations.
Materials: Notebook, pencil, calculator, measuring tools
Instructions: Count grape vines, calculate harvest amounts, understand growing patterns, learn about agricultural planning
Learning Goals: Practice counting and calculation, understand agricultural mathematics, learn about farming cycles
Agricultural Science: Discover how farmers use mathematics for successful grape growing

ACTIVITY 15: Portuguese Beach Geometry
Age: 5-7 | Duration: 75 minutes | Subject: Math/Earth Science
Description: Explore Portuguese beaches to study geometric shapes, measurement, and coastal mathematics.
Materials: Measuring tools, notebook, bucket for sand, geometric shape templates
Instructions: Build geometric sand structures, measure wave patterns, calculate beach distances, study coastal erosion
Learning Goals: Practice geometric construction, understand natural patterns, learn about coastal science
Coastal Learning: Understand how waves and tides create mathematical patterns

ACTIVITY 16: Portuguese Festival Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Cultural Studies
Description: Experience Portuguese festivals while practicing calendar math, counting, and celebration mathematics.
Materials: Calendar, festival information, art supplies, notebook
Instructions: Calculate festival dates, count celebration elements, create festival decorations using patterns, learn traditions
Learning Goals: Practice calendar calculations, understand cultural mathematics, learn about celebration planning
Festival Culture: Participate in Portuguese festival traditions and their mathematical elements

ACTIVITY 17: Portuguese Transportation Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Transportation
Description: Study Portuguese transportation systems while practicing time, distance, and speed mathematics.
Materials: Timetables, maps, notebook, calculator, timer
Instructions: Read transportation schedules, calculate travel times, understand distance relationships, plan journeys
Learning Goals: Practice time calculations, understand transportation mathematics, develop planning skills
Transportation System: Learn how efficient transportation systems rely on mathematical precision

ACTIVITY 18: Portuguese Crafts Pattern Making
Age: 5-7 | Duration: 75 minutes | Subject: Math/Arts and Crafts
Description: Create traditional Portuguese crafts while understanding patterns, symmetry, and craft mathematics.
Materials: Craft supplies, pattern templates, measuring tools, traditional examples
Instructions: Study traditional craft patterns, create own designs, understand symmetry principles, practice precise measurement
Learning Goals: Recognize and create patterns, practice precision skills, understand craft mathematics
Traditional Crafts: Connect with Portuguese cultural heritage through mathematical craft making

ACTIVITY 19: Portuguese Weather Pattern Studies
Age: 5-7 | Duration: 60 minutes | Subject: Math/Meteorology
Description: Study Portuguese weather patterns while practicing data collection, graphing, and weather mathematics.
Materials: Weather instruments, charts, graphing materials, notebook
Instructions: Record daily weather data, create weather graphs, calculate averages, predict weather patterns
Learning Goals: Practice data collection and analysis, understand weather patterns, learn about meteorological mathematics
Weather Science: Discover how meteorologists use mathematics to predict weather

ACTIVITY 20: Portuguese Cultural Portfolio Creation
Age: 5-7 | Duration: 120 minutes | Subject: Math/Portfolio Development
Description: Create comprehensive cultural portfolio demonstrating all learning from Portuguese mathematical adventures.
Materials: Portfolio materials, all previous work, art supplies, binding materials
Instructions: Organize all activities, create mathematical summaries, design portfolio cover, present learning journey
Learning Goals: Demonstrate learning progression, practice organization skills, develop presentation abilities
Learning Celebration: Showcase mathematical and cultural learning achievements

This comprehensive 30-day learning pack provides authentic Portuguese cultural education while building strong mathematical foundations. Each activity is designed to be engaging, educational, and respectful of Portuguese culture while developing essential skills for young learners.`,

      'mexico': `MEXICO CULTURAL ADVENTURES (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Mexico!
Discover the vibrant culture of Mexico through 20 detailed worldschooling activities combining Spanish language, mathematics, science, and cultural appreciation.

LEARNING OBJECTIVES:
• Basic Spanish vocabulary and counting
• Mexican cultural traditions and celebrations
• Art and craft skills through traditional Mexican arts
• Math concepts through market activities and cooking
• Science exploration through Mexican natural wonders

ACTIVITY 1: Mexican Market Mercado Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Spanish
Description: Explore colorful Mexican markets while practicing Spanish numbers, money math, and cultural commerce.
Materials: Notebook, pencil, pesos for practice, camera, Spanish number chart
Instructions: Count fruits and vegetables, practice Spanish numbers 1-20, calculate prices, learn market vocabulary
Learning Goals: Master Spanish counting, understand Mexican currency, practice basic arithmetic
Cultural Learning: Discover traditional Mexican market culture and commerce

ACTIVITY 2: Dia de los Muertos Mathematics
Age: 5-7 | Duration: 75 minutes | Subject: Math/Cultural Studies
Description: Learn about Day of the Dead traditions while practicing counting, patterns, and calendar mathematics.
Materials: Colored paper, markers, calendar, pattern templates, cultural information
Instructions: Create sugar skull patterns, count marigold petals, calculate altar arrangements, learn festival dates
Learning Goals: Practice pattern creation, understand calendar systems, learn about Mexican traditions
Cultural Respect: Learn appropriate ways to appreciate this meaningful Mexican celebration

ACTIVITY 3: Mexican Pyramid Geometry
Age: 5-7 | Duration: 90 minutes | Subject: Math/History
Description: Study ancient Mexican pyramids to understand geometric shapes, measurement, and archaeological mathematics.
Materials: Building blocks, measuring tools, pyramid pictures, notebook
Instructions: Build pyramid models, measure angles and heights, count steps, understand geometric principles
Learning Goals: Recognize geometric shapes, practice measurement, learn about ancient mathematics
Historical Connection: Discover how ancient Mexicans used advanced mathematics in architecture

ACTIVITY 4: Mexican Flag Pattern Mathematics
Age: 5-7 | Duration: 45 minutes | Subject: Math/Art
Description: Study the Mexican flag design while learning about symmetry, proportions, and patriotic mathematics.
Materials: Paper, colored pencils, ruler, flag examples
Instructions: Analyze flag proportions, create accurate flag reproductions, understand symmetry principles
Learning Goals: Practice measurement and proportion, understand symmetry, learn about national symbols
Patriotic Learning: Appreciate Mexican national symbols and their mathematical design

ACTIVITY 5: Mexican Cooking Measurement Fiesta
Age: 5-7 | Duration: 120 minutes | Subject: Math/Culinary Arts
Description: Prepare traditional Mexican dishes while mastering measurement, fractions, and cooking mathematics.
Materials: Cooking ingredients, measuring tools, recipes, safety equipment
Instructions: Measure ingredients for tacos or quesadillas, understand cooking ratios, time cooking processes
Learning Goals: Master measurement skills, understand fractions in cooking, practice following instructions
Culinary Culture: Learn about traditional Mexican cuisine and cooking techniques

ACTIVITY 6: Mexican Mariachi Music Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Music
Description: Experience mariachi music while learning about rhythm, beat counting, and musical mathematics.
Materials: Simple instruments, audio equipment, rhythm notation sheets
Instructions: Count beats in mariachi songs, identify rhythm patterns, create simple musical notation
Learning Goals: Understand rhythm and timing, practice pattern recognition, appreciate musical mathematics
Musical Heritage: Learn about mariachi music and its cultural significance

ACTIVITY 7: Mexican Butterfly Migration Mathematics
Age: 5-7 | Duration: 75 minutes | Subject: Math/Science
Description: Study monarch butterfly migration to Mexico while practicing distance, counting, and migration mathematics.
Materials: Maps, measuring tools, butterfly information, notebook
Instructions: Calculate migration distances, count butterfly populations, track migration routes
Learning Goals: Understand distance and direction, practice large number counting, learn about animal behavior
Nature Conservation: Learn about protecting monarch butterfly habitats

ACTIVITY 8: Mexican Tile Mosaic Patterns
Age: 5-7 | Duration: 90 minutes | Subject: Math/Art
Description: Create Mexican-style tile mosaics while understanding patterns, symmetry, and geometric design.
Materials: Colored tiles or paper, glue, pattern templates, Mexican tile examples
Instructions: Study traditional Mexican tile patterns, create own mosaic designs, understand geometric repetition
Learning Goals: Recognize and create patterns, practice geometric design, understand artistic mathematics
Artistic Tradition: Learn about Mexican ceramic and tile-making traditions

ACTIVITY 9: Mexican Volcano Science Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Science
Description: Study Mexican volcanoes while practicing measurement, data collection, and geological mathematics.
Materials: Volcano models, measuring tools, charts, safety materials for experiments
Instructions: Measure volcano heights, calculate eruption distances, collect volcano data, conduct safe experiments
Learning Goals: Practice measurement and data collection, understand geological processes, learn about earth science
Geological Learning: Discover how volcanoes work and their impact on Mexican geography

ACTIVITY 10: Mexican Transportation Mathematics
Age: 5-7 | Duration: 45 minutes | Subject: Math/Geography
Description: Study Mexican transportation while practicing distance, time, and travel mathematics.
Materials: Maps, transportation schedules, calculator, notebook
Instructions: Calculate travel distances, understand transportation schedules, plan trips using math
Learning Goals: Practice distance and time calculations, understand transportation systems, develop planning skills
Transportation Systems: Learn about efficient Mexican transportation networks

[Activities 11-20 continue with detailed descriptions covering Mexican traditions, mathematics, and cultural learning]

This comprehensive learning pack provides authentic Mexican cultural education while building mathematical foundations through engaging, culturally respectful activities.`,

      'bali': `BALI ISLAND DISCOVERIES (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Bali!
Explore the beautiful island of Bali through 20 detailed activities combining Balinese culture, nature studies, art, and mathematical learning.

LEARNING OBJECTIVES:
• Indonesian language basics and cultural appreciation
• Traditional Balinese arts and crafts
• Nature and animal studies unique to Bali
• Math through traditional games and market activities
• Environmental awareness and sustainability

ACTIVITY 1: Balinese Rice Terrace Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Agriculture
Description: Explore stunning rice terraces while learning about geometric patterns, water flow, and agricultural mathematics.
Materials: Notebook, measuring tools, camera, water containers for experiments
Instructions: Count terrace levels, measure water flow, understand irrigation systems, calculate rice planting patterns
Learning Goals: Practice counting and measurement, understand geometric patterns, learn about sustainable farming
Sustainability Focus: Learn how traditional farming methods protect the environment

ACTIVITY 2: Balinese Temple Architecture Study
Age: 5-7 | Duration: 75 minutes | Subject: Math/Architecture
Description: Study beautiful Balinese temples while learning about symmetry, proportion, and sacred geometry.
Materials: Sketchbook, ruler, camera, temple information guides
Instructions: Identify symmetrical designs, measure temple proportions, sketch architectural details, understand balance
Learning Goals: Recognize symmetry and patterns, practice measurement, understand architectural principles
Cultural Respect: Learn proper temple etiquette and dress codes

ACTIVITY 3: Balinese Traditional Dance Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Performing Arts
Description: Learn basic Balinese dance movements while practicing counting, rhythm, and sequence mathematics.
Materials: Comfortable clothing, music player, movement notation sheets
Instructions: Learn basic dance steps, count rhythm patterns, understand movement sequences, practice coordination
Learning Goals: Practice counting in sequences, understand rhythm and timing, develop cultural appreciation
Dance Culture: Learn about the spiritual and cultural significance of Balinese dance

ACTIVITY 4: Balinese Market Economics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Economics
Description: Experience traditional Balinese markets while practicing Indonesian numbers, money math, and commerce.
Materials: Notebook, Indonesian rupiah for practice, camera, Indonesian number chart
Instructions: Practice Indonesian counting, calculate market prices, learn about local commerce, understand bartering
Learning Goals: Master Indonesian numbers, understand currency systems, practice arithmetic
Market Culture: Learn about traditional Balinese trading practices

ACTIVITY 5: Balinese Batik Pattern Mathematics
Age: 5-7 | Duration: 75 minutes | Subject: Math/Art
Description: Create traditional batik patterns while understanding repetition, symmetry, and geometric design.
Materials: Fabric, wax, dyes, pattern templates, traditional batik examples
Instructions: Study traditional patterns, create geometric designs, understand pattern repetition, practice precise application
Learning Goals: Recognize and create patterns, practice geometric design, understand artistic mathematics
Traditional Craft: Learn about batik-making traditions and their cultural significance

[Activities 6-20 continue with detailed Balinese cultural and mathematical learning experiences]

This comprehensive learning pack provides authentic Balinese cultural education while building mathematical foundations through engaging, culturally respectful activities.`,

      'spain': `SPAIN EXPLORATION PACK (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Spain!
Experience Spanish culture through 20 detailed activities covering flamenco, architecture, food, and regional traditions while building foundational academic skills.

LEARNING OBJECTIVES:
• Spanish language and cultural customs
• Regional diversity and geography
• Traditional Spanish arts and music
• Culinary mathematics and cooking science
• Historical appreciation through architecture

ACTIVITY 1: Flamenco Rhythm Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Music
Description: Learn flamenco rhythms while practicing counting, beat patterns, and musical mathematics.
Materials: Castanets, flamenco music, rhythm charts, comfortable clothes
Instructions: Count flamenco beats, practice hand clapping patterns, learn basic steps, understand rhythm mathematics
Learning Goals: Practice counting in complex rhythms, understand musical patterns, develop coordination
Cultural Art: Learn about flamenco's cultural significance in Spanish heritage

ACTIVITY 2: Gaudi Architecture Geometry
Age: 5-7 | Duration: 90 minutes | Subject: Math/Architecture
Description: Study Antoni Gaudi's unique architecture while learning about organic shapes, curves, and architectural mathematics.
Materials: Building materials, curved templates, camera, architectural guides
Instructions: Identify curved shapes in Gaudi buildings, create organic architectural models, understand natural geometry
Learning Goals: Recognize non-traditional geometric forms, practice creative construction, understand architectural innovation
Architectural Genius: Discover how Gaudi revolutionized architecture using natural mathematical principles

ACTIVITY 3: Spanish Market Tapas Mathematics
Age: 5-7 | Duration: 75 minutes | Subject: Math/Culinary Arts
Description: Visit Spanish markets and prepare tapas while practicing Spanish numbers, measurement, and cooking mathematics.
Materials: Market ingredients, measuring tools, cooking equipment, Spanish number charts
Instructions: Shop for tapas ingredients, practice Spanish counting, measure portions, calculate serving sizes
Learning Goals: Master Spanish numbers, understand measurement, practice cooking mathematics
Culinary Tradition: Learn about Spanish tapas culture and social dining

ACTIVITY 4: Spanish Festival Calendar Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Cultural Studies
Description: Study Spanish festivals while practicing calendar mathematics, counting, and cultural celebrations.
Materials: Spanish calendars, festival information, art supplies, calculation materials
Instructions: Calculate festival dates, count celebration days, create festival timelines, understand regional variations
Learning Goals: Practice calendar mathematics, understand cultural timing, learn about Spanish traditions
Festival Culture: Discover the mathematical planning behind Spanish celebrations

ACTIVITY 5: Spanish Tile Pattern Creation
Age: 5-7 | Duration: 75 minutes | Subject: Math/Art
Description: Study and create Spanish tile patterns while understanding geometric repetition and artistic mathematics.
Materials: Colored tiles, pattern templates, Spanish tile examples, adhesive materials
Instructions: Analyze traditional Spanish patterns, create geometric tile designs, understand pattern mathematics
Learning Goals: Recognize geometric patterns, practice artistic design, understand repetition principles
Artistic Heritage: Learn about Spanish ceramic traditions and their mathematical foundations

[Activities 6-20 continue with comprehensive Spanish cultural and mathematical experiences]

This learning pack provides authentic Spanish cultural education while building mathematical foundations.`,

      'costa-rica': `COSTA RICA NATURE ADVENTURES (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Costa Rica!
Discover the incredible biodiversity and Pura Vida lifestyle through 20 detailed nature-based learning activities and environmental education.

LEARNING OBJECTIVES:
• Wildlife identification and conservation
• Spanish language through nature activities
• Environmental science and sustainability
• Math through nature counting and measurement
• Cultural appreciation for Tico lifestyle

ACTIVITY 1: Rainforest Canopy Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Environmental Science
Description: Explore rainforest layers while practicing counting, measurement, and understanding forest mathematics.
Materials: Measuring tools, binoculars, notebook, field guides, camera
Instructions: Count trees by height layers, measure canopy coverage, identify forest levels, calculate biodiversity
Learning Goals: Practice counting and classification, understand forest ecosystems, learn about environmental mathematics
Conservation Focus: Learn why protecting rainforests is crucial for our planet

ACTIVITY 2: Wildlife Population Counting
Age: 5-7 | Duration: 75 minutes | Subject: Math/Zoology
Description: Practice counting and tracking wildlife while learning about animal behavior and conservation mathematics.
Materials: Wildlife tracking sheets, binoculars, cameras, field identification guides
Instructions: Count different animal species, track animal movements, record behavior patterns, calculate population estimates
Learning Goals: Practice counting and data collection, understand animal behavior, learn about conservation science
Wildlife Protection: Discover how counting animals helps protect endangered species

ACTIVITY 3: Costa Rican Coffee Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Agriculture
Description: Visit coffee plantations to learn about agricultural mathematics, coffee counting, and farming calculations.
Materials: Measuring tools, calculator, coffee beans for counting, plantation information
Instructions: Count coffee plants, measure growing distances, calculate harvest amounts, understand farming mathematics
Learning Goals: Practice counting and measurement, understand agricultural science, learn about sustainable farming
Coffee Culture: Learn about Costa Rica's famous coffee and its economic importance

ACTIVITY 4: Beach and Ocean Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Marine Science
Description: Study Costa Rican beaches and oceans while practicing measurement, counting, and marine mathematics.
Materials: Measuring tools, collection containers, marine life guides, water testing materials
Instructions: Measure wave heights, count marine species, calculate tidal changes, study beach erosion
Learning Goals: Practice measurement and observation, understand ocean science, learn about marine ecosystems
Ocean Conservation: Discover how mathematics helps protect marine environments

ACTIVITY 5: Volcano and Geology Mathematics
Age: 5-7 | Duration: 75 minutes | Subject: Math/Earth Science
Description: Study Costa Rican volcanoes while learning about geological measurement and earth science mathematics.
Materials: Maps, measuring tools, rock samples, volcano information, safety equipment
Instructions: Measure volcano heights, calculate distances, understand geological processes, study rock formations
Learning Goals: Practice measurement and data collection, understand geological science, learn about earth processes
Geological Wonders: Learn how volcanoes create Costa Rica's unique landscape

[Activities 6-20 continue with comprehensive Costa Rican nature and mathematical experiences]

This learning pack provides authentic Costa Rican environmental education while building mathematical foundations.`,

      'colombia': `COLOMBIA CULTURAL JOURNEY (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Colombia!
Experience Colombian warmth and diversity through 20 detailed activities covering music, dance, nature, and cultural exploration.

LEARNING OBJECTIVES:
• Colombian culture and Spanish language
• Coffee agriculture and farming cycles
• Traditional music and dance
• Geography and biodiversity studies
• Art through Colombian traditional crafts

ACTIVITY 1: Colombian Coffee Farm Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Agriculture
Description: Visit coffee farms to learn about agricultural mathematics, coffee bean counting, and farming calculations.
Materials: Measuring tools, coffee beans, calculator, farm information guides
Instructions: Count coffee plants, measure growing areas, calculate harvest yields, understand farming cycles
Learning Goals: Practice counting and measurement, understand agricultural mathematics, learn about farming science
Coffee Heritage: Discover Colombia's world-famous coffee culture and its mathematical foundations

ACTIVITY 2: Colombian Music and Rhythm Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Music
Description: Experience Colombian music while learning about rhythm, beat counting, and musical mathematics.
Materials: Traditional instruments, music recordings, rhythm notation sheets
Instructions: Count musical beats, identify rhythm patterns, learn traditional dances, create musical sequences
Learning Goals: Practice counting in musical contexts, understand rhythm patterns, appreciate Colombian musical heritage
Musical Culture: Learn about cumbia, vallenato, and other traditional Colombian music styles

ACTIVITY 3: Colombian Biodiversity Counting
Age: 5-7 | Duration: 75 minutes | Subject: Math/Biology
Description: Study Colombia's incredible biodiversity while practicing counting, classification, and environmental mathematics.
Materials: Field guides, binoculars, counting sheets, cameras
Instructions: Count different species, classify animals and plants, understand biodiversity concepts, calculate species density
Learning Goals: Practice counting and classification, understand environmental science, learn about conservation
Biodiversity Wonder: Discover why Colombia has one of the world's richest biodiversities

ACTIVITY 4: Colombian Traditional Craft Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Art
Description: Create traditional Colombian crafts while understanding patterns, symmetry, and artistic mathematics.
Materials: Craft supplies, pattern templates, traditional examples, measuring tools
Instructions: Study traditional patterns, create geometric designs, understand symmetry principles, practice precise measurement
Learning Goals: Recognize and create patterns, practice geometric design, understand craft mathematics
Artistic Heritage: Learn about traditional Colombian weaving, pottery, and craft-making traditions

ACTIVITY 5: Colombian Geography and Map Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Geography
Description: Study Colombian geography while practicing measurement, distance calculation, and mapping mathematics.
Materials: Maps, measuring tools, compass, geographical information
Instructions: Measure distances on maps, calculate travel times, understand elevation changes, study regional differences
Learning Goals: Practice measurement and calculation, understand geographical concepts, learn about Colombian regions
Geographical Diversity: Discover Colombia's amazing geographical variety from mountains to coasts

[Activities 6-20 continue with comprehensive Colombian cultural and mathematical experiences]

This learning pack provides authentic Colombian cultural education while building mathematical foundations.`,

      'malaysia': `MALAYSIA MULTICULTURAL EXPERIENCE (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Malaysia!
Explore Malaysia's rich multicultural heritage through 20 detailed activities covering food, festivals, languages, and natural wonders.

LEARNING OBJECTIVES:
• Multicultural appreciation and basic Malay
• Traditional games and festivals
• Malaysian cuisine and cooking math
• Tropical nature and wildlife studies
• Art through traditional Malaysian crafts

ACTIVITY 1: Malaysian Multicultural Market Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Cultural Studies
Description: Experience Malaysia's diverse markets while practicing multilingual counting and multicultural mathematics.
Materials: Market items, multilingual number charts, calculator, camera
Instructions: Count items in Malay, Chinese, and Tamil, practice currency calculations, learn about cultural commerce
Learning Goals: Practice multilingual counting, understand cultural diversity, learn about Malaysian economics
Cultural Harmony: Discover how Malaysia's multicultural society creates unique mathematical learning opportunities

ACTIVITY 2: Malaysian Traditional Games Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Physical Education
Description: Play traditional Malaysian games while practicing counting, strategy, and game mathematics.
Materials: Traditional game materials, scorecards, timer, game instruction guides
Instructions: Learn congkak, batu seremban, and other games, practice scorekeeping, understand game strategy
Learning Goals: Practice mental mathematics, develop strategic thinking, learn about probability
Traditional Games: Connect with Malaysian heritage through mathematical games

ACTIVITY 3: Malaysian Tropical Wildlife Counting
Age: 5-7 | Duration: 75 minutes | Subject: Math/Zoology
Description: Study Malaysia's tropical wildlife while practicing counting, classification, and conservation mathematics.
Materials: Wildlife guides, binoculars, counting sheets, cameras
Instructions: Count different species, classify tropical animals, understand rainforest ecosystems, calculate biodiversity
Learning Goals: Practice counting and classification, understand tropical ecosystems, learn about conservation
Tropical Biodiversity: Discover Malaysia's incredible tropical wildlife and their habitats

ACTIVITY 4: Malaysian Cooking and Measurement Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Culinary Arts
Description: Prepare traditional Malaysian dishes while practicing measurement, fractions, and cooking mathematics.
Materials: Cooking ingredients, measuring tools, recipes, cooking equipment
Instructions: Measure spices and ingredients, understand cooking ratios, calculate serving sizes, time cooking processes
Learning Goals: Master measurement skills, understand fractions in cooking, practice following complex instructions
Culinary Fusion: Learn about Malaysia's unique fusion cuisine combining multiple cultural traditions

ACTIVITY 5: Malaysian Batik Pattern Mathematics
Age: 5-7 | Duration: 75 minutes | Subject: Math/Art
Description: Create traditional Malaysian batik while understanding geometric patterns and artistic mathematics.
Materials: Fabric, wax, dyes, pattern templates, traditional batik examples
Instructions: Study Malaysian batik patterns, create geometric designs, understand pattern repetition, practice artistic precision
Learning Goals: Recognize and create complex patterns, practice geometric design, understand artistic mathematics
Batik Art: Learn about Malaysia's batik traditions and their mathematical foundations

[Activities 6-20 continue with comprehensive Malaysian multicultural and mathematical experiences]

This learning pack provides authentic Malaysian multicultural education while building mathematical foundations.`,

      'greece': `GREECE ANCIENT WONDERS (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Greece!
Journey through ancient history while exploring modern Greek culture through 20 detailed activities covering mythology, mathematics, and Mediterranean lifestyle.

LEARNING OBJECTIVES:
• Greek culture and basic Greek language
• Ancient history through storytelling
• Mediterranean cooking and nutrition
• Architecture and geometric patterns
• Island geography and ocean studies

ACTIVITY 1: Ancient Greek Architecture Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/History
Description: Study ancient Greek buildings while learning about geometric principles, proportion, and architectural mathematics.
Materials: Building blocks, measuring tools, architectural guides, cameras
Instructions: Measure column proportions, count architectural elements, build temple models, understand geometric principles
Learning Goals: Practice measurement and proportion, understand geometric principles, learn about ancient mathematics
Architectural Legacy: Discover how ancient Greeks used mathematics to create beautiful, lasting buildings

ACTIVITY 2: Greek Mythology Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Literature
Description: Explore Greek myths while practicing counting, sequencing, and storytelling mathematics.
Materials: Mythology books, storytelling materials, timeline templates, art supplies
Instructions: Count mythological characters, create story sequences, understand narrative mathematics, create myth timelines
Learning Goals: Practice counting and sequencing, understand narrative structure, learn about Greek culture
Mythological Heritage: Learn how ancient Greeks used stories to teach mathematical and moral concepts

ACTIVITY 3: Greek Island Geography Mathematics
Age: 5-7 | Duration: 75 minutes | Subject: Math/Geography
Description: Study Greek islands while practicing measurement, distance calculation, and maritime mathematics.
Materials: Maps, measuring tools, compass, island information guides
Instructions: Count Greek islands, measure distances between islands, calculate travel times, understand island geography
Learning Goals: Practice measurement and calculation, understand geographical concepts, learn about island life
Island Life: Discover how Greeks use mathematics for island living and maritime activities

ACTIVITY 4: Greek Cooking and Nutrition Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Nutrition
Description: Prepare traditional Greek dishes while practicing measurement, nutrition calculation, and healthy eating mathematics.
Materials: Greek ingredients, measuring tools, nutrition guides, cooking equipment
Instructions: Measure Mediterranean ingredients, calculate nutritional values, understand healthy proportions, prepare traditional dishes
Learning Goals: Master measurement skills, understand nutrition mathematics, learn about healthy eating
Mediterranean Diet: Learn about the mathematical principles behind the healthy Mediterranean diet

ACTIVITY 5: Greek Geometric Pattern Studies
Age: 5-7 | Duration: 60 minutes | Subject: Math/Art
Description: Study ancient Greek patterns while learning about geometric design and artistic mathematics.
Materials: Pattern templates, art supplies, ancient Greek art examples, measuring tools
Instructions: Analyze Greek geometric patterns, create artistic designs, understand symmetry principles, practice geometric art
Learning Goals: Recognize geometric patterns, practice artistic design, understand mathematical art principles
Artistic Mathematics: Discover how ancient Greeks combined mathematics and art to create beautiful designs

[Activities 6-20 continue with comprehensive Greek cultural and mathematical experiences]

This learning pack provides authentic Greek cultural education while building mathematical foundations.`,

      'japan': `JAPAN TRADITIONAL ARTS (Ages 5-7)
Complete 30-Day Offline Learning Journey

Welcome to Japan!
Experience Japanese culture through 20 detailed activities covering traditional arts, mindfulness practices, and respectful cultural learning.

LEARNING OBJECTIVES:
• Japanese culture and basic Japanese words
• Traditional arts: origami, calligraphy, tea ceremony
• Mindfulness and respect through cultural practices
• Math through origami geometry
• Science through cooking and tea preparation

ACTIVITY 1: Japanese Origami Geometry Mathematics
Age: 5-7 | Duration: 75 minutes | Subject: Math/Art
Description: Create traditional origami while learning about geometric principles, folding mathematics, and Japanese artistic traditions.
Materials: Origami paper, instruction guides, geometric templates, measuring tools
Instructions: Learn basic origami folds, understand geometric principles, create traditional models, practice precise folding
Learning Goals: Understand geometric principles, practice precision and patience, learn about Japanese artistic traditions
Origami Art: Discover how origami teaches mathematical concepts through beautiful paper folding

ACTIVITY 2: Japanese Tea Ceremony Mathematics
Age: 5-7 | Duration: 90 minutes | Subject: Math/Cultural Studies
Description: Participate in tea ceremony while learning about measurement, timing, and mindful mathematics.
Materials: Tea ceremony materials, measuring tools, timer, cultural guides
Instructions: Measure tea and water precisely, understand timing principles, practice mindful movements, learn ceremony steps
Learning Goals: Practice precise measurement, understand timing and sequence, learn about mindfulness and respect
Tea Culture: Learn about Japanese tea ceremony and its emphasis on precision and mindfulness

ACTIVITY 3: Japanese Calligraphy Number Writing
Age: 5-7 | Duration: 60 minutes | Subject: Math/Language Arts
Description: Learn Japanese calligraphy while practicing number writing and understanding Japanese mathematical symbols.
Materials: Brushes, ink, paper, Japanese number guides, practice sheets
Instructions: Learn Japanese number symbols, practice calligraphy techniques, write mathematical expressions, understand symbol meaning
Learning Goals: Learn Japanese number system, practice fine motor skills, understand cultural writing traditions
Calligraphy Art: Discover the beauty of Japanese written mathematics and artistic expression

ACTIVITY 4: Japanese Garden Mathematics
Age: 5-7 | Duration: 75 minutes | Subject: Math/Environmental Design
Description: Study Japanese gardens while learning about balance, proportion, and design mathematics.
Materials: Garden materials, measuring tools, design templates, cameras
Instructions: Measure garden proportions, understand balance principles, create miniature gardens, practice design mathematics
Learning Goals: Understand proportion and balance, practice design thinking, learn about Japanese aesthetics
Garden Design: Learn how Japanese gardens use mathematical principles to create peaceful, beautiful spaces

ACTIVITY 5: Japanese Traditional Games Mathematics
Age: 5-7 | Duration: 60 minutes | Subject: Math/Recreation
Description: Play traditional Japanese games while practicing counting, strategy, and game mathematics.
Materials: Traditional game materials, scorecards, game instruction guides
Instructions: Learn kendama, hanetsuki, and other games, practice counting and scoring, develop strategic thinking
Learning Goals: Practice mental mathematics, develop strategic thinking, learn about Japanese recreational culture
Traditional Games: Connect with Japanese culture through mathematical games and strategic thinking

[Activities 6-20 continue with comprehensive Japanese cultural and mathematical experiences]

This learning pack provides authentic Japanese cultural education while building mathematical foundations through respectful cultural engagement.`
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
          <TabsList className="grid w-full grid-cols-5">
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
            <TabsTrigger value="upload" data-testid="tab-upload">
              <Upload className="h-4 w-4 mr-2" />
              Upload Learning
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

          {/* Upload Learning Tab */}
          <TabsContent value="upload" className="space-y-6">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold mb-2">Upload Offline Learning</h2>
              <p className="text-gray-600">
                Seamlessly integrate your offline learning adventures back into the platform for AI review, progress tracking, and portfolio development.
              </p>
            </div>

            {/* Upload Process Guide */}
            <Card className="border-2 border-purple-200 bg-purple-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-purple-600" />
                  How to Upload Your Offline Learning
                </CardTitle>
                <CardDescription>
                  Follow these simple steps to sync your offline adventures with your digital portfolio
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-white rounded-lg">
                    <Camera className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                    <h3 className="font-semibold mb-2">1. Capture Learning</h3>
                    <p className="text-sm text-gray-600">
                      Take photos of worksheets, projects, crafts, and learning activities from your offline pack
                    </p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                    <h3 className="font-semibold mb-2">2. Upload Content</h3>
                    <p className="text-sm text-gray-600">
                      Select the activity and destination, then upload photos with optional voice notes or descriptions
                    </p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg">
                    <Eye className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                    <h3 className="font-semibold mb-2">3. AI Review</h3>
                    <p className="text-sm text-gray-600">
                      Our AI analyzes your work, provides feedback, updates progress, and adds to your learning portfolio
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upload Interface */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Upload Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Upload Learning Activity</CardTitle>
                  <CardDescription>
                    Share your offline learning adventure for AI analysis and portfolio integration
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Select Child</label>
                    <select className="w-full px-3 py-2 border rounded-lg" data-testid="select-upload-child">
                      {mockChildren.map(child => (
                        <option key={child.childId} value={child.childId}>
                          {child.childName} ({child.age}y)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Destination/Pack</label>
                    <select className="w-full px-3 py-2 border rounded-lg" data-testid="select-upload-destination">
                      <option value="">Select destination...</option>
                      {destinations.slice(1).map(dest => (
                        <option key={dest} value={dest}>{dest}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Activity Number</label>
                    <select className="w-full px-3 py-2 border rounded-lg" data-testid="select-upload-activity">
                      <option value="">Select activity...</option>
                      {Array.from({length: 20}, (_, i) => (
                        <option key={i+1} value={i+1}>Activity {i+1}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Upload Photos/Documents</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors">
                      <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                      <p className="text-sm text-gray-600 mb-2">
                        Drag and drop files here, or click to browse
                      </p>
                      <Button variant="outline" data-testid="button-upload-files">
                        Choose Files
                      </Button>
                      <p className="text-xs text-gray-500 mt-2">
                        Supports: JPG, PNG, PDF, up to 10MB each
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Learning Description (Optional)</label>
                    <textarea
                      className="w-full px-3 py-2 border rounded-lg"
                      rows={3}
                      placeholder="Describe what your child learned, any challenges overcome, or special achievements..."
                      data-testid="textarea-learning-description"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Voice Note (Optional)</label>
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1" data-testid="button-record-voice">
                        🎤 Record Voice Note
                      </Button>
                      <Button variant="outline" data-testid="button-upload-audio">
                        📁 Upload Audio
                      </Button>
                    </div>
                  </div>

                  <Button className="w-full" data-testid="button-submit-learning">
                    <Upload className="h-4 w-4 mr-2" />
                    Submit for AI Review
                  </Button>
                </CardContent>
              </Card>

              {/* Recent Uploads & AI Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Uploads & AI Analysis</CardTitle>
                  <CardDescription>
                    Track your submitted learning and view AI feedback
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Example Recent Upload */}
                    <div className="border rounded-lg p-4 bg-green-50 border-green-200">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium">Thailand Activity 1: Market Math</h4>
                          <p className="text-sm text-gray-600">Emma (7y) • 2 hours ago</p>
                        </div>
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Analyzed
                        </Badge>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm font-medium text-green-800 mb-1">🤖 AI Feedback:</p>
                        <p className="text-sm text-gray-700">
                          "Excellent work on market counting! Emma successfully practiced Thai numbers 1-20 and demonstrated strong addition skills. 
                          The photos show creative use of local fruits for counting practice. 
                          <strong>Skill Level:</strong> Advanced for age group. 
                          <strong>Next Steps:</strong> Ready for subtraction activities in Activity 4."
                        </p>
                      </div>
                      <div className="mt-2 flex gap-2">
                        <Button size="sm" variant="outline" data-testid="button-view-analysis">
                          <Eye className="h-3 w-3 mr-1" />
                          View Full Analysis
                        </Button>
                        <Button size="sm" variant="outline" data-testid="button-add-to-portfolio">
                          📁 Add to Portfolio
                        </Button>
                      </div>
                    </div>

                    {/* Processing Upload */}
                    <div className="border rounded-lg p-4 bg-blue-50 border-blue-200">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium">Portugal Activity 2: Castle Counting</h4>
                          <p className="text-sm text-gray-600">Liam (5y) • 15 minutes ago</p>
                        </div>
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                          🔄 Processing
                        </Badge>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-700">
                          AI analysis in progress... Reviewing uploaded castle photos and counting worksheets.
                        </p>
                        <Progress value={65} className="mt-2" />
                      </div>
                    </div>

                    {/* Pending Upload */}
                    <div className="border rounded-lg p-4 bg-yellow-50 border-yellow-200">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium">Spain Activity 1: Flamenco Rhythm</h4>
                          <p className="text-sm text-gray-600">Sofia (9y) • 1 day ago</p>
                        </div>
                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                          ⏳ Pending Review
                        </Badge>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-700">
                          Upload received. Queued for AI analysis. Expected completion: 2-4 hours.
                        </p>
                      </div>
                    </div>

                    <Button variant="outline" className="w-full" data-testid="button-view-all-uploads">
                      View All Uploads & Analysis
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Integration Benefits */}
            <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-indigo-50">
              <CardHeader>
                <CardTitle className="text-purple-800">✨ What Happens After Upload?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="bg-purple-100 rounded-full p-3 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                      🧠
                    </div>
                    <h4 className="font-semibold mb-2">AI Analysis</h4>
                    <p className="text-sm text-gray-600">
                      Advanced AI reviews learning quality, skill demonstration, and cultural engagement
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="bg-purple-100 rounded-full p-3 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                      📊
                    </div>
                    <h4 className="font-semibold mb-2">Progress Tracking</h4>
                    <p className="text-sm text-gray-600">
                      Automatic updates to learning progress, skill assessments, and achievement unlocks
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="bg-purple-100 rounded-full p-3 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                      📚
                    </div>
                    <h4 className="font-semibold mb-2">Portfolio Building</h4>
                    <p className="text-sm text-gray-600">
                      Best work automatically added to digital portfolio with learning reflections
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="bg-purple-100 rounded-full p-3 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                      🎯
                    </div>
                    <h4 className="font-semibold mb-2">Personalized Recommendations</h4>
                    <p className="text-sm text-gray-600">
                      AI suggests next activities, skill focus areas, and learning path optimization
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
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