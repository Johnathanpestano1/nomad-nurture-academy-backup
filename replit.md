# Nomad Nurture Academy

## Overview

Nomad Nurture Academy is a worldschooling educational platform designed for families with children aged 2-12 who travel while learning. The application provides a comprehensive learning management system with an adaptive AI engine, gamified learning experiences, offline-first capabilities, and community features. The platform supports both parent dashboards for tracking progress and child-friendly interfaces for engaging learning activities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with playful modern color palette inspired by Khan Academy Kids and Duolingo (primary purple, ocean teal, forest green, coral pink, sunshine yellow)
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management with optimistic updates
- **Component Structure**: Modular component architecture with clear separation between parent and child interfaces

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
  - Community features (forums, events)
  - Location-based features for travel planning

### Authentication & Authorization
- **Authentication Provider**: Replit Auth with OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions for persistence
- **Access Control**: Role-based permissions separating parent and child access
- **Child Safety**: COPPA/GDPR compliant design with parental controls

### Offline-First Architecture
- **Strategy**: Core learning content designed for offline availability
- **Sync Mechanism**: Auto-sync when internet connection is restored
- **Storage**: Local storage with conflict resolution for offline data

### Gamification System
- **Achievement System**: Country-themed passport stamps and cultural badges
- **Progress Tracking**: Star-based rewards and learning streaks
- **Avatar System**: Customizable avatars for children
- **Social Features**: Friend connections and progress sharing

## External Dependencies

### Database & Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting
- **Replit Platform**: Development and deployment environment with integrated authentication

### UI & Component Libraries
- **Radix UI**: Accessible component primitives for dialogs, dropdowns, forms
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **React Hook Form**: Form handling with validation

### Development & Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across the application
- **Drizzle Kit**: Database migrations and schema management
- **ESBuild**: Fast JavaScript bundler for production

### Fonts & Typography
- **Google Fonts**: Nunito (headings), Inter (body text), and additional font families
- **Font Strategy**: Preloaded fonts for performance optimization

### Query & Data Management
- **TanStack Query**: Server state management with caching and background updates
- **Zod**: Runtime type validation for API responses and form data
- **Date-fns**: Date manipulation and formatting utilities

The architecture prioritizes modularity, type safety, and user experience while supporting the unique requirements of traveling families who need reliable offline functionality and engaging educational content.