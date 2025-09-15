
export const INTENTS = {
  NAVIGATE: 'navigate',
  START_ACTIVITY: 'start_activity',
  PAUSE: 'pause',
  CHANGE_LANG: 'change_lang',
  TUTORING_QUERY: 'tutoring_query'
} as const;

export const ROLES = {
  PARENT: 'parent',
  CHILD: 'child',
  ADMIN: 'admin'
} as const;

export const PATCHES = {
  FIRST_STEPS: { id: 'first_steps', label: 'First Steps', xp: 10 },
  CREATIVE_SPARK: { id: 'creative_spark', label: 'Creative Spark', xp: 20 },
  NATURE_EXPLORER: { id: 'nature_explorer', label: 'Nature Explorer', xp: 15 },
  MATH_WIZARD: { id: 'math_wizard', label: 'Math Wizard', xp: 25 },
  GLOBAL_CITIZEN: { id: 'global_citizen', label: 'Global Citizen', xp: 30 }
} as const;

export const POLICIES = {
  TIME_LIMIT: 'timeLimit',
  AGE_BAND: 'ageBand',
  SENSITIVITY: 'sensitivity',
  SHARING: 'sharing'
} as const;

// Age band mapping for consistent content routing
export const AGE_BANDS = {
  toddler_2_4: 'toddler_2_4',
  junior_5_7: 'junior_5_7',
  tween_8_12: 'tween_8_12'
} as const;

export const AGE_BAND_DISPLAY = {
  toddler_2_4: 'Wee Explorers Journey (Ages 2-4)',
  junior_5_7: 'Junior Adventurers Quest (Ages 5-7)', 
  tween_8_12: 'Tween Discoveries Hub (Ages 8-12)'
} as const;

export const AGE_BAND_DESCRIPTIONS = {
  toddler_2_4: 'Playful learning through exploration and discovery',
  junior_5_7: 'Structured adventures building foundational skills',
  tween_8_12: 'Independent exploration and deeper understanding'
} as const;

// Utility function to get age band from age
export function getAgeBandFromAge(age: number): keyof typeof AGE_BANDS {
  if (age >= 2 && age <= 4) return 'toddler_2_4';
  if (age >= 5 && age <= 7) return 'junior_5_7';
  if (age >= 8 && age <= 12) return 'tween_8_12';
  // Default to toddler for ages outside range, but this should be handled with proper validation
  return 'toddler_2_4';
}

// Utility function to get representative age from age band
export function getRepresentativeAge(ageBand: keyof typeof AGE_BANDS): number {
  switch (ageBand) {
    case 'toddler_2_4': return 3;
    case 'junior_5_7': return 6;
    case 'tween_8_12': return 9;
    default: return 3;
  }
}

// Grade level mapping for enhanced curriculum targeting
export const GRADE_LEVELS = {
  'pre-k': { id: 'pre-k', label: 'Pre-K', ageRange: '2-4', curriculum: { AU: 'Early Years', UK: 'Early Years Foundation Stage', US: 'Pre-Kindergarten' }},
  'kindergarten': { id: 'kindergarten', label: 'Kindergarten', ageRange: '4-5', curriculum: { AU: 'Foundation', UK: 'Reception', US: 'Kindergarten' }},
  'grade-1': { id: 'grade-1', label: 'Grade 1', ageRange: '5-6', curriculum: { AU: 'Year 1', UK: 'Year 1', US: 'Grade 1' }},
  'grade-2': { id: 'grade-2', label: 'Grade 2', ageRange: '6-7', curriculum: { AU: 'Year 2', UK: 'Year 2', US: 'Grade 2' }},
  'grade-3': { id: 'grade-3', label: 'Grade 3', ageRange: '7-8', curriculum: { AU: 'Year 3', UK: 'Year 3', US: 'Grade 3' }},
  'grade-4': { id: 'grade-4', label: 'Grade 4', ageRange: '8-9', curriculum: { AU: 'Year 4', UK: 'Year 4', US: 'Grade 4' }},
  'grade-5': { id: 'grade-5', label: 'Grade 5', ageRange: '9-10', curriculum: { AU: 'Year 5', UK: 'Year 5', US: 'Grade 5' }},
  'grade-6': { id: 'grade-6', label: 'Grade 6', ageRange: '10-11', curriculum: { AU: 'Year 6', UK: 'Year 6', US: 'Grade 6' }},
  'grade-7': { id: 'grade-7', label: 'Grade 7+', ageRange: '11+', curriculum: { AU: 'Year 7+', UK: 'Year 7+', US: 'Grade 7+' }}
} as const;

export const CURRICULUM_SYSTEMS = {
  AU: 'Australian Curriculum (ACARA)',
  UK: 'UK National Curriculum', 
  US: 'US Common Core Standards'
} as const;

// Utility function to get grade level from age
export function getGradeLevelFromAge(age: number): keyof typeof GRADE_LEVELS {
  if (age >= 2 && age <= 4) return 'pre-k';
  if (age >= 4 && age <= 5) return 'kindergarten';
  if (age >= 5 && age <= 6) return 'grade-1';
  if (age >= 6 && age <= 7) return 'grade-2';
  if (age >= 7 && age <= 8) return 'grade-3';
  if (age >= 8 && age <= 9) return 'grade-4';
  if (age >= 9 && age <= 10) return 'grade-5';
  if (age >= 10 && age <= 11) return 'grade-6';
  if (age >= 11) return 'grade-7';
  // Default to pre-k for edge cases
  return 'pre-k';
}

// Utility function to get curriculum-specific grade label
export function getCurriculumGradeLabel(gradeLevel: keyof typeof GRADE_LEVELS, curriculum: keyof typeof CURRICULUM_SYSTEMS): string {
  return GRADE_LEVELS[gradeLevel].curriculum[curriculum] || GRADE_LEVELS[gradeLevel].label;
}

// Utility function to get grade levels for age band
export function getGradeLevelsForAgeBand(ageBand: keyof typeof AGE_BANDS): (keyof typeof GRADE_LEVELS)[] {
  switch (ageBand) {
    case 'toddler_2_4': return ['pre-k', 'kindergarten'];
    case 'junior_5_7': return ['kindergarten', 'grade-1', 'grade-2', 'grade-3'];
    case 'tween_8_12': return ['grade-3', 'grade-4', 'grade-5', 'grade-6', 'grade-7'];
    default: return ['pre-k'];
  }
}

export type IntentType = typeof INTENTS[keyof typeof INTENTS];
export type RoleType = typeof ROLES[keyof typeof ROLES];
export type PolicyType = typeof POLICIES[keyof typeof POLICIES];
export type AgeBandType = keyof typeof AGE_BANDS;
export type GradeLevelType = keyof typeof GRADE_LEVELS;
export type CurriculumSystemType = keyof typeof CURRICULUM_SYSTEMS;
