# Fastify + Passport + JWT Authentication

A complete authentication system using Fastify, Passport, and JWT tokens.

## Features

- User registration with password hashing
- User login with JWT token generation
- Protected routes using Passport JWT strategy
- CORS enabled
- In-memory user storage (replace with database in production)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (optional):
```bash
cp .env.example .env
```

3. Start the server:
```bash
node index.js
```

The server will start on `http://localhost:3000`

## API Endpoints

### Public Endpoints

#### Register
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "yourpassword",
  "name": "John Doe"
}
```

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "yourpassword"
}
```

### Protected Endpoints

Requires `Authorization: Bearer <token>` header

#### Get Profile
```bash
GET /api/profile
Authorization: Bearer <your-jwt-token>
```

#### Get Dashboard
```bash
GET /api/dashboard
Authorization: Bearer <your-jwt-token>
```

## Testing with cURL

### Register a user:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","name":"Test User"}'
```

### Login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### Access protected route:
```bash
curl http://localhost:3000/api/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Project Structure

```
.
├── index.js            # Main server file
├── config.js           # Configuration
├── passport.js         # Passport JWT strategy setup
├── routes/
│   ├── auth.js         # Authentication routes (register/login)
│   └── protected.js    # Protected routes
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Production Considerations

- Replace in-memory user storage with a database (MongoDB, PostgreSQL, etc.)
- Use environment variables for sensitive configuration
- Add input validation (e.g., with Joi or AJV)
- Implement rate limiting
- Add refresh token mechanism
- Use HTTPS in production
- Add proper error handling and logging
- Implement password reset functionality
- Add email verification
