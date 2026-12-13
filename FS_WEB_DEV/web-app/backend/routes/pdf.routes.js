const express = require('express');
const pdfController = require('../controllers/pdf.controller');
const { pdfEmailRateLimiter } = require('../middlewares/rateLimit.middleware');
const { validatePdfEmailRequest, validatePdfDownloadRequest } = require('../middlewares/security.middleware');

const router = express.Router();

router.post('/download', validatePdfDownloadRequest, (req, res, next) => pdfController.downloadPdf(req, res, next));
router.post('/minat-karir', pdfEmailRateLimiter, validatePdfEmailRequest, (req, res, next) => pdfController.sendMinatKarir(req, res, next));
router.post('/skill', pdfEmailRateLimiter, validatePdfEmailRequest, (req, res, next) => pdfController.sendAnalisisSkill(req, res, next));
router.post('/bakat', pdfEmailRateLimiter, validatePdfEmailRequest, (req, res, next) => pdfController.sendTesBakat(req, res, next));

module.exports = router;
