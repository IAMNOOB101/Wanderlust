const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync.js');
const Listing = require('../models/listing.js');
const {listingSchema} = require('../schema.js');
const ExpressError = require('../utils/ExpressError.js');
const {isLoggedIn, isOwner, validateListing } = require('../middleware.js');
const listingController = require('../controllers/listingroute.js');
const multer = require('multer');
const { storage } = require('../cloudConfig.js');
const upload = multer({storage});


router.route('/') 
    // index route
    .get(wrapAsync (listingController.index))
    //new listing to db route CREATE ROUTE  
    // .post(isLoggedIn,validateListing, wrapAsync(listingController.addListing));
    .post(isLoggedIn, upload.single('imageFile'), validateListing, wrapAsync(listingController.addListing));

    // new lisitng route
router.get('/new', isLoggedIn, listingController.renderNew);

    // edit route 
router.get('/:id/edit', isLoggedIn, isOwner, wrapAsync (listingController.edit));

router.route('/:id')
    //show route
    .get(wrapAsync(listingController.show))
    //UPDATE ROUTE
    .put(isLoggedIn, isOwner, upload.single('imageFile'), validateListing, wrapAsync (listingController.update))
    //delete route
    .delete(isLoggedIn, isOwner, wrapAsync(listingController.delete));


module.exports = router;