# API Documentation

Complete API reference for the Finance Backend system.

## Base URL

```
http://localhost:3000/api
```

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

### Success Response

```json
{
  "message": "Success message",
  "data": { ... }
}
```

### Error Response

```json
{
  "error": "Error type",
  "message": "Detailed error message",
  "details": ["Additional error details"]
}
```

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200  | Success |
| 201  | Created |
| 400  | Bad Request (validation error) |
| 401  | Unauthorized (missing/invalid token) |
| 403  | Forbidden (insufficient permissions) |
| 404  | Not Found |
| 409  | Conflict (duplicate resource) |
| 429  | Too Many Requests (rate limit) |
| 500  | Internal Server Error |

---

## Authentication Endpoints

### Register User

Create a new user account.

**Endpoint:** `POST /api/auth/register`

**Access:** Public

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "viewer"
}
```

**Validation Rules:**
- `name`: Required, 2-100 characters
- `email`: Required, valid email format, unique
- `password`: Required, minimum 6 characters
- `role`: Optional, one of: `admin`, `analyst`, `viewer` (default: `viewer`)

**Success Response (201):**

```json
{
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "john@example.com",
    "name": "John Doe",
    "role": "viewer",
    "status": "active"
  }
}
```

**Error Responses:**

```json
// 400 - Validation Error
{
  "error": "Validation failed",
  "details": ["Email is required", "Password must be at least 6 characters"]
}

// 409 - Email Already Exists
{
  "error": "Email already registered"
}
```

---

### Login

Authenticate and receive JWT token.

**Endpoint:** `POST /api/auth/login`

**Access:** Public

**Request Body:**

```json
{
  "email": "admin@finance.com",
  "password": "password123"
}
```

**Success Response (200):**

```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "admin@finance.com",
    "name": "Admin User",
    "role": "admin",
    "status": "active"
  }
}
```

**Error Responses:**

```json
// 401 - Invalid Credentials
{
  "error": "Invalid email or password"
}

// 403 - Account Inactive
{
  "error": "Account is inactive"
}
```

---

### Get Current User

Get authenticated user information.

**Endpoint:** `GET /api/auth/me`

**Access:** Authenticated users (all roles)

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**

```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "admin@finance.com",
    "name": "Admin User",
    "role": "admin",
    "status": "active",
    "created_at": "2026-01-15T10:30:00.000Z"
  }
}
```

---

## Financial Records Endpoints

### List Records

Get paginated list of financial records with filtering.

**Endpoint:** `GET /api/records`

**Access:** All authenticated users

**Query Parameters:**

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `type` | string | Filter by type | `income` or `expense` |
| `category` | string | Filter by category | `Salary` |
| `date_from` | date | Start date (YYYY-MM-DD) | `2026-01-01` |
| `date_to` | date | End date (YYYY-MM-DD) | `2026-12-31` |
| `search` | string | Search in description | `rent` |
| `page` | number | Page number (default: 1) | `2` |
| `limit` | number | Items per page (default: 10, max: 100) | `20` |
| `sort_by` | string | Sort field | `date`, `amount`, `created_at` |
| `sort_order` | string | Sort direction | `asc` or `desc` |

**Example Request:**

```
GET /api/records?type=income&category=Salary&page=1&limit=10&sort_by=date&sort_order=desc
```

**Success Response (200):**

```json
{
  "records": [
    {
      "id": "rec-123",
      "user_id": "user-456",
      "amount": 5000,
      "type": "income",
      "category": "Salary",
      "date": "2026-04-01",
      "description": "Monthly salary",
      "created_at": "2026-04-01T10:00:00.000Z",
      "updated_at": "2026-04-01T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "pages": 5
  }
}
```

---

### Get Single Record

Get details of a specific financial record.

**Endpoint:** `GET /api/records/:id`

**Access:** All authenticated users

**Success Response (200):**

```json
{
  "record": {
    "id": "rec-123",
    "user_id": "user-456",
    "amount": 5000,
    "type": "income",
    "category": "Salary",
    "date": "2026-04-01",
    "description": "Monthly salary",
    "created_at": "2026-04-01T10:00:00.000Z",
    "updated_at": "2026-04-01T10:00:00.000Z"
  }
}
```

**Error Response (404):**

```json
{
  "error": "Record not found"
}
```

---

### Create Record

Create a new financial record.

**Endpoint:** `POST /api/records`

**Access:** Admin only

**Request Body:**

```json
{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "date": "2026-04-01",
  "description": "Monthly salary"
}
```

**Validation Rules:**
- `amount`: Required, positive number
- `type`: Required, `income` or `expense`
- `category`: Required, 1-50 characters
- `date`: Required, valid date (YYYY-MM-DD)
- `description`: Optional, max 500 characters

**Success Response (201):**

```json
{
  "message": "Record created successfully",
  "record": {
    "id": "rec-789",
    "user_id": "user-456",
    "amount": 5000,
    "type": "income",
    "category": "Salary",
    "date": "2026-04-01",
    "description": "Monthly salary",
    "created_at": "2026-04-01T10:00:00.000Z"
  }
}
```

---

### Update Record

Update an existing financial record.

**Endpoint:** `PUT /api/records/:id`

**Access:** Admin only

**Request Body:**

```json
{
  "amount": 5500,
  "type": "income",
  "category": "Salary",
  "date": "2026-04-01",
  "description": "Monthly salary (updated)"
}
```

**Success Response (200):**

```json
{
  "message": "Record updated successfully",
  "record": {
    "id": "rec-789",
    "amount": 5500,
    "type": "income",
    "category": "Salary",
    "date": "2026-04-01",
    "description": "Monthly salary (updated)",
    "updated_at": "2026-04-05T14:30:00.000Z"
  }
}
```

---

### Delete Record

Soft delete a financial record.

**Endpoint:** `DELETE /api/records/:id`

**Access:** Admin only

**Success Response (200):**

```json
{
  "message": "Record deleted successfully"
}
```

---

## Dashboard Endpoints

### Summary

Get financial summary statistics.

**Endpoint:** `GET /api/dashboard/summary`

**Access:** All authenticated users

**Success Response (200):**

```json
{
  "summary": {
    "total_income": 150000,
    "total_expenses": 85000,
    "net_balance": 65000,
    "total_records": 42
  }
}
```

---

### Category Breakdown

Get totals grouped by category.

**Endpoint:** `GET /api/dashboard/category-breakdown`

**Access:** Admin, Analyst

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `type` | string | Filter by `income` or `expense` |

**Example Request:**

```
GET /api/dashboard/category-breakdown?type=expense
```

**Success Response (200):**

```json
{
  "breakdown": [
    {
      "category": "Rent",
      "type": "expense",
      "total": 36000,
      "count": 12
    },
    {
      "category": "Groceries",
      "type": "expense",
      "total": 18000,
      "count": 24
    }
  ]
}
```

---

### Monthly Trends

Get monthly income vs expense trends.

**Endpoint:** `GET /api/dashboard/monthly-trends`

**Access:** Admin, Analyst

**Query Parameters:**

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| `year` | number | Year to analyze | Current year |

**Example Request:**

```
GET /api/dashboard/monthly-trends?year=2026
```

**Success Response (200):**

```json
{
  "trends": [
    {
      "month": "2026-01",
      "income": 15000,
      "expenses": 8000,
      "net": 7000
    },
    {
      "month": "2026-02",
      "income": 15000,
      "expenses": 7500,
      "net": 7500
    }
  ]
}
```

---

### Weekly Trends

Get weekly breakdown of transactions.

**Endpoint:** `GET /api/dashboard/weekly-trends`

**Access:** Admin, Analyst

**Success Response (200):**

```json
{
  "trends": [
    {
      "week": "2026-W14",
      "income": 5000,
      "expenses": 2000,
      "net": 3000
    }
  ]
}
```

---

### Recent Activity

Get most recent financial records.

**Endpoint:** `GET /api/dashboard/recent-activity`

**Access:** All authenticated users

**Query Parameters:**

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| `limit` | number | Number of records | 10 |

**Success Response (200):**

```json
{
  "records": [
    {
      "id": "rec-123",
      "amount": 5000,
      "type": "income",
      "category": "Salary",
      "date": "2026-04-01",
      "description": "Monthly salary"
    }
  ]
}
```

---

## User Management Endpoints

### List Users

Get paginated list of users.

**Endpoint:** `GET /api/users`

**Access:** Admin only

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `role` | string | Filter by role |
| `status` | string | Filter by status |
| `search` | string | Search by name/email |
| `page` | number | Page number |
| `limit` | number | Items per page |

**Success Response (200):**

```json
{
  "users": [
    {
      "id": "user-123",
      "email": "admin@finance.com",
      "name": "Admin User",
      "role": "admin",
      "status": "active",
      "created_at": "2026-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 3,
    "pages": 1
  }
}
```

---

### Get User

Get details of a specific user.

**Endpoint:** `GET /api/users/:id`

**Access:** Admin only

**Success Response (200):**

```json
{
  "user": {
    "id": "user-123",
    "email": "admin@finance.com",
    "name": "Admin User",
    "role": "admin",
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  }
}
```

---

### Create User

Create a new user (admin operation).

**Endpoint:** `POST /api/users`

**Access:** Admin only

**Request Body:**

```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "password123",
  "role": "analyst"
}
```

**Success Response (201):**

```json
{
  "message": "User created successfully",
  "user": {
    "id": "user-789",
    "email": "jane@example.com",
    "name": "Jane Smith",
    "role": "analyst",
    "status": "active"
  }
}
```

---

### Update User

Update user role or status.

**Endpoint:** `PATCH /api/users/:id`

**Access:** Admin only

**Request Body:**

```json
{
  "role": "admin",
  "status": "active"
}
```

**Success Response (200):**

```json
{
  "message": "User updated successfully",
  "user": {
    "id": "user-789",
    "role": "admin",
    "status": "active",
    "updated_at": "2026-04-05T14:30:00.000Z"
  }
}
```

---

### Delete User

Deactivate a user (soft delete).

**Endpoint:** `DELETE /api/users/:id`

**Access:** Admin only

**Success Response (200):**

```json
{
  "message": "User deactivated successfully"
}
```

---

## Utility Endpoints

### Health Check

Check API health status.

**Endpoint:** `GET /api/health`

**Access:** Public

**Success Response (200):**

```json
{
  "status": "ok",
  "timestamp": "2026-04-05T14:30:00.000Z"
}
```

---

### API Documentation

Get API endpoint reference.

**Endpoint:** `GET /api/docs`

**Access:** Public

**Success Response (200):**

```json
{
  "name": "Finance Dashboard API",
  "version": "1.0.0",
  "endpoints": { ... },
  "demo_credentials": { ... }
}
```

---

## Rate Limiting

All `/api/*` endpoints are rate-limited:

- **Window**: 15 minutes
- **Max Requests**: 200 per IP

**Rate Limit Response (429):**

```json
{
  "error": "Too many requests, please try again later"
}
```

---

## Example Usage

### cURL Examples

#### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@finance.com","password":"password123"}'
```

#### Create Record

```bash
curl -X POST http://localhost:3000/api/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "amount": 5000,
    "type": "income",
    "category": "Salary",
    "date": "2026-04-01",
    "description": "Monthly salary"
  }'
```

#### Get Dashboard Summary

```bash
curl -X GET http://localhost:3000/api/dashboard/summary \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### JavaScript/Fetch Examples

```javascript
// Login
const login = async () => {
  const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@finance.com',
      password: 'password123'
    })
  });
  const data = await response.json();
  return data.token;
};

// Get Records
const getRecords = async (token) => {
  const response = await fetch('http://localhost:3000/api/records?page=1&limit=10', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return await response.json();
};

// Create Record
const createRecord = async (token, record) => {
  const response = await fetch('http://localhost:3000/api/records', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(record)
  });
  return await response.json();
};
```

---

## Error Handling

Always check the HTTP status code and handle errors appropriately:

```javascript
const handleResponse = async (response) => {
  const data = await response.json();
  
  if (!response.ok) {
    if (response.status === 401) {
      // Redirect to login
    } else if (response.status === 403) {
      // Show permission denied message
    } else if (response.status === 400) {
      // Show validation errors
      console.error(data.details);
    }
    throw new Error(data.message || 'Request failed');
  }
  
  return data;
};
```

---

For more information, visit the interactive API documentation at `http://localhost:3000/api/docs` or use the test dashboard at `http://localhost:3000`.
