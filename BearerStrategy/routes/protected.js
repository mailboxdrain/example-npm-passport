// Middleware to check if user is authenticated
function isAuthenticated(request, reply, done) {
  if (request.isAuthenticated()) {
    return done();
  }
  return reply.code(401).send({ error: 'Unauthorized - Please log in' });
}

async function protectedRoutes(fastify) {
  // Protected route example
  fastify.get('/profile', {
    preHandler: isAuthenticated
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
    preHandler: isAuthenticated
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
