const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');

// Default user ID for demo mode (no login required)
const DEFAULT_USER_ID = new mongoose.Types.ObjectId('000000000000000000000001');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      // Demo mode: use default user ID when no token provided
      req.userId = DEFAULT_USER_ID;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      // Fallback to default user
      req.userId = DEFAULT_USER_ID;
      return next();
    }

    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    // Fallback to default user on token error
    req.userId = DEFAULT_USER_ID;
    next();
  }
};

module.exports = auth;
