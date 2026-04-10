# 🍽️ Restaurant & Cafe Backend API

A comprehensive, production-grade backend for a single-vendor restaurant and cafe application supporting **Web, Mobile App, and POS** clients. Built with **TypeScript**, **Express.js**, **MongoDB**, **Socket.IO**, and **Web Push Notifications**.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Data Models](#data-models)
- [Core Modules](#core-modules)
- [Authentication & Authorization](#authentication--authorization)
- [Real-Time Features](#real-time-features)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Scripts](#scripts)

---

## Overview

This backend powers a full-featured restaurant management ecosystem that includes:

- **Customer-facing App/Web** — Browse menu, place orders (dine-in / takeaway / delivery), track orders in real-time, make reservations, earn loyalty points, and receive push notifications.
- **Admin/Manager Dashboard** — Manage branches, tables (with floor map), menu items, orders (KDS/POS workflow), invoices, delivery drivers, analytics, and staff users.
- **Driver App** — Accept delivery jobs, verify delivery via OTP, track earnings, update location and availability.
- **Kitchen Display System (KDS)** — Real-time order streaming via WebSocket for kitchen staff.

### Key Capabilities

|Feature|Description|
|---|---|
|**Multi-Branch Support**|Manage multiple branches with separate tables, menus, and delivery zones|
|**Smart Table Management**|Floor map with coordinates/rotation, live status, locking, multi-floor support|
|**Full Order Lifecycle**|10-step status flow with strict validation and estimated completion time|
|**Delivery Management**|Auto-assign drivers, OTP verification, real-time tracking, radius validation|
|**Smart Reservations**|Auto-slot assignment with capacity-based best-fit and conflict detection|
|**Invoice & Billing**|Tax breakdown (GST/VAT), merged orders, PDF generation support|
|**Analytics Dashboard**|Revenue, peak hours, driver performance, item popularity, export to CSV|
|**Loyalty Program**|Points accumulation (configurable rate) and redemption|
|**Push Notifications**|Web Push (VAPID) + FCM + In-app notifications with preferences|
|**Payments**|**Razorpay** integration (Orders, Verify, Webhook, Refunds)|
|**Marketing**|Coupons (flat/%), Reviews (moderation), Favorites|

---

## Tech Stack

|Layer|Technology|
|---|---|
|**Runtime**|Node.js|
|**Language**|TypeScript (strict mode)|
|**Framework**|Express.js v4|
|**Database**|MongoDB via Mongoose v8|
|**Caching**|Redis (via ioredis)|
|**Real-Time**|Socket.IO v4|
|**Authentication**|JWT (Access + Refresh Rotation) + Account Lockout|
|**Validation**|Zod (Strict Schema Validation)|
|**Payments**|Razorpay|
|**Testing**|Jest + Supertest (Unit & Integration)|
|**CI/CD**|GitHub Actions|
|**Containerization**|Docker + Docker Compose|

---

## Architecture

```
Client Apps (Web / Mobile / POS / KDS)
          │
          ▼
   ┌─────────────┐
   │   Express    │ ← REST API (JSON over HTTPS)
   │   Server     │ ← Socket.IO (Real-time events)
   └──────┬──────┘
          │
   ┌──────┴──────┐
   │  Middleware  │ ← Auth (JWT), Role-Based Access, Branch Access
   └──────┬──────┘
          │
   ┌──────┴──────┐
   │   Routes    │ ← 13 route modules
   └──────┬──────┘
          │
   ┌──────┴──────┐
   │ Controllers │ ← 13 controller modules (business logic)
   └──────┬──────┘
          │
   ┌──────┴──────┐
   │   Models    │ ← 9 Mongoose models (MongoDB ODM)
   └──────┬──────┘
          │
          ▼
   ┌─────────────┐
   │   MongoDB   │
   └─────────────┘
```

### Request Flow

1. Client sends HTTP request or connects via WebSocket
2. Express middleware chain: `JSON parser → CORS → Helmet → Morgan`
3. Route-level middleware: `verifyToken / optionalVerifyToken → authorizeRole → checkBranchAccess`
4. Controller handles business logic, interacts with Models
5. WebSocket `broadcast()` emits real-time events to relevant branch rooms
6. Push notifications sent asynchronously for order status changes

---

## Project Structure

```
backend/
├── src/
│   ├── index.ts                    # Entry point — Express app, HTTP server, MongoDB, Socket.IO init
│   ├── controllers/                # Business logic (13 controllers)
│   │   ├── authController.ts       # Register, Login, Refresh Token
│   │   ├── menuController.ts       # Menu CRUD
│   │   ├── orderController.ts      # Order lifecycle, service requests, driver assignment
│   │   ├── tableController.ts      # Table CRUD, floor map, lock/unlock
│   │   ├── deliveryController.ts   # Delivery driver lifecycle, auto-assign, OTP verify
│   │   ├── reservationController.ts# Smart reservation with auto-slot assignment
│   │   ├── branchController.ts     # Branch CRUD
│   │   ├── invoiceController.ts    # Invoice generation from orders
│   │   ├── analyticsController.ts  # Dashboard stats, revenue, peak hours, driver perf
│   │   ├── loyaltyController.ts    # Points retrieval and redemption
│   │   ├── notificationController.ts# Web Push subscribe, send, get, mark read
│   │   ├── driverController.ts     # Driver orders, OTP verify, earnings, status
│   │   └── userController.ts       # User CRUD (admin management)
│   ├── models/                     # Mongoose schemas (9 models)
│   │   ├── User.ts                 # User with roles (admin/manager/staff/driver/customer)
│   │   ├── Menu.ts                 # Menu items with modifier groups
│   │   ├── Order.ts                # Orders with full delivery/dine-in/takeaway support
│   │   ├── Table.ts                # Tables with floor map positioning
│   │   ├── Branch.ts               # Branches with GeoJSON location & delivery zones
│   │   ├── Reservation.ts          # Reservations with multi-table support
│   │   ├── Invoice.ts              # Invoices with tax breakdown
│   │   ├── Notification.ts         # In-app notification storage
│   │   └── NotificationSubscription.ts # Web Push subscription storage
│   ├── routes/                     # Express route definitions (13 route files)
│   ├── middleware/                  # Custom middleware
│   │   ├── authMiddleware.ts       # JWT verify, optional verify, role authorization
│   │   └── branchMiddleware.ts     # Branch-level access control
│   ├── services/                   # Shared services
│   │   └── websocketService.ts     # Socket.IO init + broadcast helper
│   └── scripts/                    # Seed data and verification scripts
│       ├── seed.ts                 # Database seeder (admin, branch, tables, menu, customer)
│       ├── add_drivers.ts          # Add driver users
│       ├── reset_users.ts          # Reset user data
│       └── ...                     # Various verification and test scripts
├── package.json
├── tsconfig.json
└── .gitignore
```

---

## Data Models

### User
Unified user model supporting 5 roles: `admin`, `manager`, `staff`, `driver`, `customer`.
- Stores dietary preferences (vegetarian, spicy, allergies)
- Driver-specific details: vehicle type, license, availability, live location, earnings
- Refresh token stored for secure token rotation

### Menu (MenuItem)
- Linked to a branch (optional — global items have no branchId)
- Supports **modifier groups** (e.g., "Size" → Small/Medium/Large) with min/max select, prices, and defaults
- Tracks availability, prep time, stock, and dietary flags

### Order
The most complex model with support for:
- 3 order types: `dine-in`, `takeaway`, `delivery`
- 10 status states with strict transition validation
- Per-item status tracking for KDS granularity
- Delivery details: OTP, proof image, timestamps
- Guest checkout (name + phone) for unauthenticated orders
- Table linking, driver assignment, rejected driver tracking
- Service requests: `clean_table`, `help`, `bill`
- Estimated completion time calculation

### Table
- Floor map positioning with `coordinates (x, y)` and `rotation`
- Shapes: `round`, `square`, `rectangle`
- Statuses: `available`, `reserved`, `occupied`, `dirty`, `blocked`
- Optimistic locking with `lockedBy` (device/session ID) + `lockExpiresAt`
- Compound index: unique table number per branch

### Branch
- GeoJSON `Point` location with `2dsphere` index for geospatial queries
- Delivery zones with radius and fee configuration
- Manager assignment

### Reservation
- Smart auto-slot assignment: best-fit table by capacity, overlap detection
- Multi-table reservations
- Status: `pending`, `confirmed`, `cancelled`, `completed`, `no-show`, `late`
- Source tracking: `web`, `app`, `phone`, `walk-in`
- Compound index on branchId + time range

### Invoice
- Supports merged orders (multiple orderIds)
- Tax breakdown array with name, rate, and amount
- Auto-generated invoice numbers (`INV-{timestamp}`)

### Notification / NotificationSubscription
- In-app notification storage with read/unread status
- Web Push subscription with VAPID endpoint and keys

---

## Core Modules

### 1. Authentication (`/api/auth`)
- Email + password registration with bcrypt hashing (salt rounds: 10)
- Login returns short-lived access token (15min) + long-lived refresh token (7 days)
- Refresh token rotation with server-side storage for invalidation
- Supports driver registration with vehicle details

### 2. Menu Management (`/api/menu`)
- Full CRUD with admin/manager-only write access
- Branch-specific or global menu items
- Category-based filtering
- Modifier groups with validation (min/max select)

### 3. Order Management (`/api/orders`)
- **Create**: Calculates estimated completion time from menu prep times, supports guest checkout
- **Status Flow**: Strict state machine with allowed transitions
- **Auto Table Management**: Marks table occupied on dine-in order, frees on completion
- **Auto Driver Assignment**: Triggers on delivery orders reaching "ready" status
- **Service Requests**: Customers can request table cleaning, help, or bill
- **Real-Time**: Broadcasts all order events via Socket.IO

### 4. Table Management (`/api/tables`)
- Full CRUD + interactive floor map endpoint
- Dynamic status computation: combines static status with active reservations & orders
- **Lock/Unlock**: Pessimistic locking for concurrent table selection (default 10min expiry)

### 5. Delivery Management (`/api/delivery`)
- **Auto-assign**: Finds available driver, excludes rejected drivers
- **Driver Actions**: Accept/reject jobs, update location, toggle availability
- **OTP Verification**: 4-digit OTP generated on order creation, verified at delivery
- **Earnings**: Auto-calculated on delivery completion

### 6. Reservations (`/api/reservations`)
- Smart auto-slot assignment: smallest-capacity-first fitting, temporal overlap check
- Branch + date filtering
- Status management

### 7. Analytics (`/api/analytics`)
- Dashboard stats: total sales, total orders, active orders, total customers
- Revenue analytics: by order type, over time (hourly/daily), filterable by period
- Peak hour analysis
- Driver performance: deliveries count, earnings, average delivery time

### 8. Loyalty Program (`/api/loyalty`)
- Points query and redemption

### 9. Notifications (`/api/notifications`)
- Web Push subscription management
- Push notification delivery with expired subscription cleanup
- In-app notification storage, retrieval (last 20), mark read (single/all)

---

## Authentication & Authorization

### Roles
| Role | Access Level |
|---|---|
| `admin` | Full access to all branches, users, settings |
| `manager` | Branch-level management (tables, menu, orders, staff) |
| `staff` | Order management, table management |
| `driver` | Delivery-specific endpoints only |
| `customer` | Own orders, reservations, loyalty, notifications |

### Middleware Chain
1. **`verifyToken`** — Validates JWT from `Authorization: Bearer <token>` header
2. **`optionalVerifyToken`** — Attempts token validation but continues as guest if absent/invalid
3. **`authorizeRole(roles[])`** — Checks user role against allowed roles
4. **`checkBranchAccess`** — Validates manager belongs to the branch being accessed

### Token Strategy
- **Access Token**: 15-minute expiry, contains `{ id, role }`
- **Refresh Token**: 7-day expiry, stored in User document, enables token rotation

---

## Real-Time Features

### Socket.IO Events

| Event | Direction | Description |
|---|---|---|
| `newOrder` | Server → Branch Room | New order placed |
| `orderUpdated` | Server → Branch Room | Order status changed |
| `orderDeleted` | Server → Branch Room | Order deleted |
| `serviceRequest` | Server → Branch Room | Customer requests service (clean/help/bill) |
| `orderUpdate` | Server → All | Generic order update (driver events) |
| `driver:delivery-completed` | Server → All | Driver completed a delivery |

### Room Structure
- Clients join rooms by `branchId` and/or `userId` on connection
- Branch-specific events are scoped to the branch room
- Driver and delivery events are broadcast globally

---

## Getting Started

### Prerequisites
- Node.js v18+ (LTS recommended)
- MongoDB v6+ (local or Atlas)
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env   # Edit with your values
```

### Development

```bash
# Start development server with hot-reload
npm run dev
```

Server starts on `http://localhost:5000` by default.

### Production Build

```bash
# Compile TypeScript
npm run build

# Start production server
npm start
```

### Seed Database

```bash
# Run the seeder script (creates admin, branch, tables, menu items, customer)
npx ts-node src/scripts/seed.ts
```

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5000` | Server port |
| `MONGODB_URI` | Yes | `mongodb://127.0.0.1:27017/restaurant-db` | MongoDB connection string |
| `JWT_SECRET` | Yes | `default_secret` | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | Yes | `refresh_secret` | Secret for signing refresh tokens |
| `VAPID_PUBLIC_KEY` | Yes | *hardcoded* | VAPID public key for Web Push |
| `VAPID_PRIVATE_KEY` | Yes | *hardcoded* | VAPID private key for Web Push |

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with Nodemon + ts-node |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production build |

### Utility Scripts (in `src/scripts/`)

| Script | Description |
|---|---|
| `seed.ts` | Seeds database with admin user, branch, tables, menu items, and a test customer |
| `add_drivers.ts` | Adds driver users to the database |
| `createDriver.ts` | Creates a single driver |
| `create_second_driver.ts` | Creates a second driver for testing |
| `reset_users.ts` | Resets all user data |
| `checkUsers.ts` | Lists all users in the database |
| `check_branches.ts` | Lists all branches |
| `test_db.ts` | Tests database connectivity |
| `manualAssign.ts` | Manually assigns a driver to an order |
| `verify_delivery.ts` | Verifies delivery flow end-to-end |
| `verify_smart_table.ts` | Verifies smart table management |

---

## License

Private — All rights reserved.
