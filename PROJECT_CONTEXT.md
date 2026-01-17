# Water Delivery System - Project Context

## System Overview
- **Backend**: Node.js/PostgreSQL with JWT authentication
- **Frontend**: React/TypeScript with Vite
- **User Hierarchy**: Admin → Supplier → Customer
- **Admin Login**: mgmg@gmail.com/2122

## Key Features
- Hierarchical user management
- Daily availability calendar for suppliers
- 5:00 PM order cutoff system
- 1-2 bottle limit per customer request
- Current week availability scope

## Database Tables
- users, water_requests, delivery_logs, supplier_settings, daily_availability

## Critical Implementation Notes
- Use manual date formatting (YYYY-MM-DD) not toISOString()
- Current week logic: Sunday-Saturday
- JWT tokens in localStorage
- Bottle quantities are 20L each
- Type definitions in src/lib/types.ts

## Architecture
- **Clean workspace**: Removed all Supabase dependencies and files
- **API Layer**: REST API in src/lib/api.js
- **Authentication**: JWT-based auth context
- **Database**: PostgreSQL with setup.js initialization

## Recent Changes
- Cleaned workspace: removed Supabase files and dependencies
- Renamed supabase.ts to types.ts for clarity
- Updated type definitions to match current system