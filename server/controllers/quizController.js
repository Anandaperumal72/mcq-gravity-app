const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');

// GET /api/quiz/categories
const getCategories = async (req, res) => {
  try {
    const categories = await Question.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    res.json({ categories: categories.map(c => ({ name: c._id, count: c.count })) });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching categories' });
  }
};

// GET /api/quiz/questions?category=Science&difficulty=medium&count=10
const getQuizQuestions = async (req, res) => {
  try {
    const { category, difficulty, count = 10 } = req.query;
    let query = {};

    if (category && category !== 'all') {
      query.category = category;
    }
    if (difficulty && difficulty !== 'all') {
      query.difficulty = difficulty;
    }

    // Get random questions
    const questions = await Question.aggregate([
      { $match: query },
      { $sample: { size: parseInt(count) } },
      { $project: { correctIndex: 0, createdBy: 0, __v: 0 } }
    ]);

    if (questions.length === 0) {
      return res.status(404).json({ message: 'No questions found for the selected criteria' });
    }

    res.json({ questions });
  } catch (error) {
    console.error('Get quiz questions error:', error);
    res.status(500).json({ message: 'Server error fetching questions' });
  }
};

// POST /api/quiz/submit
const submitQuiz = async (req, res) => {
  try {
    const { questionIds, answers, category, difficulty } = req.body;

    if (!questionIds || !answers || questionIds.length !== answers.length) {
      return res.status(400).json({ message: 'Invalid quiz submission' });
    }

    // Fetch the actual questions to check answers
    const questions = await Question.find({ _id: { $in: questionIds } });

    if (questions.length !== questionIds.length) {
      return res.status(400).json({ message: 'Some questions were not found' });
    }

    // Calculate score
    let score = 0;
    const results = questionIds.map((qId, index) => {
      const question = questions.find(q => q._id.toString() === qId);
      const isCorrect = question.correctIndex === answers[index];
      if (isCorrect) score++;
      return {
        questionId: qId,
        question: question.question,
        options: question.options,
        userAnswer: answers[index],
        correctAnswer: question.correctIndex,
        isCorrect
      };
    });

    const total = questionIds.length;
    const percentage = Math.round((score / total) * 1000) / 10;

    // Save the attempt
    const attempt = new QuizAttempt({
      userId: req.user._id,
      questions: questionIds,
      answers,
      score,
      total,
      percentage,
      category: category || 'Mixed',
      difficulty: difficulty || 'mixed'
    });
    await attempt.save();

    res.json({
      attemptId: attempt._id,
      score,
      total,
      percentage,
      results
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ message: 'Server error submitting quiz' });
  }
};

module.exports = { getCategories, getQuizQuestions, submitQuiz };
