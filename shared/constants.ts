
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

export type IntentType = typeof INTENTS[keyof typeof INTENTS];
export type RoleType = typeof ROLES[keyof typeof ROLES];
export type PolicyType = typeof POLICIES[keyof typeof POLICIES];
