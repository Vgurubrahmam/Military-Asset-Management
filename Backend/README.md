# Military Asset Management System — Backend

> Node.js · Express 4 · MongoDB (Mongoose 7) · JWT Auth · Role-Based Access Control

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Installation & Setup](#installation--setup)
5. [Environment Variables](#environment-variables)
6. [Running the Server](#running-the-server)
7. [API Reference](#api-reference)
   - [Auth](#auth-endpoints)
   - [Assets](#asset-endpoints)
   - [Transfers](#transfer-endpoints)
   - [Assignments](#assignment-endpoints)
   - [Purchases](#purchase-endpoints)
8. [Role-Based Access Control](#role-based-access-control-rbac)
9. [Database Models](#database-models)
10. [Error Handling](#error-handling)
11. [Seeding an Admin User](#seeding-an-admin-user)
12. [Troubleshooting](#troubleshooting)

---

## Overview

REST API backend for the Military Asset Management System. Manages:

- **Assets** — inventory per base with quantity tracking
- **Transfers** — inter-base asset movement with approval workflow
- **Assignments** — equipment issued to personnel (Assignment / Expenditure / Consumption)
- **Purchases** — acquisition orders with vendor tracking and stock receipt
- **Users** — JWT authentication with three RBAC roles

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js ≥ 18 |
| Framework | Express 4.18 |
| Database | MongoDB via Mongoose 7 |
| Authentication | JWT (`jsonwebtoken` 9) |
| Password hashing | bcryptjs 2 |
| Input validation | express-validator 7 |
| Logging | Morgan 1.10 |
| Dev server | Nodemon 3 |

---

## Project Structure

```
Backend/
├── src/
│   ├── app.js                     # Express app — middleware + route mounting
│   ├── configs/
│   │   └── database.js            # MongoDB connection
│   ├── controllers/
│   │   ├── assetController.js
│   │   ├── assignmentController.js
│   │   ├── authController.js
│   │   ├── purchaseController.js  # ← new
│   │   └── transferController.js
│   ├── middleware/
│   │   ├── auth.js                # authMiddleware, authorize(), baseBoundary()
│   │   └── validation.js          # express-validator rule sets
│   ├── models/
│   │   ├── Asset.js               # compound unique index { assetCode, base }
│   │   ├── Assignment.js
│   │   ├── Purchase.js            # ← new
│   │   ├── Transfer.js
│   │   └── User.js                # includes rank field
│   ├── routes/
│   │   ├── assetRoutes.js
│   │   ├── assignmentRoutes.js
│   │   ├── authRoutes.js
│   │   ├── purchaseRoutes.js      # ← new
│   │   └── transferRoutes.js
│   ├── services/
│   │   ├── assetService.js
│   │   ├── assignmentService.js
│   │   ├── authService.js
│   │   ├── purchaseService.js     # ← new
│   │   └── transferService.js
│   └── utils/
│       ├── errorHandler.js        # AppError class + handleError()
│       └── jwt.js                 # generateToken, verifyToken, decodeToken
├── server.js                      # Entry point — DB connect + listen
├── .env                           # Environment variables (never commit)
├── .env.example                   # Template
└── package.json
```

---

## Installation & Setup

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally **or** a MongoDB Atlas connection string

```bash
# 1. Navigate to backend
cd Backend

# 2. Install dependencies
npm install

# 3. Copy environment template
cp .env.example .env
# Then edit .env with your values
```

---

## Environment Variables

```env
PORT=5000
NODE_ENV=development

# MongoDB — local
DB_URL=mongodb://localhost:27017/military-assets

# MongoDB — Atlas (cloud)
# DB_URL=mongodb+srv://<user>:<password>@cluster.mongodb.net/military-assets

# IMPORTANT: change this before going to production
JWT_SECRET=replace_this_with_a_long_random_secret_minimum_32_chars
JWT_EXPIRE=7d

API_PREFIX=/api
```

> **Security note:** The default `JWT_SECRET` in `.env` is a placeholder. Generate a proper secret before any production deployment:
> ```bash
> node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
> ```

---

## Running the Server

```bash
# Development (auto-restart on file change)
npm run dev

# Production
npm start
```

Server starts at `http://localhost:5000` (or `PORT` from `.env`).

Health check: `GET /health` → `{ status: "success", message: "Server is running" }`

---

## API Reference

All protected endpoints require:
```
Authorization: Bearer <jwt_token>
```

All responses follow the envelope format:
```json
{ "success": true, "data": { ... } }
{ "success": false, "message": "Error description" }
```

---

### Auth Endpoints

#### `POST /api/auth/register`
Register a new user. **Admin role cannot be self-registered** — use the seed script.

```json
// Request body
{
  "name": "Major John Doe",
  "email": "john@base.mil",
  "password": "Password123",
  "rank": "Major",
  "role": "Commander",       // Commander | Logistics only
  "base": "Fort Benning"
}
// Response
{ "success": true, "data": { "user": {...}, "token": "..." } }
```

#### `POST /api/auth/login`
```json
// Request body
{ "email": "admin@base.mil", "password": "Admin123" }
// Response
{ "success": true, "data": { "user": {...}, "token": "..." } }
```

#### `GET /api/auth/me` 🔒
Returns the currently authenticated user.

#### `GET /api/auth/users` 🔒 Admin only
```
Query: ?role=Logistics&base=Fort+Benning
```

#### `PUT /api/auth/users/:id` 🔒
Update user profile fields.

#### `PUT /api/auth/users/:id/deactivate` 🔒 Admin only
Soft-deactivates a user account.

---

### Asset Endpoints

#### `POST /api/assets` 🔒 Admin | Commander | Logistics
```json
{
  "assetName": "M4 Carbine",
  "assetCode": "WPN-001",
  "type": "Weapon",           // Vehicle | Weapon | Ammunition | Equipment
  "quantity": 50,
  "base": "Fort Benning",
  "status": "Available",      // Available | InUse | Maintenance | Damaged
  "unitPrice": 1200,
  "description": "Standard issue rifle"
}
```
> `assetCode` is **unique per base** — the same code can exist at different bases.

#### `GET /api/assets` 🔒
```
Query: ?type=Weapon&status=Available&base=Fort+Benning&assetCode=WPN
```
Non-admin users automatically see only their own base.

#### `GET /api/assets/:id` 🔒
#### `GET /api/assets/base/:base` 🔒
#### `PUT /api/assets/:id` 🔒 Admin | Commander | Logistics
#### `DELETE /api/assets/:id` 🔒 Admin only
#### `GET /api/assets/statistics/summary` 🔒
```
Query: ?base=Fort+Benning
Response: [{ _id: "Weapon", totalAssets: 3, totalQuantity: 150, totalValue: 180000 }]
```

---

### Transfer Endpoints

#### `POST /api/transfers` 🔒 Admin | Logistics | Commander
```json
{
  "assetId": "<ObjectId>",
  "fromBase": "Fort Benning",
  "toBase": "Fort Hood",
  "quantity": 10,
  "reason": "Redistribution",   // Redistribution | Maintenance | Resupply | Other
  "notes": "Optional"
}
```
Creates a **Pending** transfer. Stock is not moved until approved.

#### `GET /api/transfers` 🔒
```
Query: ?status=Pending&base=Fort+Benning
```

#### `GET /api/transfers/:id` 🔒
#### `GET /api/transfers/history/:assetId` 🔒

#### `PUT /api/transfers/:id/approve` 🔒 Admin only
Deducts quantity from source base, creates/increments asset record at destination base. Status → `Completed`.

#### `PUT /api/transfers/:id/cancel` 🔒
```json
{ "reason": "Cancellation reason" }
```

---

### Assignment Endpoints

#### `POST /api/assignments` 🔒 Admin | Logistics
```json
{
  "assetId": "<ObjectId>",
  "base": "Fort Benning",
  "assignedTo": "CPL John Smith",
  "quantity": 2,
  "usageType": "Assignment",   // Assignment | Expenditure | Consumption
  "purpose": "Patrol duty"
}
```
- `Assignment` → status `Active`, quantity reserved (returnable)
- `Expenditure` / `Consumption` → status `Expired`, quantity **permanently deducted**

#### `GET /api/assignments` 🔒
```
Query: ?status=Active&base=Fort+Benning&usageType=Assignment
```

#### `GET /api/assignments/:id` 🔒
#### `GET /api/assignments/base/:base` 🔒

#### `PUT /api/assignments/:id/return` 🔒
```json
{
  "condition": "Good",    // Good | Fair → restores stock | Damaged → no restore
  "notes": "Return notes"
}
```

#### `POST /api/assignments/expenditure/record` 🔒 Admin | Logistics
Direct expenditure record without a prior assignment.

#### `GET /api/assignments/statistics/summary` 🔒
```
Query: ?base=Fort+Benning
Response: [{ _id: "Assignment", totalRecords: 12, totalQuantity: 45 }]
```

---

### Purchase Endpoints

#### `POST /api/purchases` 🔒 Admin | Logistics | Commander
```json
{
  "assetName": "M4 Carbine",
  "assetType": "Weapon",          // Vehicle | Weapon | Ammunition | Equipment
  "quantity": 20,
  "unitPrice": 1200,
  "vendor": "General Dynamics",
  "base": "Fort Benning",
  "purchaseDate": "2026-04-16",
  "notes": "Optional"
}
```
Creates a **Pending** purchase order. `totalCost` is auto-calculated.

#### `GET /api/purchases` 🔒
```
Query: ?status=Pending&base=Fort+Benning&assetType=Weapon
```

#### `GET /api/purchases/:id` 🔒
#### `GET /api/purchases/statistics/summary` 🔒

#### `PUT /api/purchases/:id/approve` 🔒 Admin only
Status → `Approved`. Records the authorising user.

#### `PUT /api/purchases/:id/receive` 🔒 Admin | Logistics
Status → `Received`. **Auto-creates or increments the matching Asset record** at the purchase base.

#### `PUT /api/purchases/:id/cancel` 🔒 Admin | Logistics | Commander
```json
{ "reason": "Optional cancellation reason" }
```

---

## Role-Based Access Control (RBAC)

| Permission | Admin | Commander | Logistics |
|-----------|:-----:|:---------:|:---------:|
| View all bases | ✅ | ❌ (own base) | ❌ (own base) |
| Create / edit assets | ✅ | ✅ | ✅ |
| Delete assets | ✅ | ❌ | ❌ |
| Initiate transfers | ✅ | ✅ | ✅ |
| **Approve** transfers | ✅ | ❌ | ❌ |
| Create assignments | ✅ | ❌ | ✅ |
| Return assets | ✅ | ❌ | ✅ |
| Create purchase orders | ✅ | ✅ | ✅ |
| **Approve** purchases | ✅ | ❌ | ❌ |
| **Receive** purchases | ✅ | ❌ | ✅ |
| Manage users | ✅ | ❌ | ❌ |
| Self-register | ❌ (seed only) | ✅ | ✅ |

---

## Database Models

### User
```
name          String (required)
email         String (unique, required)
password      String (bcrypt hashed, select: false)
role          Admin | Commander | Logistics
rank          String (optional, e.g. "Major")
base          String (required)
isActive      Boolean (default: true)
```

### Asset
```
assetName     String (required)
assetCode     String (required, uppercase)
              ↳ UNIQUE per base — same code allowed at different bases
type          Vehicle | Weapon | Ammunition | Equipment
quantity      Number ≥ 0
base          String (required)
status        Available | InUse | Maintenance | Damaged
unitPrice     Number ≥ 0
description   String
createdBy     → User
lastModified  Date
```

### Transfer
```
assetId       → Asset
assetName     String (denormalized for display)
fromBase      String
toBase        String
quantity      Number ≥ 1
reason        Redistribution | Maintenance | Resupply | Other
status        Pending | Completed | Cancelled
initiatedBy   → User
approvedBy    → User
approvalDate  Date
notes         String
```

### Assignment
```
assetId       → Asset
assetName     String (denormalized)
base          String
assignedTo    String
quantity      Number ≥ 1
usageType     Assignment | Expenditure | Consumption
purpose       String
status        Active | Returned | Expired | Lost
recordedBy    → User
approvedBy    → User
assignmentDate Date
returnDate    Date
notes         String
```

### Purchase
```
assetName     String (required)
assetType     Vehicle | Weapon | Ammunition | Equipment
quantity      Number ≥ 1
unitPrice     Number ≥ 0
totalCost     Number (auto = quantity × unitPrice)
vendor        String (required)
base          String (required)
purchaseDate  Date
status        Pending | Approved | Received | Cancelled
notes         String
assetId       → Asset (linked after receipt)
authorizedBy  → User
recordedBy    → User
```

---

## Error Handling

All errors return:
```json
{
  "success": false,
  "message": "Human-readable error description",
  "stack": "... (development only)"
}
```

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad request / validation error |
| 401 | Missing or invalid JWT |
| 403 | Insufficient role / wrong base |
| 404 | Resource not found |
| 500 | Internal server error |

---

## Seeding an Admin User

Admin accounts **cannot** be created via the public `/register` endpoint (security requirement). Use the seed script directly against the database:

```bash
node -e "
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

mongoose.connect(process.env.DB_URL).then(async () => {
  const User = require('./src/models/User');
  const hash = await bcrypt.hash('Admin123!', 10);
  await User.create({
    name: 'System Admin',
    email: 'admin@base.mil',
    password: hash,
    role: 'Admin',
    base: 'Central Command',
    rank: 'General'
  });
  console.log('Admin created: admin@base.mil / Admin123!');
  process.exit(0);
}).catch(console.error);
"
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `MongoServerError: connect ECONNREFUSED` | Start MongoDB service or check `DB_URL` |
| `JsonWebTokenError: invalid signature` | `JWT_SECRET` mismatch — restart server after changing `.env` |
| `403 Forbidden` on transfer approve | Only **Admin** role can approve transfers |
| `400 Asset code already exists at this base` | Change `assetCode` — same code is only blocked within the same base |
| Transfer approve fails with duplicate key | Old global `assetCode_1` index in DB — drop with: `db.assets.dropIndex('assetCode_1')` |
| `401 Unauthorized` | Token expired — log in again; or `Authorization: Bearer <token>` header missing |
