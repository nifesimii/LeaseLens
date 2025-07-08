# IFRS 16 Lease Management System

## Overview

This is a comprehensive web application designed to help Nigerian businesses manage lease accounting in compliance with IFRS 16 (International Financial Reporting Standard 16). The system automates lease document processing, calculates lease liabilities and right-of-use (ROU) assets, and generates compliance reports.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Radix UI primitives with custom shadcn/ui components
- **Styling**: Tailwind CSS with custom Nigerian-themed color scheme
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
- **Runtime**: Python 3.11 with FastAPI framework
- **Language**: Python with Pydantic models and type hints
- **Storage**: In-memory storage implementation (MemoryStorage class)
- **File Processing**: FastAPI File/UploadFile for document uploads
- **API Documentation**: Automatic OpenAPI/Swagger documentation
- **Development**: Uvicorn server with hot reload capability

### Database Schema
- **lease_documents**: Stores uploaded lease documents and processing status
- **leases**: Contains lease agreement details and terms
- **lease_calculations**: Stores IFRS 16 calculation results

## Key Components

### Document Processing Pipeline
1. **File Upload**: PDF documents processed through multer middleware
2. **Document AI**: Mock service for OCR and term extraction (ready for Google Document AI integration)
3. **Term Extraction**: Automated extraction of lease terms from documents
4. **Status Tracking**: Real-time processing status updates

### IFRS 16 Calculation Engine
- **Lease Liability Calculator**: Implements present value calculations using incremental borrowing rates
- **ROU Asset Calculator**: Calculates right-of-use assets including initial direct costs
- **Nigerian Market Rates**: Integrated Nigerian borrowing rates and market conditions
- **Extension Options**: Handles lease extension probability calculations

### User Interface Components
- **Dashboard**: Real-time statistics and portfolio overview
- **Document Upload**: Drag-and-drop interface with progress tracking
- **Portfolio Management**: Lease listing with filtering and search
- **Calculations**: Interactive IFRS 16 calculation interface
- **Reports**: Compliance report generation and export

## Data Flow

1. **Document Upload**: Users upload lease documents (PDF format)
2. **Processing**: Documents are processed through Document AI service
3. **Term Extraction**: Lease terms are automatically extracted and stored
4. **Calculation**: IFRS 16 calculations are performed using extracted terms
5. **Storage**: Results are stored in PostgreSQL database
6. **Reporting**: Users can view calculations and generate compliance reports

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Neon PostgreSQL serverless database connection
- **drizzle-orm**: Type-safe database ORM with PostgreSQL support
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/react-***: Accessible UI component primitives
- **wouter**: Lightweight React routing library
- **date-fns**: Date manipulation utilities

### Development Dependencies
- **vite**: Fast build tool and development server
- **typescript**: Type checking and compilation
- **tailwindcss**: Utility-first CSS framework
- **tsx**: TypeScript execution for Node.js

### Future Integrations
- **Google Document AI**: For production OCR and document processing
- **Nigerian Central Bank API**: For real-time interest rates
- **Accounting Software APIs**: For ERP integration

## Deployment Strategy

### Production Build
- **Frontend**: Vite builds React app to `dist/public`
- **Backend**: esbuild compiles TypeScript server to `dist/index.js`
- **Database**: Drizzle migrations applied to PostgreSQL

### Environment Configuration
- **DATABASE_URL**: Neon PostgreSQL connection string
- **NODE_ENV**: Environment mode (development/production)
- **GOOGLE_CLOUD_API_KEY**: For Document AI service (future)

### Hosting Requirements
- **Node.js**: Version 18+ runtime environment
- **PostgreSQL**: Neon serverless database
- **File Storage**: Memory-based (can be extended to cloud storage)

## Changelog

```
Changelog:
- July 08, 2025. Initial setup with comprehensive Nigerian IFRS 16 lease management system
- July 08, 2025. Implemented FastAPI/Python backend as requested by user
  - Created complete FastAPI backend with Nigerian market-specific features
  - Implemented IFRS 16 calculation engine with CBN rates and Nigerian IBR
  - Added mock Document AI service ready for Google Cloud integration
  - Built in-memory storage system for development/testing
  - Integrated Nigerian cities, states, and lease document types
  - Added background document processing with OCR extraction
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```