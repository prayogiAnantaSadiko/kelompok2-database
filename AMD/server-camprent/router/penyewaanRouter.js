const express = require('express');
const router = express.Router();
const penyewaanController = require('../controller/penyewaanController');

router.get('/', penyewaanController.getAll);
router.get('/:id', penyewaanController.getById);
router.get('/:id/detail', penyewaanController.getDetailBySewa);
router.get('/:id/pembayaran', penyewaanController.getPembayaranBySewa);
router.post('/', penyewaanController.create);
router.put('/:id', penyewaanController.update);
router.delete('/:id', penyewaanController.remove);

module.exports = router;