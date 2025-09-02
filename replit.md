# Replit.md

## Overview

ProjectScope AI is a comprehensive full-stack application designed to help students and professionals showcase their technical skills through automated analysis of their work. The system generates "proof cards" by analyzing GitHub repositories, live applications, uploaded projects, Product Requirements Documents (PRDs), and Jupyter notebooks. Built as a modern monorepo with TypeScript throughout, it features a React frontend with shadcn/ui components, an Express.js backend, PostgreSQL database with Drizzle ORM for type-safe database operations, and an autonomous AI agent orchestrator that performs multi-tool analysis workflows with vibecoding detection to identify AI-generated code.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React with TypeScript**: Modern React application using hooks and functional components
- **Vite Build System**: Fast development server and optimized production builds
- **shadcn/ui Component Library**: Pre-built, accessible UI components with Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens and dark mode support
- **Wouter Router**: Lightweight client-side routing library
- **TanStack Query**: Server state management for API calls and caching
- **D3.js Integration**: Data visualization for skill network graphs and analytics

### Backend Architecture
- **Express.js Server**: RESTful API with TypeScript
- **Drizzle ORM**: Type-safe database operations with schema validation
- **Zod Schema Validation**: Runtime type checking for API requests and responses
- **Modular Route Structure**: Organized API endpoints for authentication, artifacts, and analysis
- **In-Memory Storage Interface**: Abstracted storage layer for easy testing and potential database swapping

### Database Design
- **PostgreSQL with Drizzle**: Strongly typed schema definitions
- **User Management**: Email-based authentication with optional GitHub integration
- **Artifact System**: Flexible content storage supporting multiple source types (GitHub, URLs, uploads)
- **Skill Evidence Tracking**: Confidence-based skill mapping with visibility controls
- **Analysis Results**: Structured storage for AI summaries, live checks, provenance analysis, and PRD reviews

### Authentication Strategy
- **Magic Link Authentication**: Email-based passwordless authentication
- **GitHub OAuth Integration**: Optional GitHub account linking for repository access
- **Session Management**: Cookie-based sessions with JWT tokens
- **Privacy-First Design**: User-controlled visibility settings for all data

### External Dependencies

- **@neondatabase/serverless**: PostgreSQL database connection for Neon hosting
- **@radix-ui/***: Accessible UI component primitives
- **@tanstack/react-query**: Server state management and caching
- **drizzle-orm & drizzle-kit**: Type-safe ORM with migration tools
- **zod**: Runtime schema validation
- **d3**: Data visualization library
- **wouter**: Lightweight React router
- **tailwindcss**: Utility-first CSS framework
- **vite**: Modern build tool and dev server
- **express**: Node.js web framework
- **tsx**: TypeScript execution for development

The system is designed with privacy as a core principle, allowing users to control exactly what information is shared publicly while maintaining detailed internal analysis for personal use.