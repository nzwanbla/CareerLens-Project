const pdfService = require('../services/pdf.service');
const userRepository = require('../repositories/user.repository');
const userEmailRepository = require('../repositories/user.email.repository');

const isValidUUID = (uuid) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return typeof uuid === 'string' && uuidRegex.test(uuid);
};

class PdfController {
  async _handlePdfEmail(req, res, next, sendFn) {
    try {
      const { email, reqData, resData, userId } = req.body;
      if (!email || !reqData || !resData) {
        return res.status(400).json({ status: 'error', message: 'Email, reqData, dan resData wajib diisi.' });
      }

      if (userId && isValidUUID(userId)) {
        const existingUser = await userRepository.findById(userId);
        // Jangan ubah data akun terdaftar saat mengirim PDF ke alamat email pilihan pengguna
        if (existingUser && !existingUser.is_registered) {
          await userRepository.update(userId, { email });
          const existingEmail = await userEmailRepository.findOne({ where: { user_id: userId, email } });
          if (!existingEmail) {
            await userEmailRepository.create({ user_id: userId, email, is_primary: true });
          }
        }
      }

      const result = await sendFn(email, reqData, resData);
      return res.json({ status: 'success', data: result });
    } catch (error) {
      return next(error);
    }
  }

  async sendMinatKarir(req, res, next) {
    return this._handlePdfEmail(req, res, next, (email, reqData, resData) =>
      pdfService.sendMinatKarirPdf(email, reqData, resData)
    );
  }

  async sendAnalisisSkill(req, res, next) {
    return this._handlePdfEmail(req, res, next, (email, reqData, resData) =>
      pdfService.sendSkillPdf(email, reqData, resData)
    );
  }

  async sendTesBakat(req, res, next) {
    return this._handlePdfEmail(req, res, next, (email, reqData, resData) =>
      pdfService.sendBakatPdf(email, reqData, resData)
    );
  }

  async downloadPdf(req, res, next) {
    try {
      const { type, reqData, resData } = req.body;
      const pdfBuffer = await pdfService.buildPdfBuffer(type, null, reqData, resData);
      const fileLabel = type.replace(/[^a-zA-Z0-9_-]/g, '_');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="CareerLens_Laporan_${fileLabel}.pdf"`);
      res.setHeader('Cache-Control', 'no-store');
      return res.send(pdfBuffer);
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new PdfController();
