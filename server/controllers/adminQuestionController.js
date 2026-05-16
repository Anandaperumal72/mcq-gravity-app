const { validationResult, body } = require('express-validator');
const Question = require('../models/Question');

// Validation rules
const questionValidation = [
  body('question').trim().notEmpty().withMessage('Question text is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('difficulty').isIn(['easy', 'medium', 'hard']).withMessage('Difficulty must be easy, medium, or hard'),
  body('options').isArray({ min: 4, max: 4 }).withMessage('Exactly 4 options are required'),
  body('correctIndex').isInt({ min: 0, max: 3 }).withMessage('Correct index must be 0-3')
];

// GET /api/admin/questions
const getAllQuestions = async (req, res) => {
  try {
    const { search, category, difficulty, sort = '-createdAt' } = req.query;
    let query = {};

    if (search) {
      query.question = { $regex: search, $options: 'i' };
    }
    if (category) {
      query.category = category;
    }
    if (difficulty) {
      query.difficulty = difficulty;
    }

    const questions = await Question.find(query)
      .sort(sort)
      .populate('createdBy', 'name');

    res.json({ questions });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({ message: 'Server error fetching questions' });
  }
};

// GET /api/admin/questions/:id
const getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).populate('createdBy', 'name');
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.json({ question });
  } catch (error) {
    console.error('Get question error:', error);
    res.status(500).json({ message: 'Server error fetching question' });
  }
};

// POST /api/admin/questions
const createQuestion = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { question, category, difficulty, options, correctIndex } = req.body;

    const newQuestion = new Question({
      question,
      category,
      difficulty,
      options,
      correctIndex,
      createdBy: req.user._id
    });

    await newQuestion.save();
    res.status(201).json({ question: newQuestion, message: 'Question created successfully' });
  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({ message: 'Server error creating question' });
  }
};

// PUT /api/admin/questions/:id
const updateQuestion = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const question = await Question.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json({ question, message: 'Question updated successfully' });
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({ message: 'Server error updating question' });
  }
};

// DELETE /api/admin/questions/:id
const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({ message: 'Server error deleting question' });
  }
};

// GET /api/admin/questions/categories (distinct categories)
const getCategories = async (req, res) => {
  try {
    const categories = await Question.distinct('category');
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching categories' });
  }
};

module.exports = {
  getAllQuestions, getQuestionById, createQuestion,
  updateQuestion, deleteQuestion, getCategories, questionValidation
};
