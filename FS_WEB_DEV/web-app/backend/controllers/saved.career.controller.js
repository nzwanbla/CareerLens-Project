const savedCareerService = require('../services/saved.career.service');

class SavedCareerController {
  async list(req, res, next) {
    try {
      const items = await savedCareerService.listSavedCareers(req.authUser.id);
      return res.json({
        status: 'success',
        data: items
      });
    } catch (error) {
      return next(error);
    }
  }

  async save(req, res, next) {
    try {
      const item = await savedCareerService.saveCareer(req.authUser.id, req.body);
      return res.status(201).json({
        status: 'success',
        message: 'Karier berhasil disimpan ke daftar favorit Anda.',
        data: item
      });
    } catch (error) {
      return next(error);
    }
  }

  async remove(req, res, next) {
    try {
      await savedCareerService.removeSavedCareer(req.authUser.id, req.params.roleId);
      return res.json({
        status: 'success',
        message: 'Karier berhasil dihapus dari daftar favorit.'
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new SavedCareerController();
