const express = require('express');
const router = express.Router();
const alatController = require('../controller/alatController');

router.get('/', alatController.getAll);
router.get('/:id', alatController.getById);
router.post('/', alatController.create);
router.put('/:id', alatController.update);
router.delete('/:id', alatController.remove);

module.exports = router;