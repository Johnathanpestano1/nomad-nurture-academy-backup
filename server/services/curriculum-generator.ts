import type { Subject, InsertCurriculumWeek, InsertDailyActivity } from "@shared/schema";
import { nanoid } from 'nanoid';

export interface CurriculumGenerationOptions {
  age: number;
  subject: Subject;
  ageGroup: string; // "2-4", "5-7", "8-12"
}

export interface GeneratedCurriculum {
  weeks: InsertCurriculumWeek[];
  activities: InsertDailyActivity[];
  summary: {
    totalWeeks: number;
    totalActivities: number;
    estimatedContentSizeMb: number;
  };
}

// Subject-specific progression ladders with age-appropriate skills
const SUBJECT_PROGRESSIONS = {
  Math: {
    2: {
      concepts: ['Number Recognition 1-5', 'Basic Shapes', 'Size Concepts', 'Simple Counting'],
      skills: ['counting to 5', 'recognizing circles and squares', 'sorting big and small', 'one-to-one correspondence']
    },
    3: {
      concepts: ['Number Recognition 1-10', 'Basic Patterns', 'More/Less Concepts', 'Simple Addition'],
      skills: ['counting to 10', 'creating simple patterns', 'comparing quantities', 'adding objects up to 3']
    },
    4: {
      concepts: ['Number Recognition 1-20', 'Shape Combinations', 'Basic Subtraction', 'Measurement'],
      skills: ['counting to 20', 'combining shapes', 'taking away objects', 'measuring with non-standard units']
    },
    5: {
      concepts: ['Number Recognition 1-50', 'Addition Facts to 10', ' 2D/3D Shapes', 'Time Concepts'],
      skills: ['skip counting by 2s and 5s', 'solving addition problems', 'identifying shape attributes', 'reading analog clocks']
    },
    6: {
      concepts: ['Number Recognition 1-100', 'Subtraction Facts to 10', 'Place Value', 'Money Concepts'],
      skills: ['counting to 100', 'solving subtraction problems', 'understanding tens and ones', 'coin recognition']
    },
    7: {
      concepts: ['Addition/Subtraction to 20', 'Measurement Units', 'Data Collection', 'Fractions Basics'],
      skills: ['mental math strategies', 'using standard units', 'creating graphs', 'understanding halves and quarters']
    },
    8: {
      concepts: ['Multiplication Concepts', 'Advanced Place Value', 'Geometry Properties', 'Problem Solving'],
      skills: ['times tables 1-5', 'hundreds place value', 'angle recognition', 'multi-step problems']
    },
    9: {
      concepts: ['Division Concepts', 'Fractions Operations', 'Measurement Conversions', 'Data Analysis'],
      skills: ['division facts', 'adding/subtracting fractions', 'metric conversions', 'interpreting graphs']
    },
    10: {
      concepts: ['Decimals Basics', 'Advanced Geometry', 'Algebraic Thinking', 'Statistics'],
      skills: ['decimal place value', 'area and perimeter', 'simple equations', 'mean and median']
    },
    11: {
      concepts: ['Decimal Operations', 'Volume/Surface Area', 'Pre-Algebra', 'Probability'],
      skills: ['decimal calculations', '3D measurements', 'solving for variables', 'likelihood concepts']
    },
    12: {
      concepts: ['Advanced Fractions', 'Coordinate Geometry', 'Algebra Foundations', 'Advanced Statistics'],
      skills: ['complex fraction operations', 'plotting coordinates', 'linear equations', 'data interpretation']
    }
  },
  Reading: {
    2: {
      concepts: ['Letter Recognition', 'Phonemic Awareness', 'Print Concepts', 'Vocabulary Building'],
      skills: ['identifying 10+ letters', 'rhyming words', 'book handling', 'naming common objects']
    },
    3: {
      concepts: ['Phonics Basics', 'Sight Words', 'Story Structure', 'Listening Skills'],
      skills: ['letter-sound correspondence', '20+ sight words', 'beginning/middle/end', 'following directions']
    },
    4: {
      concepts: ['CVC Words', 'Simple Sentences', 'Character Identification', 'Comprehension'],
      skills: ['blending sounds', 'reading 2-3 word sentences', 'naming main characters', 'answering who/what questions']
    },
    5: {
      concepts: ['Consonant Blends', 'Sentence Reading', 'Plot Understanding', 'Fluency Building'],
      skills: ['reading bl/cr/st words', 'complete sentences', 'story sequence', 'reading with expression']
    },
    6: {
      concepts: ['Long Vowels', 'Paragraph Reading', 'Main Idea', 'Reading Strategies'],
      skills: ['silent e patterns', 'short paragraphs', 'identifying key points', 'using picture clues']
    },
    7: {
      concepts: ['Advanced Phonics', 'Chapter Books', 'Inference Skills', 'Writing Connection'],
      skills: ['digraphs and diphthongs', 'early readers', 'reading between lines', 'story response']
    },
    8: {
      concepts: ['Vocabulary Expansion', 'Genre Recognition', 'Critical Thinking', 'Research Skills'],
      skills: ['context clues', 'fiction vs non-fiction', 'opinion formation', 'finding information']
    },
    9: {
      concepts: ['Complex Texts', 'Literary Elements', 'Compare/Contrast', 'Note-Taking'],
      skills: ['multi-chapter books', 'theme identification', 'text connections', 'organizing information']
    },
    10: {
      concepts: ['Advanced Comprehension', 'Text Analysis', 'Persuasive Writing', 'Media Literacy'],
      skills: ['inferential reasoning', 'author\'s purpose', 'argument evaluation', 'source credibility']
    },
    11: {
      concepts: ['Literary Criticism', 'Research Projects', 'Advanced Writing', 'Digital Literacy'],
      skills: ['analyzing themes', 'citing sources', 'essay structure', 'online research']
    },
    12: {
      concepts: ['Advanced Analysis', 'Independent Research', 'Creative Expression', 'Communication Skills'],
      skills: ['symbolic interpretation', 'original research', 'creative writing', 'presentation skills']
    }
  },
  Science: {
    2: {
      concepts: ['Living vs Non-Living', 'Body Parts', 'Weather Observation', 'Material Properties'],
      skills: ['sorting objects', 'naming body parts', 'describing weather', 'feeling textures']
    },
    3: {
      concepts: ['Animal Needs', 'Plant Growth', 'Seasons', 'Push and Pull'],
      skills: ['identifying animal needs', 'observing plant changes', 'seasonal clothing', 'moving objects']
    },
    4: {
      concepts: ['Life Cycles', 'Habitats', 'Matter States', 'Simple Machines'],
      skills: ['butterfly lifecycle', 'where animals live', 'solid/liquid/gas', 'using tools']
    },
    5: {
      concepts: ['Plant/Animal Adaptations', 'Earth Materials', 'Light and Sound', 'Human Body Systems'],
      skills: ['survival features', 'rock identification', 'shadow experiments', 'body system basics']
    },
    6: {
      concepts: ['Ecosystems', 'Weather Patterns', 'Physical Properties', 'Simple Experiments'],
      skills: ['food chains', 'weather prediction', 'material testing', 'hypothesis formation']
    },
    7: {
      concepts: ['Energy Forms', 'Earth\'s Surface', 'Classification Systems', 'Scientific Method'],
      skills: ['energy sources', 'landform identification', 'organizing data', 'conducting experiments']
    },
    8: {
      concepts: ['Force and Motion', 'Cell Structure', 'Water Cycle', 'Technology Design'],
      skills: ['motion measurement', 'microscope use', 'water states', 'problem-solution design']
    },
    9: {
      concepts: ['Chemical Changes', 'Genetics Basics', 'Solar System', 'Environmental Impact'],
      skills: ['reaction observation', 'trait inheritance', 'planet characteristics', 'conservation practices']
    },
    10: {
      concepts: ['Advanced Physics', 'Biodiversity', 'Climate Systems', 'Scientific Communication'],
      skills: ['wave properties', 'species relationships', 'climate factors', 'data presentation']
    },
    11: {
      concepts: ['Chemistry Fundamentals', 'Evolution Concepts', 'Renewable Energy', 'Research Methods'],
      skills: ['atomic structure', 'adaptation evidence', 'sustainable solutions', 'experimental design']
    },
    12: {
      concepts: ['Advanced Chemistry', 'Molecular Biology', 'Space Exploration', 'Scientific Ethics'],
      skills: ['chemical equations', 'DNA structure', 'space technology', 'ethical reasoning']
    }
  },
  SocialStudies: {
    2: {
      concepts: ['Family Roles', 'Community Helpers', 'Rules and Safety', 'Cultural Awareness'],
      skills: ['identifying family members', 'helper occupations', 'following rules', 'cultural traditions']
    },
    3: {
      concepts: ['Neighborhood Maps', 'Past and Present', 'Needs and Wants', 'Celebrations'],
      skills: ['simple maps', 'time concepts', 'basic economics', 'holiday traditions']
    },
    4: {
      concepts: ['Community Geography', 'Historical Figures', 'Goods and Services', 'Citizenship'],
      skills: ['location identification', 'historical stories', 'economic concepts', 'community participation']
    },
    5: {
      concepts: ['State Geography', 'American History', 'Government Basics', 'Cultural Diversity'],
      skills: ['state features', 'founding stories', 'leadership roles', 'cultural appreciation']
    },
    6: {
      concepts: ['Regional Studies', 'Colonial Period', 'Democratic Principles', 'Global Awareness'],
      skills: ['regional characteristics', 'colonial life', 'voting concepts', 'world cultures']
    },
    7: {
      concepts: ['World Geography', 'Revolutionary War', 'Constitution Basics', 'Economic Systems'],
      skills: ['continent identification', 'independence causes', 'government structure', 'economic choices']
    },
    8: {
      concepts: ['Historical Analysis', 'Civil War Era', 'Rights and Responsibilities', 'Global Connections'],
      skills: ['cause and effect', 'conflict resolution', 'civic duties', 'international relationships']
    },
    9: {
      concepts: ['World Civilizations', 'Industrial Revolution', 'Political Systems', 'Environmental Geography'],
      skills: ['civilization comparison', 'technological change', 'government types', 'human-environment interaction']
    },
    10: {
      concepts: ['Modern History', 'World Wars', 'International Relations', 'Economic Geography'],
      skills: ['historical synthesis', 'conflict analysis', 'diplomatic solutions', 'economic patterns']
    },
    11: {
      concepts: ['Contemporary Issues', 'Cold War', 'Global Economics', 'Cultural Geography'],
      skills: ['current events analysis', 'ideological differences', 'trade systems', 'cultural diffusion']
    },
    12: {
      concepts: ['Advanced History', 'Modern Conflicts', 'Political Philosophy', 'Geographic Information Systems'],
      skills: ['historical interpretation', 'conflict resolution', 'philosophical reasoning', 'data mapping']
    }
  },
  Arts: {
    2: {
      concepts: ['Basic Colors', 'Simple Shapes', 'Rhythm and Movement', 'Creative Expression'],
      skills: ['color mixing', 'shape drawing', 'moving to beat', 'imaginative play']
    },
    3: {
      concepts: ['Color Theory', 'Line Types', 'Musical Patterns', 'Dramatic Play'],
      skills: ['warm/cool colors', 'straight/curved lines', 'pattern recognition', 'role playing']
    },
    4: {
      concepts: ['Texture and Pattern', 'Simple Songs', 'Story Acting', 'Craft Skills'],
      skills: ['texture rubbing', 'singing melodies', 'character voices', 'cutting/gluing']
    },
    5: {
      concepts: ['Art Elements', 'Instrument Recognition', 'Creative Writing', 'Performance Skills'],
      skills: ['line/shape/color use', 'instrument sounds', 'story creation', 'audience awareness']
    },
    6: {
      concepts: ['Art History Basics', 'Musical Notation', 'Poetry Writing', 'Visual Arts'],
      skills: ['artist recognition', 'reading simple notes', 'rhyme schemes', 'drawing techniques']
    },
    7: {
      concepts: ['Art Movements', 'Rhythm Instruments', 'Script Writing', 'Mixed Media'],
      skills: ['style recognition', 'rhythm creation', 'dialogue writing', 'combining materials']
    },
    8: {
      concepts: ['Cultural Art Forms', 'Music Composition', 'Character Development', 'Digital Arts'],
      skills: ['cultural traditions', 'melody creation', 'character motivation', 'basic digital tools']
    },
    9: {
      concepts: ['Art Criticism', 'Musical Genres', 'Playwriting', 'Photography Basics'],
      skills: ['art evaluation', 'genre identification', 'script structure', 'composition rules']
    },
    10: {
      concepts: ['Advanced Techniques', 'Music Theory', 'Film Studies', 'Graphic Design'],
      skills: ['perspective drawing', 'chord progressions', 'cinematography', 'design principles']
    },
    11: {
      concepts: ['Portfolio Development', 'Advanced Composition', 'Media Production', 'Art Business'],
      skills: ['artwork curation', 'complex compositions', 'video editing', 'art marketing']
    },
    12: {
      concepts: ['Professional Techniques', 'Music Technology', 'Advanced Production', 'Art Careers'],
      skills: ['advanced media', 'digital music creation', 'professional production', 'career exploration']
    }
  },
  ElectiveClimate: {
    2: {
      concepts: ['Weather Changes', 'Hot and Cold', 'Trees and Plants', 'Water and Rain'],
      skills: ['observing weather', 'feeling temperatures', 'planting seeds', 'collecting rainwater']
    },
    3: {
      concepts: ['Seasons', 'Animals and Homes', 'Sun and Wind', 'Taking Care of Nature'],
      skills: ['seasonal clothing', 'animal habitats', 'wind direction', 'picking up litter']
    },
    4: {
      concepts: ['Earth Care', 'Recycling Basics', 'Wild Animals', 'Clean Water'],
      skills: ['sorting recycling', 'reusing materials', 'animal protection', 'water conservation']
    },
    5: {
      concepts: ['Climate vs Weather', 'Pollution Effects', 'Energy Sources', 'Habitat Protection'],
      skills: ['weather tracking', 'identifying pollution', 'solar power basics', 'habitat preservation']
    },
    6: {
      concepts: ['Greenhouse Effect', 'Renewable Energy', 'Ecosystem Balance', 'Carbon Footprint'],
      skills: ['simple experiments', 'wind/solar energy', 'food chains', 'measuring impact']
    },
    7: {
      concepts: ['Climate Patterns', 'Sustainable Living', 'Biodiversity', 'Green Technology'],
      skills: ['climate data', 'eco-friendly choices', 'species counting', 'green inventions']
    },
    8: {
      concepts: ['Global Warming', 'Climate Adaptation', 'Conservation Strategies', 'Environmental Policy'],
      skills: ['temperature trends', 'adaptation planning', 'conservation projects', 'policy analysis']
    },
    9: {
      concepts: ['Climate Science', 'Mitigation Strategies', 'Sustainable Development', 'Environmental Justice'],
      skills: ['scientific method', 'carbon reduction', 'development planning', 'equity analysis']
    },
    10: {
      concepts: ['Atmospheric Systems', 'Climate Modeling', 'Renewable Solutions', 'Global Cooperation'],
      skills: ['system analysis', 'data modeling', 'technology assessment', 'international agreements']
    },
    11: {
      concepts: ['Advanced Climate Science', 'Policy Development', 'Innovation Solutions', 'Leadership Roles'],
      skills: ['research methods', 'policy writing', 'solution design', 'community leadership']
    },
    12: {
      concepts: ['Climate Research', 'Professional Advocacy', 'System Thinking', 'Career Pathways'],
      skills: ['research projects', 'advocacy campaigns', 'systems analysis', 'career preparation']
    }
  },
  ElectiveNutrition: {
    2: {
      concepts: ['Food Colors', 'Big and Small Foods', 'Yummy and Healthy', 'Growing Food'],
      skills: ['color sorting', 'size comparison', 'taste preferences', 'planting vegetables']
    },
    3: {
      concepts: ['Food Groups', 'Where Food Comes From', 'Cooking Safety', 'Sharing Meals'],
      skills: ['group identification', 'farm to table', 'kitchen safety', 'meal sharing']
    },
    4: {
      concepts: ['Balanced Meals', 'Food Preparation', 'Cultural Foods', 'Body Fuel'],
      skills: ['plate planning', 'simple cooking', 'cultural exploration', 'energy understanding']
    },
    5: {
      concepts: ['Nutrients and Vitamins', 'Food Labels', 'Meal Planning', 'Food Safety'],
      skills: ['nutrient identification', 'label reading', 'menu creation', 'safe handling']
    },
    6: {
      concepts: ['Digestive System', 'Healthy Portions', 'Local vs Global Foods', 'Food Allergies'],
      skills: ['body systems', 'portion control', 'food miles', 'allergy awareness']
    },
    7: {
      concepts: ['Metabolism Basics', 'Food Production', 'Nutrition Science', 'Mindful Eating'],
      skills: ['energy conversion', 'farming methods', 'scientific method', 'eating awareness']
    },
    8: {
      concepts: ['Macronutrients', 'Food Systems', 'Nutrition Research', 'Food Justice'],
      skills: ['nutrient analysis', 'system mapping', 'research methods', 'equity analysis']
    },
    9: {
      concepts: ['Advanced Nutrition', 'Sustainable Agriculture', 'Food Policy', 'Sports Nutrition'],
      skills: ['nutritional planning', 'sustainable practices', 'policy analysis', 'performance nutrition']
    },
    10: {
      concepts: ['Nutritional Biochemistry', 'Food Innovation', 'Global Nutrition', 'Dietary Planning'],
      skills: ['biochemical processes', 'food technology', 'global health', 'professional planning']
    },
    11: {
      concepts: ['Nutrition Research', 'Food Entrepreneurship', 'Public Health', 'Nutrition Counseling'],
      skills: ['research design', 'business planning', 'health promotion', 'counseling basics']
    },
    12: {
      concepts: ['Professional Nutrition', 'Food Science Careers', 'Community Programs', 'Advanced Research'],
      skills: ['professional practice', 'career exploration', 'program design', 'research methodology']
    }
  },
  ElectiveFinance: {
    2: {
      concepts: ['Money Recognition', 'Counting Coins', 'Wants vs Needs', 'Sharing and Trading'],
      skills: ['coin identification', 'simple counting', 'basic choices', 'fair trading']
    },
    3: {
      concepts: ['Spending and Saving', 'Store Shopping', 'Working for Money', 'Helping Others'],
      skills: ['piggy bank use', 'purchase decisions', 'chore completion', 'donation concepts']
    },
    4: {
      concepts: ['Earning Money', 'Smart Spending', 'Goal Setting', 'Community Helpers'],
      skills: ['job concepts', 'price comparison', 'savings goals', 'economic roles']
    },
    5: {
      concepts: ['Budgeting Basics', 'Banking', 'Entrepreneurship', 'Global Money'],
      skills: ['simple budgets', 'bank accounts', 'small business', 'currency differences']
    },
    6: {
      concepts: ['Interest and Growth', 'Investment Basics', 'Economic Systems', 'Financial Planning'],
      skills: ['compound interest', 'stocks vs bonds', 'market systems', 'future planning']
    },
    7: {
      concepts: ['Credit and Debt', 'Risk Management', 'Business Models', 'Economic History'],
      skills: ['credit concepts', 'insurance basics', 'business analysis', 'historical patterns']
    },
    8: {
      concepts: ['Financial Markets', 'Business Operations', 'Economic Indicators', 'Consumer Rights'],
      skills: ['market analysis', 'business planning', 'economic data', 'consumer protection']
    },
    9: {
      concepts: ['Advanced Investing', 'Economic Policy', 'Global Economics', 'Financial Technology'],
      skills: ['portfolio management', 'policy analysis', 'international trade', 'fintech applications']
    },
    10: {
      concepts: ['Corporate Finance', 'Economic Theory', 'Financial Planning', 'Social Economics'],
      skills: ['business finance', 'economic modeling', 'retirement planning', 'social impact']
    },
    11: {
      concepts: ['Financial Analysis', 'Market Research', 'Economic Development', 'Financial Careers'],
      skills: ['ratio analysis', 'research methods', 'development economics', 'career exploration']
    },
    12: {
      concepts: ['Advanced Finance', 'Economic Research', 'Financial Leadership', 'Professional Ethics'],
      skills: ['advanced analysis', 'research methodology', 'leadership skills', 'ethical reasoning']
    }
  }
};

// Activity templates for different types of learning experiences
const ACTIVITY_TEMPLATES = {
  concept_introduction: {
    title: "Exploring {concept}",
    description: "Introduction to {concept} through {method}",
    estimated_time_minutes: 30,
    difficulty_level: 2,
    materials_needed: ["paper", "pencils", "manipulatives"]
  },
  hands_on_practice: {
    title: "Hands-On {concept}",
    description: "Practice {concept} through interactive activities",
    estimated_time_minutes: 45,
    difficulty_level: 3,
    materials_needed: ["manipulatives", "worksheets", "craft supplies"]
  },
  creative_expression: {
    title: "Creative {concept}",
    description: "Express understanding of {concept} creatively",
    estimated_time_minutes: 35,
    difficulty_level: 2,
    materials_needed: ["art supplies", "paper", "imagination"]
  },
  real_world_application: {
    title: "{concept} in Real Life",
    description: "Apply {concept} to real-world situations",
    estimated_time_minutes: 40,
    difficulty_level: 3,
    materials_needed: ["everyday objects", "journal", "observation tools"]
  },
  review_assessment: {
    title: "{concept} Review",
    description: "Review and assess understanding of {concept}",
    estimated_time_minutes: 25,
    difficulty_level: 2,
    materials_needed: ["review materials", "assessment tools"]
  }
};

export class CurriculumGenerator {
  private getAgeGroup(age: number): string {
    if (age >= 2 && age <= 4) return "2-4";
    if (age >= 5 && age <= 7) return "5-7";
    if (age >= 8 && age <= 12) return "8-12";
    throw new Error(`Unsupported age: ${age}`);
  }

  private getProgressionForAge(subject: Subject, age: number) {
    const subjectProgression = SUBJECT_PROGRESSIONS[subject];
    const progression = subjectProgression[age as keyof typeof subjectProgression];
    if (!progression) {
      throw new Error(`No progression defined for ${subject} at age ${age}`);
    }
    return progression;
  }

  private generateWeeklyTheme(subject: Subject, weekNumber: number, concept: string): string {
    const themes = {
      Math: `Week ${weekNumber}: ${concept} Adventures`,
      Reading: `Week ${weekNumber}: Journey Through ${concept}`,
      Science: `Week ${weekNumber}: Discovering ${concept}`,
      SocialStudies: `Week ${weekNumber}: Exploring ${concept}`,
      Arts: `Week ${weekNumber}: Creating with ${concept}`,
      ElectiveClimate: `Week ${weekNumber}: Climate Focus - ${concept}`,
      ElectiveNutrition: `Week ${weekNumber}: Nutrition Exploration - ${concept}`,
      ElectiveFinance: `Week ${weekNumber}: Financial Skills - ${concept}`
    };
    return themes[subject] || `Week ${weekNumber}: ${concept}`;
  }

  private generateLearningObjectives(subject: Subject, concept: string, skills: string[]): string[] {
    return [
      `Understand the basics of ${concept}`,
      `Demonstrate ${skills[0] || 'key skills'} related to ${concept}`,
      `Apply ${concept} knowledge in practical situations`,
      `Communicate understanding of ${concept} concepts`,
      `Connect ${concept} to real-world experiences`
    ];
  }

  private generateDailyActivity(
    weekId: string, 
    dayNumber: number, 
    concept: string, 
    templateType: keyof typeof ACTIVITY_TEMPLATES,
    age: number
  ): InsertDailyActivity {
    const template = ACTIVITY_TEMPLATES[templateType];
    const activityMethods = {
      1: ['exploration and discovery', 'visual aids', 'sensory activities'],
      2: ['hands-on manipulation', 'guided practice', 'peer interaction'],
      3: ['creative projects', 'storytelling', 'artistic expression'],
      4: ['real-world connections', 'problem-solving', 'practical application'],
      5: ['review games', 'assessment activities', 'reflection']
    };

    const method = activityMethods[dayNumber as keyof typeof activityMethods][Math.floor(Math.random() * 3)];
    
    const steps = this.generateStepByStepInstructions(templateType, concept, method, age);
    const materials = this.generateMaterials(templateType, age);
    const successIndicators = this.generateSuccessIndicators(templateType, concept, age);

    return {
      week_id: weekId,
      day_number: dayNumber,
      activity_title: template.title.replace('{concept}', concept),
      activity_description: template.description.replace('{concept}', concept).replace('{method}', method),
      materials_needed: materials,
      step_by_step_instructions: steps,
      learning_objectives: [
        `Practice ${concept} skills through ${method}`,
        `Demonstrate understanding through practical application`,
        `Build confidence with ${concept} concepts`
      ],
      assessment_criteria: `Student successfully demonstrates understanding of ${concept} through completion of activity steps and explanation of learning.`,
      success_indicators: successIndicators,
      estimated_time_minutes: template.estimated_time_minutes,
      difficulty_level: Math.min(template.difficulty_level + Math.floor(age / 4), 5),
      requires_adult_supervision: age < 6,
      is_offline_capable: true,
      completion_points: 10 + (dayNumber * 2)
    };
  }

  private generateStepByStepInstructions(templateType: string, concept: string, method: string, age: number): string[] {
    const baseSteps = {
      concept_introduction: [
        `Gather materials and create a comfortable learning space`,
        `Introduce ${concept} using ${method}`,
        `Demonstrate key aspects of ${concept} with examples`,
        `Engage in guided exploration of the concept`,
        `Discuss observations and initial understanding`
      ],
      hands_on_practice: [
        `Set up hands-on materials for ${concept} practice`,
        `Follow guided practice activities`,
        `Work independently on practice exercises`,
        `Share progress and ask questions as needed`,
        `Complete practice session with reflection`
      ],
      creative_expression: [
        `Prepare creative materials for ${concept} expression`,
        `Brainstorm creative ways to show understanding`,
        `Create artistic or expressive piece about ${concept}`,
        `Add details and finishing touches to creation`,
        `Present and explain creative work`
      ],
      real_world_application: [
        `Identify real-world examples of ${concept}`,
        `Plan how to apply ${concept} in daily life`,
        `Practice using ${concept} in realistic situations`,
        `Document real-world applications observed`,
        `Reflect on practical importance of ${concept}`
      ],
      review_assessment: [
        `Review key points about ${concept} learned this week`,
        `Complete review activities to check understanding`,
        `Demonstrate mastery through assessment tasks`,
        `Identify areas of strength and growth`,
        `Celebrate learning achievements and set goals`
      ]
    };

    return baseSteps[templateType as keyof typeof baseSteps] || baseSteps.concept_introduction;
  }

  private generateMaterials(templateType: string, age: number): string[] {
    const ageMaterials = {
      basic: age < 5 ? ["large manipulatives", "picture cards", "simple tools"] : 
             age < 8 ? ["standard manipulatives", "worksheets", "basic supplies"] :
             ["advanced materials", "reference books", "research tools"],
      specific: {
        concept_introduction: ["visual aids", "demonstration materials", "exploration tools"],
        hands_on_practice: ["practice materials", "workbooks", "hands-on tools"],
        creative_expression: ["art supplies", "craft materials", "creative tools"],
        real_world_application: ["everyday objects", "observation journals", "measurement tools"],
        review_assessment: ["review games", "assessment sheets", "reflection materials"]
      }
    };

    return [
      ...ageMaterials.basic,
      ...ageMaterials.specific[templateType as keyof typeof ageMaterials.specific] || []
    ];
  }

  private generateSuccessIndicators(templateType: string, concept: string, age: number): string[] {
    const ageAppropriate = age < 5 ? 
      ["Shows engagement and interest", "Participates actively", "Attempts new skills"] :
      age < 8 ?
      ["Demonstrates understanding", "Completes tasks independently", "Explains thinking"] :
      ["Shows mastery of concepts", "Applies knowledge creatively", "Teaches others"];

    const specific = {
      concept_introduction: ["Recognizes key elements", "Asks relevant questions", "Makes connections"],
      hands_on_practice: ["Uses materials correctly", "Follows instructions", "Shows improvement"],
      creative_expression: ["Creates original work", "Incorporates concept elements", "Explains choices"],
      real_world_application: ["Identifies applications", "Solves practical problems", "Makes connections"],
      review_assessment: ["Recalls key information", "Demonstrates skills", "Shows growth"]
    };

    return [
      ...ageAppropriate,
      ...specific[templateType as keyof typeof specific] || []
    ];
  }

  public generateCurriculum(options: CurriculumGenerationOptions): GeneratedCurriculum {
    const { age, subject, ageGroup } = options;
    const progression = this.getProgressionForAge(subject, age);
    
    console.log(`Generating ${subject} curriculum for age ${age} (${ageGroup})`);
    console.log(`Concepts: ${progression.concepts.join(', ')}`);

    const weeks: InsertCurriculumWeek[] = [];
    const activities: InsertDailyActivity[] = [];
    
    // Generate 52 weeks of curriculum
    for (let weekNum = 1; weekNum <= 52; weekNum++) {
      // Cycle through concepts, allowing repetition for reinforcement
      const conceptIndex = (weekNum - 1) % progression.concepts.length;
      const concept = progression.concepts[conceptIndex];
      
      const week: InsertCurriculumWeek = {
        age_group: ageGroup,
        age: age,
        week_number: weekNum,
        subject: subject,
        theme: this.generateWeeklyTheme(subject, weekNum, concept),
        learning_objectives: this.generateLearningObjectives(subject, concept, progression.skills),
        country_standards: {
          "Common Core": [`${subject}.${age}.${conceptIndex + 1}`],
          "Next Generation": [`NGSS.${age}.${subject}.${conceptIndex + 1}`]
        },
        is_offline_ready: true,
        content_pack_size_bytes: 1024 * 1024 * 2, // 2MB per week
        pack_priority: weekNum <= 4 ? 1 : weekNum <= 12 ? 2 : 3 // Prioritize first quarter
      };
      
      weeks.push(week);

      // Generate placeholder week ID for activities (will be replaced by actual DB ID)
      const tempWeekId = nanoid();
      
      // Generate 5 daily activities for each week
      const activityTypes: (keyof typeof ACTIVITY_TEMPLATES)[] = [
        'concept_introduction',
        'hands_on_practice', 
        'creative_expression',
        'real_world_application',
        'review_assessment'
      ];

      for (let day = 1; day <= 5; day++) {
        const activity = this.generateDailyActivity(
          tempWeekId,
          day,
          concept,
          activityTypes[day - 1],
          age
        );
        activities.push(activity);
      }
    }

    return {
      weeks,
      activities,
      summary: {
        totalWeeks: weeks.length,
        totalActivities: activities.length,
        estimatedContentSizeMb: Math.round((weeks.length * 2) + (activities.length * 0.5))
      }
    };
  }

  public validateCurriculum(curriculum: GeneratedCurriculum): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate weeks
    if (curriculum.weeks.length !== 52) {
      errors.push(`Expected 52 weeks, got ${curriculum.weeks.length}`);
    }

    // Validate activities
    if (curriculum.activities.length !== 260) {
      errors.push(`Expected 260 activities (52 weeks × 5 days), got ${curriculum.activities.length}`);
    }

    // Validate week numbering
    const weekNumbers = curriculum.weeks.map(w => w.week_number).sort((a, b) => a - b);
    const expectedWeekNumbers = Array.from({length: 52}, (_, i) => i + 1);
    if (JSON.stringify(weekNumbers) !== JSON.stringify(expectedWeekNumbers)) {
      errors.push('Week numbers are not sequential 1-52');
    }

    // Validate activities per week
    const activitiesByWeek = curriculum.activities.reduce((acc, activity) => {
      const weekId = activity.week_id;
      if (weekId) {
        acc[weekId] = (acc[weekId] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const incorrectWeeks = Object.values(activitiesByWeek).filter(count => count !== 5);
    if (incorrectWeeks.length > 0) {
      errors.push(`Some weeks don't have exactly 5 activities`);
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export const curriculumGenerator = new CurriculumGenerator();