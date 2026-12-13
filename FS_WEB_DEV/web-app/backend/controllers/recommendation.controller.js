const BaseController = require('./base.controller');
const recommendationService = require('../services/recommendation.service');

class RecommendationController extends BaseController {
  constructor() {
    super(recommendationService);
  }

  // Endpoint utama (Router) untuk semua prediksi AI.
  // Hanya akun terdaftar yang terautentikasi (req.authUser) yang hasil analisisnya disimpan permanen ke riwayat akun.
  async predict(req, res, next) {
    try {
      const { method, payload = {} } = req.body || {};
      const authenticatedUserId = req.authUser?.id || null;

      if (!method) {
        return res.status(400).json({ message: 'Method is required.' });
      }

      if (!payload || typeof payload !== 'object') {
        return res.status(400).json({ message: 'Payload is required.' });
      }

      let result;
      switch (method) {
        case 'interest': {
          const interestId = payload.interest_id || payload.field_id;
          if (!interestId) {
            return res.status(400).json({ message: 'interest_id is required in payload.' });
          }
          result = await this.service.predictInterest(interestId, authenticatedUserId);
          break;
        }
        case 'skill': {
          const skills = payload.skills || payload.selected_skills || [];
          const selectedFields = payload.selected_fields || payload.fields || [];
          if (!Array.isArray(skills) || skills.length < 2) {
            return res.status(400).json({ message: 'Minimal 2 skill diperlukan.' });
          }
          result = await this.service.predictSkill(skills, selectedFields, authenticatedUserId);
          break;
        }
        case 'riasec': {
          const scores = payload.riasec_scores || payload.scores || payload;
          if (!scores || typeof scores !== 'object' || Object.keys(scores).length === 0) {
            return res.status(400).json({ message: 'riasec_scores atau skor RIASEC diperlukan.' });
          }
          result = await this.service.predictRiasec(scores, authenticatedUserId);
          break;
        }
        default:
          return res.status(400).json({ message: 'Invalid method' });
      }

      res.json({
        status: 'success',
        method_used: method,
        saved_to_account: Boolean(authenticatedUserId),
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  // Endpoint khusus untuk prediksi skill (Alternatif dari router utama).
  async predictSkill(req, res, next) {
    try {
      const { selected_skills, selected_fields } = req.body;
      const authenticatedUserId = req.authUser?.id || null;
      const skills = selected_skills || [];
      const fields = selected_fields || [];

      if (!Array.isArray(skills) || skills.length < 2) {
        return res.status(400).json({ message: 'Minimal 2 skill diperlukan.' });
      }

      const result = await this.service.predictSkill(skills, fields, authenticatedUserId);

      res.json({
        status: 'success',
        method_used: 'skill',
        saved_to_account: Boolean(authenticatedUserId),
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new RecommendationController();
