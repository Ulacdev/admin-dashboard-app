# Archive Flow Fix

## Current Issues
- Archive endpoints set `isArchived: true` on main tables instead of moving to Archive table
- Inconsistent archiving across different modules
- Archive page expects data in Archive table but endpoints don't put it there

## Required Changes

### 1. Update Archive Endpoints
- [x] `/api/events/[id]/archive` - Move event to Archive table
- [x] `/api/users/[id]/archive` - Move user to Archive table
- [x] `/api/participants/[id]/archive` - Move participant to Archive table
- [x] `/api/financial/[id]/archive` - Move financial record to Archive table

### 2. Update Main API Routes
- [x] `/api/users/route.ts` DELETE method - Use Archive table instead of archivedEvent
- [x] `/api/participants/route.ts` DELETE method - Use Archive table
- [x] `/api/financial/route.ts` DELETE method - Use Archive table

### 3. Update Archive Page
- [x] Ensure archive page properly displays and manages Archive table data
- [x] Fix restore functionality to move data back to main tables

### 4. Testing
- [x] Test archive flow from each module
- [x] Test restore functionality
- [x] Test permanent delete
