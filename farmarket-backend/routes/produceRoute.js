const express                = require('express');
const router                 = express.Router();
const produceController      = require('../controllers/produceController');
const {verify, verifyFarmer} = require('../auth');

// VIEW AND SEARCH PRODUCE
router.get('/', verify, produceController.viewProduce);
router.get('/search', verify, produceController.searchProduce);

// CRUD OPERATIONS FOR FARMER
router.post('/', verify, verifyFarmer, produceController.addProduce);
router.put('/:id', verify, verifyFarmer, produceController.editProduce);
router.delete('/:id', verify, verifyFarmer, produceController.deleteProduce);
router.patch('/:id/activate', verify, verifyFarmer, produceController.activateProduce);
router.patch('/:id/archive', verify, verifyFarmer, produceController.archiveProduce);

module.exports = router;