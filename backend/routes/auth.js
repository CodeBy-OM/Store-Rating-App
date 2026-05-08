const express = require('express');
const router = express.Router();
const { register, login, updatePassword, getMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { userValidationRules, passwordValidationRules, handleValidationErrors } = require('../middleware/validate');
const { body } = require('express-validator');

// POST /api/auth/register
router.post('/register', userValidationRules, handleValidationErrors, register);

// POST /api/auth/login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  handleValidationErrors,
], login);

// PUT /api/auth/password
router.put('/password', authenticate, [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  ...passwordValidationRules,
  handleValidationErrors,
], updatePassword);

// GET /api/auth/me
router.get('/me', authenticate, getMe);

module.exports = router;
