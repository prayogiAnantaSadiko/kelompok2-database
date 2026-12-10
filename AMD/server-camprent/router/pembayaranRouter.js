const express = require('express');
const router = express.Router();
const pembayaranController = require('../controller/pembayaranController');

router.get('/', pembayaranController.getAll);
router.get('/:id', pembayaranController.getById);
router.post('/', pembayaranController.create);
router.put('/:id', pembayaranController.update);
router.delete('/:id', pembayaranController.remove);

module.exports = router;