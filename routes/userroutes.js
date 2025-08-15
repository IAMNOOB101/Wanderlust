const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync');
const passport = require('passport');
const { saveRedirectUrl } = require('../middleware');
const userController = require('../controllers/userroute');


router.route('/signup')
    // SINGNUP ROUTE GET METHOD
    .get(userController.renderSignup)
    // SIGNUP ROUTER POST METHOD -> DB
    .post(wrapAsync(userController.signup));



router.route('/login')
    // LOGIN ROUTE GET METHOD
    .get(userController.renderLogin)
    // LOGIN ROUTER POST METHOD -> DB
    .post(
    saveRedirectUrl,
    passport.authenticate('local', 
        {failureRedirect : '/login', 
            failureFlash: true, }), 
    wrapAsync(userController.login));


//LOGOUT
router.get('/logout', userController.logout);

module.exports = router;