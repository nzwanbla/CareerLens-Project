const progressService = require('../services/progress.service');

class ProgressController {
  async list(req, res, next) {
    try {
      const progress = await progressService.getUserProgress(req.authUser.id);
      return res.json({
        status: 'success',
        data: progress
      });
    } catch (error) {
      return next(error);
    }
  }

  async toggle(req, res, next) {
    try {
      const updated = await progressService.toggleProgressItem(req.authUser.id, req.body);
      return res.json({
        status: 'success',
        data: updated
      });
    } catch (error) {
      return next(error);
    }
  }

  async remove(req, res, next) {
    try {
      await progressService.deleteProgressItem(req.authUser.id, req.params.id);
      return res.json({
        status: 'success',
        message: 'Item progres berhasil dihapus.'
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new ProgressController();
