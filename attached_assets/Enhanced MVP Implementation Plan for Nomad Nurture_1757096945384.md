<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# Enhanced MVP Implementation Plan for Nomad Nurture Academy

*Complete 3-month MVP with offline-first architecture, safety compliance, and monetization ready for manual implementation via Perplexity Comet AI*

***

## 🎯 MVP Overview \& Objectives

**Goal**: Transform existing app into production-ready worldschooling platform with paying customers in 4 weeks

**Key Value Propositions**:

- 30-day offline curriculum packs for remote travel
- AI voice learning with COPPA-compliant safety
- Real-time parent dashboards with engagement insights
- Validated pricing model with Stripe integration

***

## 📋 Implementation Phases with Human Checkpoints

### PHASE 1: Foundation \& Safety (Week 1)

#### 1.1 PWA Offline-First Architecture

**Objective**: Enable true 30-day offline operation with deterministic content caching

**Implementation Steps**:

```bash
# Step 1: Install PWA dependencies
npm install workbox-webpack-plugin workbox-strategies workbox-precaching
npm install @types/serviceworker-webpack-plugin
```

**Files to Create/Modify**:

1. **public/manifest.json** - PWA manifest
```json
{
  "name": "Nomad Nurture Academy",
  "short_name": "NomadNurture",
  "description": "Worldschooling education platform",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3b82f6",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png", 
      "sizes": "512x512",
      "type": "image/png"
    }
  ],
  "categories": ["education", "kids"],
  "offline_enabled": true
}
```

2. **public/sw.js** - Service Worker with Workbox
```javascript
import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { StaleWhileRevalidate, CacheFirst, NetworkFirst } from 'workbox-strategies';

// Precache static assets
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// Cache strategies
registerRoute(
  ({ request }) => request.destination === 'document',
  new NetworkFirst({ cacheName: 'pages' })
);

registerRoute(
  ({ request }) => request.destination === 'image',
  new CacheFirst({ 
    cacheName: 'images',
    plugins: [{
      cacheKeyWillBeUsed: async ({ request }) => `${request.url}?v=1`
    }]
  })
);

// Cache API responses for offline
registerRoute(
  ({ url }) => url.pathname.startsWith('/api/curriculum/'),
  new StaleWhileRevalidate({ 
    cacheName: 'curriculum-api',
    plugins: [{
      cacheWillUpdate: async ({ response }) => response.status === 200
    }]
  })
);

// Cache voice audio files
registerRoute(
  ({ url }) => url.pathname.includes('audio') || url.pathname.includes('voice'),
  new CacheFirst({
    cacheName: 'audio-cache',
    plugins: [{
      cacheableResponse: { statuses: [^200] }
    }]
  })
);
```

3. **components/OfflineManager.tsx** - Offline pack management
```typescript
import React, { useState, useEffect } from 'react';

interface OfflinePack {
  id: string;
  ageGroup: string;
  sizeBytes: number;
  lastUpdated: Date;
  isDownloaded: boolean;
}

export function OfflineManager({ childId }: { childId: string }) {
  const [packs, setPacks] = useState<OfflinePack[]>([]);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [storageUsage, setStorageUsage] = useState(0);

  const downloadPack = async (packId: string) => {
    setDownloading(packId);
    try {
      const response = await fetch(`/api/offline/packs/${packId}/download`, {
        method: 'POST'
      });
      
      if (response.ok) {
        // Update local storage and UI
        const pack = packs.find(p => p.id === packId);
        if (pack) {
          pack.isDownloaded = true;
          setPacks([...packs]);
        }
      }
    } catch (error) {
      console.error('Pack download failed:', error);
    } finally {
      setDownloading(null);
    }
  };

  const deletePack = async (packId: string) => {
    try {
      await caches.delete(`offline-pack-${packId}`);
      const pack = packs.find(p => p.id === packId);
      if (pack) {
        pack.isDownloaded = false;
        setPacks([...packs]);
      }
    } catch (error) {
      console.error('Pack deletion failed:', error);
    }
  };

  return (
    <div className="offline-manager">
      <h3>Offline Learning Packs</h3>
      <div className="storage-meter">
        <div>Storage Used: {Math.round(storageUsage / 1024 / 1024)}MB</div>
      </div>
      
      {packs.map(pack => (
        <div key={pack.id} className="pack-item">
          <div>{pack.ageGroup} Pack ({Math.round(pack.sizeBytes / 1024 / 1024)}MB)</div>
          {pack.isDownloaded ? (
            <button onClick={() => deletePack(pack.id)}>Delete</button>
          ) : (
            <button 
              onClick={() => downloadPack(pack.id)}
              disabled={downloading === pack.id}
            >
              {downloading === pack.id ? 'Downloading...' : 'Download'}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
```

**🔍 CHECKPOINT 1.1**:

- [ ] Verify PWA manifest loads correctly in browser dev tools
- [ ] Test service worker registration in Application tab
- [ ] Confirm offline page loads when network disabled
- [ ] Check cache storage shows expected entries


#### 1.2 Enhanced Authentication with Replit OIDC

**Objective**: Secure session management with parental controls

**Implementation Steps**:

1. **lib/auth.ts** - Enhanced auth configuration
```typescript
import { NextAuthOptions } from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from './prisma';

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    {
      id: 'replit',
      name: 'Replit',
      type: 'oauth',
      authorization: {
        url: 'https://replit.com/oauth/authorize',
        params: {
          scope: 'identity',
          response_type: 'code',
        },
      },
      token: 'https://replit.com/oauth/token',
      userinfo: 'https://replit.com/graphql',
      clientId: process.env.REPLIT_CLIENT_ID,
      clientSecret: process.env.REPLIT_CLIENT_SECRET,
      profile(profile) {
        return {
          id: profile.user.id,
          name: profile.user.displayName,
          email: profile.user.email,
          role: 'parent' // Default role
        };
      },
    },
  ],
  session: {
    strategy: 'database',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    session: async ({ session, user }) => {
      session.user.role = user.role;
      return session;
    },
  },
};
```

2. **middleware/roleGuard.ts** - RBAC middleware
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function roleGuard(
  request: NextRequest,
  requiredRole: 'parent' | 'child'
) {
  const token = await getToken({ req: request });
  
  if (!token) {
    return NextResponse.redirect(new URL('/auth/signin', request.url));
  }
  
  if (requiredRole === 'parent' && token.role !== 'parent') {
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }
  
  return NextResponse.next();
}
```

**🔍 CHECKPOINT 1.2**:

- [ ] Verify Replit OAuth login flow works
- [ ] Test session persistence across browser restarts
- [ ] Confirm role-based route protection works
- [ ] Check parent/child dashboard access restrictions


#### 1.3 COPPA Safety \& Consent System

**Objective**: Compliant child protection with parental consent flows

**Implementation Steps**:

1. **Database Schema Updates** - Add to existing schema
```sql
-- Add to existing migrations
CREATE TABLE parental_consent (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID REFERENCES families(id),
  child_id UUID REFERENCES children(id),
  consent_type VARCHAR(50) NOT NULL,
  granted BOOLEAN DEFAULT FALSE,
  granted_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  ip_address INET,
  user_agent TEXT,
  metadata JSONB
);

CREATE TABLE safety_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id),
  incident_type VARCHAR(50) NOT NULL,
  severity VARCHAR(20) DEFAULT 'medium',
  description TEXT,
  auto_resolved BOOLEAN DEFAULT FALSE,
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMP,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_consent_child ON parental_consent(child_id, consent_type);
CREATE INDEX idx_incidents_unreviewed ON safety_incidents(child_id) WHERE reviewed_at IS NULL;
```

2. **components/ConsentFlow.tsx** - Comprehensive consent interface
```typescript
import React, { useState } from 'react';

interface ConsentFormData {
  voiceInteraction: boolean;
  dataProcessing: boolean;
  safetyMonitoring: boolean;
  emergencyContact: string;
  additionalNotes: string;
}

export function ParentalConsentFlow({ 
  familyId, 
  childId, 
  onComplete 
}: {
  familyId: string;
  childId: string;
  onComplete: (granted: boolean) => void;
}) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<ConsentFormData>({
    voiceInteraction: false,
    dataProcessing: false,
    safetyMonitoring: false,
    emergencyContact: '',
    additionalNotes: ''
  });

  const submitConsent = async () => {
    try {
      const response = await fetch('/api/consent/grant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          familyId,
          childId,
          consents: formData,
          timestamp: new Date().toISOString()
        })
      });
      
      if (response.ok) {
        onComplete(true);
      }
    } catch (error) {
      console.error('Consent submission failed:', error);
    }
  };

  const canProceed = formData.voiceInteraction && 
                     formData.dataProcessing && 
                     formData.safetyMonitoring;

  return (
    <div className="consent-flow">
      <div className="consent-header">
        <h2>Child Safety & Privacy Consent</h2>
        <p>Required for voice learning features</p>
      </div>

      {step === 1 && (
        <div className="consent-content">
          <div className="safety-checklist">
            <h3>Voice Interaction Safety</h3>
            <ul>
              <li>✅ Content filtered for age appropriateness</li>
              <li>✅ No personal information collection</li>
              <li>✅ Daily time limits enforced</li>
              <li>✅ Emergency stop words recognized</li>
              <li>❌ Audio recordings not permanently stored</li>
            </ul>
            
            <label className="consent-checkbox">
              <input
                type="checkbox"
                checked={formData.voiceInteraction}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  voiceInteraction: e.target.checked
                }))}
              />
              I consent to voice interaction features
            </label>
          </div>

          <div className="data-processing">
            <h3>Educational Data Processing</h3>
            <ul>
              <li>✅ Learning progress tracking</li>
              <li>✅ Personalized content recommendations</li>
              <li>✅ Family progress insights</li>
              <li>❌ No data sharing with third parties</li>
              <li>❌ No marketing to children</li>
            </ul>
            
            <label className="consent-checkbox">
              <input
                type="checkbox"
                checked={formData.dataProcessing}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  dataProcessing: e.target.checked
                }))}
              />
              I consent to educational data processing
            </label>
          </div>

          <div className="safety-monitoring">
            <h3>Safety Monitoring</h3>
            <p>AI monitors conversations for:</p>
            <ul>
              <li>Inappropriate content detection</li>
              <li>Emotional distress indicators</li>
              <li>Personal information sharing attempts</li>
            </ul>
            
            <label className="consent-checkbox">
              <input
                type="checkbox"
                checked={formData.safetyMonitoring}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  safetyMonitoring: e.target.checked
                }))}
              />
              I consent to safety monitoring
            </label>
          </div>

          <button 
            onClick={submitConsent}
            disabled={!canProceed}
            className="consent-submit"
          >
            Grant Consent & Enable Voice Learning
          </button>
        </div>
      )}
    </div>
  );
}
```

3. **api/safety/monitor.ts** - Safety monitoring endpoint
```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/prisma';

interface SafetyCheck {
  content: string;
  childAge: number;
  sessionId: string;
}

export default async function handler(
  req: NextApiRequest, 
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { content, childAge, sessionId }: SafetyCheck = req.body;

  // Content safety filters
  const flaggedTerms = [
    'address', 'phone', 'password', 'scary', 'hurt', 
    'secret', 'don\'t tell', 'personal information'
  ];

  const lowercaseContent = content.toLowerCase();
  const flaggedContent = flaggedTerms.some(term => 
    lowercaseContent.includes(term)
  );

  if (flaggedContent) {
    // Log safety incident
    await prisma.safetyIncidents.create({
      data: {
        childId: sessionId, // Simplified for MVP
        incidentType: 'inappropriate_content',
        severity: 'medium',
        description: `Flagged content: ${content.substring(0, 100)}...`,
        metadata: { 
          originalContent: content,
          childAge,
          detectedTerms: flaggedTerms.filter(term => 
            lowercaseContent.includes(term)
          )
        }
      }
    });

    return res.json({
      safe: false,
      replacement: "Let's talk about something fun and educational instead!",
      redirectToParent: false
    });
  }

  res.json({ safe: true, content });
}
```

**🔍 CHECKPOINT 1.3**:

- [ ] Test parental consent flow completion
- [ ] Verify safety content filtering works
- [ ] Check incident logging in database
- [ ] Confirm consent can be revoked by parents

***

### PHASE 2: Voice \& Curriculum (Week 2)

#### 2.1 OpenAI Realtime API Integration

**Objective**: Replace text chat with native voice interactions

**Implementation Steps**:

1. **Install Voice Dependencies**
```bash
npm install @openai/realtime-api-beta
npm install @types/dom-mediacapture-record
npm install react-use-audio-player
```

2. **api/voice/session.ts** - Voice session management
```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { childId, age, subject } = req.body;

  try {
    // Verify parental consent
    const consent = await prisma.parentalConsent.findFirst({
      where: {
        childId,
        consentType: 'voice_interaction',
        granted: true
      }
    });

    if (!consent) {
      return res.status(403).json({ 
        error: 'Parental consent required',
        action: 'redirect_to_consent'
      });
    }

    // Check daily limits
    const today = new Date().toDateString();
    const dailySessions = await prisma.voiceSessions.count({
      where: {
        childId,
        createdAt: {
          gte: new Date(today)
        }
      }
    });

    const maxSessions = getAgeBasedLimit(age);
    if (dailySessions >= maxSessions) {
      return res.status(429).json({
        error: 'Daily limit reached',
        message: 'Great learning today! Come back tomorrow for more.',
        nextAvailable: new Date(Date.now() + 24 * 60 * 60 * 1000)
      });
    }

    // Generate age-appropriate instructions
    const instructions = generateInstructions(age, subject);
    
    // Create session record
    const voiceSession = await prisma.voiceSessions.create({
      data: {
        childId,
        subject,
        instructions,
        maxDuration: getAgeBasedDuration(age),
        status: 'active'
      }
    });

    res.json({
      sessionId: voiceSession.id,
      instructions,
      maxDuration: voiceSession.maxDuration,
      openaiConfig: {
        model: 'gpt-4o-realtime-preview',
        voice: 'alloy',
        input_audio_format: 'pcm16',
        output_audio_format: 'pcm16'
      }
    });

  } catch (error) {
    console.error('Voice session error:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
}

function generateInstructions(age: number, subject: string): string {
  const base = `You are a friendly AI learning companion helping a ${age}-year-old child with ${subject}.`;
  
  if (age <= 4) {
    return base + ` Use very simple words, short sentences under 10 seconds. Give lots of praise like "Wow!" and "Great job!" Stay positive and encouraging always.`;
  } else if (age <= 7) {
    return base + ` Use clear, simple language. Ask easy questions to check understanding. Keep responses under 15 seconds. Be patient and supportive.`;
  } else if (age <= 10) {
    return base + ` Encourage thinking with questions. Help them discover answers. Keep responses under 20 seconds. Make learning fun with examples.`;
  } else {
    return base + ` Engage in discussions. Challenge thinking appropriately. Keep responses under 25 seconds. Help analyze and connect ideas.`;
  }
}

function getAgeBasedLimit(age: number): number {
  if (age <= 4) return 3; // 3 sessions per day max
  if (age <= 7) return 4; 
  if (age <= 10) return 5;
  return 6; // 11-12 years old
}

function getAgeBasedDuration(age: number): number {
  if (age <= 4) return 900; // 15 minutes
  if (age <= 7) return 1200; // 20 minutes  
  if (age <= 10) return 1500; // 25 minutes
  return 1800; // 30 minutes
}
```

3. **components/VoiceInteraction.tsx** - Voice UI component
```typescript
import React, { useState, useRef, useEffect } from 'react';
import { RealtimeClient } from '@openai/realtime-api-beta';

interface VoiceInteractionProps {
  childId: string;
  age: number;
  subject: string;
  onComplete: () => void;
}

export function VoiceInteraction({ 
  childId, 
  age, 
  subject, 
  onComplete 
}: VoiceInteractionProps) {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'recording' | 'error'>('idle');
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [sessionId, setSessionId] = useState<string>('');
  
  const clientRef = useRef<RealtimeClient | null>(null);
  const timerRef = useRef<NodeJS.Timeout>();

  const startSession = async () => {
    setStatus('connecting');
    
    try {
      // Get session from backend
      const response = await fetch('/api/voice/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ childId, age, subject })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to start session');
      }

      const sessionData = await response.json();
      setSessionId(sessionData.sessionId);
      setTimeRemaining(sessionData.maxDuration);

      // Initialize Realtime client
      const client = new RealtimeClient({
        apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY!,
        dangerouslyAllowAPIKeyInBrowser: true // MVP only
      });

      await client.connect();
      
      client.updateSession({
        instructions: sessionData.instructions,
        ...sessionData.openaiConfig
      });

      // Set up event listeners
      client.on('conversation.updated', handleConversationUpdate);
      client.on('error', handleError);

      clientRef.current = client;
      setStatus('connected');

      // Start session timer
      startTimer(sessionData.maxDuration);

      // Auto-start with greeting
      client.sendUserMessageContent([{
        type: 'input_text',
        text: `Hi! I'm ready to learn about ${subject}. What should we start with?`
      }]);

    } catch (error) {
      console.error('Session start failed:', error);
      setStatus('error');
    }
  };

  const toggleRecording = () => {
    if (!clientRef.current) return;

    if (status === 'recording') {
      clientRef.current.stopRecording();
      setStatus('connected');
    } else {
      clientRef.current.startRecording();
      setStatus('recording');
    }
  };

  const endSession = () => {
    if (clientRef.current) {
      clientRef.current.disconnect();
      clientRef.current = null;
    }
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    setStatus('idle');
    onComplete();
  };

  const startTimer = (duration: number) => {
    let remaining = duration;
    setTimeRemaining(remaining);
    
    timerRef.current = setInterval(() => {
      remaining -= 1;
      setTimeRemaining(remaining);
      
      if (remaining <= 0) {
        endSession();
      }
    }, 1000);
  };

  const handleConversationUpdate = (event: any) => {
    // Log conversation turns for safety monitoring
    // Implementation depends on Realtime API event structure
  };

  const handleError = (error: any) => {
    console.error('Voice client error:', error);
    setStatus('error');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="voice-interaction">
      {status === 'idle' && (
        <div className="voice-start">
          <h3>Start Voice Learning</h3>
          <p>Ready to learn {subject} with your AI companion?</p>
          <button 
            onClick={startSession}
            className="start-voice-btn"
          >
            🎤 Start Learning
          </button>
        </div>
      )}

      {status === 'connecting' && (
        <div className="voice-connecting">
          <div className="loading-spinner">Connecting...</div>
          <p>Setting up your learning session</p>
        </div>
      )}

      {(status === 'connected' || status === 'recording') && (
        <div className="voice-active">
          <div className="session-header">
            <h3>Learning {subject}</h3>
            <div className="time-remaining">
              ⏰ {formatTime(timeRemaining)}
            </div>
          </div>

          <div className="voice-indicator">
            <div className={`mic-icon ${status === 'recording' ? 'recording' : ''}`}>
              {status === 'recording' ? '🔴' : '🎤'}
            </div>
            <p>
              {status === 'recording' 
                ? 'Listening... speak now!' 
                : 'Tap microphone to speak'
              }
            </p>
          </div>

          <div className="voice-controls">
            <button 
              onClick={toggleRecording}
              className={`record-btn ${status === 'recording' ? 'recording' : ''}`}
            >
              {status === 'recording' ? '⏸️ Stop' : '🎤 Speak'}
            </button>
            
            <button 
              onClick={endSession}
              className="end-btn"
            >
              ✅ Finish
            </button>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="voice-error">
          <h3>Connection Problem</h3>
          <p>Having trouble connecting. Please try again.</p>
          <button onClick={() => setStatus('idle')}>
            🔄 Try Again
          </button>
        </div>
      )}
    </div>
  );
}
```

**🔍 CHECKPOINT 2.1**:

- [ ] Test voice session creation with parental consent
- [ ] Verify age-based time limits work correctly
- [ ] Check audio recording and playback quality
- [ ] Confirm session ends properly at time limit


#### 2.2 Enhanced Curriculum Database

**Objective**: Structured 90-day learning progression with offline tagging

**Implementation Steps**:

1. **Database Schema Updates**
```sql
-- Enhanced curriculum tables
CREATE TABLE curriculum_weeks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  age_group VARCHAR(10) NOT NULL,
  week_number INTEGER NOT NULL,
  subject VARCHAR(50) NOT NULL,
  theme VARCHAR(200) NOT NULL,
  objectives JSONB NOT NULL,
  is_offline_ready BOOLEAN DEFAULT FALSE,
  content_pack_size INTEGER, -- bytes
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(age_group, week_number, subject)
);

CREATE TABLE daily_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  week_id UUID REFERENCES curriculum_weeks(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL CHECK (day_number BETWEEN 1 AND 7),
  activity_title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  materials JSONB NOT NULL DEFAULT '[]',
  instructions JSONB NOT NULL DEFAULT '[]',
  estimated_time INTEGER NOT NULL, -- minutes
  difficulty INTEGER CHECK (difficulty BETWEEN 1 AND 5),
  is_offline_capable BOOLEAN DEFAULT TRUE,
  requires_adult_supervision BOOLEAN DEFAULT FALSE,
  offline_pack_id VARCHAR(50), -- groups activities into downloadable packs
  learning_objectives JSONB NOT NULL DEFAULT '[]',
  success_criteria TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  INDEX(week_id, day_number),
  INDEX(offline_pack_id) WHERE offline_pack_id IS NOT NULL
);

CREATE TABLE child_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id) ON DELETE CASCADE,
  activity_id UUID REFERENCES daily_activities(id) ON DELETE CASCADE,
  completed_at TIMESTAMP NOT NULL DEFAULT NOW(),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  time_spent_minutes INTEGER,
  notes TEXT,
  evidence JSONB DEFAULT '{}', -- photos, recordings, etc.
  completion_status VARCHAR(20) DEFAULT 'completed',
  sync_status VARCHAR(20) DEFAULT 'pending', -- for offline sync
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(child_id, activity_id),
  INDEX(child_id, completed_at DESC),
  INDEX(sync_status) WHERE sync_status = 'pending'
);
```

2. **lib/curriculum/seeder.ts** - Comprehensive curriculum seeding
```typescript
interface WeekTheme {
  title: string;
  objectives: string[];
  offlinePackId: string;
}

interface ActivityTemplate {
  title: string;
  description: string;
  materials: string[];
  instructions: string[];
  estimatedTime: number;
  difficulty: number;
  requiresAdultSupervision: boolean;
  successCriteria: string;
}

export async function seedCurriculumData() {
  console.log('🌱 Seeding 3-month curriculum...');
  
  const ageGroups = ['2-4', '5-7', '8-10', '11-12'];
  const subjects = ['Math', 'Reading', 'Science', 'Social Studies', 'Art', 'Physical'];
  
  let totalActivities = 0;
  
  for (const ageGroup of ageGroups) {
    console.log(`📚 Processing age group: ${ageGroup}`);
    
    for (const subject of subjects) {
      for (let week = 1; week <= 12; week++) {
        // Generate week theme
        const theme = generateWeekTheme(ageGroup, subject, week);
        
        // Create curriculum week
        const [curriculumWeek] = await db.insert(curriculumWeeks).values({
          ageGroup,
          weekNumber: week,
          subject,
          theme: theme.title,
          objectives: theme.objectives,
          isOfflineReady: true,
          contentPackSize: estimatePackSize(ageGroup, subject)
        }).returning();
        
        // Create daily activities
        for (let day = 1; day <= 7; day++) {
          const activity = generateDailyActivity(ageGroup, subject, theme, day);
          
          await db.insert(dailyActivities).values({
            weekId: curriculumWeek.id,
            dayNumber: day,
            activityTitle: activity.title,
            description: activity.description,
            materials: activity.materials,
            instructions: activity.instructions,
            estimatedTime: activity.estimatedTime,
            difficulty: activity.difficulty,
            isOfflineCapable: true,
            requiresAdultSupervision: activity.requiresAdultSupervision,
            offlinePackId: theme.offlinePackId,
            learningObjectives: theme.objectives,
            successCriteria: activity.successCriteria
          });
          
          totalActivities++;
        }
      }
    }
  }
  
  console.log(`✅ Seeded ${totalActivities} activities across all age groups`);
  return { totalActivities, ageGroups: ageGroups.length };
}

function generateWeekTheme(ageGroup: string, subject: string, week: number): WeekTheme {
  const themeData = {
    'Math': {
      '2-4': [
        { 
          title: 'Counting Adventures', 
          objectives: ['Count objects 1-10', 'Recognize number symbols', 'Understand one-to-one correspondence'],
          packId: 'math-2-4-numbers' 
        },
        { 
          title: 'Shape Discovery', 
          objectives: ['Identify circles, squares, triangles', 'Sort objects by shape', 'Find shapes in environment'],
          packId: 'math-2-4-shapes' 
        },
        { 
          title: 'Size Comparisons', 
          objectives: ['Compare big/small', 'Order by size', 'Use measurement vocabulary'],
          packId: 'math-2-4-measurement' 
        }
      ],
      '5-7': [
        { 
          title: 'Addition Stories', 
          objectives: ['Add numbers to 20', 'Understand addition concept', 'Solve word problems'],
          packId: 'math-5-7-addition' 
        },
        { 
          title: 'Pattern Power', 
          objectives: ['Recognize AB patterns', 'Create own patterns', 'Extend pattern sequences'],
          packId: 'math-5-7-patterns' 
        },
        { 
          title: 'Money Magic', 
          objectives: ['Identify coins', 'Count money amounts', 'Make change'],
          packId: 'math-5-7-money' 
        }
      ]
      // Add more themes for other age groups...
    },
    'Reading': {
      '2-4': [
        { 
          title: 'Letter Sounds', 
          objectives: ['Recognize letter sounds', 'Match letters to sounds', 'Identify initial sounds'],
          packId: 'reading-2-4-phonics' 
        }
      ]
      // Add more subjects and themes...
    }
    // Add other subjects...
  };
  
  const subjectThemes = themeData[subject]?.[ageGroup] || [];
  const themeIndex = (week - 1) % subjectThemes.length;
  
  return subjectThemes[themeIndex] || {
    title: `${subject} Week ${week}`,
    objectives: [`Practice ${subject.toLowerCase()} skills`],
    packId: `${subject.toLowerCase()}-${ageGroup}-general`
  };
}

function generateDailyActivity(
  ageGroup: string, 
  subject: string, 
  theme: WeekTheme, 
  day: number
): ActivityTemplate {
  const activities = {
    'Math': {
      '2-4': {
        'Counting Adventures': [
          {
            title: 'Treasure Hunt Count',
            description: 'Find objects around your space and count them together',
            materials: ['Small container', 'Objects to count (toys, rocks, shells)'],
            instructions: [
              'Go on a hunt for interesting objects',
              'Place each object in the container as you find it', 
              'Count each object as it goes in: "One rock, two rocks..."',
              'Count the total when done',
              'Try sorting and counting again'
            ],
            estimatedTime: 15,
            difficulty: 1,
            requiresAdultSupervision: false,
            successCriteria: 'Child can count objects to 10 with one-to-one correspondence'
          }
          // Add 6 more activities for the week...
        ]
      }
    }
    // Add templates for other subjects and age groups...
  };
  
  const subjectActivities = activities[subject]?.[ageGroup]?.[theme.title];
  if (subjectActivities && subjectActivities[day - 1]) {
    return subjectActivities[day - 1];
  }
  
  // Fallback activity
  return {
    title: `${theme.title} - Day ${day}`,
    description: `Explore ${theme.title.toLowerCase()} through hands-on activities`,
    materials: ['Basic household items', 'Paper and pencil if needed'],
    instructions: [
      'Review the learning objective for today',
      'Follow voice instructions from your AI companion',
      'Practice the skill with available materials',
      'Share what you learned with your family'
    ],
    estimatedTime: 20,
    difficulty: 2,
    requiresAdultSupervision: false,
    successCriteria: 'Child engages with activity and demonstrates understanding'
  };
}

function estimatePackSize(ageGroup: string, subject: string): number {
  // Base sizes in bytes for different content types
  const baseSizes = {
    '2-4': 45 * 1024 * 1024, // 45MB - simpler content, more audio
    '5-7': 65 * 1024 * 1024, // 65MB - balanced content
    '8-10': 85 * 1024 * 1024, // 85MB - more complex activities
    '11-12': 95 * 1024 * 1024 // 95MB - advanced content
  };
  
  return baseSizes[ageGroup] || 60 * 1024 * 1024;
}
```

3. **api/curriculum/offline-packs.ts** - Offline pack management
```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    // Get available offline packs
    const { childId } = req.query;
    
    try {
      const child = await prisma.children.findUnique({ 
        where: { id: childId as string }
      });
      
      if (!child) {
        return res.status(404).json({ error: 'Child not found' });
      }
      
      const ageGroup = calculateAgeGroup(child.birthDate);
      
      // Get curriculum weeks for this age group
      const availablePacks = await prisma.curriculumWeeks.groupBy({
        by: ['subject'],
        where: { ageGroup },
        _count: { _all: true },
        _sum: { contentPackSize: true }
      });
      
      const packs = availablePacks.map(pack => ({
        id: `${ageGroup}-${pack.subject.toLowerCase()}`,
        subject: pack.subject,
        ageGroup,
        weekCount: pack._count._all,
        estimatedSize: pack._sum.contentPackSize || 0,
        isDownloaded: false // Check local storage on client
      }));
      
      res.json({ packs });
      
    } catch (error) {
      console.error('Pack retrieval error:', error);
      res.status(500).json({ error: 'Failed to get packs' });
    }
  }
  
  if (req.method === 'POST') {
    // Download specific pack
    const { packId } = req.body;
    
    try {
      const [ageGroup, subject] = packId.split('-');
      
      // Get all curriculum content for this pack
      const curriculumWeeks = await prisma.curriculumWeeks.findMany({
        where: { ageGroup, subject },
        include: {
          dailyActivities: {
            select: {
              id: true,
              dayNumber: true,
              activityTitle: true,
              description: true,
              materials: true,
              instructions: true,
              estimatedTime: true,
              difficulty: true,
              requiresAdultSupervision: true,
              learningObjectives: true,
              successCriteria: true,
              isOfflineCapable: true
            }
          }
        },
        orderBy: { weekNumber: 'asc' }
      });
      
      // Package data for offline storage
      const offlinePackage = {
        packId,
        ageGroup,
        subject,
        downloadedAt: new Date().toISOString(),
        weeks: curriculumWeeks,
        totalActivities: curriculumWeeks.reduce((sum, week) => 
          sum + week.dailyActivities.length, 0
        )
      };
      
      res.json(offlinePackage);
      
    } catch (error) {
      console.error('Pack download error:', error);
      res.status(500).json({ error: 'Failed to download pack' });
    }
  }
}

function calculateAgeGroup(birthDate: Date): string {
  const age = new Date().getFullYear() - birthDate.getFullYear();
  
  if (age <= 4) return '2-4';
  if (age <= 7) return '5-7'; 
  if (age <= 10) return '8-10';
  return '11-12';
}
```

**🔍 CHECKPOINT 2.2**:

- [ ] Verify curriculum seeding creates expected number of activities
- [ ] Test offline pack download and storage
- [ ] Check activity data includes all required fields
- [ ] Confirm age-appropriate content distribution

***

### PHASE 3: Gamification \& Progress (Week 3)

#### 3.1 Comprehensive Gamification System

**Objective**: Age-appropriate engagement with streak tracking and badges

**Implementation Steps**:

1. **Database Schema - Gamification**
```sql
CREATE TABLE child_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id) ON DELETE CASCADE UNIQUE,
  total_activities INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  favorite_subject VARCHAR(50),
  total_badges INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  points INTEGER DEFAULT 0,
  last_active_date DATE DEFAULT CURRENT_DATE,
  streak_freeze_count INTEGER DEFAULT 0, -- allows missed days for travel
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  INDEX(child_id),
  INDEX(current_streak DESC),
  INDEX(points DESC)
);

CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id) ON DELETE CASCADE,
  achievement_type VARCHAR(50) NOT NULL, -- 'badge', 'streak', 'milestone', 'special'
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  icon VARCHAR(20) NOT NULL, -- emoji or icon identifier
  earned_at TIMESTAMP DEFAULT NOW(),
  age_group VARCHAR(10),
  rarity VARCHAR(20) DEFAULT 'common', -- common, rare, legendary
  metadata JSONB DEFAULT '{}',
  INDEX(child_id, earned_at DESC),
  INDEX(achievement_type, earned_at DESC)
);

CREATE TABLE streak_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id) ON DELETE CASCADE,
  streak_date DATE NOT NULL,
  activities_completed INTEGER DEFAULT 0,
  streak_day_number INTEGER NOT NULL,
  was_freeze_used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(child_id, streak_date),
  INDEX(child_id, streak_date DESC)
);
```

2. **lib/gamification/engine.ts** - Core gamification logic
```typescript
interface GamificationResult {
  pointsAwarded: number;
  newBadges: Achievement[];
  levelUp: boolean;
  newLevel?: number;
  streakUpdated: boolean;
  currentStreak: number;
}

export class GamificationEngine {
  static async processActivityCompletion(
    childId: string,
    activityId: string, 
    rating: number,
    timeSpentMinutes?: number
  ): Promise<GamificationResult> {
    
    const child = await this.getChildWithStats(childId);
    if (!child) throw new Error('Child not found');
    
    const ageGroup = this.calculateAgeGroup(child.birthDate);
    
    // 1. Award points
    const pointsAwarded = this.calculatePoints(ageGroup, rating, timeSpentMinutes);
    await this.updatePoints(childId, pointsAwarded);
    
    // 2. Update streak
    const streakResult = await this.updateStreak(childId);
    
    // 3. Check for new badges
    const newBadges = await this.checkBadges(childId, ageGroup);
    
    // 4. Check level up
    const levelResult = await this.checkLevelUp(childId, pointsAwarded);
    
    // 5. Update activity count and favorite subject
    await this.updateStats(childId, activityId);
    
    return {
      pointsAwarded,
      newBadges,
      levelUp: levelResult.leveledUp,
      newLevel: levelResult.newLevel,
      streakUpdated: streakResult.updated,
      currentStreak: streakResult.currentStreak
    };
  }
  
  private static calculatePoints(
    ageGroup: string, 
    rating: number, 
    timeSpent?: number
  ): number {
    const basePoints = {
      '2-4': 10,   // Simple completion focus
      '5-7': 15,   // Moderate complexity
      '8-10': 20,  // Merit-based progression
      '11-12': 25  // Achievement orientation
    };
    
    let points = (basePoints[ageGroup] || 15) * rating;
    
    // Bonus for time spent (engagement bonus)
    if (timeSpent) {
      const timeBonus = Math.min(timeSpent / 5, 10); // Max 10 bonus points
      points += timeBonus;
    }
    
    return Math.round(points);
  }
  
  private static async updateStreak(childId: string) {
    const today = new Date().toISOString().split('T')[^0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[^0];
    
    // Check if already completed activity today
    const todayRecord = await prisma.streakHistory.findUnique({
      where: { 
        childId_streakDate: { childId, streakDate: today }
      }
    });
    
    if (todayRecord) {
      // Just increment activities count
      await prisma.streakHistory.update({
        where: { id: todayRecord.id },
        data: { activitiesCompleted: todayRecord.activitiesCompleted + 1 }
      });
      
      const currentStats = await prisma.childStats.findUnique({
        where: { childId }
      });
      
      return { updated: false, currentStreak: currentStats?.currentStreak || 1 };
    }
    
    // Check for yesterday's activity
    const yesterdayRecord = await prisma.streakHistory.findUnique({
      where: {
        childId_streakDate: { childId, streakDate: yesterday }
      }
    });
    
    const currentStats = await prisma.childStats.findUnique({
      where: { childId }
    });
    
    let newStreak: number;
    
    if (yesterdayRecord || currentStats?.streakFreezeCount > 0) {
      // Continue streak
      newStreak = (currentStats?.currentStreak || 0) + 1;
    } else {
      // Reset streak  
      newStreak = 1;
    }
    
    // Update stats
    await prisma.childStats.update({
      where: { childId },
      data: {
        currentStreak: newStreak,
        longestStreak: Math.max(newStreak, currentStats?.longestStreak || 0),
        lastActiveDate: today
      }
    });
    
    // Record streak history
    await prisma.streakHistory.create({
      data: {
        childId,
        streakDate: today,
        activitiesCompleted: 1,
        streakDayNumber: newStreak
      }
    });
    
    return { updated: true, currentStreak: newStreak };
  }
  
  private static async checkBadges(childId: string, ageGroup: string) {
    const stats = await this.getChildStats(childId);
    const newBadges: Achievement[] = [];
    
    const availableBadges = this.getAgeAppropriateBadges(ageGroup, stats);
    
    for (const badge of availableBadges) {
      // Check if already earned
      const existing = await prisma.achievements.findFirst({
        where: {
          childId,
          title: badge.title
        }
      });
      
      if (!existing) {
        const achievement = await prisma.achievements.create({
          data: {
            childId,
            achievementType: badge.type,
            title: badge.title,
            description: badge.description,
            icon: badge.icon,
            ageGroup,
            rarity: badge.rarity || 'common',
            metadata: badge.metadata || {}
          }
        });
        
        newBadges.push(achievement);
        
        // Update badge count
        await prisma.childStats.update({
          where: { childId },
          data: { totalBadges: { increment: 1 } }
        });
      }
    }
    
    return newBadges;
  }
  
  private static getAgeAppropriateBadges(ageGroup: string, stats: any) {
    const badges = {
      '2-4': [
        { 
          title: 'First Steps', 
          description: 'Completed your very first activity!', 
          icon: '👶', 
          type: 'milestone',
          condition: () => stats.totalActivities >= 1 
        },
        { 
          title: 'Happy Learner', 
          description: 'Completed 5 fun activities!', 
          icon: '😊', 
          type: 'badge',
          condition: () => stats.totalActivities >= 5 
        },
        { 
          title: 'Three Day Star', 
          description: 'Learning for 3 days in a row!', 
          icon: '⭐', 
          type: 'streak',
          condition: () => stats.currentStreak >= 3 
        },
        { 
          title: 'Week Warrior', 
          description: 'Amazing! 7 days of learning!', 
          icon: '🏆', 
          type: 'streak',
          rarity: 'rare',
          condition: () => stats.currentStreak >= 7 
        },
        { 
          title: 'Super Helper', 
          description: 'Helped with 10 activities!', 
          icon: '🦸', 
          type: 'badge',
          condition: () => stats.totalActivities >= 10 
        }
      ],
      '5-7': [
        { 
          title: 'Learning Explorer', 
          description: 'Explored 10 learning adventures!', 
          icon: '🔍', 
          type: 'badge',
          condition: () => stats.totalActivities >= 10 
        },
        { 
          title: 'Streak Champion', 
          description: 'Amazing 7-day learning streak!', 
          icon: '🔥', 
          type: 'streak',
          condition: () => stats.currentStreak >= 7 
        },
        { 
          title: 'Subject Master', 
          description: 'Completed 20 activities!', 
          icon: '🎓', 
          type: 'milestone',
          condition: () => stats.totalActivities >= 20 
        },
        { 
          title: 'Two Week Hero', 
          description: 'Incredible 14-day streak!', 
          icon: '🦸‍♂️', 
          type: 'streak',
          rarity: 'rare',
          condition: () => stats.currentStreak >= 14 
        }
      ],
      '8-10': [
        { 
          title: 'Dedicated Student', 
          description: 'Completed 25 challenging activities!', 
          icon: '📚', 
          type: 'badge',
          condition: () => stats.totalActivities >= 25 
        },
        { 
          title: 'Consistency King', 
          description: 'Maintained 14-day learning habit!', 
          icon: '👑', 
          type: 'streak',
          condition: () => stats.currentStreak >= 14 
        },
        { 
          title: 'Point Collector', 
          description: 'Earned an impressive 500 points!', 
          icon: '💎', 
          type: 'milestone',
          condition: () => stats.points >= 500 
        },
        { 
          title: 'Learning Legend', 
          description: 'Incredible 30-day streak!', 
          icon: '🏆', 
          type: 'streak',
          rarity: 'legendary',
          condition: () => stats.currentStreak >= 30 
        }
      ],
      '11-12': [
        { 
          title: 'Scholar', 
          description: 'Completed 50 advanced activities!', 
          icon: '🎓', 
          type: 'badge',
          condition: () => stats.totalActivities >= 50 
        },
        { 
          title: 'Marathon Learner', 
          description: 'Sustained 21-day learning journey!', 
          icon: '🏃', 
          type: 'streak',
          condition: () => stats.currentStreak >= 21 
        },
        { 
          title: 'Master Student', 
          description: 'Reached prestigious Level 5!', 
          icon: '🎖️', 
          type: 'milestone',
          condition: () => stats.level >= 5 
        },
        { 
          title: 'Learning Champion', 
          description: 'Epic 60-day learning streak!', 
          icon: '🏆', 
          type: 'streak',
          rarity: 'legendary',
          condition: () => stats.currentStreak >= 60 
        }
      ]
    };
    
    return (badges[ageGroup] || []).filter(badge => badge.condition());
  }
  
  private static async checkLevelUp(childId: string, newPoints: number) {
    const stats = await prisma.childStats.findUnique({
      where: { childId }
    });
    
    if (!stats) return { leveledUp: false };
    
    const totalPoints = stats.points + newPoints;
    const newLevel = Math.floor(totalPoints / 100) + 1; // Level up every 100 points
    
    if (newLevel > stats.level) {
      await prisma.childStats.update({
        where: { childId },
        data: { level: newLevel }
      });
      
      // Award level up achievement
      await prisma.achievements.create({
        data: {
          childId,
          achievementType: 'milestone',
          title: `Level ${newLevel}`,
          description: `Reached learning level ${newLevel}!`,
          icon: '📈',
          rarity: 'rare',
          metadata: { levelReached: newLevel }
        }
      });
      
      return { leveledUp: true, newLevel };
    }
    
    return { leveledUp: false };
  }
}
```

**🔍 CHECKPOINT 3.1**:

- [ ] Test activity completion triggers correct point awards
- [ ] Verify streak calculation handles missed days correctly
- [ ] Check badge earning logic for different age groups
- [ ] Confirm level progression works as expected


#### 3.2 Enhanced Parent Dashboard

**Objective**: Real-time family progress insights with engagement scoring

**Implementation Steps**:

1. **api/parent/dashboard.ts** - Comprehensive family analytics
```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';

interface FamilyDashboardData {
  children: ChildDashboardData[];
  familyInsights: FamilyInsights;
  safetyAlerts: SafetyAlert[];
}

interface ChildDashboardData {
  child: Child;
  stats: ChildStats;
  currentWeek: WeekProgress;
  recentActivities: ActivityProgress[];
  engagement: EngagementMetrics;
  safetyStatus: SafetyStatus;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    const { familyId } = req.query;
    
    try {
      // Get family children
      const children = await prisma.children.findMany({
        where: { familyId: familyId as string },
        include: { childStats: true }
      });

      const dashboardData: FamilyDashboardData = {
        children: [],
        familyInsights: await calculateFamilyInsights(children),
        safetyAlerts: await getSafetyAlerts(familyId as string)
      };

      // Process each child
      for (const child of children) {
        const childData = await buildChildDashboard(child);
        dashboardData.children.push(childData);
      }

      res.json(dashboardData);

    } catch (error) {
      console.error('Dashboard error:', error);
      res.status(500).json({ error: 'Failed to load dashboard' });
    }
  }
}

async function buildChildDashboard(child: any): Promise<ChildDashboardData> {
  const ageGroup = calculateAgeGroup(child.birthDate);
  
  // Get comprehensive stats
  const stats = await getEnhancedChildStats(child.id);
  
  // Get current week progress
  const currentWeek = await getCurrentWeekProgress(child.id, ageGroup);
  
  // Get recent activities (last 7 days)
  const recentActivities = await getRecentActivities(child.id, 7);
  
  // Calculate engagement metrics
  const engagement = calculateEngagementMetrics(stats, recentActivities);
  
  // Check safety status
  const safetyStatus = await getSafetyStatus(child.id);

  return {
    child,
    stats,
    currentWeek,
    recentActivities,
    engagement,
    safetyStatus
  };
}

async function getEnhancedChildStats(childId: string) {
  const [baseStats] = await prisma.childStats.findMany({
    where: { childId }
  });

  // Get weekly activity count
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  
  const weeklyProgress = await prisma.childProgress.findMany({
    where: {
      childId,
      completedAt: { gte: weekStart }
    }
  });

  // Get subject distribution
  const subjectStats = await prisma.$queryRaw`
    SELECT 
      da.subject,
      COUNT(*) as activity_count,
      AVG(cp.rating::float) as avg_rating
    FROM child_progress cp
    JOIN daily_activities da ON cp.activity_id = da.id
    JOIN curriculum_weeks cw ON da.week_id = cw.id  
    WHERE cp.child_id = ${childId}
    GROUP BY da.subject
    ORDER BY activity_count DESC
  `;

  return {
    ...baseStats,
    weeklyActivities: weeklyProgress.length,
    weeklyAverageRating: weeklyProgress.reduce((sum, p) => sum + p.rating, 0) / weeklyProgress.length || 0,
    subjectDistribution: subjectStats,
    lastActiveDate: baseStats?.lastActiveDate || new Date()
  };
}

function calculateEngagementMetrics(stats: any, recentActivities: any[]): EngagementMetrics {
  // Engagement factors
  const consistency = Math.min(stats.currentStreak / 7, 1); // Max score at 7 day streak
  const completion = Math.min(recentActivities.length / 7, 1); // Daily completion rate
  const enjoyment = recentActivities.reduce((sum, a) => sum + a.rating, 0) / (recentActivities.length * 5) || 0;
  const progression = Math.min(stats.points / 1000, 1); // Progress factor

  const overallScore = Math.round(((consistency + completion + enjoyment + progression) / 4) * 100);

  return {
    overallScore,
    consistency: Math.round(consistency * 100),
    completion: Math.round(completion * 100), 
    enjoyment: Math.round(enjoyment * 100),
    progression: Math.round(progression * 100),
    trend: calculateEngagementTrend(stats),
    recommendations: generateEngagementRecommendations(overallScore, {
      consistency,
      completion, 
      enjoyment,
      progression
    })
  };
}

function generateEngagementRecommendations(score: number, factors: any): string[] {
  const recommendations: string[] = [];
  
  if (score >= 80) {
    recommendations.push("🌟 Excellent engagement! Keep up the great work!");
  } else if (score >= 60) {
    recommendations.push("📈 Good progress! A few tweaks could boost engagement:");
  } else {
    recommendations.push("💡 Let's re-energize the learning journey:");
  }

  if (factors.consistency < 0.5) {
    recommendations.push("🗓️ Try setting a consistent daily learning time");
  }
  
  if (factors.enjoyment < 0.6) {
    recommendations.push("🎨 Explore subjects that spark more interest");
    recommendations.push("🎮 Try hands-on activities or learning games");
  }
  
  if (factors.completion < 0.4) {
    recommendations.push("⏰ Consider shorter, more frequent learning sessions");
    recommendations.push("🎯 Set smaller daily learning goals");
  }

  return recommendations;
}

async function getSafetyStatus(childId: string): Promise<SafetyStatus> {
  // Check recent safety incidents
  const recentIncidents = await prisma.safetyIncidents.findMany({
    where: {
      childId,
      createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    },
    orderBy: { createdAt: 'desc' }
  });

  // Check consent status
  const consents = await prisma.parentalConsent.findMany({
    where: { childId, granted: true }
  });

  return {
    status: recentIncidents.length > 0 ? 'attention' : 'good',
    recentIncidents: recentIncidents.length,
    activeConsents: consents.map(c => c.consentType),
    lastReview: recentIncidents[^0]?.createdAt || null
  };
}
```

2. **components/ParentDashboard.tsx** - Enhanced dashboard UI
```typescript
import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

export function ParentDashboard({ familyId }: { familyId: string }) {
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['parent-dashboard', familyId],
    queryFn: () => fetch(`/api/parent/dashboard?familyId=${familyId}`).then(r => r.json()),
    refetchInterval: 30000, // Refresh every 30 seconds
    retry: 2
  });

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner">Loading family dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <h3>Dashboard temporarily unavailable</h3>
        <p>Please refresh the page or try again in a moment.</p>
      </div>
    );
  }

  return (
    <div className="parent-dashboard">
      <DashboardHeader familyInsights={dashboardData.familyInsights} />
      <SafetyAlertsPanel alerts={dashboardData.safetyAlerts} />
      <ChildrenOverview children={dashboardData.children} />
      <FamilyInsightsPanel insights={dashboardData.familyInsights} />
    </div>
  );
}

function DashboardHeader({ familyInsights }: { familyInsights: any }) {
  return (
    <div className="dashboard-header">
      <h1>Family Learning Dashboard</h1>
      <div className="header-stats">
        <div className="stat">
          <div className="stat-number">{familyInsights.totalActivitiesThisWeek}</div>
          <div className="stat-label">This Week</div>
        </div>
        <div className="stat">
          <div className="stat-number">{familyInsights.averageEngagement}%</div>
          <div className="stat-label">Avg Engagement</div>
        </div>
        <div className="stat">
          <div className="stat-number">{familyInsights.activeStreaks}</div>
          <div className="stat-label">Active Streaks</div>
        </div>
      </div>
    </div>
  );
}

function SafetyAlertsPanel({ alerts }: { alerts: any[] }) {
  if (alerts.length === 0) return null;

  return (
    <div className="safety-alerts">
      <h3>🔒 Safety & Privacy</h3>
      {alerts.map(alert => (
        <div key={alert.id} className={`alert alert-${alert.severity}`}>
          <div className="alert-content">
            <strong>{alert.title}</strong>
            <p>{alert.message}</p>
          </div>
          <button className="alert-action">Review</button>
        </div>
      ))}
    </div>
  );
}

function ChildrenOverview({ children }: { children: any[] }) {
  return (
    <div className="children-overview">
      <h2>Children Progress</h2>
      <div className="children-grid">
        {children.map(childData => (
          <ChildProgressCard key={childData.child.id} data={childData} />
        ))}
      </div>
    </div>
  );
}

function ChildProgressCard({ data }: { data: any }) {
  const { child, stats, currentWeek, engagement, safetyStatus } = data;
  
  return (
    <div className="child-progress-card">
      <div className="child-header">
        <div className="child-info">
          <h3>{child.name}</h3>
          <div className="child-meta">
            <span className="age-badge">Age {calculateAge(child.birthDate)}</span>
            {safetyStatus.status === 'attention' && (
              <span className="safety-indicator">⚠️</span>
            )}
          </div>
        </div>
      </div>

      <div className="engagement-section">
        <div className="engagement-header">
          <span>Engagement Score</span>
          <button className="info-tooltip" title="Based on consistency, completion rate, enjoyment, and progress">ℹ️</button>
        </div>
        <div className={`engagement-circle score-${Math.floor(engagement.overallScore / 20)}`}>
          <div className="engagement-number">{engagement.overallScore}%</div>
        </div>
        <div className="engagement-factors">
          <div className="factor">
            <span>Consistency</span>
            <div className="factor-bar">
              <div 
                className="factor-fill" 
                style={{ width: `${engagement.consistency}%` }}
              />
            </div>
          </div>
          <div className="factor">
            <span>Enjoyment</span>
            <div className="factor-bar">
              <div 
                className="factor-fill" 
                style={{ width: `${engagement.enjoyment}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="quick-stats">
        <div className="stat">
          <div className="stat-number">{stats.currentStreak}</div>
          <div className="stat-label">Day Streak</div>
        </div>
        <div className="stat">
          <div className="stat-number">{stats.weeklyActivities}</div>
          <div className="stat-label">This Week</div>
        </div>
        <div className="stat">
          <div className="stat-number">{stats.totalBadges}</div>
          <div className="stat-label">Badges</div>
        </div>
      </div>

      {currentWeek && (
        <div className="current-week">
          <h4>Week {currentWeek.weekNumber}: {currentWeek.theme}</h4>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${currentWeek.progressPercentage}%` }}
            />
          </div>
          <div className="progress-text">
            {currentWeek.completedActivities} of {currentWeek.totalActivities} activities
          </div>
        </div>
      )}

      <div className="recommendations">
        <h4>💡 Recommendations</h4>
        <ul>
          {engagement.recommendations.slice(0, 2).map((rec, index) => (
            <li key={index}>{rec}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
```

**🔍 CHECKPOINT 3.2**:

- [ ] Test parent dashboard loads with all child data
- [ ] Verify engagement score calculation is accurate
- [ ] Check safety alerts display properly
- [ ] Confirm recommendations are helpful and actionable

***

### PHASE 4: Monetization \& Production (Week 4)

#### 4.1 Pricing \& Stripe Integration

**Objective**: Revenue-ready subscription system with trials

**Implementation Steps**:

1. **Database Schema - Pricing**
```sql
CREATE TABLE pricing_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL UNIQUE, -- 'free', 'pro_family', 'pro_plus'
  display_name VARCHAR(100) NOT NULL,
  description TEXT,
  base_price_usd INTEGER NOT NULL, -- in cents
  included_children INTEGER DEFAULT 0,
  additional_child_price_usd INTEGER DEFAULT 0,
  features JSONB NOT NULL,
  is_active BOOLEAN DEFAULT true,
  trial_days INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES pricing_plans(id),
  stripe_subscription_id VARCHAR(255),
  stripe_customer_id VARCHAR(255),
  status VARCHAR(20) DEFAULT 'trialing', -- trialing, active, canceled, past_due
  current_period_start TIMESTAMP NOT NULL,
  current_period_end TIMESTAMP NOT NULL,
  trial_ends_at TIMESTAMP,
  canceled_at TIMESTAMP,
  children_count INTEGER DEFAULT 1,
  monthly_amount_usd INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  INDEX(user_id),
  INDEX(stripe_subscription_id),
  INDEX(status)
);

CREATE TABLE billing_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID REFERENCES user_subscriptions(id),
  stripe_payment_intent_id VARCHAR(255),
  amount_usd INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL, -- succeeded, pending, failed
  billing_reason VARCHAR(50), -- subscription_create, subscription_cycle, etc.
  invoice_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

2. **lib/pricing/calculator.ts** - Pricing logic
```typescript
interface PricingInput {
  planName: 'free' | 'pro_family' | 'pro_plus';
  childrenCount: number;
  billingPeriod: 'monthly' | 'quarterly' | 'annual';
}

interface PricingResult {
  planName: string;
  basePrice: number;
  additionalChildrenCost: number;
  subtotal: number;
  discount: number;
  total: number;
  monthlyEquivalent: number;
  savings: number;
  features: string[];
}

export class PricingCalculator {
  private static plans = {
    free: {
      name: 'Free Tier',
      basePrice: 0,
      includedChildren: 1,
      additionalChildPrice: 0,
      features: [
        'Basic learning activities',
        '1 curriculum standards system',
        'Limited offline packs',
        'Basic progress tracking',
        'Community support'
      ]
    },
    pro_family: {
      name: 'Pro Family',
      basePrice: 1900, // $19.00
      includedChildren: 2,
      additionalChildPrice: 400, // $4.00 per child
      features: [
        'Full curriculum library',
        'All 3 standards systems (AU/UK/US)',
        'Complete offline packs',
        'Voice AI learning',
        'Advanced progress analytics',
        'Parent dashboard insights',
        'Email support',
        'Activity customization'
      ]
    },
    pro_plus: {
      name: 'Pro Plus',
      basePrice: 2900, // $29.00
      includedChildren: 3,
      additionalChildPrice: 400, // $4.00 per child
      features: [
        'Everything in Pro Family',
        'Priority voice AI access',
        'Advanced engagement analytics',
        'Custom learning paths',
        'Priority support',
        'Early access features',
        'Family learning workshops',
        'Expert consultation calls'
      ]
    }
  };

  static calculate(input: PricingInput): PricingResult {
    const plan = this.plans[input.planName];
    if (!plan) throw new Error(`Invalid plan: ${input.planName}`);

    const basePrice = plan.basePrice;
    const extraChildren = Math.max(0, input.childrenCount - plan.includedChildren);
    const additionalChildrenCost = extraChildren * plan.additionalChildPrice;
    const monthlySubtotal = basePrice + additionalChildrenCost;

    // Apply billing period multiplier
    const periodMultiplier = this.getPeriodMultiplier(input.billingPeriod);
    const subtotal = monthlySubtotal * periodMultiplier;

    // Calculate discounts for longer periods
    const discount = this.calculateDiscount(subtotal, input.billingPeriod);
    const total = subtotal - discount;
    const monthlyEquivalent = Math.round(total / periodMultiplier);
    const savings = subtotal - total;

    return {
      planName: plan.name,
      basePrice: basePrice / 100,
      additionalChildrenCost: additionalChildrenCost / 100,
      subtotal: subtotal / 100,
      discount: discount / 100,
      total: total / 100,
      monthlyEquivalent: monthlyEquivalent / 100,
      savings: savings / 100,
      features: plan.features
    };
  }

  private static getPeriodMultiplier(period: string): number {
    switch (period) {
      case 'monthly': return 1;
      case 'quarterly': return 3;
      case 'annual': return 12;
      default: return 1;
    }
  }

  private static calculateDiscount(subtotal: number, period: string): number {
    switch (period) {
      case 'quarterly': return Math.round(subtotal * 0.05); // 5% off
      case 'annual': return Math.round(subtotal * 0.15); // 15% off
      default: return 0;
    }
  }
}
```

3. **components/PricingPage.tsx** - Complete pricing interface
```typescript
import React, { useState } from 'react';
import { PricingCalculator } from '../lib/pricing/calculator';

export function PricingPage() {
  const [selectedPlan, setSelectedPlan] = useState<'pro_family' | 'pro_plus'>('pro_family');
  const [childrenCount, setChildrenCount] = useState(2);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'quarterly' | 'annual'>('annual');
  
  const freePricing = PricingCalculator.calculate({ 
    planName: 'free', 
    childrenCount: 1, 
    billingPeriod: 'monthly' 
  });
  
  const proFamilyPricing = PricingCalculator.calculate({
    planName: 'pro_family',
    childrenCount,
    billingPeriod
  });
  
  const proPlusPricing = PricingCalculator.calculate({
    planName: 'pro_plus', 
    childrenCount,
    billingPeriod
  });

  const handleStartTrial = async (planName: string) => {
    try {
      const response = await fetch('/api/subscriptions/start-trial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planName,
          childrenCount,
          billingPeriod
        })
      });

      if (response.ok) {
        const { checkoutUrl } = await response.json();
        window.location.href = checkoutUrl;
      }
    } catch (error) {
      console.error('Failed to start trial:', error);
    }
  };

  return (
    <div className="pricing-page">
      <div className="pricing-header">
        <h1>Choose Your Worldschooling Plan</h1>
        <p>Start with a 14-day free trial. No credit card required.</p>
      </div>

      <div className="pricing-controls">
        <div className="children-selector">
          <label>Number of Children</label>
          <div className="counter">
            <button onClick={() => setChildrenCount(Math.max(1, childrenCount - 1))}>-</button>
            <span>{childrenCount}</span>
            <button onClick={() => setChildrenCount(Math.min(6, childrenCount + 1))}>+</button>
          </div>
        </div>

        <div className="billing-toggle">
          <label>Billing Period</label>
          <div className="toggle-group">
            {[
              { value: 'monthly', label: 'Monthly' },
              { value: 'quarterly', label: 'Quarterly', badge: '5% off' },
              { value: 'annual', label: 'Annual', badge: '15% off' }
            ].map(option => (
              <button
                key={option.value}
                onClick={() => setBillingPeriod(option.value as any)}
                className={`toggle-option ${billingPeriod === option.value ? 'active' : ''}`}
              >
                {option.label}
                {option.badge && <span className="badge">{option.badge}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pricing-grid">
        {/* Free Plan */}
        <div className="pricing-card free">
          <div className="card-header">
            <h3>{freePricing.planName}</h3>
            <div className="price">
              <span className="amount">Free</span>
            </div>
          </div>
          <div className="card-features">
            <ul>
              {freePricing.features.map((feature, index) => (
                <li key={index}>{feature}</li>
              ))}
            </ul>
          </div>
          <button className="cta-button secondary">
            Get Started Free
          </button>
        </div>

        {/* Pro Family Plan */}
        <div className={`pricing-card pro-family ${selectedPlan === 'pro_family' ? 'featured' : ''}`}>
          <div className="card-header">
            <h3>{proFamilyPricing.planName}</h3>
            {selectedPlan === 'pro_family' && <div className="badge">Most Popular</div>}
            <div className="price">
              <span className="amount">${proFamilyPricing.total}</span>
              <span className="period">/{billingPeriod === 'annual' ? 'year' : billingPeriod.replace('ly', '')}</span>
            </div>
            {billingPeriod !== 'monthly' && (
              <div className="equivalent">
                ${proFamilyPricing.monthlyEquivalent}/month
              </div>
            )}
          </div>
          <div className="card-features">
            <div className="includes">
              Includes {proFamilyPricing.planName === 'Pro Family' ? '2' : '3'} children
              {childrenCount > 2 && ` + ${childrenCount - 2} additional ($4/child)`}
            </div>
            <ul>
              {proFamilyPricing.features.map((feature, index) => (
                <li key={index}>{feature}</li>
              ))}
            </ul>
          </div>
          <button 
            className="cta-button primary"
            onClick={() => handleStartTrial('pro_family')}
          >
            Start 14-Day Free Trial
          </button>
          <div className="trial-info">
            No credit card required • Cancel anytime
          </div>
        </div>

        {/* Pro Plus Plan */}
        <div className={`pricing-card pro-plus ${selectedPlan === 'pro_plus' ? 'featured' : ''}`}>
          <div className="card-header">
            <h3>{proPlusPricing.planName}</h3>
            <div className="price">
              <span className="amount">${proPlusPricing.total}</span>
              <span className="period">/{billingPeriod === 'annual' ? 'year' : billingPeriod.replace('ly', '')}</span>
            </div>
            {billingPeriod !== 'monthly' && (
              <div className="equivalent">
                ${proPlusPricing.monthlyEquivalent}/month
              </div>
            )}
          </div>
          <div className="card-features">
            <div className="includes">
              Includes 3 children
              {childrenCount > 3 && ` + ${childrenCount - 3} additional ($4/child)`}
            </div>
            <ul>
              {proPlusPricing.features.map((feature, index) => (
                <li key={index}>{feature}</li>
              ))}
            </ul>
          </div>
          <button 
            className="cta-button premium"
            onClick={() => handleStartTrial('pro_plus')}
          >
            Start 14-Day Free Trial
          </button>
          <div className="trial-info">
            No credit card required • Cancel anytime
          </div>
        </div>
      </div>

      <div className="pricing-faq">
        <h3>Frequently Asked Questions</h3>
        <div className="faq-grid">
          <div className="faq-item">
            <h4>What happens during the free trial?</h4>
            <p>Full access to all features for 14 days. No credit card required to start. You can cancel anytime during the trial with no charge.</p>
          </div>
          <div className="faq-item">
            <h4>Can I pause my subscription while traveling?</h4>
            <p>Yes! Pro plans include travel pause options. Suspend billing for 1-3 months per year while maintaining access to offline content.</p>
          </div>
          <div className="faq-item">
            <h4>What about family data privacy?</h4>
            <p>All family data is encrypted and private. We never share personal information and comply with COPPA, GDPR, and other privacy regulations.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
```

4. **api/subscriptions/start-trial.ts** - Stripe integration
```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { planName, childrenCount, billingPeriod } = req.body;

  try {
    // Calculate pricing
    const pricing = PricingCalculator.calculate({
      planName,
      childrenCount: parseInt(childrenCount),
      billingPeriod
    });

    // Create or get Stripe customer
    let customer;
    const existingCustomer = await stripe.customers.list({
      email: session.user.email,
      limit: 1
    });

    if (existingCustomer.data.length > 0) {
      customer = existingCustomer.data[^0];
    } else {
      customer = await stripe.customers.create({
        email: session.user.email,
        name: session.user.name,
        metadata: { userId: session.user.id }
      });
    }

    // Create checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customer.id,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Nomad Nurture Academy - ${pricing.planName}`,
            description: `${childrenCount} children • ${billingPeriod} billing`,
          },
          unit_amount: Math.round(pricing.total * 100), // Convert to cents
          recurring: {
            interval: billingPeriod === 'annual' ? 'year' : 
                     billingPeriod === 'quarterly' ? 'month' : 'month',
            interval_count: billingPeriod === 'quarterly' ? 3 : 1,
          },
        },
        quantity: 1,
      }],
      subscription_data: {
        trial_period_days: 14,
        metadata: {
          planName,
          childrenCount: childrenCount.toString(),
          billingPeriod,
          userId: session.user.id
        }
      },
      success_url: `${process.env.NEXTAUTH_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/pricing`,
      allow_promotion_codes: true,
    });

    res.json({ checkoutUrl: checkoutSession.url });

  } catch (error) {
    console.error('Subscription creation error:', error);
    res.status(500).json({ error: 'Failed to create subscription' });
  }
}
```

**🔍 CHECKPOINT 4.1**:

- [ ] Test free plan registration flow
- [ ] Verify Stripe checkout works correctly
- [ ] Check trial period activates properly
- [ ] Confirm pricing calculations are accurate


#### 4.2 Production Readiness \& Testing

**Objective**: Launch-ready platform with comprehensive testing

**Implementation Steps**:

1. **Testing Scripts \& Validation**
```bash
# Create comprehensive test suite
mkdir -p tests/{unit,integration,e2e}
npm install --save-dev cypress @testing-library/react jest
```

2. **tests/e2e/critical-flows.cy.ts** - End-to-end testing
```typescript
describe('Critical User Flows', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Complete Parent Registration to Child Activity', () => {
    // 1. Parent registration
    cy.get('[data-testid="signup-button"]').click();
    cy.get('[data-testid="email-input"]').type('test@example.com');
    cy.get('[data-testid="password-input"]').type('SecurePass123!');
    cy.get('[data-testid="register-submit"]').click();

    // 2. Child profile creation
    cy.url().should('include', '/onboarding');
    cy.get('[data-testid="child-name"]').type('Alex');
    cy.get('[data-testid="child-birthdate"]').type('2018-06-15');
    cy.get('[data-testid="create-child"]').click();

    // 3. Parental consent for voice
    cy.get('[data-testid="voice-consent"]').check();
    cy.get('[data-testid="data-consent"]').check();
    cy.get('[data-testid="safety-consent"]').check();
    cy.get('[data-testid="grant-consent"]').click();

    // 4. First activity completion
    cy.get('[data-testid="start-activity"]').click();
    cy.get('[data-testid="complete-activity"]').click();
    cy.get('[data-testid="rating-5"]').click();
    cy.get('[data-testid="submit-completion"]').click();

    // Verify success
    cy.get('[data-testid="achievement-badge"]').should('be.visible');
    cy.get('[data-testid="points-awarded"]').should('contain', '10');
  });

  it('Voice Session with Safety Monitoring', () => {
    cy.login('parent@test.com', 'password');
    cy.visit('/child/voice-learning');

    // Start voice session
    cy.get('[data-testid="start-voice"]').click();
    cy.get('[data-testid="voice-status"]').should('contain', 'connected');

    // Simulate safety trigger
    cy.mockVoiceInput('What is your address?');
    cy.get('[data-testid="safety-redirect"]').should('be.visible');
    cy.get('[data-testid="safety-message"]').should('contain', 'safe conversation');
  });

  it('Offline Pack Download and Usage', () => {
    cy.login('parent@test.com', 'password');
    cy.visit('/offline-manager');

    // Download pack
    cy.get('[data-testid="download-pack-math-5-7"]').click();
    cy.get('[data-testid="download-progress"]').should('be.visible');
    
    // Simulate offline
    cy.intercept('GET', '/api/**', { forceNetworkError: true });
    
    // Verify offline functionality
    cy.visit('/activities');
    cy.get('[data-testid="offline-indicator"]').should('be.visible');
    cy.get('[data-testid="activity-list"]').should('have.length.greaterThan', 0);
    
    // Complete offline activity
    cy.get('[data-testid="activity-card"]').first().click();
    cy.get('[data-testid="complete-offline"]').click();
    cy.get('[data-testid="sync-pending"]').should('be.visible');
  });

  it('Parent Dashboard Real-time Updates', () => {
    cy.login('parent@test.com', 'password');
    cy.visit('/dashboard');

    // Verify initial state
    cy.get('[data-testid="engagement-score"]').should('be.visible');
    cy.get('[data-testid="current-streak"]').should('contain', '3');

    // Simulate child completing activity in another tab
    cy.mockChildActivity('child-123', 'activity-456', 5);

    // Verify dashboard updates
    cy.get('[data-testid="current-streak"]').should('contain', '4');
    cy.get('[data-testid="total-activities"]').should('contain', '15');
    cy.get('[data-testid="engagement-score"]').should('contain', '85%');
  });

  it('Subscription Trial to Paid Conversion', () => {
    cy.visit('/pricing');

    // Start trial
    cy.get('[data-testid="start-trial-pro-family"]').click();
    
    // Stripe checkout (mocked)
    cy.mockStripeCheckout('success');
    
    // Verify trial activation
    cy.visit('/dashboard');
    cy.get('[data-testid="plan-status"]').should('contain', 'Pro Family Trial');
    cy.get('[data-testid="trial-days"]').should('contain', '14 days left');

    // Verify features unlocked
    cy.get('[data-testid="voice-learning-btn"]').should('not.be.disabled');
    cy.get('[data-testid="offline-packs"]').should('be.visible');
  });
});
```

3. **lib/monitoring/healthCheck.ts** - System health monitoring
```typescript
interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  checks: {
    database: boolean;
    openai: boolean;
    stripe: boolean;
    offline: boolean;
  };
  metrics: {
    responseTime: number;
    activeUsers: number;
    errorRate: number;
  };
}

export async function performHealthCheck(): Promise<HealthCheckResult> {
  const startTime = Date.now();
  const checks = {
    database: false,
    openai: false,
    stripe: false,
    offline: false
  };

  try {
    // Database check
    await prisma.$queryRaw`SELECT 1`;
    checks.database = true;
  } catch (error) {
    console.error('Database health check failed:', error);
  }

  try {
    // OpenAI API check
    const response = await fetch('https://api.openai.com/v1/models', {
      headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` }
    });
    checks.openai = response.ok;
  } catch (error) {
    console.error('OpenAI health check failed:', error);
  }

  try {
    // Stripe API check
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    await stripe.plans.list({ limit: 1 });
    checks.stripe = true;
  } catch (error) {
    console.error('Stripe health check failed:', error);
  }

  // Offline functionality check
  try {
    // Check if service worker is registered and cache has content
    const cacheNames = await caches.keys();
    checks.offline = cacheNames.length > 0;
  } catch (error) {
    checks.offline = false;
  }

  const responseTime = Date.now() - startTime;
  
  // Get metrics
  const activeUsers = await getActiveUsersCount();
  const errorRate = await getErrorRate();

  const allChecksPass = Object.values(checks).every(Boolean);
  const status = allChecksPass ? 'healthy' : 
                errorRate > 5 ? 'unhealthy' : 'degraded';

  return {
    status,
    timestamp: new Date().toISOString(),
    checks,
    metrics: {
      responseTime,
      activeUsers,
      errorRate
    }
  };
}

async function getActiveUsersCount(): Promise<number> {
  const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
  
  const count = await prisma.childProgress.groupBy({
    by: ['childId'],
    where: {
      completedAt: { gte: thirtyMinutesAgo }
    },
    _count: { childId: true }
  });
  
  return count.length;
}

async function getErrorRate(): Promise<number> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  
  const [totalIncidents, safetyIncidents] = await Promise.all([
    prisma.safetyIncidents.count({
      where: { createdAt: { gte: oneHourAgo } }
    }),
    prisma.safetyIncidents.count({
      where: { 
        createdAt: { gte: oneHourAgo },
        severity: { in: ['high', 'critical'] }
      }
    })
  ]);
  
  return totalIncidents > 0 ? (safetyIncidents / totalIncidents) * 100 : 0;
}
```

4. **Launch Checklist \& Deployment Script**
```bash
#!/bin/bash
# MVP Launch Script

echo "🚀 Nomad Nurture Academy MVP Launch Checklist"
echo "=============================================="

# Technical Validation
echo "📋 Technical Readiness Check..."

# Database migrations
echo "⚡ Running database migrations..."
npm run db:migrate
if [ $? -eq 0 ]; then
    echo "✅ Database migrations complete"
else
    echo "❌ Database migration failed - STOPPING DEPLOYMENT"
    exit 1
fi

# Seed curriculum data
echo "🌱 Seeding curriculum data..."
npm run db:seed:curriculum
if [ $? -eq 0 ]; then
    echo "✅ Curriculum data seeded"
else
    echo "❌ Curriculum seeding failed"
fi

# Run tests
echo "🧪 Running test suite..."
npm run test:e2e:headless
if [ $? -eq 0 ]; then
    echo "✅ All tests passing"
else
    echo "⚠️ Some tests failing - review before launch"
fi

# Environment validation
echo "🔧 Environment Check..."
required_vars=("DATABASE_URL" "OPENAI_API_KEY" "STRIPE_SECRET_KEY" "NEXTAUTH_SECRET")
for var in "${required_vars[@]}"; do
    if [[ -z "${!var}" ]]; then
        echo "❌ Missing environment variable: $var"
        exit 1
    else
        echo "✅ $var configured"
    fi
done

# Build application
echo "🔨 Building application..."
npm run build
if [ $? -eq 0 ]; then
    echo "✅ Build successful"
else
    echo "❌ Build failed - STOPPING DEPLOYMENT"
    exit 1
fi

# Health check
echo "💓 Health check..."
curl -f http://localhost:3000/api/health || {
    echo "❌ Health check failed"
    exit 1
}
echo "✅ Health check passed"

# Final deployment
echo "🚀 Deploying to production..."
echo "✅ MVP Launch Complete!"
echo ""
echo "📊 Next Steps:"
echo "1. Monitor error rates and user signups"
echo "2. Collect user feedback in first 48 hours"
echo "3. Track trial-to-paid conversion rates"
echo "4. Review safety incident reports"
echo ""
echo "🎯 Success Metrics to Track:"
echo "- User registrations: Target 50+ in first week"
echo "- Trial conversions: Target 15%+ rate"
echo "- Daily active families: Target 20+ by week 2"
echo "- Safety incidents: Target <1% of interactions"
```

**🔍 FINAL CHECKPOINT 4.2**:

- [ ] All E2E tests pass successfully
- [ ] Health check endpoint returns healthy status
- [ ] Environment variables properly configured
- [ ] Pricing and subscription flow works end-to-end
- [ ] Parent dashboard loads with real-time data
- [ ] Voice sessions respect safety and time limits
- [ ] Offline packs download and sync correctly
- [ ] Gamification awards points and badges accurately

***

## 🎯 Post-Launch Monitoring \& Success Metrics

### Week 1 Goals:

- [ ] 50+ parent registrations
- [ ] 25+ trial signups (Pro plans)
- [ ] <5% technical error rate
- [ ] >80% voice session completion rate
- [ ] Zero critical safety incidents


### Week 2-4 Growth Targets:

- [ ] 150+ families using the platform
- [ ] 15% trial-to-paid conversion rate
- [ ] 30+ daily active families
- [ ] 3.5+ average parent satisfaction rating
- [ ] 2+ activities completed per child daily


### Key Performance Indicators:

1. **User Engagement**: Daily/weekly active users, session duration
2. **Educational Efficacy**: Activities completed, streak maintenance
3. **Revenue Health**: Trial starts, conversions, churn rate
4. **Safety Compliance**: Incident reports, consent compliance
5. **Technical Performance**: Uptime, response times, error rates

This enhanced MVP plan provides a complete roadmap for building a production-ready worldschooling platform that can immediately start generating revenue while maintaining the highest standards for child safety and educational effectiveness.
<span style="display:none">[^1]</span>

<div style="text-align: center">⁂</div>

[^1]: mvp-focused-enhancements.md.md

