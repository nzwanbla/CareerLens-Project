const express = require('express');
const historyController = require('../controllers/history.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { validateHistoryIdParam, validateSaveHistoryRequest } = require('../middlewares/security.middleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res, next) => historyController.list(req, res, next));
router.get('/summary', (req, res, next) => historyController.summary(req, res, next));
router.post('/', validateSaveHistoryRequest, (req, res, next) => historyController.save(req, res, next));
router.get('/:id', validateHistoryIdParam, (req, res, next) => historyController.detail(req, res, next));
router.post('/:id/pdf', validateHistoryIdParam, (req, res, next) => historyController.downloadPdf(req, res, next));
router.delete('/:id', validateHistoryIdParam, (req, res, next) => historyController.remove(req, res, next));

module.exports = router;
