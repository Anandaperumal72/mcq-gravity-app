const User = require('../models/User');
const QuizAttempt = require('../models/QuizAttempt');

// GET /api/user/profile
const getProfile = async (req, res) => {
  try {
    const user = req.user;
    const totalAttempts = await QuizAttempt.countDocuments({ userId: user._id });
    const avgResult = await QuizAttempt.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: null, avgScore: { $avg: '$percentage' } } }
    ]);

    res.json({
      user,
      stats: {
        totalAttempts,
        avgScore: avgResult.length > 0 ? Math.round(avgResult[0].avgScore * 10) / 10 : 0
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};

// PUT /api/user/profile
const updateProfile = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.findById(req.user._id);

    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password;

    await user.save();
    res.json({ user, message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating profile' });
  }
};

// GET /api/user/history
const getHistory = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ userId: req.user._id })
      .sort('-takenAt');

    res.json({ attempts });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching history' });
  }
};

// GET /api/user/history/:id
const getAttemptDetail = async (req, res) => {
  try {
    const attempt = await QuizAttempt.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).populate('questions', 'question options correctIndex category difficulty');

    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found' });
    }

    res.json({ attempt });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching attempt' });
  }
};

module.exports = { getProfile, updateProfile, getHistory, getAttemptDetail };
