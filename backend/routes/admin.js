const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  getDashboardStats, addUser, getUsers, getUserById, getStores, addStore,
} = require('../controllers/adminController');
const { userValidationRules, storeValidationRules, handleValidationErrors } = require('../middleware/validate');
const { body } = require('express-validator');

// All admin routes require authentication and admin role
router.use(authenticate, authorize('admin'));

// GET /api/admin/dashboard
router.get('/dashboard', getDashboardStats);

// GET /api/admin/users
router.get('/users', getUsers);

// GET /api/admin/users/:id
router.get('/users/:id', getUserById);

// POST /api/admin/users
router.post('/users', [
  ...userValidationRules,
  body('role').isIn(['admin', 'user', 'owner']).withMessage('Role must be admin, user, or owner.'),
  handleValidationErrors,
], addUser);

// GET /api/admin/stores
router.get('/stores', getStores);

// POST /api/admin/stores
router.post('/stores', storeValidationRules, handleValidationErrors, addStore);

module.exports = router;
