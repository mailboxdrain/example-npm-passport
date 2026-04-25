const { passport } = require('../passport');

// Middleware to check if user is authenticated via bearer token
function isBearerAuthenticated(request, reply, done) {
  passport.authenticate('bearer', { session: false }, (err, user, info) => {
    if (err) {
      return reply.code(500).send({ error: 'Authentication error' });
    }

    if (!user) {
      return reply.code(401).send({ error: info?.message || 'Unauthorized - Invalid or missing token' });
    }

    // Attach user to request
    request.user = user;
    done();
  })(request, reply, done);
}

async function protectedBearerRoutes(fastify) {
  // Protected route example
  fastify.get('/profile', {
    preHandler: isBearerAuthenticated
  }, async (request, reply) => {
    return {
      message: 'Protected route accessed via Bearer token',
      user: {
        id: request.user.id,
        email: request.user.email,
        name: request.user.name
      }
    };
  });

  // Another protected route example
  fastify.get('/dashboard', {
    preHandler: isBearerAuthenticated
  }, async (request, reply) => {
    return {
      message: 'Welcome to your dashboard (Bearer auth)',
      data: {
        userId: request.user.id,
        stats: {
          loginCount: 42,
          lastLogin: new Date().toISOString()
        }
      }
    };
  });

  // Admin route example
  fastify.get('/admin', {
    preHandler: isBearerAuthenticated
  }, async (request, reply) => {
    return {
      message: 'Admin area accessed via Bearer token',
      user: request.user,
      timestamp: new Date().toISOString()
    };
  });
}

module.exports = protectedBearerRoutes;
