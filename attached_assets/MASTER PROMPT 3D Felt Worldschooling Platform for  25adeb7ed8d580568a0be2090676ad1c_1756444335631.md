# MASTER PROMPT: 3D Felt Worldschooling Platform for Nomad Nurture Academy

## Cohesive Design System & Modern Technology Stack

### **Updated Character System with Design Consistency**

**Ages 5-7: "Buddy" - Bordoodle Puppy Guide**

- **Personality:** Highly intelligent, gentle, patient with children, eager to please
- **Voice Characteristics:** Warm, encouraging, playful with soft barks and excited energy
- **Educational Role:** Celebrates small wins, provides patient guidance, encourages exploration
- **Visual Design:** Fluffy felt-textured golden/cream Bordoodle with bright, friendly eyes
- **Design Language:** Consistent felt texture, soft shadows, and warm color palette across all UI elements

### **Critical Above-the-Fold Optimization Strategy**

Transform the hero section into an immediate conversion powerhouse that captures worldschooling parents within the crucial 8-second attention window:

**Hero Section Requirements:**

- **Instant Value Proposition:** "Start Your Child's Global Learning Adventure Today - Free!"
- **Compelling Visual Hook:** 3D felt world map with animated learning characters
- **Friction-Free Trial Access:** One-click "Try 3 Activities Free" button (no signup required)
- **Social Proof Integration:** "Join 247+ families exploring right now" with real-time counter
- **Trust Indicators:** "No Credit Card - COPPA Compliant - Cancel Anytime"

---

## **STEP-BY-STEP IMPLEMENTATION FOR REPLIT**

### **Phase 1: Foundation Setup & Unified Design System**

**Timeline: Week 1**

**Prompt for Replit:**

```
Create a modern React 18+ application with Next.js 14 and TypeScript for Nomad Nurture Academy:

PROJECT SETUP:
- Initialize Next.js 14 with TypeScript and App Router
- Install dependencies:
  * @react-three/fiber @react-three/drei (3D graphics)
  * framer-motion (animations)
  * tailwindcss (utility-first CSS)
  * @radix-ui/react-* (accessible components)
  * lucide-react (consistent icons)
  * zustand (state management)
  * react-hook-form (forms)
  * zod (validation)

DESIGN SYSTEM FOUNDATION:
Create a comprehensive Tailwind-based felt design system:

// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        felt: {
          warm: '#F4E4C1',    // Cream felt
          earth: '#8B7355',   // Brown felt
          sage: '#9CAF88',    // Green felt
          sky: '#A8C8EC',     // Blue felt
          sunset: '#F4A261',  // Orange felt
        }
      },
      boxShadow: {
        'felt': '0 8px 32px rgba(0, 0, 0, 0.12), inset 0 2px 0 rgba(255, 255, 255, 0.3)',
        'felt-pressed': '0 4px 16px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
      },
      fontFamily: {
        'child-friendly': ['Fredoka One', 'cursive'],
        'parent': ['Inter', 'sans-serif'],
      }
    }
  }
}

// components/ui/felt-components.tsx
Create reusable felt UI components:
- FeltButton (with hover states and animations)
- FeltCard (consistent shadow and texture)
- FeltInput (form elements with felt styling)
- FeltProgress (progress bars with felt texture)

COMPONENT ARCHITECTURE:
Set up atomic design structure:
- /components/ui (base components)
- /components/blocks (composite components)
- /components/layouts (page layouts)
- /app/(routes) (Next.js app router structure)

RESPONSIVE & ACCESSIBILITY:
- Mobile-first Tailwind breakpoints
- Focus management with Radix UI
- ARIA labels and semantic HTML
- Color contrast meeting WCAG 2.1 AA
- Screen reader compatibility

Generate complete folder structure, package.json, and base component library.

```

### **Phase 2: Hero Section with Conversion Focus**

**Timeline: Week 2**

**Prompt for Replit:**

```
Create a high-converting hero section with consistent design language:

HERO COMPONENT (app/page.tsx):
Build HeroSection component with:

VISUAL HIERARCHY:
- Animated headline using Framer Motion with felt letter styling
- Progressive disclosure of content with staggered animations
- Prominent "Start Free Adventure" CTA with micro-interactions
- Trust indicators with consistent felt button styling

3D FELT LANDSCAPE (components/HeroLandscape.tsx):
- Use @react-three/fiber for WebGL rendering
- Floating felt islands with consistent material properties
- Interactive Buddy character with smooth animations
- Performance-optimized with LOD (Level of Detail)
- Fallback 2D version for low-performance devices

CONVERSION OPTIMIZATION:
- A/B testing setup using feature flags
- Analytics events for user interactions
- Loading states with felt-themed skeletons
- Progressive enhancement strategy

COHESIVE STYLING:
- Consistent felt texture across all elements
- Unified color palette from design system
- Typography scale matching parent/child interfaces
- Smooth transitions between all states

MOBILE-FIRST DESIGN:
- Touch-friendly interaction zones (min 44px)
- Reduced motion preferences respected
- Optimal performance on mobile devices
- Consistent spacing using Tailwind scale

Include complete React components with TypeScript, Tailwind classes, and Framer Motion animations.

```

### **Phase 3: Character System with Voice AI Integration**

**Timeline: Week 3**

**Prompt for Replit:**

```
Implement unified character system with modern voice AI:

CHARACTER COMPONENTS:
Create character components with consistent design language:

// components/characters/BuddyPuppy.tsx
- Felt-textured 3D model using Three.js
- Consistent animation library with Framer Motion
- Voice AI integration using modern Web APIs
- State management with Zustand

VOICE AI IMPLEMENTATION:
// hooks/useVoiceAI.ts
- Web Speech API with fallback strategies
- Real-time speech recognition with error handling
- Text-to-speech with voice selection
- Context-aware responses based on learning progress

CHARACTER INTERACTION SYSTEM:
// components/CharacterProvider.tsx
- Context-based character selection
- Smooth transitions with consistent animations
- Persistent preferences using localStorage
- Progress celebration with unified feedback system

DESIGN CONSISTENCY:
- Shared component library for all characters
- Consistent felt textures and materials
- Unified color palette and typography
- Accessibility features across all interactions

PERFORMANCE OPTIMIZATION:
- Lazy loading of 3D assets
- Efficient animation loops
- Memory management for voice processing
- Progressive loading based on device capabilities

Include TypeScript interfaces, component implementations, and integration patterns.

```

### **Phase 4: Activity System with Gamification**

**Timeline: Week 4**

**Prompt for Replit:**

```
Create interactive activity system with consistent UI/UX:

ACTIVITY CARD SYSTEM:
// components/activities/ActivityCard.tsx
Build with unified design principles:

3D TRANSFORMATION EFFECTS:
- Consistent felt book opening animations
- Shared transition library using Framer Motion
- Interactive feedback with haptic-like effects
- Progressive disclosure of content

GAMIFICATION SYSTEM:
// components/gamification/
- Achievement system with felt patch designs
- Progress tracking with consistent visual language
- XP system using unified coin animations
- Skill trees with felt pathway aesthetics

ACTIVITY TYPES:
Create consistent templates for:
- PassportChallenge: 3D exploration with felt stamps
- TimeZoneRace: Interactive clock with felt elements
- CultureDetective: Story-based learning with character integration

PARENT-CHILD UI CONSISTENCY:
- Shared component library between interfaces
- Consistent data visualization across dashboards
- Unified notification and feedback systems
- Seamless transitions between parent and child views

STATE MANAGEMENT:
- Zustand stores for activity progress
- Optimistic updates with error handling
- Real-time synchronization between parent/child interfaces
- Offline support with IndexedDB

Include complete activity framework with TypeScript, shared components, and state management.

```

### **Phase 5: Unified Dashboard System**

**Timeline: Week 5**

**Prompt for Replit:**

```
Create cohesive dashboard system for parents and children:

DASHBOARD ARCHITECTURE:
// app/dashboard/
Build unified dashboard with shared components:

PARENT DASHBOARD (app/dashboard/parent/):
// components/dashboard/ParentDashboard.tsx
- Progress visualization with consistent felt aesthetics
- Real-time activity monitoring using shared components
- Family management with unified form components
- Settings panel with consistent toggle/input styling

CHILD DASHBOARD (app/dashboard/child/):
// components/dashboard/ChildDashboard.tsx
- Simplified interface using same component library
- Age-appropriate data visualization
- Achievement gallery with consistent felt badge system
- Activity launcher with unified card design

SHARED COMPONENTS:
// components/dashboard/shared/
- ProgressCard: Unified progress visualization
- ActivityLog: Consistent activity history display
- NotificationCenter: Shared notification system
- SettingsPanel: Unified settings interface

DESIGN CONSISTENCY:
- Single Tailwind theme across all interfaces
- Shared component props and styling patterns
- Consistent spacing, typography, and color usage
- Unified icon library (Lucide React)

RESPONSIVE DESIGN:
- Mobile-first approach for both interfaces
- Consistent breakpoints and layout patterns
- Touch-friendly interactions across all devices
- Progressive enhancement for advanced features

DATA SYNCHRONIZATION:
- Real-time updates using WebSocket
- Optimistic UI updates with error handling
- Offline support with consistent fallback states
- Cross-interface state synchronization

Include complete dashboard architecture with shared components and TypeScript interfaces.

```

### **Phase 6: Advanced Features & Production Polish**

**Timeline: Week 6**

**Prompt for Replit:**

```
Implement advanced features with production-ready optimizations:

ADVANCED VOICE SYSTEM:
// hooks/useAdvancedVoice.ts
Dual AI Implementation:
- LocalSpeechAdapter: Web Speech API with offline capability
- CloudSpeechAdapter: Advanced NLU/LLM integration
- Automatic fallback with consistent user experience
- Voice adapter switching with unified interface

// components/VoiceNavigation.tsx
- Intent routing with consistent command patterns
- Multilingual support with shared language detection
- Push-to-talk interface with felt-styled controls
- Error handling with consistent feedback patterns

OFFLINE CAPABILITIES:
// service-worker/
- Progressive Web App with consistent caching strategies
- Background sync with unified queue management
- Offline activity support with consistent UI states
- Asset preloading with shared loading patterns

PARENTAL CONTROLS:
// components/settings/ParentalControls.tsx
- Screen time management with consistent timer UI
- Content filtering with unified toggle patterns
- Privacy controls with shared permission interfaces
- Settings synchronization across devices

PERFORMANCE OPTIMIZATION:
- Code splitting with consistent loading states
- Asset optimization with shared lazy loading patterns
- Memory management with unified disposal patterns
- Bundle analysis with size monitoring

TESTING SUITE:
// __tests__/
- Component testing with consistent test patterns
- Integration testing across parent/child interfaces
- Performance testing with shared metrics
- Accessibility testing with unified standards

DEPLOYMENT PREPARATION:
- Environment configuration with Replit Secrets
- CDN strategy with consistent asset organization
- Analytics implementation with unified tracking
- SEO optimization with shared meta management

QUALITY ASSURANCE:
- TypeScript strict mode across all components
- ESLint/Prettier with consistent code formatting
- Performance budgets with shared monitoring
- Accessibility audits with unified standards

DELIVERABLES:
- Complete application with unified design system
- Comprehensive component library documentation
- Performance optimization report
- Accessibility compliance verification
- Production deployment configuration

ACCEPTANCE CRITERIA:
- Consistent design language across all interfaces
- Mobile performance: LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms
- Lighthouse scores ≥ 90 for all metrics
- Accessibility compliance (WCAG 2.1 AA)
- Cross-browser compatibility (Chrome, Firefox, Safari, Edge)
- Responsive design on all device sizes
- Offline functionality with consistent user experience

Include complete application code, documentation, and deployment configuration.

```

---

## **UNIFIED DESIGN PRINCIPLES**

### **Visual Consistency**

- **Single Color Palette:** Felt-inspired colors used consistently across parent and child interfaces
- **Typography Hierarchy:** Clear distinction between child-friendly and parent-focused text
- **Component Library:** Shared UI components ensure visual consistency
- **Animation Language:** Consistent motion principles using Framer Motion

### **Technical Excellence**

- **Modern Stack:** Next.js 14, TypeScript, Tailwind CSS for maintainable code
- **Performance First:** Optimized for mobile devices with consistent loading patterns
- **Accessibility:** WCAG 2.1 AA compliance across all interfaces
- **Offline Support:** Progressive Web App with consistent offline experience

### **Conversion-Focused Success Metrics**

**Primary KPIs:**

- Trial Signup Rate: Target 15%+ from hero section visits
- Time to First Activity: Under 60 seconds from landing
- Trial-to-Paid Conversion: Target 25%+ within 14 days
- Above-the-Fold Engagement: 70%+ click-through rate

**Technical Performance Targets:**

- Largest Contentful Paint: Under 2.5 seconds
- First Input Delay: Under 100ms
- Cumulative Layout Shift: Under 0.1
- Mobile Lighthouse Score: 90+ across all metrics

This comprehensive approach ensures a cohesive, delightful user experience across all interfaces while leveraging modern web technologies for optimal performance and maintainability.