# Complete Deployment & Configuration Setup

```bash
#!/bin/bash
# deployment-and-config.sh - Complete MVP Deployment Script

echo "🚀 Nomad Nurture Academy - Complete MVP Deployment"
echo "=================================================="

# Set error handling
set -e

# Configuration
PROJECT_NAME="nomad-nurture-academy"
REPLIT_VERSION="latest"
NODE_VERSION="18"

echo "📋 Step 1: Project Initialization"
echo "================================"

# Create project structure
mkdir -p $PROJECT_NAME/{src,public,docs,tests}
mkdir -p $PROJECT_NAME/src/{components,hooks,lib,pages,server,types,styles}
mkdir -p $PROJECT_NAME/src/components/{ui,features,layout}
mkdir -p $PROJECT_NAME/src/server/{routes,middleware,schema,services}
mkdir -p $PROJECT_NAME/src/lib/{database,auth,utils,constants}
mkdir -p $PROJECT_NAME/public/{icons,images}

cd $PROJECT_NAME

echo "✅ Project structure created"

echo "📦 Step 2: Package Installation"
echo "==============================="

# Initialize package.json
cat > package.json << 'EOF'
{
  "name": "nomad-nurture-academy",
  "version": "1.0.0",
  "description": "Worldschooling education platform for families",
  "main": "src/server/index.js",
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:client": "vite",
    "dev:server": "tsx watch src/server/index.ts",
    "build": "npm run build:client && npm run build:server",
    "build:client": "vite build",
    "build:server": "tsc -p tsconfig.server.json",
    "start": "node dist/server/index.js",
    "migrate": "drizzle-kit push:pg",
    "migrate:generate": "drizzle-kit generate:pg",
    "seed": "tsx src/scripts/seed.ts",
    "test": "vitest",
    "test:e2e": "cypress open",
    "lint": "eslint src --ext .ts,.tsx --report-unused-disable-directives --max-warnings 0",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "@openai/realtime-api-beta": "^0.1.0",
    "@stripe/stripe-js": "^2.1.11",
    "@tanstack/react-query": "^5.8.4",
    "drizzle-orm": "^0.29.0",
    "@neondatabase/serverless": "^0.7.2",
    "express": "^4.18.2",
    "express-session": "^1.17.3",
    "connect-pg-simple": "^9.0.1",
    "wouter": "^2.12.1",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@radix-ui/react-accordion": "^1.1.2",
    "@radix-ui/react-alert-dialog": "^1.0.5",
    "@radix-ui/react-avatar": "^1.0.4",
    "@radix-ui/react-button": "^0.1.0",
    "@radix-ui/react-card": "^0.1.0",
    "@radix-ui/react-checkbox": "^1.0.4",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-input": "^0.1.0",
    "@radix-ui/react-label": "^2.0.2",
    "@radix-ui/react-popover": "^1.0.7",
    "@radix-ui/react-progress": "^1.0.3",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-separator": "^1.0.3",
    "@radix-ui/react-switch": "^1.0.3",
    "@radix-ui/react-textarea": "^1.0.4",
    "@radix-ui/react-toast": "^1.1.5",
    "@radix-ui/react-tooltip": "^1.0.7",
    "tailwindcss": "^3.3.5",
    "@tailwindcss/forms": "^0.5.7",
    "@tailwindcss/typography": "^0.5.10",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0",
    "lucide-react": "^0.292.0",
    "next-auth": "^4.24.5",
    "openid-client": "^5.6.1",
    "helmet": "^7.1.0",
    "cors": "^2.8.5",
    "compression": "^1.7.4",
    "winston": "^3.11.0",
    "zod": "^3.22.4",
    "date-fns": "^2.30.0",
    "react-hot-toast": "^2.4.1",
    "stripe": "^14.7.0",
    "pg": "^8.11.3"
  },
  "devDependencies": {
    "@types/node": "^20.8.10",
    "@types/react": "^18.2.37",
    "@types/react-dom": "^18.2.15",
    "@types/express": "^4.17.20",
    "@types/express-session": "^1.17.9",
    "@types/pg": "^8.10.7",
    "drizzle-kit": "^0.20.4",
    "postcss": "^8.4.31",
    "autoprefixer": "^10.4.16",
    "@vitejs/plugin-react": "^4.1.1",
    "typescript": "^5.2.2",
    "vite": "^4.5.0",
    "vitest": "^0.34.6",
    "@vitest/ui": "^0.34.6",
    "@testing-library/react": "^13.4.0",
    "@testing-library/jest-dom": "^6.1.4",
    "concurrently": "^8.2.2",
    "tsx": "^3.14.0",
    "cypress": "^13.5.0",
    "eslint": "^8.53.0",
    "@typescript-eslint/eslint-plugin": "^6.10.0",
    "@typescript-eslint/parser": "^6.10.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-react-refresh": "^0.4.4"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
EOF

# Install dependencies
echo "📥 Installing dependencies..."
npm install

echo "✅ Dependencies installed"

echo "⚙️ Step 3: Configuration Files"
echo "=============================="

# Create TypeScript configs
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/lib/*": ["./src/lib/*"],
      "@/types/*": ["./src/types/*"],
      "@/server/*": ["./src/server/*"]
    }
  },
  "include": ["src", "vite.config.ts"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
EOF

cat > tsconfig.server.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "CommonJS",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/lib/*": ["./src/lib/*"],
      "@/types/*": ["./src/types/*"],
      "@/server/*": ["./src/server/*"]
    }
  },
  "include": ["src/server/**/*", "src/lib/**/*", "src/types/**/*"],
  "exclude": ["src/components", "src/hooks", "dist", "node_modules"]
}
EOF

cat > tsconfig.node.json << 'EOF'
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
EOF

# Vite configuration
cat > vite.config.ts << 'EOF'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
  },
})
EOF

# Tailwind configuration
cat > tailwind.config.js << 'EOF'
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        purple: {
          50: '#faf5ff',
          100: '#f3e8ff',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7c3aed',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
EOF

# PostCSS configuration
cat > postcss.config.js << 'EOF'
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
EOF

# Drizzle configuration
cat > drizzle.config.ts << 'EOF'
import type { Config } from 'drizzle-kit';

export default {
  schema: './src/lib/database/schema.ts',
  out: './src/lib/database/migrations',
  driver: 'pg',
  dbCredentials: {
    connectionString: process.env.DATABASE_URL!,
  },
} satisfies Config;
EOF

# Environment configuration
cat > .env.example << 'EOF'
# Database
DATABASE_URL=postgresql://username:password@hostname:port/database

# OpenAI API
OPENAI_API_KEY=sk-...

# Stripe
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# NextAuth
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000

# Replit Auth (if using)
REPLIT_CLIENT_ID=your_client_id
REPLIT_CLIENT_SECRET=your_client_secret

# Session
SESSION_SECRET=your-session-secret

# Environment
NODE_ENV=development
PORT=3001
EOF

echo "✅ Configuration files created"

echo "🎨 Step 4: Core Application Structure"
echo "====================================="

# Main HTML template
cat > index.html << 'EOF'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Worldschooling education platform for families on the go" />
    <title>Nomad Nurture Academy</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
EOF

# Main React entry point
cat > src/main.tsx << 'EOF'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import App from './App.tsx'
import './styles/index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster position="top-right" />
    </QueryClientProvider>
  </React.StrictMode>,
)
EOF

# Main App component
cat > src/App.tsx << 'EOF'
import React from 'react'
import { Router, Route, Switch } from 'wouter'
import { ParentDashboard } from './components/ParentDashboard'
import { PricingAndSubscriptions } from './components/pricing-and-subscriptions'
import { VoiceLearningComponent } from './components/voice-learning-component'
import { HomePage } from './components/HomePage'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/pricing" component={PricingAndSubscriptions} />
          <Route path="/dashboard" component={() => <ParentDashboard familyId="example-family-id" />} />
          <Route path="/voice-learning/:childId" component={({ params }: { params: { childId: string } }) => (
            <VoiceLearningComponent
              childId={params.childId}
              childName="Alex"
              childAge={8}
              subject="Math"
              maxDurationMinutes={20}
              onSessionComplete={(data) => console.log('Session complete:', data)}
              onSessionError={(error) => console.error('Session error:', error)}
            />
          )} />
          <Route path="/404" component={() => <div>404 - Page Not Found</div>} />
          <Route component={() => <div>404 - Page Not Found</div>} />
        </Switch>
      </div>
    </Router>
  )
}

export default App
EOF

# Main CSS file
cat > src/styles/index.css << 'EOF'
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
    font-family: 'Inter', sans-serif;
  }
}

@layer components {
  .btn {
    @apply inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50;
  }
  
  .btn-primary {
    @apply btn bg-purple-600 text-white hover:bg-purple-700;
  }
  
  .btn-secondary {
    @apply btn bg-gray-200 text-gray-900 hover:bg-gray-300;
  }
  
  .card {
    @apply rounded-lg border bg-card text-card-foreground shadow-sm;
  }
  
  .input {
    @apply flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50;
  }
  
  .loading-spinner {
    @apply animate-spin rounded-full border-2 border-gray-300 border-t-purple-600;
  }
}

@layer utilities {
  .text-balance {
    text-wrap: balance;
  }
}
EOF

# Server entry point
cat > src/server/index.ts << 'EOF'
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'http';

// Routes
import { dashboardRouter } from './routes/dashboard';
import { subscriptionRouter } from './routes/subscriptions';
import { voiceRouter } from './routes/voice';

const app = express();
const port = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", "https://api.openai.com", "https://api.stripe.com"]
    }
  }
}));

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://nomadnurture.com'] 
    : ['http://localhost:3000'],
  credentials: true
}));

app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}));

// API routes
app.use('/api/parent', dashboardRouter);
app.use('/api/subscriptions', subscriptionRouter);
app.use('/api/voice', voiceRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
  });
}

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
const server = createServer(app);

server.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Dashboard: http://localhost:${port}/api/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down gracefully');
  server.close(() => {
    process.exit(0);
  });
});
EOF

echo "✅ Core application structure created"

echo "🛠️ Step 5: Database Setup"
echo "========================"

# Database connection
mkdir -p src/lib/database
cat > src/lib/database/connection.ts << 'EOF'
import { drizzle } from 'drizzle-orm/neon-http';
import { neon, neonConfig } from '@neondatabase/serverless';
import * as schema from './schema';

neonConfig.fetchConnectionCache = true;

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql, { schema });

// Test connection
export async function testConnection() {
  try {
    await sql`SELECT 1`;
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}
EOF

echo "✅ Database setup completed"

echo "📝 Step 6: Essential Scripts"
echo "============================"

# Seed script
cat > src/scripts/seed.ts << 'EOF'
import { db } from '../lib/database/connection';
import { 
  families, 
  children, 
  curriculumWeeks, 
  dailyActivities,
  childStats
} from '../lib/database/schema';

async function seed() {
  console.log('🌱 Starting database seed...');

  try {
    // Create sample family
    const [sampleFamily] = await db.insert(families).values({
      parentId: 'sample-parent-id',
      familyName: 'Demo Family',
      learningPhilosophy: 'Balanced',
      subscriptionTier: 'global_citizen'
    }).returning();

    console.log('✅ Created sample family');

    // Create sample children
    const [sampleChild] = await db.insert(children).values({
      familyId: sampleFamily.id,
      name: 'Alex Demo',
      birthDate: '2016-06-15',
      currentAge: 8,
      subscriptionTier: 'global_citizen',
      voiceEnabled: true
    }).returning();

    console.log('✅ Created sample child');

    // Create child stats
    await db.insert(childStats).values({
      childId: sampleChild.id,
      totalActivities: 15,
      currentStreak: 3,
      totalBadges: 5,
      level: 2,
      points: 150,
      engagementScore: 78
    });

    console.log('✅ Created child stats');

    // Seed basic curriculum
    const ageGroups = ['2-4', '5-7', '8-10', '11-12'];
    const subjects = ['Math', 'Reading', 'Science', 'Art'];

    for (const ageGroup of ageGroups) {
      for (const subject of subjects) {
        const [week] = await db.insert(curriculumWeeks).values({
          ageGroup,
          weekNumber: 1,
          subject,
          theme: `Introduction to ${subject}`,
          objectives: [`Learn basic ${subject} concepts`],
          isOfflineReady: true
        }).returning();

        // Create daily activities
        for (let day = 1; day <= 7; day++) {
          await db.insert(dailyActivities).values({
            weekId: week.id,
            dayNumber: day,
            activityTitle: `${subject} Activity Day ${day}`,
            description: `Learn ${subject} through hands-on activities`,
            materials: ['Paper', 'Pencil', 'Household items'],
            instructions: ['Follow the guided activity', 'Practice the skill'],
            estimatedTimeMinutes: 20,
            difficulty: 2,
            isOfflineCapable: true,
            learningObjectives: [`Practice ${subject} skills`],
            successCriteria: `Child demonstrates understanding of ${subject} concepts`
          });
        }
      }
    }

    console.log('✅ Seeded curriculum data');
    console.log('🎉 Database seed completed successfully!');

  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
EOF

# Build script
cat > scripts/build.sh << 'EOF'
#!/bin/bash
set -e

echo "🔨 Building Nomad Nurture Academy..."

# Type checking
echo "📝 Type checking..."
npm run type-check

# Build client
echo "🎨 Building client..."
npm run build:client

# Build server
echo "⚙️ Building server..."
npm run build:server

# Copy static assets
echo "📁 Copying assets..."
mkdir -p dist/client
cp -r public/* dist/client/ 2>/dev/null || :

echo "✅ Build completed successfully!"
EOF

chmod +x scripts/build.sh

# Test script
cat > scripts/test.sh << 'EOF'
#!/bin/bash
set -e

echo "🧪 Running test suite..."

# Unit tests
echo "📝 Running unit tests..."
npm run test

# Type checking
echo "📋 Type checking..."
npm run type-check

# Linting
echo "🔍 Linting..."
npm run lint

echo "✅ All tests passed!"
EOF

chmod +x scripts/test.sh

echo "✅ Essential scripts created"

echo "🚀 Step 7: Replit Configuration"
echo "==============================="

# Replit configuration
cat > .replit << 'EOF'
modules = ["nodejs-18", "postgresql-15"]

[nix]
channel = "stable-23.11"

[deployment]
run = ["sh", "-c", "npm run build && npm start"]
deploymentTarget = "cloudrun"

[[ports]]
localPort = 3000
externalPort = 80

[[ports]]
localPort = 3001
externalPort = 3001

[env]
NODE_ENV = "production"
EOF

# Replit run command
cat > replit.nix << 'EOF'
{ pkgs }: {
  deps = [
    pkgs.nodejs_18
    pkgs.postgresql
    pkgs.redis
  ];
}
EOF

echo "✅ Replit configuration created"

echo "📄 Step 8: Documentation"
echo "========================"

# Main README
cat > README.md << 'EOF'
# Nomad Nurture Academy

A comprehensive worldschooling education platform for families on the go, featuring AI-powered learning, offline capabilities, and comprehensive progress tracking.

## Features

- 🌍 **Worldschooling Ready**: Works anywhere with offline-first architecture
- 🤖 **AI Voice Learning**: Safe, monitored voice interactions with learning companions
- 📊 **Parent Dashboard**: Real-time progress tracking and engagement insights
- 🎯 **Age-Appropriate Content**: Tailored curriculum for ages 2-12
- 🔒 **COPPA Compliant**: Child-safe with comprehensive parental controls
- 💳 **Flexible Pricing**: Explorer (free) and Global Citizen ($37.50/month) tiers

## Quick Start

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd nomad-nurture-academy
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Add your API keys and database URL
   ```

3. **Database Setup**
   ```bash
   npm run migrate
   npm run seed
   ```

4. **Development**
   ```bash
   npm run dev
   ```

5. **Production Build**
   ```bash
   npm run build
   npm start
   ```

## Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Express.js + Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: OpenAI Realtime API
- **Payments**: Stripe
- **Deployment**: Replit (optimized)

## Key Components

### ParentDashboard.tsx
Real-time family progress dashboard with:
- Child engagement metrics
- Safety monitoring
- Progress tracking
- Recommendations

### PricingAndSubscriptions.tsx
Stripe-integrated pricing with:
- 14-day free trials
- Flexible billing
- Family-friendly pricing

### VoiceLearningComponent.tsx
Safe AI voice learning with:
- Age-appropriate interactions
- Real-time safety monitoring
- Session time limits
- Progress tracking

## Safety Features

- COPPA-compliant data handling
- Real-time content filtering
- Parental consent flows
- Safety incident reporting
- Age-appropriate time limits

## Deployment

Optimized for Replit with:
- Serverless PostgreSQL (Neon)
- Environment variable management
- Health checks
- Graceful shutdowns

## Development

```bash
# Start development servers
npm run dev

# Type checking
npm run type-check

# Testing
npm run test

# Database operations
npm run migrate
npm run seed
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

Proprietary - Nomad Nurture Academy
EOF

# Deployment guide
cat > docs/DEPLOYMENT.md << 'EOF'
# Deployment Guide

## Replit Deployment

### Prerequisites
- Replit account
- Neon PostgreSQL database
- OpenAI API key
- Stripe account

### Setup Steps

1. **Import to Replit**
   - Create new Repl from GitHub repository
   - Select Node.js template

2. **Environment Variables**
   ```bash
   DATABASE_URL=postgresql://user:pass@host:5432/db
   OPENAI_API_KEY=sk-...
   STRIPE_SECRET_KEY=sk_...
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_...
   NEXTAUTH_SECRET=random-secret
   SESSION_SECRET=another-secret
   ```

3. **Database Migration**
   ```bash
   npm run migrate
   npm run seed
   ```

4. **Build and Deploy**
   ```bash
   npm run build
   ```

5. **Domain Setup**
   - Configure custom domain in Replit
   - Update CORS settings
   - Set up SSL certificate

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `OPENAI_API_KEY` | OpenAI API key for voice features | Yes |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | Yes |
| `NEXTAUTH_SECRET` | NextAuth secret | Yes |
| `SESSION_SECRET` | Express session secret | Yes |

### Health Checks

- `/api/health` - Server health check
- Database connection test on startup
- Stripe API connectivity

### Monitoring

- Error logging with Winston
- Performance metrics
- Safety incident tracking

## Production Checklist

- [ ] Environment variables set
- [ ] Database migrated and seeded
- [ ] Stripe webhooks configured
- [ ] Domain configured
- [ ] SSL certificate active
- [ ] Health checks passing
- [ ] Error monitoring active
EOF

echo "✅ Documentation created"

echo "🎉 DEPLOYMENT COMPLETE!"
echo "======================"
echo ""
echo "📋 Next Steps:"
echo "1. Set up environment variables (.env file)"
echo "2. Configure database connection"
echo "3. Run: npm run migrate && npm run seed"
echo "4. Start development: npm run dev"
echo "5. For production: npm run build && npm start"
echo ""
echo "🔗 Important URLs:"
echo "- Dashboard: http://localhost:3000/dashboard"  
echo "- Pricing: http://localhost:3000/pricing"
echo "- Voice Learning: http://localhost:3000/voice-learning/:childId"
echo "- API Health: http://localhost:3001/api/health"
echo ""
echo "📚 Key Files Created:"
echo "- complete-ParentDashboard.tsx (Real-time family dashboard)"
echo "- pricing-and-subscriptions.tsx (Stripe-integrated pricing)"
echo "- voice-learning-component.tsx (OpenAI Realtime voice learning)"
echo "- database-and-api.ts (Complete database schema & API)"
echo ""
echo "🚀 Ready for Replit deployment with full MVP functionality!"
```