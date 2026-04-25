const bcrypt = require('bcryptjs');
const { passport, users, generateToken, revokeToken } = require('../passport');

async function authBearerRoutes(fastify) {
  // Register route (same as session-based, but returns token)
  fastify.post('/register', async (request, reply) => {
    const { email, password, name } = request.body;

    if (!email || !password) {
      return reply.code(400).send({ error: 'Email and password are required' });
    }

    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return reply.code(400).send({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = {
      id: users.length + 1,
      email,
      name: name || email,
      password: hashedPassword
    };

    users.push(user);

    // Generate bearer token
    const token = generateToken(user.id);

    return reply.send({
      message: 'User registered successfully',
      user: { id: user.id, email: user.email, name: user.name },
      token
    });
  });

  // Login route (returns bearer token instead of session)
  fastify.post('/login', async (request, reply) => {
    const { email, password } = request.body;

    if (!email || !password) {
      return reply.code(400).send({ error: 'Email and password are required' });
    }

    // Find user by email
    const user = users.find(u => u.email === email);

    if (!user) {
      return reply.code(401).send({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return reply.code(401).send({ error: 'Invalid credentials' });
    }

    // Generate bearer token
    const token = generateToken(user.id);

    return reply.send({
      message: 'Login successful',
      user: { id: user.id, email: user.email, name: user.name },
      token
    });
  });

  // Logout route (revokes the bearer token)
  fastify.post('/logout', (request, reply) => {
    // Use Passport BearerStrategy to authenticate
    passport.authenticate('bearer', { session: false }, (err, user, info) => {
      if (err) {
        return reply.code(500).send({ error: 'Authentication error' });
      }

      if (!user) {
        return reply.code(401).send({ error: info?.message || 'Unauthorized' });
      }

      // Extract token from Authorization header
      const authHeader = request.headers.authorization;
      if (!authHeader) {
        return reply.code(401).send({ error: 'No token provided' });
      }

      const token = authHeader.replace('Bearer ', '');

      // Revoke the token
      const revoked = revokeToken(token);

      if (revoked) {
        return reply.send({ message: 'Logout successful, token revoked' });
      } else {
        return reply.code(500).send({ error: 'Failed to revoke token' });
      }
    })(request, reply);
  });
}

module.exports = authBearerRoutes;
