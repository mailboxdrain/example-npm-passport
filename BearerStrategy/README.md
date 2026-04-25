# Fastify + Passport Authentication

A complete authentication system using Fastify and Passport with two authentication strategies:
- **LocalStrategy**: Session-based authentication
- **BearerStrategy**: Token-based authentication

## Features

- User registration with password hashing
- Session-based authentication (LocalStrategy)
- Bearer token authentication (BearerStrategy)
- Protected routes for both authentication types
- Token generation and revocation
- CORS enabled
- In-memory user and token storage (replace with database in production)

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

The API provides two authentication methods:

### 1. Session-Based Authentication (LocalStrategy)

Uses cookies and sessions for authentication.

#### Register (Session)
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "yourpassword",
  "name": "John Doe"
}
```

#### Login (Session)
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "yourpassword"
}
```

#### Logout (Session)
```bash
POST /api/auth/logout
```

#### Protected Routes (Session)
Requires authentication via session cookie.

```bash
GET /api/profile
GET /api/dashboard
```

---

### 2. Bearer Token Authentication (BearerStrategy)

Uses bearer tokens in the Authorization header.

#### Register (Bearer)
Returns a bearer token upon successful registration.

```bash
POST /api/bearer/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "yourpassword",
  "name": "John Doe"
}

Response:
{
  "message": "User registered successfully",
  "user": { "id": 1, "email": "user@example.com", "name": "John Doe" },
  "token": "abc123..."
}
```

#### Login (Bearer)
Returns a bearer token upon successful login.

```bash
POST /api/bearer/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "yourpassword"
}

Response:
{
  "message": "Login successful",
  "user": { "id": 1, "email": "user@example.com", "name": "John Doe" },
  "token": "abc123..."
}
```

#### Logout (Bearer)
Revokes the bearer token.

```bash
POST /api/bearer/auth/logout
Authorization: Bearer <your-token>
```

#### Protected Routes (Bearer)
Requires `Authorization: Bearer <token>` header.

```bash
GET /api/bearer/profile
Authorization: Bearer <your-token>

GET /api/bearer/dashboard
Authorization: Bearer <your-token>

GET /api/bearer/admin
Authorization: Bearer <your-token>
```

## Testing with cURL

### Session-Based Authentication Examples

#### Register a user (Session):
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","name":"Test User"}' \
  -c cookies.txt
```

#### Login (Session):
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}' \
  -c cookies.txt
```

#### Access protected route (Session):
```bash
curl http://localhost:3000/api/profile \
  -b cookies.txt
```

#### Logout (Session):
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -b cookies.txt
```

---

### Bearer Token Authentication Examples

#### Register a user (Bearer):
```bash
curl -X POST http://localhost:3000/api/bearer/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"bearer@example.com","password":"test123","name":"Bearer User"}'
```

Response will include a token:
```json
{
  "message": "User registered successfully",
  "user": { "id": 1, "email": "bearer@example.com", "name": "Bearer User" },
  "token": "abc123..."
}
```

#### Login (Bearer):
```bash
curl -X POST http://localhost:3000/api/bearer/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"bearer@example.com","password":"test123"}'
```

#### Access protected route (Bearer):
Use the token from login/register response:
```bash
curl http://localhost:3000/api/bearer/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Access dashboard (Bearer):
```bash
curl http://localhost:3000/api/bearer/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Access admin route (Bearer):
```bash
curl http://localhost:3000/api/bearer/admin \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Logout (Bearer):
Revokes the token:
```bash
curl -X POST http://localhost:3000/api/bearer/auth/logout \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Project Structure

```
.
├── index.js                 # Main server file
├── config.js                # Configuration
├── passport.js              # Passport strategies setup (LocalStrategy + BearerStrategy)
├── routes/
│   ├── auth.js              # Session-based authentication routes (register/login/logout)
│   ├── protected.js         # Session-based protected routes
│   ├── auth-bearer.js       # Bearer token authentication routes (register/login/logout)
│   └── protected-bearer.js  # Bearer token protected routes
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Production Considerations

- Replace in-memory user storage with a database (MongoDB, PostgreSQL, etc.)
- Replace in-memory token storage with Redis or database for scalability
- Use environment variables for sensitive configuration
- Add input validation (e.g., with Joi or AJV)
- Implement rate limiting on authentication endpoints
- Add refresh token mechanism for long-lived sessions
- Use HTTPS in production
- Add proper error handling and logging
- Implement password reset functionality
- Add email verification
- Configure token expiration based on security requirements
- Implement token rotation for enhanced security
- Add user roles and permissions
- Consider implementing token blacklisting for logout

## Key Differences: Session vs Bearer Token

| Feature | Session (LocalStrategy) | Bearer Token (BearerStrategy) |
|---------|------------------------|------------------------------|
| **Storage** | Server-side session | Client-side token |
| **Stateful** | Yes | No |
| **Scalability** | Requires sticky sessions or shared session store | Easily scales horizontally |
| **Mobile Apps** | Less suitable | Ideal |
| **SPAs** | Works with credentials | Preferred approach |
| **Logout** | Destroys server session | Revokes token |
| **Security** | HttpOnly cookies | Requires HTTPS + secure storage |
| **Use Case** | Traditional web apps | APIs, mobile apps, SPAs |
