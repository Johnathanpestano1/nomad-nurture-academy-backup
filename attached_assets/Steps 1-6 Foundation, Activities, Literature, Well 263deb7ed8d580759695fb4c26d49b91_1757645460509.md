# Steps 1-6: Foundation, Activities, Literature, Wellbeing, Learning Flow & QA

*Execute each step sequentially in Replit Agent*

---

## STEP 1: Advanced Parent Command Center & Offline Architecture

`*Build comprehensive parent control system using Nomad Nurture Academy's tech stack# TECH STACK REQUIREMENTS:# - Frontend: React + TypeScript with Vite build tool# - UI Components: Shadcn/ui built on Radix UI primitives with Tailwind CSS styling# - Backend: Node.js + Express.js server# - Database: Drizzle ORM with PostgreSQL (Neon serverless hosting)# - Authentication: Replit Auth with OpenID Connect integration# - Sessions: Express sessions with PostgreSQL store# - Routing: Wouter for lightweight client-side routing# - State Management: TanStack Query for server state with optimistic updates*

echo "🚀 Setting up Nomad Nurture Academy Core Platform..."

*# Initialize project structure*
npm create vite@latest nomad-nurture-academy -- --template react-ts
cd nomad-nurture-academy

*# Install core dependencies*
npm install \
  @openai/realtime-api-beta \
  drizzle-orm @neondatabase/serverless \
  express express-session connect-pg-simple \
  wouter @tanstack/react-query \
  @radix-ui/react-accordion @radix-ui/react-alert-dialog @radix-ui/react-avatar \
  @radix-ui/react-button @radix-ui/react-card @radix-ui/react-checkbox \
  @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-input \
  @radix-ui/react-label @radix-ui/react-popover @radix-ui/react-progress \
  @radix-ui/react-select @radix-ui/react-separator @radix-ui/react-switch \
  @radix-ui/react-textarea @radix-ui/react-toast @radix-ui/react-tooltip \
  tailwindcss @tailwindcss/forms @tailwindcss/typography \
  class-variance-authority clsx tailwind-merge lucide-react \
  openid-client passport passport-openidconnect \
  helmet cors compression winston \
  zod date-fns react-hot-toast

*# Install development dependencies*
npm install -D \
  @types/node @types/react @types/react-dom @types/express @types/express-session \
  drizzle-kit tailwindcss postcss autoprefixer \
  @vitejs/plugin-react typescript \
  vitest @vitest/ui @testing-library/react @testing-library/jest-dom \
  concurrently tsx

*# Setup project structure*
mkdir -p src/{components,hooks,lib,pages,server,types,scripts}
mkdir -p src/server/{routes,middleware,schema,services}
mkdir -p src/components/{ui,features,layout}
mkdir -p public/icons

*# Configure package.json scripts*
npm pkg set scripts.dev="concurrently \"npm run dev:server\" \"npm run dev:client\""
npm pkg set scripts.dev:client="vite"
npm pkg set scripts.dev:server="tsx watch src/server/index.ts"
npm pkg set scripts.build="npm run build:client && npm run build:server"
npm pkg set scripts.build:client="vite build"
npm pkg set scripts.build:server="tsc -p tsconfig.server.json"
npm pkg set scripts.start="node dist/server/index.js"
npm pkg set scripts.migrate="drizzle-kit push:pg"
npm pkg set scripts.seed="tsx src/scripts/seed.ts"
npm pkg set scripts.test="vitest"

echo "✅ Core dependencies installed"`

**DATABASE SCHEMA (using Drizzle ORM):**

`typescript*// src/server/schema/families.ts*
import { pgTable, uuid, text, integer, timestamp, date, jsonb, boolean } from 'drizzle-orm/pg-core';

export const families = pgTable('families', {
  id: uuid('id').defaultRandom().primaryKey(),
  parentId: text('parent_id').notNull(), *// from Replit Auth*
  familyName: text('family_name').notNull(),
  learningPhilosophy: text('learning_philosophy'), *// Traditional/Exploratory/Balanced*
  realWorldPriority: integer('real_world_priority'), *// 1-5 scale*
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

export const children = pgTable('children', {
  id: uuid('id').defaultRandom().primaryKey(),
  familyId: uuid('family_id').references(() => families.id),
  name: text('name').notNull(),
  birthDate: date('birth_date'),
  learningStyle: text('learning_style'), *// visual/auditory/kinesthetic/reading*
  screenTimeLimit: integer('screen_time_limit_minutes'),
  wellbeingSettings: jsonb('wellbeing_settings'), *// affirmations, quotes toggles*
  createdAt: timestamp('created_at').defaultNow()
});

export const learningSessions = pgTable('learning_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  sessionData: jsonb('session_data'), *// offline activities, progress*
  syncStatus: text('sync_status').default('pending'), *// pending/synced/failed*
  createdAt: timestamp('created_at').defaultNow()
});`

**PARENT DASHBOARD CONTROLS:**

- Create granular toggles for daily affirmations, quotes, screen-free activities, and AI voice interactions
- Add "Screen Time Guardian" with daily/weekly limits that gracefully transition to offline-only mode
- Build "Family Learning Philosophy" settings: Traditional/Structured, Exploratory/Unschooling, Balanced/Mixed
- Include "Real-World Priority" slider: High (favors offline activities), Medium (balanced), Low (screen-friendly)
- Store all preferences in PostgreSQL using Drizzle ORM with proper parent/child relationship tables

**REPLIT-OPTIMIZED OFFLINE ARCHITECTURE:**

- Implement service worker caching optimized for Replit's deployment constraints
- Use localStorage with TanStack Query's offline mutations for essential progress tracking
- Create simplified sync queue that works within Replit's single-deployment architecture
- Enable "Destination Mode": Pre-cache location-specific content using PostgreSQL queries
- Build sync mechanism using Express.js endpoints with proper session management

**REPLIT AUTH INTEGRATION:**

- Implement Replit Auth OpenID Connect flow for parent accounts
- Create family setup wizard during first-time authentication
- Build role-based access control separating parent/child interfaces
- Ensure COPPA compliance with parental verification through Replit Auth

Test: Verify ALL features work within Replit deployment constraints with proper PostgreSQL session persistence.

---

## STEP 2: Revolutionary Screen-Free Activity Engine

`*Create intelligent screen-free learning generator using Nomad Nurture Academy architecture*`

**BACKEND API STRUCTURE (Express.js + Drizzle ORM):**

`typescript*// src/server/schema/activities.ts*
export const activities = pgTable('activities', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  ageGroup: text('age_group'), *// 2-4, 5-7, 8-10, 11-12*
  subject: text('subject'), *// math, science, literature, etc.*
  materials: jsonb('materials'), *// required supplies array*
  instructions: jsonb('instructions'), *// step-by-step array*
  learningObjectives: jsonb('learning_objectives'),
  locationTypes: jsonb('location_types'), *// indoor, outdoor, hotel, etc.*
  duration: integer('duration_minutes'),
  difficulty: integer('difficulty'), *// 1-5*
  gamificationElements: jsonb('gamification_elements'), *// badges, points, streaks*
  createdAt: timestamp('created_at').defaultNow()
});

export const activityCompletions = pgTable('activity_completions', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  activityId: uuid('activity_id').references(() => activities.id),
  completedAt: timestamp('completed_at').defaultNow(),
  photos: jsonb('photos'), *// base64 or file URLs*
  reflections: text('reflections'),
  parentRating: integer('parent_rating'), *// 1-5*
  timeSpent: integer('time_spent_minutes'),
  badgesEarned: jsonb('badges_earned'),
  pointsEarned: integer('points_earned').default(0)
});

export const achievements = pgTable('achievements', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  achievementType: text('achievement_type'), *// badge, streak, milestone*
  name: text('name').notNull(),
  description: text('description'),
  iconUrl: text('icon_url'),
  earnedAt: timestamp('earned_at').defaultNow(),
  ageGroup: text('age_group') *// for age-appropriate celebrations*
});`

**TRAVEL-OPTIMIZED CURRICULUM-AWARE ACTIVITY GENERATOR:**

- Build AI system using Express.js API endpoints that creates 5+ unique activities daily
- Current learning topics adapted for travel constraints and opportunities:
    - Ancient Rome: Create portable Roman coin rubbings, sketch Roman architecture, numerals scavenger hunt
    - Ecosystems: Document local plants/animals with phone camera, nature collection in travel container
    - Math: Use local currency for problems, measure landmarks, calculate travel distances
    - Geography: Hand-drawn local maps, transportation navigation, cultural comparison journals
    - Science: Hotel bathroom water experiments, weather tracking, rock/shell classification
- Store activity preferences and completions in PostgreSQL for personalized recommendations

**AGE-APPROPRIATE GAMIFICATION ELEMENTS:**

- Ages 2-4: Sticker badges, simple celebrations, parent-assisted photo evidence
- Ages 5-7: Explorer badges, streak counters, voice celebrations
- Ages 8-10: Challenge levels, skill trees, collaborative family missions
- Ages 11-12: Achievement portfolios, peer sharing, real-world impact tracking

**API ENDPOINTS (Express.js):**

`javascript*// GET /api/activities/generate// POST /api/activities/complete// GET /api/activities/child/:childId// PUT /api/activities/:id/rating// GET /api/achievements/:childId// POST /api/achievements/award*`

Test: Generate 100+ unique activities with proper database storage and React component rendering.

---

## STEP 3: Literature-Driven Learning & Assessment Revolution

`*Transform reading into interactive experiences using the established tech stack*`

**DATABASE SCHEMA EXTENSIONS (Drizzle ORM):**

`typescript*// src/server/schema/books.ts*
export const books = pgTable('books', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  author: text('author').notNull(),
  isbn: text('isbn'),
  ageGroup: text('age_group'),
  subjects: jsonb('subjects'), *// array of related curriculum topics*
  description: text('description'),
  comprehensionQuestions: jsonb('comprehension_questions'),
  gamificationRewards: jsonb('gamification_rewards'), *// reading badges, points*
  createdAt: timestamp('created_at').defaultNow()
});

export const readingSessions = pgTable('reading_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  bookId: uuid('book_id').references(() => books.id),
  pagesRead: integer('pages_read'),
  sessionNotes: text('session_notes'),
  comprehensionScore: integer('comprehension_score'),
  vocabularyWords: jsonb('vocabulary_words'),
  readingStreak: integer('reading_streak').default(0),
  createdAt: timestamp('created_at').defaultNow()
});`

**CREATIVE ASSESSMENT SYSTEM:**

- Replace traditional quizzes with "Show What You Know" challenges:
    - Draw scenes with photo upload using React components
    - Build inspired creations with documentation
    - Act out scenes with video recording capabilities
    - Write character letters stored in PostgreSQL
- Generate printable "Book Adventure Packets" using React-PDF
- Include "Family Discussion Starters" with conversation tracking

**AGE-SPECIFIC READING GAMIFICATION:**

- Ages 2-4: Picture book badges, story retelling rewards
- Ages 5-7: Reading streak tracking, character badges
- Ages 8-10: Book series completion rewards, author explorer badges
- Ages 11-12: Literary analysis achievements, book review publishing

Test: Process 50+ books with full database integration and React component functionality.

---

## STEP 4: Emotional Intelligence & Daily Wellbeing System

`*Build emotional intelligence features integrated with Nomad Nurture Academy architecture*`

**DATABASE SCHEMA (Drizzle ORM):**

`typescript*// src/server/schema/wellbeing.ts*
export const moodCheckins = pgTable('mood_checkins', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  mood: text('mood').notNull(), *// happy, sad, excited, tired, etc.*
  energy: integer('energy'), *// 1-5 scale*
  notes: text('notes'),
  checkinTime: timestamp('checkin_time').defaultNow(),
  streakDay: integer('streak_day').default(1) *// for daily check-in streaks*
});

export const affirmations = pgTable('affirmations', {
  id: uuid('id').defaultRandom().primaryKey(),
  content: text('content').notNull(),
  ageGroup: text('age_group'),
  category: text('category'), *// confidence, gratitude, learning, etc.*
  isCustom: boolean('is_custom').default(false),
  familyId: uuid('family_id').references(() => families.id),
  gamificationLevel: integer('gamification_level') *// 1=simple, 5=complex*
});

export const wellbeingActivities = pgTable('wellbeing_activities', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  activityType: text('activity_type'), *// affirmation, reflection, mindfulness*
  content: jsonb('content'),
  completedAt: timestamp('completed_at').defaultNow(),
  mood_before: text('mood_before'),
  mood_after: text('mood_after'),
  wellnessPoints: integer('wellness_points').default(0)
});`

**AGE-APPROPRIATE WELLBEING GAMIFICATION:**

- Ages 2-4: Feeling faces, simple emotion badges, parent-guided celebrations
- Ages 5-7: Mood tracking streaks, gratitude collection badges
- Ages 8-10: Emotional growth trees, empathy challenge completions
- Ages 11-12: Mindfulness achievements, peer support badges, reflection portfolios

Test: Ensure all wellbeing features integrate seamlessly with Replit Auth and PostgreSQL storage.

---

## STEP 5: Real-World Priority Learning Flow

`bash*# Design adaptive learning flow using Nomad Nurture Academy's React + Express architecture*`

**BACKEND FLOW MANAGEMENT (Express.js):**

`typescript*// src/server/schema/flows.ts*
export const learningFlows = pgTable('learning_flows', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  flowDate: date('flow_date'),
  plannedActivities: jsonb('planned_activities'),
  actualActivities: jsonb('actual_activities'),
  screenTimeMinutes: integer('screen_time_minutes'),
  offlineTimeMinutes: integer('offline_time_minutes'),
  moodStart: text('mood_start'),
  moodEnd: text('mood_end'),
  effectiveness: integer('effectiveness'), *// 1-5 rating*
  flowRewards: jsonb('flow_rewards') *// badges earned during flow*
});

export const screenTimeSessions = pgTable('screen_time_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  startTime: timestamp('start_time').defaultNow(),
  endTime: timestamp('end_time'),
  activityType: text('activity_type'), *// lesson, assessment, creative*
  location: text('location'), *// for worldschooling context*
  balanceScore: integer('balance_score') *// screen vs offline balance*
});`

**ADAPTIVE LEARNING FLOW:**

- When screen time limits reached, automatically transition to "Explorer Mode"
- Generate "Real-World Learning Challenges" using location-based PostgreSQL queries
- Include "Screen Break Suggestions" with timer integration using React hooks
- Add "Nature Learning Prompts" with photo documentation capabilities

**GAMIFIED BALANCE SYSTEM:**

- Ages 2-4: Simple on/off screen indicators, outdoor adventure stickers
- Ages 5-7: Balance meters, explorer mode badges, family mission completions
- Ages 8-10: Learning flow optimization challenges, real-world streak tracking
- Ages 11-12: Balance analytics dashboards, peer comparison features

Test: Verify system handles transitions within Replit deployment constraints and maintains data integrity.

---

## STEP 6: Implementation Excellence & Quality Assurance

`bash*# Ensure world-class implementation within Nomad Nurture Academy's specific architecture*`

**REPLIT-SPECIFIC TESTING SUITE:**

- Test offline functionality using localStorage and service workers within Replit constraints
- Verify PostgreSQL connection pooling and session management under load
- Test Replit Auth integration across all user flows and edge cases
- Validate React components with proper TypeScript typing and error boundaries

**GAMIFICATION TESTING BY AGE GROUP:**

- Ages 2-4: Simple reward delivery, parent notification systems
- Ages 5-7: Badge progression, streak maintenance, voice celebrations
- Ages 8-10: Challenge completion tracking, peer interaction safety
- Ages 11-12: Portfolio integration, achievement sharing controls

**DATABASE OPTIMIZATION:**

`typescript*// Add proper indexes for performance*
export const childrenIndex = index('children_family_id_idx').on(children.familyId);
export const achievementsIndex = index('achievements_child_age_idx').on(
  achievements.childId, 
  achievements.ageGroup
);
export const activitiesAgeGroupIndex = index('activities_age_group_idx').on(activities.ageGroup);`

**DEPLOYMENT READINESS:**

- Configure proper environment variables for Replit deployment
- Set up database migrations using Drizzle Kit
- Implement health checks for both Express server and PostgreSQL connection
- Add proper logging and monitoring within Replit constraints

Test: Deploy complete system on Replit with full PostgreSQL integration and verify all features work within platform constraints.

---

## Environment Configuration

Create **`.env.example`**:

`text# Database
DATABASE_URL=postgresql://username:password@hostname:port/database

# OpenAI Realtime API
OPENAI_API_KEY=sk-...

# Replit Auth
REPLIT_CLIENT_ID=your_client_id
REPLIT_CLIENT_SECRET=your_client_secret
REPLIT_OIDC_ISSUER=https://replit.com

# Session
SESSION_SECRET=your_session_secret

# Environment
NODE_ENV=development
PORT=3000`

## Next Steps

After completing Steps 1-6, proceed to the AI Integration sequence (Steps 7-10) in the next file.