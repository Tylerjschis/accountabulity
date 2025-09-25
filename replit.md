# Overview

This is a mobile-first accountability tracking application built for sales representatives to log their daily activities. The app allows users to record metrics like door-to-door visits, calls made, materials submitted, and jobs sold. It features a clean, modern interface with form submission and history viewing capabilities, currently using local storage for data persistence.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React with TypeScript**: Modern component-based architecture using functional components and hooks
- **Vite**: Fast development server and build tool with hot module replacement
- **Wouter**: Lightweight client-side routing library for navigation
- **Mobile-First Design**: Responsive layout optimized for mobile devices with touch-friendly interfaces

## UI Framework and Styling
- **shadcn/ui Components**: Pre-built, accessible UI components based on Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **CSS Variables**: Theme-based color system supporting light/dark modes
- **Floating Labels**: Custom form inputs with animated floating label design

## State Management and Data Flow
- **React Hook Form**: Form validation and state management with Zod schema validation
- **TanStack Query**: Server state management and caching (prepared for future API integration)
- **Local Storage**: Current data persistence solution for offline-first experience
- **Custom Hooks**: Reusable logic for mobile detection and toast notifications

## Data Layer and Schema
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect configuration
- **Zod Validation**: Runtime type checking and form validation schemas
- **Shared Schema**: Common type definitions used across client and server
- **Database Migration Support**: Configured for schema versioning and updates

## Backend Architecture (Prepared)
- **Express.js Server**: RESTful API with middleware for JSON parsing and error handling
- **TypeScript**: End-to-end type safety across the full stack
- **Route Registration**: Modular API endpoint organization
- **Storage Interface**: Abstracted data layer supporting multiple storage backends

## Development Workflow
- **Hot Reloading**: Vite development server with instant updates
- **TypeScript Strict Mode**: Comprehensive type checking and error prevention
- **Path Aliases**: Clean import paths using @ prefix for client code
- **Build Optimization**: Production builds with code splitting and minification

# External Dependencies

## Database and Storage
- **Neon Database**: Serverless PostgreSQL for production data storage
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **Local Storage API**: Browser-based persistence for offline functionality

## UI and Design System
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first styling with PostCSS processing
- **Lucide Icons**: Modern icon library for consistent visual elements
- **Google Fonts**: Custom typography with Architects Daughter and DM Sans

## Development and Build Tools
- **Replit Plugins**: Cartographer and dev banner for enhanced development experience
- **ESBuild**: Fast bundling for server-side code
- **TypeScript Compiler**: Static type checking and code generation
- **Vite Plugins**: React support and runtime error handling

## Form Handling and Validation
- **React Hook Form**: Performant form library with minimal re-renders
- **Hookform Resolvers**: Integration layer for Zod schema validation
- **Zod**: Runtime type validation and error message generation
- **Date-fns**: Date manipulation and formatting utilities

## Future API Integration
- **TanStack Query**: Prepared for server state synchronization
- **Fetch API**: HTTP client for RESTful API communication
- **Error Handling**: Comprehensive error boundaries and user feedback