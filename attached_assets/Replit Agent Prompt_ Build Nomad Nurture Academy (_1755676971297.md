<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# Replit Agent Prompt: Build Nomad Nurture Academy (World-Class Multi-Curriculum App)

Objective
Implement a production-grade, multi-country, multi-age educational app for worldschooling families that delivers standards-aligned, culturally responsive learning across Ages 2-4, 5-7, and 8-12. The app must load content from JSON/MD files, support offline-first usage, adaptive assessments, achievements, standards mapping, portfolios, and a parent dashboard.

Core Files To Use

- Ages 2-4:
    - assessment-ages-2-4.json
- curriculum-comprehensive-ages-2-4.json
- Ages 5-7:
    - achievements-ages-5-7.json[^1]
    - assessment-ages-5-7.json[^2]
    - curriculum-ages-5-7.json[^3]
    - curriculum-modules-ages-5-7.json[^4]
    - curriculum-comprehensive-ages-5-7.json
- standards-mapping-ages-5-7.json[^5]
- Ages 8-12:
    - nna-curriculum-ages-8-12.md[^6]
    - assessment-ages-8-12.json
- curriculum-modules-ages-8-12.json
- achievements-ages-8-12.json
- standards-mapping-ages-8-12.json
- curriculum-comprehensive-ages-8-12.json

Deliverables

1) Architecture and Stack

- Tech stack:
    - Frontend: React/Next.js (App Router), TypeScript, TailwindCSS
    - State: Zustand or Redux Toolkit
    - Backend: Node.js (Express/Fastify) or Next.js API routes
    - Database: PostgreSQL (Prisma ORM). For PWA/offline, IndexedDB via Dexie.
    - Auth: Supabase/Auth.js (email/password + magic links)
    - Storage: Supabase Storage for media artifacts (portfolio uploads)
    - PWA: Service Worker + Workbox for offline-first content
    - Testing: Jest + React Testing Library, Playwright for E2E
    - CI/CD: GitHub Actions; deploy to Vercel (frontend) + Supabase (DB/storage)
- Architecture:
    - content/ loader parses JSON/MD files into normalized DB records on first run
    - modular feature folders: ages-2-4, ages-5-7, ages-8-12, assessments, achievements, standards, portfolios, analytics

2) Data Model (Prisma)
Implement and migrate the following schema (extend where needed):

- children(id, name, age_band, guardian_id, locales[], created_at)
- activities(id, age_band, subject, slug, kind, title, duration_min, objectives[], description, content JSONB, standards_tags[], cultural_tags[], difficulty, offline_pack, version)
- assessments(id, age_band, domain, title, items JSONB, adaptive_branching JSONB, scoring_rubric JSONB)
- assessment_attempts(id, child_id, assessment_id, item_scores JSONB, total_score, time_spent_s, cultural_sensitivity, created_at)
- achievements(id, age_band, category, title, requirements JSONB, badge_design JSONB, celebration_message, metadata JSONB)
- child_achievements(id, child_id, achievement_id, earned_at, evidence JSONB)
- standards_maps(id, country_code, age_band, payload JSONB, last_updated)
- research_projects (from ages 8-12 spec): see nna-curriculum-ages-8-12.md[^6]
- leadership_activities (from ages 8-12 spec)[^6]
- critical_thinking_assessments (from ages 8-12 spec)[^6]
- peer_collaborations (from ages 8-12 spec)[^6]
- portfolios(id, child_id, sections JSONB, artifacts JSONB, standards_alignment JSONB, updated_at)
- recommendations(id, child_id, engine_payload JSONB, next_activities[], rationale, created_at)

3) Content Importers

- Create scripts to parse and import:
    - Assessments: assessment-ages-2-4.json , assessment-ages-5-7.json , assessment-ages-8-12.json[^2]
    - Curriculum modules: curriculum-comprehensive-ages-2-4.json , curriculum-comprehensive-ages-5-7.json , curriculum-ages-5-7.json , curriculum-modules-ages-5-7.json , curriculum-modules-ages-8-12.json , curriculum-comprehensive-ages-8-12.json[^3][^4]
    - Achievements: achievements-ages-5-7.json , achievements-ages-8-12.json[^1]
    - Standards: standards-mapping-ages-5-7.json , standards-mapping-ages-8-12.json[^5]
    - Markdown: nna-curriculum-ages-8-12.md  into structured content and help docs[^6]
- Normalization rules:
    - auto-generate activity ids if missing; ensure unique age_band+slug
    - move nested content blocks to JSONB; preserve standards_tags, cultural_tags
    - validate schemas with Zod; log and skip invalid entries
- Seed command:
    - pnpm seed: parse, validate, write to DB, build search index

4) Adaptive Engine

- Implement adaptive recommendation logic for each age band:
    - Ages 2-4 : developmental_appropriateness, engagement_level, cultural_sensitivity, family_involvement
    - Ages 5-7 : accuracy, engagement_time, cultural_sensitivity, problem_solving_approach[^2]
    - Ages 8-12 : critical_thinking_accuracy, evidence_evaluation_skill, cultural_sensitivity, leadership_effectiveness, independent_learning
- Engine outputs:
    - next_activities[] with difficulty adjustments and cultural focus
    - standards coverage tracking and gap identification
    - rationale and progress notes stored in recommendations table

5) Core App Features

- Child Dashboard:
    - Personalized feed of recommended activities, assessments, achievements
    - Quick progress indicators by subject and standards coverage
    - Offline-capable activity player (pulls offline_pack content)
- Activity Player:
    - Supports kinds: hands_on, creative, reading, quiz, outdoor, group_project, virtual_experiment, etc.
    - Inline rubric guidance and auto-scoring for eligible items
    - Cultural context cards and respect guidelines
- Assessments:
    - Render assessment items, scoring rubrics, adaptive branching
    - Persist attempts; generate feedback and next steps
- Achievements:
    - Real-time tracking against requirements
    - Badge awarding, celebration messages, and parent insights
- Standards Alignment:
    - Toggle for AU/UK/US; show per-activity mapping and coverage
    - Export: CSV/PDF portfolio with standards evidence
- Portfolios:
    - Artifact uploads (images, docs, videos), reflection prompts
    - Auto-ingest best work from assessments/activities with tags
- Parent Dashboard:
    - Multi-country standards toggle, progress analytics, gap analysis
    - Adaptive recommendations and suggested schedules
    - Offline sync status and device management
- Collaboration:
    - Safe, family-moderated exchanges for pen-pal, project sharing (ages 5-7, 8-12)
    - Peer mentorship workflows (ages 8-12 research/leadership)

6) Offline-First and Internationalization

- PWA with Workbox: cache JSON content, images, activity templates
- IndexedDB cache for activities and assessments with versioning
- i18n: English default; structure for Spanish/French/Mandarin expansion per metadata
- Timezone and locale-aware formatting

7) Security \& Privacy

- Role-based access: parent/guardian, learner
- Content moderation pipeline for uploads and messages
- COPPA/GDPR-ready data handling (parental consent, deletion requests)
- Minimal PII storage; encrypt sensitive fields at rest

8) UX/UI

- Design system using Tailwind + Headless UI
- Accessibility: WCAG AA, keyboard navigation, ARIA labels
- Child-friendly modes: simplified UI for Ages 2-4, 5-7
- Dark mode; responsive layout for mobile-first

9) Search \& Discovery

- Local search index (MiniSearch/Lunr) for offline queries
- Filter by age_band, subject, standards, difficulty, duration, cultural_tags
- “Discover by Culture” and “Discover by Skill” browsing

10) Analytics \& Reporting

- Learning trajectory charts per subject and skill
- Standards coverage heatmap by AU/UK/US
- Exportable reports (PDF/CSV) for transitions to traditional schools
- Achievement audit log

11) Testing \& QA

- Unit tests for parsers, adaptive engine, reducers/selectors
- Component tests for ActivityPlayer, AssessmentRunner, StandardsView
- E2E flows: onboarding → import content → complete activity → earn badge → export portfolio
- Performance budgets; Lighthouse PWA checks

12) Developer Tooling

- CLI commands:
    - pnpm content:validate
    - pnpm content:import
    - pnpm seed
    - pnpm build:pwa
    - pnpm report:export --child <id> --country AU|UK|US
- Feature flags:
    - enableWorldLanguages, enableCollab, enableOfflinePacks

Acceptance Criteria

- Content from all provided files is parsed, validated, stored, and visible in the UI with correct standards mapping and age-band filtering.[^4][^1][^3][^5][^2][^6]
- Adaptive recommendations change after completing assessments and activities and respect age-specific weighting.[^2]
- Achievements auto-award when requirements are met and appear in the child and parent dashboards.[^1]
- Parent can switch national standards (AU/UK/US) and see per-activity alignment and coverage mapping; export a standards-aligned portfolio.[^5]
- App installs as a PWA and functions offline for all offline_pack content; syncs when back online.
- Privacy and safety controls are present for collaboration features (family-moderated exchanges).
- Full test suite passes; Lighthouse PWA score ≥90.

Build Order (Milestones)

1) Data layer + content importers + seed
2) Activity/Assessment renderers + adaptive engine MVP
3) Child dashboard + achievements
4) Parent dashboard + standards alignment + portfolio export
5) PWA offline + sync
6) Collaboration features + world languages
7) Analytics/reporting + polish + tests

Notes

- Use strict TypeScript types backed by Zod schemas mirroring JSON structures.
- Keep curriculum fidelity: preserve cultural context, respect guidelines, and accessibility features embedded in content.
- Ensure extendability for future age bands (13-18) and additional country tracks.

Now implement this app end-to-end following the deliverables and acceptance criteria above.

<div style="text-align: center">⁂</div>

[^1]: achievements-ages-5-7.json

[^2]: assessment-ages-5-7.json

[^3]: curriculum-ages-5-7.json

[^4]: curriculum-modules-ages-5-7.json

[^5]: nna-curriculum-ages-8-12.md

[^6]: standards-mapping-ages-5-7.json

