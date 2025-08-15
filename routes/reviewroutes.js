const express = require('express');
const review = require('../models/review');
const router = express.Router({mergeParams: true});
const wrapAsync = require('../utils/wrapAsync.js');
const { reviewSchema } = require('../schema.js');
const ExpressError = require('../utils/ExpressError.js');
const { validateReview, isLoggedIn, isReviewAuthor } = require('../middleware.js');
const reviewControler = require('../controllers/reviewroute.js');

// ADD NEW REVIEW 
router.post('/',isLoggedIn, validateReview, wrapAsync (reviewControler.addNewReview));

// DELETE REVIEW ROUTE
router.delete('/:reviewid', isLoggedIn, isReviewAuthor, wrapAsync (reviewControler.deleteReview));

module.exports = router;