const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const {
  getAllUsers, getUserById, createUser,
  updateUser, deleteUser, userValidation
} = require('../controllers/adminUserController');

// All routes require auth + admin
router.use(auth, adminAuth);

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.post('/', userValidation, createUser);
router.put('/:id', userValidation, updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
