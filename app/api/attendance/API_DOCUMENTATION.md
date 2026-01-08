# Attendance API Documentation

## Overview

Stateless API endpoints for attendance tracking, optimized for Vercel serverless execution.

**Base URL:** `/api/attendance`

**Authentication:** Bearer token (JWT) in Authorization header

## Endpoints

### 1. POST /api/auth/login

Authenticate user and receive JWT token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "EMPLOYEE",
    "employeeId": "employee_id",
    "businessEntityId": "business_id",
    "businessEntity": {
      "id": "business_id",
      "name": "Company Name"
    }
  }
}
```

**Errors:**
- `400` - Validation error
- `401` - Invalid credentials
- `500` - Internal server error

---

### 2. POST /api/attendance/check-in

Check in for today (UTC). Prevents double check-in.

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "workCategoryId": "category_id",  // Optional
  "location": "Office Building A",   // Optional
  "notes": "Working on project X"    // Optional
}
```

**Response (201):**
```json
{
  "message": "Checked in successfully",
  "attendance": {
    "id": "attendance_id",
    "date": "2024-01-15T00:00:00.000Z",
    "checkIn": "2024-01-15T08:00:00.000Z",
    "status": "PRESENT",
    "workCategory": {
      "id": "category_id",
      "name": "Development",
      "code": "DEV"
    }
  }
}
```

**Errors:**
- `401` - Unauthorized
- `403` - User not associated with employee
- `404` - Employee not found
- `409` - Already checked in today
- `500` - Internal server error

**Double Check-in Prevention:**
- Returns `409 Conflict` if already checked in
- Includes existing attendance data in response

---

### 3. POST /api/attendance/check-out

Check out for today (UTC). Automatically calculates total hours.

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "breakDuration": 30,              // Optional, minutes (default: 0)
  "notes": "Completed tasks"         // Optional
}
```

**Response (200):**
```json
{
  "message": "Checked out successfully",
  "attendance": {
    "id": "attendance_id",
    "date": "2024-01-15T00:00:00.000Z",
    "checkIn": "2024-01-15T08:00:00.000Z",
    "checkOut": "2024-01-15T17:00:00.000Z",
    "breakDuration": 30,
    "totalHours": 8.5,
    "status": "PRESENT",
    "workCategory": {
      "id": "category_id",
      "name": "Development",
      "code": "DEV"
    }
  }
}
```

**Errors:**
- `401` - Unauthorized
- `403` - User not associated with employee
- `400` - No check-in found
- `409` - Already checked out today
- `500` - Internal server error

**Hour Calculation:**
- Automatically calculates: `(checkOut - checkIn) - (breakDuration / 60)`
- All times in UTC

---

### 4. GET /api/attendance/active

Get active check-in status for today (UTC).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "isCheckedIn": true,
  "isCheckedOut": false,
  "attendance": {
    "id": "attendance_id",
    "date": "2024-01-15T00:00:00.000Z",
    "checkIn": "2024-01-15T08:00:00.000Z",
    "checkOut": null,
    "breakDuration": 0,
    "totalHours": null,
    "status": "PRESENT",
    "location": "Office Building A",
    "notes": null,
    "workCategory": {
      "id": "category_id",
      "name": "Development",
      "code": "DEV"
    },
    "employee": {
      "id": "employee_id",
      "firstName": "John",
      "lastName": "Doe",
      "employeeId": "EMP001"
    },
    "createdAt": "2024-01-15T08:00:00.000Z",
    "updatedAt": "2024-01-15T08:00:00.000Z"
  }
}
```

**If not checked in:**
```json
{
  "isCheckedIn": false,
  "isCheckedOut": false,
  "attendance": null
}
```

**Errors:**
- `401` - Unauthorized
- `403` - User not associated with employee
- `500` - Internal server error

---

### 5. GET /api/attendance/summary

Get attendance summary for date range (UTC).

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `startDate` (optional) - ISO date string (default: start of current month)
- `endDate` (optional) - ISO date string (default: end of current month)
- `employeeId` (optional) - Employee ID (default: current user's employee)

**Example:**
```
GET /api/attendance/summary?startDate=2024-01-01&endDate=2024-01-31
```

**Response (200):**
```json
{
  "summary": {
    "period": {
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-01-31T23:59:59.999Z"
    },
    "employee": {
      "id": "employee_id",
      "firstName": "John",
      "lastName": "Doe",
      "employeeId": "EMP001",
      "department": "Engineering",
      "position": "Developer"
    },
    "statistics": {
      "totalDays": 22,
      "presentDays": 20,
      "absentDays": 1,
      "lateDays": 1,
      "onLeaveDays": 0,
      "totalHours": 160.5,
      "averageHoursPerDay": 7.3
    },
    "hoursByCategory": {
      "Development": 120.5,
      "Meetings": 20.0,
      "Training": 20.0
    },
    "attendances": [
      {
        "id": "attendance_id",
        "date": "2024-01-15T00:00:00.000Z",
        "checkIn": "2024-01-15T08:00:00.000Z",
        "checkOut": "2024-01-15T17:00:00.000Z",
        "totalHours": 8.5,
        "status": "PRESENT",
        "workCategory": {
          "id": "category_id",
          "name": "Development",
          "code": "DEV"
        }
      }
    ]
  }
}
```

**Errors:**
- `401` - Unauthorized
- `403` - Forbidden (employees can only view own summary)
- `400` - Validation error
- `500` - Internal server error

**Permissions:**
- Employees can only view their own summary
- Managers/HR/Admin can view any employee's summary

---

## Authentication

All endpoints (except `/api/auth/login`) require JWT token in Authorization header:

```
Authorization: Bearer <token>
```

**Token Format:**
- JWT token obtained from `/api/auth/login`
- Expires in 7 days (configurable via `JWT_EXPIRES_IN`)
- Contains: `userId`, `email`, `role`, `employeeId`, `businessEntityId`

---

## UTC Timestamps

All timestamps are in UTC:
- Dates are stored as UTC dates (no time component)
- Check-in/out times are UTC timestamps
- All calculations use UTC

**Example:**
```javascript
// Check-in at 8:00 AM local time (UTC+3)
// Stored as: 2024-01-15T05:00:00.000Z (UTC)
```

---

## Error Handling

All errors follow this format:

```json
{
  "error": "Error message",
  "details": [] // Optional, for validation errors
}
```

**Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict (e.g., already checked in)
- `500` - Internal Server Error

---

## Rate Limiting

Consider implementing rate limiting for production:
- Check-in/out: Max 10 requests per minute per user
- Summary: Max 30 requests per minute per user

---

## Testing

**Example cURL commands:**

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Check-in
curl -X POST http://localhost:3000/api/attendance/check-in \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"location":"Office A"}'

# Check-out
curl -X POST http://localhost:3000/api/attendance/check-out \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"breakDuration":30}'

# Get active
curl -X GET http://localhost:3000/api/attendance/active \
  -H "Authorization: Bearer <token>"

# Get summary
curl -X GET "http://localhost:3000/api/attendance/summary?startDate=2024-01-01&endDate=2024-01-31" \
  -H "Authorization: Bearer <token>"
```

---

## Vercel Serverless Compatibility

All endpoints are optimized for Vercel serverless execution:
- ✅ Stateless (JWT tokens, no server-side sessions)
- ✅ Fast cold starts
- ✅ Connection pooling via Prisma
- ✅ UTC timestamps for consistency
- ✅ Proper error handling
- ✅ Input validation with Zod
