# Military Asset Management System — Frontend

> React 18 · Vite 5 · TailwindCSS 3 · React Router v6 · Axios

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Installation & Setup](#installation--setup)
5. [Environment Variables](#environment-variables)
6. [Running the App](#running-the-app)
7. [Pages & Features](#pages--features)
8. [Role-Based UI](#role-based-ui)
9. [Service Layer](#service-layer)
10. [Authentication Flow](#authentication-flow)
11. [Troubleshooting](#troubleshooting)

---

## Overview

React SPA for the Military Asset Management System. Provides a fully role-aware interface for managing military assets, transfers between bases, personnel assignments, and purchase orders.

**Default credentials** (after seeding admin):
```
Email:    admin@base.mil
Password: Admin123
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18.2 |
| Build tool | Vite 5 |
| Routing | React Router v6 |
| Styling | TailwindCSS 3 |
| HTTP client | Axios 1.6 |
| Icons | Lucide React |
| Auth storage | js-cookie |
| Class utilities | clsx + tailwind-merge |

---

## Project Structure

```
Frontend/
├── src/
│   ├── App.jsx                     # Router + protected routes + AppLayout
│   ├── main.jsx                    # React DOM entry
│   ├── index.css                   # Global TailwindCSS styles
│   │
│   ├── contexts/
│   │   └── AuthContext.jsx         # Auth state, login/register/logout
│   │
│   ├── layouts/
│   │   ├── AppLayout              # Sidebar + Header shell (inside App.jsx)
│   │   ├── AuthLayout.jsx          # Centred card for login/register
│   │   ├── Header.jsx              # Top bar — user info, logout, menu toggle
│   │   └── Sidebar.jsx             # Role-filtered nav links
│   │
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── DashboardPage.jsx       # Stats cards + recent activity
│   │   ├── AssetsPage.jsx          # Full CRUD, Base column, enum dropdowns
│   │   ├── TransfersPage.jsx       # Initiate, approve, cancel
│   │   ├── AssignmentsPage.jsx     # Create, return (with condition), view
│   │   └── PurchasesPage.jsx       # Create PO, approve, receive, cancel
│   │
│   ├── services/
│   │   ├── api.js                  # Axios instance — base URL + interceptors
│   │   ├── authService.js
│   │   ├── assetService.js
│   │   ├── transferService.js
│   │   ├── assignmentService.js
│   │   └── purchaseService.js      # ← new
│   │
│   ├── components/
│   │   └── ui/                     # Button, Input, Label, Card, Table,
│   │                               #   Dialog, Tabs, Badge, etc.
│   ├── hooks/
│   └── utils/
│       └── cn.js                   # clsx + tailwind-merge helper
│
├── index.html
├── vite.config.js                  # @ alias → src/
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

---

## Installation & Setup

### Prerequisites
- Node.js ≥ 18
- Backend server running on port 5000 (see `Backend/README.md`)

```bash
# 1. Navigate to frontend
cd Frontend

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env   # or create .env manually (see below)
```

---

## Environment Variables

Create `.env` in the `Frontend/` directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

For a deployed backend, change the URL:
```env
VITE_API_BASE_URL=https://your-backend.onrender.com/api
```

> All Vite env vars must start with `VITE_` to be accessible in the browser.

---

## Running the App

```bash
# Development (hot reload)
npm run dev        # starts at http://localhost:3000

# Production build
npm run build      # outputs to dist/

# Preview production build locally
npm run preview
```

---

## Pages & Features

### 🔐 Login (`/login`)
- Email + password form
- Password visibility toggle
- Displays backend error messages (e.g. "Invalid credentials")
- Redirects to `/dashboard` on success

### 📝 Register (`/register`)
- Full name, email, rank, base (dropdown), role (Commander / Logistics), password
- Admin role is **not available** for self-registration — seeded via backend script
- Logs in automatically after successful registration

### 📊 Dashboard (`/dashboard`)
- Four stat cards: Total Assets, Pending Transfers, Active Assignments, Low Stock
- Recent Transfers and Assignments tabs
- Quick Action buttons → Assets / Transfers / Assignments pages

### 📦 Assets (`/assets`)
- Full inventory table with **Base column** (so admins see which base each asset belongs to)
- Search by name, code, or category
- Low-stock badge (< 10 units)
- Create / Edit dialog:
  - **Type** — `<select>` enforcing enum: Vehicle / Weapon / Ammunition / Equipment
  - **Status** — `<select>` enforcing enum: Available / InUse / Maintenance / Damaged
- Delete confirmation with correct asset name display
- Role guards: Admin + Commander can create/edit; Admin only can delete

### 🔄 Transfers (`/transfers`)
- Table: asset, quantity, from → to base, reason, status badge
- **Initiate Transfer** form (Admin / Logistics / **Commander**):
  - Asset dropdown populated from live inventory
  - From Base locked to user's base (non-admin)
  - To Base dropdown excludes the from-base
  - Reason: Redistribution / Maintenance / Resupply / Other
- Admin actions on Pending transfers: **Approve** / **Reject**
- Backend error messages surfaced in UI (e.g. "Insufficient quantity")

### 📋 Assignments (`/assignments`)
- Create assignment: asset dropdown, usage type, assigned-to, purpose
- Usage types: **Assignment** (returnable) · **Expenditure** · **Consumption** (permanent deduction)
- **Return dialog**:
  - Quantity field
  - **Condition dropdown** — Good / Fair (restores stock) · Damaged (no stock restore)
- Detail popup with all assignment fields

### 🛒 Purchases (`/purchases`)
- Create Purchase Order: asset name, type, quantity, unit price, vendor, base, date, notes
- **Live total cost preview** as you type quantity × unit price
- Status workflow: `Pending` → `Approved` → `Received` / `Cancelled`
- Table action buttons per status:
  - **Pending**: Approve (Admin) · Cancel
  - **Approved**: Receive (Admin/Logistics) · Cancel
- Receiving a PO **automatically creates or increments the Asset record** at the target base
- Detail popup with all fields including authorized-by user

---

## Role-Based UI

| UI Element | Admin | Commander | Logistics |
|-----------|:-----:|:---------:|:---------:|
| Dashboard | ✅ | ✅ | ✅ |
| Assets (view) | ✅ all bases | ✅ own base | ✅ own base |
| Assets (create/edit) | ✅ | ✅ | ✅ |
| Assets (delete) | ✅ | ❌ | ❌ |
| Transfers (view) | ✅ | ✅ | ✅ |
| Transfers (initiate) | ✅ | ✅ | ✅ |
| Transfers (approve) | ✅ | ❌ | ❌ |
| Assignments (view) | ✅ | ❌ (nav hidden) | ✅ |
| Assignments (create/return) | ✅ | ❌ | ✅ |
| Purchases (view) | ✅ | ✅ | ✅ |
| Purchases (create/cancel) | ✅ | ✅ | ✅ |
| Purchases (approve) | ✅ | ❌ | ❌ |
| Purchases (receive) | ✅ | ❌ | ✅ |
| Sidebar: Assignments link | ✅ | ❌ | ✅ |

---

## Service Layer

All services in `src/services/` follow the same pattern:

```js
// Example: assetService.getAll()
const response = await api.get('/assets', { params: filters });
return response.data;  // → { success, count, data: [...] }

// Consuming in a page:
const result = await assetService.getAll();
setAssets(result.data || []);
```

| Service | Methods |
|---------|---------|
| `authService` | `login`, `register`, `getCurrentUser`, `getAllUsers`, `updateUser`, `deactivateUser` |
| `assetService` | `create`, `getAll`, `getById`, `getAssetsByBase`, `update`, `delete`, `statistics` |
| `transferService` | `initiate`, `getAll`, `getById`, `approve`, `cancel`, `getHistory` |
| `assignmentService` | `create`, `getAll`, `getById`, `return`, `recordExpenditure`, `getStats` |
| `purchaseService` | `create`, `getAll`, `getById`, `approve`, `receive`, `cancel`, `statistics` |

**`api.js` interceptors:**
- **Request**: automatically attaches `Authorization: Bearer <token>` from cookie
- **Response**: redirects to `/login` on 401

---

## Authentication Flow

```
1. User submits login form
2. LoginPage → authService.login(credentials)
3. Backend returns { success, data: { user, token } }
4. login(response.data.user, response.data.token) called
5. AuthContext stores token in js-cookie (7-day expiry)
6. user state set → ProtectedRoute allows access
7. On page refresh: AuthContext reads cookie → GET /auth/me → setUser(response.data.data)
8. Logout: cookie removed, user state cleared → redirect to /login
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Blank page / white screen | Check browser console; ensure `VITE_API_BASE_URL` points to the running backend |
| Login shows "Request failed with status 401" | Backend not running or wrong URL in `.env` |
| Assets list empty after login | Confirm user's `base` field is set; non-admin sees only their base |
| Transfer "New Transfer" button missing | User must be Admin, Logistics, or Commander |
| "Asset code already exists at this base" | Use a different `assetCode`; same code is only blocked within the same base |
| Purchase order stuck in Pending | Only Admin can approve — log in as Admin to approve |
| `CORS` error in browser | Backend `app.use(cors())` is open; ensure backend is running on port 5000 |
| Vite `@/` imports not resolving | Check `vite.config.js` has `resolve: { alias: { '@': '/src' } }` |
