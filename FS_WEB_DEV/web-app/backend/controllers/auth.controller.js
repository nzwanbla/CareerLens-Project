const authService = require('../services/auth.service');
const {
  SESSION_COOKIE_NAME,
  setSessionCookie,
  clearSessionCookie,
  revokeToken
} = require('../middlewares/auth.middleware');

class AuthController {
  async register(req, res, next) {
    try {
      const { name, email, password } = req.body;
      const result = await authService.register({ name, email, password });
      setSessionCookie(res, result.sessionUser);
      return res.status(201).json({
        status: 'success',
        message: result.email_sent
          ? 'Registrasi berhasil. Silakan cek email Anda untuk verifikasi akun.'
          : 'Registrasi berhasil. Anda dapat memverifikasi email dari halaman Akun.',
        data: {
          user: result.user,
          email_sent: result.email_sent
        }
      });
    } catch (error) {
      return next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login({ email, password });
      setSessionCookie(res, result.sessionUser);
      return res.json({
        status: 'success',
        message: 'Login berhasil.',
        data: { user: result.user }
      });
    } catch (error) {
      return next(error);
    }
  }

  async logout(req, res, next) {
    try {
      const token = req.cookies?.[SESSION_COOKIE_NAME];
      revokeToken(token);
      clearSessionCookie(res);
      return res.json({
        status: 'success',
        message: 'Anda telah keluar dari akun.'
      });
    } catch (error) {
      return next(error);
    }
  }

  async me(req, res) {
    if (!req.authUser) {
      return res.json({
        status: 'success',
        authenticated: false,
        data: { user: null }
      });
    }
    return res.json({
      status: 'success',
      authenticated: true,
      data: { user: authService.serializeUser(req.authUser) }
    });
  }

  async updateProfile(req, res, next) {
    try {
      const updated = await authService.updateProfile(req.authUser.id, req.body);
      return res.json({
        status: 'success',
        message: 'Profil berhasil diperbarui.',
        data: { user: updated }
      });
    } catch (error) {
      return next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const result = await authService.changePassword(req.authUser.id, req.body);
      setSessionCookie(res, result.sessionUser);
      return res.json({
        status: 'success',
        message: 'Password berhasil diperbarui. Sesi di perangkat lain telah diakhiri.'
      });
    } catch (error) {
      return next(error);
    }
  }

  async resendVerification(req, res, next) {
    try {
      const result = await authService.sendVerificationEmail(req.authUser);
      return res.json({
        status: 'success',
        message: result.emailSent
          ? 'Email verifikasi telah dikirim ulang ke alamat email Anda.'
          : 'Layanan email server belum dikonfigurasi, sehingga email verifikasi belum dapat dikirim.',
        data: result
      });
    } catch (error) {
      return next(error);
    }
  }

  async verifyEmail(req, res, next) {
    try {
      const token = req.body?.token || req.query?.token;
      const user = await authService.verifyEmail(token);
      return res.json({
        status: 'success',
        message: 'Email Anda berhasil diverifikasi.',
        data: { user }
      });
    } catch (error) {
      return next(error);
    }
  }

  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      await authService.requestPasswordReset(email);
      return res.json({
        status: 'success',
        message: 'Jika email terdaftar di CareerLens, tautan reset password telah dikirim ke kotak masuk Anda.'
      });
    } catch (error) {
      return next(error);
    }
  }

  async resetPassword(req, res, next) {
    try {
      const { token, password } = req.body;
      await authService.resetPassword(token, password);
      clearSessionCookie(res);
      return res.json({
        status: 'success',
        message: 'Password berhasil direset. Silakan masuk menggunakan password baru Anda.'
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new AuthController();
