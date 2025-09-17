# Replit 3 Instructions Prompt

Title: Apply 5 critical fix files and validate end-to-end

Instructions:

- Apply the following five markdown files into the repo, creating or replacing the exact file paths specified inside each markdown. Keep directory structure consistent with a Next.js/Node/Express monorepo. After applying, run install, tests, and deployment checks as listed.
- Replit note: Auto-run and hot-reload may trigger multiple builds; wait for install/build to finish before running tests. Follow Replit build/run guidance per [https://docs.replit.com/getting-started/intro-replit](https://docs.replit.com/getting-started/intro-replit).

Files to apply:

1. 01-child-dashboard-personalization-fix.md
- Create/replace:
    - client/src/components/dashboard/ChildDashboard.tsx
    - client/src/components/dashboard/ParentAccessButton.tsx
    - server/routes/daily-plan.ts
    - server/routes/parent-access.ts
    - server/storage/index.ts (append new methods as shown; keep existing exports)
- Purpose: Replace mock child dashboard, secure parent access, add /api/daily-plan/:childId, add parent verify/set password, add storage helpers.
1. 02-backend-api-critical-fixes.md
- Create/replace:
    - server/routes/onboarding.ts
    - server/storage/demo-fallbacks.ts
    - server/middleware/auth.ts
    - server/routes/health.ts
    - server/routes/children.ts
    - server/routes/daily-plan.ts (if not yet added, ensure a single consolidated file)
    - client/src/components/ErrorBoundary.tsx
- Purpose: Fix Setup Error in onboarding, add demo fallbacks, strengthen auth, add health checks, error boundary.
1. 03-parent-dashboard-real-data.md
- Create/replace:
    - client/src/components/dashboard/ParentDashboard.tsx
    - server/routes/parent.ts
    - server/storage/parent-analytics.ts
    - server/routes/parent-access.ts (if separate, dedupe with File 1; keep a single route module)
- Purpose: Real analytics, insights, recent activity, secure parent controls.
1. 04-subscription-premium-features.md
- Create/replace:
    - client/src/components/subscription/SubscriptionStatus.tsx
    - client/src/hooks/useSubscription.ts
    - client/src/components/premium/FeatureGate.tsx
    - server/middleware/subscription.ts
    - server/routes/subscription.ts
    - server/storage/subscription.ts
- Purpose: Subscription feature gating, usage limits, backend enforcement, upgrade prompts.
1. 05-testing-deployment-suite.md
- Create/replace:
    - scripts/comprehensive-test-suite.sh (chmod +x)
    - scripts/deploy-replit.sh (chmod +x)
    - tests/components/ChildDashboard.test.tsx
    - tests/api/integration.test.ts
    - package.json scripts section (merge/replace with provided scripts; keep existing where compatible)
    - .env.example (create)
- Purpose: Replit-compatible tests and deployment workflow.

Integrations and wiring:

- Register new server routes in your Express app entry (e.g., server/app.ts or server/index.ts):
    - app.use(require('./routes/health').default);
    - app.use(require('./routes/onboarding').default);
    - app.use(require('./routes/children').default);
    - app.use(require('./routes/daily-plan').default);
    - app.use(require('./routes/parent').default);
    - app.use(require('./routes/parent-access').default);
    - app.use(require('./routes/subscription').default);
- Ensure CORS, JSON body parsing, and auth middleware are applied before protected routes.
- If TypeScript is used server-side, confirm tsconfig paths or adjust imports to relative paths.
- If the project uses Next.js API routes instead of Express, place route logic into /pages/api/* following Next.js handler patterns.

Replit-aware install/build/test steps:

1. Install
- Run: npm install
- If using pnpm or yarn, keep npm for Replit default unless configured.
1. Build (if applicable)
- Run: npm run build
- If no build step (pure Node/Express + React via Next dev), skip.
1. Run test suite
- Make scripts executable:
    - chmod +x scripts/comprehensive-test-suite.sh
    - chmod +x scripts/deploy-replit.sh
- Run comprehensive tests:
    - npm run deploy:test
- On failures, show the failing endpoint/log and fix in-place.
1. Start server for manual check (Replit)
- Use Replit Run button or: npm start
- Open webview; confirm health at /api/health.
1. Production verification (optional in Replit)
- npm run deploy:production

Acceptance criteria:

- Onboarding completes end-to-end without “Setup Error”.
- /api/daily-plan/:childId returns age-appropriate activities.
- Child dashboard shows real name, streak, stars, next activity.
- Parent access verification works and redirects to parent dashboard.
- Parent dashboard displays real analytics, recent activity.
- Subscription info/features endpoints return data; feature gates render upgrade prompts.
- scripts/comprehensive-test-suite.sh completes with 0 failed tests.
- Health checks pass and report status healthy or degraded with demo fallback.

Notes for Agent:

- Keep imports consistent; if the project alias @/ is not configured, convert to relative imports.
- Avoid duplicate route registration (if daily-plan.ts or parent-access.ts is applied twice, merge once).
- If ESM vs CJS mismatch occurs, adjust export default vs module.exports consistently throughout server.
- Respect Replit’s file watcher; apply all changes before running npm install/build.

When finished:

- Output a summary of files created/changed.
- Output test results with pass/fail counts.
- Provide the public URL (Replit webview) and confirm /api/health status JSON.