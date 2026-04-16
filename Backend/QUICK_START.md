# Military Asset Management System - Quick Start Guide

## 📦 Backend Setup (Node.js + Express + MongoDB)

### Step 1: Install Dependencies

```bash
cd Backend
npm install
```

This will install all required packages:
- express (web framework)
- mongoose (MongoDB ODM)
- jsonwebtoken (JWT authentication)
- bcryptjs (password hashing)
- cors (cross-origin requests)
- express-validator (input validation)
- morgan (HTTP logging)
- nodemon (development auto-reload)

### Step 2: Configure Environment

The `.env` file is already created. Update the MongoDB connection if needed:

**For Local MongoDB:**
```
DB_URL=mongodb://localhost:27017/military-assets
```

**For MongoDB Atlas (Cloud):**
```
DB_URL=mongodb+srv://username:password@cluster.mongodb.net/military-assets?retryWrites=true&w=majority
```

### Step 3: Start MongoDB

**If using local MongoDB:**
```bash
# Windows (assuming MongoDB is installed)
net start MongoDB

# macOS (if installed via Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

**If using MongoDB Atlas:** No action needed - cloud hosted

### Step 4: Start the Backend Server

**Development Mode** (with auto-reload):
```bash
npm run dev
```

**Production Mode**:
```bash
npm start
```

Expected output:
```
✓ Database connected successfully
✓ Server is running on port 5000
✓ Environment: development
✓ API Prefix: /api
```

Server is now running at: **http://localhost:5000**

---

## 🧪 Testing the APIs

### Option 1: Using cURL (Command Line)

#### 1. Register a User (Admin)
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "password123",
    "role": "Admin",
    "base": "Fort Benning"
  }'
```

Expected Response:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "...",
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "Admin",
      "base": "Fort Benning"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Save the token** - you'll need it for authenticated requests.

#### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

#### 3. Create an Asset
```bash
curl -X POST http://localhost:5000/api/assets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "assetName": "Humvee",
    "assetCode": "VEH-001",
    "type": "Vehicle",
    "quantity": 50,
    "base": "Fort Benning",
    "status": "Available",
    "unitPrice": 140000,
    "description": "Military utility vehicle"
  }'
```

#### 4. Get All Assets
```bash
curl -X GET http://localhost:5000/api/assets \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### 5. Create a Transfer
First, get the asset ID from the previous response, then:

```bash
curl -X POST http://localhost:5000/api/transfers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "assetId": "ASSET_ID_FROM_PREVIOUS_RESPONSE",
    "fromBase": "Fort Benning",
    "toBase": "Fort Hood",
    "quantity": 5,
    "reason": "Redistribution",
    "notes": "Transferring to Fort Hood for operations"
  }'
```

#### 6. Approve Transfer (Admin only)
```bash
curl -X PUT http://localhost:5000/api/transfers/TRANSFER_ID/approve \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### 7. Create an Assignment
```bash
curl -X POST http://localhost:5000/api/assignments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "assetId": "ASSET_ID",
    "base": "Fort Benning",
    "assignedTo": "Captain John Smith",
    "quantity": 2,
    "usageType": "Assignment",
    "purpose": "Combat Operation Alpha"
  }'
```

#### 8. Record Expenditure
```bash
curl -X POST http://localhost:5000/api/assignments/expenditure/record \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "assetId": "ASSET_ID",
    "quantity": 1000,
    "base": "Fort Benning",
    "purpose": "Training Exercise"
  }'
```

---

### Option 2: Using Postman (GUI)

1. **Download** [Postman](https://www.postman.com/downloads/)
2. **Create a new collection** for the API
3. **Set up variables** for reusability:
   - `base_url`: http://localhost:5000
   - `token`: (leave empty initially - will be filled after login)

4. **Create requests** following the cURL examples above

#### Example Postman Setup for Register:
```
URL: {{base_url}}/api/auth/register
Method: POST
Headers:
  Content-Type: application/json
Body (JSON):
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "password123",
  "role": "Admin",
  "base": "Fort Benning"
}
```

#### Save Token for Authenticated Requests:
After login, copy the token from the response and set it in Postman:
```
Headers:
  Authorization: Bearer <YOUR_TOKEN>
```

---

### Option 3: Using Thunder Client (VS Code)

1. Install **Thunder Client** extension in VS Code
2. Open Thunder Client panel
3. Create requests using the same format as cURL examples

---

## 📝 Test Scenarios

### Scenario 1: Basic Asset Management
1. Register as Admin
2. Create multiple assets (Vehicle, Weapon, Ammunition)
3. Get all assets
4. Update asset quantity
5. Get asset statistics

### Scenario 2: Transfer Workflow
1. Create assets in two different bases
2. Initiate transfer from Base A to Base B
3. Approve transfer as Admin
4. Verify quantity updates (decreased in A, increased in B)
5. Cancel a pending transfer

### Scenario 3: Assignment & Expenditure
1. Create an assignment (asset given to soldier)
2. Record expenditure (ammunition used)
3. Return assigned asset
4. Verify quantity changes

### Scenario 4: RBAC Testing
1. Create users with different roles (Admin, Commander, Logistics)
2. Test each role's permissions:
   - Admin: Can access all bases
   - Commander: Can only access own base
   - Logistics: Can only perform assignments/transfers in own base
3. Verify unauthorized access is blocked (403)

### Scenario 5: Error Handling
1. Try creating asset with duplicate code (should fail)
2. Try transferring more quantity than available (should fail)
3. Try accessing other base's data as non-admin (should fail)
4. Try expired/invalid token (should fail)

---

## 🔍 Verify Everything Works

Check the following:

✅ **Server Running**
```bash
curl http://localhost:5000/health
```
Response: `{ "status": "success", "message": "Server is running" }`

✅ **Database Connected**
- Check server logs for "✓ Database connected successfully"

✅ **User Registration**
- Can create users with different roles

✅ **Authentication**
- JWT token is generated after login
- Token works in Authorization header

✅ **Asset Management**
- Can create, read, update assets
- Quantities update correctly

✅ **Transfers**
- Can initiate transfers
- Quantities adjust after approval

✅ **Assignments**
- Can assign assets
- Can record expenditures
- Quantities decrease accordingly

✅ **RBAC**
- Admin has full access
- Non-admin users restricted to their base

---

## 🐛 Troubleshooting

### Server Won't Start

**Error: "Cannot find module 'express'"**
- Solution: Run `npm install` in Backend directory

**Error: "DB connection failed"**
- Solution: Ensure MongoDB is running and `DB_URL` in `.env` is correct
- Check if MongoDB service is active: `net status MongoDB` (Windows)

**Error: "Port 5000 already in use"**
- Solution: Change PORT in `.env` to another value (e.g., 5001)
- Or kill the process using port 5000

### Authentication Issues

**Error: "Invalid token"**
- Solution: Token may have expired. Login again and get a new token
- Ensure `Authorization: Bearer <token>` header format is correct

**Error: "Role is not authorized"**
- Solution: Check user's role has required permissions
- Admin users have access to all endpoints

### Database Issues

**Error: "E11000 duplicate key"**
- Solution: Asset code already exists. Use a unique code
- Or delete existing asset and recreate

**Error: "Insufficient quantity"**
- Solution: Available quantity is less than requested amount
- Check current quantity before transfer/assignment

---

## 📊 API Testing Checklist

- [ ] Register user (/api/auth/register)
- [ ] Login (/api/auth/login)
- [ ] Get current user (/api/auth/me)
- [ ] Get all users (/api/auth/users) - Admin only
- [ ] Create asset (/api/assets)
- [ ] Get all assets (/api/assets)
- [ ] Get asset by ID (/api/assets/:id)
- [ ] Update asset (/api/assets/:id)
- [ ] Get asset statistics (/api/assets/statistics/summary)
- [ ] Initiate transfer (/api/transfers)
- [ ] Get all transfers (/api/transfers)
- [ ] Approve transfer (/api/transfers/:id/approve)
- [ ] Cancel transfer (/api/transfers/:id/cancel)
- [ ] Create assignment (/api/assignments)
- [ ] Get all assignments (/api/assignments)
- [ ] Return asset (/api/assignments/:id/return)
- [ ] Record expenditure (/api/assignments/expenditure/record)

---

## 🚀 Next Steps

1. **Test all APIs** to ensure they work correctly
2. **Fix any issues** using the troubleshooting guide
3. **Document any custom configurations** you made
4. **Prepare for deployment** (when ready)
5. **Then build the React frontend** (separate step)

The backend is now ready for development and testing!

For complete API documentation, see [README.md](./README.md)

