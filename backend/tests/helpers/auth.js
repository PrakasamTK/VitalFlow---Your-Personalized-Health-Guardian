const jwt = require('jsonwebtoken');
const { User } = require('../../models');

// Creates a user and returns it with a ready-to-use Authorization header.
const createUserWithToken = async (overrides = {}) => {
  const user = await User.create({
    name: 'Test User',
    email: `user-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`,
    password: 'secret123',
    ...overrides
  });
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);
  return { user, headers: { Authorization: `Bearer ${token}` } };
};

module.exports = { createUserWithToken };
