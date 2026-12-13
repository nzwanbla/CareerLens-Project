const express = require('express');
const recommendationController = require('../controllers/recommendation.controller');
const { predictRateLimiter } = require('../middlewares/rateLimit.middleware');
const { validatePredictRequest, validatePredictSkillRequest } = require('../middlewares/security.middleware');
const { optionalAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

// Endpoint utama prediksi (method di-passing via body: riasec, interest, skill)
router.post('/', optionalAuth, predictRateLimiter, validatePredictRequest, function(req, res, next) {
  return recommendationController.predict(req, res, next);
});

// Endpoint alternatif/spesifik untuk memprediksi hanya berdasarkan skill
router.post('/skill', optionalAuth, predictRateLimiter, validatePredictSkillRequest, function(req, res, next) {
  return recommendationController.predictSkill(req, res, next);
});

module.exports = router;