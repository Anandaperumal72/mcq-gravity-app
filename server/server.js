const express = require('express');
const path = require('path');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/auth');
const adminUserRoutes = require('./routes/adminUsers');
const adminQuestionRoutes = require('./routes/adminQuestions');
const quizRoutes = require('./routes/quiz');
const userRoutes = require('./routes/userProfile');

// Import models for stats
const User = require('./models/User');
const Question = require('./models/Question');
const QuizAttempt = require('./models/QuizAttempt');
const auth = require('./middleware/auth');
const adminAuth = require('./middleware/adminAuth');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '..', 'public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/admin/questions', adminQuestionRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/user', userRoutes);

// Admin stats endpoint
app.get('/api/admin/stats', auth, adminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalQuestions = await Question.countDocuments();
    const totalAttempts = await QuizAttempt.countDocuments();
    const avgResult = await QuizAttempt.aggregate([
      { $group: { _id: null, avgScore: { $avg: '$percentage' } } }
    ]);

    const recentAttempts = await QuizAttempt.find()
      .sort('-takenAt')
      .limit(5)
      .populate('userId', 'name email');

    res.json({
      totalUsers,
      totalQuestions,
      totalAttempts,
      avgScore: avgResult.length > 0 ? Math.round(avgResult[0].avgScore * 10) / 10 : 0,
      recentAttempts
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching stats' });
  }
});

// SPA fallback — serve index.html for all non-API routes
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Connect to DB and start server only when running locally (not on Vercel)
if (!process.env.VERCEL) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 MCQ Gravity server running on http://localhost:${PORT}`);
    });
  });
}

// Export app for Vercel serverless function
module.exports = app;
