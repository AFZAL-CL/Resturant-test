# 🚀 Production Readiness Roadmap — Improvements & Remaining Work

> This document outlines all remaining work, improvements, and new features necessary to make this backend a **fully production-ready, enterprise-grade single-vendor restaurant/cafe platform**. Everything here is **additive** — no existing functionality is removed.
>
> Items are prioritized: 🔴 Critical (must-fix before production) → 🟡 Important (should-have) → 🟢 Nice-to-have (enterprise polish)

---

## Table of Contents

1. [Security & Authentication](#1-security--authentication)
2. [Input Validation & Error Handling](#2-input-validation--error-handling)
3. [Database & Performance](#3-database--performance)
4. [API Architecture & Code Quality](#4-api-architecture--code-quality)
5. [Order & Payment System](#5-order--payment-system)
6. [Delivery System](#6-delivery-system)
7. [Menu & Inventory Management](#7-menu--inventory-management)
8. [Table & Reservation System](#8-table--reservation-system)
9. [Notification System](#9-notification-system)
10. [Analytics & Reporting](#10-analytics--reporting)
11. [DevOps, Observability & Infrastructure](#11-devops-observability--infrastructure)
12. [New Feature Additions](#12-new-feature-additions)
13. [Testing](#13-testing)
14. [Documentation & Developer Experience](#14-documentation--developer-experience)

---

## 1. Security & Authentication

### 🔴 Critical

- [ ] **Move VAPID keys to environment variables** — Currently hardcoded in `notificationController.ts`. This is a security vulnerability. Both `publicVapidKey` and `privateVapidKey` must come from `.env`.
- [ ] **Remove default secrets from code** — `JWT_SECRET` falls back to `'default_secret'` and `JWT_REFRESH_SECRET` falls back to `'refresh_secret'`. Remove these fallbacks and enforce `.env` requirement; fail fast on startup if not set.
- [ ] **Remove console.log of credentials** — `authController.ts` line 45 logs `{ email, password }` on every login attempt. This is a critical security leak in production.
- [ ] **Add rate limiting** — No rate limiting exists on any endpoint, especially critical on `/api/auth/login`, `/api/auth/register`, and `/api/auth/refresh-token`. Use `express-rate-limit` with different tiers (auth: strict, general: moderate).
- [ ] **Implement password strength validation** — No validation on password strength. Add Zod schema requiring minimum 8 characters, uppercase, lowercase, number, special character.
- [ ] **Implement logout endpoint** — No logout endpoint exists. Add `POST /api/auth/logout` that clears the refresh token from the database, effectively invalidating the session.
- [ ] **Add CORS configuration** — Currently `cors()` is used with no origin restrictions (allows `*`). Configure allowed origins from environment variables.
- [ ] **Socket.IO CORS hardened** — WebSocket also allows `origin: "*"`. Restrict to known frontend domains.
- [ ] **Implement refresh token rotation** — On every refresh, issue a new refresh token and invalidate the old one (already partially implemented, needs completing).
- [ ] **Add account lockout** — After N failed login attempts, temporarily lock the account to prevent brute-force attacks.

### 🟡 Important

- [ ] **Implement OTP/Phone-based authentication** — User model has optional password for "guest users or OTP only" but no OTP flow exists. Implement SMS-based OTP login for customers (using Twilio, MSG91, or similar).
- [ ] **Add email verification** — No email verification on registration. Send verification email with token; only allow login after verification.
- [ ] **Add password reset flow** — Implement `POST /api/auth/forgot-password` and `POST /api/auth/reset-password` endpoints with email-based token flow.
- [ ] **Add API key authentication for external integrations** — For third-party POS systems, delivery aggregators, or webhook consumers.
- [ ] **Implement RBAC permissions matrix** — Currently role-based but coarse-grained. Add granular permissions (e.g., `orders.read`, `orders.update`, `menu.delete`) and a permissions matrix stored in database.
- [ ] **Add `branchId` to User model for staff** — The `branchMiddleware.ts` has a TODO noting this is needed for proper branch access control for staff members.
- [ ] **Helmet security headers tuning** — Helmet defaults are good but should be configured for CSP, HSTS, and feature policies specific to the app.

### 🟢 Nice-to-have

- [ ] **Add OAuth2/Social Login** — Google, Apple Sign-In for customers.
- [ ] **Implement session management dashboard** — Allow admins to see active sessions and revoke specific refresh tokens.
- [ ] **Add IP whitelisting for admin endpoints** — Extra security layer for admin/manager APIs.

---

## 2. Input Validation & Error Handling

### 🔴 Critical

- [ ] **Add Zod validation schemas to ALL endpoints** — Zod is installed but not used anywhere. Every route should validate request body, params, and query using Zod schemas. This is the single biggest reliability improvement.
  - Create `src/validators/` directory with schema files per module
  - Add `validateRequest` middleware that validates `req.body`, `req.params`, `req.query`
  - Key schemas needed: `registerSchema`, `loginSchema`, `createOrderSchema`, `createMenuItemSchema`, `createReservationSchema`, `createTableSchema`, `createBranchSchema`, `createInvoiceSchema`
- [ ] **Add global error handler middleware** — No global error handler exists. Unhandled errors will crash the server. Add `app.use((err, req, res, next) => ...)` with proper error formatting.
- [ ] **Sanitize error responses** — Currently `error` objects (including stack traces) are sent to clients via `res.status(500).json({ message: '...', error })`. In production, never expose raw error objects. Return structured error codes only.
- [ ] **Add ObjectId validation** — No validation that path params like `:id` are valid MongoDB ObjectIds. Invalid IDs cause 500 errors instead of 400. Use a middleware or Zod to validate.
- [ ] **Prevent NoSQL injection** — `req.body` fields are passed directly to Mongoose queries. While Mongoose has some built-in protections, explicit sanitization using `express-mongo-sanitize` is required.
- [ ] **Add request size limits per route** — Global `50mb` JSON limit is too large. Set appropriate limits per route (e.g., 1MB for order creation, 10MB for image uploads).

### 🟡 Important

- [ ] **Standardize API response format** — Responses are inconsistent (some return `{ message }`, others return raw objects). Create a response wrapper:
  ```typescript
  interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: { code: string; message: string; details?: any };
    meta?: { page: number; limit: number; total: number };
  }
  ```
- [ ] **Add request ID tracking** — Generate a unique request ID for every request (UUID). Include in response headers and logs for debugging.
- [ ] **Validate enum values server-side** — Order types, status values, payment methods, etc. should be validated against expected enums before database operations.

---

## 3. Database & Performance

### 🔴 Critical

- [ ] **Add database connection retry logic** — Current `mongoose.connect` has no retry logic. If MongoDB is temporarily unavailable, the server crashes. Implement exponential backoff with configurable max retries.
- [ ] **Add database health check endpoint** — Add `GET /api/health` that checks MongoDB connection status, server uptime, and memory usage.
- [ ] **Add pagination to all list endpoints** — No endpoints support pagination. `getOrders`, `getUsers`, `getMenuItems`, `getInvoices`, etc. will return unbounded result sets as data grows. Add `page`, `limit`, `skip` support.
- [ ] **Add missing database indexes** — Performance-critical queries lack indexes:
  - `Order`: compound index on `{ branchId, status, type }`, `{ customerId, createdAt }`, `{ driverId, status }`
  - `Menu`: index on `{ branchId, category, isAvailable }`
  - `Invoice`: index on `{ branchId, generatedAt }`
  - `Notification`: index on `{ userId, read, createdAt }`
- [ ] **Fix `require()` inside controllers** — `orderController.ts` uses `require('../models/Table').default` and `require('../models/Menu').default` inside async functions. This is a circular dependency workaround that prevents proper tree-shaking and adds per-request overhead. Restructure imports properly.

### 🟡 Important

- [ ] **Add Redis caching** — Frequently accessed data should be cached:
  - Menu items (changes infrequently, read heavily)
  - Branch details
  - Table floor map
  - Active session/token blacklist
  - Rate limit counters
- [ ] **Add connection pooling configuration** — Configure Mongoose connection pool size based on expected concurrency.
- [ ] **Add MongoDB transactions** — Critical operations span multiple documents (e.g., creating invoice + updating orders, assigning driver + updating order). These need atomic transactions using MongoDB sessions.
- [ ] **Implement soft deletes** — `deleteOrder`, `deleteUser`, `deleteTable` use hard deletes. Add `isDeleted: boolean` and `deletedAt: Date` fields; filter them out in queries. This allows data recovery and audit trails.
- [ ] **Add database migration tooling** — Use `migrate-mongo` or similar for managing schema changes in production.

### 🟢 Nice-to-have

- [ ] **Add read replicas support** — Configure Mongoose for read/write splitting with MongoDB replica sets.
- [ ] **Implement data archival** — Move completed orders older than N months to a cold storage collection to keep the primary collection performant.

---

## 4. API Architecture & Code Quality

### 🔴 Critical

- [ ] **Refactor inline business logic** — Controllers contain raw business logic mixed with HTTP concerns. Extract into a proper service layer:
  ```
  src/services/
  ├── orderService.ts          # Order creation, status transitions, cleanup
  ├── deliveryService.ts       # Driver assignment, OTP, earnings
  ├── reservationService.ts    # Smart slot assignment, conflict detection
  ├── invoiceService.ts        # Tax calculation, invoice generation
  ├── notificationService.ts   # Push notification orchestration
  ├── analyticsService.ts      # Aggregation queries
  └── authService.ts           # Token management, password hashing
  ```
- [ ] **Remove duplicate controller logic** — `verifyDeliveryOtp` exists in both `deliveryController.ts` and `driverController.ts` with slightly different behavior. Consolidate into a single service method.
- [ ] **Add TypeScript strict return types** — Controllers use `any` types extensively. Add proper TypeScript interfaces for all request/response types.
- [ ] **Remove `as any` casts** — Multiple `as any` casts throughout the codebase bypass type safety. Replace with proper typed interfaces.

### 🟡 Important

- [ ] **Add API versioning** — No API versioning. Add `/api/v1/` prefix for all current routes and implement versioning strategy for future changes.
- [ ] **Implement proper dependency injection** — Instead of `require()` inside functions, use a DI container or constructor injection for testability.
- [ ] **Add ESLint + Prettier** — No linting or formatting configuration exists. Add `eslint` with TypeScript rules and `prettier` for consistent code style.
- [ ] **Add `.env.example` file** — Create a template `.env.example` listing all required environment variables with placeholder values.
- [ ] **Add `tsconfig.json` strictness** — Enable `noImplicitAny`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`.
- [ ] **Separate HTTP layer from business logic** — Use the Repository pattern for database access:
  ```
  Controller → Service → Repository → Model
  ```

### 🟢 Nice-to-have

- [ ] **Add OpenAPI/Swagger documentation** — Auto-generate API docs from code using `swagger-jsdoc` and serve via `swagger-ui-express`.
- [ ] **Implement CQRS pattern for analytics** — Separate read and write operations for analytics queries to avoid impacting operational database performance.

---

## 5. Order & Payment System

### 🔴 Critical

- [ ] **Implement payment gateway integration** — No actual payment processing exists. Integrate with:
  - **Razorpay / Stripe** for card and UPI payments
  - **Webhook handlers** for payment confirmation
  - **Payment intent creation** on order placement
  - **Refund processing** for cancelled orders
  - Payment status should be updated via webhooks, not client-side
- [ ] **Fix order total calculation server-side** — Currently, `subtotal` and `total` come from the client. The server should calculate all financial values from menu item prices and modifiers to prevent price manipulation.
- [ ] **Add order modification** — No way to modify an order after creation (add/remove items, change table). Add `PUT /api/orders/:id` for pre-confirmed order modifications.
- [ ] **Implement proper cancellation flow** — No cancellation reason, no refund trigger, no customer notification on cancellation. Add:
  - Cancellation reason (required)
  - Auto-refund trigger for prepaid orders
  - Customer notification
  - Kitchen notification to stop preparation

### 🟡 Important

- [ ] **Add coupon/promo code system** — Create `Coupon` model with:
  - Code, discount type (flat/percentage), amount, min order value
  - Usage limits (global and per-user), validity period
  - Add `POST /api/orders/validate-coupon` and apply coupon on order creation
- [ ] **Implement loyalty points earning** — Points exist in User model but are never earned. Add automated earning:
  - Earn X points per ₹100 spent
  - Bonus points for specific categories/items
  - Points-to-discount conversion rate
- [ ] **Add order re-ordering** — Let customers re-order previous orders with one click. `POST /api/orders/:id/reorder`
- [ ] **Implement estimated delivery time refinement** — Current estimation is simplistic (max prep + buffer + flat delivery). Improve with:
  - Current kitchen load (active orders count)
  - Historical average prep time per item
  - Distance-based delivery time (using Google Maps/OSRM API)
- [ ] **Add tip support** — Allow customers to add tip to order for drivers/staff.
- [ ] **Implement split bill** — Allow splitting a dine-in order bill among multiple payment methods or people.
- [ ] **Add kitchen capacity management** — When kitchen is overloaded (too many active preparing orders), auto-adjust estimated times or temporarily disable ordering.

### 🟢 Nice-to-have

- [ ] **Implement scheduled orders** — Allow customers to place orders for future delivery/pickup with a specific time slot.
- [ ] **Add recurring order subscriptions** — Meal plans or recurring deliveries for regular customers.

---

## 6. Delivery System

### 🔴 Critical

- [ ] **Add delivery radius validation** — No validation that the delivery address falls within the branch's configured delivery zones. Validate coordinates against delivery zone radius before accepting order.
- [ ] **Implement proper delivery fee calculation** — Currently flat fee. Calculate based on:
  - Distance from branch to delivery address
  - Delivery zone configuration (branch has zone-based fee structure)
  - Surge pricing during peak hours
- [ ] **Add delivery status webhook/SSE** — Real-time delivery tracking currently relies only on Socket.IO. Add Server-Sent Events (SSE) or webhook support for mobile app clients that may not maintain persistent WebSocket connections.

### 🟡 Important

- [ ] **Implement geofencing** — Detect when driver is near the restaurant (auto trigger "picked up") or near the delivery location.
- [ ] **Add delivery route optimization** — When driver has multiple orders (future), optimize the delivery route.
- [ ] **Add driver ratings** — After delivery completion, allow customers to rate the driver (1–5 stars + optional comment).
- [ ] **Add delivery proof photo** — Require driver to upload a photo of the delivered order as proof (field exists in model but flow is not enforced).
- [ ] **Implement driver earnings payout system** — Track daily/weekly earnings and implement payout requests/reports.
- [ ] **Add estimated arrival push notifications** — Notify customer at key checkpoints: driver assigned, food picked up, driver nearby, arrived.
- [ ] **Handle driver app crash/offline** — If driver goes offline during a delivery, auto-reassign after timeout or alert admin.

### 🟢 Nice-to-have

- [ ] **Add live driver location tracking on map** — Broadcast driver location updates every 10s via Socket.IO for real-time map tracking.
- [ ] **Implement heat map for delivery demand** — Visualize delivery demand by area for strategic driver positioning.

---

## 7. Menu & Inventory Management

### 🟡 Important

- [ ] **Implement stock/inventory tracking** — `stock` field exists in Menu model but is never decremented on order. Implement:
  - Auto-decrement stock on order placement
  - Auto-mark item unavailable when stock reaches 0
  - Stock replenishment endpoint for admins
  - Low stock alerts (push notification to admin)
- [ ] **Add menu item scheduling** — Allow items to be available only during specific hours (e.g., breakfast menu 7AM–11AM, happy hour specials).
- [ ] **Add menu item variants** — Support item variants (e.g., different sizes with different base prices) beyond modifier groups.
- [ ] **Implement category management** — Categories are just strings. Create a `Category` model with:
  - Name, description, image, display order, parent category (for nested categories)
  - `isActive` flag for seasonal categories
- [ ] **Add popular/trending items** — Track order frequency per item and expose `GET /api/menu/popular` endpoint.
- [ ] **Implement dietary/allergen filtering** — Beyond vegetarian/spicy, add comprehensive allergen tags (nuts, dairy, gluten, etc.) and filtering.
- [ ] **Add menu image upload** — Currently `image` is a URL string. Implement image upload with:
  - File upload endpoint using `multer`
  - Cloud storage (AWS S3, Cloudinary, or Firebase Storage)
  - Image resizing and optimization

### 🟢 Nice-to-have

- [ ] **Menu item recipes/cost tracking** — Track ingredient costs per item for profit margin analytics.
- [ ] **AI-powered menu recommendations** — Based on customer order history, suggest items.

---

## 8. Table & Reservation System

### 🟡 Important

- [ ] **Add reservation reminders** — Send push notifications/SMS to customers before their reservation:
  - 24 hours before
  - 1 hour before
  - On no-show (15 min after start time)
- [ ] **Implement waitlist system** — When no tables are available, allow customers to join a waitlist with estimated wait time.
- [ ] **Add recurring reservations** — Support weekly/monthly recurring reservations for regular customers.
- [ ] **Implement table merge/split** — Allow combining adjacent tables for large parties or splitting them back.
- [ ] **Add reservation calendar view API** — Return all reservations for a date range in a calendar-friendly format.
- [ ] **QR code ordering flow** — Complete the QR-to-order flow:
  - Customer scans QR on table → opens menu → places order linked to table
  - Currently only `getTableById` exists for QR, need full ordering flow integration
- [ ] **Add table turn time tracking** — Track average dining time per table for better reservation scheduling.
- [ ] **Implement automatic table status cleanup** — Periodic job to:
  - Expire stale locks (already in schema, needs cron job)
  - Reset tables from "dirty" to "available" after cleaning time
  - Mark no-show reservations

### 🟢 Nice-to-have

- [ ] **3D floor map support** — Support multiple floor levels with 3D coordinate system.
- [ ] **Table preference learning** — Track customer table preferences and suggest their preferred tables.

---

## 9. Notification System

### 🔴 Critical

- [ ] **Add Firebase Cloud Messaging (FCM)** — Web Push (VAPID) only works for web browsers. For native mobile apps (Android/iOS), implement FCM push notifications. Store FCM tokens alongside or instead of web push subscriptions.
- [ ] **Add notification preferences** — Allow customers to control which notifications they receive:
  - Order updates (on/off)
  - Promotional notifications (on/off)
  - Reservation reminders (on/off)

### 🟡 Important

- [ ] **Add email notifications** — Implement email sending for:
  - Order confirmation
  - Invoice/receipt
  - Reservation confirmation
  - Password reset
  - Use nodemailer with SMTP (or SendGrid/SES)
- [ ] **Add SMS notifications** — For OTP delivery, order status updates, reservation reminders using Twilio/MSG91.
- [ ] **Implement notification templates** — Hardcoded strings in controllers. Move to template system with variable interpolation.
- [ ] **Add admin broadcast notifications** — Allow admin to send promotional push notifications to all/filtered customers.
- [ ] **Add notification history pagination** — Currently limited to last 20. Add proper pagination.
- [ ] **Implement notification batching** — Multiple rapid status updates should be batched to avoid notification spam.

---

## 10. Analytics & Reporting

### 🟡 Important

- [ ] **Add date range support to all analytics** — Currently only revenue supports period filtering. Add `startDate`/`endDate` params to all analytics endpoints.
- [ ] **Add item-level analytics** — Top selling items, worst performing items, category-wise breakdown.
- [ ] **Add customer analytics** — New vs returning customers, average order value per customer, customer lifetime value, churn rate.
- [ ] **Implement financial reports** — Daily/weekly/monthly P&L, tax reports, GST/VAT compliance reports, exportable to CSV/PDF.
- [ ] **Add real-time dashboard** — Broadcast live analytics updates via Socket.IO for admin dashboard (orders/minute, current revenue, active kitchen orders).
- [ ] **Add reservation analytics** — No-show rate, average booking-to-arrival time, table utilization rate, peak booking days.
- [ ] **Implement export to CSV/Excel** — All reports should be downloadable in CSV/XLSX format.

### 🟢 Nice-to-have

- [ ] **Add predictive analytics** — Demand forecasting based on historical data (day of week, season, events).
- [ ] **Customer segmentation** — RFM (Recency, Frequency, Monetary) analysis for targeted marketing.

---

## 11. DevOps, Observability & Infrastructure

### 🔴 Critical

- [ ] **Add structured logging** — Replace `console.log`/`console.error` with a proper logging library (`winston` or `pino`) with:
  - Log levels (error, warn, info, debug)
  - JSON structured output for log aggregation
  - Request correlation IDs
  - Sensitive data masking
- [ ] **Add graceful shutdown** — No graceful shutdown handler. Implement `SIGTERM`/`SIGINT` handlers that:
  - Stop accepting new connections
  - Wait for active requests to complete
  - Close MongoDB connection
  - Close Socket.IO connections
- [ ] **Add health check endpoint** — `GET /api/health` returning database status, uptime, memory usage, version.
- [ ] **Environment configuration management** — Create separate config files for development, staging, production. Validate all required env vars on startup.
- [ ] **Add Docker support** — Create `Dockerfile` and `docker-compose.yml` for containerized deployment with MongoDB.
- [ ] **Configure production CORS** — Restrict allowed origins, methods, and headers for production.

### 🟡 Important

- [ ] **Add application monitoring** — Integrate APM (Application Performance Monitoring) with Sentry, New Relic, or Datadog.
- [ ] **Implement centralized error tracking** — Send all unhandled errors to Sentry or similar service.
- [ ] **Add CI/CD pipeline** — GitHub Actions or similar for:
  - Lint → Test → Build → Deploy
  - Separate staging and production deployments
- [ ] **Add database backup automation** — Scheduled MongoDB backups with retention policy. Consider `mongodump` cron job or MongoDB Atlas automated backups.
- [ ] **Add SSL/TLS termination** — Configure HTTPS either at the app level or via reverse proxy (Nginx/Caddy).
- [ ] **Add compression middleware** — `compression` middleware for gzipping API responses.
- [ ] **Implement process manager** — Use PM2 or similar for process management with clustering, auto-restart, and log management.
- [ ] **Add request timeout middleware** — Prevent long-running requests from holding connections indefinitely.

### 🟢 Nice-to-have

- [ ] **Implement blue-green deployment** — Zero-downtime deployments.
- [ ] **Add Kubernetes manifests** — For cloud-native container orchestration.
- [ ] **Implement CDN for static assets** — If serving menu images from this backend.

---

## 12. New Feature Additions

### 🟡 Important — Core Business Features

- [ ] **Customer Review & Rating System** — Create `Review` model:
  - Rate order (1-5 stars), individual items, overall experience
  - Text review + photo upload
  - Admin moderation (approve/reject/reply)
  - Average rating displayed on menu items
  - `GET /api/reviews/item/:itemId`, `POST /api/reviews`, `GET /api/reviews/branch/:branchId`

- [ ] **Coupon & Promotion Engine** — Create `Coupon` model:
  - Fixed/percentage discounts with min order value
  - Per-user and global usage limits
  - Date range validity, first-order-only coupons
  - Auto-apply best discount option
  - `POST /api/coupons`, `GET /api/coupons/validate`

- [ ] **Customer Address Book** — Create `Address` model:
  - Multiple saved addresses per customer
  - Default address selection
  - Address validation and geocoding
  - `GET /api/addresses`, `POST /api/addresses`, `PUT /api/addresses/:id`, `DELETE /api/addresses/:id`

- [ ] **Favorites/Wishlist** — Allow customers to save favorite menu items:
  - `POST /api/favorites/:menuItemId`, `GET /api/favorites`, `DELETE /api/favorites/:menuItemId`

- [ ] **Customer Feedback System** — Allow feedback after dine-in/delivery:
  - Overall satisfaction rating
  - Food quality, service, ambience (dine-in), delivery time
  - Admin dashboard for feedback overview

- [ ] **Staff Management Module** — Create staff scheduling and management:
  - Shift management (assign staff to shifts/branches)
  - Attendance tracking
  - Role-based kitchen station assignment
  - `GET /api/staff/schedule`, `POST /api/staff/shifts`

- [ ] **Kitchen Display System (KDS) API** — Enhance KDS support:
  - `GET /api/kds/orders` — filtered for kitchen (only preparing/ready)
  - Per-station item routing (e.g., grill station, drinks station)
  - Item-level status updates
  - Average prep time tracking
  - `PUT /api/kds/items/:itemId/status`

### 🟢 Nice-to-have — Advanced Features

- [ ] **Multi-language/i18n Support** — Localize menu items, notification templates, and error messages.
- [ ] **Digital Menu QR Code Generator** — Generate and manage QR codes per table with customizable landing pages.
- [ ] **Customer Chat/Support** — In-app chat between customer and restaurant staff.
- [ ] **Ingredient/Allergen Database** — Manage ingredients per menu item with allergen flags and display to customers.
- [ ] **Happy Hour / Dynamic Pricing** — Time-based pricing rules that auto-apply discounts during configurable periods.
- [ ] **Gift Cards & Wallet Top-up** — Prepaid wallet system for customers with top-up, balance check, and auto-deduct.
- [ ] **Referral Program** — Refer-a-friend system with reward points for both referrer and referee.
- [ ] **Operating Hours Management** — Configure branch operating hours, holiday schedules, temporary closures. Block orders outside operating hours.
- [ ] **Audit Log** — Log all admin/staff actions (who did what, when) for accountability and compliance.
- [ ] **Webhook System** — `POST /api/webhooks` — Allow external systems to subscribe to order events (for accounting, CRM, etc.).
- [ ] **Export/Import Menu Data** — Bulk CSV/JSON import/export for menu items.

---

## 13. Testing

### 🔴 Critical

- [ ] **Add unit test framework** — Set up Jest or Vitest with TypeScript support. Zero tests currently exist.
- [ ] **Add unit tests for all services** — After extracting service layer, unit test each service:
  - Order service: status transitions, total calculations, driver assignment
  - Auth service: password hashing, token generation, token validation
  - Reservation service: slot assignment, conflict detection
  - Invoice service: tax calculations

### 🟡 Important

- [ ] **Add integration tests** — Test full API request/response cycles using Supertest:
  - Auth flow: register → login → refresh → access protected route
  - Order flow: create → update status → complete
  - Delivery flow: create order → assign driver → verify OTP → mark delivered
  - Reservation flow: create → check table availability → cancel
- [ ] **Add database test fixtures** — Seed test database with known data for deterministic testing.
- [ ] **Add API contract tests** — Verify request/response shapes match documented schemas.
- [ ] **Set up test CI/CD** — Run all tests on every PR before merge.

### 🟢 Nice-to-have

- [ ] **Add load/performance tests** — Using k6 or Artillery to verify the system handles expected concurrency.
- [ ] **Add end-to-end tests** — Full flow tests from customer order to delivery completion.

---

## 14. Documentation & Developer Experience

### 🟡 Important

- [ ] **Create `.env.example` file** — Template with all required variables and descriptions.
- [ ] **Add inline JSDoc comments** — Document all controller functions, service methods, and model interfaces.
- [ ] **Create Postman/Insomnia collection** — Exported API collection with example requests for all endpoints.
- [ ] **Add CONTRIBUTING.md** — Guidelines for code style, PR process, commit conventions.
- [ ] **Add CHANGELOG.md** — Track version history and release notes.
- [ ] **Add deployment guide** — Step-by-step guide for deploying to VPS, Docker, or cloud platforms (AWS/GCP/DigitalOcean).
- [ ] **Create database ER diagram** — Visual entity-relationship diagram of all models.

---

## Priority Summary

| Priority | Count | Description |
|---|---|---|
| 🔴 Critical | ~20 | Security vulnerabilities, data integrity, zero-test-coverage, missing validation |
| 🟡 Important | ~55 | Core business features, code quality, monitoring, payment integration |
| 🟢 Nice-to-have | ~20 | Advanced features, enterprise polish, optimization |

### Recommended Implementation Order

1. **Phase 1 — Security Hardening** (Week 1-2): Rate limiting, VAPID to env, remove logs, CORS, validation with Zod
2. **Phase 2 — Code Quality** (Week 2-3): Service layer extraction, error handling, TypeScript strictness, linting
3. **Phase 3 — Core Missing Features** (Week 3-5): Payment gateway, stock management, cancellation flow, server-side price calculation
4. **Phase 4 — Testing & CI/CD** (Week 5-6): Jest setup, unit tests for services, integration tests, CI pipeline
5. **Phase 5 — Infrastructure** (Week 6-7): Docker, health checks, structured logging, graceful shutdown, database indexes
6. **Phase 6 — New Features** (Week 7-10): Reviews, coupons, address book, KDS enhancements, FCM, email notifications
7. **Phase 7 — Advanced/Polish** (Week 10+): Analytics refinement, audit logs, webhooks, scheduled orders, multi-language
