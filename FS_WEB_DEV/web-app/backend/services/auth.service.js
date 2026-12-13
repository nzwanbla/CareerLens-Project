const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/user.repository');
const userEmailRepository = require('../repositories/user.email.repository');
const authTokenRepository = require('../repositories/auth.token.repository');
const emailService = require('./email.service');

const BCRYPT_ROUNDS = 12;
const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

function createHttpError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  err.expose = true;
  return err;
}

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function getFrontendBaseUrl() {
  const configured = process.env.FRONTEND_URL || process.env.CORS_ORIGIN || 'http://localhost:5173';
  return configured.split(',')[0].trim().replace(/\/+$/, '');
}

function serializeUser(user) {
  return {
    id: user.id,
    name: user.name || 'Pengguna CareerLens',
    email: user.email,
    email_verified: Boolean(user.email_verified),
    email_verified_at: user.email_verified_at || null,
    last_login_at: user.last_login_at || null,
    created_at: user.created_at
  };
}

class AuthService {
  async _createToken(userId, tokenType, ttlMs) {
    await authTokenRepository.invalidateActiveTokens(userId, tokenType);
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    await authTokenRepository.create({
      user_id: userId,
      token_hash: tokenHash,
      token_type: tokenType,
      expires_at: new Date(Date.now() + ttlMs)
    });
    return rawToken;
  }

  async _syncUserEmailRecord(userId, email, verified) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized) return;

    const existing = await userEmailRepository.findOne({ where: { email: normalized } });
    if (existing) {
      await userEmailRepository.update(existing.id, {
        user_id: userId,
        is_primary: true,
        verified: Boolean(verified)
      });
    } else {
      await userEmailRepository.create({
        user_id: userId,
        email: normalized,
        is_primary: true,
        verified: Boolean(verified)
      });
    }
  }

  async sendVerificationEmail(user) {
    if (user.email_verified) {
      throw createHttpError('Alamat email akun Anda sudah terverifikasi.', 400);
    }

    const rawToken = await this._createToken(user.id, 'verify_email', VERIFY_TOKEN_TTL_MS);
    const verifyUrl = `${getFrontendBaseUrl()}/verify-email?token=${rawToken}`;

    if (!emailService.isConfigured()) {
      if (process.env.NODE_ENV !== 'production') {
        console.info(`[Auth Dev] Verification URL for ${user.email}: ${verifyUrl}`);
      }
      return { emailSent: false, reason: 'EMAIL_NOT_CONFIGURED' };
    }

    await emailService.sendTransactionalEmail({
      to: user.email,
      subject: 'CareerLens - Verifikasi Alamat Email Anda',
      html: `
        <div style="font-family: sans-serif; color: #1e293b; line-height: 1.6; max-width: 560px;">
          <h2 style="color: #030b26;">Verifikasi Email CareerLens</h2>
          <p>Halo <strong>${user.name || 'Pengguna'}</strong>,</p>
          <p>Terima kasih telah mendaftar di CareerLens. Klik tombol di bawah ini untuk memverifikasi alamat email Anda (berlaku selama 24 jam):</p>
          <p style="margin: 24px 0;">
            <a href="${verifyUrl}" style="background: #000066; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
              Verifikasi Email Saya
            </a>
          </p>
          <p style="font-size: 13px; color: #64748b;">Jika tombol tidak berfungsi, salin tautan berikut ke browser Anda:<br/>${verifyUrl}</p>
          <p style="font-size: 13px; color: #64748b;">Jika Anda tidak merasa mendaftar di CareerLens, abaikan email ini.</p>
        </div>
      `
    });

    return { emailSent: true };
  }

  async register({ name, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await userRepository.findRegisteredByEmail(normalizedEmail);
    if (existing) {
      throw createHttpError('Email sudah terdaftar. Silakan masuk atau gunakan fitur lupa password.', 409);
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await userRepository.create({
      name: name.trim(),
      email: normalizedEmail,
      password_hash: passwordHash,
      is_registered: true,
      email_verified: false,
      token_version: 1,
      last_login_at: new Date()
    });

    await this._syncUserEmailRecord(user.id, normalizedEmail, false);

    let verificationStatus = { emailSent: false };
    try {
      verificationStatus = await this.sendVerificationEmail(user);
    } catch (err) {
      console.error('[Register Verification Email Warning]', err.message);
    }

    return {
      user: serializeUser(user),
      sessionUser: { id: user.id, token_version: user.token_version || 1 },
      email_sent: Boolean(verificationStatus.emailSent)
    };
  }

  async login({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await userRepository.findRegisteredByEmail(normalizedEmail);
    if (!user || !user.password_hash) {
      throw createHttpError('Email atau password salah.', 401);
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      throw createHttpError('Email atau password salah.', 401);
    }

    const updated = await userRepository.update(user.id, {
      last_login_at: new Date()
    });
    const finalUser = updated || user;

    return {
      user: serializeUser(finalUser),
      sessionUser: { id: finalUser.id, token_version: finalUser.token_version || 1 }
    };
  }

  async verifyEmail(rawToken) {
    const tokenRecord = await authTokenRepository.findByTokenHash(hashToken(rawToken), 'verify_email');
    if (!tokenRecord || tokenRecord.used_at || new Date(tokenRecord.expires_at) < new Date()) {
      throw createHttpError('Token verifikasi email tidak valid atau sudah kadaluarsa.', 400);
    }

    const user = await userRepository.findById(tokenRecord.user_id);
    if (!user || !user.is_registered) {
      throw createHttpError('Akun pengguna tidak ditemukan.', 404);
    }

    const now = new Date();
    const updatedUser = await userRepository.update(user.id, {
      email_verified: true,
      email_verified_at: now
    });
    await authTokenRepository.update(tokenRecord.id, { used_at: now });
    await this._syncUserEmailRecord(user.id, user.email, true);

    return serializeUser(updatedUser || user);
  }

  async requestPasswordReset(email) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await userRepository.findRegisteredByEmail(normalizedEmail);
    if (!user) {
      return { emailSent: false };
    }

    const rawToken = await this._createToken(user.id, 'reset_password', RESET_TOKEN_TTL_MS);
    const resetUrl = `${getFrontendBaseUrl()}/reset-password?token=${rawToken}`;

    if (!emailService.isConfigured()) {
      if (process.env.NODE_ENV !== 'production') {
        console.info(`[Auth Dev] Password Reset URL for ${user.email}: ${resetUrl}`);
      }
      return { emailSent: false, reason: 'EMAIL_NOT_CONFIGURED' };
    }

    await emailService.sendTransactionalEmail({
      to: user.email,
      subject: 'CareerLens - Reset Password Akun Anda',
      html: `
        <div style="font-family: sans-serif; color: #1e293b; line-height: 1.6; max-width: 560px;">
          <h2 style="color: #030b26;">Permintaan Reset Password</h2>
          <p>Halo <strong>${user.name || 'Pengguna'}</strong>,</p>
          <p>Kami menerima permintaan untuk mengatur ulang password akun CareerLens Anda. Klik tombol berikut untuk membuat password baru (berlaku selama 30 menit):</p>
          <p style="margin: 24px 0;">
            <a href="${resetUrl}" style="background: #000066; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
              Reset Password
            </a>
          </p>
          <p style="font-size: 13px; color: #64748b;">Atau salin tautan berikut:<br/>${resetUrl}</p>
          <p style="font-size: 13px; color: #64748b;">Jika Anda tidak meminta reset password, abaikan email ini.</p>
        </div>
      `
    });

    return { emailSent: true };
  }

  async resetPassword(rawToken, newPassword) {
    const tokenRecord = await authTokenRepository.findByTokenHash(hashToken(rawToken), 'reset_password');
    if (!tokenRecord || tokenRecord.used_at || new Date(tokenRecord.expires_at) < new Date()) {
      throw createHttpError('Token reset password tidak valid atau sudah kadaluarsa.', 400);
    }

    const user = await userRepository.findById(tokenRecord.user_id);
    if (!user || !user.is_registered) {
      throw createHttpError('Akun pengguna tidak ditemukan.', 404);
    }

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    const now = new Date();

    await userRepository.update(user.id, {
      password_hash: passwordHash,
      token_version: (user.token_version || 1) + 1
    });
    await authTokenRepository.update(tokenRecord.id, { used_at: now });
  }

  async updateProfile(userId, { name }) {
    const updated = await userRepository.update(userId, { name: name.trim() });
    if (!updated) {
      throw createHttpError('Akun pengguna tidak ditemukan.', 404);
    }
    return serializeUser(updated);
  }

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await userRepository.findById(userId);
    if (!user || !user.password_hash) {
      throw createHttpError('Akun pengguna tidak ditemukan.', 404);
    }

    const valid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!valid) {
      throw createHttpError('Password saat ini tidak sesuai.', 400);
    }

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    const nextTokenVersion = (user.token_version || 1) + 1;
    const updated = await userRepository.update(userId, {
      password_hash: passwordHash,
      token_version: nextTokenVersion
    });
    const finalUser = updated || user;

    return {
      user: serializeUser(finalUser),
      sessionUser: { id: finalUser.id, token_version: finalUser.token_version || nextTokenVersion }
    };
  }

  serializeUser(user) {
    return serializeUser(user);
  }
}

module.exports = new AuthService();
