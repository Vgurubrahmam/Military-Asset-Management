# API Documentation - Military Asset Management System

## Base URL
```
http://localhost:5000/api
```

## Authentication

All endpoints (except `/auth/register` and `/auth/login`) require JWT authentication.

### Header Format
```
Authorization: Bearer <JWT_TOKEN>
```

### Response Format (All Responses)
```json
{
  "success": boolean,
  "message": "Description",
  "data": { /* response data */ }
}
```

---

## Authentication Endpoints

### 1. Register User
**POST** `/auth/register`

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "Admin|Commander|Logistics",
  "base": "Fort Benning"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "Admin",
      "base": "Fort Benning"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Validation:**
- Name: Required, string
- Email: Required, valid email, unique
- Password: Required, minimum 6 characters
- Role: Required, must be Admin|Commander|Logistics
- Base: Required, string

---

### 2. Login
**POST** `/auth/login`

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "Admin",
      "base": "Fort Benning"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- 400: Invalid email or password
- 403: User account is inactive

---

### 3. Get Current User
**GET** `/auth/me`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "Admin",
    "base": "Fort Benning",
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### 4. Get All Users
**GET** `/auth/users`

**Headers:** `Authorization: Bearer <token>`
**Role Required:** Admin

**Query Parameters:**
- `role` (optional): Filter by role (Admin|Commander|Logistics)
- `base` (optional): Filter by base

**Example:**
```
GET /auth/users?role=Admin&base=Fort Benning
```

**Response (200):**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "Admin",
      "base": "Fort Benning",
      "isActive": true
    }
  ]
}
```

---

### 5. Update User
**PUT** `/auth/users/:id`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "name": "Updated Name",
  "base": "New Base"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Updated Name",
    "email": "john@example.com",
    "role": "Admin",
    "base": "New Base"
  }
}
```

**Notes:** Users can only update their own profile. Admin can update any user.

---

### 6. Deactivate User
**PUT** `/auth/users/:id/deactivate`

**Headers:** `Authorization: Bearer <token>`
**Role Required:** Admin

**Response (200):**
```json
{
  "success": true,
  "message": "User deactivated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "isActive": false
  }
}
```

---

## Asset Management Endpoints

### 1. Create Asset
**POST** `/assets`

**Headers:** `Authorization: Bearer <token>`
**Role Required:** Admin, Commander

**Body:**
```json
{
  "assetName": "Humvee",
  "assetCode": "VEH-001",
  "type": "Vehicle|Weapon|Ammunition|Equipment",
  "quantity": 50,
  "base": "Fort Benning",
  "status": "Available|InUse|Maintenance|Damaged",
  "unitPrice": 140000,
  "description": "Military utility vehicle"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Asset created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "assetName": "Humvee",
    "assetCode": "VEH-001",
    "type": "Vehicle",
    "quantity": 50,
    "base": "Fort Benning",
    "status": "Available",
    "unitPrice": 140000,
    "createdBy": "507f1f77bcf86cd799439011",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

**Validation:**
- assetName: Required, string
- assetCode: Required, unique, uppercase
- type: Required, must be one of the types
- quantity: Required, non-negative number
- base: Required, string
- status: Required, must be one of the statuses

---

### 2. Get All Assets
**GET** `/assets`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `type`: Filter by asset type (Vehicle|Weapon|Ammunition|Equipment)
- `status`: Filter by status (Available|InUse|Maintenance|Damaged)
- `base`: Filter by base (Admin only, otherwise restricted to user's base)
- `search`: Search by asset code

**Example:**
```
GET /assets?type=Vehicle&status=Available&search=VEH
```

**Response (200):**
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "assetName": "Humvee",
      "assetCode": "VEH-001",
      "type": "Vehicle",
      "quantity": 50,
      "base": "Fort Benning",
      "status": "Available",
      "unitPrice": 140000,
      "createdBy": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com"
      }
    }
  ]
}
```

---

### 3. Get Asset by ID
**GET** `/assets/:id`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "assetName": "Humvee",
    "assetCode": "VEH-001",
    "type": "Vehicle",
    "quantity": 50,
    "base": "Fort Benning",
    "status": "Available",
    "unitPrice": 140000,
    "createdBy": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe"
    },
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### 4. Get Assets by Base
**GET** `/assets/base/:base`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "count": 25,
  "data": [/* array of assets */]
}
```

---

### 5. Update Asset
**PUT** `/assets/:id`

**Headers:** `Authorization: Bearer <token>`
**Role Required:** Admin, Commander

**Body:**
```json
{
  "quantity": 45,
  "status": "Maintenance",
  "description": "Updated description"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Asset updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "quantity": 45,
    "status": "Maintenance",
    "lastModified": "2024-01-15T11:00:00Z"
  }
}
```

---

### 6. Delete Asset
**DELETE** `/assets/:id`

**Headers:** `Authorization: Bearer <token>`
**Role Required:** Admin

**Response (200):**
```json
{
  "success": true,
  "message": "Asset deleted successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012"
  }
}
```

---

### 7. Get Asset Statistics
**GET** `/assets/statistics/summary`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `base` (optional): Filter by base (Admin only)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "Vehicle",
      "totalAssets": 15,
      "totalQuantity": 150
    },
    {
      "_id": "Weapon",
      "totalAssets": 8,
      "totalQuantity": 250
    }
  ]
}
```

---

## Transfer Endpoints

### 1. Initiate Transfer
**POST** `/transfers`

**Headers:** `Authorization: Bearer <token>`
**Role Required:** Admin, Logistics

**Body:**
```json
{
  "assetId": "507f1f77bcf86cd799439012",
  "fromBase": "Fort Benning",
  "toBase": "Fort Hood",
  "quantity": 5,
  "reason": "Redistribution|Maintenance|Resupply|Other",
  "notes": "Optional transfer notes"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Transfer initiated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "assetId": "507f1f77bcf86cd799439012",
    "assetName": "Humvee",
    "fromBase": "Fort Benning",
    "toBase": "Fort Hood",
    "quantity": 5,
    "reason": "Redistribution",
    "status": "Pending",
    "initiatedBy": "507f1f77bcf86cd799439011",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

**Errors:**
- 400: Insufficient quantity
- 400: Asset not in source base
- 400: Cannot transfer to same base

---

### 2. Get All Transfers
**GET** `/transfers`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status`: Filter by status (Pending|InTransit|Completed|Cancelled)
- `fromBase`: Filter by source base
- `toBase`: Filter by destination base
- `base`: Filter by involved base (Admin only)

**Response (200):**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "assetName": "Humvee",
      "fromBase": "Fort Benning",
      "toBase": "Fort Hood",
      "quantity": 5,
      "status": "Pending",
      "reason": "Redistribution",
      "initiatedBy": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe"
      }
    }
  ]
}
```

---

### 3. Get Transfer by ID
**GET** `/transfers/:id`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "assetId": "507f1f77bcf86cd799439012",
    "assetName": "Humvee",
    "fromBase": "Fort Benning",
    "toBase": "Fort Hood",
    "quantity": 5,
    "status": "Pending",
    "reason": "Redistribution",
    "initiatedBy": "507f1f77bcf86cd799439011",
    "approvalDate": null
  }
}
```

---

### 4. Approve Transfer
**PUT** `/transfers/:id/approve`

**Headers:** `Authorization: Bearer <token>`
**Role Required:** Admin

**Response (200):**
```json
{
  "success": true,
  "message": "Transfer approved and completed successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "status": "Completed",
    "approvedBy": "507f1f77bcf86cd799439011",
    "approvalDate": "2024-01-15T11:00:00Z"
  }
}
```

**Actions on Approval:**
- Deducts quantity from source base asset
- Adds quantity to destination base asset (creates if doesn't exist)
- Updates transfer status to "Completed"

---

### 5. Cancel Transfer
**PUT** `/transfers/:id/cancel`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "reason": "Operational change"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Transfer cancelled successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "status": "Cancelled",
    "notes": "Cancelled: Operational change"
  }
}
```

---

### 6. Get Transfer History
**GET** `/transfers/history/:assetId`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "assetName": "Humvee",
      "fromBase": "Fort Benning",
      "toBase": "Fort Hood",
      "quantity": 5,
      "status": "Completed",
      "approvalDate": "2024-01-15T11:00:00Z"
    }
  ]
}
```

---

## Assignment Endpoints

### 1. Create Assignment
**POST** `/assignments`

**Headers:** `Authorization: Bearer <token>`
**Role Required:** Admin, Logistics

**Body:**
```json
{
  "assetId": "507f1f77bcf86cd799439012",
  "base": "Fort Benning",
  "assignedTo": "Captain John Smith",
  "quantity": 2,
  "usageType": "Assignment|Expenditure|Consumption",
  "purpose": "Combat Operation Alpha",
  "notes": "Optional notes"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Assignment created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "assetId": "507f1f77bcf86cd799439012",
    "assetName": "Humvee",
    "base": "Fort Benning",
    "assignedTo": "Captain John Smith",
    "quantity": 2,
    "usageType": "Assignment",
    "purpose": "Combat Operation Alpha",
    "status": "Active",
    "recordedBy": "507f1f77bcf86cd799439011",
    "assignmentDate": "2024-01-15T10:30:00Z"
  }
}
```

**Notes:**
- For "Assignment": Quantity is reserved but not deducted
- For "Expenditure" or "Consumption": Quantity is immediately deducted from asset

---

### 2. Get All Assignments
**GET** `/assignments`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status`: Filter by status (Active|Returned|Expired|Lost)
- `usageType`: Filter by usage type (Assignment|Expenditure|Consumption)
- `assignedTo`: Filter by person name
- `base`: Filter by base (Admin only)

**Response (200):**
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "assetName": "Humvee",
      "base": "Fort Benning",
      "assignedTo": "Captain John Smith",
      "quantity": 2,
      "usageType": "Assignment",
      "status": "Active"
    }
  ]
}
```

---

### 3. Get Assignment by ID
**GET** `/assignments/:id`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "assetId": "507f1f77bcf86cd799439012",
    "assetName": "Humvee",
    "base": "Fort Benning",
    "assignedTo": "Captain John Smith",
    "quantity": 2,
    "usageType": "Assignment",
    "purpose": "Combat Operation Alpha",
    "status": "Active",
    "assignmentDate": "2024-01-15T10:30:00Z"
  }
}
```

---

### 4. Return Asset
**PUT** `/assignments/:id/return`

**Headers:** `Authorization: Bearer <token>`
**Role Required:** Admin, Logistics

**Body:**
```json
{
  "condition": "Good|Damaged|Lost",
  "notes": "Asset returned in good condition"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Asset returned successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "status": "Returned",
    "returnDate": "2024-01-15T12:00:00Z",
    "notes": "Asset returned in good condition"
  }
}
```

**Notes:**
- Only works for "Assignment" type (not Expenditure/Consumption)
- If condition is "Good", quantity is restored to asset
- If condition is "Damaged" or "Lost", quantity is not restored

---

### 5. Record Expenditure
**POST** `/assignments/expenditure/record`

**Headers:** `Authorization: Bearer <token>`
**Role Required:** Admin, Logistics

**Body:**
```json
{
  "assetId": "507f1f77bcf86cd799439012",
  "quantity": 1000,
  "base": "Fort Benning",
  "purpose": "Training Exercise",
  "notes": "Ammunition used in drill"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Expenditure recorded successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439015",
    "assetName": "Ammunition",
    "base": "Fort Benning",
    "quantity": 1000,
    "usageType": "Expenditure",
    "purpose": "Training Exercise",
    "status": "Expired",
    "assignmentDate": "2024-01-15T10:30:00Z"
  }
}
```

**Notes:**
- Quantity is immediately deducted from asset
- Creates assignment record with status "Expired"

---

### 6. Get Assignments by Base
**GET** `/assignments/base/:base`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status` (optional): Filter by status
- `usageType` (optional): Filter by usage type

**Response (200):**
```json
{
  "success": true,
  "count": 15,
  "data": [/* array of assignments */]
}
```

---

### 7. Get Assignment Statistics
**GET** `/assignments/statistics/summary`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `base` (optional): Filter by base (Admin only)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "Assignment",
      "totalRecords": 45,
      "totalQuantity": 150
    },
    {
      "_id": "Expenditure",
      "totalRecords": 120,
      "totalQuantity": 5000
    }
  ]
}
```

---

## Error Responses

### 400 - Bad Request
```json
{
  "success": false,
  "message": "Invalid input or validation failure"
}
```

### 401 - Unauthorized
```json
{
  "success": false,
  "message": "No token provided" or "Invalid or expired token"
}
```

### 403 - Forbidden
```json
{
  "success": false,
  "message": "User role (role) is not authorized to perform this action"
}
```

### 404 - Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 - Server Error
```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Success |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input or validation error |
| 401 | Unauthorized - No token or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 500 | Server Error - Internal error |

---

## Rate Limiting & Constraints

- No rate limiting currently implemented
- Max request body size: 50MB
- Token expiration: 7 days
- Password minimum length: 6 characters
- Asset code: Must be unique
- Email: Must be unique and valid format

---

## Data Relationships

```
User
  ├─ has many Assets (createdBy)
  ├─ has many Transfers (initiatedBy, approvedBy)
  └─ has many Assignments (recordedBy, approvedBy)

Asset
  ├─ referenced in Transfers
  ├─ referenced in Assignments
  └─ owned by a specific Base

Transfer
  ├─ references Asset
  ├─ has fromBase and toBase
  └─ involves User (initiator, approver)

Assignment
  ├─ references Asset
  ├─ belongs to Base
  └─ involves User (recorder, approver)
```

---

## Example: Complete Asset Workflow

1. **Create Asset** (Admin/Commander)
   ```
   POST /assets
   ```

2. **View Asset** (All authenticated users)
   ```
   GET /assets/:id
   ```

3. **Transfer Asset** (Admin/Logistics)
   ```
   POST /transfers
   ```

4. **Approve Transfer** (Admin)
   ```
   PUT /transfers/:id/approve
   ```

5. **Assign Asset** (Admin/Logistics)
   ```
   POST /assignments
   ```

6. **Return Asset** (Admin/Logistics)
   ```
   PUT /assignments/:id/return
   ```

---

For implementation examples and testing, see [QUICK_START.md](./QUICK_START.md)

