# Test Tokens - Generated During Testing

This file stores JWT tokens generated during API testing for reference and reuse.

**⚠️ Important:** Keep this file private and never commit to version control!

---

## Admin Token

```
ADMIN_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5ZTA5MjZhOTA5MGJhM2E4ZWNjYzFiNiIsInJvbGUiOiJBZG1pbiIsImlhdCI6MTc3NjMyNTIyNywiZXhwIjoxNzc2OTMwMDI3fQ.rB_9MTmRNtCf1e46nLJSYpM3CrHQeWlvEIJqtM3-fcM
```

**User:** `admin@example.com`  
**Role:** Admin  
**Base:** Central Command  
**Expiration:** 7 days from generation  
**Generated:** 2026-04-16

---

## Commander Token

```
COMMANDER_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5ZTA5NDRlOTA5MGJhM2E4ZWNjYzFiYyIsInJvbGUiOiJDb21tYW5kZXIiLCJpYXQiOjE3NzYzMjU3MTEsImV4cCI6MTc3NjkzMDUxMX0.x97_mL2Hrz89MatQxxnURvVy1fOQ0niNzBG715m9I20
```

**User:** `commander@example.com`  
**Role:** Commander  
**Base:** Fort Benning  
**Status:** Generate during testing

---

## Logistics Token

```
LOGISTICS_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5ZTA5NTlmOTA5MGJhM2E4ZWNjYzFjOCIsInJvbGUiOiJMb2dpc3RpY3MiLCJpYXQiOjE3NzYzMjYwNDcsImV4cCI6MTc3NjkzMDg0N30.Ah20eSYI6LDuBhG2EW038GDDKt2e1CpqKxc1ouRDAcE
```

**User:** `logistics@example.com`  
**Role:** Logistics  
**Base:** Fort Benning  
**Status:** Generate during testing

---

## Commander Token (Fort Hood)

```
COMMANDER2_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5ZTA5NGQ5OTA5MGJhM2E4ZWNjYzFjMSIsInJvbGUiOiJDb21tYW5kZXIiLCJpYXQiOjE3NzYzMjU4NDksImV4cCI6MTc3NjkzMDY0OX0.yKNv2JWL_sEQBuEU73-L26LR3AVwn5B8Vp0dsB-DeJo
```

**User:** `commander2@example.com`  
**Role:** Commander  
**Base:** Fort Hood  
**Status:** Generate during testing

---

## Asset IDs

```
ASSET1_ID=69e097759090ba3a8eccc1d7
ASSET2_ID=69e0995e9090ba3a8eccc1e4
ASSET3_ID=69e099f69090ba3a8eccc1e8
```

---
    
## Transfer IDs

```
TRANSFER_ID=
```

---

## Assignment IDs

```
ASSIGNMENT_ID=
```

---

## Usage Instructions

### In cURL Commands
Replace `$ADMIN_TOKEN` with the token value above:

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5ZTA5MjZhOTA5MGJhM2E4ZWNjYzFiNiIsInJvbGUiOiJBZG1pbiIsImlhdCI6MTc3NjMyNTIyNywiZXhwIjoxNzc2OTMwMDI3fQ.rB_9MTmRNtCf1e46nLJSYpM3CrHQeWlvEIJqtM3-fcM"
```

### In Postman
1. Open Postman
2. Click on "Variables" tab
3. Set variable `token` to the token value
4. Use `{{token}}` in Authorization header

### In Thunder Client
Set as header:
```
Authorization: Bearer [token_value]
```

---

## Token Expiration Check

Tokens expire after 7 days. To decode and check expiration:

```bash
# Using jwt-cli (if installed)
jwt decode "TOKEN_HERE"

# Using online tool: https://jwt.io/
# Paste token in the debugger
```

If token expires, register a new user to get a fresh token.

---

## Security Notes

- ⚠️ Never commit this file to Git
- ⚠️ Never share tokens publicly
- ⚠️ Tokens should be treated as sensitive data
- ⚠️ In production, use environment variables or secure vaults
- ⚠️ Always use HTTPS in production (not HTTP)

---

## Updating Tokens

When testing new features:
1. Register/login to get new token
2. Copy the token from response
3. Update the corresponding section above
4. Use in subsequent tests

Example:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{...}'
```

Response will contain new token.

