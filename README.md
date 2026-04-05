# Finance Data Processing and Access Control Backend

A production-ready backend system for a finance dashboard with role-based access control, financial records management, and analytics APIs. Built with Node.js, Express, and SQLite.

[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)

## 🚀 Features

- **Role-Based Access Control (RBAC)**: Three-tier permission system (Admin, Analyst, Viewer)
- **JWT Authentication**: Secure, stateless token-based authentication
- **Financial Records Management**: Full CRUD operations with advanced filtering
- **Analytics Dashboard**: Real-time financial insights and trends
- **Rate Limiting**: Protection against API abuse
- **Soft Delete**: Data preservation with logical deletion
- **Interactive Test UI**: Built-in dashboard for API testing
- **Comprehensive Test Suite**: 74 automated tests covering all endpoints

## 📋 Table of Contents

- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Security](#security)
- [Contributing](#contributing)

## 🏗️ Architecture

```
finance-backend/
├── src/
│   ├── server.js              # Express app entry point
│   ├── models/
│   │   └── database.js        # SQLite initialization & query helpers
│   ├── middleware/
│   │   ├── auth.js            # JWT authentication & RBAC
│   │   └── validate.js        # Input validation middleware
│   ├── routes/
│   │   ├── auth.js            # Authentication endpoints
│   │   ├── users.js           # User management (admin only)
│   │   ├── records.js         # Financial records CRUD
│   │   └── dashboard.js       # Analytics & reporting
│   └── utils/
│       └── seed.js            # Demo data seeder
├── public/
│   └── index.html             # Interactive test dashboard
├── data/
│   └── finance.db             # SQLite database (auto-created)
├── tests/
│   └── run.js                 # Integration test suite
└── package.json
```

## 🛠️ Tech Stack

| Component       | Technology             | Purpose |
|-----------------|------------------------|---------|
| Runtime         | Node.js 18+            | JavaScript runtime |
| Framework       | Express.js 5.x         | Web framework |
| Database        | SQLite (sql.js)        | Embedded database |
| Authentication  | JWT (jsonwebtoken)     | Token-based auth |
| Password Hash   | bcryptjs               | Secure password hashing |
| Rate Limiting   | express-rate-limit     | API protection |
| CORS            | cors                   | Cross-origin support |

## 🚀 Quick Start

### Prerequisites

- Node.js 18.x or higher
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Srikar-segmentation-fault/finance1.git
cd finance1/finance-backend

# Install dependencies
npm install

# Start the server
npm start
```

The server will start at `http://localhost:3000`

### Access Points

- **API Base URL**: `http://localhost:3000/api`
- **Interactive Dashboard**: `http://localhost:3000`
- **API Documentation**: `http://localhost:3000/api/docs`
- **Health Check**: `http://localhost:3000/api/health`

### Demo Credentials

| Role    | Email                  | Password    | Permissions |
|---------|------------------------|-------------|-------------|
| Admin   | admin@finance.com      | password123 | Full access |
| Analyst | analyst@finance.com    | password123 | Read + Analytics |
| Viewer  | viewer@finance.com     | password123 | Read only |

## 🌐 Deployment

### Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=production

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Database Configuration
DB_PATH=./data/finance.db

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=200
```

### Production Deployment

#### Option 1: Traditional Server (VPS/EC2)

```bash
# Install dependencies
npm install --production

# Set environment variables
export NODE_ENV=production
export JWT_SECRET=your-secret-key
export PORT=3000

# Start with PM2 (recommended)
npm install -g pm2
pm2 start src/server.js --name finance-api
pm2 save
pm2 startup
```

#### Option 2: Docker

```bash
# Build Docker image
docker build -t finance-backend .

# Run container
docker run -d \
  -p 3000:3000 \
  -e JWT_SECRET=your-secret-key \
  -e NODE_ENV=production \
  -v $(pwd)/data:/app/data \
  --name finance-api \
  finance-backend
```

#### Option 3: Cloud Platforms

**Heroku**
```bash
heroku create your-app-name
heroku config:set JWT_SECRET=your-secret-key
git push heroku main
```

**Railway/Render**
- Connect your GitHub repository
- Set environment variables in dashboard
- Deploy automatically on push

### Nginx Reverse Proxy (Optional)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "viewer"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@finance.com",
  "password": "password123"
}

Response:
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "admin@finance.com",
    "name": "Admin User",
    "role": "admin"
  }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Financial Records

#### List Records (with filtering)
```http
GET /api/records?type=income&category=Salary&date_from=2026-01-01&page=1&limit=10
Authorization: Bearer <token>
```

#### Create Record (Admin only)
```http
POST /api/records
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "date": "2026-04-01",
  "description": "Monthly salary"
}
```

### Dashboard Analytics

#### Summary
```http
GET /api/dashboard/summary
Authorization: Bearer <token>

Response:
{
  "summary": {
    "total_income": 150000,
    "total_expenses": 85000,
    "net_balance": 65000,
    "total_records": 42
  }
}
```

#### Category Breakdown (Admin/Analyst only)
```http
GET /api/dashboard/category-breakdown?type=expense
Authorization: Bearer <token>
```

#### Monthly Trends (Admin/Analyst only)
```http
GET /api/dashboard/monthly-trends?year=2026
Authorization: Bearer <token>
```

### User Management (Admin only)

#### List Users
```http
GET /api/users?page=1&limit=10
Authorization: Bearer <admin-token>
```

#### Create User
```http
POST /api/users
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "password123",
  "role": "analyst"
}
```

## 🧪 Testing

### Run Test Suite

```bash
# Run all tests
npm test

# Expected output: 74 passing tests
```

### Test Coverage

- ✅ Authentication (register, login, token validation)
- ✅ Role-based access control (all three roles)
- ✅ Financial records CRUD operations
- ✅ Advanced filtering and pagination
- ✅ Dashboard analytics endpoints
- ✅ User management (admin operations)
- ✅ Input validation and error handling
- ✅ Rate limiting

### Manual Testing

Use the interactive dashboard at `http://localhost:3000` to:
1. Login with different roles
2. Test all API endpoints
3. View formatted responses
4. Explore role-based permissions

## 🔒 Security

### Implemented Security Measures

1. **JWT Authentication**: Secure token-based authentication with 24-hour expiry
2. **Password Hashing**: bcrypt with salt rounds for secure password storage
3. **Rate Limiting**: 200 requests per 15-minute window per IP
4. **Input Validation**: Comprehensive validation on all endpoints
5. **SQL Injection Protection**: Parameterized queries via sql.js
6. **CORS Configuration**: Configurable cross-origin resource sharing
7. **Soft Delete**: Data preservation instead of hard deletion

### Production Security Checklist

- [ ] Change default JWT_SECRET to a strong random value
- [ ] Enable HTTPS/TLS in production
- [ ] Configure CORS to allow only trusted origins
- [ ] Set up proper logging and monitoring
- [ ] Implement refresh token mechanism
- [ ] Add request size limits
- [ ] Enable helmet.js for security headers
- [ ] Set up database backups
- [ ] Implement API versioning
- [ ] Add request logging and audit trails

## 📊 Access Control Matrix

| Endpoint                          | Admin | Analyst | Viewer |
|-----------------------------------|-------|---------|--------|
| POST /api/auth/register           | ✓     | ✓       | ✓      |
| POST /api/auth/login              | ✓     | ✓       | ✓      |
| GET /api/auth/me                  | ✓     | ✓       | ✓      |
| GET /api/dashboard/summary        | ✓     | ✓       | ✓      |
| GET /api/dashboard/recent-activity| ✓     | ✓       | ✓      |
| GET /api/dashboard/category-breakdown | ✓ | ✓       | ✗      |
| GET /api/dashboard/monthly-trends | ✓     | ✓       | ✗      |
| GET /api/records                  | ✓     | ✓       | ✓      |
| POST /api/records                 | ✓     | ✗       | ✗      |
| PUT /api/records/:id              | ✓     | ✗       | ✗      |
| DELETE /api/records/:id           | ✓     | ✗       | ✗      |
| GET /api/users                    | ✓     | ✗       | ✗      |
| POST /api/users                   | ✓     | ✗       | ✗      |
| PATCH /api/users/:id              | ✓     | ✗       | ✗      |
| DELETE /api/users/:id             | ✓     | ✗       | ✗      |

## 🎯 Design Decisions

1. **SQLite Database**: Chosen for zero-configuration deployment and portability. Suitable for small to medium workloads. For production scale, consider PostgreSQL or MySQL.

2. **Soft Delete**: Records and users are marked as deleted rather than removed, preserving data integrity and enabling audit trails.

3. **Open Registration**: Anyone can register with default "viewer" role. In production, consider admin-invite-only or email verification.

4. **Global Record Visibility**: All roles can view all records. In production, consider scoping records to user/organization.

5. **Single-File UI**: The test dashboard is a single HTML file for simplicity. For production, consider a separate frontend application.

6. **JWT Expiry**: Tokens expire in 24 hours. Consider implementing refresh tokens for better UX.

7. **Free-form Categories**: Categories are stored as strings. Consider a predefined category table for consistency.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow existing code style
- Add tests for new features
- Update documentation
- Ensure all tests pass before submitting PR

## 📝 License

This project is licensed under the ISC License.

## 👤 Author

**Srikar**
- GitHub: [@Srikar-segmentation-fault](https://github.com/Srikar-segmentation-fault)

## 🙏 Acknowledgments

- Built as part of an internship assessment
- Demonstrates full-stack backend development skills
- Implements industry-standard security practices

## 📞 Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Contact: [Your Email]

---

**Note**: This is a demonstration project. For production use, implement additional security measures, monitoring, and scalability considerations.
