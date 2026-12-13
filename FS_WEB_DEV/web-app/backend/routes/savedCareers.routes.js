const express = require('express');
const savedCareerController = require('../controllers/saved.career.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { validateSaveCareerRequest, validateRoleIdParam } = require('../middlewares/security.middleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res, next) => savedCareerController.list(req, res, next));
router.post('/', validateSaveCareerRequest, (req, res, next) => savedCareerController.save(req, res, next));
router.delete('/:roleId', validateRoleIdParam, (req, res, next) => savedCareerController.remove(req, res, next));

module.exports = router;
