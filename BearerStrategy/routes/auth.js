const bcrypt = require('bcryptjs');
const { passport, users } = require('../passport');

async function authRoutes(fastify) {
  // Register route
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

    // Log the user in automatically after registration
    request.logIn(user, (err) => {
      if (err) {
        return reply.code(500).send({ error: 'Failed to log in after registration' });
      }

      return reply.send({
        message: 'User registered successfully',
        user: { id: user.id, email: user.email, name: user.name }
      });
    });
  });

  // Login route using LocalStrategy
  fastify.post('/login', (request, reply) => {
    const { email, password } = request.body;

    if (!email || !password) {
      return reply.code(400).send({ error: 'Email and password are required' });
    }

    // Use Passport LocalStrategy to authenticate
    passport.authenticate('local', (err, user, info) => {
      if (err) {
        return reply.code(500).send({ error: 'Authentication error' });
      }

      if (!user) {
        return reply.code(401).send({ error: info?.message || 'Invalid credentials' });
      }

      // Log the user in and create session
      request.logIn(user, (err) => {
        if (err) {
          return reply.code(500).send({ error: 'Failed to create session' });
        }

        return reply.send({
          message: 'Login successful',
          user: { id: user.id, email: user.email, name: user.name }
        });
      });
    })(request, reply);
  });

  // Logout route
  fastify.post('/logout', async (request, reply) => {
    if (!request.isAuthenticated()) {
      return reply.code(401).send({ error: 'Not authenticated' });
    }

    request.logout((err) => {
      if (err) {
        return reply.code(500).send({ error: 'Failed to logout' });
      }

      request.session.destroy((err) => {
        if (err) {
          return reply.code(500).send({ error: 'Failed to destroy session' });
        }

        return reply.send({ message: 'Logout successful' });
      });
    });
  });
}

module.exports = authRoutes;
