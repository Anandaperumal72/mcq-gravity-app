const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const {
  getAllQuestions, getQuestionById, createQuestion,
  updateQuestion, deleteQuestion, getCategories, questionValidation
} = require('../controllers/adminQuestionController');

// All routes require auth + admin
router.use(auth, adminAuth);

router.get('/categories', getCategories);
router.get('/', getAllQuestions);
router.get('/:id', getQuestionById);
router.post('/', questionValidation, createQuestion);
router.put('/:id', questionValidation, updateQuestion);
router.delete('/:id', deleteQuestion);

module.exports = router;
