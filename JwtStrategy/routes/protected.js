const { passport } = require('../passport');

async function protectedRoutes(fastify, options) {
  // Protected route example
  fastify.get('/profile', {
    preHandler: (request, reply, done) => {
      passport.authenticate('jwt', { session: false }, (err, user, info) => {
        if (err) {
          return reply.code(500).send({ error: 'Authentication error' });
        }

        if (!user) {
          return reply.code(401).send({ error: 'Unauthorized' });
        }

        request.user = user;
        done();
      })(request, reply);
    }
  }, async (request, reply) => {
    return {
      message: 'Protected route accessed',
      user: {
        id: request.user.id,
        email: request.user.email,
        name: request.user.name
      }
    };
  });

  // Another protected route example
  fastify.get('/dashboard', {
    preHandler: (request, reply, done) => {
      passport.authenticate('jwt', { session: false }, (err, user, info) => {
        if (err) {
          return reply.code(500).send({ error: 'Authentication error' });
        }

        if (!user) {
          return reply.code(401).send({ error: 'Unauthorized' });
        }

        request.user = user;
        done();
      })(request, reply);
    }
  }, async (request, reply) => {
    return {
      message: 'Welcome to your dashboard',
      data: {
        userId: request.user.id,
        stats: {
          loginCount: 42,
          lastLogin: new Date().toISOString()
        }
      }
    };
  });
}

module.exports = protectedRoutes;
