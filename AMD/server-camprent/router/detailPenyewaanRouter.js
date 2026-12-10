const express = require('express');
const router = express.Router();
const detailPenyewaanController = require('../controller/detailPenyewaanController');

router.get('/', detailPenyewaanController.getAll);
router.post('/', detailPenyewaanController.create);
router.put('/:id', detailPenyewaanController.update);
router.delete('/:id', detailPenyewaanController.remove);

module.exports = router;