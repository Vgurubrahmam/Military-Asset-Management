# Testing Guide - Military Asset Management System

## Prerequisites

- Server running: `npm run dev`
- MongoDB connected and running
- Postman or cURL installed
- API documentation available

---

## Test Data Setup

### Step 1: Create Test Users

#### Admin User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Commander Admin",
    "email": "admin@example.com",
    "password": "admin123",
    "role": "Admin",
    "base": "Central Command"
  }'
```

**Save the token as:** `ADMIN_TOKEN`

#### Commander User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Base Commander",
    "email": "commander@example.com",
    "password": "cmd123",
    "role": "Commander",
    "base": "Fort Benning"
  }'
```

**Save the token as:** `COMMANDER_TOKEN`

#### Logistics Officer
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Logistics Officer",
    "email": "logistics@example.com",
    "password": "log123",
    "role": "Logistics",
    "base": "Fort Benning"
  }'
```

**Save the token as:** `LOGISTICS_TOKEN`


#### Another Base User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Fort Hood Commander",
    "email": "commander2@example.com",
    "password": "cmd123",
    "role": "Commander",
    "base": "Fort Hood"
  }'
```

**Save the token as:** `COMMANDER2_TOKEN`

---

## Test Suite 1: Authentication

### Test 1.1: Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123",
    "role": "Logistics",
    "base": "Fort Benning"
  }'
```
✅ Expected: User created with token

### Test 1.2: Duplicate Email
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Another User",
    "email": "admin@example.com",
    "password": "password123",
    "role": "Logistics",
    "base": "Fort Benning"
  }'
```
❌ Expected: 400 - Email already registered

### Test 1.3: Invalid Role
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test2@example.com",
    "password": "test123",
    "role": "InvalidRole",
    "base": "Fort Benning"
  }'
```
❌ Expected: 400 - Invalid role

### Test 1.4: Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```
✅ Expected: Token returned

### Test 1.5: Login with Wrong Password
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "wrongpassword"
  }'
```
❌ Expected: 401 - Invalid email or password

### Test 1.6: Get Current User
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```
✅ Expected: User data returned

### Test 1.7: Invalid Token
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer INVALID_TOKEN"
```
❌ Expected: 401 - Invalid or expired token

### Test 1.8: No Token
```bash
curl -X GET http://localhost:5000/api/auth/me
```
❌ Expected: 401 - No token provided

---

## Test Suite 2: Asset Management

### Test 2.1: Create Asset (Commander)
```bash
curl -X POST http://localhost:5000/api/assets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $COMMANDER_TOKEN" \
  -d '{
    "assetName": "Humvee M1151",
    "assetCode": "VEH-001",
    "type": "Vehicle",
    "quantity": 25,
    "base": "Fort Benning",
    "status": "Available",
    "unitPrice": 140000,
    "description": "Armored tactical vehicle"
  }'
```
✅ Expected: Asset created
**Save AssetID as:** `ASSET1_ID`

### Test 2.2: Create Asset Different Base (Logistics - Should Fail)
```bash
curl -X POST http://localhost:5000/api/assets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LOGISTICS_TOKEN" \
  -d '{
    "assetName": "Tank M1A2",
    "assetCode": "VEH-002",
    "type": "Vehicle",
    "quantity": 10,
    "base": "Fort Hood",
    "status": "Available",
    "unitPrice": 8800000
  }'
```
❌ Expected: 403 - Forbidden (different base)

### Test 2.3: Create Duplicate Asset Code
```bash
curl -X POST http://localhost:5000/api/assets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $COMMANDER_TOKEN" \
  -d '{
    "assetName": "Another Humvee",
    "assetCode": "VEH-001",
    "type": "Vehicle",
    "quantity": 5,
    "base": "Fort Benning",
    "status": "Available"
  }'
```
❌ Expected: 400 - Asset code already exists

### Test 2.4: Create Weapon Asset
```bash
curl -X POST http://localhost:5000/api/assets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $COMMANDER_TOKEN" \
  -d '{
    "assetName": "M16 Rifle",
    "assetCode": "WPN-001",
    "type": "Weapon",
    "quantity": 100,
    "base": "Fort Benning",
    "status": "Available",
    "unitPrice": 900
  }'
```
✅ Expected: Weapon asset created
**Save AssetID as:** `ASSET2_ID`

### Test 2.5: Create Ammunition Asset
```bash
curl -X POST http://localhost:5000/api/assets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $COMMANDER_TOKEN" \
  -d '{
    "assetName": "5.56 NATO Rounds",
    "assetCode": "AMM-001",
    "type": "Ammunition",
    "quantity": 50000,
    "base": "Fort Benning",
    "status": "Available",
    "unitPrice": 0.75
  }'
```
✅ Expected: Ammunition asset created
**Save AssetID as:** `ASSET3_ID`

### Test 2.6: Get All Assets
```bash
curl -X GET http://localhost:5000/api/assets \
  -H "Authorization: Bearer $COMMANDER_TOKEN"
```
✅ Expected: Array of assets from user's base

### Test 2.7: Get Assets with Filters
```bash
curl -X GET "http://localhost:5000/api/assets?type=Vehicle&status=Available" \
  -H "Authorization: Bearer $COMMANDER_TOKEN"
```
✅ Expected: Only Vehicle assets with Available status

### Test 2.8: Get Asset by ID
```bash
curl -X GET http://localhost:5000/api/assets/$ASSET1_ID \
  -H "Authorization: Bearer $COMMANDER_TOKEN"
```
✅ Expected: Specific asset details

### Test 2.9: Get Assets by Base
```bash
curl -X GET http://localhost:5000/api/assets/base/Fort%20Benning \
  -H "Authorization: Bearer $COMMANDER_TOKEN"
```
✅ Expected: All assets from Fort Benning

### Test 2.10: Update Asset
```bash
curl -X PUT http://localhost:5000/api/assets/$ASSET1_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $COMMANDER_TOKEN" \
  -d '{
    "quantity": 20,
    "status": "Maintenance"
  }'
```
✅ Expected: Asset updated

### Test 2.11: Update Asset Different Base (Should Fail)
```bash
curl -X PUT http://localhost:5000/api/assets/$ASSET1_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $COMMANDER2_TOKEN" \
  -d '{
    "quantity": 15
  }'
```
❌ Expected: 403 - Forbidden (different base)

### Test 2.12: Delete Asset (Admin only)
Create a new asset first, then:
```bash
curl -X DELETE http://localhost:5000/api/assets/$NEW_ASSET_ID \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```
✅ Expected: Asset deleted

### Test 2.13: Delete Asset (Non-Admin)
```bash
curl -X DELETE http://localhost:5000/api/assets/$ASSET1_ID \
  -H "Authorization: Bearer $COMMANDER_TOKEN"
```
❌ Expected: 403 - Only Admin can delete

### Test 2.14: Get Asset Statistics
```bash
curl -X GET http://localhost:5000/api/assets/statistics/summary \
  -H "Authorization: Bearer $COMMANDER_TOKEN"
```
✅ Expected: Statistics grouped by asset type

---

## Test Suite 3: Transfers

### Test 3.1: Create Transfer in Same Base (Should Fail)
```bash
curl -X POST http://localhost:5000/api/transfers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LOGISTICS_TOKEN" \
  -d '{
    "assetId": "'$ASSET1_ID'",
    "fromBase": "Fort Benning",
    "toBase": "Fort Benning",
    "quantity": 5,
    "reason": "Redistribution"
  }'
```
❌ Expected: 400 - Cannot transfer to same base

### Test 3.2: Create Transfer with Insufficient Quantity
First update asset to low quantity:
```bash
curl -X PUT http://localhost:5000/api/assets/$ASSET1_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $COMMANDER_TOKEN" \
  -d '{"quantity": 2}'
```

Then try to transfer:
```bash
curl -X POST http://localhost:5000/api/transfers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LOGISTICS_TOKEN" \
  -d '{
    "assetId": "'$ASSET1_ID'",
    "fromBase": "Fort Benning",
    "toBase": "Fort Hood",
    "quantity": 5,
    "reason": "Redistribution"
  }'
```
❌ Expected: 400 - Insufficient quantity

### Test 3.3: Create Valid Transfer
First reset quantity:
```bash
curl -X PUT http://localhost:5000/api/assets/$ASSET1_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $COMMANDER_TOKEN" \
  -d '{"quantity": 25}'
```

Then create transfer:
```bash
curl -X POST http://localhost:5000/api/transfers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LOGISTICS_TOKEN" \
  -d '{
    "assetId": "'$ASSET1_ID'",
    "fromBase": "Fort Benning",
    "toBase": "Fort Hood",
    "quantity": 5,
    "reason": "Redistribution",
    "notes": "Transfer for Fort Hood operations"
  }'
```
✅ Expected: Transfer created with Pending status
**Save TransferID as:** `TRANSFER_ID`

### Test 3.4: Get All Transfers
```bash
curl -X GET http://localhost:5000/api/transfers \
  -H "Authorization: Bearer $LOGISTICS_TOKEN"
```
✅ Expected: List of transfers

### Test 3.5: Get Transfer by ID
```bash
curl -X GET http://localhost:5000/api/transfers/$TRANSFER_ID \
  -H "Authorization: Bearer $LOGISTICS_TOKEN"
```
✅ Expected: Specific transfer details

### Test 3.6: Approve Transfer (Admin only)
```bash
curl -X PUT http://localhost:5000/api/transfers/$TRANSFER_ID/approve \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```
✅ Expected: Transfer marked as Completed
- Source asset: quantity decreased by 5
- Destination asset: quantity increased by 5 (or created if doesn't exist)

### Test 3.7: Approve Already Approved Transfer (Should Fail)
```bash
curl -X PUT http://localhost:5000/api/transfers/$TRANSFER_ID/approve \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```
❌ Expected: 400 - Transfer already completed

### Test 3.8: Cancel Transfer
Create new transfer:
```bash
curl -X POST http://localhost:5000/api/transfers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LOGISTICS_TOKEN" \
  -d '{
    "assetId": "'$ASSET1_ID'",
    "fromBase": "Fort Benning",
    "toBase": "Fort Hood",
    "quantity": 3,
    "reason": "Resupply"
  }'
```

Then cancel:
```bash
curl -X PUT http://localhost:5000/api/transfers/$NEW_TRANSFER_ID/cancel \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LOGISTICS_TOKEN" \
  -d '{"reason": "Request cancelled by commander"}'
```
✅ Expected: Transfer marked as Cancelled

### Test 3.9: Get Transfer History
```bash
curl -X GET http://localhost:5000/api/transfers/history/$ASSET1_ID \
  -H "Authorization: Bearer $LOGISTICS_TOKEN"
```
✅ Expected: List of completed transfers for asset

---

## Test Suite 4: Assignments & Expenditures

### Test 4.1: Create Assignment
```bash
curl -X POST http://localhost:5000/api/assignments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LOGISTICS_TOKEN" \
  -d '{
    "assetId": "'$ASSET1_ID'",
    "base": "Fort Benning",
    "assignedTo": "SGT John Wilson",
    "quantity": 1,
    "usageType": "Assignment",
    "purpose": "Operation Desert Shield",
    "notes": "Assigned for patrol duty"
  }'
```
✅ Expected: Assignment created with Active status
**Save AssignmentID as:** `ASSIGNMENT_ID`

### Test 4.2: Verify Assignment - Quantity Not Deducted
Get asset:
```bash
curl -X GET http://localhost:5000/api/assets/$ASSET1_ID \
  -H "Authorization: Bearer $COMMANDER_TOKEN"
```
✅ Expected: Quantity unchanged (for Assignment type)

### Test 4.3: Create Expenditure
```bash
curl -X POST http://localhost:5000/api/assignments/expenditure/record \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LOGISTICS_TOKEN" \
  -d '{
    "assetId": "'$ASSET3_ID'",
    "quantity": 500,
    "base": "Fort Benning",
    "purpose": "Training Exercise Alpha"
  }'
```
✅ Expected: Expenditure recorded
**Verify:** Asset quantity decreased by 500

### Test 4.4: Create Another Expenditure
```bash
curl -X POST http://localhost:5000/api/assignments/expenditure/record \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LOGISTICS_TOKEN" \
  -d '{
    "assetId": "'$ASSET3_ID'",
    "quantity": 1000,
    "base": "Fort Benning",
    "purpose": "Combat Simulation"
  }'
```
✅ Expected: Total ammunition reduced by 1500 (from 50000 to 48500)

### Test 4.5: Get All Assignments
```bash
curl -X GET http://localhost:5000/api/assignments \
  -H "Authorization: Bearer $LOGISTICS_TOKEN"
```
✅ Expected: Array of assignments and expenditures

### Test 4.6: Get Assignment by ID
```bash
curl -X GET http://localhost:5000/api/assignments/$ASSIGNMENT_ID \
  -H "Authorization: Bearer $LOGISTICS_TOKEN"
```
✅ Expected: Specific assignment details

### Test 4.7: Get Assignments Filtered by Status
```bash
curl -X GET http://localhost:5000/api/assignments?status=Active \
  -H "Authorization: Bearer $LOGISTICS_TOKEN"
```
✅ Expected: Only active assignments

### Test 4.8: Return Asset
```bash
curl -X PUT http://localhost:5000/api/assignments/$ASSIGNMENT_ID/return \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LOGISTICS_TOKEN" \
  -d '{
    "condition": "Good",
    "notes": "Returned in excellent condition"
  }'
```
✅ Expected: Assignment marked as Returned, quantity restored

### Test 4.9: Try to Return Expenditure (Should Fail)
```bash
curl -X PUT http://localhost:5000/api/assignments/$EXPENDITURE_ID/return \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LOGISTICS_TOKEN" \
  -d '{
    "condition": "Good"
  }'
```
❌ Expected: 400 - Cannot return expended items

### Test 4.10: Get Assignments by Base
```bash
curl -X GET http://localhost:5000/api/assignments/base/Fort%20Benning \
  -H "Authorization: Bearer $COMMANDER_TOKEN"
```
✅ Expected: All assignments for Fort Benning

### Test 4.11: Get Assignment Statistics
```bash
curl -X GET http://localhost:5000/api/assignments/statistics/summary \
  -H "Authorization: Bearer $LOGISTICS_TOKEN"
```
✅ Expected: Statistics grouped by usage type

---

## Test Suite 5: RBAC & Permissions

### Test 5.1: Admin Can Access All Bases
```bash
curl -X GET "http://localhost:5000/api/assets?base=Fort Hood" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```
✅ Expected: Assets from Fort Hood

### Test 5.2: Non-Admin Cannot Access Other Base
```bash
curl -X GET "http://localhost:5000/api/assets?base=Fort Hood" \
  -H "Authorization: Bearer $COMMANDER_TOKEN"
```
❌ Expected: 403 or filtered to own base only

### Test 5.3: Only Admin Can Approve Transfers
```bash
curl -X PUT http://localhost:5000/api/transfers/$NEW_TRANSFER_ID/approve \
  -H "Authorization: Bearer $LOGISTICS_TOKEN"
```
❌ Expected: 403 - Only Admin

### Test 5.4: Only Admin Can Delete Assets
```bash
curl -X DELETE http://localhost:5000/api/assets/$TEMP_ASSET_ID \
  -H "Authorization: Bearer $COMMANDER_TOKEN"
```
❌ Expected: 403 - Only Admin can delete

### Test 5.5: Admin Can Manage All Users
```bash
curl -X GET http://localhost:5000/api/auth/users \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```
✅ Expected: All users

### Test 5.6: Non-Admin Cannot View All Users
```bash
curl -X GET http://localhost:5000/api/auth/users \
  -H "Authorization: Bearer $COMMANDER_TOKEN"
```
❌ Expected: 403 - Only Admin

---

## Test Suite 6: Data Consistency

### Test 6.1: Verify Quantity Tracking
1. Create asset with quantity 100
2. Transfer 20 to another base
3. Check source: should be 80
4. Check destination: should be 20

### Test 6.2: Verify Expenditure Deduction
1. Create asset with 1000 units
2. Record expenditure of 150
3. Get asset: quantity should be 850
4. Record another 200
5. Get asset: quantity should be 650

### Test 6.3: Verify Assignment Return
1. Create asset with 50 units
2. Create assignment for 5 units
3. Quantity: still 50 (not deducted)
4. Return assignment with Good condition
5. Quantity: still 50 (no change)

### Test 6.4: Verify Transfer Workflow
1. Create asset A in Base 1: 100 units
2. Create asset B in Base 2: 0 units
3. Transfer 20 from A to B
4. Don't approve yet
5. Asset A: should still be 100
6. Asset B: should still be 0
7. Approve transfer
8. Asset A: should be 80
9. Asset B: should be 20

---

## Test Results Checklist

- [ ] All authentication tests pass
- [ ] All asset management tests pass
- [ ] All transfer tests pass
- [ ] All assignment/expenditure tests pass
- [ ] All RBAC tests pass
- [ ] All data consistency tests pass
- [ ] Error handling matches expectations
- [ ] All HTTP status codes correct

---

## Performance Tests

### Test Load: Create Multiple Assets
```bash
for i in {1..10}; do
  curl -X POST http://localhost:5000/api/assets \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $COMMANDER_TOKEN" \
    -d '{
      "assetName": "Asset '$i'",
      "assetCode": "TST-'$(printf '%03d' $i)'",
      "type": "Equipment",
      "quantity": 100,
      "base": "Fort Benning",
      "status": "Available"
    }'
done
```
✅ Expected: All assets created successfully

---

## Troubleshooting Tests

### If Creation Fails
1. Check database connection
2. Verify `.env` configuration
3. Check MongoDB logs
4. Verify unique fields (email, assetCode)

### If Transfer Fails
1. Verify asset exists
2. Check source base matches
3. Verify sufficient quantity
4. Check user permissions

### If RBAC Fails
1. Verify user role in token
2. Check base assignment
3. Review middleware code

---

## Test Report Template

```
TEST SUITE: [Name]
Date: [Date]
Tester: [Name]

Total Tests: XX
Passed: XX
Failed: XX
Skipped: XX

Failed Tests:
- [Test name] - [Reason]

Notes:
- [Any observations]

Status: [PASS/FAIL]
```

---

## Next Steps

After all tests pass:

1. **Document any issues** found and fixed
2. **Update API documentation** if endpoints changed
3. **Save test data** for demonstration
4. **Prepare backend for deployment**
5. **Begin frontend development** using this API

All tests should be completed before starting the React frontend!

