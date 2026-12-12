const mongoose = require('mongoose');

/**
 * Returns a copy of `source` containing only the listed keys that are
 * actually present. Used to stop clients from overwriting server-owned
 * fields such as `userId`, `_id` or `date` through mass assignment.
 */
const pick = (source, allowedKeys) => {
  const result = {};
  if (!source || typeof source !== 'object') return result;
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      result[key] = source[key];
    }
  }
  return result;
};

/**
 * Parses a date string. Returns null when the value is missing or invalid.
 */
const parseDate = (value) => {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * Parses an integer query parameter and clamps it to [min, max].
 * Falls back to `defaultValue` when the value is missing or not a number.
 */
const parseBoundedInt = (value, { defaultValue, min, max }) => {
  const parsed = parseInt(value, 10);
  if (Number.isNaN(parsed)) return defaultValue;
  return Math.min(max, Math.max(min, parsed));
};

/**
 * True for Mongoose errors caused by bad client input (schema validation
 * failures and type cast failures), which should map to HTTP 400, not 500.
 */
const isClientInputError = (error) =>
  error instanceof mongoose.Error.ValidationError ||
  error instanceof mongoose.Error.CastError;

/**
 * Sends a 400 for client input errors, otherwise logs and sends a 500.
 */
const handleControllerError = (res, error, context) => {
  if (isClientInputError(error)) {
    return res.status(400).json({ message: 'Invalid input', details: error.message });
  }
  console.error(`${context} error:`, error);
  return res.status(500).json({ message: 'Server error' });
};

module.exports = {
  pick,
  parseDate,
  parseBoundedInt,
  isClientInputError,
  handleControllerError
};
