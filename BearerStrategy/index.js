const fastify = require('fastify')({ logger: true });
const cors = require('@fastify/cors');
const cookie = require('@fastify/cookie');
const session = require('@fastify/session');
const config = require('./config');
const { passport } = require('./passport');

// Register CORS with credentials support
fastify.register(cors, {
  origin: true,
  credentials: true
});

// Register cookie support
fastify.register(cookie);

// Register session support
fastify.register(session, {
  secret: config.sessionSecret,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  },
  saveUninitialized: false,
  resave: false
});

// Initialize Passport
fastify.addHook('onRequest', (request, reply, done) => {
  passport.initialize()(request, reply, done);
});

// Enable Passport session support
fastify.addHook('onRequest', (request, reply, done) => {
  passport.session()(request, reply, done);
});

// Register session-based routes (LocalStrategy)
fastify.register(require('./routes/auth'), { prefix: '/api/auth' });
fastify.register(require('./routes/protected'), { prefix: '/api' });

// Register bearer token routes (BearerStrategy)
fastify.register(require('./routes/auth-bearer'), { prefix: '/api/bearer/auth' });
fastify.register(require('./routes/protected-bearer'), { prefix: '/api/bearer' });

// Health check route
fastify.get('/', async (request, reply) => {
  return {
    message: 'Fastify + Passport API with LocalStrategy (Session) and BearerStrategy (Token)',
    sessionBasedAuth: {
      description: 'Session-based authentication using LocalStrategy',
      endpoints: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        logout: 'POST /api/auth/logout',
        profile: 'GET /api/profile (protected)',
        dashboard: 'GET /api/dashboard (protected)'
      }
    },
    bearerTokenAuth: {
      description: 'Token-based authentication using BearerStrategy',
      endpoints: {
        register: 'POST /api/bearer/auth/register (returns token)',
        login: 'POST /api/bearer/auth/login (returns token)',
        logout: 'POST /api/bearer/auth/logout (revokes token, requires Authorization header)',
        profile: 'GET /api/bearer/profile (requires Authorization: Bearer <token>)',
        dashboard: 'GET /api/bearer/dashboard (requires Authorization: Bearer <token>)',
        admin: 'GET /api/bearer/admin (requires Authorization: Bearer <token>)'
      }
    }
  };
});

// Start server
const start = async () => {
  try {
    await fastify.listen({ port: config.port, host: '0.0.0.0' });
    console.log(`Server running on http://localhost:${config.port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
