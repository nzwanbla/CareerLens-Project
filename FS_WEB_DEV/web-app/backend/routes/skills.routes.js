const express = require('express');
const skillController = require('../controllers/skill.controller');
const { validateIdParam } = require('../middlewares/security.middleware');

const router = express.Router();

// Mengambil seluruh daftar Master Skill
router.get('/', (req, res, next) => skillController.getAll(req, res, next));

// Mengambil satu Skill berdasarkan ID
router.get('/:id', validateIdParam, (req, res, next) => skillController.getById(req, res, next));

module.exports = router;
