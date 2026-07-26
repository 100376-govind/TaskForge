const express = require('express');
const router = express.Router();
const {
  getRootInfo,
  getHealth,
  getMetrics,
  getLogs,
  postSimulate,
  postReset,
} = require('../controllers/telemetryController');

router.get('/', getRootInfo);
router.get('/health', getHealth);
router.get('/metrics', getMetrics);
router.get('/logs', getLogs);
router.post('/simulate', postSimulate);
router.post('/reset', postReset);

module.exports = router;
