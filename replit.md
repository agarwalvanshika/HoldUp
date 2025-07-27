# HoldUp - Workout Tracking Application

## Overview

HoldUp is a modern workout tracking application built with a full-stack TypeScript architecture. The application allows users to create workout sequences, track their exercise sessions, and monitor their fitness progress through an intuitive mobile-first interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management
- **Styling**: Tailwind CSS with custom design system variables
- **UI Components**: Radix UI primitives with custom shadcn/ui components
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom aliases and development plugins

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Database Provider**: Neon Database (@neondatabase/serverless)
- **Session Management**: connect-pg-simple for PostgreSQL session storage
- **Development**: Hot reload with Vite middleware integration

### Mobile-First Design
- Responsive design optimized for mobile devices
- Bottom navigation pattern for mobile UX
- Material Design shadow system
- Custom color scheme with CSS variables

## Key Components

### Database Schema (shared/schema.ts)
- **Workout Sequences**: Template definitions with exercise lists
- **Workouts**: Individual workout sessions with detailed exercise tracking
- **Exercise Tracking**: Supports sets, reps, weight, and completion status
- **Data Validation**: Zod schemas for type-safe data validation

### Storage Layer (server/storage.ts)
- **Interface-based Design**: IStorage interface for flexible implementations
- **Database Storage**: PostgreSQL implementation using Drizzle ORM
- **Database Operations**: CRUD operations for sequences and workouts
- **Data Relationships**: Workouts linked to sequences with aggregated statistics
- **Migration**: Successfully migrated from memory storage to persistent database (January 2025)

### API Routes (server/routes.ts)
- **RESTful Design**: Standard HTTP methods for resource management
- **Workout Sequences**: Create, read, delete operations
- **Workouts**: Full CRUD with recent workouts endpoint
- **Error Handling**: Consistent error responses with proper HTTP status codes
- **Data Validation**: Request validation using Zod schemas

### Frontend Pages
- **Dashboard**: Overview with recent workouts and weekly statistics
- **Create Sequence**: Form-based sequence creation with exercise selection
- **Workout Selection**: Browse and start workout sequences
- **Active Workout**: Real-time workout tracking with timer
- **Workout Summary**: Post-workout statistics and achievements

## Data Flow

1. **Workout Creation Flow**:
   - User creates workout sequence with exercise list
   - Sequence stored in database with metadata
   - Available for selection in workout sessions

2. **Active Workout Flow**:
   - User selects sequence and starts workout
   - Real-time tracking of sets, reps, and weights
   - Timer tracks workout duration
   - Progress saved continuously to database

3. **Data Persistence**:
   - All workout data persisted to PostgreSQL
   - Optimistic updates with error handling
   - Query invalidation for real-time UI updates

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL connection for serverless environments
- **drizzle-orm**: Type-safe database operations
- **@tanstack/react-query**: Server state management and caching
- **express**: Backend web framework
- **react-hook-form**: Form state management
- **zod**: Runtime type validation

### UI Dependencies
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **lucide-react**: Icon system
- **wouter**: Lightweight React router

### Development Dependencies
- **vite**: Build tool and development server
- **tsx**: TypeScript execution for development
- **esbuild**: Production bundling for server code

## Deployment Strategy

### Build Process
- **Client Build**: Vite builds React application to `dist/public`
- **Server Build**: esbuild bundles Express server to `dist/index.js`
- **Database Migrations**: Drizzle Kit manages schema migrations

### Environment Configuration
- **Database**: PostgreSQL connection via DATABASE_URL environment variable
- **Development**: Hot reload with Vite middleware
- **Production**: Optimized static file serving

### Development Workflow
- `npm run dev`: Start development server with hot reload
- `npm run build`: Build both client and server for production
- `npm run db:push`: Push database schema changes
- `npm start`: Run production server

### Deployment Requirements
- Node.js runtime environment
- PostgreSQL database (Neon Database recommended)
- Environment variables for database connection
- Static file serving capability for client assets

The application follows modern full-stack TypeScript patterns with type safety across the entire stack, from database schema to client-side forms. The architecture supports both development flexibility and production scalability.

## Recent Changes

### Database Migration (January 2025)
- Migrated from in-memory storage to PostgreSQL database
- Added database connection layer with Neon Database integration  
- Updated storage implementation to use Drizzle ORM
- All workout sequences and workouts now persist across application restarts
- Schema pushed successfully with proper table creation

### Bug Fixes and UI Updates (January 27, 2025)
- Fixed workout duration display showing "N/A" instead of actual time
- Added input validation to prevent negative values for reps and weight
- Updated color scheme to beige, pastel pink, and pastel green theme
- Resolved database validation errors with proper date conversion in API routes
- Fixed type casting issues in storage layer for workout persistence