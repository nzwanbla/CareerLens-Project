const express = require('express');
const progressController = require('../controllers/progress.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { validateToggleProgressRequest, validateNumericIdParam } = require('../middlewares/security.middleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res, next) => progressController.list(req, res, next));
router.post('/toggle', validateToggleProgressRequest, (req, res, next) => progressController.toggle(req, res, next));
router.delete('/:id', validateNumericIdParam, (req, res, next) => progressController.remove(req, res, next));

module.exports = router;
