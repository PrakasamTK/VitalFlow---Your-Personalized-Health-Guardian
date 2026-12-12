/**
 * Validates required environment variables at startup so the server fails
 * fast with a clear message instead of crashing later with a low-level
 * driver error (or signing JWTs with an undefined secret).
 */
const REQUIRED_VARS = ['MONGODB_URI', 'JWT_SECRET'];
const MIN_JWT_SECRET_LENGTH = 32;

const validateEnv = (env = process.env) => {
  const errors = [];
  const warnings = [];

  for (const name of REQUIRED_VARS) {
    if (!env[name] || env[name].trim() === '') {
      errors.push(`${name} is not set`);
    }
  }

  if (env.MONGODB_URI && !/^mongodb(\+srv)?:\/\//.test(env.MONGODB_URI)) {
    errors.push('MONGODB_URI must start with mongodb:// or mongodb+srv://');
  }

  if (env.JWT_SECRET && env.JWT_SECRET.length < MIN_JWT_SECRET_LENGTH) {
    warnings.push(
      `JWT_SECRET is shorter than ${MIN_JWT_SECRET_LENGTH} characters; use a long random value`
    );
  }

  return { errors, warnings };
};

const assertValidEnv = () => {
  const { errors, warnings } = validateEnv();
  warnings.forEach((w) => console.warn(`Config warning: ${w}`));
  if (errors.length > 0) {
    console.error('Invalid configuration:');
    errors.forEach((e) => console.error(`  - ${e}`));
    console.error('Copy backend/.env.example to backend/.env and fill in the values.');
    process.exit(1);
  }
};

module.exports = { validateEnv, assertValidEnv };
