# 📡 API Endpoints Reference

> **Base URL**: `http://localhost:5000/api/v1`
>
> **Auth Header**: `Authorization: Bearer <accessToken>` (where required)
>
> **Content-Type**: `application/json`

---

## Table of Contents

1. [Authentication](#1-authentication)
2. [Users](#2-users)
3. [Branches](#3-branches)
4. [Menu](#4-menu)
5. [Orders](#5-orders)
6. [Tables](#6-tables)
7. [Reservations](#7-reservations)
8. [Invoices](#8-invoices)
9. [Delivery](#9-delivery)
10. [Driver](#10-driver)
11. [Analytics](#11-analytics)
12. [Loyalty](#12-loyalty)
13. [Notifications](#13-notifications)

---

## 1. Authentication

### `POST /api/auth/register`

Register a new user account.

**Auth**: None

**Request Body**:
```json
{
  "name": "string (required)",
  "email": "string (required, unique)",
  "phone": "string (required, unique)",
  "password": "string (required)",
  "role": "string (optional, default: 'customer') — enum: admin | manager | staff | driver | customer",
  "driverDetails": {
    "vehicleType": "string (required if role=driver)",
    "licenseNumber": "string (required if role=driver)"
  }
}
```

**Response** `201`:
```json
{
  "message": "User registered successfully."
}
```

**Error Responses**:
- `400` — `{ "message": "User already exists with this email or phone." }`
- `500` — `{ "message": "Server error", "error": "..." }`

---

### `POST /api/auth/login`

Authenticate user and receive tokens.

**Auth**: None

**Request Body**:
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

**Response** `200`:
```json
{
  "token": "string (JWT access token, 15min expiry)",
  "refreshToken": "string (JWT refresh token, 7d expiry)",
  "user": {
    "id": "string (MongoDB ObjectId)",
    "name": "string",
    "email": "string",
    "role": "string",
    "driverDetails": { "vehicleType": "string", "licenseNumber": "string", "isAvailable": true, "earnings": 0 }
  }
}
```

**Error Responses**:
- `400` — `{ "message": "Invalid credentials." }`

---

### `POST /api/auth/refresh-token`

Get a new access token using a valid refresh token.

**Auth**: None

**Request Body**:
```json
{
  "refreshToken": "string (required)"
}
```

**Response** `200`:
```json
{
  "token": "string (new JWT access token)"
}
```

**Error Responses**:
- `401` — `{ "message": "Refresh Token is required" }`
- `403` — `{ "message": "Invalid Refresh Token" }`

---

## 2. Users

### `GET /api/users`

Get all users. Supports filtering by role.

**Auth**: Required — Roles: `admin`, `manager`

**Query Parameters**:
| Param | Type | Required | Description |
|---|---|---|---|
| `role` | string | No | Filter by role (`admin`, `manager`, `staff`, `driver`, `customer`) |

**Response** `200`:
```json
[
  {
    "_id": "string",
    "name": "string",
    "email": "string",
    "phone": "string",
    "role": "string",
    "loyaltyPoints": 0,
    "preferences": { "vegetarian": false, "spicy": false, "allergies": [] },
    "driverDetails": { "vehicleType": "string", "licenseNumber": "string", "isAvailable": true, "currentLocation": { "lat": 0, "lng": 0 }, "earnings": 0 },
    "createdAt": "ISO date",
    "updatedAt": "ISO date"
  }
]
```

---

### `GET /api/users/:id`

Get a single user by ID. Password field is excluded.

**Auth**: Required — Roles: `admin`, `manager`

**Response** `200`: Single user object (same as above)

**Error**: `404` — `{ "message": "User not found" }`

---

### `PUT /api/users/:id`

Update a user's details. Supports password change.

**Auth**: Required — Roles: `admin`, `manager`

**Request Body**:
```json
{
  "name": "string (optional)",
  "email": "string (optional)",
  "phone": "string (optional)",
  "role": "string (optional)",
  "password": "string (optional — will be hashed)",
  "driverDetails": {
    "vehicleType": "string",
    "licenseNumber": "string",
    "isAvailable": true
  }
}
```

**Response** `200`: Updated user object (password excluded)

---

### `DELETE /api/users/:id`

Delete a user permanently.

**Auth**: Required — Roles: `admin`

**Response** `200`:
```json
{ "message": "User deleted successfully" }
```

---

## 3. Branches

### `GET /api/branches`

Get all active branches.

**Auth**: None (public)

**Response** `200`:
```json
[
  {
    "_id": "string",
    "name": "string",
    "address": "string",
    "location": { "type": "Point", "coordinates": [longitude, latitude] },
    "phone": "string",
    "managerId": "string (ObjectId)",
    "deliveryZones": [{ "name": "string", "radius": 5, "fee": 30 }],
    "isActive": true,
    "createdAt": "ISO date",
    "updatedAt": "ISO date"
  }
]
```

---

### `GET /api/branches/:id`

Get a single branch by ID.

**Auth**: None (public)

**Response** `200`: Single branch object

**Error**: `404` — `{ "message": "Branch not found" }`

---

### `POST /api/branches`

Create a new branch.

**Auth**: Required — Roles: `admin`

**Request Body**:
```json
{
  "name": "string (required)",
  "address": "string (required)",
  "location": {
    "type": "Point",
    "coordinates": [72.8777, 19.0760]
  },
  "phone": "string (required)",
  "managerId": "string (ObjectId, optional)",
  "deliveryZones": [
    { "name": "string", "radius": 5, "fee": 30 }
  ]
}
```

**Response** `201`: Created branch object

**Error**: `403` — `{ "message": "Access denied. Admin only." }`

---

### `PUT /api/branches/:id`

Update a branch.

**Auth**: Required — Roles: `admin`, `manager`

**Request Body**: Same as create (all fields optional)

**Response** `200`: Updated branch object

---

## 4. Menu

### `GET /api/menu`

Get all menu items. Supports filtering by category.

**Auth**: None (public)

**Query Parameters**:
| Param | Type | Required | Description |
|---|---|---|---|
| `category` | string | No | Filter by category (e.g., `starters`, `mains`, `desserts`) |

**Response** `200`:
```json
[
  {
    "_id": "string",
    "branchId": "string | null",
    "name": "string",
    "description": "string",
    "price": 299,
    "category": "string",
    "image": "string (URL)",
    "isAvailable": true,
    "isVegetarian": false,
    "isSpicy": true,
    "prepTime": 15,
    "stock": 50,
    "modifierGroups": [
      {
        "name": "Size",
        "required": true,
        "minSelect": 1,
        "maxSelect": 1,
        "options": [
          { "name": "Small", "price": 0, "isDefault": true },
          { "name": "Large", "price": 50, "isDefault": false }
        ]
      }
    ],
    "createdAt": "ISO date",
    "updatedAt": "ISO date"
  }
]
```

---

### `GET /api/menu/branch/:branchId`

Get menu items for a specific branch (includes global items with no branchId).

**Auth**: None (public)

**Query Parameters**:
| Param | Type | Required | Description |
|---|---|---|---|
| `category` | string | No | Filter by category |

**Response** `200`: Array of menu item objects

---

### `POST /api/menu`

Create a new menu item.

**Auth**: Required — Roles: `admin`, `manager`

**Request Body**:
```json
{
  "branchId": "string (ObjectId, optional — null for global item)",
  "name": "string (required)",
  "description": "string (optional)",
  "price": "number (required)",
  "category": "string (required)",
  "image": "string (URL, optional)",
  "isAvailable": "boolean (optional, default: true)",
  "modifiers": [
    {
      "name": "string",
      "required": true,
      "minSelect": 1,
      "maxSelect": 1,
      "options": [{ "name": "string", "price": 0, "isDefault": false }]
    }
  ]
}
```

**Response** `201`: Created menu item object

---

### `PUT /api/menu/:id`

Update a menu item.

**Auth**: Required — Roles: `admin`, `manager`

**Request Body**: Any fields from create (all optional)

**Response** `200`: Updated menu item object

**Error**: `404` — `{ "message": "Menu item not found" }`

---

### `DELETE /api/menu/:id`

Delete a menu item.

**Auth**: Required — Roles: `admin`, `manager`

**Response** `200`:
```json
{ "message": "Menu item deleted successfully" }
```

---

## 5. Orders

### `POST /api/orders`

Create a new order. Supports guest checkout (no auth required).

**Auth**: Optional — `optionalVerifyToken` (links to customer account if token present)

**Request Body**:
```json
{
  "branchId": "string (ObjectId, required)",
  "customerId": "string (ObjectId, optional — auto-detected from token)",
  "tableId": "string (ObjectId or table number string, optional for dine-in)",
  "tableNumber": "string (optional, alternative to tableId)",
  "type": "string (required) — enum: dine-in | takeaway | delivery",
  "items": [
    {
      "menuItemId": "string (ObjectId, required)",
      "name": "string",
      "quantity": 2,
      "price": 299,
      "modifiers": [
        { "groupName": "Size", "optionName": "Large", "price": 50 }
      ],
      "totalPrice": 648
    }
  ],
  "subtotal": "number (required)",
  "tax": "number (optional, default: 0)",
  "deliveryFee": "number (optional, default: 0)",
  "discount": "number (optional, default: 0)",
  "total": "number (required)",
  "paymentMethod": "string (optional) — enum: cash | card | upi | wallet",
  "deliveryAddress": {
    "street": "string",
    "city": "string",
    "zip": "string",
    "coordinates": [72.8777, 19.0760]
  },
  "specialInstructions": "string (optional)",
  "status": "string (optional, default: 'pending')",
  "paymentStatus": "string (optional, default: 'pending')",
  "guestInfo": {
    "name": "string (required for guest orders)",
    "phone": "string (required for guest orders)"
  }
}
```

**Response** `201`:
```json
{
  "_id": "string",
  "branchId": "string",
  "customerId": "string | null",
  "tableId": "string | null",
  "tableNumber": "string | null",
  "type": "dine-in",
  "status": "pending",
  "items": [...],
  "subtotal": 500,
  "tax": 25,
  "deliveryFee": 0,
  "discount": 0,
  "total": 525,
  "paymentStatus": "pending",
  "paymentMethod": "cash",
  "estimatedCompletionTime": "ISO date",
  "deliveryDetails": { "otp": "1234" },
  "createdAt": "ISO date",
  "updatedAt": "ISO date"
}
```

**Side Effects**:
- Dine-in orders mark the table as `occupied`
- Delivery orders generate a 4-digit OTP
- Calculates estimated completion time from menu prep times
- Emits `newOrder` via Socket.IO to the branch room

---

### `GET /api/orders`

Get all orders with optional filters.

**Auth**: Required — Roles: `admin`, `manager`, `staff`, `driver`

**Query Parameters**:
| Param | Type | Required | Description |
|---|---|---|---|
| `branchId` | string | No | Filter by branch |
| `status` | string | No | Filter by status |
| `type` | string | No | Filter by type (dine-in/takeaway/delivery) |

**Response** `200`: Array of populated order objects (customerId → name/phone, tableId → number, driverId → name/phone)

---

### `GET /api/orders/my-orders`

Get current user's orders.

**Auth**: Required — Any authenticated user

**Response** `200`: Array of order objects with populated menu item names/images and branch names. Sorted by newest first.

---

### `GET /api/orders/:id`

Get a single order by ID with full population.

**Auth**: Optional — `optionalVerifyToken`

**Response** `200`: Fully populated order object

---

### `PUT /api/orders/:id/status`

Update order status with strict transition validation.

**Auth**: Required — Roles: `admin`, `manager`, `staff`, `driver`

**Request Body**:
```json
{
  "status": "string (required) — enum: pending | confirmed | preparing | ready | picked_up | served | out_for_delivery | delivered | completed | cancelled",
  "proofImage": "string (optional — base64 image for pickup proof)"
}
```

**Allowed Transitions**:
| From | Allowed To |
|---|---|
| `pending` | `confirmed`, `cancelled` |
| `confirmed` | `preparing`, `cancelled` |
| `preparing` | `ready`, `cancelled` |
| `ready` | `served`, `picked_up`, `out_for_delivery`, `completed`, `cancelled` |
| `picked_up` | `out_for_delivery`, `cancelled` |
| `out_for_delivery` | `delivered`, `cancelled` |
| `delivered` | `completed` |
| `served` | `completed`, `bill_requested` |
| `completed` | *(terminal)* |
| `cancelled` | *(terminal)* |

**Response** `200`: Updated order object

**Side Effects**:
- Auto-assigns driver for delivery orders reaching `ready`
- Frees driver when order is `completed`/`delivered`
- Frees table when dine-in order is `completed` (if no other active orders)
- Broadcasts `orderUpdated` via Socket.IO
- Sends push notification to customer

**Error Responses**:
- `400` — `{ "message": "Invalid status transition from X to Y. Allowed: ..." }`
- `409` — `{ "message": "No drivers available. Please wait until a driver is free." }`

---

### `PUT /api/orders/:id/assign-driver`

Manually assign a driver to a delivery order.

**Auth**: Required — Roles: `admin`, `manager`

**Request Body**:
```json
{
  "driverId": "string (ObjectId, required)"
}
```

**Response** `200`: Updated order object

**Side Effects**:
- Marks driver as busy
- Frees previously assigned driver if different
- Auto-sets order status to `ready` if pending/confirmed/preparing
- Generates delivery OTP if not present

---

### `POST /api/orders/:id/service`

Request a service for a dine-in order (table cleaning, help, bill).

**Auth**: None (public — for guest customers)

**Request Body**:
```json
{
  "type": "string (required) — enum: clean_table | help | bill"
}
```

**Response** `200`:
```json
{
  "message": "Service requested",
  "order": { ... }
}
```

**Side Effects**: Broadcasts `serviceRequest` via Socket.IO to the branch room

---

### `DELETE /api/orders/:id`

Permanently delete an order.

**Auth**: Required — Roles: `admin`

**Response** `200`:
```json
{ "message": "Order deleted successfully" }
```

**Side Effects**:
- Frees assigned driver
- Frees occupied table (if no other active orders)
- Broadcasts `orderDeleted` via Socket.IO

---

## 6. Tables

### `GET /api/tables`

Get all tables across all branches.

**Auth**: None (public)

**Response** `200`:
```json
[
  {
    "_id": "string",
    "branchId": "string",
    "number": "1",
    "capacity": 4,
    "shape": "square",
    "coordinates": { "x": 100, "y": 200 },
    "rotation": 0,
    "status": "available",
    "currentReservationId": null,
    "lockedBy": null,
    "lockExpiresAt": null,
    "createdAt": "ISO date",
    "updatedAt": "ISO date"
  }
]
```

---

### `GET /api/tables/branch/:branchId`

Get all tables for a specific branch.

**Auth**: Required + Branch Access Check

**Response** `200`: Array of table objects

---

### `GET /api/tables/branch/:branchId/floormap`

Get the interactive floor map with dynamic status computation.

**Auth**: None (public — for dine-in customers)

**Response** `200`: Array of table objects with dynamically computed `status` based on:
- Static DB status (blocked, dirty)
- Active reservations (→ occupied)
- Active dine-in orders (→ occupied)
- Upcoming reservations within 15 min (→ reserved)
- Active table locks (→ occupied)

---

### `GET /api/tables/:id`

Get a single table by ID (for QR scan).

**Auth**: None (public)

**Response** `200`: Single table object

---

### `POST /api/tables`

Create a new table.

**Auth**: Required — Roles: `admin`, `manager`

**Request Body**:
```json
{
  "branchId": "string (ObjectId, required)",
  "number": "string (required, unique per branch)",
  "capacity": "number (required)",
  "shape": "string (optional, default: 'square') — enum: round | square | rectangle",
  "coordinates": { "x": 0, "y": 0 },
  "rotation": "number (optional, default: 0)"
}
```

**Response** `201`: Created table object

**Error**: `400` — `{ "message": "Table number already exists in this branch." }`

---

### `PUT /api/tables/:id`

Update a table's properties.

**Auth**: Required — Roles: `admin`, `manager`

**Request Body**: Any fields from create (all optional)

**Response** `200`: Updated table object

---

### `DELETE /api/tables/:id`

Delete a table.

**Auth**: Required — Roles: `admin`, `manager`

**Response** `200`:
```json
{ "message": "Table deleted successfully" }
```

---

### `POST /api/tables/:id/lock`

Lock a table for a user/device (prevents concurrent selection).

**Auth**: None (public)

**Request Body**:
```json
{
  "lockedBy": "string (required — session ID or device ID)",
  "durationInMinutes": "number (optional, default: 10)"
}
```

**Response** `200`:
```json
{
  "message": "Table locked successfully",
  "expiresAt": "ISO date"
}
```

**Error Responses**:
- `409` — `{ "message": "Table is currently locked by another user." }`
- `409` — `{ "message": "Table is not available." }`

---

### `POST /api/tables/:id/unlock`

Unlock a table.

**Auth**: None (public)

**Request Body**:
```json
{
  "lockedBy": "string (required — must match the lock owner)"
}
```

**Response** `200`:
```json
{ "message": "Table unlocked successfully" }
```

**Error**: `403` — `{ "message": "Cannot unlock table locked by another user." }`

---

## 7. Reservations

### `POST /api/reservations`

Create a reservation with smart auto-slot assignment.

**Auth**: Required — Any authenticated user

**Request Body**:
```json
{
  "branchId": "string (ObjectId, required)",
  "customerId": "string (ObjectId, optional — auto-detected from token)",
  "partySize": "number (required)",
  "startTime": "ISO date string (required)",
  "endTime": "ISO date string (required)",
  "specialRequests": "string (optional)",
  "source": "string (optional, default: 'web') — enum: web | app | phone | walk-in"
}
```

**Response** `201`:
```json
{
  "_id": "string",
  "branchId": "string",
  "customerId": "string",
  "tableIds": ["string (auto-assigned ObjectId)"],
  "partySize": 4,
  "startTime": "ISO date",
  "endTime": "ISO date",
  "status": "confirmed",
  "specialRequests": "string",
  "source": "web",
  "createdAt": "ISO date",
  "updatedAt": "ISO date"
}
```

**Auto-Assignment Logic**:
1. Finds all tables in branch with capacity ≥ partySize (sorted smallest first)
2. Detects conflicting reservations in the time window
3. Picks first available table (best-fit)

**Error Responses**:
- `400` — `{ "message": "End time must be after start time." }`
- `400` — `{ "message": "No tables available for this party size." }`
- `400` — `{ "message": "No tables available for the selected time slot." }`

---

### `GET /api/reservations`

Get reservations with optional branch and date filters.

**Auth**: Required

**Query Parameters**:
| Param | Type | Required | Description |
|---|---|---|---|
| `branchId` | string | No | Filter by branch |
| `date` | string (YYYY-MM-DD) | No | Filter by specific date |

**Response** `200`: Array of reservation objects with populated customer (name, phone) and table (number)

---

### `PUT /api/reservations/:id/status`

Update a reservation's status.

**Auth**: Required — Roles: `admin`, `manager`, `staff`

**Request Body**:
```json
{
  "status": "string (required) — enum: pending | confirmed | cancelled | completed | no-show | late"
}
```

**Response** `200`: Updated reservation object

---

## 8. Invoices

### `POST /api/invoices`

Generate an invoice from one or more orders.

**Auth**: Required — Roles: `admin`, `manager`, `staff`

**Request Body**:
```json
{
  "branchId": "string (ObjectId, required)",
  "orderIds": ["string (ObjectId, required — one or more orders)"],
  "paymentMethod": "string (required) — enum: cash | card | upi | wallet",
  "discount": "number (optional, default: 0)"
}
```

**Response** `201`:
```json
{
  "_id": "string",
  "branchId": "string",
  "orderIds": ["string"],
  "customerId": "string | null",
  "invoiceNumber": "INV-1707654321000",
  "subtotal": 500,
  "taxBreakdown": [{ "name": "GST", "rate": 5, "amount": 25 }],
  "totalTax": 25,
  "discount": 0,
  "grandTotal": 525,
  "paymentMethod": "card",
  "paymentStatus": "paid",
  "generatedAt": "ISO date"
}
```

**Side Effects**: Marks all referenced orders as `completed` with `paymentStatus: 'paid'`

---

### `GET /api/invoices`

Get all invoices for a branch.

**Auth**: Required — Roles: `admin`, `manager`, `staff`

**Query Parameters**:
| Param | Type | Required | Description |
|---|---|---|---|
| `branchId` | string | Yes | Filter by branch |

**Response** `200`: Array of invoice objects sorted by newest first

---

### `GET /api/invoices/:id`

Get a single invoice with populated order details.

**Auth**: Required — Roles: `admin`, `manager`, `staff`

**Response** `200`: Invoice object with populated orderIds

---

## 9. Delivery

### `POST /api/delivery/assign`

Admin/manager manually assigns a driver to an order.

**Auth**: Required — Roles: `admin`, `manager`

**Request Body**:
```json
{
  "orderId": "string (ObjectId, required)",
  "driverId": "string (ObjectId, required)"
}
```

**Response** `200`: Updated order object

**Error Responses**:
- `400` — `{ "message": "Invalid driver." }`
- `409` — `{ "message": "Driver is currently busy with another order." }`

---

### `GET /api/delivery/jobs`

Get available delivery jobs (unassigned ready orders).

**Auth**: Required — Roles: `driver`

**Response** `200`: Array of unassigned delivery orders with populated branch info

---

### `GET /api/delivery/current-job`

Get driver's currently active delivery.

**Auth**: Required — Roles: `driver`

**Response** `200`: Active order object (status: `ready` or `out_for_delivery`) or `null`

---

### `POST /api/delivery/jobs/:orderId/accept`

Driver accepts a delivery job.

**Auth**: Required — Roles: `driver`

**Response** `200`: Updated order object

**Side Effects**:
- Assigns driver to order
- Generates delivery OTP
- Marks driver as busy

**Error Responses**:
- `409` — `{ "message": "You already have an active order." }`
- `400` — `{ "message": "Job no longer available" }`

---

### `POST /api/delivery/jobs/:orderId/reject`

Driver rejects an assigned delivery.

**Auth**: Required — Roles: `driver`

**Response** `200`:
```json
{
  "message": "Order rejected",
  "newDriverAssigned": true
}
```

**Side Effects**:
- Adds driver to `rejectedDriverIds`
- Marks driver as available
- Triggers auto-assign to find next driver

---

### `POST /api/delivery/jobs/:orderId/verify-otp`

Verify delivery OTP to confirm delivery.

**Auth**: Required — Roles: `driver`

**Request Body**:
```json
{
  "otp": "string (required — 4-digit code)"
}
```

**Response** `200`:
```json
{
  "message": "Delivery verified successfully",
  "order": { ... }
}
```

**Side Effects**:
- Marks order as `delivered` and `paid`
- Credits driver's earnings
- Marks driver as available

---

### `POST /api/delivery/location`

Update driver's current GPS location.

**Auth**: Required — Roles: `driver`

**Request Body**:
```json
{
  "latitude": "number (required)",
  "longitude": "number (required)"
}
```

**Response** `200`:
```json
{ "message": "Location updated" }
```

---

### `POST /api/delivery/toggle-availability`

Toggle driver's availability status.

**Auth**: Required — Roles: `driver`

**Request Body**:
```json
{
  "isAvailable": "boolean (required)"
}
```

**Response** `200`:
```json
{ "isAvailable": true }
```

---

### `GET /api/delivery/:orderId`

Get delivery tracking status for an order.

**Auth**: Optional — `optionalVerifyToken`

**Response** `200`:
```json
{
  "status": "out_for_delivery",
  "type": "delivery",
  "tableId": null,
  "serviceRequested": false,
  "driver": { "name": "string", "phone": "string", "driverDetails": { "currentLocation": { "lat": 19.07, "lng": 72.87 } } },
  "otp": "1234",
  "estimatedTime": "15 mins"
}
```

---

## 10. Driver

### `GET /api/driver/orders`

Get orders assigned to the authenticated driver.

**Auth**: Required — Roles: `driver`

**Query Parameters**:
| Param | Type | Required | Description |
|---|---|---|---|
| `type` | string | No | `history` for completed deliveries, omit for active |

**Response** `200`: Array of order objects with populated customer name/phone

---

### `POST /api/driver/orders/:orderId/verify-otp`

Verify delivery OTP (driver-specific endpoint).

**Auth**: Required — Roles: `driver`

**Request Body**:
```json
{
  "otp": "string (required)"
}
```

**Response** `200`:
```json
{
  "message": "Order delivered successfully",
  "order": { ... }
}
```

**Side Effects**:
- Marks order as `delivered`, sets `otpVerified: true`
- Credits driver earnings
- Emits `orderUpdate` and `driver:delivery-completed` via Socket.IO

**Error Responses**:
- `403` — `{ "message": "Unauthorized: Order not assigned to you" }`
- `400` — `{ "message": "Order is not out for delivery" }`
- `400` — `{ "message": "Invalid OTP" }`

---

### `PUT /api/driver/status`

Update driver's availability status.

**Auth**: Required — Roles: `driver`

**Request Body**:
```json
{
  "available": "boolean (required)"
}
```

**Response** `200`: Updated driver user object

---

### `GET /api/driver/earnings`

Get driver's earning summary.

**Auth**: Required — Roles: `driver`

**Response** `200`:
```json
{
  "totalEarnings": 2500,
  "todayEarnings": 500,
  "completedDeliveries": 3
}
```

---

## 11. Analytics

### `GET /api/analytics/dashboard`

Get dashboard summary statistics.

**Auth**: Required — Roles: `admin`, `manager`

**Query Parameters**:
| Param | Type | Required | Description |
|---|---|---|---|
| `branchId` | string | No | Filter by branch |

**Response** `200`:
```json
{
  "totalSales": 125000,
  "totalOrders": 450,
  "activeOrders": 12,
  "totalCustomers": 200
}
```

---

### `GET /api/analytics/revenue`

Get revenue breakdown by order type and over time.

**Auth**: Required — Roles: `admin`, `manager`

**Query Parameters**:
| Param | Type | Required | Description |
|---|---|---|---|
| `branchId` | string | No | Filter by branch |
| `period` | string | No | `today`, `week`, or `month` |

**Response** `200`:
```json
{
  "revenueByType": [
    { "_id": "dine-in", "total": 50000, "count": 200 },
    { "_id": "delivery", "total": 45000, "count": 150 },
    { "_id": "takeaway", "total": 30000, "count": 100 }
  ],
  "revenueOverTime": [
    { "_id": "2026-02-10", "total": 5000 },
    { "_id": "2026-02-11", "total": 6200 }
  ]
}
```

---

### `GET /api/analytics/peak-hours`

Get order distribution by hour of day.

**Auth**: Required — Roles: `admin`, `manager`

**Query Parameters**:
| Param | Type | Required | Description |
|---|---|---|---|
| `branchId` | string | No | Filter by branch |

**Response** `200`:
```json
[
  { "_id": 12, "count": 45 },
  { "_id": 19, "count": 38 },
  { "_id": 13, "count": 32 }
]
```

---

### `GET /api/analytics/drivers`

Get driver performance metrics.

**Auth**: Required — Roles: `admin`, `manager`

**Response** `200`:
```json
[
  {
    "_id": "driverObjectId",
    "name": "Driver Name",
    "totalDeliveries": 120,
    "totalEarnings": 6000,
    "avgDeliveryTime": 25
  }
]
```

---

## 12. Loyalty

### `GET /api/loyalty`

Get current user's loyalty points.

**Auth**: Required

**Response** `200`:
```json
{ "points": 150 }
```

---

### `POST /api/loyalty/redeem`

Redeem loyalty points.

**Auth**: Required

**Request Body**:
```json
{
  "pointsToRedeem": "number (required)"
}
```

**Response** `200`:
```json
{
  "message": "Points redeemed successfully",
  "remainingPoints": 50
}
```

**Error**: `400` — `{ "message": "Insufficient points." }`

---

## 13. Notifications

### `POST /api/notifications/subscribe`

Subscribe to Web Push notifications.

**Auth**: Required

**Request Body**:
```json
{
  "subscription": {
    "endpoint": "string (required — push service URL)",
    "keys": {
      "p256dh": "string (required)",
      "auth": "string (required)"
    }
  }
}
```

**Response** `201`:
```json
{ "message": "Subscribed successfully" }
```

---

### `GET /api/notifications`

Get user's notifications (latest 20).

**Auth**: Required

**Response** `200`:
```json
[
  {
    "_id": "string",
    "userId": "string",
    "title": "Order Update",
    "body": "Your order is ready for pickup!",
    "read": false,
    "data": { "title": "...", "body": "...", "url": "/order/..." },
    "createdAt": "ISO date"
  }
]
```

---

### `PUT /api/notifications/:id/read`

Mark a notification as read. Use `:id = 'all'` to mark all as read.

**Auth**: Required

**Response** `200`:
```json
{ "message": "Marked as read" }
```

---

## WebSocket Events Reference

### Connection

```javascript
const socket = io('http://localhost:5000', {
  query: { branchId: '...', userId: '...', role: '...' }
});
```

### Events (Server → Client)

| Event | When | Payload |
|---|---|---|
| `newOrder` | New order placed | Full order object |
| `orderUpdated` | Order status changed | Updated order (populated with driver) |
| `orderDeleted` | Order deleted | `{ orderId: "..." }` |
| `serviceRequest` | Customer requests service | Order object with serviceType |
| `orderUpdate` | Driver-related updates | Order object |

---

## 14. Payments (Razorpay)

### `POST /api/v1/payments/create-order`

Create a Razorpay order.

**Auth**: Required — Any authenticated user

**Request Body**:
```json
{
  "orderId": "string (ObjectId, required)"
}
```

**Response** `200`:
```json
{
  "id": "order_Kz...",
  "currency": "INR",
  "amount": 50000
}
```

---

### `POST /api/v1/payments/verify`

Verify Razorpay payment signature.

**Auth**: Required — Any authenticated user

**Request Body**:
```json
{
  "razorpay_order_id": "string",
  "razorpay_payment_id": "string",
  "razorpay_signature": "string"
}
```

**Response** `200`:
```json
{ "success": true, "message": "Payment verified" }
```

---

## 15. Reviews

### `POST /api/v1/reviews`

Submit a review for an order.

**Auth**: Required — Customer

**Request Body**:
```json
{
  "orderId": "string (ObjectId)",
  "branchId": "string (ObjectId)",
  "rating": 5,
  "comment": "Great food!"
}
```

**Response** `201`: Created review object

---

## 16. Coupons

### `GET /api/v1/coupons`

Get available coupons.

**Auth**: Required — Any authenticated user

**Response** `200`: Array of coupon objects

---

### `POST /api/v1/coupons/apply`

Validate and apply a coupon to a cart.

**Auth**: Required — Any authenticated user

**Request Body**:
```json
{
  "code": "WELCOME50",
  "orderAmount": 500
}
```

**Response** `200`:
```json
{
  "discountAmount": 50,
  "finalAmount": 450,

---

## 17. Addresses

### `GET /api/v1/addresses`

Get user's saved addresses.

**Auth**: Required — Any authenticated user

**Response** `200`: Array of address objects

---

### `POST /api/v1/addresses`

Add a new address.

**Auth**: Required — Any authenticated user

**Request Body**:
```json
{
  "label": "Home",
  "street": "123 Main St",
  "city": "Mumbai",
  "zip": "400001",
  "coordinates": { "lat": 19.0760, "lng": 72.8777 },
  "isDefault": true
}
```

**Response** `201`: Created address object

---

## 18. Favorites

### `POST /api/v1/favorites/:menuItemId`

Add item to favorites.

**Auth**: Required — Any authenticated user

**Response** `200`: `{ "message": "Added to favorites" }`

---

## 19. Categories

### `GET /api/v1/categories`

Get category hierarchy.

**Auth**: None

**Response** `200`: Array of category objects (nested)

---

## 20. Kitchen Display System (KDS)

### `GET /api/v1/kds/orders`

Get active orders for kitchen display.

**Auth**: Required — Roles: `admin`, `manager`, `staff`

**Response** `200`: Array of orders with status `confirmed`, `preparing`


