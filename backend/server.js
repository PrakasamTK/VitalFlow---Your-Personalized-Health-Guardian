require('dotenv').config();
const { assertValidEnv } = require('./config/env');

// Fail fast with a clear message if required configuration is missing
assertValidEnv();

const app = require('./app');
const connectDB = require('./config/db');

// Connect to MongoDB
connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
