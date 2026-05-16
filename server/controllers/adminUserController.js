const { validationResult, body } = require('express-validator');
const User = require('../models/User');
const QuizAttempt = require('../models/QuizAttempt');

// Validation rules
const userValidation = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const { search, sort = '-createdAt', role } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (role && ['admin', 'user'].includes(role)) {
      query.role = role;
    }

    const users = await User.find(query).sort(sort);

    // Get quiz stats for each user
    const usersWithStats = await Promise.all(users.map(async (user) => {
      const attempts = await QuizAttempt.countDocuments({ userId: user._id });
      const avgResult = await QuizAttempt.aggregate([
        { $match: { userId: user._id } },
        { $group: { _id: null, avgScore: { $avg: '$percentage' } } }
      ]);
      return {
        ...user.toJSON(),
        totalAttempts: attempts,
        avgScore: avgResult.length > 0 ? Math.round(avgResult[0].avgScore * 10) / 10 : 0
      };
    }));

    res.json({ users: usersWithStats });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

// GET /api/admin/users/:id
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's quiz history
    const attempts = await QuizAttempt.find({ userId: user._id })
      .sort('-takenAt')
      .populate('questions', 'question category difficulty');

    const avgResult = await QuizAttempt.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: null, avgScore: { $avg: '$percentage' } } }
    ]);

    res.json({
      user: user.toJSON(),
      quizHistory: attempts,
      stats: {
        totalAttempts: attempts.length,
        avgScore: avgResult.length > 0 ? Math.round(avgResult[0].avgScore * 10) / 10 : 0
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error fetching user' });
  }
};

// POST /api/admin/users
const createUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = new User({
      name,
      email,
      password: password || 'password123',
      role: role || 'user'
    });
    await user.save();

    res.status(201).json({ user, message: 'User created successfully' });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Server error creating user' });
  }
};

// PUT /api/admin/users/:id
const updateUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { name, email, password, role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check email uniqueness if changed
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password;
    if (role) user.role = role;

    await user.save();
    res.json({ user, message: 'User updated successfully' });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error updating user' });
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting yourself
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    // Delete user's quiz attempts too
    await QuizAttempt.deleteMany({ userId: user._id });
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error deleting user' });
  }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser, userValidation };
