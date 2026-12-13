const express = require('express');
const roleRoutes = require('./roles.routes');
const skillRoutes = require('./skills.routes');
const userRoutes = require('./users.routes');
const recommendationRoutes = require('./recommendations.routes');
const pdfRoutes = require('./pdf.routes');
const authRoutes = require('./auth.routes');
const historyRoutes = require('./history.routes');
const savedCareersRoutes = require('./savedCareers.routes');
const progressRoutes = require('./progress.routes');

const router = express.Router();

// Mendaftarkan semua Sub-Router ke dalam Router Utama
router.use('/auth', authRoutes);
router.use('/history', historyRoutes);
router.use('/saved-careers', savedCareersRoutes);
router.use('/progress', progressRoutes);
router.use('/roles', roleRoutes);
router.use('/skills', skillRoutes);
router.use('/users', userRoutes);
router.use('/recommendations', recommendationRoutes);
// Alias untuk menjaga kompatibilitas dengan frontend yang memanggil singular path
router.use('/recommendation', recommendationRoutes);
router.use('/pdf', pdfRoutes);

module.exports = router;
