const fastify = require('fastify')({ logger: true });
const cors = require('@fastify/cors');
const config = require('./config');
const { passport } = require('./passport');

// Register CORS
fastify.register(cors, {
  origin: true
});

// Initialize Passport
fastify.addHook('onRequest', (request, reply, done) => {
  passport.initialize()(request, reply, done);
});

// Register routes
fastify.register(require('./routes/auth'), { prefix: '/api/auth' });
fastify.register(require('./routes/protected'), { prefix: '/api' });

// Health check route
fastify.get('/', async (request, reply) => {
  return {
    message: 'Fastify + Passport + JWT API',
    endpoints: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      profile: 'GET /api/profile (protected)',
      dashboard: 'GET /api/dashboard (protected)'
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
