const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getCategories, getQuizQuestions, submitQuiz } = require('../controllers/quizController');

// All routes require auth
router.use(auth);

router.get('/categories', getCategories);
router.get('/questions', getQuizQuestions);
router.post('/submit', submitQuiz);

module.exports = router;
