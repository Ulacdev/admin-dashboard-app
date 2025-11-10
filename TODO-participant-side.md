# Participant Side Module Implementation

## Overview
Implement the Participant Side module for the Event MIS system, including secure registration with admin approval, login flow, and participant dashboard.

## Tasks

### 1. Update Prisma Schema
- [ ] Update Participant model: add status ("PendingApproval" | "Registered" | "Rejected"), institution, contact, password
- [ ] Add EventRegistration model for transaction history
- [ ] Add Notification model
- [ ] Change database provider from SQLite to MySQL (update datasource)
- [ ] Run prisma migrate

### 2. Authentication Setup
- [ ] Install and configure NextAuth.js with Credentials Provider
- [ ] Update login API to handle participant statuses
- [ ] Create participant session handling

### 3. Participant Registration
- [ ] Create /register page with form validation (react-hook-form + zod)
- [ ] Create /api/register API route
- [ ] Hash passwords with bcrypt
- [ ] Set initial status to "PendingApproval"

### 4. Participant Login Flow
- [ ] Update /login page for participants
- [ ] Check status: PendingApproval -> show message, Rejected -> show message, Registered -> allow access
- [ ] Redirect to /user/dashboard on success

### 5. Participant Dashboard Layout
- [ ] Create /user/layout.tsx with sidebar and header
- [ ] Create sidebar component with navigation: Dashboard, My Events, Transaction History, Profile Settings, Logout
- [ ] Create header with participant name and profile dropdown

### 6. Dashboard Page (/user/dashboard)
- [ ] Welcome message with participant name
- [ ] Cards: Total Events Joined, Upcoming Events, Completed Events
- [ ] Fetch data via API

### 7. My Events Page (/user/events)
- [ ] Fetch events via EventRegistration relation
- [ ] Categories: All, Upcoming, Completed
- [ ] Event cards with status badges
- [ ] Join event functionality

### 8. Transaction History Page (/user/transactions)
- [ ] Display event registrations history
- [ ] Columns: Event Name, Date Registered, Status
- [ ] DataTable or card-based list

### 9. Profile Settings Page (/user/profile)
- [ ] Form for updating name, email (readonly), contact, password
- [ ] Profile picture upload (optional)
- [ ] API for updating participant data

### 10. Notifications (Optional)
- [ ] Notification dropdown in header
- [ ] API for fetching notifications
- [ ] Mark as read functionality

### 11. Admin Approval Integration
- [ ] Update admin participants page to show PendingApproval participants
- [ ] Add Approve/Reject actions
- [ ] Create notification on approve/reject
- [ ] Update participant status

### 12. API Routes
- [ ] /api/user/dashboard - participant stats
- [ ] /api/user/events - participant's events
- [ ] /api/user/transactions - registration history
- [ ] /api/profile - update profile
- [ ] /api/notifications - notifications
- [ ] /api/participants/approve - approve participant
- [ ] /api/participants/reject - reject participant

### 13. UI Components
- [ ] Status badges with colors
- [ ] Responsive design
- [ ] Toast notifications
- [ ] Loading states

### 14. Testing
- [ ] Test registration flow
- [ ] Test approval/rejection
- [ ] Test login with different statuses
- [ ] Test dashboard functionality
