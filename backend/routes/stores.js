const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { getStoresForUser, submitRating, getOwnerDashboard } = require('../controllers/storeController');
const { ratingValidationRules, handleValidationErrors } = require('../middleware/validate');

// GET /api/stores - Normal user gets store list with their ratings
router.get('/', authenticate, authorize('user'), getStoresForUser);

// POST /api/stores/:store_id/rating - Submit or update rating
router.post('/:store_id/rating', authenticate, authorize('user'), ratingValidationRules, handleValidationErrors, submitRating);

// GET /api/stores/owner/dashboard - Store owner dashboard
router.get('/owner/dashboard', authenticate, authorize('owner'), getOwnerDashboard);

module.exports = router;
