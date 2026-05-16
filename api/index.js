const connectDB = require('../server/config/db');
const app = require('../server/server');

// Cache the DB connection across warm invocations
let isConnected = false;

module.exports = async (req, res) => {
  try {
    if (!isConnected) {
      await connectDB();
      isConnected = true;
    }
    return app(req, res);
  } catch (error) {
    console.error('Serverless function error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};
