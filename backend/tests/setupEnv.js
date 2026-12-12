// Runs before each test file, before any application module is loaded.
process.env.JWT_SECRET = 'test-jwt-secret-that-is-long-enough-for-tests';
// Point at a closed local port so the backend's rule-based fallback is used
// and tests never depend on the Python ML service being up.
process.env.ML_SERVICE_URL = 'http://127.0.0.1:9';
