# Phase 2: Conversational AI with Memory - Technical Blueprint
## Best-in-Class Implementation for Nomad Nurture Academy

### Project Overview
Build a production-ready conversational AI system with persistent memory, leveraging research insights from Khan Academy's Khanmigo, BYJU'S WIZ AI Suite, and emerging homeschool platform patterns. This system will provide Socratic tutoring, context-aware guidance, and family-visible learning continuity.

## Research-Informed Design Principles

### 1. Socratic Tutoring with Guardrails (Khan Academy Pattern)
- **No Direct Answers**: Guide through questioning, not solution-giving
- **Context Grounding**: Anchor responses to current activity/exercise state
- **Scaffolded Hints**: Progressive hint system building reasoning skills
- **Curriculum Alignment**: Tie all responses to vetted educational content

### 2. Adaptive Practice (BYJU'S BADRI Pattern)
- **Error Classification**: Distinguish conceptual gaps vs. "silly mistakes"
- **Dynamic Difficulty**: Adjust practice based on performance patterns
- **Personalized Examples**: Use child's interests and cultural context
- **Spaced Repetition**: Schedule review based on forgetting curves

### 3. Memory Beyond Sessions (Market Gap Opportunity)
- **Persistent Learning Profile**: Skills, interests, misconceptions across sessions
- **Family-Visible Insights**: Parent dashboard showing learning patterns
- **Worldschooling Context**: Location-aware cultural examples and offline modes
- **Executive Function Coaching**: Help with planning, organization, reflection

## Replit-Optimized Architecture

### Directory Structure
```
nomad-nurture-academy/
├── .replit                          # Replit configuration
├── replit.nix                       # Nix environment setup
├── package.json                     # Dependencies
├── next.config.js                   # Next.js configuration
├── 
├── /api                            # API Routes
│   ├── /conversations
│   │   ├── start.ts                # Initialize conversation session
│   │   ├── message.ts              # Process conversational turns
│   │   ├── context.ts              # Get activity context
│   │   └── end.ts                  # Close session with summary
│   ├── /memory
│   │   ├── profile.ts              # Get/update learning profile
│   │   ├── skills.ts               # Skills mastery tracking
│   │   └── insights.ts             # Generate family insights
│   ├── /content
│   │   ├── curriculum.ts           # RAG pipeline for content
│   │   ├── generate.ts             # Dynamic practice generation
│   │   └── validate.ts             # Content safety validation
│   └── /monitoring
│       ├── engagement.ts           # Real-time learning analytics
│       ├── interventions.ts        # Suggested teaching actions
│       └── integrity.ts            # Academic integrity checks
│
├── /components                     # React Components
│   ├── /conversation
│   │   ├── ConversationInterface.tsx
│   │   ├── TutoringOrchestrator.tsx
│   │   ├── SocraticPrompts.tsx
│   │   └── ContextDisplay.tsx
│   ├── /memory
│   │   ├── LearningProfileCard.tsx
│   │   ├── SkillsProgress.tsx
│   │   └── InterestsTags.tsx
│   └── /monitoring
│       ├── ParentDashboard.tsx
│       ├── EngagementMetrics.tsx
│       └── InterventionAlerts.tsx
│
├── /lib                           # Core Services
│   ├── /memory
│   │   ├── LearningMemoryService.ts
│   │   ├── SkillsGraph.ts
│   │   └── PersonalizationEngine.ts
│   ├── /conversation
│   │   ├── TutoringOrchestrator.ts
│   │   ├── SocraticPolicies.ts
│   │   └── ContextRetrieval.ts
│   ├── /content
│   │   ├── RAGPipeline.ts
│   │   ├── ContentValidator.ts
│   │   └── PracticeGenerator.ts
│   └── /monitoring
│       ├── EngagementAnalytics.ts
│       ├── InterventionEngine.ts
│       └── IntegrityMonitor.ts
│
├── /database                      # Database Schemas
│   ├── /migrations
│   │   ├── 002_conversation_system.sql
│   │   ├── 003_memory_system.sql
│   │   └── 004_monitoring_system.sql
│   └── /seeds
│       ├── curriculum_content.sql
│       └── tutoring_policies.sql
│
├── /types                         # TypeScript Definitions
│   ├── conversation.ts
│   ├── memory.ts
│   ├── curriculum.ts
│   └── monitoring.ts
│
└── /utils                         # Utilities
    ├── /ai
    │   ├── openai-client.ts
    │   ├── prompt-templates.ts
    │   └── response-validators.ts
    ├── /safety
    │   ├── content-filters.ts
    │   ├── age-appropriate-checks.ts
    │   └── privacy-protection.ts
    └── /worldschooling
        ├── location-context.ts
        ├── cultural-examples.ts
        └── offline-sync.ts
```

## Core Database Schema

### Conversation System Tables
```sql
-- Conversation Sessions with Memory Context
CREATE TABLE conversation_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id) ON DELETE CASCADE,
  activity_id VARCHAR(100), -- Current activity context
  ai_companion_name VARCHAR(50) NOT NULL,
  
  -- Session context
  session_type VARCHAR(20) DEFAULT 'tutoring', -- tutoring, practice, exploration, assessment
  learning_objectives TEXT[], -- What we're trying to achieve
  current_skill_focus VARCHAR(100), -- Primary skill being practiced
  difficulty_level INTEGER DEFAULT 1, -- 1-5 adaptive difficulty
  
  -- Conversation state
  turn_count INTEGER DEFAULT 0,
  last_turn_at TIMESTAMP DEFAULT NOW(),
  conversation_summary TEXT, -- Running summary of key points
  
  -- Memory integration
  retrieved_memories JSONB DEFAULT '{}', -- What memories were used this session
  new_insights JSONB DEFAULT '{}', -- What we learned about the child
  
  -- Location context (worldschooling)
  current_location VARCHAR(100), -- City/country for cultural examples
  timezone VARCHAR(50),
  offline_mode BOOLEAN DEFAULT false,
  
  -- Session outcome
  session_status VARCHAR(20) DEFAULT 'active', -- active, completed, abandoned
  engagement_score DECIMAL(3,2), -- 0-1 engagement rating
  learning_progress JSONB DEFAULT '{}', -- Skills practiced and outcomes
  
  started_at TIMESTAMP DEFAULT NOW(),
  ended_at TIMESTAMP,
  
  -- Indexes for performance
  INDEX idx_conversation_child_active ON conversation_sessions(child_id, session_status),
  INDEX idx_conversation_activity ON conversation_sessions(activity_id, started_at)
);

-- Individual Conversation Turns
CREATE TABLE conversation_turns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES conversation_sessions(id) ON DELETE CASCADE,
  turn_number INTEGER NOT NULL,
  
  -- Turn content (redacted for privacy)
  user_intent VARCHAR(50), -- question_asked, help_requested, concept_expressed, etc.
  user_message_summary TEXT, -- Redacted summary, no personal info
  assistant_response_type VARCHAR(50), -- socratic_question, hint, explanation, encouragement
  assistant_message_summary TEXT, -- Summary of response given
  
  -- Tutoring behavior
  socratic_technique_used VARCHAR(50), -- questioning, scaffolding, reflection, analogy
  hint_level INTEGER, -- 0 = no hint, 1-5 = increasing directness
  gave_direct_answer BOOLEAN DEFAULT false, -- Track policy violations
  
  -- Learning analysis
  misconception_detected VARCHAR(100), -- Specific learning gap identified
  skill_demonstrated VARCHAR(100), -- Skill child showed mastery of
  error_type VARCHAR(50), -- conceptual, procedural, careless, communication
  confidence_level VARCHAR(20), -- high, medium, low (detected from language)
  
  -- Context used
  curriculum_content_referenced JSONB, -- What content was retrieved
  memory_elements_used JSONB, -- What memories informed response
  cultural_context_applied VARCHAR(100), -- Location-specific examples used
  
  -- Engagement metrics
  response_time_seconds INTEGER, -- How long child took to respond
  help_requested BOOLEAN DEFAULT false,
  off_topic_detected BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  -- Index for session retrieval
  INDEX idx_turns_session ON conversation_turns(session_id, turn_number)
);

-- Content Grounding (RAG System)
CREATE TABLE curriculum_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type VARCHAR(50), -- activity, explanation, example, assessment
  subject_area VARCHAR(50), -- mathematics, nutrition, culture, science
  age_band VARCHAR(20), -- little_2_4, junior_5_7, tech_savvy_8_12
  
  -- Content identification
  activity_id VARCHAR(100),
  skill_tags TEXT[], -- Specific skills this content addresses
  learning_objectives TEXT[],
  standards_alignment JSONB, -- AU/UK/US standards mapping
  
  -- Content for RAG
  title VARCHAR(200),
  content_text TEXT, -- Main content for retrieval
  examples JSONB, -- Cultural examples and variations
  common_misconceptions TEXT[],
  scaffolding_hints TEXT[], -- Progressive hint sequence
  
  -- Metadata
  difficulty_level INTEGER, -- 1-5
  estimated_duration_minutes INTEGER,
  requires_adult_supervision BOOLEAN DEFAULT false,
  offline_available BOOLEAN DEFAULT true,
  
  -- Cultural adaptations
  cultural_contexts JSONB, -- Location-specific variations
  language_variations JSONB, -- Multi-language support
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  -- Full-text search index
  INDEX idx_content_search ON curriculum_content USING gin(to_tsvector('english', content_text)),
  INDEX idx_content_skills ON curriculum_content USING gin(skill_tags),
  INDEX idx_content_age_subject ON curriculum_content(age_band, subject_area)
);

-- Skills Mastery Graph
CREATE TABLE skills_mastery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id) ON DELETE CASCADE,
  skill_id VARCHAR(100) NOT NULL, -- Hierarchical skill identifier
  skill_name VARCHAR(200),
  skill_category VARCHAR(50), -- mathematics, literacy, science, etc.
  
  -- Mastery tracking
  current_level INTEGER DEFAULT 1, -- 1-5 mastery levels
  evidence_count INTEGER DEFAULT 0, -- How many times demonstrated
  last_practiced_at TIMESTAMP,
  first_encountered_at TIMESTAMP DEFAULT NOW(),
  
  -- Learning trajectory
  learning_velocity DECIMAL(3,2) DEFAULT 0.0, -- Rate of improvement
  struggle_indicators JSONB DEFAULT '[]', -- Common errors/misconceptions
  breakthrough_moments JSONB DEFAULT '[]', -- When understanding clicked
  
  -- Prerequisite tracking
  prerequisite_skills TEXT[], -- Skills needed before this one
  dependent_skills TEXT[], -- Skills this enables
  
  -- Spaced repetition
  last_review_at TIMESTAMP,
  next_review_due TIMESTAMP,
  review_interval_days INTEGER DEFAULT 1,
  successful_reviews INTEGER DEFAULT 0,
  
  -- Context
  cultural_examples_used JSONB DEFAULT '[]', -- Location-specific examples that worked
  preferred_modalities TEXT[], -- visual, auditory, kinesthetic, etc.
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(child_id, skill_id),
  INDEX idx_skills_child_category ON skills_mastery(child_id, skill_category),
  INDEX idx_skills_review_due ON skills_mastery(next_review_due) WHERE next_review_due IS NOT NULL
);

-- Real-time Engagement Monitoring
CREATE TABLE engagement_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id) ON DELETE CASCADE,
  session_id UUID REFERENCES conversation_sessions(id) ON DELETE CASCADE,
  
  -- Event classification
  event_type VARCHAR(50), -- engagement, disengagement, confusion, breakthrough, frustration
  event_severity VARCHAR(20), -- low, medium, high, critical
  
  -- Detection indicators
  response_time_seconds INTEGER,
  message_length INTEGER,
  help_requests_count INTEGER,
  off_topic_attempts INTEGER,
  positive_indicators JSONB, -- Excitement words, understanding expressions
  negative_indicators JSONB, -- Confusion words, frustration signals
  
  -- AI confidence in detection
  detection_confidence DECIMAL(3,2), -- 0-1 confidence in event classification
  detection_method VARCHAR(50), -- response_time, language_analysis, pattern_matching
  
  -- Suggested interventions
  suggested_actions JSONB, -- What parent/teacher should consider doing
  intervention_urgency VARCHAR(20), -- immediate, soon, monitor, none
  
  -- Location context
  current_location VARCHAR(100),
  time_of_day VARCHAR(20), -- morning, afternoon, evening
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_engagement_child_time ON engagement_events(child_id, created_at DESC),
  INDEX idx_engagement_urgency ON engagement_events(intervention_urgency, created_at) 
    WHERE intervention_urgency IN ('immediate', 'soon')
);
```

## Core API Implementation

### 1. Conversation Orchestrator API
```typescript
// api/conversations/message.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { TutoringOrchestrator } from '@/lib/conversation/TutoringOrchestrator';
import { LearningMemoryService } from '@/lib/memory/LearningMemoryService';
import { ContentSafetyProcessor } from '@/utils/safety/content-filters';
import { EngagementAnalytics } from '@/lib/monitoring/EngagementAnalytics';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const {
      sessionId,
      userMessage,
      activityId,
      currentLocation,
      responseStartTime
    } = req.body;

    // 1. Safety and Privacy Processing
    const safetyResult = await ContentSafetyProcessor.processMessage(userMessage, {
      childAge: await getChildAge(sessionId),
      sessionId
    });

    if (safetyResult.safetyScore < 0.8) {
      await handleSafetyEvent(sessionId, safetyResult);
      return res.status(200).json({
        response: "I want to make sure we're having a safe conversation. Let's focus on learning together!",
        responseType: 'safety_redirect',
        safetyHandled: true
      });
    }

    // 2. Retrieve Learning Memory and Context
    const memoryService = new LearningMemoryService();
    const learningProfile = await memoryService.getProfileForSession(sessionId);
    const activityContext = await getActivityContext(activityId);
    
    // 3. Context-Aware Response Generation
    const orchestrator = new TutoringOrchestrator({
      learningProfile,
      activityContext,
      currentLocation,
      safetyLevel: 'child_friendly'
    });

    const conversationTurn = await orchestrator.processTurn({
      userIntent: safetyResult.extractedIntent,
      userMessageSummary: safetyResult.redactedSummary,
      sessionId,
      turnNumber: await getNextTurnNumber(sessionId)
    });

    // 4. Update Learning Memory
    await memoryService.updateFromConversation(sessionId, {
      skillsDemonstrated: conversationTurn.skillsObserved,
      misconceptionsDetected: conversationTurn.misconceptionsFound,
      interestsExpressed: conversationTurn.interestsShown,
      engagementLevel: conversationTurn.engagementScore
    });

    // 5. Real-time Engagement Monitoring
    const responseTime = responseStartTime ? Date.now() - responseStartTime : null;
    await EngagementAnalytics.recordTurn(sessionId, {
      responseTimeMs: responseTime,
      helpRequested: conversationTurn.helpRequested,
      confusionDetected: conversationTurn.confusionIndicators.length > 0,
      breakthroughMoment: conversationTurn.breakthroughDetected
    });

    // 6. Store Conversation Turn (Privacy-Safe)
    await storeConversationTurn(sessionId, {
      turnNumber: conversationTurn.turnNumber,
      userIntent: safetyResult.extractedIntent,
      userMessageSummary: safetyResult.redactedSummary,
      assistantResponseType: conversationTurn.responseType,
      assistantMessageSummary: generateResponseSummary(conversationTurn.response),
      socraticTechniqueUsed: conversationTurn.tutoringMethod,
      hintLevel: conversationTurn.hintLevel,
      skillsDemonstrated: conversationTurn.skillsObserved,
      misconceptionsDetected: conversationTurn.misconceptionsFound,
      curriculumContentReferenced: conversationTurn.contentUsed,
      culturalContextApplied: conversationTurn.culturalExamples,
      responseTimeSeconds: responseTime ? Math.round(responseTime / 1000) : null
    });

    // 7. Check for Intervention Triggers
    const interventionCheck = await checkForInterventions(sessionId, conversationTurn);

    res.status(200).json({
      response: conversationTurn.response,
      responseType: conversationTurn.responseType,
      hintLevel: conversationTurn.hintLevel,
      skillsFocused: conversationTurn.skillsObserved,
      culturalContext: conversationTurn.culturalExamples,
      encouragementLevel: conversationTurn.encouragementScore,
      interventionSuggested: interventionCheck.needed,
      interventionDetails: interventionCheck.details,
      sessionContinues: true
    });

  } catch (error) {
    console.error('Conversation processing error:', error);
    
    // Graceful fallback response
    res.status(200).json({
      response: "I'm having a small technical hiccup. Can you tell me what you're working on again?",
      responseType: 'error_recovery',
      sessionContinues: true
    });
  }
}

// Helper Functions
async function getChildAge(sessionId: string): Promise<number> {
  // Retrieve child age from session/profile
  // Implementation depends on your session management
}

async function getActivityContext(activityId: string) {
  // Retrieve current activity context for grounding
  return await prisma.curriculumContent.findFirst({
    where: { activityId },
    include: {
      learningObjectives: true,
      skillTags: true,
      scaffoldingHints: true,
      culturalContexts: true
    }
  });
}

async function getNextTurnNumber(sessionId: string): Promise<number> {
  const lastTurn = await prisma.conversationTurns.findFirst({
    where: { sessionId },
    orderBy: { turnNumber: 'desc' }
  });
  return (lastTurn?.turnNumber || 0) + 1;
}

async function handleSafetyEvent(sessionId: string, safetyResult: any) {
  // Log safety event and notify parent if necessary
  await prisma.engagementEvents.create({
    data: {
      sessionId,
      eventType: 'safety_concern',
      eventSeverity: safetyResult.safetyScore < 0.5 ? 'high' : 'medium',
      detectionConfidence: 0.9,
      detectionMethod: 'content_safety_filter',
      suggestedActions: {
        parentNotification: true,
        sessionReview: true
      },
      interventionUrgency: safetyResult.safetyScore < 0.5 ? 'immediate' : 'soon'
    }
  });
}
```

### 2. Tutoring Orchestrator Service
```typescript
// lib/conversation/TutoringOrchestrator.ts
import { OpenAI } from 'openai';
import { SocraticPolicies } from './SocraticPolicies';
import { ContextRetrieval } from './ContextRetrieval';
import { PersonalizationEngine } from '../memory/PersonalizationEngine';

export interface TutoringOrchestoratorConfig {
  learningProfile: LearningProfile;
  activityContext: ActivityContext;
  currentLocation?: string;
  safetyLevel: 'child_friendly' | 'teen_appropriate';
}

export interface ConversationTurn {
  turnNumber: number;
  response: string;
  responseType: 'socratic_question' | 'hint' | 'explanation' | 'encouragement' | 'redirect';
  tutoringMethod: 'questioning' | 'scaffolding' | 'reflection' | 'analogy' | 'example';
  hintLevel: number; // 0-5, where 5 is most direct
  skillsObserved: string[];
  misconceptionsFound: string[];
  interestsShown: string[];
  breakthroughDetected: boolean;
  confusionIndicators: string[];
  helpRequested: boolean;
  contentUsed: any[];
  culturalExamples: string[];
  engagementScore: number; // 0-1
  encouragementScore: number; // 0-1
}

export class TutoringOrchestrator {
  private openai: OpenAI;
  private policies: SocraticPolicies;
  private contextRetrieval: ContextRetrieval;
  private personalization: PersonalizationEngine;
  private config: TutoringOrchestoratorConfig;

  constructor(config: TutoringOrchestoratorConfig) {
    this.config = config;
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    this.policies = new SocraticPolicies(config.safetyLevel);
    this.contextRetrieval = new ContextRetrieval();
    this.personalization = new PersonalizationEngine(config.learningProfile);
  }

  async processTurn(turnData: {
    userIntent: string;
    userMessageSummary: string;
    sessionId: string;
    turnNumber: number;
  }): Promise<ConversationTurn> {

    // 1. Analyze User Intent and Learning State
    const intentAnalysis = await this.analyzeUserIntent(turnData.userMessageSummary);
    const learningState = await this.assessLearningState(turnData.sessionId, intentAnalysis);

    // 2. Retrieve Relevant Context
    const contextData = await this.contextRetrieval.getRelevantContext({
      activityId: this.config.activityContext.id,
      skillsFocused: learningState.currentSkills,
      misconceptionsDetected: learningState.misconceptions,
      culturalLocation: this.config.currentLocation
    });

    // 3. Apply Socratic Policies
    const tutoringStrategy = await this.policies.selectTutoringStrategy({
      userIntent: intentAnalysis.primaryIntent,
      learningState,
      previousHintLevel: learningState.lastHintLevel,
      mistakeCount: learningState.consecutiveMistakes
    });

    // 4. Personalize Response
    const personalizedContext = await this.personalization.adaptContext({
      baseContext: contextData,
      childInterests: this.config.learningProfile.interests,
      culturalBackground: this.config.learningProfile.culturalContext,
      currentLocation: this.config.currentLocation,
      learningStyle: this.config.learningProfile.preferredModalities
    });

    // 5. Generate AI Response
    const aiResponse = await this.generateResponse({
      strategy: tutoringStrategy,
      context: personalizedContext,
      intentAnalysis,
      learningState
    });

    // 6. Validate and Enhance Response
    const validatedResponse = await this.policies.validateResponse(aiResponse);
    const enhancedResponse = await this.addEncouragement(validatedResponse, learningState);

    // 7. Extract Learning Insights
    const learningInsights = await this.extractLearningInsights(
      turnData.userMessageSummary,
      enhancedResponse,
      learningState
    );

    return {
      turnNumber: turnData.turnNumber,
      response: enhancedResponse.text,
      responseType: enhancedResponse.type,
      tutoringMethod: tutoringStrategy.method,
      hintLevel: tutoringStrategy.hintLevel,
      skillsObserved: learningInsights.skillsDemonstrated,
      misconceptionsFound: learningInsights.misconceptionsDetected,
      interestsShown: learningInsights.interestsExpressed,
      breakthroughDetected: learningInsights.breakthroughMoment,
      confusionIndicators: learningInsights.confusionSigns,
      helpRequested: intentAnalysis.helpRequested,
      contentUsed: contextData.curriculumReferences,
      culturalExamples: personalizedContext.culturalExamples,
      engagementScore: learningInsights.engagementLevel,
      encouragementScore: enhancedResponse.encouragementLevel
    };
  }

  private async analyzeUserIntent(userMessage: string) {
    const prompt = `
    Analyze this child's message and identify their learning intent:
    
    Message: "${userMessage}"
    
    Classify the primary intent:
    - question_asked: Child is asking for information
    - help_requested: Child explicitly needs help
    - concept_expressed: Child is explaining their understanding
    - answer_attempted: Child is trying to solve something
    - confusion_expressed: Child is confused or stuck
    - interest_shown: Child is excited about a topic
    - off_topic: Message is not related to learning
    
    Also identify:
    - Confidence level (high/medium/low)
    - Specific skills being discussed
    - Any misconceptions revealed
    - Emotional state indicators
    
    Respond in JSON format.
    `;

    const response = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      max_tokens: 300
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  }

  private async generateResponse({
    strategy,
    context,
    intentAnalysis,
    learningState
  }: any) {
    
    const companionName = this.config.learningProfile.aiCompanionName;
    const childAge = this.config.learningProfile.childAge;
    const personality = this.config.learningProfile.aiPersonalityType;

    const systemPrompt = `
    You are ${companionName}, a ${personality} AI learning companion for a ${childAge}-year-old child.

    CORE PRINCIPLES:
    - NEVER give direct answers - always guide through questions
    - Use age-appropriate language for ${childAge}-year-olds
    - Build on the child's interests: ${this.config.learningProfile.interests.join(', ')}
    - Current activity: ${this.config.activityContext.title}
    - Learning objectives: ${this.config.activityContext.learningObjectives.join(', ')}

    TUTORING STRATEGY: ${strategy.method}
    - Hint level: ${strategy.hintLevel}/5 (1=minimal guidance, 5=very direct guidance)
    - Focus on: ${learningState.currentSkills.join(', ')}
    
    AVAILABLE CONTEXT:
    ${JSON.stringify(context.curriculumContent, null, 2)}
    
    CULTURAL EXAMPLES TO USE:
    ${context.culturalExamples.join(', ')}
    
    CHILD'S CURRENT STATE:
    - Intent: ${intentAnalysis.primaryIntent}
    - Confidence: ${intentAnalysis.confidenceLevel}
    - Previous mistakes: ${learningState.misconceptions.join(', ')}
    
    Respond with a ${strategy.method} approach that helps the child discover the answer themselves.
    Keep responses to 1-2 sentences maximum for this age group.
    Use encouraging language and the child's name occasionally.
    Reference their interests when possible.
    `;

    const response = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Child says: "${intentAnalysis.userMessage}"` }
      ],
      temperature: 0.7,
      max_tokens: 150
    });

    return {
      text: response.choices[0].message.content,
      type: strategy.responseType,
      method: strategy.method
    };
  }

  private async extractLearningInsights(userMessage: string, aiResponse: any, learningState: any) {
    // Use AI to analyze what the child demonstrated in this turn
    const analysisPrompt = `
    Analyze this learning interaction:
    
    Child said: "${userMessage}"
    AI responded with: "${aiResponse.text}"
    Current learning focus: ${learningState.currentSkills.join(', ')}
    
    Extract:
    1. Skills the child demonstrated mastery of
    2. New misconceptions revealed
    3. Interests or excitement expressed
    4. Signs of breakthrough understanding
    5. Confusion or struggle indicators
    6. Overall engagement level (0-1)
    
    Respond in JSON format with arrays for each category.
    `;

    const analysis = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: analysisPrompt }],
      temperature: 0.3,
      max_tokens: 300
    });

    return JSON.parse(analysis.choices[0].message.content || '{}');
  }
}
```

### 3. Learning Memory Service
```typescript
// lib/memory/LearningMemoryService.ts
import { prisma } from '@/lib/prisma';

export interface LearningProfile {
  childId: string;
  aiCompanionName: string;
  childAge: number;
  aiPersonalityType: string;
  interests: string[];
  skillsMastery: SkillMastery[];
  recentMisconceptions: string[];
  culturalContext: string;
  preferredModalities: string[];
  currentLearningGoals: LearningGoal[];
}

export interface SkillMastery {
  skillId: string;
  skillName: string;
  currentLevel: number; // 1-5
  evidenceCount: number;
  lastPracticed: Date;
  strugglingAreas: string[];
  breakthroughMoments: BreakthroughMoment[];
  nextReviewDue: Date;
}

export class LearningMemoryService {
  
  async getProfileForSession(sessionId: string): Promise<LearningProfile> {
    // Get child ID from session
    const session = await prisma.conversationSessions.findUnique({
      where: { id: sessionId },
      include: {
        child: {
          include: {
            learningProfile: true
          }
        }
      }
    });

    if (!session) {
      throw new Error('Session not found');
    }

    // Get skills mastery
    const skillsMastery = await prisma.skillsMastery.findMany({
      where: { childId: session.childId },
      orderBy: { lastPracticed: 'desc' }
    });

    // Get recent misconceptions (last 30 days)
    const recentMisconceptions = await this.getRecentMisconceptions(session.childId, 30);

    // Get current learning goals
    const learningGoals = await this.getCurrentLearningGoals(session.childId);

    return {
      childId: session.childId,
      aiCompanionName: session.aiCompanionName,
      childAge: session.child.age,
      aiPersonalityType: session.child.learningProfile.aiPersonalityType,
      interests: session.child.learningProfile.interests as string[],
      skillsMastery: skillsMastery.map(this.mapSkillMastery),
      recentMisconceptions,
      culturalContext: session.currentLocation || 'global',
      preferredModalities: session.child.learningProfile.preferredModalities || ['visual', 'auditory'],
      currentLearningGoals: learningGoals
    };
  }

  async updateFromConversation(sessionId: string, insights: {
    skillsDemonstrated: string[];
    misconceptionsDetected: string[];
    interestsExpressed: string[];
    engagementLevel: number;
  }) {
    const session = await prisma.conversationSessions.findUnique({
      where: { id: sessionId }
    });

    if (!session) return;

    // Update skills mastery
    for (const skill of insights.skillsDemonstrated) {
      await this.updateSkillMastery(session.childId, skill, {
        evidenceType: 'conversation_demonstration',
        confidenceLevel: insights.engagementLevel,
        sessionId
      });
    }

    // Record new misconceptions
    for (const misconception of insights.misconceptionsDetected) {
      await this.recordMisconception(session.childId, misconception, sessionId);
    }

    // Update interests
    if (insights.interestsExpressed.length > 0) {
      await this.updateInterests(session.childId, insights.interestsExpressed);
    }

    // Update learning velocity and patterns
    await this.updateLearningPatterns(session.childId, {
      engagementLevel: insights.engagementLevel,
      skillsWorkedOn: insights.skillsDemonstrated.length,
      helpNeeded: insights.misconceptionsDetected.length > 0
    });
  }

  private async updateSkillMastery(childId: string, skillId: string, evidence: {
    evidenceType: string;
    confidenceLevel: number;
    sessionId: string;
  }) {
    const existing = await prisma.skillsMastery.findUnique({
      where: {
        childId_skillId: { childId, skillId }
      }
    });

    if (existing) {
      // Update existing skill
      const newEvidenceCount = existing.evidenceCount + 1;
      const improvementRate = this.calculateImprovementRate(
        existing.currentLevel,
        evidence.confidenceLevel,
        existing.evidenceCount
      );

      const newLevel = Math.min(5, Math.floor(
        existing.currentLevel + (improvementRate * evidence.confidenceLevel)
      ));

      await prisma.skillsMastery.update({
        where: { id: existing.id },
        data: {
          evidenceCount: newEvidenceCount,
          currentLevel: newLevel,
          lastPracticed: new Date(),
          learningVelocity: improvementRate,
          // Update spaced repetition schedule
          nextReviewDue: this.calculateNextReview(newLevel, newEvidenceCount),
          successfulReviews: evidence.confidenceLevel > 0.7 ? 
            existing.successfulReviews + 1 : existing.successfulReviews
        }
      });
    } else {
      // Create new skill entry
      await prisma.skillsMastery.create({
        data: {
          childId,
          skillId,
          skillName: await this.getSkillName(skillId),
          skillCategory: await this.getSkillCategory(skillId),
          currentLevel: Math.max(1, Math.floor(evidence.confidenceLevel * 3)),
          evidenceCount: 1,
          lastPracticed: new Date(),
          firstEncountered: new Date(),
          learningVelocity: 0.1,
          nextReviewDue: this.calculateNextReview(1, 1),
          reviewIntervalDays: 1,
          successfulReviews: evidence.confidenceLevel > 0.7 ? 1 : 0
        }
      });
    }
  }

  private async recordMisconception(childId: string, misconception: string, sessionId: string) {
    // Add misconception to skill struggle indicators
    const skillId = await this.identifySkillFromMisconception(misconception);
    
    if (skillId) {
      const skill = await prisma.skillsMastery.findUnique({
        where: { childId_skillId: { childId, skillId } }
      });

      if (skill) {
        const updatedStruggles = [...(skill.struggleIndicators as string[]), misconception];
        
        await prisma.skillsMastery.update({
          where: { id: skill.id },
          data: {
            struggleIndicators: updatedStruggles.slice(-5) // Keep last 5 struggles
          }
        });
      }
    }

    // Record for parent insights
    await this.recordLearningEvent(childId, {
      eventType: 'misconception_detected',
      details: misconception,
      sessionId,
      skillAffected: skillId
    });
  }

  private calculateNextReview(currentLevel: number, evidenceCount: number): Date {
    // Spaced repetition algorithm
    const baseInterval = Math.pow(2, currentLevel - 1); // 1, 2, 4, 8, 16 days
    const evidence_adjustment = Math.min(evidenceCount / 5, 1.5); // Cap at 1.5x
    const finalInterval = Math.floor(baseInterval * evidence_adjustment);
    
    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + finalInterval);
    return nextReview;
  }

  async getSkillsNeedingReview(childId: string): Promise<SkillMastery[]> {
    const due = await prisma.skillsMastery.findMany({
      where: {
        childId,
        nextReviewDue: {
          lte: new Date()
        }
      },
      orderBy: { nextReviewDue: 'asc' }
    });

    return due.map(this.mapSkillMastery);
  }

  async generateFamilyInsights(childId: string, days: number = 7) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    // Get recent activity
    const recentSessions = await prisma.conversationSessions.findMany({
      where: {
        childId,
        startedAt: { gte: since }
      },
      include: {
        turns: true
      }
    });

    // Analyze learning patterns
    const insights = {
      totalLearningTime: this.calculateTotalTime(recentSessions),
      skillsWorkedOn: await this.getSkillsWorkedOn(childId, since),
      breakthroughMoments: await this.getBreakthroughMoments(childId, since),
      challengingAreas: await this.getChallengingAreas(childId, since),
      engagementTrends: await this.getEngagementTrends(childId, since),
      culturalInterests: await this.getCulturalInterests(childId, since),
      recommendedNextSteps: await this.generateRecommendations(childId)
    };

    return insights;
  }

  private mapSkillMastery(skill: any): SkillMastery {
    return {
      skillId: skill.skillId,
      skillName: skill.skillName,
      currentLevel: skill.currentLevel,
      evidenceCount: skill.evidenceCount,
      lastPracticed: skill.lastPracticedAt,
      strugglingAreas: skill.struggleIndicators as string[],
      breakthroughMoments: skill.breakthroughMoments as BreakthroughMoment[],
      nextReviewDue: skill.nextReviewDue
    };
  }
}
```

## Deployment Configuration for Replit

### Environment Setup (.replit)
```toml
[nix]
channel = "stable-22_11"

[deployment]
run = ["sh", "-c", "npm run build && npm start"]
deploymentTarget = "autoscale"

[packager]
language = "nodejs"

[packager.features]
enabledForHosting = false
packageSearch = true
guessImports = true

[languages.javascript]
pattern = "**/{*.js,*.jsx,*.ts,*.tsx,*.json}"

[languages.javascript.languageServer]
start = "typescript-language-server --stdio"

[env]
DATABASE_URL = "${REPLIT_DB_URL}"
OPENAI_API_KEY = "${OPENAI_API_KEY}"
NEXTAUTH_SECRET = "${NEXTAUTH_SECRET}"
NEXTAUTH_URL = "${REPLIT_URL}"
```

### Dependencies (package.json)
```json
{
  "name": "nomad-nurture-academy",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:migrate": "prisma migrate dev",
    "db:generate": "prisma generate",
    "db:seed": "tsx database/seeds/seed.ts"
  },
  "dependencies": {
    "next": "14.0.4",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "typescript": "5.3.3",
    "prisma": "5.7.1",
    "@prisma/client": "5.7.1",
    "next-auth": "4.24.5",
    "openai": "4.24.1",
    "@vercel/postgres": "0.5.1",
    "zod": "3.22.4",
    "uuid": "9.0.1",
    "@types/uuid": "9.0.7",
    "lodash": "4.17.21",
    "@types/lodash": "4.14.202"
  },
  "devDependencies": {
    "@types/node": "20.10.5",
    "@types/react": "18.2.45",
    "@types/react-dom": "18.2.18",
    "eslint": "8.56.0",
    "eslint-config-next": "14.0.4",
    "tsx": "4.6.2"
  }
}
```

### Database Migration Commands
```bash
# Initialize Prisma
npx prisma init

# Run migrations
npx prisma migrate dev --name init

# Generate client
npx prisma generate

# Seed curriculum content
npm run db:seed
```

## Implementation Priority

### Phase 1: Core Infrastructure ✅
- Database schema and migrations
- Basic API routes
- Safety and privacy systems

### Phase 2A: Conversation Engine (Immediate)
1. **TutoringOrchestrator** with Socratic policies
2. **Basic memory integration** (skills, interests)
3. **Content grounding** (RAG pipeline)
4. **Safety validation** and age-appropriate responses

### Phase 2B: Advanced Memory (Next)
1. **Skills mastery tracking** with spaced repetition
2. **Misconception detection** and remediation
3. **Cultural context adaptation** for worldschooling
4. **Family insights dashboard**

### Phase 2C: Monitoring & Analytics (Final)
1. **Real-time engagement monitoring**
2. **Intervention suggestions** for parents
3. **Learning analytics** and progress tracking
4. **Academic integrity** monitoring

This technical blueprint provides a production-ready foundation for conversational AI with memory that matches or exceeds the capabilities of Khan Academy's Khanmigo while adding unique worldschooling-focused features like cultural context adaptation and family-visible learning continuity.

Ready to start implementation? The modular design allows you to build and test each service independently!