
# Nomad Nurture Academy

## Overview

Nomad Nurture Academy is a worldschooling educational platform designed for families with children aged 2-12 who travel while learning. The application provides a comprehensive learning management system with gamified learning experiences, offline capabilities, and community features.

## Recent Changes

### November 12, 2025: OpenAI Realtime API Voice System NOW WORKING ✅
- **FIXED critical WebSocket race condition** that prevented voice from functioning
  - Frontend: Added readyState polling before sending messages in RealtimeVoiceClient
  - Backend: Implemented message queue to buffer messages until OpenAI connection ready
  - Race condition: WebSocket `onopen` fires before `readyState === OPEN`, causing send failures
- **End-to-end testing confirms voice works** across all activities and dashboard
  - No more "Failed to execute 'send' on WebSocket: Still in CONNECTING state" errors
  - Server logs show proper message queuing → flushing → session creation
  - Voice initializes successfully on multiple pages without errors
- **100% OpenAI Realtime API coverage** - natural voice interactions now fully functional
- Architect-reviewed and approved, all tests passing

### November 12, 2025: Legacy Voice System Cleanup Complete ✅
- **Removed ALL legacy voice code** per MVP audit recommendations
- **Deleted audioCleanup.ts** - legacy file with browser speechSynthesis fallback (no longer needed)
- **Removed /uk-voice endpoint** from ai-voice-routes.js - deprecated legacy TTS endpoint
- **Updated VoiceInteractionWidget** to use VoiceManager exclusively:
  - All voice functionality now through OpenAI Realtime API
  - Removed non-functional voice selection dropdown
  - Removed voice speed slider
  - Simplified to personality selection only
  - Proper event handling and cleanup via VoiceManager
- All voice interactions (activities + dashboards) now use consistent VoiceManager system
- Architect-reviewed and approved with no security issues or regressions

### October 20, 2025: Voice System Initialization Fix ✅
- **Fixed "Voice interactions are currently unavailable" error** that prevented voice from working
- **Resolved race condition in VoiceManager initialization**
  - VoiceManager now sets adapter immediately before async connection completes
  - Lazy connection approach allows activities to use voice without blocking on initialization
  - Added `ensureReady()` method for explicit initialization waiting when needed
- **Implemented robust connection retry logic** with exponential backoff
  - CloudSpeechAdapter retries failed connections up to 3 times (1s, 2s, 4s delays)
  - Connection promise properly cleared in all code paths to prevent stale state
  - Handles both initial connection failures and mid-session reconnects
  - Connection promise cleared on disconnect/error events to allow fresh reconnection attempts
- **Improved error handling and state management**
  - Fixed connection promise state leakage that blocked reconnection after failures
  - Added connection state tracking (`isConnected` flag and `connectionPromise`)
  - Proper cleanup on disconnect ensures voice can recover from network issues
- Voice system now resilient to transient network issues and slow initial connections
- Architect-reviewed and approved for production readiness

### October 17, 2025: OpenAI Realtime API Voice Migration Complete ✅
- **Migrated ALL activities from legacy TTS to OpenAI Realtime API** for natural, streaming voice interactions
  - Climate Change Researcher, Animal Safari Count, African Pattern Explorer now use VoiceManager
  - All activities support freemium and authenticated users via secure WebSocket proxy
- **Removed all browser speechSynthesis fallbacks** - completely eliminated robotic computer voices
- **Implemented secure WebSocket proxy** on backend (server/routes/realtime-proxy.ts) to handle OpenAI authentication
  - Prevents API key exposure to frontend
  - Supports both authenticated users and freemium sessions
  - Session-based connection management with proper cleanup
- **Fixed critical WebSocket message handling bug** in RealtimeVoiceClient
  - Now correctly distinguishes binary (audio) frames from text (JSON) control messages
  - Eliminated "Failed to parse message" JSON errors on binary data
- **Child-optimized voice selection** for ages 2-4, 5-7, 8-12 with age-appropriate instructions
- **Resolved OpenAI API key permissions issue**
  - Initial API key lacked Realtime API access (gpt-4o-realtime-preview model)
  - Added comprehensive WebSocket logging to diagnose connection issues
  - User updated API key with proper Realtime API permissions
  - **Verified working**: WebSocket connects successfully, audio streaming operational
- Voice quality significantly improved with real-time audio streaming

### October 14, 2025: Child Onboarding Field Mismatch Fix ✅
- **Fixed critical onboarding completion bug** that prevented users from accessing the app
- Resolved field name mismatch between API response (`childId`) and frontend expectation (`id`)
- Updated PostSubscriptionOnboarding.tsx to correctly read `childId` from `/api/onboarding/complete` response
- Users can now successfully complete onboarding and access the child learning interface

### September 11, 2025: Curriculum Import System Complete ✅
- **Successfully resolved major curriculum data blocker**
- Fixed critical Drizzle ORM schema mapping issues (snake_case database columns)
- Implemented comprehensive content import system with debug logging
- **Database Population Complete**: 18 modules, 48 activities, 12 assessments, 14 achievements
- All age groups (2-4, 5-7, 8-12) curriculum content successfully imported
- Assessment import system working with proper ID generation and error handling

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Repository Structure (Simplified for Replit)
```
/client (React frontend)
/server (Express backend) 
/shared (types/schemas)
```

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with playful modern color palette
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management with optimistic updates

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Database ORM**: Drizzle ORM with type-safe database operations
- **API Design**: RESTful API with role-based access control
- **Session Management**: Express sessions with PostgreSQL store
- **Authentication**: Integration with Replit Auth using OpenID Connect

### Database Design
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **Schema Structure**: 
  - User management with role-based access (parent/child)
  - Child profiles linked to parent accounts
  - Learning modules with subject categorization
  - Progress tracking and achievement systems

### Authentication & Authorization
- **Authentication Provider**: Replit Auth with OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions for persistence
- **Access Control**: Role-based permissions separating parent and child access
- **Child Safety**: COPPA/GDPR compliant design with parental controls

### Offline Strategy (Simplified)
- **Strategy**: Cache essential app shell and current learning module
- **Storage**: localStorage with sync queue for progress data
- **Sync**: Auto-sync when internet connection is restored

## External Dependencies

### Database & Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting
- **Replit Platform**: Development and deployment environment with integrated authentication

### Slack Integration
- **Slack Bot Token**: Required for posting messages to channels
- **Channel-Specific Routing**: Different notification types route to specific channels
  - **Contact Forms** → `#contact-us-form` channel
  - **Support Tickets** → `#support-tickets` channel
  - **General Notifications** → Default channel (email captures, subscriptions, etc.)

#### Required Environment Variables:
- `SLACK_BOT_TOKEN`: Main Slack bot token for API access
- `SLACK_CHANNEL_ID`: Default channel ID for general notifications
- `SLACK_CONTACT_CHANNEL_ID`: Channel ID for contact form business inquiries
- `SLACK_SUPPORT_CHANNEL_ID`: Channel ID for customer support tickets

#### Slack Channel Setup:
1. **#contact-us-form**: Business inquiries from the contact form with company details, inquiry types, and contact preferences
2. **#support-tickets**: Customer support tickets with priority levels, categories, user subscription tiers, and interactive buttons for ticket management

## Development Workflow

### Stage 1: Marketing Website + Waitlist
- Simple landing page with waitlist capture
- Analytics tracking for validation
- Target: 50+ confirmed signups

### Stage 2: Core MVP
- Parent dashboard for progress tracking
- Child learning interface
- Basic progress tracking and achievements
- Target: End-to-end user flow working

## Tech Stack

### Frontend
- React + TypeScript with Vite
- Tailwind CSS + shadcn/ui
- Wouter (routing)
- TanStack Query (server state)
- React Hook Form + Zod (forms)

### Backend
- Node.js + Express
- Drizzle ORM + PostgreSQL (Neon)
- Replit Auth (OpenID Connect)
- express-session with PG store

### Deployment
- Single Replit deployment
- Environment-based configuration
- Built-in Replit deployment tools
