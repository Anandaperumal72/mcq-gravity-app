const connectDB = require('../server/config/db');

// Connect to MongoDB once (reused across invocations)
let isConnected = false;

const app = require('../server/server');

module.exports = async (req, res) => {
  if (!isConnected) {
    await connectDB();
    isConnected = true;
  }
  return app(req, res);
};
