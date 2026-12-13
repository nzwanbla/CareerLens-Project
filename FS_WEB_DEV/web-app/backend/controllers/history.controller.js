const historyService = require('../services/history.service');
const userService = require('../services/user.service');

class HistoryController {
  async list(req, res, next) {
    try {
      const method = req.query?.method || null;
      const history = await historyService.listHistory(req.authUser.id, method);
      return res.json({
        status: 'success',
        data: history
      });
    } catch (error) {
      return next(error);
    }
  }

  async summary(req, res, next) {
    try {
      const summary = await userService.getUserSummary(req.authUser.id);
      return res.json({
        status: 'success',
        data: summary
      });
    } catch (error) {
      return next(error);
    }
  }

  async detail(req, res, next) {
    try {
      const detail = await historyService.getHistoryDetail(req.params.id, req.authUser.id);
      return res.json({
        status: 'success',
        data: detail
      });
    } catch (error) {
      return next(error);
    }
  }

  async save(req, res, next) {
    try {
      const saved = await historyService.saveAnalysisRecord(req.authUser.id, req.body);
      return res.status(201).json({
        status: 'success',
        message: 'Hasil analisis berhasil disimpan ke riwayat akun Anda.',
        data: saved
      });
    } catch (error) {
      return next(error);
    }
  }

  async remove(req, res, next) {
    try {
      await historyService.deleteHistory(req.params.id, req.authUser.id);
      return res.json({
        status: 'success',
        message: 'Riwayat analisis berhasil dihapus.'
      });
    } catch (error) {
      return next(error);
    }
  }

  async downloadPdf(req, res, next) {
    try {
      const { buffer, pdfType } = await historyService.buildHistoryPdf(
        req.params.id,
        req.authUser.id,
        req.authUser.email
      );
      const fileLabel = pdfType.replace(/[^a-zA-Z0-9_-]/g, '_');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="CareerLens_Laporan_${fileLabel}_${req.params.id}.pdf"`);
      res.setHeader('Cache-Control', 'no-store');
      return res.send(buffer);
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new HistoryController();
