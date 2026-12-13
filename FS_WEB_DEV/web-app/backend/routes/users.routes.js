const express = require('express');
const userController = require('../controllers/user.controller');
const { validateUserIdParam, validateUserOutputRequest } = require('../middlewares/security.middleware');
const { requireAuth, requireSameUser } = require('../middlewares/auth.middleware');

const router = express.Router();

// Blokir enumerasi daftar seluruh pengguna agar data & email user tidak terekspos
router.get('/', (req, res) => {
  return res.status(403).json({
    status: 'error',
    message: 'Akses daftar pengguna tidak diizinkan.'
  });
});

// Mendapatkan riwayat prediksi dan hasil rekomendasi spesifik milik pengguna terautentikasi
router.get('/:userId/history', requireAuth, validateUserIdParam, requireSameUser('userId'), function(req, res, next) {
  return userController.getHistory(req, res, next);
});

// Ringkasan profil karir terpadu (gabungan Minat, Skill, RIASEC) milik akun terautentikasi
router.get('/:userId/summary', requireAuth, validateUserIdParam, requireSameUser('userId'), function(req, res, next) {
  return userController.getSummary(req, res, next);
});

// Menyimpan sebuah rekomendasi karir ke dalam profil pengguna (Bookmark/Save result)
router.post('/:userId/output', requireAuth, validateUserIdParam, requireSameUser('userId'), validateUserOutputRequest, function(req, res, next) {
  return userController.saveOutput(req, res, next);
});

module.exports = router;
