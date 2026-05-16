const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getProfile, updateProfile, getHistory, getAttemptDetail } = require('../controllers/userController');

// All routes require auth
router.use(auth);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/history', getHistory);
router.get('/history/:id', getAttemptDetail);

module.exports = router;
