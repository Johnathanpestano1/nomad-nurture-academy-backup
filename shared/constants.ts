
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

export type IntentType = typeof INTENTS[keyof typeof INTENTS];
export type RoleType = typeof ROLES[keyof typeof ROLES];
export type PolicyType = typeof POLICIES[keyof typeof POLICIES];
export type AgeBandType = keyof typeof AGE_BANDS;
