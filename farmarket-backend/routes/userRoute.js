const express               = require('express');
const router                = express.Router();
const userController        = require('../controllers/userController');
const {verify, verifyAdmin} = require('../auth');

// REGISTER AND LOGIN
router.post('/register', userController.registerUser);
router.post('/login', userController.loginUser);

// PROFILE
router.get('/profile', verify, userController.profileUser);

// FARMER APPLICATION
router.post('/apply-farmer', verify, userController.applyFarmer);
    
// FOR FARMER APPLICANTS (ADMIN DECISION)
router.get('/farmers-applicants', verify, verifyAdmin, userController.pendingFarmers);
router.put('/approve-farmer/:userID', verify, verifyAdmin, userController.approveFarmer);
router.put('/reject-farmer/:userID', verify, verifyAdmin, userController.rejectFarmer);

module.exports = router;