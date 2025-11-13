# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Nomad Nurture Academy is a worldschooling educational platform for families with children aged 2-12 who travel while learning. The application is a full-stack TypeScript monorepo deployed on Replit with Express backend, React frontend, and PostgreSQL database.

## Development Commands

```bash
# Development (hot reload with Vite + tsx)
npm run dev

# Production build (frontend + backend bundling)
npm run build

# Production server
npm start

# Type checking
npm run check

# Database schema push (Drizzle migrations)
npm run db:push
```

## Architecture Overview

### Monorepo Structure
- `/client` - React frontend with Vite build
- `/server` - Express backend with modular routes
- `/shared` - Shared TypeScript types and Drizzle schema
- `/tests` - Vitest integration tests

### Path Aliases
Both Vite and TypeScript are configured with:
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets/*` → `attached_assets/*`

### Frontend Stack
- **Routing**: Wouter (lightweight, not React Router)
- **UI**: Shadcn/ui components (Radix UI primitives + Tailwind)
- **State**: TanStack Query for server state with optimistic updates
- **Forms**: React Hook Form + Zod validation
- **Build**: Vite with `dist/public` output

### Backend Stack
- **Server**: Express on Node.js (single port 5000 serves API + frontend)
- **Database**: Drizzle ORM with PostgreSQL (Neon serverless)
- **Auth**: Replit Auth via OpenID Connect (`server/replitAuth.ts`)
- **Sessions**: Express sessions with PostgreSQL store
- **WebSocket**: Native `ws` library for realtime features

### Database Schema Location
**Critical**: All database tables are defined in `shared/schema.ts` using Drizzle ORM. This is the single source of truth for:
- Table definitions
- Relationships (foreign keys)
- Validation schemas (via drizzle-zod)
- TypeScript types for database entities

Key tables: `users`, `children`, `learningModules`, `activities`, `assessments`, `progressTracking`, `achievements`, `userSubscriptions`

**Important**: Database columns use `snake_case` but TypeScript objects use `camelCase`. Drizzle handles mapping automatically.

## Critical Systems

### Voice Interaction System (OpenAI Realtime API)
**Status**: Fully migrated from legacy browser TTS to OpenAI Realtime API (October-November 2025).

**Architecture**:
1. **Frontend** (`client/src/voice/`):
   - `VoiceManager.ts` - Singleton manager with lazy initialization pattern
   - `RealtimeVoiceClient.ts` - WebSocket client with race condition safeguards
   - `adapters/CloudSpeechAdapter.ts` - Adapter pattern for OpenAI integration

2. **Backend** (`server/routes/realtime-proxy.ts`):
   - Secure WebSocket proxy to hide OpenAI API keys
   - Session-based connection management
   - Message queue to buffer messages until OpenAI connection ready

3. **Critical Race Condition Fix** (November 12, 2025):
   - Frontend: Added `readyState` polling before WebSocket send operations
   - Backend: Implemented message buffering/flushing system
   - Issue: WebSocket `onopen` fires before `readyState === OPEN`
   - Solution: Poll readyState explicitly + backend message queue

**Usage Pattern**:
```typescript
// Activities should use VoiceManager directly
import { voiceManager } from '@/voice/VoiceManager';

// Lazy initialization - connects on first use
await voiceManager.speak(text, personality);

// VoiceManager.ensureReady() forces connection if needed
```

**Key Files**:
- Voice routes: `server/routes/realtime-proxy.ts`, `server/routes/ai-voice-routes.js`
- Frontend integration: `client/src/components/voice/VoiceInteractionWidget.tsx`
- Activities: `client/src/pages/activities/` (all use VoiceManager)

### Authentication & Authorization
- **Provider**: Replit Auth (OpenID Connect) via `setupAuth()` in `server/replitAuth.ts`
- **Middleware**: `isAuthenticated()` for route protection
- **User ID**: Retrieved via `getUserId(req)` helper
- **Role-based**: Users have roles (`parent`/`child`) with separate dashboards
- **Child Safety**: COPPA/GDPR compliant with parental controls

### Subscription System
- **Billing**: Stripe integration (`server/routes/stripe.ts`)
- **Tiers**: Freemium, Essential, Global Citizen (from `shared/subscription-types.ts`)
- **Middleware**: `requireActiveSubscription()`, `requireGlobalCitizenPlan()` in `server/middleware/subscription-guard.ts`
- **Feature Gates**: `FeatureGate.tsx` component for conditional UI rendering

### API Route Organization
Routes are split into modular files in `server/routes/` and registered in `server/routes.ts`:
- `admin.ts` - Admin dashboard
- `child-profiles.ts` - Child management
- `curriculum.ts` - Learning modules/activities
- `stripe.ts` - Subscription billing
- `realtime-proxy.ts` - Voice WebSocket proxy
- `consent.ts` - COPPA/GDPR compliance
- Many more domain-specific routes

### Session Management
- Express sessions with `connect-pg-simple` (PostgreSQL-backed)
- Session configuration in `server/routes.ts`
- Cookie-based session authentication (no JWT)

## Development Workflow

### Running Tests
```bash
# Run all Vitest tests
npm test

# Watch mode
npm test -- --watch

# Specific test file
npm test tests/api-endpoints.test.ts
```

**Test Configuration**: Tests target `http://localhost:5000` (Express server, not Vite dev server) per `vitest.config.ts`.

### Database Workflow
1. Modify schema in `shared/schema.ts`
2. Run `npm run db:push` to apply changes to PostgreSQL
3. Drizzle generates types automatically

**No manual migrations** - Drizzle Kit handles schema sync.

### Deployment (Replit)
- **Dev**: `npm run dev` serves on localhost:5000 via Vite HMR
- **Prod**: `npm run build` → `npm start` serves static files from `dist/public`
- **Config**: `.replit` file defines build and run commands
- **Port**: Always port 5000 (only non-firewalled port)

## Important Patterns

### WebSocket Integration
The app uses native `ws` library (not Socket.io). WebSocket servers are created in `server/routes.ts` and attached to HTTP server:
```typescript
const server = createServer();
const wss = new WebSocketServer({ server });
app.use('/api/realtime', realtimeProxyRoutes);
```

### Error Handling
Global error handler in `server/index.ts` catches all Express errors and returns JSON responses.

### Frontend Routing
Wouter uses pattern matching:
```typescript
<Route path="/child/:childId/dashboard" component={ChildDashboard} />
```

### Type Safety
- Shared types in `shared/types.ts` and `shared/schema.ts`
- Zod schemas for runtime validation (often co-located with Drizzle schemas)
- Drizzle-zod integration for automatic schema generation

## External Dependencies

### Required Environment Variables
- `DATABASE_URL` - Neon PostgreSQL connection string
- `OPENAI_API_KEY` - Required for Realtime API voice features (must have gpt-4o-realtime-preview access)
- `STRIPE_SECRET_KEY` - Stripe API key for subscriptions
- `REPLIT_AUTH_*` - Auto-configured by Replit for authentication
- Slack tokens (optional): `SLACK_BOT_TOKEN`, `SLACK_CHANNEL_ID`, `SLACK_CONTACT_CHANNEL_ID`, `SLACK_SUPPORT_CHANNEL_ID`

### Key Integrations
- **Neon Database**: Serverless PostgreSQL hosting
- **Stripe**: Subscription billing and payment processing
- **OpenAI**: Realtime API for voice interactions
- **Slack**: Optional notifications for contact forms and support tickets
- **Replit Auth**: Authentication provider (auto-configured)

## Known Issues & Resolutions

### Voice System (Resolved)
**Issue**: "Failed to execute 'send' on WebSocket: Still in CONNECTING state"
**Resolution**: Race condition fixed November 12, 2025 with readyState polling + message queue (see Voice Interaction System section above)

### Database Schema
**Issue**: Field name mismatches (e.g., API returns `childId` but frontend expects `id`)
**Resolution**: Always check `shared/schema.ts` for canonical field names. Fixed in `PostSubscriptionOnboarding.tsx` (October 14, 2025).

### Test BASE_URL
**Issue**: Tests were targeting Vite dev server (port 5173) instead of Express API
**Resolution**: Fixed in `vitest.config.ts` to use `BASE_URL: 'http://localhost:5000'`

## Code Quality Notes
- The codebase uses TypeScript strict mode
- ESM modules throughout (`.ts` extensions allowed in imports)
- Path aliases (`@/`, `@shared/`) are configured in `vite.config.ts`, `tsconfig.json`, and `vitest.config.ts`
- No build step for backend in dev mode (tsx handles TypeScript directly)
