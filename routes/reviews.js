const express = require('express');
const { createReview, getAllReviews, getReviewById, updateReview, deleteReview } = require('../controllers/reviewController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

router.use(auth);

// CRUD
router.post('/', upload, createReview);
router.get('/', getAllReviews);
router.get('/:id', getReviewById); 
router.put('/:id', upload, updateReview);
router.delete('/:id', deleteReview);

module.exports = router;