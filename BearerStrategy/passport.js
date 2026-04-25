const passport = require('passport');
const { Strategy: LocalStrategy } = require('passport-local');
const { Strategy: BearerStrategy } = require('passport-http-bearer');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// In-memory user store (replace with database in production)
const users = [];

// In-memory token store (replace with database/Redis in production)
// Structure: { token: string, userId: number, createdAt: Date }
const tokens = [];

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

// Configure BearerStrategy for token authentication
passport.use(
  new BearerStrategy(
    async (token, done) => {
      try {
        // Find token in store
        const tokenRecord = tokens.find(t => t.token === token);

        if (!tokenRecord) {
          return done(null, false, { message: 'Invalid token' });
        }

        // Check if token is expired (24 hours)
        const tokenAge = Date.now() - tokenRecord.createdAt.getTime();
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours

        if (tokenAge > maxAge) {
          // Remove expired token
          const index = tokens.indexOf(tokenRecord);
          tokens.splice(index, 1);
          return done(null, false, { message: 'Token expired' });
        }

        // Find user associated with token
        const user = users.find(u => u.id === tokenRecord.userId);

        if (!user) {
          return done(null, false, { message: 'User not found' });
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

// Helper function to generate a bearer token
function generateToken(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  tokens.push({
    token,
    userId,
    createdAt: new Date()
  });
  return token;
}

// Helper function to revoke a token
function revokeToken(token) {
  const index = tokens.findIndex(t => t.token === token);
  if (index !== -1) {
    tokens.splice(index, 1);
    return true;
  }
  return false;
}

// Helper function to revoke all tokens for a user
function revokeAllUserTokens(userId) {
  const initialLength = tokens.length;
  for (let i = tokens.length - 1; i >= 0; i--) {
    if (tokens[i].userId === userId) {
      tokens.splice(i, 1);
    }
  }
  return initialLength - tokens.length;
}

module.exports = {
  passport,
  users,
  tokens,
  generateToken,
  revokeToken,
  revokeAllUserTokens
};
