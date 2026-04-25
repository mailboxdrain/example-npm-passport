const passport = require('passport');
const { Strategy: LocalStrategy } = require('passport-local');
const bcrypt = require('bcryptjs');

// In-memory user store (replace with database in production)
const users = [];

// Configure LocalStrategy for username/password authentication
passport.use(
  new LocalStrategy(
    {
      usernameField: 'email',
      passwordField: 'password'
    },
    async (email, password, done) => {
      try {
        // Find user by email
        const user = users.find(u => u.email === email);

        if (!user) {
          return done(null, false, { message: 'Invalid credentials' });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
          return done(null, false, { message: 'Invalid credentials' });
        }

        // Return user object (without password)
        const { password: _, ...userWithoutPassword } = user;
        return done(null, userWithoutPassword);
      } catch (error) {
        return done(error);
      }
    }
  )
);

// Serialize user for session storage
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser((id, done) => {
  const user = users.find(u => u.id === id);
  if (user) {
    const { password: _, ...userWithoutPassword } = user;
    done(null, userWithoutPassword);
  } else {
    done(new Error('User not found'), null);
  }
});

module.exports = { passport, users };
