
export interface Intent {
  type: string;
  payload: any;
  locale: string;
}

export interface IntentResult {
  action: string;
  params: Record<string, any>;
  responseText?: string;
  requireTTS?: boolean;
}

export interface ParentalPolicy {
  sessionLimitMin: number;
  dailyLimitMin: number;
  ageBand: string;
  sensitivity: 'low' | 'medium' | 'high';
  sharing: 'private' | 'family' | 'public';
}

export interface ProgressDTO {
  id: string;
  childId: string;
  activityId: string;
  completed: boolean;
  score?: number;
  timeSpent: number;
  createdAt: Date;
}

export interface ActivityDTO {
  id: string;
  title: string;
  description: string;
  ageRange: string;
  difficulty: number;
  duration: number;
  type: string;
  content: any;
}

export interface PatchDTO {
  id: string;
  name: string;
  description: string;
  xp: number;
  earned: boolean;
  earnedAt?: Date;
}

export interface CharacterVariant {
  id: string;
  name: string;
  ageRange: string;
  localePhrases: Record<string, string[]>;
}
