import { db } from "./db.js";
import { worldschoolingActivities, screenFreeActivities, destinationActivities, offlineContentPacks } from "@shared/schema.js";

// Sample worldschooling activities for different ages, subjects, and destinations
export const sampleWorldschoolingActivities = [
  // Thailand - Age 5 - Math
  {
    title: "Thai Market Math Adventures",
    description: "Explore a local Thai market to learn about counting, money, and basic math concepts using real-world shopping scenarios.",
    age: 5,
    subject: "Math",
    curriculum: "AU",
    standards: {
      AU: ["ACMNA013 - Count collections to 100 by partitioning numbers using place value"],
      UK: ["Year 1 - Count to and across 100, forwards and backwards"],
      US: ["K.CC.A.1 - Count to 100 by ones and by tens"]
    },
    destination: "Thailand",
    locationAdaptations: {
      materials: ["Local Thai baht coins and notes", "Fresh fruits from market", "Small calculator"],
      activityExtension: "Practice counting in Thai language with local vendors",
      culturalNotes: "Learn about Thai number system and bargaining culture",
      localResources: ["Chatuchak Market Bangkok", "Local floating markets", "Street food vendors"]
    },
    materials: ["Notebook", "Pencil", "Small amount of local currency", "Camera/phone"],
    stepByStep: [
      "Visit a local Thai market with your parent",
      "Count different fruits and vegetables at 3 different stalls",
      "Practice adding prices of 2 items you'd like to buy",
      "Take photos of number patterns you see (prices, quantities)",
      "Ask a vendor to help you count to 10 in Thai"
    ],
    isOfflineCapable: true,
    screenFreeAlternative: {
      title: "Living Room Market Setup",
      description: "Create a pretend Thai market in your accommodation using local items",
      materials: ["Found objects as 'products'", "Play money or tokens", "Price tags"],
      instructions: [
        "Set up different 'stalls' around your room",
        "Create price tags for each item",
        "Take turns being vendor and customer",
        "Practice counting and simple addition"
      ]
    },
    gamification: {
      type: "quest",
      points: 25,
      requirements: ["Complete market visit", "Count in Thai", "Take 5 photos"],
      rewards: ["Market Explorer Badge", "Cultural Connection Badge"]
    },
    duration: 60,
    difficulty: 2,
    week: 1
  },

  // Portugal - Age 8 - Geography  
  {
    title: "Portuguese Coastal Erosion Investigation",
    description: "Study the dramatic coastline of Portugal to understand erosion, wave action, and coastal geography through hands-on exploration.",
    age: 8,
    subject: "Geography", 
    curriculum: "UK",
    standards: {
      UK: ["Year 3/4 - Describe and understand key aspects of physical geography including coasts"],
      AU: ["ACHGK024 - The natural, managed and constructed features of places"],
      US: ["Grade 3-5 - Earth's physical features and processes"]
    },
    destination: "Portugal",
    locationAdaptations: {
      materials: ["Beach sand samples", "Measuring tape", "Binoculars", "Local geology guide"],
      activityExtension: "Compare different Portuguese beaches from north to south",
      culturalNotes: "Learn about Portuguese maritime history and fishing traditions",
      localResources: ["Cabo da Roca (westernmost point)", "Benagil Cave", "Porto beaches", "Nazaré waves"]
    },
    materials: ["Field notebook", "Ruler", "Camera", "Collection bags", "Water bottle"],
    stepByStep: [
      "Visit a Portuguese beach or coastal area",
      "Draw the coastline profile in your notebook",
      "Collect 3 different types of sand or rock samples",
      "Measure and record wave intervals for 10 minutes",
      "Interview a local fisherman about coastal changes they've observed",
      "Compare your observations with photos of the same area from different seasons"
    ],
    isOfflineCapable: true,
    screenFreeAlternative: {
      title: "Coastline Model Making",
      description: "Build a 3D model of Portuguese coastline using available materials",
      materials: ["Clay, sand, or playdough", "Water container", "Small stones", "Blue fabric/paper for water"],
      instructions: [
        "Research Portuguese coast online briefly for reference",
        "Build coastline model showing cliffs, beaches, and caves",
        "Demonstrate wave action using water",
        "Show how erosion changes the coast over time"
      ]
    },
    gamification: {
      type: "badge",
      points: 30,
      requirements: ["Complete field study", "Collect samples", "Create detailed observations"],
      rewards: ["Coastal Explorer Badge", "Portuguese Adventurer Badge"]
    },
    duration: 120,
    difficulty: 3,
    week: 2
  },

  // Bali - Age 10 - Science
  {
    title: "Balinese Rice Terrace Ecosystem Study",
    description: "Investigate the complex ecosystem of Bali's famous rice terraces, studying water cycles, biodiversity, and sustainable agriculture.",
    age: 10,
    subject: "Science",
    curriculum: "AU",
    standards: {
      AU: ["ACSSU043 - Living things depend on each other and the environment to survive"],
      UK: ["Year 5 - Living things and their habitats, life cycles"],
      US: ["Grade 5 - Ecosystems: Interactions, Energy, and Dynamics"]
    },
    destination: "Indonesia/Bali",
    locationAdaptations: {
      materials: ["pH test strips", "Thermometer", "Magnifying glass", "Field guide to Balinese fauna"],
      activityExtension: "Study the ancient Subak irrigation system",
      culturalNotes: "Learn about Hindu ceremonies related to rice cultivation",
      localResources: ["Tegallalang Rice Terraces", "Jatiluwih Rice Fields (UNESCO site)", "Local farmers", "Water temples"]
    },
    materials: ["Science notebook", "Collection containers", "Camera with macro lens", "Water testing kit"],
    stepByStep: [
      "Visit famous rice terraces like Tegallalang or Jatiluwih",
      "Document 5 different plants and 5 different animals found in the ecosystem",
      "Test water quality at 3 different levels of the terraces",
      "Interview a rice farmer about sustainable farming practices",
      "Map the water flow through the terrace system",
      "Create a food web diagram of the rice terrace ecosystem"
    ],
    isOfflineCapable: true,
    screenFreeAlternative: {
      title: "Ecosystem Diorama Creation",
      description: "Build a detailed model of a rice terrace ecosystem",
      materials: ["Cardboard box", "Modeling clay", "Small plants", "Toy animals or clay figures", "Blue material for water"],
      instructions: [
        "Research rice terrace ecosystems",
        "Build terraced landscape in box",
        "Add plants, animals, and water features",
        "Create information cards for each ecosystem component"
      ]
    },
    gamification: {
      type: "celebration",
      points: 40,
      requirements: ["Complete ecosystem study", "Document biodiversity", "Interview farmer", "Create food web"],
      rewards: ["Ecosystem Scientist Badge", "Cultural Understanding Badge", "Sustainability Champion Badge"]
    },
    duration: 180,
    difficulty: 4,
    week: 3
  },

  // Japan - Age 7 - Arts
  {
    title: "Japanese Origami and Geometry",
    description: "Learn traditional Japanese origami while discovering geometric concepts like symmetry, angles, and spatial reasoning.",
    age: 7,
    subject: "Arts",
    curriculum: "US",
    standards: {
      US: ["Grade 2 - Reason with shapes and their attributes"],
      AU: ["ACMNA042 - Identify and describe half and quarter turns"],
      UK: ["Year 2 - Identify and describe properties of 2D shapes"]
    },
    destination: "Japan",
    locationAdaptations: {
      materials: ["Traditional washi paper", "Origami instruction books in Japanese", "Local origami tools"],
      activityExtension: "Visit an origami museum or master craftsperson",
      culturalNotes: "Learn about the spiritual and meditative aspects of origami",
      localResources: ["Tokyo Origami Museum", "Traditional paper shops", "Local origami clubs", "Temple workshops"]
    },
    materials: ["Colored paper", "Ruler", "Protractor (for older kids)", "Instruction guides"],
    stepByStep: [
      "Learn 3 traditional origami animals: crane, frog, and butterfly",
      "Identify geometric shapes created during each fold",
      "Count the number of symmetry lines in your finished models",
      "Create a pattern using multiple origami pieces",
      "Teach someone else one of the models you learned",
      "Design your own simple origami model"
    ],
    isOfflineCapable: true,
    screenFreeAlternative: {
      title: "Nature Origami Challenge",
      description: "Use natural materials to create origami-inspired sculptures",
      materials: ["Large leaves", "Thin bark", "Flower petals", "Twigs"],
      instructions: [
        "Collect suitable natural materials",
        "Experiment with folding techniques using leaves",
        "Create simple geometric patterns",
        "Build 3D structures inspired by origami principles"
      ]
    },
    gamification: {
      type: "streak",
      points: 20,
      requirements: ["Master 3 origami models", "Identify 5 geometric properties", "Teach others"],
      rewards: ["Origami Master Badge", "Geometry Explorer Badge", "Japanese Culture Badge"]
    },
    duration: 90,
    difficulty: 3,
    week: 4
  }
];

// Screen-free activities
export const sampleScreenFreeActivities = [
  {
    title: "Beach Sand Castle Engineering",
    age: 6,
    subject: "Engineering",
    materials: ["Sand", "Water", "Various containers", "Measuring tools", "Shells for decoration"],
    instructions: [
      "Plan your castle design on paper first",
      "Test different sand-to-water ratios for strength",
      "Build walls, towers, and moats",
      "Test your structure against 'waves' (gentle water splashing)",
      "Improve design based on what works best"
    ],
    duration: 120,
    destination: "Any beach location",
    indoorOutdoor: "outdoor",
    groupSize: "pair",
    learningOutcomes: ["Engineering design process", "Problem-solving", "Fine motor skills", "Creativity"],
    extensionActivities: [
      "Research real castle architecture",
      "Learn about coastal erosion",
      "Study different building materials"
    ]
  },
  {
    title: "Local Market Anthropology",
    age: 9,
    subject: "Social Studies",
    materials: ["Notebook", "Pencil", "Small recording device (if permitted)", "Local currency for purchases"],
    instructions: [
      "Observe and document different vendor practices",
      "Note cultural differences in shopping behaviors",
      "Practice polite greetings in the local language",
      "Compare prices and bargaining methods",
      "Interview vendors about their daily routines"
    ],
    duration: 90,
    destination: "Any location with markets",
    indoorOutdoor: "outdoor", 
    groupSize: "individual",
    learningOutcomes: ["Cultural awareness", "Observation skills", "Communication", "Social studies"],
    extensionActivities: [
      "Create a market map",
      "Write a report comparing to home markets",
      "Learn traditional recipes from vendors"
    ]
  }
];

// Destination activities
export const sampleDestinationActivities = [
  {
    destination: "Thailand",
    activityType: "cultural",
    title: "Buddhist Temple Meditation and Architecture Study",
    description: "Visit local Buddhist temples to learn about meditation practices, architectural styles, and Thai religious culture.",
    ageGroups: [6, 7, 8, 9, 10, 11, 12],
    localMaterials: ["Temple guidebook", "Notebook for sketching", "Appropriate temple attire"],
    culturalSignificance: "Buddhism is central to Thai culture and daily life. Temples serve as community centers, schools, and spiritual hubs.",
    languageOpportunities: ["Learn basic Buddhist terms", "Practice respectful greetings", "Understand temple etiquette"],
    costLevel: "free",
    duration: 120,
    bestTimeOfYear: ["cool season: November-February"],
    safetyConsiderations: ["Remove shoes before entering", "Dress modestly", "Speak quietly", "Don't point feet toward Buddha images"],
    coordinates: { lat: 13.7563, lng: 100.5018 }
  },
  {
    destination: "Portugal", 
    activityType: "nature",
    title: "Atlantic Ocean Marine Life Discovery",
    description: "Explore tide pools, observe marine ecosystems, and learn about Portuguese coastal biodiversity.",
    ageGroups: [5, 6, 7, 8, 9, 10],
    localMaterials: ["Tide chart", "Collection containers", "Magnifying glass", "Field identification guide"],
    culturalSignificance: "Portugal's maritime history and relationship with the Atlantic Ocean defines much of its culture and economy.",
    languageOpportunities: ["Marine life vocabulary in Portuguese", "Fishing terminology", "Weather and ocean conditions"],
    costLevel: "free",
    duration: 180,
    bestTimeOfYear: ["spring and summer: May-September", "avoid winter storms"],
    safetyConsiderations: ["Check tide times", "Wear non-slip shoes", "Stay away from cliff edges", "Sun protection"],
    coordinates: { lat: 38.7223, lng: -9.1393 }
  }
];

// Offline content packs
export const sampleOfflineContentPacks = [
  {
    packId: "thailand-math-ages-5-7",
    packName: "Thailand Math Adventures (Ages 5-7)",
    ageGroup: "5-7",
    subjectFocus: "Math",
    destination: "Thailand",
    weekRange: "1-4",
    totalActivities: 16,
    estimatedSizeMb: 45,
    downloadPriority: 1,
    requiredMaterials: ["Basic counting materials", "Local currency samples", "Measuring tools"],
    culturalThemes: ["Thai markets", "Buddhist temples", "Traditional crafts", "Thai food preparation"],
    offlinePercentage: 95,
    includedActivities: [
      "Thai Market Math Adventures",
      "Temple Geometry Exploration", 
      "Street Food Fraction Fun",
      "Tuk-tuk Distance Measuring"
    ],
    multimediaFiles: [
      "audio/thai-counting-pronunciation.mp3",
      "images/thai-number-system.jpg", 
      "videos/market-math-demonstration.mp4",
      "documents/parent-guide-thai-math.pdf"
    ]
  },
  {
    packId: "bali-science-ages-8-10",
    packName: "Bali Ecosystem Science (Ages 8-10)",
    ageGroup: "8-10", 
    subjectFocus: "Science",
    destination: "Indonesia/Bali",
    weekRange: "1-6",
    totalActivities: 24,
    estimatedSizeMb: 78,
    downloadPriority: 2,
    requiredMaterials: ["pH test strips", "Thermometer", "Collection containers", "Field notebook"],
    culturalThemes: ["Rice terraces", "Hindu ceremonies", "Traditional farming", "Island ecosystems"],
    offlinePercentage: 90,
    includedActivities: [
      "Rice Terrace Ecosystem Study",
      "Volcanic Soil Investigation",
      "Tropical Rainforest Biodiversity",
      "Coral Reef Exploration"
    ],
    multimediaFiles: [
      "documents/bali-ecosystem-field-guide.pdf",
      "images/rice-terrace-diagrams.jpg",
      "audio/gamelan-nature-sounds.mp3",
      "videos/subak-irrigation-system.mp4"
    ]
  }
];

// Seed function
export async function seedWorldschoolingActivities() {
  try {
    console.log("🌱 Starting to seed worldschooling activities...");

    // Insert worldschooling activities
    console.log("📚 Inserting sample worldschooling activities...");
    for (const activity of sampleWorldschoolingActivities) {
      await db.insert(worldschoolingActivities).values(activity);
    }

    // Insert screen-free activities  
    console.log("📱 Inserting screen-free activities...");
    for (const activity of sampleScreenFreeActivities) {
      await db.insert(screenFreeActivities).values(activity);
    }

    // Insert destination activities
    console.log("🗺️ Inserting destination activities...");  
    for (const activity of sampleDestinationActivities) {
      await db.insert(destinationActivities).values(activity);
    }

    // Insert offline content packs
    console.log("📦 Inserting offline content packs...");
    for (const pack of sampleOfflineContentPacks) {
      await db.insert(offlineContentPacks).values(pack);
    }

    console.log("✅ Successfully seeded worldschooling activities!");
    
    return {
      worldschoolingActivities: sampleWorldschoolingActivities.length,
      screenFreeActivities: sampleScreenFreeActivities.length, 
      destinationActivities: sampleDestinationActivities.length,
      offlineContentPacks: sampleOfflineContentPacks.length
    };
    
  } catch (error) {
    console.error("❌ Error seeding worldschooling activities:", error);
    throw error;
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedWorldschoolingActivities()
    .then((results) => {
      console.log("🎉 Seeding completed successfully!", results);
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Seeding failed:", error);
      process.exit(1);
    });
}